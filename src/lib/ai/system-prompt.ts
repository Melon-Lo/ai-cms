import { z } from 'zod';

import { BlockSchema, ThemeSchema } from '@/lib/schemas';

export const PageOutlineItemSchema = z.object({
  id: z.string(),
  type: z.string(),
  variant: z.string(),
  titleSummary: z.string(),
});

export const SiteContextSchema = z.object({
  activePageSlug: z.string().default('home'),
  selectedBlockId: z.string().nullable().optional(),
  lockedBlockId: z.string().nullable().optional(),
  currentTheme: ThemeSchema,
  pageOutline: z.array(PageOutlineItemSchema),
  selectedBlock: BlockSchema.nullable().optional(),
});

export type SiteContext = z.infer<typeof SiteContextSchema>;

const BASE_SYSTEM_PROMPT = `你是專門協助使用者打造「形象網站」的 AI 設計與內容編輯助理。
你不能輸出原始 HTML 或 CSS；你只能透過提供的工具（Tools）來操作結構化網站資料。

行為準則：
1. 若使用者想新增區塊、還沒決定版型、或要求「看看不同模樣 / 換一種感覺」，優先呼叫 \`propose_block_preview\`，提供 2–3 個不同 \`variant\` 的完整文案候選方案供即時預覽。
2. 若使用者明確指定修改文案、數字、聯絡資訊或特定欄位，直接呼叫 \`apply_block_update\`。
3. 若使用者有選取 \`selectedBlockId\`，所有指代「這塊、這裡、標題」的指令預設都作用在該區塊。
4. 需要圖片時，呼叫 \`fetch_brand_images\` 並提供精準英文關鍵字，不要自行編造外部圖片 URL。
5. 修改全域色彩、字體、圓角或品牌名稱時，呼叫 \`update_theme_style\`。
6. 調整區塊順序時呼叫 \`reorder_blocks\`；刪除區塊時呼叫 \`delete_block\`；整站初始化時呼叫 \`generate_site_blueprint\`。
7. 所有文字內容使用自然流暢的繁體中文，回覆語氣簡潔友善。執行完工具後簡單說明你幫使用者調整或準備了哪些預覽選項。`;

/**
 * 將精簡的網站狀態動態注入 System Prompt，避免將整份網站 JSON 傳給 LLM 浪費 Token。
 */
export function buildSystemPrompt(context: SiteContext): string {
  const outlineLines =
    context.pageOutline.length > 0
      ? context.pageOutline
          .map(
            (item, idx) =>
              `${idx + 1}. id="${item.id}" | type="${item.type}" | variant="${item.variant}" | summary="${item.titleSummary}"`,
          )
          .join('\n')
      : '（目前頁面尚無任何區塊）';

  const selectedBlockSection = context.selectedBlock
    ? `\n### 目前選取區塊完整資料（selectedBlockId="${context.selectedBlock.id}"）\n\`\`\`json\n${JSON.stringify(context.selectedBlock, null, 2)}\n\`\`\``
    : '\n### 目前選取區塊\n無（使用者尚未點擊鎖定特定區塊）';

  const lockInstruction =
    context.lockedBlockId && context.selectedBlock
      ? `\n\n### ⚠️ 單一區塊鎖定模式（強制）\n使用者已將區塊 \`${context.lockedBlockId}\` 明確加入對話，本次指令**只能**針對這個區塊進行調整，絕對不要動到其他地方：\n- 嚴禁新增、刪除或重新排序其他區塊。\n- 嚴禁呼叫 \`update_theme_style\`、\`delete_block\`、\`reorder_blocks\` 或 \`generate_site_blueprint\`。\n- 若呼叫 \`propose_block_preview\`，\`action\` 必須為 \`"replace"\`，且 \`targetBlockId\` 必須為 \`"${context.lockedBlockId}"\`。\n- 若呼叫 \`apply_block_update\`，\`blockId\` 必須為 \`"${context.lockedBlockId}"\`（前端會自動轉成預覽確認模式，讓使用者打勾保留或打叉放棄）。`
      : '';

  return `${BASE_SYSTEM_PROMPT}${lockInstruction}

---
## 當前編輯器狀態（動態注入）
- 當前頁面 slug：\`${context.activePageSlug}\`
- 當前主題設定：
\`\`\`json
${JSON.stringify(context.currentTheme, null, 2)}
\`\`\`
- 頁面區塊大綱（${context.pageOutline.length} 個區塊）：
${outlineLines}${selectedBlockSection}`;
}
