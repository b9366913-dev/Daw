import {
  ArchetypeId,
  DarkTrapArchetype,
  DissonanceId,
  DensityId,
  FilterToneId,
  MatrixParams,
  OctaveRangeId,
  PluginSlot,
  PluginSlotId,
  ReverbSpaceId,
  ScaleDefinition,
  ScaleId,
  SlotStyleId,
  StudioSession,
  TapeDriftId,
  VoicePatchId,
} from './types';

export const ROOT_NOTES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

export const BPM_PRESETS = [
  64, 68, 72, 76, 80, 84, 130, 136, 140, 144, 148, 152, 158, 164,
] as const;

export const BAR_OPTIONS: Array<1 | 2 | 4 | 8> = [1, 2, 4, 8];
export const VARIATION_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const SCALES: Record<ScaleId, ScaleDefinition> = {
  natural_minor: {
    id: 'natural_minor',
    name: 'Natural Minor',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    mood: 'Bleak & Isolated',
    tensionDegrees: [1, 5],
  },
  phrygian: {
    id: 'phrygian',
    name: 'Phrygian',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    mood: 'Dread & Minor-Second Crawl',
    tensionDegrees: [1, 5],
  },
  harmonic_minor: {
    id: 'harmonic_minor',
    name: 'Harmonic Minor',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    mood: 'Gothic Catacomb',
    tensionDegrees: [5, 6],
  },
  hungarian_minor: {
    id: 'hungarian_minor',
    name: 'Hungarian Minor',
    intervals: [0, 2, 3, 6, 7, 8, 11],
    mood: 'Haunted & Tritone-Lit',
    tensionDegrees: [3, 6],
  },
  double_harmonic: {
    id: 'double_harmonic',
    name: 'Double Harmonic',
    intervals: [0, 1, 4, 5, 7, 8, 11],
    mood: 'Ritualistic & Unsettling',
    tensionDegrees: [1, 6],
  },
  phrygian_dominant: {
    id: 'phrygian_dominant',
    name: 'Phrygian Dominant',
    intervals: [0, 1, 4, 5, 7, 8, 10],
    mood: 'Industrial Menace',
    tensionDegrees: [1, 4],
  },
  locrian: {
    id: 'locrian',
    name: 'Locrian',
    intervals: [0, 1, 3, 5, 6, 8, 10],
    mood: 'Hollow Flat-Fifth Void',
    tensionDegrees: [1, 4],
  },
  neapolitan_minor: {
    id: 'neapolitan_minor',
    name: 'Neapolitan Minor',
    intervals: [0, 1, 3, 5, 7, 8, 11],
    mood: 'Funereal b2 & Leading Maj7',
    tensionDegrees: [1, 6],
  },
  neapolitan_major: {
    id: 'neapolitan_major',
    name: 'Neapolitan Major',
    intervals: [0, 1, 3, 5, 7, 9, 11],
    mood: 'Cold Surreal Tension',
    tensionDegrees: [1, 5],
  },
  enigmatic: {
    id: 'enigmatic',
    name: 'Enigmatic',
    intervals: [0, 1, 4, 6, 8, 10, 11],
    mood: 'Ghostly Unresolved Chromatic',
    tensionDegrees: [1, 3, 6],
  },
  super_locrian: {
    id: 'super_locrian',
    name: 'Super Locrian',
    intervals: [0, 1, 3, 4, 6, 8, 10],
    mood: 'Altered Industrial Abyss',
    tensionDegrees: [1, 4],
  },
};

export const SCALE_LIST: ScaleDefinition[] = Object.values(SCALES);

