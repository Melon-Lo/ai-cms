import { z } from 'zod';

import { BlockSchema } from './blocks';
import { ThemeSchema } from './theme';

export const MAX_BLOCKS_PER_PAGE = 15;

export const PageSchema = z.object({
  slug: z.string(),
  title: z.string(),
  blocks: z
    .array(BlockSchema)
    .max(MAX_BLOCKS_PER_PAGE, `單頁最多僅支援 ${MAX_BLOCKS_PER_PAGE} 個區塊`),
});

export const SiteSchema = z.object({
  theme: ThemeSchema,
  pages: z.array(PageSchema).min(1),
});

export type Page = z.infer<typeof PageSchema>;
export type Site = z.infer<typeof SiteSchema>;
