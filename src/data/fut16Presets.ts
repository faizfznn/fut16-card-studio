import type {
  CardAttributesTuple,
  CardState,
  CardTemplateId,
  ChemIconTone,
  ChemStyleIconId,
} from '../schemas/cardSchema';

export interface CardTemplateConfig {
  id: CardTemplateId;
  name: string;
  shortName: string;
  category: 'Standard' | 'TOTW & TOTS' | 'Special';
  imagePath: string;
  swatchHex: string;
  textColor: string;
  ratingColor: string;
  positionColor: string;
  nameColor: string;
  chemTextColor: string;
  defaultChemTone: Exclude<ChemIconTone, 'auto'>;
  isLegendLayout?: boolean;
}

/**
 * Reverse-engineered FIFA 16 card definitions derived from WeFUT's
 * player-styles-responsive.css (.card.fifa16.*) and getChemstyleImage().
 */
export const CARD_TEMPLATES = [
  {
    id: 'gold1',
    name: 'Rare Gold',
    shortName: 'Gold Rare',
    category: 'Standard',
    imagePath: '/assets/fut16/cards/gold1.png',
    swatchHex: '#e6c656',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'goldrare',
  },
  {
    id: 'gold0',
    name: 'Non-Rare Gold',
    shortName: 'Gold',
    category: 'Standard',
    imagePath: '/assets/fut16/cards/gold0.png',
    swatchHex: '#d4b44a',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'goldrare',
  },
  {
    id: 'silver1',
    name: 'Rare Silver',
    shortName: 'Silver Rare',
    category: 'Standard',
    imagePath: '/assets/fut16/cards/silver1.png',
    swatchHex: '#c6cfd6',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'dark',
  },
  {
    id: 'silver0',
    name: 'Non-Rare Silver',
    shortName: 'Silver',
    category: 'Standard',
    imagePath: '/assets/fut16/cards/silver0.png',
    swatchHex: '#adb6be',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'dark',
  },
  {
    id: 'bronze1',
    name: 'Rare Bronze',
    shortName: 'Bronze Rare',
    category: 'Standard',
    imagePath: '/assets/fut16/cards/bronze1.png',
    swatchHex: '#b97c4c',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'dark',
  },
  {
    id: 'bronze0',
    name: 'Non-Rare Bronze',
    shortName: 'Bronze',
    category: 'Standard',
    imagePath: '/assets/fut16/cards/bronze0.png',
    swatchHex: '#9d6840',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'dark',
  },
  {
    id: 'gold3',
    name: 'TOTW Gold (Inform)',
    shortName: 'TOTW Gold',
    category: 'TOTW & TOTS',
    imagePath: '/assets/fut16/cards/gold3.png',
    swatchHex: '#1f1d17',
    textColor: '#E7D373',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#E7D373',
    chemTextColor: '#E7D373',
    defaultChemTone: 'gold',
  },
  {
    id: 'silver3',
    name: 'TOTW Silver',
    shortName: 'TOTW Silver',
    category: 'TOTW & TOTS',
    imagePath: '/assets/fut16/cards/silver3.png',
    swatchHex: '#2b3036',
    textColor: '#DDE7F0',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#DDE7F0',
    chemTextColor: '#DDE7F0',
    defaultChemTone: 'silver',
  },
  {
    id: 'bronze3',
    name: 'TOTW Bronze',
    shortName: 'TOTW Bronze',
    category: 'TOTW & TOTS',
    imagePath: '/assets/fut16/cards/bronze3.png',
    swatchHex: '#2d2219',
    textColor: '#C58A5A',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#C58A5A',
    chemTextColor: '#C58A5A',
    defaultChemTone: 'bronze',
  },
  {
    id: 'gold11',
    name: 'Team of the Season',
    shortName: 'TOTS',
    category: 'TOTW & TOTS',
    imagePath: '/assets/fut16/cards/gold11.png',
    swatchHex: '#193b7a',
    textColor: '#EAD36E',
    ratingColor: '#EAD36E',
    positionColor: '#EAD36E',
    nameColor: '#000C35',
    chemTextColor: '#EAD36E',
    defaultChemTone: 'gold',
  },
  {
    id: 'gold5',
    name: 'Team of the Year',
    shortName: 'TOTY',
    category: 'TOTW & TOTS',
    imagePath: '/assets/fut16/cards/gold5.png',
    swatchHex: '#0b2563',
    textColor: '#D1EAF1',
    ratingColor: '#D1EAF1',
    positionColor: '#D1EAF1',
    nameColor: '#D1EAF1',
    chemTextColor: '#D1EAF1',
    defaultChemTone: 'silver',
  },
  {
    id: 'gold12',
    name: 'Legend',
    shortName: 'Legend',
    category: 'Special',
    imagePath: '/assets/fut16/cards/gold12.png',
    swatchHex: '#efe6cf',
    textColor: '#6b4a15',
    ratingColor: '#6b4a15',
    positionColor: '#6b4a15',
    nameColor: '#6b4a15',
    chemTextColor: '#6b4a15',
    defaultChemTone: 'goldrare',
    isLegendLayout: true,
  },
  {
    id: 'gold4',
    name: 'Hero',
    shortName: 'Hero',
    category: 'Special',
    imagePath: '/assets/fut16/cards/gold4.png',
    swatchHex: '#5b2a86',
    textColor: '#FFFFFF',
    ratingColor: '#FFFFFF',
    positionColor: '#FFFFFF',
    nameColor: '#FFFFFF',
    chemTextColor: '#FFFFFF',
    defaultChemTone: 'white',
  },
  {
    id: 'gold8',
    name: 'Man of the Match',
    shortName: 'MOTM',
    category: 'Special',
    imagePath: '/assets/fut16/cards/gold8.png',
    swatchHex: '#d45d19',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'dark',
  },
  {
    id: 'gold15',
    name: 'iMOTM',
    shortName: 'iMOTM',
    category: 'Special',
    imagePath: '/assets/fut16/cards/gold15.png',
    swatchHex: '#0f736e',
    textColor: '#EDF5F5',
    ratingColor: '#EDF5F5',
    positionColor: '#EDF5F5',
    nameColor: '#EDF5F5',
    chemTextColor: '#EDF5F5',
    defaultChemTone: 'white',
  },
  {
    id: 'gold6',
    name: 'Record Breaker',
    shortName: 'Record Breaker',
    category: 'Special',
    imagePath: '/assets/fut16/cards/gold6.png',
    swatchHex: '#1f4482',
    textColor: '#EDF5F5',
    ratingColor: '#EDF5F5',
    positionColor: '#EDF5F5',
    nameColor: '#EDF5F5',
    chemTextColor: '#EDF5F5',
    defaultChemTone: 'white',
  },
  {
    id: 'gold7',
    name: "St. Patrick's Day",
    shortName: "St. Patrick's",
    category: 'Special',
    imagePath: '/assets/fut16/cards/gold7.png',
    swatchHex: '#1b7a3d',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'dark',
  },
  {
    id: 'gold9',
    name: 'FUTTIES',
    shortName: 'FUTTIES',
    category: 'Special',
    imagePath: '/assets/fut16/cards/gold9.png',
    swatchHex: '#d9387a',
    textColor: '#000000',
    ratingColor: '#000000',
    positionColor: '#000000',
    nameColor: '#000000',
    chemTextColor: '#000000',
    defaultChemTone: 'dark',
  },
] as const satisfies readonly CardTemplateConfig[];

