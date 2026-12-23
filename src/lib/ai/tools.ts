import { tool } from 'ai';
import { z } from 'zod';

import { type BrandImageResult, searchBrandImages } from '@/lib/images/search';
import {
  type Block,
  BlockSchema,
  CustomTypographySchema,
  RadiusPresetSchema,
  SiteSchema,
  ThemePaletteSchema,
  TypographyPresetSchema,
} from '@/lib/schemas';

export const ProposeBlockPreviewInputSchema = z.object({
  action: z.enum(['add', 'replace']),
  label: z.string().min(1).describe('顯示於畫布預覽浮動工具列的簡短繁中說明'),
  targetBlockId: z.string().optional().describe('當 action 為 replace 時，要替換的目標區塊 ID'),
  insertAfterBlockId: z
    .string()
    .optional()
    .describe('當 action 為 add 時，可選填插入在哪個區塊 ID 之後'),
  candidates: z
    .array(BlockSchema)
    .min(1)
    .max(3)
    .describe('1 至 3 個不同 variant 的完整區塊候選方案'),
});

export const ApplyBlockUpdateInputSchema = z.object({
  blockId: z.string().min(1),
  newVariant: z.string().optional(),
  partialProps: z
    .record(z.string(), z.unknown())
    .optional()
    .describe('要合併更新至區塊 props 的局部欄位'),
});

export const UpdateThemeStyleInputSchema = z.object({
  brandName: z.string().min(1).optional(),
  palette: ThemePaletteSchema.partial().optional(),
  typography: TypographyPresetSchema.optional(),
  customTypography: CustomTypographySchema.optional(),
  radius: RadiusPresetSchema.optional(),
  clearColorOverrides: z
    .boolean()
    .optional()
    .default(false)
    .describe(
      '是否同時清除各區塊個別設定的局部顏色覆寫（bgColor / ctaBgColor / accentColor），讓全站換色一致生效',
    ),
  previewOnly: z
    .boolean()
    .optional()
    .default(true)
    .describe('預設先進入預覽暫存態讓使用者確認，若為 true 則前端會以 theme previewPatch 呈現'),
});

/**
 * 依據 BlockSchema 嚴格驗證並合併 AI 回傳的區塊局部更新，確保產物 100% 相容於編輯器。
 */
export function validateAndMergeBlockUpdate(
  currentBlock: Block,
  patch: { newVariant?: string; partialProps?: Record<string, unknown> },
): { ok: true; block: Block; changedKeys: string[] } | { ok: false; error: string } {
  const changedKeys: string[] = [];
  const nextProps = { ...(currentBlock.props as Record<string, unknown>) };

  if (patch.partialProps) {
    for (const [key, value] of Object.entries(patch.partialProps)) {
      if (value === undefined) continue;
      nextProps[key] = value;
      changedKeys.push(key);
    }
  }

  const nextVariant =
    patch.newVariant && patch.newVariant !== currentBlock.variant
      ? patch.newVariant
      : currentBlock.variant;
  if (nextVariant !== currentBlock.variant) {
    changedKeys.unshift('variant');
  }

  const candidate = {
    ...currentBlock,
    variant: nextVariant,
    props: nextProps,
  };

  const parsed = BlockSchema.safeParse(candidate);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const path = firstIssue?.path.join('.') || 'props';
    return {
      ok: false,
      error: `欄位格式不符合編輯器規格（${path}: ${firstIssue?.message ?? '驗證失敗'}）`,
    };
  }

  return {
    ok: true,
    block: parsed.data,
    changedKeys,
  };
}

/**
 * 清除單一區塊上可能蓋過全域主題配色的局部顏色覆寫欄位。
 */
export function clearBlockColorOverrides(block: Block): Block {
  const nextProps = { ...(block.props as Record<string, unknown>) };
  delete nextProps.bgColor;
  delete nextProps.accentColor;
  delete nextProps.ctaBgColor;
  return { ...block, props: nextProps } as Block;
}

export const ReorderBlocksInputSchema = z.object({
  pageSlug: z.string().default('home'),
  orderedBlockIds: z.array(z.string().min(1)).min(1),
});

export const DeleteBlockInputSchema = z.object({
  blockId: z.string().min(1),
});

export const FetchBrandImagesInputSchema = z.object({
  blockId: z.string().min(1),
  searchKeywords: z.string().min(1).describe('精準的英文圖片搜尋關鍵字'),
  orientation: z.enum(['landscape', 'portrait', 'square']).default('landscape'),
});

export const GenerateSiteBlueprintInputSchema = z.object({
  site: SiteSchema,
});

export type AiToolAction =
  | {
      type: 'propose_block_preview';
      payload: z.infer<typeof ProposeBlockPreviewInputSchema>;
    }
  | {
      type: 'apply_block_update';
      payload: z.infer<typeof ApplyBlockUpdateInputSchema>;
    }
  | {
      type: 'update_theme_style';
      payload: z.infer<typeof UpdateThemeStyleInputSchema>;
    }
  | {
      type: 'reorder_blocks';
      payload: z.infer<typeof ReorderBlocksInputSchema>;
    }
  | {
      type: 'delete_block';
      payload: z.infer<typeof DeleteBlockInputSchema>;
    }
  | {
      type: 'fetch_brand_images';
      payload: {
        blockId: string;
        searchKeywords: string;
        orientation: 'landscape' | 'portrait' | 'square';
        images: BrandImageResult[];
        source: 'unsplash' | 'pexels' | 'fallback';
      };
    }
  | {
      type: 'generate_site_blueprint';
      payload: z.infer<typeof GenerateSiteBlueprintInputSchema>;
    };

