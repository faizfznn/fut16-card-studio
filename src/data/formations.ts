import type {
  ExportPresetId,
  FormationId,
  LineupSlot,
  LineupState,
  PitchThemeId,
} from '../schemas/lineupSchema';

export interface FormationSlotTemplate {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface FormationDefinition {
  id: FormationId;
  name: string;
  slots: readonly FormationSlotTemplate[];
}

export const MANAGER_SLOT_TEMPLATE: FormationSlotTemplate = {
  id: 'slot-manager',
  label: 'MGR',
  x: 0.85,
  y: 0.885,
};

/**
 * Calibrated for the vertical 60 cm × 160 cm (3:8) EA FC X-Banner pitch zone.
 * Top rows sit slightly narrower to echo perspective foreshortening while keeping
 * every FIFA 16 card large, balanced, and readable at physical print scale.
 */
export const FORMATIONS = [
  {
    id: '4-4-2',
    name: '4-4-2 Classic',
    slots: [
      { id: 'slot-1', label: 'ST', x: 0.34, y: 0.13 },
      { id: 'slot-2', label: 'ST', x: 0.66, y: 0.13 },
      { id: 'slot-3', label: 'LM', x: 0.15, y: 0.37 },
      { id: 'slot-4', label: 'CM', x: 0.38, y: 0.42 },
      { id: 'slot-5', label: 'CM', x: 0.62, y: 0.42 },
      { id: 'slot-6', label: 'RM', x: 0.85, y: 0.37 },
      { id: 'slot-7', label: 'LB', x: 0.14, y: 0.65 },
      { id: 'slot-8', label: 'CB', x: 0.37, y: 0.70 },
      { id: 'slot-9', label: 'CB', x: 0.63, y: 0.70 },
      { id: 'slot-10', label: 'RB', x: 0.86, y: 0.65 },
      { id: 'slot-11', label: 'GK', x: 0.50, y: 0.885 },
    ],
  },
  {
    id: '4-3-3',
    name: '4-3-3 Attack',
    slots: [
      { id: 'slot-1', label: 'LW', x: 0.20, y: 0.16 },
      { id: 'slot-2', label: 'ST', x: 0.50, y: 0.11 },
      { id: 'slot-3', label: 'RW', x: 0.80, y: 0.16 },
      { id: 'slot-4', label: 'CM', x: 0.24, y: 0.41 },
      { id: 'slot-5', label: 'CDM', x: 0.50, y: 0.47 },
      { id: 'slot-6', label: 'CM', x: 0.76, y: 0.41 },
      { id: 'slot-7', label: 'LB', x: 0.14, y: 0.66 },
      { id: 'slot-8', label: 'CB', x: 0.37, y: 0.71 },
      { id: 'slot-9', label: 'CB', x: 0.63, y: 0.71 },
      { id: 'slot-10', label: 'RB', x: 0.86, y: 0.66 },
      { id: 'slot-11', label: 'GK', x: 0.50, y: 0.89 },
    ],
  },
  {
    id: '4-2-3-1',
    name: '4-2-3-1 Narrow',
    slots: [
      { id: 'slot-1', label: 'ST', x: 0.50, y: 0.105 },
      { id: 'slot-2', label: 'LAM', x: 0.20, y: 0.28 },
      { id: 'slot-3', label: 'CAM', x: 0.50, y: 0.31 },
      { id: 'slot-4', label: 'RAM', x: 0.80, y: 0.28 },
      { id: 'slot-5', label: 'CDM', x: 0.36, y: 0.50 },
      { id: 'slot-6', label: 'CDM', x: 0.64, y: 0.50 },
      { id: 'slot-7', label: 'LB', x: 0.14, y: 0.68 },
      { id: 'slot-8', label: 'CB', x: 0.37, y: 0.72 },
      { id: 'slot-9', label: 'CB', x: 0.63, y: 0.72 },
      { id: 'slot-10', label: 'RB', x: 0.86, y: 0.68 },
      { id: 'slot-11', label: 'GK', x: 0.50, y: 0.895 },
    ],
  },
  {
    id: '3-5-2',
    name: '3-5-2 Wingbacks',
    slots: [
      { id: 'slot-1', label: 'ST', x: 0.34, y: 0.125 },
      { id: 'slot-2', label: 'ST', x: 0.66, y: 0.125 },
      { id: 'slot-3', label: 'CAM', x: 0.50, y: 0.31 },
      { id: 'slot-4', label: 'LM', x: 0.14, y: 0.43 },
      { id: 'slot-5', label: 'CDM', x: 0.36, y: 0.49 },
      { id: 'slot-6', label: 'CDM', x: 0.64, y: 0.49 },
      { id: 'slot-7', label: 'RM', x: 0.86, y: 0.43 },
      { id: 'slot-8', label: 'CB', x: 0.22, y: 0.70 },
      { id: 'slot-9', label: 'CB', x: 0.50, y: 0.72 },
      { id: 'slot-10', label: 'CB', x: 0.78, y: 0.70 },
      { id: 'slot-11', label: 'GK', x: 0.50, y: 0.89 },
    ],
  },
  {
    id: '4-1-2-1-2',
    name: '4-1-2-1-2 Diamond',
    slots: [
      { id: 'slot-1', label: 'ST', x: 0.34, y: 0.115 },
      { id: 'slot-2', label: 'ST', x: 0.66, y: 0.115 },
      { id: 'slot-3', label: 'CAM', x: 0.50, y: 0.285 },
      { id: 'slot-4', label: 'LM', x: 0.18, y: 0.415 },
      { id: 'slot-5', label: 'RM', x: 0.82, y: 0.415 },
      { id: 'slot-6', label: 'CDM', x: 0.50, y: 0.515 },
      { id: 'slot-7', label: 'LB', x: 0.14, y: 0.67 },
      { id: 'slot-8', label: 'CB', x: 0.37, y: 0.72 },
      { id: 'slot-9', label: 'CB', x: 0.63, y: 0.72 },
      { id: 'slot-10', label: 'RB', x: 0.86, y: 0.67 },
      { id: 'slot-11', label: 'GK', x: 0.50, y: 0.895 },
    ],
  },
  {
    id: '5-3-2',
    name: '5-3-2 Fortress',
    slots: [
      { id: 'slot-1', label: 'ST', x: 0.34, y: 0.13 },
      { id: 'slot-2', label: 'ST', x: 0.66, y: 0.13 },
      { id: 'slot-3', label: 'CM', x: 0.24, y: 0.40 },
      { id: 'slot-4', label: 'CM', x: 0.50, y: 0.44 },
      { id: 'slot-5', label: 'CM', x: 0.76, y: 0.40 },
      { id: 'slot-6', label: 'LWB', x: 0.12, y: 0.62 },
      { id: 'slot-7', label: 'CB', x: 0.31, y: 0.71 },
      { id: 'slot-8', label: 'CB', x: 0.50, y: 0.72 },
      { id: 'slot-9', label: 'CB', x: 0.69, y: 0.71 },
      { id: 'slot-10', label: 'RWB', x: 0.88, y: 0.62 },
      { id: 'slot-11', label: 'GK', x: 0.50, y: 0.895 },
    ],
  },
  {
    id: '3-4-3',
    name: '3-4-3 Flat',
    slots: [
      { id: 'slot-1', label: 'LW', x: 0.20, y: 0.15 },
      { id: 'slot-2', label: 'ST', x: 0.50, y: 0.105 },
      { id: 'slot-3', label: 'RW', x: 0.80, y: 0.15 },
      { id: 'slot-4', label: 'LM', x: 0.14, y: 0.40 },
      { id: 'slot-5', label: 'CM', x: 0.38, y: 0.44 },
      { id: 'slot-6', label: 'CM', x: 0.62, y: 0.44 },
      { id: 'slot-7', label: 'RM', x: 0.86, y: 0.40 },
      { id: 'slot-8', label: 'CB', x: 0.22, y: 0.70 },
      { id: 'slot-9', label: 'CB', x: 0.50, y: 0.72 },
      { id: 'slot-10', label: 'CB', x: 0.78, y: 0.70 },
      { id: 'slot-11', label: 'GK', x: 0.50, y: 0.89 },
    ],
  },
] as const satisfies readonly FormationDefinition[];

export const QUICK_FORMATION_IDS: readonly FormationId[] = [
  '4-4-2',
  '4-3-3',
  '4-2-3-1',
  '3-5-2',
];

export interface PitchThemeSpec {
  id: PitchThemeId;
  label: string;
  description: string;
  swatchHex: string;
}

export const PITCH_THEMES = [
  {
    id: 'fc-stadium-dark',
    label: 'EA FC Night Stadium',
    description: 'Dark stadium crown, floodlights & deep emerald turf',
    swatchHex: '#0c4a24',
  },
  {
    id: 'fc-classic-turf',
    label: 'EA FC Classic Turf',
    description: 'Bright broadcast mowed grass with crisp white markings',
    swatchHex: '#1f8a42',
  },
  {
    id: 'fc-companion-dark',
    label: 'EA FC Companion Dark',
    description: 'Clean deep forest tactical pitch with subtle lines',
    swatchHex: '#0a3322',
  },
] as const satisfies readonly PitchThemeSpec[];

export interface ExportPresetSpec {
  id: ExportPresetId;
  label: string;
  shortLabel: string;
  widthPx: number;
  heightPx: number;
  dpiLabel: string;
  note: string;
}

export const EXPORT_PRESETS = [
  {
    id: 'standard-76dpi',
    label: 'Standard (1800 × 4800 px)',
    shortLabel: '1800×4800',
    widthPx: 1800,
    heightPx: 4800,
    dpiLabel: '~76 DPI',
    note: 'Fast export — great for preview & social sharing',
  },
  {
    id: 'hd-100dpi',
    label: 'Print HD (2400 × 6400 px)',
    shortLabel: '2400×6400',
    widthPx: 2400,
    heightPx: 6400,
    dpiLabel: '~102 DPI',
    note: 'Balanced size — sharp for 60 × 160 cm indoor X-Banner',
  },
  {
    id: 'print-150dpi',
    label: 'Ultra Print 150 DPI (3543 × 9449 px)',
    shortLabel: '3543×9449 · 150 DPI',
    widthPx: 3543,
    heightPx: 9449,
    dpiLabel: '150 DPI',
    note: 'Percetakan studio grade — maximum crispness for 60 × 160 cm',
  },
] as const satisfies readonly ExportPresetSpec[];

export function getFormationById(id: FormationId): FormationDefinition {
  const found = FORMATIONS.find((item) => item.id === id);
  return found ?? FORMATIONS[0];
}

export function getExportPresetById(id: ExportPresetId): ExportPresetSpec {
  const found = EXPORT_PRESETS.find((item) => item.id === id);
  return found ?? EXPORT_PRESETS[1];
}

export function buildSlotsForFormation(
  formationId: FormationId,
  existingSlots?: readonly LineupSlot[],
): LineupSlot[] {
  const formation = getFormationById(formationId);
  const existingById = new Map<string, LineupSlot>();
  if (existingSlots) {
    for (const slot of existingSlots) {
      existingById.set(slot.id, slot);
    }
  }

  const playerSlots: LineupSlot[] = formation.slots.map((tpl) => {
    const prev = existingById.get(tpl.id);
    return {
      id: tpl.id,
      role: 'player',
      label: tpl.label,
      x: tpl.x,
      y: tpl.y,
      cardId: prev ? prev.cardId : null,
    };
  });

  const prevManager = existingById.get(MANAGER_SLOT_TEMPLATE.id);
  const managerSlot: LineupSlot = {
    id: MANAGER_SLOT_TEMPLATE.id,
    role: 'manager',
    label: prevManager ? prevManager.label : MANAGER_SLOT_TEMPLATE.label,
    x: prevManager ? prevManager.x : MANAGER_SLOT_TEMPLATE.x,
    y: prevManager ? prevManager.y : MANAGER_SLOT_TEMPLATE.y,
    cardId: prevManager ? prevManager.cardId : null,
  };

  return [...playerSlots, managerSlot];
}

export const DEFAULT_LINEUP_STATE: LineupState = {
  formation: '4-4-2',
  slots: buildSlotsForFormation('4-4-2'),
  showManager: false,
  cardScale: 1.0,
  freeMoveEnabled: false,
  pitchTheme: 'fc-stadium-dark',
  floodlightIntensity: 0.72,
  exportPreset: 'hd-100dpi',
  copy: {
    eyebrow: 'CLASS OF 2026 · OFFICIAL STARTING XI',
    headline: 'GRADUATION XI',
    subheadline: 'MUHAMMAD FAIZ FAUZAN, S.KOM',
    footerLeft: '60 × 160 CM X-BANNER EDITION',
    footerRight: 'WISUDA 2026',
    campusLogoDataUrl: null,
    showFormationBadge: true,
  },
};
