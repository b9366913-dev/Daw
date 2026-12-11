import React from 'react';
import { X } from 'lucide-react';
import { DARK_TRAP_ARCHETYPES } from '../engine/scales';
import { ArchetypeId } from '../engine/types';

interface NewSessionModalProps {
  open: boolean;
  onClose: () => void;
  onStartFresh: (archetypeId: ArchetypeId) => void;
}

export const NewSessionModal: React.FC<NewSessionModalProps> = ({
  open,
  onClose,
  onStartFresh,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Start New Session"
    >
      <div className="flex max-h-[85vh] w-full max-w-md flex-col rounded-t-2xl border border-[#2c2c3a] bg-[#0d0d13] sm:rounded-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#303040] sm:hidden" />

        <div className="flex items-center justify-between border-b border-[#22222d] px-4 py-3.5">
          <div>
            <h2 className="text-base font-semibold text-white">New Studio Session</h2>
            <p className="text-xs text-[#8a8a9e]">
              Initialize rack from a dark-trap archetype &amp; roll a fresh seed
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel New Session"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#262634] bg-[#14141d] text-[#a6a6bc] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {DARK_TRAP_ARCHETYPES.map((arch) => (
            <button
              key={arch.id}
              type="button"
              onClick={() => {
                onStartFresh(arch.id);
                onClose();
              }}
              className="flex min-h-[54px] w-full flex-col justify-center rounded-xl border border-[#262634] bg-[#13131b] px-3.5 py-2.5 text-left transition-colors hover:border-red-500/60 hover:bg-[#19141b]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white">{arch.name}</span>
                <span className="font-mono text-xs tabular-nums text-violet-300">
                  {arch.bpm} BPM {arch.halfTime ? 'Half-Time' : ''}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#8a8a9e]">{arch.mood}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
