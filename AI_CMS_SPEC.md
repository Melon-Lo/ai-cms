# AI 輔助形象網站 CMS 系統 — 開發規格書（IDE 執行藍圖）

> **文件用途**：本文件為可直接提供給 AI IDE（如 Cursor、Windsurf、GitHub Copilot 等）讀取的完整專案規格與開發任務清單。請依照本文件的架構原則、資料結構與分階段任務逐步實作。

---

## 1. 專案目標與核心定位

- **產品定位**：專為想建立**形象網站（Brand / Corporate Showcase Website）**的使用者設計的 AI 輔助 CMS 系統。
- **核心體驗**：使用者透過**自然語言（文字或語音）**逐步描述需求，並能**即時預覽想要的區塊模樣（Live Block Preview）**，確認滿意後才正式套用。
- **非目標（MVP 不做）**：不開放 AI 直接生成任意原始 HTML/CSS/JavaScript；不做複雜電商購物車、會員分級或部落格多層次權限管理。

---

## 2. 核心架構原則（AI IDE 開發鐵律）

1. **Schema-Driven Block Architecture**：網站內容一律以嚴格驗證的 JSON Schema（元件積木）儲存與渲染，**嚴禁讓 LLM 直接吐出整份 HTML/CSS**。
2. **原子化操作（Atomic Tool Calling）**：修改單一區塊時，透過 Tool Calling 做局部更新（Patch），不要要求 LLM 每次重寫整份網站 JSON。
3. **三態預覽機制（Committed vs. Previewing）**：前端狀態必須區分「已確認的草稿（`site`）」與「AI 提議中的預覽暫存態（`previewPatch`）」，支援先預覽（或 Hover 比對多種變體）再決定套用或取消。
4. **全域主題與結構解耦**：色彩、字體、圓角集中管理於 `Theme`（透過 CSS Variables 注入根節點），區塊元件只負責版面結構與內容渲染。
5. **型別安全與自我修復**：所有 AI Tool Calling 輸出必須通過 `Zod` 驗證；若驗證失敗，後端最多將錯誤訊息回饋給 AI 自動修正重試 1–2 次。

---

## 3. 建議技術棧與專案目錄結構

### 技術棧
- **框架**：Next.js (App Router) + TypeScript
- **樣式**：Tailwind CSS（搭配 CSS Variables 動態切換主題）
- **資料驗證**：Zod
- **狀態管理與歷史紀錄**：Zustand + Immer（支援 Undo / Redo 快照）
- **AI 串接**：Vercel AI SDK（`streamText` + `tool` calling）
- **資料庫與儲存**（Phase 4 接入）：PostgreSQL（Supabase / Neon，使用 `JSONB` 存頁面與版本快照）+ Cloudflare R2 / AWS S3（圖片上傳）
- **圖庫 API**（Phase 3 接入）：Unsplash / Pexels API
- **語音輸入**（Phase 3 接入）：Web Speech API（MVP）或 OpenAI Whisper API

### 建議目錄結構
```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    # 首頁 / 專案列表
│   ├── editor/[siteId]/page.tsx    # 多面板可停靠／浮動 AI 編輯器主畫面
│   ├── sites/[slug]/page.tsx       # 公開發布的形象網站動態渲染頁 (SSR/ISR)
│   └── api/
│       ├── chat/route.ts           # AI 對話與 Tool Calling API
│       ├── images/search/route.ts  # 搜尋圖庫 API
│       └── sites/                  # 儲存、發布 API
├── components/
│   ├── blocks/                     # 8 大核心形象網站區塊元件
│   │   ├── BlockRenderer.tsx       # 依據 type + variant 映射渲染
│   │   ├── HeroBlock.tsx
│   │   ├── AboutBlock.tsx
│   │   ├── ServicesBlock.tsx
│   │   ├── StatsBlock.tsx
│   │   ├── PortfolioBlock.tsx
│   │   ├── TestimonialsBlock.tsx
│   │   ├── FaqBlock.tsx
│   │   └── ContactBlock.tsx
│   └── editor/
│       ├── BlockLibraryDrawer.tsx  # 元件庫與元件設定側欄（可停靠／浮動）
│       ├── ChatPanel.tsx           # AI 對話與語音輸入面板（可停靠／浮動）
│       ├── EditorWorkspace.tsx     # 多面板工作區排版（左／右停靠、堆疊、浮動、調寬）
│       ├── PreviewCanvas.tsx       # 即時預覽畫布
│       ├── MiniPreviewCard.tsx     # 對話框內的變體縮圖卡片（支援 Hover 預覽）
│       ├── PreviewToolbar.tsx      # 暫存預覽時的「套用／換風格／取消」浮動列
│       └── TopBar.tsx              # Undo/Redo、桌機/手機預覽切換、發布按鈕
├── lib/
│   ├── schemas/
│   │   ├── theme.ts                # ThemeSchema
│   │   ├── blocks.ts               # 所有 Block Schema 與 discriminatedUnion
│   │   └── site.ts                 # PageSchema / SiteSchema
│   ├── ai/
│   │   ├── system-prompt.ts        # AI System Prompt 與 Context 注入函式
│   │   └── tools.ts                # AI Tool Calling 定義
│   ├── mock/
│   │   └── sample-site.ts          # Phase 1 靜態測試用完整範例 JSON
│   └── utils/
│       └── theme-vars.ts           # 將 Theme JSON 轉換為 CSS Variables
└── store/
    └── useEditorStore.ts           # Zustand Store（site / previewPatch / selectedBlockId / history）
```

