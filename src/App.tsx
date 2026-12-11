import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Layers,
  Music2,
  Play,
  RotateCcw,
  Sliders,
  Square,
} from 'lucide-react';
import { ExportView } from './components/ExportView';
import { MelodyGeneratorView } from './components/MelodyGeneratorView';
import { NewSessionModal } from './components/NewSessionModal';
import { ParameterEditModal } from './components/ParameterEditModal';
import { PluginInspectorDrawer } from './components/PluginInspectorDrawer';
import { PreviewTransportView } from './components/PreviewTransportView';
import { StudioRackView } from './components/StudioRackView';
import { audioEngine } from './engine/audioEngine';
import { generateAllPatterns } from './engine/generator';
import {
  createInitialSession,
  DARK_TRAP_ARCHETYPES,
  ROOT_NOTES,
} from './engine/scales';
import {
  ArchetypeId,
  MatrixParams,
  NavTab,
  PluginSlotId,
  SlotStyleId,
  StudioSession,
} from './engine/types';

const STORAGE_KEY = 'gothicpulse_studio_session_v2';

function loadSavedSession(): StudioSession {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSession();
    const parsed = JSON.parse(raw) as StudioSession;
    if (
      parsed?.clock?.variation &&
      parsed?.melody?.archetypeId &&
      parsed?.slots?.melody?.style
    ) {
      return parsed;
    }
  } catch {
    // Fallback to initial dark-trap session
  }
  return createInitialSession();
}

