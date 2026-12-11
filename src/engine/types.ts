export type ScaleId =
  | 'natural_minor'
  | 'phrygian'
  | 'harmonic_minor'
  | 'hungarian_minor'
  | 'double_harmonic'
  | 'phrygian_dominant'
  | 'locrian'
  | 'neapolitan_minor'
  | 'neapolitan_major'
  | 'enigmatic'
  | 'super_locrian';

export type ArchetypeId =
  | 'catacombs_music_box'
  | 'shadow_choir_vigil'
  | 'midnight_808_dirge'
  | 'cryptic_phantom_waltz'
  | 'haunted_attic_toybox'
  | 'industrial_bell_ritual'
  | 'hollow_void_drone'
  | 'banshee_swell_requiem';

export type OctaveRangeId = 'low' | 'mid' | 'high' | 'wide';
export type DensityId = 'sparse' | 'haunted' | 'mid' | 'dense';
export type DissonanceId = 'subtle' | 'eerie' | 'dissonant';
export type ContourId = 'descending' | 'pendulum' | 'rising_dread' | 'broken_arp' | 'frozen_pedal';
export type PhraseModeId = 'abab_prime' | 'bar4_drop' | 'evolving_drift' | 'ostinato_lock';
export type VoicingModeId = 'single' | 'octave_drop' | 'dissonant_cluster' | 'hollow_fifth';
export type HumanizeModeId = 'clean' | 'worn_tape' | 'broken_toybox';
export type GrooveGridId = 'standard' | 'halftime_anchor' | 'syncopated_creep' | 'bell_toll';

export type VoicePatchId =
  | 'music_box'
  | 'hollow_bell'
  | 'ghost_choir'
  | 'reverse_piano'
  | 'haunted_organ'
  | 'rusted_harpsichord'
  | 'glass_drone'
  | 'industrial_pluck';

export type ReverbSpaceId = 'dry' | 'cellar' | 'crypt' | 'cathedral' | 'abyss';
export type FilterToneId = 'submerged' | 'coffin' | 'cold_iron' | 'open_vault';
export type TapeDriftId = 'none' | 'subtle' | 'haunted' | 'broken';

export type PluginSlotId =
  | 'melody'
  | 'counterMelody'
  | 'bass808'
  | 'kick'
  | 'snare'
  | 'hihats';

export type SlotStyleId =
  | 'default'
  | 'bell_response'
  | 'octave_echo'
  | 'minor2_tension'
  | 'arp_shadow'
  | 'sub_root'
  | 'sub_b2_crawl'
  | 'sub_tritone'
  | 'sub_drone'
  | 'kick_pocket'
  | 'kick_heavy'
  | 'kick_staggered'
  | 'kick_minimal'
  | 'snare_beat3'
  | 'snare_ghost_rims'
  | 'snare_double'
  | 'snare_rim_only'
  | 'hat_rolls'
  | 'hat_triplets'
  | 'hat_sparse'
  | 'hat_creep';

export type NavTab = 'studio' | 'melody' | 'preview' | 'export';

export interface ScaleDefinition {
  id: ScaleId;
  name: string;
  intervals: number[];
  mood: string;
  tensionDegrees: number[];
}

export interface DarkTrapArchetype {
  id: ArchetypeId;
  name: string;
  tag: string;
  mood: string;
  bpm: number;
  halfTime: boolean;
  root: number;
  scaleId: ScaleId;
  bars: 1 | 2 | 4 | 8;
  octaveRange: OctaveRangeId;
  density: DensityId;
  dissonance: DissonanceId;
  contour: ContourId;
  phraseMode: PhraseModeId;
  voicing: VoicingModeId;
  humanize: HumanizeModeId;
  grooveGrid: GrooveGridId;
  voice: VoicePatchId;
  reverbSpace: ReverbSpaceId;
  filterTone: FilterToneId;
  tapeDrift: TapeDriftId;
  subShadow: boolean;
  enableSlots?: PluginSlotId[];
}

export interface MatrixParams {
  probability: number;
  gateLength: number;
  accentOffset: number;
  swingMicro: number;
  octaveSpread: number;
  ccModDepth: number;
}

export interface MasterClockState {
  bpm: number;
  halfTime: boolean;
  bars: 1 | 2 | 4 | 8;
  seed: number;
  variation: number; // 1..8 deterministic variation index
  seedLocked: boolean;
  root: number;
  scaleId: ScaleId;
}

export interface MelodyConfig {
  archetypeId: ArchetypeId;
  octaveRange: OctaveRangeId;
  density: DensityId;
  dissonance: DissonanceId;
  contour: ContourId;
  phraseMode: PhraseModeId;
  voicing: VoicingModeId;
  humanize: HumanizeModeId;
  grooveGrid: GrooveGridId;
  voice: VoicePatchId;
  reverbSpace: ReverbSpaceId;
  filterTone: FilterToneId;
  tapeDrift: TapeDriftId;
  subShadow: boolean;
  loop: boolean;
  masterVolume: number;
}

export interface PluginSlot {
  id: PluginSlotId;
  name: string;
  subtitle: string;
  role: 'core' | 'modular';
  kind: 'melodic' | 'bass' | 'percussion';
  enabled: boolean;
  muted: boolean;
  solo: boolean;
  level: number; // 0..1 mixer fader
  style: SlotStyleId;
  midiChannel: number;
  gmProgram: number;
  params: MatrixParams;
  architectureNote: string;
}

export interface PatternEvent {
  id: string;
  slotId: PluginSlotId;
  step: number;
  subOffset: number;
  midiNote: number;
  velocity: number;
  durationSteps: number;
  ccMod: number;
  isTension?: boolean;
  detuneCents?: number;
}

export interface StudioSession {
  clock: MasterClockState;
  melody: MelodyConfig;
  slots: Record<PluginSlotId, PluginSlot>;
}