---

## 4. 核心資料結構（TypeScript + Zod 契約）

### 4.1 形象網站 8 大區塊與變體（Variants）

| 區塊類型 (`type`) | 用途 | 支援變體 (`variant`) |
| :--- | :--- | :--- |
| `hero` | 首頁品牌視覺與 Slogan | `full-bg`（滿版大圖）、`split-right`（左文右圖）、`centered-minimal`（極簡置中） |
| `about` | 品牌故事與理念 | `story-timeline`（里程碑時間軸）、`image-text-alternating`（圖文交錯）、`statement-large`（大字宣言） |
| `services` | 服務項目 / 核心產品 | `card-grid-3`（三欄卡片）、`bento-grid`（便當盒不規則格）、`accordion-list`（手風琴清單） |
| `stats` | 實績數據與信任背書 | `horizontal-bar`（橫向數字列）、`with-description`（數字加說明卡） |
| `portfolio` | 精選案例 / 作品集 | `masonry-gallery`（瀑布流圖牆）、`featured-slider`（大圖輪播） |
| `testimonials` | 客戶見證 / 合作夥伴 | `quote-cards`（引號卡片）、`logo-marquee`（合作品牌 Logo 牆） |
| `faq` | 常見問題 | `single-column`（單欄展開）、`two-column-split`（左標題右問答） |
| `contact` | 聯絡方式 / 預約表單 | `form-with-info`（左資訊右表單）、`centered-cta`（純 CTA 導流） |

### 4.2 基礎 Schema 定義（供 `src/lib/schemas/` 使用）

