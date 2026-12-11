import React, { useEffect, useRef, useState } from 'react';
import { Dices, Play, Repeat, Square, Volume2 } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import {
  FILTER_TONES,
  midiNoteToName,
  REVERB_SPACES,
  ROOT_NOTES,
  SCALES,
  TAPE_DRIFTS,
  VARIATION_OPTIONS,
  VOICE_PATCHES,
} from '../engine/scales';
import {
  FilterToneId,
  PatternEvent,
  PluginSlotId,
  ReverbSpaceId,
  StudioSession,
  TapeDriftId,
  VoicePatchId,
} from '../engine/types';

interface PreviewTransportViewProps {
  session: StudioSession;
  patterns: Record<PluginSlotId, PatternEvent[]>;
  isPlaying: boolean;
  currentStep: number;
  onTogglePlay: () => void;
  onUpdateClock: (patch: Partial<StudioSession['clock']>) => void;
  onUpdateMelody: (patch: Partial<StudioSession['melody']>) => void;
  onToggleSlotMuted: (slotId: PluginSlotId) => void;
  onToggleSlotSolo: (slotId: PluginSlotId) => void;
  onRandomizeSeed: () => void;
}

export const PreviewTransportView: React.FC<PreviewTransportViewProps> = ({
  session,
  patterns,
  isPlaying,
  currentStep,
  onTogglePlay,
  onUpdateClock,
  onUpdateMelody,
  onToggleSlotMuted,
  onToggleSlotSolo,
  onRandomizeSeed,
}) => {
  const [selectedBar, setSelectedBar] = useState(0);
  const [gridView, setGridView] = useState<'melody' | 'rack'>('melody');
  const [spectrum, setSpectrum] = useState<number[]>(() => new Array(16).fill(4));
  const rafRef = useRef<number | null>(null);

  const safeBar = Math.min(selectedBar, session.clock.bars - 1);
  const playingBar = Math.floor(currentStep / 16);

  useEffect(() => {
    if (isPlaying) {
      setSelectedBar(playingBar);
    }
  }, [isPlaying, playingBar]);

  useEffect(() => {
    if (!isPlaying) {
      setSpectrum(new Array(16).fill(4));
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    const buf = new Uint8Array(new ArrayBuffer(32));
    const tick = () => {
      if (audioEngine.getAnalyserData(buf)) {
        const next: number[] = [];
        for (let i = 0; i < 16; i++) {
          const val = buf[i] ?? 0;
          next.push(Math.max(4, Math.round((val / 255) * 44)));
        }
        setSpectrum(next);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const melodyEvents = patterns.melody ?? [];
  const barStartStep = safeBar * 16;
  const barEndStep = barStartStep + 16;
  const barEvents = melodyEvents.filter(
    (e) => e.step >= barStartStep && e.step < barEndStep,
  );

  const allPitches = melodyEvents.map((e) => e.midiNote);
  const minPitch = allPitches.length > 0 ? Math.min(...allPitches) : 60;
  const maxPitch = allPitches.length > 0 ? Math.max(...allPitches) : 72;
  const distinctPitches = Array.from(new Set(allPitches)).sort((a, b) => b - a);
  const gridPitches =
    distinctPitches.length > 0
      ? distinctPitches.slice(0, 8)
      : [maxPitch, minPitch + 4, minPitch];

  const enabledSlots = Object.values(session.slots).filter((s) => s.enabled);
  const scale = SCALES[session.clock.scaleId];

  return (
    <div className="space-y-4">
      {/* Main Transport + Spectrum */}
      <div className="rounded-xl border border-[#262634] bg-[#0e0e14] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#8a8a9e]">
              {ROOT_NOTES[session.clock.root]} {scale.name} · {session.clock.bpm} BPM{' '}
              {session.clock.halfTime ? 'Half-Time' : 'Straight'} · Var {session.clock.variation}/8
            </p>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-white">
              Bar {String((isPlaying ? playingBar : safeBar) + 1).padStart(2, '0')} /{' '}
              {String(session.clock.bars).padStart(2, '0')} · Step{' '}
              {String((isPlaying ? currentStep % 16 : 0) + 1).padStart(2, '0')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRandomizeSeed}
              disabled={session.clock.seedLocked}
              aria-label="New Pattern Seed"
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-[#282836] bg-[#14141d] text-[#c8c8dc] hover:text-white disabled:opacity-40"
            >
              <Dices className="h-5 w-5" />
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={session.melody.loop}
              onClick={() => onUpdateMelody({ loop: !session.melody.loop })}
              className={`flex min-h-[48px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                session.melody.loop
                  ? 'border-violet-500/60 bg-violet-700/25 text-violet-100'
                  : 'border-[#282836] bg-[#14141d] text-[#8a8a9e]'
              }`}
            >
              <Repeat className="h-4 w-4" />
              Loop
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className={`flex min-h-[48px] items-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors ${
                isPlaying
                  ? 'bg-red-600 text-white hover:bg-red-500'
                  : 'bg-red-700 text-white hover:bg-red-600'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="h-4 w-4 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Play
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Audio Spectrum */}
        <div className="mt-4 flex h-12 items-end gap-1 rounded-lg border border-[#1e1e28] bg-[#08080c] px-2.5 py-2">
          {spectrum.map((height, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-sm transition-[height] duration-75 ${
                idx < 5
                  ? 'bg-red-600/80'
                  : idx < 11
                    ? 'bg-violet-500/75'
                    : 'bg-violet-400/55'
              }`}
              style={{ height: `${height}px` }}
            />
          ))}
        </div>

        {/* Quick Variation Takes */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#8a8a9e]">Variation Take</span>
          <div className="grid grid-cols-8 gap-1">
            {VARIATION_OPTIONS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => onUpdateClock({ variation: v })}
                className={`min-h-[34px] min-w-[34px] rounded border font-mono text-[11px] font-semibold tabular-nums ${
                  session.clock.variation === v
                    ? 'border-violet-500/70 bg-violet-700/35 text-white'
                    : 'border-[#262634] bg-[#14141d] text-[#848498] hover:text-white'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Step Matrix / Full Rack Sequencer */}
      <div className="rounded-xl border border-[#242430] bg-[#0d0d13] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="grid grid-cols-2 rounded-lg border border-[#262634] bg-[#12121a] p-0.5">
              <button
                type="button"
                onClick={() => setGridView('melody')}
                className={`min-h-[36px] rounded-md px-3 text-xs font-semibold ${
                  gridView === 'melody' ? 'bg-[#1f1f2c] text-white' : 'text-[#848498]'
                }`}
              >
                Melody Roll
              </button>
              <button
                type="button"
                onClick={() => setGridView('rack')}
                className={`min-h-[36px] rounded-md px-3 text-xs font-semibold ${
                  gridView === 'rack' ? 'bg-[#1f1f2c] text-white' : 'text-[#848498]'
                }`}
              >
                Full Rack Grid
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {Array.from({ length: session.clock.bars }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedBar(idx)}
                className={`min-h-[40px] min-w-[40px] rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${
                  safeBar === idx
                    ? 'border-violet-500/70 bg-violet-700/30 text-white'
                    : 'border-[#262634] bg-[#14141d] text-[#848498] hover:text-white'
                }`}
              >
                B{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <div className="min-w-[540px] space-y-1">
            {/* Step header */}
            <div className="grid grid-cols-[76px_repeat(16,minmax(0,1fr))] gap-1 pb-1">
              <span className="font-mono text-[10px] text-[#6d6d82]">
                {gridView === 'melody' ? 'NOTE' : 'MODULE'}
              </span>
              {Array.from({ length: 16 }).map((_, s) => {
                const absStep = barStartStep + s;
                const isHead = isPlaying && currentStep === absStep;
                const isBeat = s % 4 === 0;
                return (
                  <div
                    key={s}
                    className={`text-center font-mono text-[10px] tabular-nums ${
                      isHead
                        ? 'font-bold text-red-400'
                        : isBeat
                          ? 'font-semibold text-[#c2c2d6]'
                          : 'text-[#66667a]'
                    }`}
                  >
                    {s + 1}
                  </div>
                );
              })}
            </div>

            {gridView === 'melody' ? (
              gridPitches.map((pitch) => (
                <div
                  key={pitch}
                  className="grid grid-cols-[76px_repeat(16,minmax(0,1fr))] items-center gap-1"
                >
                  <button
                    type="button"
                    onClick={() =>
                      audioEngine.auditionNote(
                        pitch,
                        session.melody.voice,
                        session.melody.reverbSpace,
                        session.melody.masterVolume,
                        session.melody.filterTone,
                      )
                    }
                    className="h-7 rounded border border-[#242430] bg-[#13131b] font-mono text-[11px] font-medium tabular-nums text-[#b8b8cc] hover:border-violet-500/50 hover:text-white"
                  >
                    {midiNoteToName(pitch)}
                  </button>
                  {Array.from({ length: 16 }).map((_, s) => {
                    const absStep = barStartStep + s;
                    const ev = barEvents.find(
                      (item) => item.step === absStep && item.midiNote === pitch,
                    );
                    const isPlayhead = isPlaying && currentStep === absStep;
                    const isBeatStart = s % 4 === 0;

                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          audioEngine.auditionNote(
                            pitch,
                            session.melody.voice,
                            session.melody.reverbSpace,
                            session.melody.masterVolume,
                            session.melody.filterTone,
                          )
                        }
                        aria-label={`Step ${absStep + 1} ${midiNoteToName(pitch)}`}
                        className={`h-7 rounded transition-colors ${
                          ev
                            ? ev.isTension
                              ? isPlayhead
                                ? 'bg-red-500 ring-1 ring-white'
                                : 'bg-red-700/85 hover:bg-red-600'
                              : isPlayhead
                                ? 'bg-violet-400 ring-1 ring-white'
                                : 'bg-violet-600/80 hover:bg-violet-500'
                            : isPlayhead
                              ? 'bg-red-950/70 ring-1 ring-red-500/70'
                              : isBeatStart
                                ? 'bg-[#171722]'
                                : 'bg-[#111118]'
                        }`}
                      />
                    );
                  })}
                </div>
              ))
            ) : (
              Object.values(session.slots).map((slot) => {
                const slotEvents = (patterns[slot.id] ?? []).filter(
                  (e) => e.step >= barStartStep && e.step < barEndStep,
                );
                return (
                  <div
                    key={slot.id}
                    className={`grid grid-cols-[76px_repeat(16,minmax(0,1fr))] items-center gap-1 ${
                      slot.enabled ? '' : 'opacity-40'
                    }`}
                  >
                    <span className="truncate font-mono text-[10px] font-semibold text-[#c4c4d8]">
                      {slot.name.replace(' Module', '').replace(' / Sub Bass', '').replace(' / Rim', '')}
                    </span>
                    {Array.from({ length: 16 }).map((_, s) => {
                      const absStep = barStartStep + s;
                      const ev = slotEvents.find((item) => item.step === absStep);
                      const isPlayhead = isPlaying && currentStep === absStep;
                      return (
                        <div
                          key={s}
                          className={`flex h-7 items-center justify-center rounded font-mono text-[9px] ${
                            ev
                              ? slot.id === 'melody' || slot.id === 'counterMelody'
                                ? isPlayhead
                                  ? 'bg-violet-400 text-black font-bold'
                                  : 'bg-violet-600/80 text-white'
                                : isPlayhead
                                  ? 'bg-red-400 text-black font-bold'
                                  : 'bg-red-700/85 text-white'
                              : isPlayhead
                                ? 'bg-red-950/70 ring-1 ring-red-500/70'
                                : s % 4 === 0
                                  ? 'bg-[#171722]'
                                  : 'bg-[#111118]'
                          }`}
                        >
                          {ev ? (slot.kind === 'percussion' ? '•' : midiNoteToName(ev.midiNote)) : ''}
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Sound Voice, Filter, Tape Drift, Space & Active Slots */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-[#242430] bg-[#0d0d13] p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="preview-voice" className="block text-xs font-medium text-[#9898ad]">
                Synth Voice Patch (8 Voices)
              </label>
              <select
                id="preview-voice"
                value={session.melody.voice}
                onChange={(e) => onUpdateMelody({ voice: e.target.value as VoicePatchId })}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-sm font-medium text-white"
              >
                {VOICE_PATCHES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="preview-filter" className="block text-xs font-medium text-[#9898ad]">
                Filter &amp; Tape Drift
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <select
                  id="preview-filter"
                  value={session.melody.filterTone}
                  onChange={(e) =>
                    onUpdateMelody({ filterTone: e.target.value as FilterToneId })
                  }
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2 text-xs font-medium text-white"
                >
                  {FILTER_TONES.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Tape Drift"
                  value={session.melody.tapeDrift}
                  onChange={(e) =>
                    onUpdateMelody({ tapeDrift: e.target.value as TapeDriftId })
                  }
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2 text-xs font-medium text-white"
                >
                  {TAPE_DRIFTS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#9898ad]">Reverb Chamber</p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {REVERB_SPACES.map((space) => (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => onUpdateMelody({ reverbSpace: space.id as ReverbSpaceId })}
                  className={`min-h-[44px] rounded-lg border text-xs font-semibold transition-colors ${
                    session.melody.reverbSpace === space.id
                      ? 'border-violet-500/70 bg-violet-700/30 text-white'
                      : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                  }`}
                >
                  {space.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-[#9898ad]">
                <Volume2 className="h-3.5 w-3.5" />
                Master Output
              </span>
              <span className="font-mono tabular-nums text-white">
                {Math.round(session.melody.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              value={Math.round(session.melody.masterVolume * 100)}
              onChange={(e) =>
                onUpdateMelody({ masterVolume: Number(e.target.value) / 100 })
              }
              aria-label="Master Volume"
              className="mt-2 h-2 w-full cursor-pointer rounded-lg bg-[#1c1c26]"
            />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-[#242430] bg-[#0d0d13] p-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Active Playback Layers</h3>
            <p className="text-xs text-[#8a8a9e]">
              Solo or mute currently enabled rack modules live
            </p>
          </div>
          <div className="space-y-2">
            {enabledSlots.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between rounded-lg border border-[#22222d] bg-[#121219] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{slot.name}</p>
                  <p className="font-mono text-[11px] tabular-nums text-[#8a8a9e]">
                    {patterns[slot.id]?.length ?? 0} events · Ch {slot.midiChannel} ·{' '}
                    {Math.round(slot.level * 100)}%
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleSlotSolo(slot.id)}
                    className={`min-h-[40px] min-w-[40px] rounded-lg border font-mono text-xs font-semibold ${
                      slot.solo
                        ? 'border-amber-500/60 bg-amber-900/40 text-amber-200'
                        : 'border-[#262634] bg-[#171722] text-[#8a8a9e]'
                    }`}
                  >
                    S
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSlotMuted(slot.id)}
                    className={`min-h-[40px] rounded-lg border px-3 font-mono text-xs font-semibold transition-colors ${
                      slot.muted
                        ? 'border-red-500/50 bg-red-950/50 text-red-200'
                        : 'border-violet-500/40 bg-violet-950/35 text-violet-100'
                    }`}
                  >
                    {slot.muted ? 'MUTED' : 'LIVE'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
