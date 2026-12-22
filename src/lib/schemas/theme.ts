import { z } from 'zod';

export const TypographyPresetSchema = z.enum(['modern-sans', 'elegant-serif', 'bold-editorial']);

export const FontFamilyKeySchema = z.enum([
  'inter-sans-tc',
  'playfair-serif-tc',
  'space-sans-tc',
  'noto-sans-tc',
  'noto-serif-tc',
]);

export const CustomTypographySchema = z.object({
  headingFont: FontFamilyKeySchema,
  bodyFont: FontFamilyKeySchema,
  headingWeight: z.enum(['400', '500', '600', '700', '800']),
  headingTracking: z.enum(['-0.03em', '-0.01em', '0em', '0.02em', '0.06em']),
  bodyWeight: z.enum(['400', '500', '600', '700', '800']).default('400'),
  bodyTracking: z.enum(['-0.03em', '-0.01em', '0em', '0.02em', '0.06em']).default('0em'),
});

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
  customTypography: CustomTypographySchema.optional(),
  radius: RadiusPresetSchema,
});

export type TypographyPreset = z.infer<typeof TypographyPresetSchema>;
export type FontFamilyKey = z.infer<typeof FontFamilyKeySchema>;
export type CustomTypography = z.infer<typeof CustomTypographySchema>;
export type RadiusPreset = z.infer<typeof RadiusPresetSchema>;
export type ThemePalette = z.infer<typeof ThemePaletteSchema>;
export type Theme = z.infer<typeof ThemeSchema>;
