import {
  DENSITY_PROBABILITIES,
  DISSONANCE_WEIGHTS,
  OCTAVE_BOUNDS,
  SCALES,
  TAPE_DRIFTS,
} from './scales';
import { PatternEvent, PluginSlotId, StudioSession } from './types';

export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function buildScaleMidiPool(
  root: number,
  intervals: number[],
  minOctave: number,
  maxOctave: number,
): number[] {
  const pool: number[] = [];
  for (let oct = minOctave; oct <= maxOctave; oct++) {
    for (const semi of intervals) {
      const midi = (oct + 1) * 12 + root + semi;
      if (midi >= 24 && midi <= 108) {
        pool.push(midi);
      }
    }
  }
  return pool.sort((a, b) => a - b);
}

function combinedSeed(seed: number, variation: number, salt: number): number {
  return (seed ^ (Math.imul(variation, 0x9e3779b1) >>> 0) ^ salt) >>> 0;
}

function generateMelodyEvents(session: StudioSession): PatternEvent[] {
  const { clock, melody, slots } = session;
  const slot = slots.melody;
  if (!slot.enabled) return [];

  const rng = createSeededRng(combinedSeed(clock.seed, clock.variation, 0x1a2b3c4d));
  const scale = SCALES[clock.scaleId];
  const [baseMinOct, baseMaxOct] = OCTAVE_BOUNDS[melody.octaveRange];
  const spreadExtra = Math.max(0, slot.params.octaveSpread - 1);
  const minOct = clamp(baseMinOct, 2, 6);
  const maxOct = clamp(
    baseMaxOct + (melody.octaveRange === 'wide' ? 0 : Math.min(1, spreadExtra)),
    minOct,
    7,
  );

  const pool = buildScaleMidiPool(clock.root, scale.intervals, minOct, maxOct);
  if (pool.length === 0) return [];

  const totalSteps = clock.bars * 16;
  const baseDensity = DENSITY_PROBABILITIES[melody.density];
  const slotProbScale = slot.params.probability / 100;
  const dissonanceBias = DISSONANCE_WEIGHTS[melody.dissonance];
  const gateScale = slot.params.gateLength / 100;
  const halfTimeActive = clock.halfTime || clock.bpm >= 115;

  const motifLength =
    melody.phraseMode === 'ostinato_lock' ? 16 : clock.bars === 1 ? 16 : 32;

  const rootMatches = pool
    .map((m, idx) => ({ m, idx }))
    .filter((item) => item.m % 12 === clock.root);
  const startIdx =
    melody.contour === 'descending'
      ? (rootMatches[rootMatches.length - 1]?.idx ?? Math.floor(pool.length * 0.72))
      : melody.contour === 'rising_dread'
        ? (rootMatches[0]?.idx ?? Math.floor(pool.length * 0.22))
        : (rootMatches[Math.floor(rootMatches.length / 2)]?.idx ??
          Math.floor(pool.length * 0.45));

  let cursor = startIdx;
  const motif: Array<{ idx: number; active: boolean; dur: number; tension: boolean }> = [];

  for (let step = 0; step < motifLength; step++) {
    const s = step % 16;

    // Groove grid probability multiplier
    let grooveWeight = 0.75;
    if (melody.grooveGrid === 'halftime_anchor') {
      grooveWeight =
        s === 0
          ? 1.85
          : s === 8
            ? 1.4
            : s === 3 || s === 6 || s === 11 || s === 14
              ? 1.1
              : s % 2 === 1
                ? 0.4
                : 0.7;
    } else if (melody.grooveGrid === 'syncopated_creep') {
      grooveWeight =
        s === 0
          ? 1.45
          : s === 3 || s === 6 || s === 9 || s === 14
            ? 1.35
            : s % 2 === 1
              ? 0.85
              : 0.45;
    } else if (melody.grooveGrid === 'bell_toll') {
      grooveWeight = s === 0 ? 2.0 : s === 8 ? 1.55 : s === 12 ? 0.8 : 0.2;
    } else {
      grooveWeight = s % 4 === 0 ? 1.45 : s % 2 === 0 ? 0.9 : 0.48;
    }

    const hitProb = clamp(baseDensity * grooveWeight * slotProbScale, 0.04, 0.96);
    const active = step === 0 ? rng() < Math.max(0.84, hitProb) : rng() < hitProb;

    let isTension = false;
    if (active) {
      const r = rng();
      if (step === 0) {
        cursor = startIdx;
      } else if (r < dissonanceBias) {
        const tensionMatches = pool
          .map((m, idx) => {
            const pc = ((m % 12) - clock.root + 12) % 12;
            const degIdx = scale.intervals.indexOf(pc);
            return { idx, isT: scale.tensionDegrees.includes(degIdx) };
          })
          .filter((item) => item.isT);

        if (tensionMatches.length > 0 && rng() < 0.72) {
          const picked = tensionMatches[Math.floor(rng() * tensionMatches.length)];
          cursor = picked.idx;
          isTension = true;
        } else {
          const dir = melody.contour === 'rising_dread' ? 1 : -1;
          cursor = clamp(cursor + dir, 0, pool.length - 1);
          isTension = true;
        }
      } else {
        // Apply contour directionality
        if (melody.contour === 'descending') {
          const stepRoll = rng();
          const delta = stepRoll < 0.56 ? -1 : stepRoll < 0.78 ? -2 : stepRoll < 0.92 ? 1 : 3;
          cursor = clamp(cursor + delta, 0, pool.length - 1);
          if (cursor === 0 && rng() < 0.45) cursor = startIdx;
        } else if (melody.contour === 'rising_dread') {
          const stepRoll = rng();
          const delta = stepRoll < 0.54 ? 1 : stepRoll < 0.76 ? 2 : stepRoll < 0.9 ? -1 : -3;
          cursor = clamp(cursor + delta, 0, pool.length - 1);
          if (cursor >= pool.length - 1 && rng() < 0.5) cursor = startIdx;
        } else if (melody.contour === 'pendulum') {
          const dir = step % 4 < 2 ? 1 : -1;
          const jump = rng() < 0.65 ? 1 : 2;
          cursor = clamp(cursor + dir * jump, 0, pool.length - 1);
        } else if (melody.contour === 'broken_arp') {
          const leap = rng() < 0.5 ? 2 : rng() < 0.8 ? -2 : 3;
          cursor = clamp(cursor + leap, 0, pool.length - 1);
        } else {
          // frozen_pedal: return to root pedal repeatedly with tiny eerie step-outs
          cursor = rng() < 0.52 ? startIdx : clamp(startIdx + (rng() < 0.5 ? 1 : -1), 0, pool.length - 1);
        }
      }
    }

    const baseDur =
      melody.grooveGrid === 'bell_toll'
        ? 5.2
        : halfTimeActive
          ? s === 0 || s === 8
            ? 3.6
            : 2.1
          : s % 4 === 0
            ? 2.6
            : 1.5;

    motif.push({
      idx: cursor,
      active,
      dur: clamp(baseDur * gateScale, 0.35, 8.0),
      tension: isTension,
    });
  }

  const tapeSpec = TAPE_DRIFTS.find((t) => t.id === melody.tapeDrift) ?? TAPE_DRIFTS[1];
  const humanizeTiming =
    melody.humanize === 'broken_toybox' ? 0.14 : melody.humanize === 'worn_tape' ? 0.06 : 0;
  const humanizeVel =
    melody.humanize === 'broken_toybox' ? 20 : melody.humanize === 'worn_tape' ? 10 : 4;

  const events: PatternEvent[] = [];
  for (let step = 0; step < totalSteps; step++) {
    const barIndex = Math.floor(step / 16);
    const s = step % 16;

    // Phrase structure rules
    if (melody.phraseMode === 'bar4_drop' && barIndex % 4 === 3 && s >= 8) {
      // Bar 4 negative-space drop / beat mute
      continue;
    }

    const m = motif[step % motifLength];
    if (!m.active) continue;

    let noteIdx = m.idx;
    if (melody.phraseMode === 'abab_prime' && barIndex % 4 === 3 && s >= 10 && rng() < 0.65) {
      noteIdx = clamp(noteIdx - 1, 0, pool.length - 1);
    } else if (melody.phraseMode === 'evolving_drift' && barIndex > 0) {
      const shift = Math.round((rng() - 0.5) * Math.min(3, barIndex));
      noteIdx = clamp(noteIdx + shift, 0, pool.length - 1);
    }

    const mainMidi = pool[noteIdx];
    const isAccent = s === 0 || m.tension;
    const baseVel = 74 + Math.floor(rng() * (14 + humanizeVel));
    const velocity = clamp(
      baseVel + (isAccent ? slot.params.accentOffset : -5),
      26,
      124,
    );

    const swingAmount = (step % 2 === 1 ? slot.params.swingMicro : 0) / 100;
    const microHuman = humanizeTiming > 0 ? (rng() - 0.5) * humanizeTiming : 0;
    const subOffset = clamp(swingAmount + microHuman, -0.18, 0.45);
    const detuneCents =
      tapeSpec.cents > 0 ? Math.round((rng() * 2 - 1) * tapeSpec.cents) : 0;

    const ccMod = clamp(
      Math.round(slot.params.ccModDepth * (0.5 + rng() * 0.5)),
      0,
      127,
    );

    events.push({
      id: `mel-${step}`,
      slotId: 'melody',
      step,
      subOffset,
      midiNote: mainMidi,
      velocity,
      durationSteps: m.dur,
      ccMod,
      isTension: m.tension,
      detuneCents,
    });

    // Harmonic Voicing / Ghost Doubles
    if (melody.voicing === 'octave_drop' && s % 8 === 0 && mainMidi - 12 >= 36) {
      events.push({
        id: `mel-oct-${step}`,
        slotId: 'melody',
        step,
        subOffset,
        midiNote: mainMidi - 12,
        velocity: clamp(velocity - 18, 22, 108),
        durationSteps: m.dur,
        ccMod,
        isTension: false,
        detuneCents: -detuneCents,
      });
    } else if (
      melody.voicing === 'dissonant_cluster' &&
      (m.tension || s === 0 || s === 8)
    ) {
      const clusterStep = rng() < 0.65 ? 1 : 6; // minor 2nd or tritone stab
      const clusterMidi = clamp(mainMidi + clusterStep, 36, 102);
      events.push({
        id: `mel-cls-${step}`,
        slotId: 'melody',
        step,
        subOffset: clamp(subOffset + 0.03, -0.18, 0.48),
        midiNote: clusterMidi,
        velocity: clamp(velocity - 24, 20, 96),
        durationSteps: Math.max(0.75, m.dur * 0.75),
        ccMod,
        isTension: true,
        detuneCents,
      });
    } else if (melody.voicing === 'hollow_fifth' && s % 4 === 0) {
      events.push({
        id: `mel-5th-${step}`,
        slotId: 'melody',
        step,
        subOffset,
        midiNote: clamp(mainMidi + 7, 36, 102),
        velocity: clamp(velocity - 20, 22, 102),
        durationSteps: m.dur,
        ccMod,
        isTension: false,
        detuneCents,
      });
    }
  }

  return events;
}

