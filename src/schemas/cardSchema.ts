import { z } from 'zod';

export const CARD_TEMPLATE_IDS = [
  'gold1',
  'gold0',
  'silver1',
  'silver0',
  'bronze1',
  'bronze0',
  'gold3',
  'silver3',
  'bronze3',
  'gold11',
  'gold5',
  'gold12',
  'gold4',
  'gold8',
  'gold15',
  'gold6',
  'gold7',
  'gold9',
] as const;

export const POSITION_PRESETS = [
  'ST',
  'CF',
  'LW',
  'RW',
  'LF',
  'RF',
  'CAM',
  'CM',
  'CDM',
  'LM',
  'RM',
  'LWB',
  'RWB',
  'LB',
  'RB',
  'CB',
  'GK',
] as const;

export const CHEM_ICON_TONES = [
  'auto',
  'dark',
  'goldrare',
  'gold',
  'silver',
  'bronze',
  'white',
] as const;

export const CHEM_STYLE_ICON_IDS = [
  'Basic',
  'Hunter',
  'Shadow',
  'Hawk',
  'Engine',
  'Catalyst',
  'Maestro',
  'Sniper',
  'Finisher',
  'Marksman',
  'Deadeye',
  'Anchor',
  'Sentinel',
  'Guardian',
  'Gladiator',
  'Backbone',
  'Artist',
  'Architect',
  'Powerhouse',
  'Wall',
  'Shield',
  'Cat',
  'Glove',
] as const;

export const cardTemplateIdSchema = z.enum(CARD_TEMPLATE_IDS);
export const chemIconToneSchema = z.enum(CHEM_ICON_TONES);
export const chemStyleIconIdSchema = z.enum(CHEM_STYLE_ICON_IDS);

const numericDisplayStringSchema = z.union([
  z
    .number()
    .int()
    .min(-999)
    .max(999)
    .transform((num) => String(num)),
  z
    .string()
    .regex(/^-?\d{1,3}$/)
    .refine((raw) => {
      const parsed = Number.parseInt(raw, 10);
      return parsed >= -999 && parsed <= 999;
    }),
]);

export const ratingValueSchema = numericDisplayStringSchema;
export const attributeValueSchema = numericDisplayStringSchema;

export const cardAttributeItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().max(8),
  value: attributeValueSchema,
});

export const cardAttributesTupleSchema = z.tuple([
  cardAttributeItemSchema,
  cardAttributeItemSchema,
  cardAttributeItemSchema,
  cardAttributeItemSchema,
  cardAttributeItemSchema,
  cardAttributeItemSchema,
]);

export const badgeSourceSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('preset'), id: z.string().min(1) }),
  z.object({ kind: z.literal('upload'), dataUrl: z.string().startsWith('data:image/') }),
  z.object({ kind: z.literal('none') }),
]);

export const photoCropSchema = z.object({
  dataUrl: z.string().startsWith('data:image/').nullable(),
  scale: z.number().min(0.5).max(3.0),
  offsetX: z.number().min(-160).max(160),
  offsetY: z.number().min(-160).max(160),
  clipMode: z.enum(['classic', 'shield']),
  fadeBottom: z.boolean(),
});

export const skillBadgeSchema = z.object({
  visible: z.boolean(),
  styleIcon: chemStyleIconIdSchema,
  iconTone: chemIconToneSchema,
  label: z.string().max(40),
});

export const cardStateSchema = z.object({
  templateId: cardTemplateIdSchema,
  rating: ratingValueSchema,
  position: z.string().max(12),
  playerName: z.string().max(60),
  attributes: cardAttributesTupleSchema,
  nation: badgeSourceSchema,
  club: badgeSourceSchema,
  photo: photoCropSchema,
  skillBadge: skillBadgeSchema,
});

export type CardTemplateId = z.infer<typeof cardTemplateIdSchema>;
export type ChemIconTone = z.infer<typeof chemIconToneSchema>;
export type ChemStyleIconId = z.infer<typeof chemStyleIconIdSchema>;
export type BadgeSource = z.infer<typeof badgeSourceSchema>;
export type PhotoCropState = z.infer<typeof photoCropSchema>;
export type SkillBadgeState = z.infer<typeof skillBadgeSchema>;
export type CardAttributeItem = z.infer<typeof cardAttributeItemSchema>;
export type CardAttributesTuple = z.infer<typeof cardAttributesTupleSchema>;
export type CardState = z.infer<typeof cardStateSchema>;