export const QUICK_PRESET_IDS: readonly CardTemplateId[] = [
  'gold1',
  'silver1',
  'bronze1',
  'gold3',
  'gold11',
  'gold12',
];

/**
 * Reverse-engineered EA Sports UltimateTeamIcons Unicode codepoints
 * for all 23 authentic FIFA Ultimate Team chemistry styles.
 */
export const CHEM_STYLE_GLYPHS: Record<ChemStyleIconId, string> = {
  Anchor: '\uE033',
  Architect: '\uE034',
  Artist: '\uE035',
  Backbone: '\uE036',
  Basic: '\uE037',
  Cat: '\uE038',
  Catalyst: '\uE039',
  Deadeye: '\uE03A',
  Engine: '\uE03B',
  Finisher: '\uE03C',
  Gladiator: '\uE03D',
  Glove: '\uE03E',
  Guardian: '\uE03F',
  Hawk: '\uE040',
  Hunter: '\uE041',
  Maestro: '\uE042',
  Marksman: '\uE043',
  Powerhouse: '\uE044',
  Sentinel: '\uE045',
  Shadow: '\uE046',
  Shield: '\uE047',
  Sniper: '\uE048',
  Wall: '\uE049',
};

export const CHEM_TONE_HEX: Record<Exclude<ChemIconTone, 'auto'>, string> = {
  dark: '#0a0a0a',
  goldrare: '#423007',
  gold: '#E7D373',
  silver: '#DDE7F0',
  bronze: '#C58A5A',
  white: '#F8FAFC',
};

export const CHEM_ICON_TONE_OPTIONS: readonly { id: ChemIconTone; label: string }[] = [
  { id: 'auto', label: 'Auto (Match Card)' },
  { id: 'goldrare', label: 'Classic Gold Dark' },
  { id: 'dark', label: 'Solid Black' },
  { id: 'gold', label: 'Metallic Gold' },
  { id: 'silver', label: 'Metallic Silver' },
  { id: 'bronze', label: 'Metallic Bronze' },
  { id: 'white', label: 'Crisp White' },
];

export const FEATURED_SKILL_PRESETS: readonly ChemStyleIconId[] = [
  'Basic',
  'Hunter',
  'Shadow',
  'Hawk',
  'Engine',
  'Catalyst',
  'Maestro',
  'Sniper',
  'Finisher',
  'Anchor',
  'Deadeye',
  'Marksman',
];