function generateCounterMelodyEvents(
  session: StudioSession,
  melodyEvents: PatternEvent[],
): PatternEvent[] {
  const slot = session.slots.counterMelody;
  if (!slot.enabled) return [];

  const { clock } = session;
  const rng = createSeededRng(combinedSeed(clock.seed, clock.variation, 0x55aa1122));
  const scale = SCALES[clock.scaleId];
  const pool = buildScaleMidiPool(clock.root, scale.intervals, 5, 6);
  if (pool.length === 0) return [];

  const occupied = new Set(melodyEvents.map((e) => e.step));
  const totalSteps = clock.bars * 16;
  const prob = (slot.params.probability / 100) * 0.38;
  const gateScale = slot.params.gateLength / 100;
  const events: PatternEvent[] = [];

  for (let step = 0; step < totalSteps; step++) {
    const s = step % 16;

    if (slot.style === 'octave_echo') {
      const prev = melodyEvents.find((e) => e.step === step - 2);
      if (!prev || rng() > slot.params.probability / 100) continue;
      events.push({
        id: `cmel-${step}`,
        slotId: 'counterMelody',
        step,
        subOffset: 0.04,
        midiNote: clamp(prev.midiNote + 12, 48, 104),
        velocity: clamp(prev.velocity - 24, 24, 96),
        durationSteps: clamp(1.8 * gateScale, 0.5, 4),
        ccMod: slot.params.ccModDepth,
        isTension: prev.isTension,
      });
      continue;
    }

    if (slot.style === 'arp_shadow') {
      if (s % 2 !== 0 || rng() > prob * 1.4) continue;
      const arpNote = pool[(step / 2 + Math.floor(rng() * 3)) % pool.length];
      events.push({
        id: `cmel-${step}`,
        slotId: 'counterMelody',
        step,
        subOffset: (step % 2 === 1 ? slot.params.swingMicro : 0) / 100,
        midiNote: arpNote,
        velocity: clamp(58 + Math.floor(rng() * 18) + slot.params.accentOffset, 22, 104),
        durationSteps: clamp(1.2 * gateScale, 0.4, 3),
        ccMod: slot.params.ccModDepth,
      });
      continue;
    }

    if (occupied.has(step)) continue;
    const spaceWeight = s === 4 || s === 12 || s === 14 ? 1.55 : 0.65;
    if (rng() > prob * spaceWeight) continue;

    const tensionNotes = pool.filter((m) => {
      const pc = ((m % 12) - clock.root + 12) % 12;
      const deg = scale.intervals.indexOf(pc);
      return slot.style === 'minor2_tension'
        ? deg === 1 || deg === 6
        : scale.tensionDegrees.includes(deg) || deg === 4;
    });
    const source = tensionNotes.length > 0 ? tensionNotes : pool;
    const midiNote = source[Math.floor(rng() * source.length)];

    events.push({
      id: `cmel-${step}`,
      slotId: 'counterMelody',
      step,
      subOffset: (step % 2 === 1 ? slot.params.swingMicro : 0) / 100,
      midiNote,
      velocity: clamp(64 + Math.floor(rng() * 18) + slot.params.accentOffset, 24, 115),
      durationSteps: clamp(2.5 * gateScale, 0.75, 6),
      ccMod: slot.params.ccModDepth,
      isTension: true,
    });
  }

  return events;
}

