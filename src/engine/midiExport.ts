import { ROOT_NOTES, SCALES, VOICE_PATCHES } from './scales';
import { PatternEvent, PluginSlotId, StudioSession } from './types';

const PPQN = 480;
const TICKS_PER_16TH = PPQN / 4; // 120 ticks per 16th-note step

function encodeVlq(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const bytes = [v & 0x7f];
  v >>= 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

function uint32BE(val: number): number[] {
  return [(val >>> 24) & 0xff, (val >>> 16) & 0xff, (val >>> 8) & 0xff, val & 0xff];
}

function uint16BE(val: number): number[] {
  return [(val >>> 8) & 0xff, val & 0xff];
}

function asciiBytes(text: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    out.push(text.charCodeAt(i) & 0x7f);
  }
  return out;
}

function buildTrackChunk(eventsBytes: number[]): number[] {
  const chunkBody = [...eventsBytes, 0x00, 0xff, 0x2f, 0x00]; // End of Track
  return [...asciiBytes('MTrk'), ...uint32BE(chunkBody.length), ...chunkBody];
}

function buildConductorTrack(session: StudioSession): number[] {
  const bytes: number[] = [];
  const scaleName = SCALES[session.clock.scaleId].name;
  const rootName = ROOT_NOTES[session.clock.root];
  const label = `GothicPulse ${rootName} ${scaleName} Seed-${session.clock.seed}`;
  const labelBytes = asciiBytes(label);

  // Meta Track Name (delta 0)
  bytes.push(0x00, 0xff, 0x03, labelBytes.length, ...labelBytes);

  // Meta Tempo: microseconds per quarter note
  const mpqn = Math.round(60_000_000 / Math.max(30, Math.min(260, session.clock.bpm)));
  bytes.push(0x00, 0xff, 0x51, 0x03, (mpqn >>> 16) & 0xff, (mpqn >>> 8) & 0xff, mpqn & 0xff);

  // Meta Time Signature 4/4
  bytes.push(0x00, 0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08);

  return buildTrackChunk(bytes);
}

interface ScheduledMidiMsg {
  tick: number;
  order: number;
  data: number[];
}

function buildStemTrack(
  session: StudioSession,
  slotId: PluginSlotId,
  events: PatternEvent[],
): number[] {
  const slot = session.slots[slotId];
  const channel = Math.max(0, Math.min(15, slot.midiChannel - 1));
  const bytes: number[] = [];

  // Track Name meta event
  const nameBytes = asciiBytes(slot.name);
  bytes.push(0x00, 0xff, 0x03, nameBytes.length, ...nameBytes);

  // Program Change for non-drum channels
  if (channel !== 9) {
    const program =
      slotId === 'melody'
        ? (VOICE_PATCHES.find((v) => v.id === session.melody.voice)?.gmProgram ?? slot.gmProgram)
        : slot.gmProgram;
    bytes.push(0x00, 0xc0 | channel, program & 0x7f);
  }

  const msgs: ScheduledMidiMsg[] = [];
  const maxTick = session.clock.bars * 16 * TICKS_PER_16TH;

  for (const ev of events) {
    const startTick = Math.max(0, Math.round((ev.step + ev.subOffset) * TICKS_PER_16TH));
    const endTick = Math.min(
      maxTick,
      Math.max(startTick + 24, Math.round(startTick + ev.durationSteps * TICKS_PER_16TH)),
    );
    const note = Math.max(0, Math.min(127, ev.midiNote));
    const vel = Math.max(1, Math.min(127, ev.velocity));

    if (channel !== 9 && ev.ccMod > 0) {
      msgs.push({
        tick: startTick,
        order: 0,
        data: [0xb0 | channel, 74, Math.max(0, Math.min(127, ev.ccMod))],
      });
    }

    msgs.push({
      tick: startTick,
      order: 1,
      data: [0x90 | channel, note, vel],
    });
    msgs.push({
      tick: endTick,
      order: 2,
      data: [0x80 | channel, note, 0x00],
    });
  }

  msgs.sort((a, b) => (a.tick !== b.tick ? a.tick - b.tick : a.order - b.order));

  let prevTick = 0;
  for (const m of msgs) {
    const delta = Math.max(0, m.tick - prevTick);
    prevTick = m.tick;
    bytes.push(...encodeVlq(delta), ...m.data);
  }

  return buildTrackChunk(bytes);
}

export function buildMidiBytes(
  session: StudioSession,
  patterns: Record<PluginSlotId, PatternEvent[]>,
  selectedStems: PluginSlotId[],
): Uint8Array {
  const activeStems = selectedStems.filter((id) => (patterns[id]?.length ?? 0) > 0);
  const trackChunks: number[][] = [buildConductorTrack(session)];

  for (const stemId of activeStems) {
    trackChunks.push(buildStemTrack(session, stemId, patterns[stemId]));
  }

  const headerChunk = [
    ...asciiBytes('MThd'),
    ...uint32BE(6),
    ...uint16BE(1), // SMF Format 1 (multi-track)
    ...uint16BE(trackChunks.length),
    ...uint16BE(PPQN),
  ];

  const allBytes = [...headerChunk, ...trackChunks.flat()];
  return new Uint8Array(allBytes);
}

export function downloadMidiFile(
  session: StudioSession,
  patterns: Record<PluginSlotId, PatternEvent[]>,
  selectedStems: PluginSlotId[],
  suffix = 'multi-stem',
): string {
  const bytes = buildMidiBytes(session, patterns, selectedStems);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const rootName = ROOT_NOTES[session.clock.root].replace('#', 'sharp');
  const filename = `gothicpulse-${rootName.toLowerCase()}-${session.clock.scaleId}-${session.clock.bpm}bpm-s${session.clock.seed}-${suffix}.mid`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