```typescript
import { z } from "zod";

export const ThemeSchema = z.object({
  brandName: z.string(),
  palette: z.object({
    primary: z.string(),
    accent: z.string(),
    background: z.string(),
    surface: z.string(),
    text: z.string(),
    mutedText: z.string(),
  }),
  typography: z.enum(["modern-sans", "elegant-serif", "bold-editorial"]),
  radius: z.enum(["none", "sm", "md", "full"]),
});

export const HeroBlockSchema = z.object({
  id: z.string(),
  type: z.literal("hero"),
  variant: z.enum(["full-bg", "split-right", "centered-minimal"]),
  props: z.object({
    badge: z.string().optional(),
    title: z.string(),
    subtitle: z.string(),
    ctaText: z.string(),
    ctaHref: z.string().default("#contact"),
    imageUrl: z.string().url().optional(),
    imageQuery: z.string().optional(),
  }),
});

export const AboutBlockSchema = z.object({
  id: z.string(),
  type: z.literal("about"),
  variant: z.enum(["story-timeline", "image-text-alternating", "statement-large"]),
  props: z.object({
    heading: z.string(),
    description: z.string(),
    items: z.array(z.object({
      label: z.string().optional(),
      title: z.string(),
      content: z.string(),
      imageUrl: z.string().url().optional(),
    })).default([]),
  }),
});

export const ServicesBlockSchema = z.object({
  id: z.string(),
  type: z.literal("services"),
  variant: z.enum(["card-grid-3", "bento-grid", "accordion-list"]),
  props: z.object({
    heading: z.string(),
    subheading: z.string().optional(),
    items: z.array(z.object({
      title: z.string(),
      description: z.string(),
      icon: z.string().optional(),
      imageUrl: z.string().url().optional(),
    })),
  }),
});

export const StatsBlockSchema = z.object({
  id: z.string(),
  type: z.literal("stats"),
  variant: z.enum(["horizontal-bar", "with-description"]),
  props: z.object({
    heading: z.string().optional(),
    items: z.array(z.object({
      value: z.string(),
      label: z.string(),
      description: z.string().optional(),
    })),
  }),
});

export const PortfolioBlockSchema = z.object({
  id: z.string(),
  type: z.literal("portfolio"),
  variant: z.enum(["masonry-gallery", "featured-slider"]),
  props: z.object({
    heading: z.string(),
    items: z.array(z.object({
      title: z.string(),
      category: z.string().optional(),
      summary: z.string().optional(),
      imageUrl: z.string().url().optional(),
      imageQuery: z.string().optional(),
    })),
  }),
});

export const TestimonialsBlockSchema = z.object({
  id: z.string(),
  type: z.literal("testimonials"),
  variant: z.enum(["quote-cards", "logo-marquee"]),
  props: z.object({
    heading: z.string(),
    items: z.array(z.object({
      quote: z.string().optional(),
      author: z.string(),
      role: z.string().optional(),
      logoUrl: z.string().url().optional(),
    })),
  }),
});

export const FaqBlockSchema = z.object({
  id: z.string(),
  type: z.literal("faq"),
  variant: z.enum(["single-column", "two-column-split"]),
  props: z.object({
    heading: z.string(),
    items: z.array(z.object({
      question: z.string(),
      answer: z.string(),
    })),
  }),
});

export const ContactBlockSchema = z.object({
  id: z.string(),
  type: z.literal("contact"),
  variant: z.enum(["form-with-info", "centered-cta"]),
  props: z.object({
    heading: z.string(),
    description: z.string(),
    email: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    ctaText: z.string().default("送出詢問"),
  }),
});

export const BlockSchema = z.discriminatedUnion("type", [
  HeroBlockSchema,
  AboutBlockSchema,
  ServicesBlockSchema,
  StatsBlockSchema,
  PortfolioBlockSchema,
  TestimonialsBlockSchema,
  FaqBlockSchema,
  ContactBlockSchema,
]);

export const PageSchema = z.object({
  slug: z.string(),
  title: z.string(),
  blocks: z.array(BlockSchema),
});

export const SiteSchema = z.object({
  theme: ThemeSchema,
  pages: z.array(PageSchema),
});

export type Theme = z.infer<typeof ThemeSchema>;
export type Block = z.infer<typeof BlockSchema>;
export type Page = z.infer<typeof PageSchema>;
export type Site = z.infer<typeof SiteSchema>;
```

---

## 5. 編輯器互動與即時預覽規格（UX）

1. **彈性多面板工作區佈局**：
   - 支援 **AI 對話面板（`ChatPanel`）**、**元件面板（`BlockLibraryDrawer`，含「元件庫」與「元件設定」分頁）** 與 **即時預覽畫布（`PreviewCanvas`）**。
   - 兩個側欄面板皆支援**靠左停靠、靠右停靠、浮動視窗、同側上下堆疊**與**拖曳調整寬度／大小**，並記憶排版狀態。
   - 預覽畫布支援桌機／手機寬度切換、拖曳新增／排序區塊，以及直接點擊編輯文字（支援 `Enter` 換行）、圖片與連結。
2. **預覽暫存態（`previewPatch`）**：
   - `useEditorStore` 需同時保存 `site`（已確認狀態）與 `previewPatch`（待確認的區塊新增／替換／主題變更）。
   - 當 `previewPatch` 存在時，畫布即時合成並渲染預覽結果，受影響的區塊外框顯示明顯高亮虛線與浮動工具列：`套用此版本`、`換一種風格`、`取消`。
3. **對話框內嵌變體選擇卡（`MiniPreviewCard`）**：
   - 當 AI 呼叫 `propose_block_preview` 回傳 2–3 個候選區塊時，對話框顯示縮小比例的真實元件預覽卡。
   - **Hover 預覽**：滑鼠移到任一卡片時，右側主畫布暫時套用該候選區塊。
   - **點擊套用**：正式寫入 `site` 並推入 Undo 歷史紀錄堆疊。