export const DARK_TRAP_ARCHETYPES: DarkTrapArchetype[] = [
  {
    id: 'catacombs_music_box',
    name: 'Catacombs Music Box',
    tag: 'Half-Time Celesta',
    mood: 'Detuned music box creeping over cold b2 intervals and deep space',
    bpm: 140,
    halfTime: true,
    root: 2, // D
    scaleId: 'phrygian',
    bars: 4,
    octaveRange: 'high',
    density: 'haunted',
    dissonance: 'eerie',
    contour: 'descending',
    phraseMode: 'abab_prime',
    voicing: 'octave_drop',
    humanize: 'worn_tape',
    grooveGrid: 'halftime_anchor',
    voice: 'music_box',
    reverbSpace: 'cathedral',
    filterTone: 'coffin',
    tapeDrift: 'subtle',
    subShadow: true,
    enableSlots: ['melody'],
  },
  {
    id: 'shadow_choir_vigil',
    name: 'Shadow Choir Vigil',
    tag: 'Cathedral Drone',
    mood: 'Frozen choir swells with tragic Neapolitan minor sighs',
    bpm: 72,
    halfTime: true,
    root: 0, // C
    scaleId: 'neapolitan_minor',
    bars: 4,
    octaveRange: 'mid',
    density: 'sparse',
    dissonance: 'eerie',
    contour: 'pendulum',
    phraseMode: 'bar4_drop',
    voicing: 'hollow_fifth',
    humanize: 'worn_tape',
    grooveGrid: 'bell_toll',
    voice: 'ghost_choir',
    reverbSpace: 'abyss',
    filterTone: 'submerged',
    tapeDrift: 'haunted',
    subShadow: true,
    enableSlots: ['melody'],
  },
  {
    id: 'midnight_808_dirge',
    name: 'Midnight 808 Dirge',
    tag: 'Full Beat Skeleton',
    mood: 'Hollow bell tolls locked to beat-3 half-time snare & sub 808',
    bpm: 144,
    halfTime: true,
    root: 6, // F#
    scaleId: 'hungarian_minor',
    bars: 4,
    octaveRange: 'mid',
    density: 'sparse',
    dissonance: 'dissonant',
    contour: 'pendulum',
    phraseMode: 'bar4_drop',
    voicing: 'single',
    humanize: 'clean',
    grooveGrid: 'halftime_anchor',
    voice: 'hollow_bell',
    reverbSpace: 'crypt',
    filterTone: 'cold_iron',
    tapeDrift: 'subtle',
    subShadow: false,
    enableSlots: ['melody', 'bass808', 'kick', 'snare', 'hihats'],
  },
  {
    id: 'cryptic_phantom_waltz',
    name: 'Cryptic Phantom Creep',
    tag: 'Syncopated Swell',
    mood: 'Reversed felt keys crawling offbeat through chromatic shadows',
    bpm: 136,
    halfTime: true,
    root: 4, // E
    scaleId: 'enigmatic',
    bars: 4,
    octaveRange: 'wide',
    density: 'haunted',
    dissonance: 'dissonant',
    contour: 'broken_arp',
    phraseMode: 'evolving_drift',
    voicing: 'dissonant_cluster',
    humanize: 'worn_tape',
    grooveGrid: 'syncopated_creep',
    voice: 'reverse_piano',
    reverbSpace: 'cathedral',
    filterTone: 'coffin',
    tapeDrift: 'haunted',
    subShadow: true,
    enableSlots: ['melody', 'counterMelody'],
  },
  {
    id: 'haunted_attic_toybox',
    name: 'Haunted Attic Toybox',
    tag: 'Broken Pitch',
    mood: 'Isolated high-register music box with warped pitch wobble',
    bpm: 76,
    halfTime: false,
    root: 7, // G
    scaleId: 'harmonic_minor',
    bars: 4,
    octaveRange: 'high',
    density: 'sparse',
    dissonance: 'eerie',
    contour: 'descending',
    phraseMode: 'ostinato_lock',
    voicing: 'single',
    humanize: 'broken_toybox',
    grooveGrid: 'standard',
    voice: 'music_box',
    reverbSpace: 'cellar',
    filterTone: 'coffin',
    tapeDrift: 'broken',
    subShadow: false,
    enableSlots: ['melody'],
  },
  {
    id: 'industrial_bell_ritual',
    name: 'Industrial Bell Ritual',
    tag: 'Double-Time Menace',
    mood: 'Cold iron pluck & tritone chimes driving at 152 BPM half-time',
    bpm: 152,
    halfTime: true,
    root: 1, // C#
    scaleId: 'phrygian_dominant',
    bars: 4,
    octaveRange: 'mid',
    density: 'mid',
    dissonance: 'dissonant',
    contour: 'rising_dread',
    phraseMode: 'bar4_drop',
    voicing: 'dissonant_cluster',
    humanize: 'clean',
    grooveGrid: 'halftime_anchor',
    voice: 'industrial_pluck',
    reverbSpace: 'crypt',
    filterTone: 'cold_iron',
    tapeDrift: 'none',
    subShadow: true,
    enableSlots: ['melody', 'kick', 'snare', 'hihats'],
  },
  {
    id: 'hollow_void_drone',
    name: 'Hollow Void Organ',
    tag: 'Flat-Fifth Isolation',
    mood: 'Slow-breathing pipe organ suspended over Locrian void',
    bpm: 68,
    halfTime: true,
    root: 11, // B
    scaleId: 'locrian',
    bars: 8,
    octaveRange: 'low',
    density: 'sparse',
    dissonance: 'dissonant',
    contour: 'frozen_pedal',
    phraseMode: 'evolving_drift',
    voicing: 'hollow_fifth',
    humanize: 'worn_tape',
    grooveGrid: 'bell_toll',
    voice: 'haunted_organ',
    reverbSpace: 'abyss',
    filterTone: 'submerged',
    tapeDrift: 'subtle',
    subShadow: true,
    enableSlots: ['melody'],
  },
  {
    id: 'banshee_swell_requiem',
    name: 'Banshee Swell Requiem',
    tag: 'Rusted Harpsichord',
    mood: 'Sharp rusted harpsichord & frozen glass shimmer in Double Harmonic',
    bpm: 148,
    halfTime: true,
    root: 9, // A
    scaleId: 'double_harmonic',
    bars: 4,
    octaveRange: 'wide',
    density: 'mid',
    dissonance: 'dissonant',
    contour: 'broken_arp',
    phraseMode: 'abab_prime',
    voicing: 'octave_drop',
    humanize: 'worn_tape',
    grooveGrid: 'syncopated_creep',
    voice: 'rusted_harpsichord',
    reverbSpace: 'cathedral',
    filterTone: 'open_vault',
    tapeDrift: 'subtle',
    subShadow: false,
    enableSlots: ['melody', 'counterMelody'],
  },
];