function generateBass808Events(session: StudioSession): PatternEvent[] {
  const slot = session.slots.bass808;
  if (!slot.enabled) return [];

  const { clock } = session;
  const rng = createSeededRng(combinedSeed(clock.seed, clock.variation, 0x99887766));
  const scale = SCALES[clock.scaleId];
  const rootMidi = 36 + clock.root;
  const b2OrSecond = scale.intervals[1] ?? 1;
  const tritoneOrFifth = scale.intervals.includes(6) ? 6 : (scale.intervals[4] ?? 7);
  const totalSteps = clock.bars * 16;
  const gateScale = slot.params.gateLength / 100;
  const events: PatternEvent[] = [];

  for (let step = 0; step < totalSteps; step++) {
    const s = step % 16;

    if (slot.style === 'sub_drone') {
      if (s !== 0) continue;
      events.push({
        id: `808-${step}`,
        slotId: 'bass808',
        step,
        subOffset: 0,
        midiNote: clamp(rootMidi, 28, 48),
        velocity: clamp(106 + slot.params.accentOffset, 50, 127),
        durationSteps: clamp(14 * gateScale, 4, 15.5),
        ccMod: slot.params.ccModDepth,
      });
      continue;
    }

    const hitChance =
      s === 0
        ? 0.98
        : s === 6
          ? slot.style === 'sub_root'
            ? 0.35
            : 0.62
          : s === 10
            ? 0.68
            : s === 14
              ? 0.45
              : 0;
    if (hitChance === 0) continue;
    if (rng() > hitChance * (slot.params.probability / 100)) continue;

    let offset = 0;
    let isTension = false;
    if (slot.style === 'sub_b2_crawl' && (s === 10 || s === 14) && rng() < 0.55) {
      offset = b2OrSecond;
      isTension = true;
    } else if (slot.style === 'sub_tritone' && (s === 6 || s === 14) && rng() < 0.6) {
      offset = tritoneOrFifth;
      isTension = true;
    }

    events.push({
      id: `808-${step}`,
      slotId: 'bass808',
      step,
      subOffset: 0,
      midiNote: clamp(rootMidi + offset, 28, 48),
      velocity: clamp((s === 0 ? 110 : 94) + slot.params.accentOffset, 40, 127),
      durationSteps: clamp((s === 0 ? 4.5 : 2.5) * gateScale, 1, 7),
      ccMod: slot.params.ccModDepth,
      isTension,
    });
  }

  return events;
}