4. **點選鎖定上下文（Click-to-Target）**：
   - 在右側畫布點擊任何區塊時，記錄 `selectedBlockId`。
   - 聊天輸入框上方顯示提示標籤（例：`已選取：首頁主視覺 (hero_1)`），送出訊息時將此 ID 一併傳給後端 AI。
5. **Undo / Redo**：
   - 每次正式套用（`commitPatch`）或直接更新（`applyBlockUpdate`、`updateTheme`、`reorderBlocks`、`deleteBlock`）都將前一份 `site` 推入 `past` 堆疊，清空 `future`。

---

## 6. AI 層規格（Tool Calling 與 Context 注入）

### 6.1 必備 AI Tools 定義

| 工具名稱 | 參數概要 | 用途與行為 |
| :--- | :--- | :--- |
| `propose_block_preview` | `action: "add" \| "replace"`, `targetBlockId?`, `position?`, `candidates: Block[]` | 使用者想「看看不同模樣」或新增區塊時呼叫；一次產生 2–3 個不同 `variant` 的候選方案，前端以 `MiniPreviewCard` 與 `previewPatch` 即時預覽。 |
| `apply_block_update` | `blockId`, `partialProps?`, `newVariant?` | 使用者意圖明確時（例如改標題、換文案）直接局部更新，並紀錄 Undo 快照。 |
| `update_theme_style` | `palette?`, `typography?`, `radius?`, `brandName?` | 處理全域風格調整指令（如「改成日系極簡風」、「換成深綠品牌色」）。 |
| `reorder_blocks` | `pageSlug`, `orderedBlockIds: string[]` | 調整頁面區塊上下順序。 |
| `delete_block` | `blockId` | 刪除指定區塊。 |
| `fetch_brand_images` | `blockId`, `searchKeywords`, `orientation` | 呼叫 Unsplash / Pexels API 取得真實圖片 URL，嚴禁 AI 自行編造失效圖片網址。 |
| `generate_site_blueprint` | `site: Site` | 空白畫布初始化時使用，根據品牌描述一次產生完整首頁骨架與預設主題。 |

### 6.2 動態 Context 注入規則
每次呼叫 `/api/chat` 時，請求 body 應附帶精簡版狀態，避免浪費 Token：
- `selectedBlockId`（目前使用者點擊鎖定的區塊 ID，若有）
- `currentTheme`（目前的主題設定）
- `pageOutline`（各區塊的 `id`、`type`、`variant` 與標題摘要）
- 僅在使用者針對特定區塊修改時，附上該區塊的完整 `props`。

### 6.3 System Prompt 基礎範本
```text
你是專門協助使用者打造「形象網站」的 AI 設計與內容編輯助理。
你不能輸出原始 HTML 或 CSS；你只能透過提供的工具（Tools）來操作結構化網站資料。

行為準則：
1. 若使用者想新增區塊、還沒決定版型、或要求「看看不同模樣 / 換一種感覺」，優先呼叫 `propose_block_preview`，提供 2–3 個不同 `variant` 的完整文案候選方案供即時預覽。
2. 若使用者明確指定修改文案、數字、聯絡資訊或特定欄位，直接呼叫 `apply_block_update`。
3. 若使用者有選取 `selectedBlockId`，所有指代「這塊、這裡、標題」的指令預設都作用在該區塊。
4. 需要圖片時，呼叫 `fetch_brand_images` 並提供精準英文關鍵字，不要自行編造外部圖片 URL。
5. 回覆語氣簡潔友善，執行完工具後簡單說明你幫使用者調整或準備了哪些預覽選項。
```

---

## 7. 安全性、品質防護與發布架構

1. **XSS 與連結驗證**：
   - `ctaHref` 與所有外部連結必須驗證 protocol 僅允許 `http:`、`https:`、`mailto:`、`tel:` 或頁面錨點 `#...`，阻擋 `javascript:`。
   - 若未來支援富文本渲染，必須經過 DOMPurify 等白名單消毒。
2. **成本與濫用防護**：
   - 限制單頁區塊數量上限（例如 MVP 最多 15 個區塊）。
   - `/api/chat` 實作 Rate Limit 與單次對話 Token 上限。
3. **一鍵發布（Multi-Tenant SSR/ISR）**：
   - 資料庫儲存 `draft_json` 與 `published_json` 兩個欄位。
   - 使用者點擊「發布」時，將通過 `SiteSchema` 驗證的 `draft_json` 寫入 `published_json`。
   - 訪客造訪 `/sites/[slug]`（或未來綁定子網域）時，由 Next.js SSR/ISR 讀取 `published_json` 並用同一個 `BlockRenderer` 渲染，改版即時生效。

