import React, { useState } from 'react';
import {
  ChevronRight,
  Clock,
  Dices,
  Layers,
  Lock,
  Minus,
  Plus,
  Sliders,
  Sparkles,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BAR_OPTIONS,
  BPM_PRESETS,
  DARK_TRAP_ARCHETYPES,
  FILTER_TONES,
  REVERB_SPACES,
  ROOT_NOTES,
  SCALE_LIST,
  SCALES,
  SLOT_STYLE_OPTIONS,
  TAPE_DRIFTS,
  VARIATION_OPTIONS,
} from '../engine/scales';
import {
  ArchetypeId,
  FilterToneId,
  PatternEvent,
  PluginSlot,
  PluginSlotId,
  ReverbSpaceId,
  SlotStyleId,
  StudioSession,
  TapeDriftId,
} from '../engine/types';

interface StudioRackViewProps {
  session: StudioSession;
  patterns: Record<PluginSlotId, PatternEvent[]>;
  onApplyArchetype: (archetypeId: ArchetypeId) => void;
  onApplyArrangement: (mode: 'solo_melody' | 'melody_counter' | 'dark_skeleton' | 'full_rack') => void;
  onToggleSlotEnabled: (slotId: PluginSlotId) => void;
  onToggleSlotMuted: (slotId: PluginSlotId) => void;
  onToggleSlotSolo: (slotId: PluginSlotId) => void;
  onUpdateSlotLevel: (slotId: PluginSlotId, level: number) => void;
  onUpdateSlotStyle: (slotId: PluginSlotId, style: SlotStyleId) => void;
  onInspectSlot: (slotId: PluginSlotId) => void;
  onUpdateClock: (patch: Partial<StudioSession['clock']>) => void;
  onUpdateMelody: (patch: Partial<StudioSession['melody']>) => void;
  onRandomizeSeed: () => void;
  onGoToMelody: () => void;
}