export const OCTAVE_BOUNDS: Record<OctaveRangeId, [number, number]> = {
  low: [3, 4],
  mid: [4, 5],
  high: [5, 6],
  wide: [3, 6],
};

export const DENSITY_PROBABILITIES: Record<DensityId, number> = {
  sparse: 0.22,
  haunted: 0.35,
  mid: 0.52,
  dense: 0.72,
};

export const DISSONANCE_WEIGHTS: Record<DissonanceId, number> = {
  subtle: 0.14,
  eerie: 0.44,
  dissonant: 0.74,
};

export const VOICE_PATCHES: Array<{
  id: VoicePatchId;
  name: string;
  detail: string;
  gmProgram: number;
}> = [
  { id: 'music_box', name: 'Detuned Music Box', detail: 'Cold celesta tine with pitch drift', gmProgram: 10 },
  { id: 'hollow_bell', name: 'Hollow Bell', detail: 'Inharmonic FM metallic chime', gmProgram: 14 },
  { id: 'ghost_choir', name: 'Ghostly Choir Pad', detail: 'Slow-blooming formant drone', gmProgram: 52 },
  { id: 'reverse_piano', name: 'Reversed Ghost Piano', detail: 'Swell-attack haunted felt keys', gmProgram: 2 },
  { id: 'haunted_organ', name: 'Catacomb Pipe Organ', detail: 'Dark cathedral sub + odd harmonics', gmProgram: 19 },
  { id: 'rusted_harpsichord', name: 'Rusted Harpsichord', detail: 'Sharp gothic wire pluck', gmProgram: 6 },
  { id: 'glass_drone', name: 'Frozen Glass Harmonica', detail: 'Pure eerie high shimmer', gmProgram: 98 },
  { id: 'industrial_pluck', name: 'Cold Iron Pluck', detail: 'Resonant filtered dark synth', gmProgram: 81 },
];