/**
 * 建立 Vercel AI SDK Tool 集合，並透過 onAction callback 收集所有通過 Zod 驗證的結構化指令。
 */
export function createCmsTools(onAction: (action: AiToolAction) => void) {
  return {
    propose_block_preview: tool({
      description:
        '新增區塊或使用者想比較不同版型風格時呼叫，提供 2–3 個不同 variant 的完整候選區塊供前端即時預覽。',
      inputSchema: ProposeBlockPreviewInputSchema,
      execute: async (input) => {
        onAction({ type: 'propose_block_preview', payload: input });
        return {
          status: 'preview_ready',
          action: input.action,
          candidateCount: input.candidates.length,
          variants: input.candidates.map((c) => c.variant),
        };
      },
    }),

    apply_block_update: tool({
      description: '使用者意圖明確（例如修改標題、副標、聯絡資訊或指定 variant）時局部更新區塊。',
      inputSchema: ApplyBlockUpdateInputSchema,
      execute: async (input) => {
        onAction({ type: 'apply_block_update', payload: input });
        return {
          status: 'updated',
          blockId: input.blockId,
          newVariant: input.newVariant ?? null,
        };
      },
    }),

    update_theme_style: tool({
      description: '調整全域主題設定（色彩 palette、字體 typography、圓角 radius、品牌名稱）。',
      inputSchema: UpdateThemeStyleInputSchema,
      execute: async (input) => {
        onAction({ type: 'update_theme_style', payload: input });
        return {
          status: input.previewOnly ? 'theme_preview_ready' : 'theme_updated',
        };
      },
    }),

    reorder_blocks: tool({
      description: '調整頁面區塊的上下顯示順序。',
      inputSchema: ReorderBlocksInputSchema,
      execute: async (input) => {
        onAction({ type: 'reorder_blocks', payload: input });
        return {
          status: 'reordered',
          pageSlug: input.pageSlug,
          count: input.orderedBlockIds.length,
        };
      },
    }),

    delete_block: tool({
      description: '刪除指定的區塊。',
      inputSchema: DeleteBlockInputSchema,
      execute: async (input) => {
        onAction({ type: 'delete_block', payload: input });
        return {
          status: 'deleted',
          blockId: input.blockId,
        };
      },
    }),

    fetch_brand_images: tool({
      description: '搜尋真實品牌圖片 URL，嚴禁自行編造圖片網址。',
      inputSchema: FetchBrandImagesInputSchema,
      execute: async (input) => {
        const result = await searchBrandImages(input.searchKeywords, input.orientation, 6);
        onAction({
          type: 'fetch_brand_images',
          payload: {
            blockId: input.blockId,
            searchKeywords: input.searchKeywords,
            orientation: input.orientation,
            images: result.images,
            source: result.source,
          },
        });
        return {
          status: 'images_found',
          source: result.source,
          count: result.images.length,
          topUrls: result.images.slice(0, 3).map((img) => ({
            url: img.url,
            alt: img.alt,
          })),
        };
      },
    }),

    generate_site_blueprint: tool({
      description: '空白畫布初始化時，依據品牌描述一次產生完整首頁骨架與預設主題。',
      inputSchema: GenerateSiteBlueprintInputSchema,
      execute: async (input) => {
        onAction({ type: 'generate_site_blueprint', payload: input });
        return {
          status: 'blueprint_generated',
          pages: input.site.pages.length,
        };
      },
    }),
  };
}

export const StyleOnlyThemeInputSchema = z.object({
  palette: ThemePaletteSchema.partial()
    .optional()
    .describe('全站色彩設定（主色、強調色、背景、底色、文字色）'),
  typography: TypographyPresetSchema.optional().describe(
    '全站字體風格（modern-sans / elegant-serif / bold-editorial）',
  ),
  radius: RadiusPresetSchema.optional().describe('全站圓角風格（none / sm / md / full）'),
});

/**
 * 僅允許調整樣式（配色、字體、圓角）的精簡工具集：
 * 不註冊任何新增／刪除／排序／改文案／找圖／重建整站工具。
 */
export function createStyleOnlyTools(onAction: (action: AiToolAction) => void) {
  return {
    update_theme_style: tool({
      description:
        '僅用於調整網站視覺樣式（色彩 palette、字體 typography、圓角 radius）。所有修改皆會先進入預覽模式讓使用者打勾保留或打叉放棄。',
      inputSchema: StyleOnlyThemeInputSchema,
      execute: async (input) => {
        onAction({
          type: 'update_theme_style',
          payload: {
            palette: input.palette,
            typography: input.typography,
            radius: input.radius,
            clearColorOverrides: false,
            previewOnly: true,
          },
        });
        return {
          status: 'theme_preview_ready',
        };
      },
    }),
  };
}