---

## 8. IDE 分階段實作任務清單（Checklists）

請 IDE 依照以下順序推進，每完成一個 Phase 再進入下一個：

### Phase 1：靜態 Block CMS 與渲染引擎（無 AI）
- [ ] 初始化 Next.js (App Router) + TypeScript + Tailwind CSS 專案，安裝 `zod`、`zustand`、`immer`、`lucide-react`。
- [ ] 建立 `src/lib/schemas/` 下的 `theme.ts`、`blocks.ts`、`site.ts`。
- [ ] 建立 `src/lib/utils/theme-vars.ts`，支援將 `Theme` 轉為 CSS Variables 注入預覽容器。
- [ ] 建立 `src/components/blocks/` 下的 8 大核心區塊元件與 `BlockRenderer.tsx`（每個區塊至少實作 2 種明顯差異的 `variant`）。
- [ ] 建立 `src/lib/mock/sample-site.ts`（一份完整的咖啡廳或設計工作室形象網站假資料）。
- [ ] 確認 RWD（桌機／手機）與主題切換渲染正常。

### Phase 2：多面板編輯器與即時預覽暫存態
- [ ] 建立 `src/store/useEditorStore.ts`，包含 `site`、`previewPatch`、`selectedBlockId`、`past`、`future` 與對應 actions（`setPreviewPatch`、`commitPreviewPatch`、`cancelPreviewPatch`、`undo`、`redo`）。
- [ ] 建立 `src/app/editor/[siteId]/page.tsx` 多面板可停靠／浮動編輯器介面（`EditorWorkspace`、`ChatPanel`、`BlockLibraryDrawer`、`PreviewCanvas`、`TopBar`）。
- [ ] 實作點擊畫布區塊鎖定 `selectedBlockId` 與高亮選取框。
- [ ] 實作 `PreviewToolbar`（預覽態時顯示「套用／換風格／取消」）與 `MiniPreviewCard`（支援 Hover 即時切換畫布預覽）。
- [ ] 先用模擬按鈕測試「新增候選預覽 → Hover 比對 → 套用 → Undo/Redo」全流程無誤。

### Phase 3：串接 AI Tool Calling、圖庫與語音輸入
- [ ] 安裝 `ai` 與選用的 LLM Provider SDK（如 `@ai-sdk/openai` 或 `@ai-sdk/google`）。
- [ ] 建立 `src/lib/ai/system-prompt.ts` 與 `src/lib/ai/tools.ts`。
- [ ] 建立 `src/app/api/chat/route.ts`，整合動態 Context 注入與 `Zod` 驗證。
- [ ] 建立 `src/app/api/images/search/route.ts` 串接 Unsplash 或 Pexels API（附 Fallback 佔位圖）。
- [ ] 在 `ChatPanel.tsx` 整合語音輸入按鈕（優先使用 Web Speech API 支援即時轉文字草稿，確認後送出）。

### Phase 4：持久化、驗證與發布
- [ ] 接入 PostgreSQL（Supabase / Neon）與資料表（`sites` 表包含 `id`, `slug`, `owner_id`, `draft_json`, `published_json`, `updated_at`）。
- [ ] 實作「儲存草稿」與「發布網站」API。
- [ ] 建立 `src/app/sites/[slug]/page.tsx`，使用 `BlockRenderer` 讀取 `published_json` 公開渲染。
- [ ] 補上連結 protocol 驗證、單頁區塊數量上限與基礎錯誤邊界（Error Boundary）。

---

## 9. 給 AI IDE 的開發注意事項

- 開始寫程式前，先確認目前要執行哪一個 Phase，避免一次生成過多未驗證的檔案。
- 所有區塊元件必須是純 UI 元件（接收 `props` 與 `variant`），**禁止**在區塊元件內直接耦合 `useEditorStore` 或編輯邏輯；選取框與懸停標籤統一由 `PreviewCanvas` 外層包裹處理，這樣公開發布頁 `/sites/[slug]` 才能直接複用同一個 `BlockRenderer`。
- 所有動態文字顏色與背景必須使用 CSS Variables（如 `var(--cms-primary)`、`var(--cms-bg)`），確保主題切換立即生效。
