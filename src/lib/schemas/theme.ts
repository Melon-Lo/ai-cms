import { z } from 'zod';

export const TypographyPresetSchema = z.enum(['modern-sans', 'elegant-serif', 'bold-editorial']);

export const RadiusPresetSchema = z.enum(['none', 'sm', 'md', 'full']);

export const ThemePaletteSchema = z.object({
  primary: z.string().min(1),
  accent: z.string().min(1),
  background: z.string().min(1),
  surface: z.string().min(1),
  text: z.string().min(1),
  mutedText: z.string().min(1),
});

export const ThemeSchema = z.object({
  brandName: z.string().min(1),
  palette: ThemePaletteSchema,
  typography: TypographyPresetSchema,
  radius: RadiusPresetSchema,
});

export type TypographyPreset = z.infer<typeof TypographyPresetSchema>;
export type RadiusPreset = z.infer<typeof RadiusPresetSchema>;
export type ThemePalette = z.infer<typeof ThemePaletteSchema>;
export type Theme = z.infer<typeof ThemeSchema>;
