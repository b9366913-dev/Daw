import React, { useState } from 'react';
import { Play, Sliders, Square, Volume2, VolumeX, X } from 'lucide-react';
import { midiNoteToName, SLOT_STYLE_OPTIONS } from '../engine/scales';
import { PatternEvent, PluginSlot, PluginSlotId, SlotStyleId } from '../engine/types';

interface PluginInspectorDrawerProps {
  slot: PluginSlot | null;
  events: PatternEvent[];
  isPlaying: boolean;
  onClose: () => void;
  onToggleEnabled: (slotId: PluginSlotId) => void;
  onToggleMuted: (slotId: PluginSlotId) => void;
  onToggleSolo: (slotId: PluginSlotId) => void;
  onUpdateLevel: (slotId: PluginSlotId, level: number) => void;
  onUpdateStyle: (slotId: PluginSlotId, style: SlotStyleId) => void;
  onUpdateMidiChannel: (slotId: PluginSlotId, channel: number) => void;
  onTogglePlay: () => void;
  onOpenParameterEdit: (slotId: PluginSlotId) => void;
}

export const PluginInspectorDrawer: React.FC<PluginInspectorDrawerProps> = ({
  slot,
  events,
  isPlaying,
  onClose,
  onToggleEnabled,
  onToggleMuted,
  onToggleSolo,
  onUpdateLevel,
  onUpdateStyle,
  onUpdateMidiChannel,
  onTogglePlay,
  onOpenParameterEdit,
}) => {
  const [tab, setTab] = useState<'params' | 'routing'>('params');

  if (!slot) return null;

  const styleOptions = SLOT_STYLE_OPTIONS[slot.id] ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${slot.name} Inspector`}
    >
      <div className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-2xl border border-[#2c2c3a] bg-[#0d0d13] sm:rounded-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#303040] sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#22222d] px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-white">{slot.name}</h2>
            <p className="truncate text-xs text-[#8a8a9e]">{slot.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Inspector"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#262634] bg-[#14141d] text-[#a6a6bc] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="grid grid-cols-2 gap-2 border-b border-[#22222d] px-4 py-2.5">
          <button
            type="button"
            onClick={() => setTab('params')}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors ${
              tab === 'params'
                ? 'bg-[#1c1c28] text-white'
                : 'text-[#848498] hover:text-white'
            }`}
          >
            Parameters &amp; Style
          </button>
          <button
            type="button"
            onClick={() => setTab('routing')}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors ${
              tab === 'routing'
                ? 'bg-[#1c1c28] text-white'
                : 'text-[#848498] hover:text-white'
            }`}
          >
            MIDI Routing &amp; Level
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {/* Enable / Solo / Mute + Mini Audition */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242430] bg-[#12121a] p-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={slot.enabled}
                onClick={() => onToggleEnabled(slot.id)}
                className={`min-h-[44px] rounded-lg border px-3 font-mono text-xs font-semibold ${
                  slot.enabled
                    ? 'border-violet-500/60 bg-violet-700/30 text-white'
                    : 'border-[#282836] bg-[#171722] text-[#8a8a9e]'
                }`}
              >
                {slot.enabled ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => onToggleSolo(slot.id)}
                className={`min-h-[44px] min-w-[44px] rounded-lg border font-mono text-xs font-semibold ${
                  slot.solo
                    ? 'border-amber-500/60 bg-amber-900/40 text-amber-200'
                    : 'border-[#282836] bg-[#171722] text-[#b8b8cc]'
                }`}
              >
                S
              </button>

              <button
                type="button"
                onClick={() => onToggleMuted(slot.id)}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium ${
                  slot.muted
                    ? 'border-red-500/60 bg-red-950/50 text-red-200'
                    : 'border-[#282836] bg-[#171722] text-[#b8b8cc]'
                }`}
              >
                {slot.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {slot.muted ? 'Muted' : 'Live'}
              </button>
            </div>

            <button
              type="button"
              onClick={onTogglePlay}
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-red-500/50 bg-red-700/25 px-3 text-xs font-semibold text-red-100"
            >
              {isPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              {isPlaying ? 'Stop' : 'Preview'}
            </button>
          </div>

          {tab === 'params' ? (
            <>
              {styleOptions.length > 1 && (
                <div>
                  <label htmlFor="inspector-style-select" className="block text-xs font-medium text-[#9898ad]">
                    Modular Pattern Style
                  </label>
                  <select
                    id="inspector-style-select"
                    value={slot.style}
                    onChange={(e) => onUpdateStyle(slot.id, e.target.value as SlotStyleId)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 text-sm font-medium text-white"
                  >
                    {styleOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-[#22222d] bg-[#111118] p-3">
                  <p className="text-[11px] text-[#8a8a9e]">Probability Weight</p>
                  <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
                    {slot.params.probability}%
                  </p>
                </div>
                <div className="rounded-lg border border-[#22222d] bg-[#111118] p-3">
                  <p className="text-[11px] text-[#8a8a9e]">Gate Length</p>
                  <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
                    {slot.params.gateLength}%
                  </p>
                </div>
                <div className="rounded-lg border border-[#22222d] bg-[#111118] p-3">
                  <p className="text-[11px] text-[#8a8a9e]">Accent Offset</p>
                  <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
                    {slot.params.accentOffset > 0 ? `+${slot.params.accentOffset}` : slot.params.accentOffset}
                  </p>
                </div>
                <div className="rounded-lg border border-[#22222d] bg-[#111118] p-3">
                  <p className="text-[11px] text-[#8a8a9e]">Swing Micro-Timing</p>
                  <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
                    {slot.params.swingMicro}%
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#22222d] bg-[#111118] p-3">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#b8b8cc]">Generated Pattern Strip</span>
                  <span className="font-mono tabular-nums text-[#8a8a9e]">
                    {events.length} events
                  </span>
                </div>
                {events.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 font-mono text-[11px] tabular-nums text-violet-200">
                    {events.slice(0, 12).map((ev) => (
                      <span key={ev.id} className="text-[#c2c2d6]">
                        S{ev.step + 1}:{slot.kind === 'percussion' ? ev.midiNote : midiNoteToName(ev.midiNote)}
                      </span>
                    ))}
                    {events.length > 12 && (
                      <span className="text-[#7e7e94]">+{events.length - 12} more</span>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[#7e7e94]">
                    Slot is on standby. Turn Power ON to generate events on the shared clock.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenParameterEdit(slot.id)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 text-sm font-semibold text-white hover:bg-violet-600"
              >
                <Sliders className="h-4 w-4" />
                Tune Matrix Parameters
              </button>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#22222d] bg-[#111118] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#d4d4e4]">Channel Mix Level</span>
                  <span className="font-mono font-semibold tabular-nums text-violet-300">
                    {Math.round(slot.level * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(slot.level * 100)}
                  onChange={(e) => onUpdateLevel(slot.id, Number(e.target.value) / 100)}
                  aria-label={`${slot.name} Channel Level`}
                  className="mt-2.5 h-2 w-full cursor-pointer rounded-lg bg-[#1d1d29]"
                />
              </div>

              <div>
                <label htmlFor="midi-channel-select" className="block text-xs font-medium text-[#9898ad]">
                  Target MIDI Channel
                </label>
                <select
                  id="midi-channel-select"
                  value={slot.midiChannel}
                  onChange={(e) => onUpdateMidiChannel(slot.id, Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#282836] bg-[#14141d] px-3 font-mono text-sm font-semibold text-white"
                >
                  {Array.from({ length: 16 }).map((_, idx) => {
                    const ch = idx + 1;
                    return (
                      <option key={ch} value={ch}>
                        Channel {ch} {ch === 10 ? '(Standard Drums)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="rounded-xl border border-[#22222d] bg-[#111118] p-3.5 text-xs leading-relaxed text-[#9a9aae]">
                <p className="font-semibold text-white">Architecture Note</p>
                <p className="mt-1">{slot.architectureNote}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