export const OUTFIELD_ATTRIBUTE_LABELS = ['PAC', 'DRI', 'SHO', 'DEF', 'PAS', 'PHY'] as const;
export const GK_ATTRIBUTE_LABELS = ['DIV', 'REF', 'HAN', 'SPE', 'KIC', 'POS'] as const;

export interface BadgePreset {
  id: string;
  label: string;
  imagePath: string;
}

export const NATION_PRESETS = [
  { id: 'indonesia', label: 'Indonesia', imagePath: '/assets/fut16/nations/indonesia.png' },
  { id: 'argentina', label: 'Argentina', imagePath: '/assets/fut16/nations/argentina.png' },
  { id: 'portugal', label: 'Portugal', imagePath: '/assets/fut16/nations/portugal.png' },
  { id: 'brazil', label: 'Brazil', imagePath: '/assets/fut16/nations/brazil.png' },
  { id: 'france', label: 'France', imagePath: '/assets/fut16/nations/france.png' },
  { id: 'england', label: 'England', imagePath: '/assets/fut16/nations/england.png' },
  { id: 'spain', label: 'Spain', imagePath: '/assets/fut16/nations/spain.png' },
  { id: 'germany', label: 'Germany', imagePath: '/assets/fut16/nations/germany.png' },
  { id: 'netherlands', label: 'Netherlands', imagePath: '/assets/fut16/nations/netherlands.png' },
  { id: 'italy', label: 'Italy', imagePath: '/assets/fut16/nations/italy.png' },
  { id: 'belgium', label: 'Belgium', imagePath: '/assets/fut16/nations/belgium.png' },
  { id: 'japan', label: 'Japan', imagePath: '/assets/fut16/nations/japan.png' },
  { id: 'south-korea', label: 'South Korea', imagePath: '/assets/fut16/nations/south-korea.png' },
  { id: 'usa', label: 'United States', imagePath: '/assets/fut16/nations/usa.png' },
] as const satisfies readonly BadgePreset[];

export const CLUB_PRESETS = [
  { id: 'barcelona', label: 'FC Barcelona', imagePath: '/assets/fut16/clubs/barcelona.png' },
  { id: 'real-madrid', label: 'Real Madrid', imagePath: '/assets/fut16/clubs/real-madrid.png' },
  { id: 'man-utd', label: 'Manchester United', imagePath: '/assets/fut16/clubs/man-utd.png' },
  { id: 'man-city', label: 'Manchester City', imagePath: '/assets/fut16/clubs/man-city.png' },
  { id: 'chelsea', label: 'Chelsea FC', imagePath: '/assets/fut16/clubs/chelsea.png' },
  { id: 'arsenal', label: 'Arsenal FC', imagePath: '/assets/fut16/clubs/arsenal.png' },
  { id: 'liverpool', label: 'Liverpool FC', imagePath: '/assets/fut16/clubs/liverpool.png' },
  { id: 'bayern', label: 'FC Bayern', imagePath: '/assets/fut16/clubs/bayern.png' },
  { id: 'dortmund', label: 'Borussia Dortmund', imagePath: '/assets/fut16/clubs/dortmund.png' },
  { id: 'psg', label: 'Paris SG', imagePath: '/assets/fut16/clubs/psg.png' },
  { id: 'juventus', label: 'Juventus', imagePath: '/assets/fut16/clubs/juventus.png' },
  { id: 'ac-milan', label: 'AC Milan', imagePath: '/assets/fut16/clubs/ac-milan.png' },
  { id: 'legends', label: 'FUT Legends', imagePath: '/assets/fut16/clubs/legends.png' },
] as const satisfies readonly BadgePreset[];

export const DEFAULT_ATTRIBUTES: CardAttributesTuple = [
  { id: 'attr-0', label: 'PAC', value: '92' },
  { id: 'attr-1', label: 'DRI', value: '95' },
  { id: 'attr-2', label: 'SHO', value: '88' },
  { id: 'attr-3', label: 'DEF', value: '24' },
  { id: 'attr-4', label: 'PAS', value: '86' },
  { id: 'attr-5', label: 'PHY', value: '62' },
];

export const DEFAULT_CARD_STATE: CardState = {
  templateId: 'gold1',
  rating: '94',
  position: 'RW',
  playerName: 'MESSI',
  attributes: DEFAULT_ATTRIBUTES,
  nation: { kind: 'preset', id: 'argentina' },
  club: { kind: 'preset', id: 'barcelona' },
  photo: {
    dataUrl: null,
    scale: 1.0,
    offsetX: 0,
    offsetY: 0,
    clipMode: 'shield',
    fadeBottom: true,
  },
  skillBadge: {
    visible: true,
    styleIcon: 'Basic',
    iconTone: 'auto',
    label: 'BASIC',
  },
};

export function getTemplateById(id: CardTemplateId): CardTemplateConfig {
  const found = CARD_TEMPLATES.find((template) => template.id === id);
  return found ?? CARD_TEMPLATES[0];
}