export default function App() {
  const [session, setSession] = useState<StudioSession>(() => loadSavedSession());
  const [activeTab, setActiveTab] = useState<NavTab>('melody');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [inspectedSlotId, setInspectedSlotId] = useState<PluginSlotId | null>(null);
  const [paramEditSlotId, setParamEditSlotId] = useState<PluginSlotId | null>(null);
  const [newSessionOpen, setNewSessionOpen] = useState(false);

  const patterns = useMemo(() => generateAllPatterns(session), [session]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  useEffect(() => {
    audioEngine.syncSession(session, patterns);
  }, [session, patterns]);

  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (audioEngine.getIsPlaying()) {
      audioEngine.stop();
      setIsPlaying(false);
      setCurrentStep(0);
    } else {
      audioEngine.start(session, patterns, (step, playing) => {
        setCurrentStep(step);
        setIsPlaying(playing);
      });
    }
  }, [session, patterns]);

  const handleUpdateClock = useCallback(
    (patch: Partial<StudioSession['clock']>) => {
      setSession((prev) => ({
        ...prev,
        clock: { ...prev.clock, ...patch },
      }));
    },
    [],
  );

  const handleUpdateMelody = useCallback(
    (patch: Partial<StudioSession['melody']>) => {
      setSession((prev) => ({
        ...prev,
        melody: { ...prev.melody, ...patch },
      }));
    },
    [],
  );

  const handleApplyArchetype = useCallback((archetypeId: ArchetypeId) => {
    const arch = DARK_TRAP_ARCHETYPES.find((a) => a.id === archetypeId);
    if (!arch) return;
    const enabledSet = new Set<PluginSlotId>(arch.enableSlots ?? ['melody']);

    setSession((prev) => {
      const nextSlots = { ...prev.slots };
      (Object.keys(nextSlots) as PluginSlotId[]).forEach((id) => {
        nextSlots[id] = {
          ...nextSlots[id],
          enabled: id === 'melody' ? true : enabledSet.has(id),
          muted: false,
          solo: false,
        };
      });

      return {
        ...prev,
        clock: {
          ...prev.clock,
          bpm: arch.bpm,
          halfTime: arch.halfTime,
          root: arch.root,
          scaleId: arch.scaleId,
          bars: arch.bars,
          variation: 1,
        },
        melody: {
          ...prev.melody,
          archetypeId: arch.id,
          octaveRange: arch.octaveRange,
          density: arch.density,
          dissonance: arch.dissonance,
          contour: arch.contour,
          phraseMode: arch.phraseMode,
          voicing: arch.voicing,
          humanize: arch.humanize,
          grooveGrid: arch.grooveGrid,
          voice: arch.voice,
          reverbSpace: arch.reverbSpace,
          filterTone: arch.filterTone,
          tapeDrift: arch.tapeDrift,
          subShadow: arch.subShadow,
        },
        slots: nextSlots,
      };
    });
  }, []);

  const handleApplyArrangement = useCallback(
    (mode: 'solo_melody' | 'melody_counter' | 'dark_skeleton' | 'full_rack') => {
      const activeByMode: Record<typeof mode, PluginSlotId[]> = {
        solo_melody: ['melody'],
        melody_counter: ['melody', 'counterMelody'],
        dark_skeleton: ['melody', 'bass808', 'kick', 'snare'],
        full_rack: ['melody', 'counterMelody', 'bass808', 'kick', 'snare', 'hihats'],
      };
      const enabledSet = new Set(activeByMode[mode]);
      setSession((prev) => {
        const nextSlots = { ...prev.slots };
        (Object.keys(nextSlots) as PluginSlotId[]).forEach((id) => {
          nextSlots[id] = {
            ...nextSlots[id],
            enabled: enabledSet.has(id),
            muted: false,
            solo: false,
          };
        });
        return { ...prev, slots: nextSlots };
      });
    },
    [],
  );

  const handleRandomizeSeed = useCallback(() => {
    setSession((prev) => {
      if (prev.clock.seedLocked) return prev;
      const nextSeed = 1000 + Math.floor(Math.random() * 89999);
      return {
        ...prev,
        clock: { ...prev.clock, seed: nextSeed, variation: 1 },
      };
    });
  }, []);

  const handleToggleSlotEnabled = useCallback((slotId: PluginSlotId) => {
    setSession((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [slotId]: {
          ...prev.slots[slotId],
          enabled: !prev.slots[slotId].enabled,
        },
      },
    }));
  }, []);

  const handleToggleSlotMuted = useCallback((slotId: PluginSlotId) => {
    setSession((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [slotId]: {
          ...prev.slots[slotId],
          muted: !prev.slots[slotId].muted,
        },
      },
    }));
  }, []);

  const handleToggleSlotSolo = useCallback((slotId: PluginSlotId) => {
    setSession((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [slotId]: {
          ...prev.slots[slotId],
          solo: !prev.slots[slotId].solo,
        },
      },
    }));
  }, []);

  const handleUpdateSlotLevel = useCallback((slotId: PluginSlotId, level: number) => {
    setSession((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [slotId]: {
          ...prev.slots[slotId],
          level,
        },
      },
    }));
  }, []);

  const handleUpdateSlotStyle = useCallback((slotId: PluginSlotId, style: SlotStyleId) => {
    setSession((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [slotId]: {
          ...prev.slots[slotId],
          style,
        },
      },
    }));
  }, []);

  const handleUpdateMidiChannel = useCallback((slotId: PluginSlotId, channel: number) => {
    setSession((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [slotId]: {
          ...prev.slots[slotId],
          midiChannel: channel,
        },
      },
    }));
  }, []);

  const handleUpdateSlotParams = useCallback(
    (slotId: PluginSlotId, params: MatrixParams) => {
      setSession((prev) => ({
        ...prev,
        slots: {
          ...prev.slots,
          [slotId]: {
            ...prev.slots[slotId],
            params,
          },
        },
      }));
    },
    [],
  );

  const handleStartFresh = useCallback((archetypeId: ArchetypeId) => {
    audioEngine.stop();
    setIsPlaying(false);
    setCurrentStep(0);
    const fresh = createInitialSession(archetypeId);
    fresh.clock.seed = 1000 + Math.floor(Math.random() * 89999);
    setSession(fresh);
  }, []);

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Layers }> = [
    { id: 'studio', label: 'Studio', icon: Layers },
    { id: 'melody', label: 'Melody', icon: Music2 },
    { id: 'preview', label: 'Preview', icon: Sliders },
    { id: 'export', label: 'Export', icon: Download },
  ];

  const inspectedSlot = inspectedSlotId ? session.slots[inspectedSlotId] : null;
  const paramEditSlot = paramEditSlotId ? session.slots[paramEditSlotId] : null;

  return (
    <div className="min-h-screen bg-[#07070a] text-[#f2f2f5] pb-20 lg:pb-10">
      {/* Compact Sticky Top Header (48px) */}
      <header className="sticky top-0 z-30 border-b border-[#22222d] bg-[#0a0a0f]/95 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-3 px-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-xs bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.85)]" />
              <span className="text-[15px] font-bold tracking-tight text-white">
                GothicPulse
              </span>
            </div>
            <span className="hidden font-mono text-xs tabular-nums text-[#8a8a9e] sm:inline">
              {ROOT_NOTES[session.clock.root]} · {session.clock.bpm} BPM{' '}
              {session.clock.halfTime ? 'Half-Time' : ''} · #{session.clock.seed} · V
              {session.clock.variation}
            </span>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Studio Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    active ? 'bg-[#1a1a24] text-white' : 'text-[#8e8ea3] hover:text-white'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-red-400' : ''}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Compact Right Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setNewSessionOpen(true)}
              aria-label="New Session"
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#262634] bg-[#13131b] px-2.5 text-xs font-medium text-[#c0c0d4] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                isPlaying
                  ? 'bg-red-600 text-white hover:bg-red-500'
                  : 'border border-red-500/60 bg-red-700/35 text-red-50 hover:bg-red-700/50'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Play
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-5 sm:py-6">
        {activeTab === 'studio' && (
          <StudioRackView
            session={session}
            patterns={patterns}
            onApplyArchetype={handleApplyArchetype}
            onApplyArrangement={handleApplyArrangement}
            onToggleSlotEnabled={handleToggleSlotEnabled}
            onToggleSlotMuted={handleToggleSlotMuted}
            onToggleSlotSolo={handleToggleSlotSolo}
            onUpdateSlotLevel={handleUpdateSlotLevel}
            onUpdateSlotStyle={handleUpdateSlotStyle}
            onInspectSlot={(id) => setInspectedSlotId(id)}
            onUpdateClock={handleUpdateClock}
            onUpdateMelody={handleUpdateMelody}
            onRandomizeSeed={handleRandomizeSeed}
            onGoToMelody={() => setActiveTab('melody')}
          />
        )}

        {activeTab === 'melody' && (
          <MelodyGeneratorView
            session={session}
            noteCount={patterns.melody.length}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            onApplyArchetype={handleApplyArchetype}
            onUpdateClock={handleUpdateClock}
            onUpdateMelody={handleUpdateMelody}
            onRandomizeSeed={handleRandomizeSeed}
            onOpenMelodyMatrix={() => setParamEditSlotId('melody')}
          />
        )}

        {activeTab === 'preview' && (
          <PreviewTransportView
            session={session}
            patterns={patterns}
            isPlaying={isPlaying}
            currentStep={currentStep}
            onTogglePlay={handleTogglePlay}
            onUpdateClock={handleUpdateClock}
            onUpdateMelody={handleUpdateMelody}
            onToggleSlotMuted={handleToggleSlotMuted}
            onToggleSlotSolo={handleToggleSlotSolo}
            onRandomizeSeed={handleRandomizeSeed}
          />
        )}

        {activeTab === 'export' && (
          <ExportView session={session} patterns={patterns} />
        )}
      </main>

      {/* Mobile Bottom Thumb Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-14 grid-cols-4 border-t border-[#22222d] bg-[#0a0a0f]/95 backdrop-blur-md pb-safe lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-white' : 'text-[#7e7e92]'
              }`}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-10 rounded-full bg-red-600" />
              )}
              <Icon className={`h-5 w-5 ${active ? 'text-red-400' : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sub-view Drawers / Modals */}
      <PluginInspectorDrawer
        slot={inspectedSlot}
        events={inspectedSlot ? patterns[inspectedSlot.id] : []}
        isPlaying={isPlaying}
        onClose={() => setInspectedSlotId(null)}
        onToggleEnabled={handleToggleSlotEnabled}
        onToggleMuted={handleToggleSlotMuted}
        onToggleSolo={handleToggleSlotSolo}
        onUpdateLevel={handleUpdateSlotLevel}
        onUpdateStyle={handleUpdateSlotStyle}
        onUpdateMidiChannel={handleUpdateMidiChannel}
        onTogglePlay={handleTogglePlay}
        onOpenParameterEdit={(id) => {
          setInspectedSlotId(null);
          setParamEditSlotId(id);
        }}
      />

      <ParameterEditModal
        slot={paramEditSlot}
        onClose={() => setParamEditSlotId(null)}
        onUpdateParams={handleUpdateSlotParams}
      />

      <NewSessionModal
        open={newSessionOpen}
        onClose={() => setNewSessionOpen(false)}
        onStartFresh={handleStartFresh}
      />
    </div>
  );
}