function generateKickEvents(session: StudioSession): PatternEvent[] {
  const slot = session.slots.kick;
  if (!slot.enabled) return [];

  const { clock } = session;
  const rng = createSeededRng(combinedSeed(clock.seed, clock.variation, 0x33114422));
  const totalSteps = clock.bars * 16;
  const events: PatternEvent[] = [];

  for (let step = 0; step < totalSteps; step++) {
    const s = step % 16;
    let prob = 0;

    if (slot.style === 'kick_minimal') {
      prob = s === 0 ? 1 : s === 10 ? 0.55 : 0;
    } else if (slot.style === 'kick_heavy') {
      prob = s === 0 ? 1 : s === 3 ? 0.5 : s === 6 ? 0.72 : s === 10 ? 0.85 : s === 14 ? 0.5 : 0;
    } else if (slot.style === 'kick_staggered') {
      prob = s === 0 ? 0.96 : s === 5 ? 0.55 : s === 11 ? 0.65 : s === 14 ? 0.45 : 0;
    } else {
      prob = s === 0 ? 0.98 : s === 6 ? 0.62 : s === 10 ? 0.68 : s === 14 ? 0.35 : 0;
    }

    if (prob === 0) continue;
    if (rng() > prob * (slot.params.probability / 100)) continue;

    events.push({
      id: `kick-${step}`,
      slotId: 'kick',
      step,
      subOffset: 0,
      midiNote: 36,
      velocity: clamp((s === 0 ? 116 : 100) + slot.params.accentOffset, 50, 127),
      durationSteps: 0.75,
      ccMod: 0,
    });
  }

  return events;
}

