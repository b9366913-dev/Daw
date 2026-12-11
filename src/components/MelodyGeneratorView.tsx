import React from 'react';
import { Dices, Lock, Minus, Play, Plus, Sliders, Square, Unlock } from 'lucide-react';
import {
  BAR_OPTIONS,
  BPM_PRESETS,
  DARK_TRAP_ARCHETYPES,
  FILTER_TONES,
  ROOT_NOTES,
  SCALE_LIST,
  SCALES,
  TAPE_DRIFTS,
  VARIATION_OPTIONS,
  VOICE_PATCHES,
} from '../engine/scales';
import {
  ArchetypeId,
  ContourId,
  DensityId,
  DissonanceId,
  FilterToneId,
  GrooveGridId,
  HumanizeModeId,
  OctaveRangeId,
  PhraseModeId,
  StudioSession,
  TapeDriftId,
  VoicePatchId,
  VoicingModeId,
} from '../engine/types';

interface MelodyGeneratorViewProps {
  session: StudioSession;
  noteCount: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onApplyArchetype: (archetypeId: ArchetypeId) => void;
  onUpdateClock: (patch: Partial<StudioSession['clock']>) => void;
  onUpdateMelody: (patch: Partial<StudioSession['melody']>) => void;
  onRandomizeSeed: () => void;
  onOpenMelodyMatrix: () => void;
}

const OCTAVE_OPTIONS: Array<{ id: OctaveRangeId; label: string; range: string }> = [
  { id: 'low', label: 'Low', range: '3–4' },
  { id: 'mid', label: 'Mid', range: '4–5' },
  { id: 'high', label: 'High', range: '5–6' },
  { id: 'wide', label: 'Wide', range: '3–6' },
];

const DENSITY_OPTIONS: Array<{ id: DensityId; label: string }> = [
  { id: 'sparse', label: 'Sparse' },
  { id: 'haunted', label: 'Haunted' },
  { id: 'mid', label: 'Mid' },
  { id: 'dense', label: 'Dense' },
];

const DISSONANCE_OPTIONS: Array<{ id: DissonanceId; label: string }> = [
  { id: 'subtle', label: 'Subtle' },
  { id: 'eerie', label: 'Eerie' },
  { id: 'dissonant', label: 'Dissonant' },
];

const CONTOUR_OPTIONS: Array<{ id: ContourId; label: string }> = [
  { id: 'descending', label: 'Descending Sigh' },
  { id: 'pendulum', label: 'Pendulum Creep' },
  { id: 'rising_dread', label: 'Rising Dread' },
  { id: 'broken_arp', label: 'Broken Arpeggio' },
  { id: 'frozen_pedal', label: 'Frozen Pedal' },
];

const PHRASE_OPTIONS: Array<{ id: PhraseModeId; label: string }> = [
  { id: 'abab_prime', label: "A · B · A · B' (Call & Decay)" },
  { id: 'bar4_drop', label: 'A · A · A · Drop (Bar 4 Mute)' },
  { id: 'evolving_drift', label: 'Evolving Spectral Drift' },
  { id: 'ostinato_lock', label: 'Locked 1-Bar Ostinato' },
];

const VOICING_OPTIONS: Array<{ id: VoicingModeId; label: string }> = [
  { id: 'single', label: 'Single Lead' },
  { id: 'octave_drop', label: 'Octave Drop (-12)' },
  { id: 'dissonant_cluster', label: 'b2 / Tritone Cluster' },
  { id: 'hollow_fifth', label: 'Hollow Fifth' },
];

const GROOVE_OPTIONS: Array<{ id: GrooveGridId; label: string }> = [
  { id: 'halftime_anchor', label: 'Half-Time Anchor' },
  { id: 'syncopated_creep', label: 'Syncopated Creep' },
  { id: 'bell_toll', label: 'Sparse Bell Toll' },
  { id: 'standard', label: 'Standard 16th' },
];

const HUMANIZE_OPTIONS: Array<{ id: HumanizeModeId; label: string }> = [
  { id: 'clean', label: 'Clean Grid' },
  { id: 'worn_tape', label: 'Worn Tape' },
  { id: 'broken_toybox', label: 'Broken Toybox' },
];

