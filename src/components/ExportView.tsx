import React, { useMemo, useState } from 'react';
import { Check, Download, FileAudio, FileCode2 } from 'lucide-react';
import { buildMidiBytes, downloadMidiFile } from '../engine/midiExport';
import { ROOT_NOTES, SCALES } from '../engine/scales';
import { downloadStandaloneHtml } from '../engine/standaloneExporter';
import { PatternEvent, PluginSlotId, StudioSession } from '../engine/types';

interface ExportViewProps {
  session: StudioSession;
  patterns: Record<PluginSlotId, PatternEvent[]>;
}

export const ExportView: React.FC<ExportViewProps> = ({ session, patterns }) => {
  const allSlots = Object.values(session.slots);
  const [selectedStems, setSelectedStems] = useState<Record<PluginSlotId, boolean>>({
    melody: true,
    counterMelody: session.slots.counterMelody.enabled,
    bass808: session.slots.bass808.enabled,
    kick: session.slots.kick.enabled,
    snare: session.slots.snare.enabled,
    hihats: session.slots.hihats.enabled,
  });
  const [lastExportMsg, setLastExportMsg] = useState<string | null>(null);

  const chosenIds = useMemo(
    () =>
      (Object.keys(selectedStems) as PluginSlotId[]).filter(
        (id) => selectedStems[id],
      ),
    [selectedStems],
  );

  // Sync newly enabled slots gracefully or let user toggle any stem
  const estimatedBytes = useMemo(() => {
    const stems = chosenIds.length > 0 ? chosenIds : (['melody'] as PluginSlotId[]);
    return buildMidiBytes(session, patterns, stems).byteLength;
  }, [chosenIds, patterns, session]);

  const totalSelectedEvents = useMemo(
    () =>
      chosenIds.reduce((sum, id) => sum + (patterns[id]?.length ?? 0), 0),
    [chosenIds, patterns],
  );

  const toggleStem = (id: PluginSlotId) => {
    setSelectedStems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleMultiStemExport = () => {
    const stems = chosenIds.length > 0 ? chosenIds : (['melody'] as PluginSlotId[]);
    const file = downloadMidiFile(session, patterns, stems, 'multi-stem');
    setLastExportMsg(`Saved ${file}`);
  };

  const handleMelodyOnlyExport = () => {
    const file = downloadMidiFile(session, patterns, ['melody'], 'melody');
    setLastExportMsg(`Saved ${file}`);
  };

  const handleStandaloneHtmlExport = () => {
    const file = downloadStandaloneHtml();
    setLastExportMsg(`Saved standalone offline studio: ${file}`);
  };

  const scale = SCALES[session.clock.scaleId];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#262634] bg-[#0e0e14] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-white">Multi-Stem MIDI Export</h2>
            <p className="text-xs text-[#8a8a9e]">
              Standard MIDI File Format 1 · 480 PPQN · {ROOT_NOTES[session.clock.root]}{' '}
              {scale.name} · {session.clock.bpm} BPM
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-violet-300">
            {chosenIds.length} {chosenIds.length === 1 ? 'stem' : 'stems'} ·{' '}
            {totalSelectedEvents} events · {estimatedBytes} bytes
          </p>
        </div>

        {lastExportMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-violet-500/40 bg-violet-950/35 px-3 py-2 text-xs text-violet-100">
            <Check className="h-4 w-4 shrink-0 text-violet-300" />
            <span className="truncate">{lastExportMsg}</span>
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Stem Selector */}
        <div className="space-y-2.5 rounded-xl border border-[#242430] bg-[#0d0d13] p-4 lg:col-span-7">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-semibold text-white">Included MIDI Tracks</h3>
            <span className="text-xs text-[#848498]">Tap to include/exclude</span>
          </div>

          {allSlots.map((slot) => {
            const active = selectedStems[slot.id];
            const eventCount = patterns[slot.id]?.length ?? 0;

            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => toggleStem(slot.id)}
                className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-violet-500/50 bg-[#14131e]'
                    : 'border-[#22222d] bg-[#0b0b10] opacity-75 hover:opacity-100'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{slot.name}</p>
                  <p className="font-mono text-xs tabular-nums text-[#8a8a9e]">
                    Ch {slot.midiChannel} ·{' '}
                    {slot.enabled
                      ? `${eventCount} active notes`
                      : 'Modular slot off (turn ON in Studio to populate)'}
                  </p>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs ${
                    active
                      ? 'border-violet-400 bg-violet-600 text-white'
                      : 'border-[#333344] bg-[#161620] text-transparent'
                  }`}
                >
                  ✓
                </span>
              </button>
            );
          })}

          <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleMultiStemExport}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-600"
            >
              <Download className="h-4 w-4" />
              Export Multi-Stem .mid
            </button>

            <button
              type="button"
              onClick={handleMelodyOnlyExport}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#2c2c3c] bg-[#15151f] px-4 text-sm font-medium text-[#e4e4f0] hover:border-violet-500/60"
            >
              <FileAudio className="h-4 w-4 text-violet-400" />
              Export Melody Only .mid
            </button>
          </div>
        </div>

        {/* DAW Notes + Standalone Single-File HTML Studio */}
        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-2.5 rounded-xl border border-[#242430] bg-[#0d0d13] p-4">
            <h3 className="text-sm font-semibold text-white">Mobile DAW Routing</h3>
            <div className="space-y-2 text-xs leading-relaxed text-[#9898ad]">
              <p>
                <span className="font-semibold text-[#e6e6f2]">Caustic 3:</span> Open a
                PCMSynth or SubSynth machine, tap Pattern Sequencer menu, and import the
                exported `.mid` file straight onto the piano roll.
              </p>
              <p>
                <span className="font-semibold text-[#e6e6f2]">n-Track Studio:</span>{' '}
                Use Import MIDI File in your song timeline—SMF Format 1 splits Melody,
                Counter-Melody, 808, and Ch 10 percussion into separate tracks with tempo
                metadata intact.
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-red-600/35 bg-[#120e12] p-4">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Offline Single-File Studio (.html)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#9e9eb2]">
                Save a completely self-contained HTML/CSS/JS version of GothicPulse that
                runs locally in any mobile or desktop browser with zero external
                dependencies or build steps.
              </p>
            </div>

            <button
              type="button"
              onClick={handleStandaloneHtmlExport}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-red-500/60 bg-red-900/35 px-4 text-sm font-semibold text-red-100 hover:bg-red-800/45"
            >
              <FileCode2 className="h-4 w-4" />
              Download Single-File HTML Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