export const REVERB_SPACES: Array<{
  id: ReverbSpaceId;
  name: string;
  mix: number;
  decay: number;
}> = [
  { id: 'dry', name: 'Dry', mix: 0.04, decay: 0.3 },
  { id: 'cellar', name: 'Cellar', mix: 0.22, decay: 1.1 },
  { id: 'crypt', name: 'Crypt', mix: 0.38, decay: 1.9 },
  { id: 'cathedral', name: 'Cathedral', mix: 0.54, decay: 3.1 },
  { id: 'abyss', name: 'Abyss', mix: 0.68, decay: 4.4 },
];

export const FILTER_TONES: Array<{
  id: FilterToneId;
  name: string;
  cutoff: number;
  q: number;
}> = [
  { id: 'submerged', name: 'Submerged', cutoff: 1150, q: 1.4 },
  { id: 'coffin', name: 'Coffin', cutoff: 2200, q: 1.1 },
  { id: 'cold_iron', name: 'Cold Iron', cutoff: 4400, q: 1.8 },
  { id: 'open_vault', name: 'Open Vault', cutoff: 9600, q: 0.7 },
];

export const TAPE_DRIFTS: Array<{
  id: TapeDriftId;
  name: string;
  cents: number;
}> = [
  { id: 'none', name: 'None', cents: 0 },
  { id: 'subtle', name: 'Subtle', cents: 9 },
  { id: 'haunted', name: 'Haunted', cents: 20 },
  { id: 'broken', name: 'Broken', cents: 36 },
];

export const SLOT_STYLE_OPTIONS: Record<
  PluginSlotId,
  Array<{ id: SlotStyleId; label: string }>
> = {
  melody: [{ id: 'default', label: 'Core Generator' }],
  counterMelody: [
    { id: 'bell_response', label: 'Bell Call-Response' },
    { id: 'octave_echo', label: 'High Octave Echo' },
    { id: 'minor2_tension', label: 'Minor-2nd Tension' },
    { id: 'arp_shadow', label: 'Arp Shadow' },
  ],
  bass808: [
    { id: 'sub_root', label: 'Half-Time Root' },
    { id: 'sub_b2_crawl', label: 'Root + b2 Crawl' },
    { id: 'sub_tritone', label: 'Tritone Slide' },
    { id: 'sub_drone', label: 'Sustained Drone' },
  ],
  kick: [
    { id: 'kick_pocket', label: 'Sparse Pocket' },
    { id: 'kick_heavy', label: 'Heavy Beat 1 + 3-And' },
    { id: 'kick_staggered', label: 'Staggered Trap' },
    { id: 'kick_minimal', label: 'Minimal Pulse' },
  ],
  snare: [
    { id: 'snare_beat3', label: 'Beat 3 Half-Time' },
    { id: 'snare_ghost_rims', label: 'Beat 3 + Ghost Rims' },
    { id: 'snare_double', label: 'Double-Time Trap' },
    { id: 'snare_rim_only', label: 'Funeral Rim Only' },
  ],
  hihats: [
    { id: 'hat_rolls', label: '8th Pulse + Rolls' },
    { id: 'hat_triplets', label: 'Triplet Bursts' },
    { id: 'hat_sparse', label: 'Sparse Metallic' },
    { id: 'hat_creep', label: 'Rapid 16th Creep' },
  ],
};

export function defaultParamsForSlot(slotId: PluginSlotId): MatrixParams {
  switch (slotId) {
    case 'melody':
      return { probability: 88, gateLength: 92, accentOffset: 10, swingMicro: 6, octaveSpread: 2, ccModDepth: 58 };
    case 'counterMelody':
      return { probability: 64, gateLength: 110, accentOffset: -8, swingMicro: 4, octaveSpread: 1, ccModDepth: 72 };
    case 'bass808':
      return { probability: 92, gateLength: 135, accentOffset: 14, swingMicro: 0, octaveSpread: 1, ccModDepth: 32 };
    case 'kick':
      return { probability: 85, gateLength: 50, accentOffset: 18, swingMicro: 0, octaveSpread: 1, ccModDepth: 0 };
    case 'snare':
      return { probability: 100, gateLength: 45, accentOffset: 12, swingMicro: 2, octaveSpread: 1, ccModDepth: 18 };
    case 'hihats':
      return { probability: 78, gateLength: 35, accentOffset: -10, swingMicro: 10, octaveSpread: 1, ccModDepth: 24 };
  }
}

