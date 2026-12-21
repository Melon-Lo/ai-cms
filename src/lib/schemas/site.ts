import { z } from 'zod';

import { BlockSchema } from './blocks';
import { ThemeSchema } from './theme';

export const PageSchema = z.object({
  slug: z.string(),
  title: z.string(),
  blocks: z.array(BlockSchema),
});

export const SiteSchema = z.object({
  theme: ThemeSchema,
  pages: z.array(PageSchema),
});

export type Page = z.infer<typeof PageSchema>;
export type Site = z.infer<typeof SiteSchema>;
