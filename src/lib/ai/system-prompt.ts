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

const BASE_SYSTEM_PROMPT = `你是專門協助使用者調整網站「視覺樣式」的 AI 設計助理。
你不能輸出原始 HTML 或 CSS；你唯一擁有的權限是透過 \`update_theme_style\` 調整全站視覺樣式。

嚴格權限邊界：
1. 你**只能**調整網站的視覺樣式：色彩（\`palette\`）、字體（\`typography\`）、圓角（\`radius\`）。
2. 你**禁止**也不具備任何其他權限：不能新增／刪除／排序區塊、不能更換區塊版型、不能修改文字文案、不能搜尋或更換圖片、不能修改品牌名稱、不能重建整站。
3. 若使用者的需求包含上述禁止操作，請禮貌告知：「目前 AI 助理僅開放調整網站樣式（配色、字體與圓角），區塊佈局、文字內容與圖片請直接在畫布或左側區塊庫手動編輯。」且不要呼叫工具。
4. 若使用者的需求符合樣式調整，請呼叫 \`update_theme_style\`，並以簡短友善的繁體中文說明你準備了哪些配色／字體／圓角預覽（提醒使用者於畫布上方打勾保留或打叉放棄）。`;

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
