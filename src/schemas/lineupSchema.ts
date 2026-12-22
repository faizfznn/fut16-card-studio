import { z } from 'zod';

export const STUDIO_MODES = ['card', 'lineup'] as const;

export const FORMATION_IDS = [
  '4-4-2',
  '4-3-3',
  '4-2-3-1',
  '3-5-2',
  '4-1-2-1-2',
  '5-3-2',
  '3-4-3',
] as const;

export const PITCH_THEME_IDS = [
  'fc-stadium-dark',
  'fc-classic-turf',
  'fc-companion-dark',
] as const;

export const EXPORT_PRESET_IDS = [
  'standard-76dpi',
  'hd-100dpi',
  'print-150dpi',
] as const;

export const studioModeSchema = z.enum(STUDIO_MODES);
export const formationIdSchema = z.enum(FORMATION_IDS);
export const pitchThemeIdSchema = z.enum(PITCH_THEME_IDS);
export const exportPresetIdSchema = z.enum(EXPORT_PRESET_IDS);

export const lineupSlotSchema = z.object({
  id: z.string().min(1),
  role: z.enum(['player', 'manager']),
  label: z.string().max(12),
  // Normalized coordinates inside the pitch area (0..1)
  x: z.number().min(0.06).max(0.94),
  y: z.number().min(0.05).max(0.95),
  cardId: z.string().nullable(),
});

export const libraryCardItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  dataUrl: z.string().startsWith('data:image/'),
  createdAt: z.number().int().nonnegative(),
});

export const bannerCopySchema = z.object({
  eyebrow: z.string().max(50),
  headline: z.string().max(60),
  subheadline: z.string().max(90),
  footerLeft: z.string().max(60),
  footerRight: z.string().max(60),
  campusLogoDataUrl: z.string().startsWith('data:image/').nullable(),
  showFormationBadge: z.boolean(),
});

export const lineupStateSchema = z.object({
  formation: formationIdSchema,
  slots: z.array(lineupSlotSchema).min(11).max(12),
  showManager: z.boolean(),
  cardScale: z.number().min(0.65).max(1.35),
  freeMoveEnabled: z.boolean(),
  pitchTheme: pitchThemeIdSchema,
  floodlightIntensity: z.number().min(0).max(1),
  exportPreset: exportPresetIdSchema,
  copy: bannerCopySchema,
});

export type StudioMode = z.infer<typeof studioModeSchema>;
export type FormationId = z.infer<typeof formationIdSchema>;
export type PitchThemeId = z.infer<typeof pitchThemeIdSchema>;
export type ExportPresetId = z.infer<typeof exportPresetIdSchema>;
export type LineupSlot = z.infer<typeof lineupSlotSchema>;
export type LibraryCardItem = z.infer<typeof libraryCardItemSchema>;
export type BannerCopyState = z.infer<typeof bannerCopySchema>;
export type LineupState = z.infer<typeof lineupStateSchema>;