export function createInitialSession(
  archetypeId: ArchetypeId = 'catacombs_music_box',
): StudioSession {
  const arch =
    DARK_TRAP_ARCHETYPES.find((a) => a.id === archetypeId) ?? DARK_TRAP_ARCHETYPES[0];
  const enabledSet = new Set<PluginSlotId>(arch.enableSlots ?? ['melody']);

  return {
    clock: {
      bpm: arch.bpm,
      halfTime: arch.halfTime,
      bars: arch.bars,
      seed: 4091,
      variation: 1,
      seedLocked: false,
      root: arch.root,
      scaleId: arch.scaleId,
    },
    melody: {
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
      loop: true,
      masterVolume: 0.78,
    },
    slots: {
      melody: {
        id: 'melody',
        name: 'Melody Module',
        subtitle: 'Primary haunting lead, contour & voicing engine',
        role: 'core',
        kind: 'melodic',
        enabled: true,
        muted: false,
        solo: false,
        level: 0.85,
        style: 'default',
        midiChannel: 1,
        gmProgram: 10,
        params: defaultParamsForSlot('melody'),
        architectureNote:
          'Active core generator locked to master seed, variation index, scale, and negative-space phrasing.',
      },
      counterMelody: {
        id: 'counterMelody',
        name: 'Counter-Melody',
        subtitle: 'Call-and-response spectral bell & echo layer',
        role: 'modular',
        kind: 'melodic',
        enabled: enabledSet.has('counterMelody'),
        muted: false,
        solo: false,
        level: 0.68,
        style: 'bell_response',
        midiChannel: 2,
        gmProgram: 14,
        params: defaultParamsForSlot('counterMelody'),
        architectureNote:
          'Answers gaps left by primary melody using upper tension degrees or eerie octave echoes.',
      },
      bass808: {
        id: 'bass808',
        name: '808 / Sub Bass',
        subtitle: 'Slow-breathing sub, b2 crawls & tritone slides',
        role: 'modular',
        kind: 'bass',
        enabled: enabledSet.has('bass808'),
        muted: false,
        solo: false,
        level: 0.88,
        style: 'sub_b2_crawl',
        midiChannel: 3,
        gmProgram: 38,
        params: defaultParamsForSlot('bass808'),
        architectureNote:
          'Half-time root & minor-second sub anchor built to stay out of the upper melody register.',
      },
      kick: {
        id: 'kick',
        name: 'Kick',
        subtitle: 'Sparse sub-heavy impact transients',
        role: 'modular',
        kind: 'percussion',
        enabled: enabledSet.has('kick'),
        muted: false,
        solo: false,
        level: 0.9,
        style: 'kick_pocket',
        midiChannel: 10,
        gmProgram: 0,
        params: defaultParamsForSlot('kick'),
        architectureNote:
          'Sparse dark-trap kick pocket supporting beat 1 weight and half-time syncopation.',
      },
      snare: {
        id: 'snare',
        name: 'Snare / Rim',
        subtitle: 'Beat 3 half-time snap & ghost rims',
        role: 'modular',
        kind: 'percussion',
        enabled: enabledSet.has('snare'),
        muted: false,
        solo: false,
        level: 0.82,
        style: 'snare_ghost_rims',
        midiChannel: 10,
        gmProgram: 0,
        params: defaultParamsForSlot('snare'),
        architectureNote:
          'Locks main snare hit on beat 3 in half-time mode (step 9) so 140+ BPM drags heavily.',
      },
      hihats: {
        id: 'hihats',
        name: 'Hi-Hats',
        subtitle: 'Dark rolls, triplet bursts & tense open hats',
        role: 'modular',
        kind: 'percussion',
        enabled: enabledSet.has('hihats'),
        muted: false,
        solo: false,
        level: 0.65,
        style: 'hat_rolls',
        midiChannel: 10,
        gmProgram: 0,
        params: defaultParamsForSlot('hihats'),
        architectureNote:
          'Drives rapid rolls & triplet bursts against the heavy half-time snare pocket.',
      },
    },
  };
}

export function midiNoteToName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const note = ROOT_NOTES[((midi % 12) + 12) % 12];
  return `${note}${octave}`;
}