function generateSnareEvents(session: StudioSession): PatternEvent[] {
  const slot = session.slots.snare;
  if (!slot.enabled) return [];

  const { clock } = session;
  const rng = createSeededRng(combinedSeed(clock.seed, clock.variation, 0x77112233));
  const totalSteps = clock.bars * 16;
  const events: PatternEvent[] = [];

  for (let step = 0; step < totalSteps; step++) {
    const s = step % 16;
    const isDouble = slot.style === 'snare_double';
    const isMainHit =
      isDouble || !clock.halfTime ? s === 4 || s === 12 : s === 8;
    const wantGhosts = slot.style === 'snare_ghost_rims' || slot.style === 'snare_rim_only';
    const isGhostRim = wantGhosts && (s === 15 || s === 11 || s === 3);

    if (isMainHit && rng() <= slot.params.probability / 100) {
      events.push({
        id: `snare-${step}`,
        slotId: 'snare',
        step,
        subOffset: slot.params.swingMicro / 100,
        midiNote: slot.style === 'snare_rim_only' ? 37 : 38,
        velocity: clamp(110 + slot.params.accentOffset, 60, 127),
        durationSteps: 0.8,
        ccMod: slot.params.ccModDepth,
      });
    } else if (isGhostRim && rng() < 0.34 * (slot.params.probability / 100)) {
      events.push({
        id: `rim-${step}`,
        slotId: 'snare',
        step,
        subOffset: slot.params.swingMicro / 100,
        midiNote: 37,
        velocity: clamp(54 + Math.floor(rng() * 14), 30, 82),
        durationSteps: 0.4,
        ccMod: slot.params.ccModDepth,
      });
    }
  }

  return events;
}