export const StudioRackView: React.FC<StudioRackViewProps> = ({
  session,
  patterns,
  onApplyArchetype,
  onApplyArrangement,
  onToggleSlotEnabled,
  onToggleSlotMuted,
  onToggleSlotSolo,
  onUpdateSlotLevel,
  onUpdateSlotStyle,
  onInspectSlot,
  onUpdateClock,
  onUpdateMelody,
  onRandomizeSeed,
  onGoToMelody,
}) => {
  const [subView, setSubView] = useState<'rack' | 'clock' | 'mixer'>('rack');
  const slots = Object.values(session.slots);
  const coreSlot = slots.find((s) => s.role === 'core')!;
  const modularSlots = slots.filter((s) => s.role === 'modular');
  const scale = SCALES[session.clock.scaleId];
  const activeArch =
    DARK_TRAP_ARCHETYPES.find((a) => a.id === session.melody.archetypeId) ??
    DARK_TRAP_ARCHETYPES[0];

  const renderSlotRow = (slot: PluginSlot) => {
    const eventCount = patterns[slot.id]?.length ?? 0;
    const isCore = slot.role === 'core';
    const styles = SLOT_STYLE_OPTIONS[slot.id] ?? [];

    return (
      <div
        key={slot.id}
        className={`rounded-xl border transition-colors ${
          slot.enabled
            ? isCore
              ? 'border-violet-500/45 bg-[#12121a]'
              : 'border-red-600/35 bg-[#121117]'
            : 'border-[#23232f] bg-[#0c0c11]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 p-3">
          <button
            type="button"
            onClick={() => onInspectSlot(slot.id)}
            className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 text-left"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums ${
                slot.enabled
                  ? isCore
                    ? 'border-violet-500/50 bg-violet-950/50 text-violet-200'
                    : 'border-red-500/45 bg-red-950/45 text-red-200'
                  : 'border-[#262634] bg-[#14141d] text-[#7a7a8e]'
              }`}
            >
              {slot.midiChannel === 10 ? 'DR' : `C${slot.midiChannel}`}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold text-[#f3f3f7]">
                {slot.name}
              </div>
              <p className="truncate text-xs text-[#8e8ea2]">
                {slot.enabled
                  ? `${eventCount} events · Ch ${slot.midiChannel} · ${Math.round(slot.level * 100)}%`
                  : `${isCore ? 'Core' : 'Modular slot'} · Ch ${slot.midiChannel} · Standby`}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#66667a]" />
          </button>

          <div className="flex items-center gap-1">
            {slot.enabled && (
              <>
                <button
                  type="button"
                  onClick={() => onToggleSlotSolo(slot.id)}
                  aria-label={`Solo ${slot.name}`}
                  className={`flex min-h-[44px] min-w-[38px] items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-colors ${
                    slot.solo
                      ? 'border-amber-500/60 bg-amber-900/40 text-amber-200'
                      : 'border-[#262634] bg-[#14141d] text-[#8a8a9e] hover:text-white'
                  }`}
                >
                  S
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSlotMuted(slot.id)}
                  aria-label={slot.muted ? `Unmute ${slot.name}` : `Mute ${slot.name}`}
                  className={`flex min-h-[44px] min-w-[40px] items-center justify-center rounded-lg border text-xs transition-colors ${
                    slot.muted
                      ? 'border-red-500/50 bg-red-950/50 text-red-300'
                      : 'border-[#262634] bg-[#14141d] text-[#a0a0b4] hover:text-white'
                  }`}
                >
                  {slot.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </>
            )}

            <button
              type="button"
              role="switch"
              aria-checked={slot.enabled}
              aria-label={`Toggle ${slot.name}`}
              onClick={() => onToggleSlotEnabled(slot.id)}
              className={`min-h-[44px] min-w-[52px] rounded-lg border px-2 font-mono text-xs font-semibold uppercase tracking-wide transition-colors ${
                slot.enabled
                  ? isCore
                    ? 'border-violet-500/60 bg-violet-700/30 text-violet-100'
                    : 'border-red-500/60 bg-red-700/30 text-red-100'
                  : 'border-[#262634] bg-[#14141d] text-[#7a7a8e] hover:text-[#b4b4c6]'
              }`}
            >
              {slot.enabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Inline style menu for modular slots */}
        {!isCore && styles.length > 1 && (
          <div className="border-t border-[#1e1e28] px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#84849a]">Pattern Style</span>
              <select
                aria-label={`${slot.name} Pattern Style`}
                value={slot.style}
                onChange={(e) => onUpdateSlotStyle(slot.id, e.target.value as SlotStyleId)}
                className="min-h-[36px] rounded-lg border border-[#262634] bg-[#14141d] px-2.5 text-xs font-medium text-[#e2e2ee] focus:border-red-500 focus:outline-none"
              >
                {styles.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 3-tab Studio switcher */}
      <div className="grid grid-cols-3 rounded-xl border border-[#242430] bg-[#0d0d13] p-1">
        <button
          type="button"
          onClick={() => setSubView('rack')}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors sm:text-sm ${
            subView === 'rack' ? 'bg-[#1a1a24] text-white' : 'text-[#8c8ca0] hover:text-white'
          }`}
        >
          <Layers className="h-4 w-4 text-violet-400" />
          Rack
        </button>
        <button
          type="button"
          onClick={() => setSubView('clock')}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors sm:text-sm ${
            subView === 'clock' ? 'bg-[#1a1a24] text-white' : 'text-[#8c8ca0] hover:text-white'
          }`}
        >
          <Clock className="h-4 w-4 text-red-400" />
          Clock
        </button>
        <button
          type="button"
          onClick={() => setSubView('mixer')}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors sm:text-sm ${
            subView === 'mixer' ? 'bg-[#1a1a24] text-white' : 'text-[#8c8ca0] hover:text-white'
          }`}
        >
          <Sliders className="h-4 w-4 text-violet-300" />
          Mixer &amp; Space
        </button>
      </div>

      {/* Shared Master Grid Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#22222d] bg-[#0d0d13] px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#8a8a9e]">{activeArch.name}</p>
          <p className="mt-0.5 truncate font-mono text-sm font-semibold tabular-nums text-[#f2f2f6]">
            {ROOT_NOTES[session.clock.root]} {scale.name} · {session.clock.bpm} BPM{' '}
            {session.clock.halfTime ? 'Half-Time' : 'Straight'} · {session.clock.bars}B
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateClock({ variation: (session.clock.variation % 8) + 1 })
            }
            className="min-h-[38px] rounded-lg border border-violet-500/40 bg-violet-950/35 px-2.5 font-mono text-xs font-semibold tabular-nums text-violet-200 hover:bg-violet-900/45"
          >
            Var {session.clock.variation}/8
          </button>
          <button
            type="button"
            onClick={onRandomizeSeed}
            className="min-h-[38px] rounded-lg border border-[#282836] bg-[#14141d] px-2.5 font-mono text-xs font-semibold tabular-nums text-[#d6d6e6] hover:text-white"
          >
            #{session.clock.seed}
          </button>
        </div>
      </div>

      {subView === 'rack' && (
        <div className="space-y-4">
          {/* Dark Trap Archetype & Quick Arrangement Macros */}
          <div className="grid gap-3 rounded-xl border border-[#242430] bg-[#0e0e14] p-4 lg:grid-cols-2">
            <div>
              <label htmlFor="studio-arch-select" className="flex items-center gap-1.5 text-xs font-medium text-[#9898ad]">
                <Sparkles className="h-3.5 w-3.5 text-red-400" />
                Dark Trap Archetype
              </label>
              <select
                id="studio-arch-select"
                value={session.melody.archetypeId}
                onChange={(e) => onApplyArchetype(e.target.value as ArchetypeId)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-sm font-medium text-white focus:border-red-500 focus:outline-none"
              >
                {DARK_TRAP_ARCHETYPES.map((arch) => (
                  <option key={arch.id} value={arch.id}>
                    {arch.name} — {arch.tag} ({arch.bpm} BPM)
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-[#848498]">{activeArch.mood}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#9898ad]">
                Quick Rack Arrangement
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onApplyArrangement('solo_melody')}
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2.5 text-xs font-semibold text-[#d2d2e4] hover:border-violet-500/60 hover:text-white"
                >
                  Melody Only
                </button>
                <button
                  type="button"
                  onClick={() => onApplyArrangement('melody_counter')}
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2.5 text-xs font-semibold text-[#d2d2e4] hover:border-violet-500/60 hover:text-white"
                >
                  Melody + Counter
                </button>
                <button
                  type="button"
                  onClick={() => onApplyArrangement('dark_skeleton')}
                  className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-2.5 text-xs font-semibold text-[#d2d2e4] hover:border-red-500/60 hover:text-white"
                >
                  808 + Beat 3 Snare
                </button>
                <button
                  type="button"
                  onClick={() => onApplyArrangement('full_rack')}
                  className="min-h-[44px] rounded-lg border border-red-500/45 bg-red-950/25 px-2.5 text-xs font-semibold text-red-100 hover:bg-red-900/35"
                >
                  Arm Full Rack
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Active Core Engine */}
            <section className="space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">Active Core Generator</h2>
                  <p className="text-xs text-[#8a8a9e]">
                    Primary haunting melody engine
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onGoToMelody}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-950/35 px-3 text-xs font-medium text-violet-200 hover:bg-violet-900/45"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Edit Melody
                </button>
              </div>

              {renderSlotRow(coreSlot)}

              <div className="rounded-xl border border-[#22222d] bg-[#0c0c11] p-4 text-xs leading-relaxed text-[#9a9aae]">
                <p className="font-medium text-[#d4d4e0]">
                  Contour: {session.melody.contour.replace('_', ' ')} · Voicing:{' '}
                  {session.melody.voicing.replace('_', ' ')}
                </p>
                <p className="mt-1">
                  {session.clock.halfTime
                    ? `Half-time drag active at ${session.clock.bpm} BPM with beat-3 snare pocket and negative-space phrasing.`
                    : `Straight grid active at ${session.clock.bpm} BPM.`}
                </p>
              </div>
            </section>

            {/* Extensible Modular Plugin Slots */}
            <section className="space-y-3 lg:col-span-7">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Modular Plugin Slots
                </h2>
                <p className="text-xs text-[#8a8a9e]">
                  Switch any slot ON to layer into Web Audio preview &amp; multi-stem MIDI export, or select its rhythmic style directly.
                </p>
              </div>

              <div className="space-y-2.5">
                {modularSlots.map((slot) => renderSlotRow(slot))}
              </div>
            </section>
          </div>
        </div>
      )}

      {subView === 'clock' && (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Tempo & Half-Time Card */}
          <div className="space-y-4 rounded-xl border border-[#242430] bg-[#0e0e14] p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Tempo &amp; Half-Time Grid</h3>
                <p className="text-xs text-[#8a8a9e]">Slow 64–84 or double-time 130–164 BPM</p>
              </div>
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
                Half-Time: {session.clock.halfTime ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdateClock({ bpm: Math.max(55, session.clock.bpm - 1) })}
                aria-label="Decrease BPM"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#282836] bg-[#14141d] text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <select
                aria-label="Master BPM Preset"
                value={
                  BPM_PRESETS.includes(session.clock.bpm as (typeof BPM_PRESETS)[number])
                    ? session.clock.bpm
                    : 'custom'
                }
                onChange={(e) => {
                  if (e.target.value !== 'custom') {
                    const val = Number(e.target.value);
                    onUpdateClock({ bpm: val, halfTime: val >= 110 ? true : session.clock.halfTime });
                  }
                }}
                className="min-h-[44px] flex-1 rounded-lg border border-[#282836] bg-[#14141d] px-3 font-mono text-sm font-semibold tabular-nums text-white focus:border-red-500 focus:outline-none"
              >
                {!BPM_PRESETS.includes(session.clock.bpm as (typeof BPM_PRESETS)[number]) && (
                  <option value="custom">{session.clock.bpm} BPM (Custom)</option>
                )}
                {BPM_PRESETS.map((bpm) => (
                  <option key={bpm} value={bpm}>
                    {bpm} BPM {bpm >= 110 ? '· Double-Time Grid' : '· Slow Grid'}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onUpdateClock({ bpm: Math.min(185, session.clock.bpm + 1) })}
                aria-label="Increase BPM"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#282836] bg-[#14141d] text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-[#8a8a9e]">Bar Length</p>
              <div className="grid grid-cols-4 gap-2">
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
                    {bars} {bars === 1 ? 'Bar' : 'Bars'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Scale, Seed & Variation Card */}
          <div className="space-y-4 rounded-xl border border-[#242430] bg-[#0e0e14] p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Scale, Seed &amp; Variations</h3>
                <p className="text-xs text-[#8a8a9e]">11 dark/exotic scales · 8 variations per seed</p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateClock({ seedLocked: !session.clock.seedLocked })}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium ${
                  session.clock.seedLocked
                    ? 'border-amber-500/50 bg-amber-950/40 text-amber-200'
                    : 'border-[#282836] bg-[#14141d] text-[#9898ad]'
                }`}
              >
                {session.clock.seedLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                {session.clock.seedLocked ? 'Locked' : 'Unlocked'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <select
                aria-label="Root Note"
                value={session.clock.root}
                onChange={(e) => onUpdateClock({ root: Number(e.target.value) })}
                className="min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-3 font-mono text-sm font-semibold text-white focus:border-violet-500 focus:outline-none"
              >
                {ROOT_NOTES.map((note, idx) => (
                  <option key={note} value={idx}>
                    Root {note}
                  </option>
                ))}
              </select>

              <select
                aria-label="Scale Mode"
                value={session.clock.scaleId}
                onChange={(e) =>
                  onUpdateClock({ scaleId: e.target.value as StudioSession['clock']['scaleId'] })
                }
                className="col-span-2 min-h-[44px] rounded-lg border border-[#282836] bg-[#14141d] px-3 text-sm font-medium text-white focus:border-violet-500 focus:outline-none"
              >
                {SCALE_LIST.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.mood}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateClock({ seed: Math.max(1, session.clock.seed - 1) })
                }
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#282836] bg-[#14141d] text-white"
                aria-label="Previous Seed"
              >
                <Minus className="h-4 w-4" />
              </button>
              <div className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#282836] bg-[#111118] font-mono text-sm font-semibold tabular-nums text-violet-300">
                #{session.clock.seed}
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateClock({ seed: Math.min(99999, session.clock.seed + 1) })
                }
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#282836] bg-[#14141d] text-white"
                aria-label="Next Seed"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onRandomizeSeed}
                disabled={session.clock.seedLocked}
                className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-red-500/50 bg-red-700/25 px-3 text-xs font-semibold text-red-100 hover:bg-red-700/35 disabled:opacity-40"
              >
                <Dices className="h-4 w-4" />
                Roll
              </button>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium text-[#8a8a9e]">
                Pattern Variation (Take 1–8)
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
      )}

      {subView === 'mixer' && (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Per-Slot Rack Mixer */}
          <div className="space-y-3 rounded-xl border border-[#242430] bg-[#0e0e14] p-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Rack Channel Mixer</h3>
              <p className="text-xs text-[#8a8a9e]">Per-module output gain, solo, and mute</p>
            </div>

            <div className="space-y-3">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className={`rounded-xl border p-3 ${
                    slot.enabled
                      ? 'border-[#282836] bg-[#12121a]'
                      : 'border-[#1e1e28] bg-[#0b0b10] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{slot.name}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs tabular-nums text-violet-300">
                        {Math.round(slot.level * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSlotSolo(slot.id)}
                        className={`min-h-[32px] min-w-[32px] rounded border font-mono text-[11px] font-semibold ${
                          slot.solo
                            ? 'border-amber-500/60 bg-amber-900/40 text-amber-200'
                            : 'border-[#282836] bg-[#161620] text-[#8a8a9e]'
                        }`}
                      >
                        S
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSlotMuted(slot.id)}
                        className={`min-h-[32px] min-w-[32px] rounded border font-mono text-[11px] font-semibold ${
                          slot.muted
                            ? 'border-red-500/60 bg-red-900/40 text-red-200'
                            : 'border-[#282836] bg-[#161620] text-[#8a8a9e]'
                        }`}
                      >
                        M
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(slot.level * 100)}
                    onChange={(e) => onUpdateSlotLevel(slot.id, Number(e.target.value) / 100)}
                    aria-label={`${slot.name} Level`}
                    className="mt-2 h-2 w-full cursor-pointer rounded-lg bg-[#1d1d29]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Master Tonal & Haunting Space Shaping */}
          <div className="space-y-4 rounded-xl border border-[#242430] bg-[#0e0e14] p-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Dark Tone &amp; Space</h3>
              <p className="text-xs text-[#8a8a9e]">Global filter, reverb chamber, tape drift &amp; sub shadow</p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#9898ad]">Master Filter Tone</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FILTER_TONES.map((tone) => (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => onUpdateMelody({ filterTone: tone.id as FilterToneId })}
                    className={`min-h-[44px] rounded-lg border text-xs font-semibold ${
                      session.melody.filterTone === tone.id
                        ? 'border-violet-500/70 bg-violet-700/30 text-white'
                        : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                    }`}
                  >
                    {tone.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#9898ad]">Reverb Chamber</p>
              <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {REVERB_SPACES.map((space) => (
                  <button
                    key={space.id}
                    type="button"
                    onClick={() => onUpdateMelody({ reverbSpace: space.id as ReverbSpaceId })}
                    className={`min-h-[44px] rounded-lg border text-xs font-semibold ${
                      session.melody.reverbSpace === space.id
                        ? 'border-red-500/60 bg-red-700/30 text-white'
                        : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                    }`}
                  >
                    {space.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#9898ad]">Tape Pitch Detune</p>
              <div className="mt-1.5 grid grid-cols-4 gap-2">
                {TAPE_DRIFTS.map((drift) => (
                  <button
                    key={drift.id}
                    type="button"
                    onClick={() => onUpdateMelody({ tapeDrift: drift.id as TapeDriftId })}
                    className={`min-h-[44px] rounded-lg border text-xs font-semibold ${
                      session.melody.tapeDrift === drift.id
                        ? 'border-violet-500/70 bg-violet-700/30 text-white'
                        : 'border-[#282836] bg-[#14141d] text-[#8f8fa3] hover:text-white'
                    }`}
                  >
                    {drift.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#22222d] bg-[#111118] p-3">
              <div>
                <p className="text-xs font-semibold text-white">Sub-Octave Shadow (-12)</p>
                <p className="text-[11px] text-[#8a8a9e]">Adds ghostly low sine weight beneath melody</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={session.melody.subShadow}
                onClick={() => onUpdateMelody({ subShadow: !session.melody.subShadow })}
                className={`min-h-[44px] min-w-[58px] rounded-lg border px-3 font-mono text-xs font-semibold ${
                  session.melody.subShadow
                    ? 'border-red-500/60 bg-red-700/30 text-red-100'
                    : 'border-[#282836] bg-[#14141d] text-[#8f8fa3]'
                }`}
              >
                {session.melody.subShadow ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
