import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { defaultParamsForSlot } from '../engine/scales';
import { MatrixParams, PluginSlot, PluginSlotId } from '../engine/types';

interface ParameterEditModalProps {
  slot: PluginSlot | null;
  onClose: () => void;
  onUpdateParams: (slotId: PluginSlotId, params: MatrixParams) => void;
}

export const ParameterEditModal: React.FC<ParameterEditModalProps> = ({
  slot,
  onClose,
  onUpdateParams,
}) => {
  if (!slot) return null;

  const updateField = <K extends keyof MatrixParams>(key: K, value: number) => {
    onUpdateParams(slot.id, { ...slot.params, [key]: value });
  };

  const controls: Array<{
    key: keyof MatrixParams;
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
  }> = [
    { key: 'probability', label: 'Probability Weight', min: 20, max: 100, step: 2, unit: '%' },
    { key: 'gateLength', label: 'Gate Length', min: 25, max: 150, step: 5, unit: '%' },
    { key: 'accentOffset', label: 'Accent Velocity Offset', min: -20, max: 25, step: 1, unit: '' },
    { key: 'swingMicro', label: 'Swing Micro-Timing', min: 0, max: 25, step: 1, unit: '%' },
    { key: 'octaveSpread', label: 'Octave Spread', min: 1, max: 3, step: 1, unit: ' oct' },
    { key: 'ccModDepth', label: 'CC Modulation Depth', min: 0, max: 127, step: 4, unit: '' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Tune ${slot.name} Matrix`}
    >
      <div className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-2xl border border-[#2c2c3a] bg-[#0d0d13] sm:rounded-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#303040] sm:hidden" />

        <div className="flex items-center justify-between border-b border-[#22222d] px-4 py-3.5">
          <div>
            <h2 className="text-base font-semibold text-white">{slot.name} Matrix</h2>
            <p className="text-xs text-[#8a8a9e]">Menu-driven generative weights &amp; timing</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Parameter Editor"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#262634] bg-[#14141d] text-[#a6a6bc] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {controls.map((ctrl) => {
            const val = slot.params[ctrl.key];
            return (
              <div
                key={ctrl.key}
                className="rounded-xl border border-[#22222d] bg-[#111118] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <label htmlFor={`param-${ctrl.key}`} className="text-xs font-medium text-[#d4d4e4]">
                    {ctrl.label}
                  </label>
                  <span className="font-mono text-sm font-semibold tabular-nums text-violet-300">
                    {ctrl.key === 'accentOffset' && val > 0 ? `+${val}` : val}
                    {ctrl.unit}
                  </span>
                </div>
                <input
                  id={`param-${ctrl.key}`}
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={val}
                  onChange={(e) => updateField(ctrl.key, Number(e.target.value))}
                  className="mt-2.5 h-2 w-full cursor-pointer rounded-lg bg-[#1d1d29]"
                />
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5 border-t border-[#22222d] p-4">
          <button
            type="button"
            onClick={() => onUpdateParams(slot.id, defaultParamsForSlot(slot.id))}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#282836] bg-[#14141d] text-xs font-semibold text-[#c4c4d8] hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] rounded-xl bg-red-700 text-sm font-semibold text-white hover:bg-red-600"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