function generateHiHatEvents(session: StudioSession): PatternEvent[] {
  const slot = session.slots.hihats;
  if (!slot.enabled) return [];

  const { clock } = session;
  const rng = createSeededRng(combinedSeed(clock.seed, clock.variation, 0x66442211));
  const totalSteps = clock.bars * 16;
  const events: PatternEvent[] = [];

  for (let step = 0; step < totalSteps; step++) {
    const s = step % 16;
    const isEighth = s % 2 === 0;
    const prob =
      slot.style === 'hat_sparse'
        ? isEighth
          ? 0.55
          : 0.1
        : slot.style === 'hat_creep'
          ? 0.88
          : isEighth
            ? 0.94
            : 0.26;

    if (rng() > prob * (slot.params.probability / 100)) continue;

    const isOpen = (s === 6 || s === 14) && rng() < 0.34;
    const swingOffset = (s % 2 === 1 ? slot.params.swingMicro : 0) / 100;

    events.push({
      id: `hat-${step}`,
      slotId: 'hihats',
      step,
      subOffset: swingOffset,
      midiNote: isOpen ? 46 : 42,
      velocity: clamp((isEighth ? 76 : 54) + slot.params.accentOffset, 25, 118),
      durationSteps: isOpen ? 1.2 : 0.35,
      ccMod: slot.params.ccModDepth,
    });

    const allowRolls = slot.style === 'hat_rolls' || slot.style === 'hat_triplets';
    const rollThreshold = slot.style === 'hat_triplets' ? 0.58 : 0.36;
    if (allowRolls && isEighth && (s === 6 || s === 10 || s === 12 || s === 14) && rng() < rollThreshold) {
      events.push({
        id: `hat-roll-a-${step}`,
        slotId: 'hihats',
        step,
        subOffset: 0.33,
        midiNote: 42,
        velocity: clamp(48 + Math.floor(rng() * 14), 24, 92),
        durationSteps: 0.25,
        ccMod: slot.params.ccModDepth,
      });
      events.push({
        id: `hat-roll-b-${step}`,
        slotId: 'hihats',
        step,
        subOffset: 0.66,
        midiNote: 42,
        velocity: clamp(42 + Math.floor(rng() * 14), 20, 86),
        durationSteps: 0.25,
        ccMod: slot.params.ccModDepth,
      });
    }
  }

  return events;
}

export function generateAllPatterns(
  session: StudioSession,
): Record<PluginSlotId, PatternEvent[]> {
  const melody = generateMelodyEvents(session);
  const counterMelody = generateCounterMelodyEvents(session, melody);
  const bass808 = generateBass808Events(session);
  const kick = generateKickEvents(session);
  const snare = generateSnareEvents(session);
  const hihats = generateHiHatEvents(session);

  return {
    melody,
    counterMelody,
    bass808,
    kick,
    snare,
    hihats,
  };
}