export const MelodyGeneratorView: React.FC<MelodyGeneratorViewProps> = ({
  session,
  noteCount,
  isPlaying,
  onTogglePlay,
  onApplyArchetype,
  onUpdateClock,
  onUpdateMelody,
  onRandomizeSeed,
  onOpenMelodyMatrix,
}) => {
  const activeArchetype =
    DARK_TRAP_ARCHETYPES.find((a) => a.id === session.melody.archetypeId) ??
    DARK_TRAP_ARCHETYPES[0];
  const activeScale = SCALES[session.clock.scaleId];

  return (
    <div className="space-y-4">
      {/* Compact active engine header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#262634] bg-[#0e0e14] p-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-violet-300">
            {activeArchetype.name} · Var {session.clock.variation}/8
          </p>
          <p className="mt-0.5 truncate font-mono text-sm font-semibold tabular-nums text-white">
            {ROOT_NOTES[session.clock.root]} {activeScale.name} · {noteCount} events ·{' '}
            {session.clock.bars} {session.clock.bars === 1 ? 'Bar' : 'Bars'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenMelodyMatrix}
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#2a2a38] bg-[#15151e] px-3 text-xs font-medium text-[#d8d8e6] hover:text-white"
          >
            <Sliders className="h-4 w-4 text-violet-400" />
            Matrix
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className={`flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors ${
              isPlaying
                ? 'bg-red-600 text-white hover:bg-red-500'
                : 'border border-red-500/60 bg-red-700/30 text-red-100 hover:bg-red-700/45'
            }`}
          >
            {isPlaying ? (
              <Square className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            {isPlaying ? 'Stop' : 'Audition'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Column 1: Archetypes, Scale, Sound Source, Seed & Variations */}
        <div className="space-y-4 rounded-xl border border-[#242430] bg-[#0d0d13] p-4">
          <div>
            <label htmlFor="archetype-select" className="block text-xs font-medium text-[#9898ad]">
              Dark Trap Archetype
            </label>
            <select
              id="archetype-select"
              value={session.melody.archetypeId}
              onChange={(e) => onApplyArchetype(e.target.value as ArchetypeId)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-sm font-medium text-white focus:border-violet-500 focus:outline-none"
            >
              {DARK_TRAP_ARCHETYPES.map((arch) => (
                <option key={arch.id} value={arch.id}>
                  {arch.name} — {arch.tag} ({arch.bpm} BPM)
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-[#848498]">{activeArchetype.mood}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="root-select" className="block text-xs font-medium text-[#9898ad]">
                Root Note
              </label>
              <select
                id="root-select"
                value={session.clock.root}
                onChange={(e) => onUpdateClock({ root: Number(e.target.value) })}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 font-mono text-sm font-semibold text-white focus:border-violet-500 focus:outline-none"
              >
                {ROOT_NOTES.map((note, idx) => (
                  <option key={note} value={idx}>
                    {note}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="scale-select" className="block text-xs font-medium text-[#9898ad]">
                Scale &amp; Mood (11 Modes)
              </label>
              <select
                id="scale-select"
                value={session.clock.scaleId}
                onChange={(e) =>
                  onUpdateClock({ scaleId: e.target.value as StudioSession['clock']['scaleId'] })
                }
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-sm font-medium text-white focus:border-violet-500 focus:outline-none"
              >
                {SCALE_LIST.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {s.mood}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="voice-select" className="block text-xs font-medium text-[#9898ad]">
                Haunting Sound Palette (8 Voices)
              </label>
              <select
                id="voice-select"
                value={session.melody.voice}
                onChange={(e) => onUpdateMelody({ voice: e.target.value as VoicePatchId })}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-sm font-medium text-white focus:border-violet-500 focus:outline-none"
              >
                {VOICE_PATCHES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-select" className="block text-xs font-medium text-[#9898ad]">
                Filter Tone &amp; Tape Drift
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <select
                  id="filter-select"
                  aria-label="Filter Tone"
                  value={session.melody.filterTone}
                  onChange={(e) =>
                    onUpdateMelody({ filterTone: e.target.value as FilterToneId })
                  }
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2.5 text-xs font-medium text-white"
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
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2.5 text-xs font-medium text-white"
                >
                  {TAPE_DRIFTS.map((t) => (
                    <option key={t.id} value={t.id}>
                      Drift: {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Deterministic Seed & Variation Takes */}
          <div className="space-y-3 rounded-xl border border-[#22222d] bg-[#111118] p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#9898ad]">
                Deterministic Seed &amp; Takes
              </p>
              <button
                type="button"
                onClick={() => onUpdateClock({ seedLocked: !session.clock.seedLocked })}
                className={`flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold ${
                  session.clock.seedLocked
                    ? 'border-amber-500/50 bg-amber-950/40 text-amber-200'
                    : 'border-[#282836] bg-[#171722] text-[#9898ad]'
                }`}
              >
                {session.clock.seedLocked ? (
                  <Lock className="h-3 w-3" />
                ) : (
                  <Unlock className="h-3 w-3" />
                )}
                {session.clock.seedLocked ? 'Locked' : 'Lock'}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onUpdateClock({ seed: Math.max(1, session.clock.seed - 10) })}
                className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2.5 font-mono text-xs text-[#b8b8cc] hover:text-white"
              >
                -10
              </button>
              <button
                type="button"
                onClick={() => onUpdateClock({ seed: Math.max(1, session.clock.seed - 1) })}
                aria-label="Nudge Seed Down"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#282836] bg-[#14141d] text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <div className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#282836] bg-[#0b0b10] font-mono text-sm font-semibold tabular-nums text-violet-300">
                #{session.clock.seed}
              </div>
              <button
                type="button"
                onClick={() => onUpdateClock({ seed: Math.min(99999, session.clock.seed + 1) })}
                aria-label="Nudge Seed Up"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#282836] bg-[#14141d] text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onUpdateClock({ seed: Math.min(99999, session.clock.seed + 10) })}
                className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2.5 font-mono text-xs text-[#b8b8cc] hover:text-white"
              >
                +10
              </button>
              <button
                type="button"
                onClick={onRandomizeSeed}
                disabled={session.clock.seedLocked}
                aria-label="Randomize Seed"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-red-500/50 bg-red-700/25 text-red-100 hover:bg-red-700/40 disabled:opacity-40"
              >
                <Dices className="h-4 w-4" />
              </button>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-medium text-[#8a8a9e]">
                Variation Takes (keeps seed, mutates motif)
              </p>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                {VARIATION_OPTIONS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => onUpdateClock({ variation: v })}
                    className={`min-h-[40px] rounded-lg border font-mono text-xs font-semibold tabular-nums ${
                      session.clock.variation === v
                        ? 'border-violet-500/70 bg-violet-700/30 text-white'
                        : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                    }`}
                  >
                    V{v}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Tempo, Contour, Phrase Mode, Voicing, Octave, Density, Dissonance */}
        <div className="space-y-4 rounded-xl border border-[#242430] bg-[#0d0d13] p-4">
          {/* BPM & Half-Time */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="bpm-select" className="text-xs font-medium text-[#9898ad]">
                Master BPM &amp; Half-Time Feel
              </label>
              <span className="font-mono text-xs tabular-nums text-[#8a8a9e]">
                {session.clock.halfTime ? 'Beat 3 Pocket' : 'Straight Grid'}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdateClock({ bpm: Math.max(55, session.clock.bpm - 2) })}
                aria-label="Decrease BPM by 2"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#282836] bg-[#14141d] text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <select
                id="bpm-select"
                value={
                  BPM_PRESETS.includes(session.clock.bpm as (typeof BPM_PRESETS)[number])
                    ? session.clock.bpm
                    : 'custom'
                }
                onChange={(e) => {
                  if (e.target.value !== 'custom') {
                    const bpm = Number(e.target.value);
                    onUpdateClock({ bpm, halfTime: bpm >= 110 ? true : session.clock.halfTime });
                  }
                }}
                className="min-h-[44px] flex-1 rounded-lg border border-[#282836] bg-[#14141d] px-3 font-mono text-sm font-semibold tabular-nums text-white focus:border-red-500 focus:outline-none"
              >
                {!BPM_PRESETS.includes(session.clock.bpm as (typeof BPM_PRESETS)[number]) && (
                  <option value="custom">{session.clock.bpm} BPM</option>
                )}
                {BPM_PRESETS.map((bpm) => (
                  <option key={bpm} value={bpm}>
                    {bpm} BPM
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onUpdateClock({ bpm: Math.min(185, session.clock.bpm + 2) })}
                aria-label="Increase BPM by 2"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#282836] bg-[#14141d] text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={session.clock.halfTime}
                onClick={() => onUpdateClock({ halfTime: !session.clock.halfTime })}
                className={`min-h-[44px] rounded-lg border px-3 font-mono text-xs font-semibold transition-colors ${
                  session.clock.halfTime
                    ? 'border-red-500/60 bg-red-700/30 text-red-100'
                    : 'border-[#282836] bg-[#14141d] text-[#8f8fa3]'
                }`}
              >
                Half {session.clock.halfTime ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Contour & Phrase Menus */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="contour-select" className="block text-xs font-medium text-[#9898ad]">
                Melodic Contour
              </label>
              <select
                id="contour-select"
                value={session.melody.contour}
                onChange={(e) => onUpdateMelody({ contour: e.target.value as ContourId })}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-xs font-semibold text-white"
              >
                {CONTOUR_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="phrase-select" className="block text-xs font-medium text-[#9898ad]">
                Phrase Structure
              </label>
              <select
                id="phrase-select"
                value={session.melody.phraseMode}
                onChange={(e) => onUpdateMelody({ phraseMode: e.target.value as PhraseModeId })}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-xs font-semibold text-white"
              >
                {PHRASE_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="voicing-select" className="block text-xs font-medium text-[#9898ad]">
                Harmonic Voicing
              </label>
              <select
                id="voicing-select"
                value={session.melody.voicing}
                onChange={(e) => onUpdateMelody({ voicing: e.target.value as VoicingModeId })}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-xs font-semibold text-white"
              >
                {VOICING_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="groove-select" className="block text-xs font-medium text-[#9898ad]">
                Groove Pocket &amp; Humanize
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <select
                  id="groove-select"
                  aria-label="Groove Pocket"
                  value={session.melody.grooveGrid}
                  onChange={(e) => onUpdateMelody({ grooveGrid: e.target.value as GrooveGridId })}
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2 text-xs font-medium text-white"
                >
                  {GROOVE_OPTIONS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Humanize Feel"
                  value={session.melody.humanize}
                  onChange={(e) => onUpdateMelody({ humanize: e.target.value as HumanizeModeId })}
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2 text-xs font-medium text-white"
                >
                  {HUMANIZE_OPTIONS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Bar Length & Octave Range */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#9898ad]">Bar Length</p>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {BAR_OPTIONS.map((bars) => (
                  <button
                    key={bars}
                    type="button"
                    onClick={() => onUpdateClock({ bars })}
                    className={`min-h-[44px] rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${
                      session.clock.bars === bars
                        ? 'border-violet-500/70 bg-violet-700/30 text-white'
                        : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                    }`}
                  >
                    {bars}B
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#9898ad]">Octave Range</p>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {OCTAVE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateMelody({ octaveRange: opt.id })}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-lg border text-[11px] transition-colors ${
                      session.melody.octaveRange === opt.id
                        ? 'border-violet-500/70 bg-violet-700/30 text-white'
                        : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                    }`}
                  >
                    <span className="font-semibold">{opt.label}</span>
                    <span className="font-mono text-[10px] opacity-75">{opt.range}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Rhythm Density & Dissonance */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#9898ad]">Rhythm &amp; Space</p>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {DENSITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateMelody({ density: opt.id })}
                    className={`min-h-[44px] rounded-lg border text-[11px] font-semibold transition-colors ${
                      session.melody.density === opt.id
                        ? 'border-red-500/60 bg-red-700/30 text-white'
                        : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#9898ad]">Dissonance Bias</p>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {DISSONANCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateMelody({ dissonance: opt.id })}
                    className={`min-h-[44px] rounded-lg border text-[11px] font-semibold transition-colors ${
                      session.melody.dissonance === opt.id
                        ? 'border-violet-500/70 bg-violet-700/30 text-white'
                        : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
