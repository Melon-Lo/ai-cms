import { type Block, BlockSchema, type BlockType, type Footer, type Navbar } from '@/lib/schemas';

export const DND_TEMPLATE_MIME = 'application/x-ai-cms-template';

export type TemplateCategory = 'header' | 'content' | 'footer';

export interface BlockTemplateItem {
  kind: 'block';
  id: string;
  category: BlockType;
  blockType: BlockType;
  variant: string;
  title: string;
  description: string;
  /** 區塊庫齒輪自訂的預設屬性（拖曳或點擊 + 插入時套用） */
  presetProps?: Record<string, unknown>;
}

export interface NavbarTemplateItem {
  kind: 'navbar';
  id: string;
  category: 'navbar';
  title: string;
  description: string;
  preset: Navbar;
}

export interface FooterTemplateItem {
  kind: 'footer';
  id: string;
  category: 'footer';
  title: string;
  description: string;
  preset: Footer;
}

export type LibraryTemplateItem = BlockTemplateItem | NavbarTemplateItem | FooterTemplateItem;

export const TEMPLATE_CATEGORIES: Array<{ id: TemplateCategory; label: string }> = [
  { id: 'header', label: '頁首' },
  { id: 'content', label: '內容元件' },
  { id: 'footer', label: '頁尾' },
];

export const BLOCK_TEMPLATES: readonly LibraryTemplateItem[] = [
  // Navbar
  {
    kind: 'navbar',
    id: 'nav-standard',
    category: 'navbar',
    title: '標準品牌導覽列',
    description: '含品牌名稱、多組錨點連結與右側 CTA 按鈕',
    preset: {
      links: [
        { label: '品牌故事', href: '#about' },
        { label: '服務項目', href: '#services' },
        { label: '精選作品', href: '#portfolio' },
      ],
      ctaText: '立即洽詢',
      ctaHref: '#contact',
      showCta: true,
      sticky: true,
    },
  },
  {
    kind: 'navbar',
    id: 'nav-minimal',
    category: 'navbar',
    title: '極簡導覽列',
    description: '僅保留品牌名稱與右側單一行動按鈕',
    preset: {
      links: [],
      ctaText: '聯絡我們',
      ctaHref: '#contact',
      showCta: true,
      sticky: true,
    },
  },

  // Footer
  {
    kind: 'footer',
    id: 'footer-minimal',
    category: 'footer',
    title: '極簡置中頁尾',
    description: '置中顯示品牌名稱、連結列與版權宣告',
    preset: {
      variant: 'minimal-centered',
      links: [
        { label: '品牌故事', href: '#about' },
        { label: '服務項目', href: '#services' },
        { label: '聯絡我們', href: '#contact' },
      ],
      showBrand: true,
      showLinks: true,
      align: 'center',
    },
  },
  {
    kind: 'footer',
    id: 'footer-split',
    category: 'footer',
    title: '左右分欄頁尾',
    description: '左側品牌與簡介，右側橫向連結與底部版權列',
    preset: {
      variant: 'split-links',
      tagline: '打造專屬於您的現代化形象網站體驗。',
      links: [
        { label: '品牌故事', href: '#about' },
        { label: '服務項目', href: '#services' },
        { label: '精選作品', href: '#portfolio' },
        { label: '聯絡我們', href: '#contact' },
      ],
      showBrand: true,
      showLinks: true,
      align: 'left',
    },
  },

  // Hero
  {
    kind: 'block',
    id: 'hero-full-bg',
    category: 'hero',
    blockType: 'hero',
    variant: 'full-bg',
    title: '滿版大圖',
    description: '沉浸式滿版背景視覺搭配主標與按鈕',
  },
  {
    kind: 'block',
    id: 'hero-split-right',
    category: 'hero',
    blockType: 'hero',
    variant: 'split-right',
    title: '圖文雙欄',
    description: '品牌主張文案與形象主視覺雙欄搭配，可自訂左右與上下順序',
  },
  {
    kind: 'block',
    id: 'hero-centered-minimal',
    category: 'hero',
    blockType: 'hero',
    variant: 'centered-minimal',
    title: '極簡置中',
    description: '大量留白置中標題與簡潔行動按鈕',
  },

  // About
  {
    kind: 'block',
    id: 'about-story-timeline',
    category: 'about',
    blockType: 'about',
    variant: 'story-timeline',
    title: '里程碑時間軸',
    description: '垂直時間軸呈現品牌重要發展歷程',
  },
  {
    kind: 'block',
    id: 'about-image-text-alternating',
    category: 'about',
    blockType: 'about',
    variant: 'image-text-alternating',
    title: '圖文交錯',
    description: '左右交替圖文，適合品牌理念與特色介紹',
  },
  {
    kind: 'block',
    id: 'about-statement-large',
    category: 'about',
    blockType: 'about',
    variant: 'statement-large',
    title: '大字宣言',
    description: '醒目引言搭配三欄核心價值說明',
  },

  // Services
  {
    kind: 'block',
    id: 'services-card-grid-3',
    category: 'services',
    blockType: 'services',
    variant: 'card-grid-3',
    title: '三欄卡片',
    description: '整齊三欄服務卡片，手機自動轉單欄',
  },
  {
    kind: 'block',
    id: 'services-bento-grid',
    category: 'services',
    blockType: 'services',
    variant: 'bento-grid',
    title: '便當盒格狀',
    description: '重點服務大卡搭配次要項目，層次分明',
  },
  {
    kind: 'block',
    id: 'services-accordion-list',
    category: 'services',
    blockType: 'services',
    variant: 'accordion-list',
    title: '手風琴清單',
    description: '左標題右折疊列表，適合細節較多的項目',
  },

  // Stats
  {
    kind: 'block',
    id: 'stats-horizontal-bar',
    category: 'stats',
    blockType: 'stats',
    variant: 'horizontal-bar',
    title: '橫向數字列',
    description: '深色滿版底色突出 4 組關鍵指標',
  },
  {
    kind: 'block',
    id: 'stats-with-description',
    category: 'stats',
    blockType: 'stats',
    variant: 'with-description',
    title: '數字加說明卡',
    description: '每組數據附上簡短說明文字',
  },

  // Portfolio
  {
    kind: 'block',
    id: 'portfolio-masonry-gallery',
    category: 'portfolio',
    blockType: 'portfolio',
    variant: 'masonry-gallery',
    title: '瀑布流圖牆',
    description: '多欄交錯作品卡片，適合大量視覺案例',
  },
  {
    kind: 'block',
    id: 'portfolio-featured-slider',
    category: 'portfolio',
    blockType: 'portfolio',
    variant: 'featured-slider',
    title: '大圖輪播',
    description: '左右切換焦點案例與摘要說明',
  },

  // Testimonials
  {
    kind: 'block',
    id: 'testimonials-quote-cards',
    category: 'testimonials',
    blockType: 'testimonials',
    variant: 'quote-cards',
    title: '引號卡片',
    description: '三欄引號評論卡建立品牌信任感',
  },
  {
    kind: 'block',
    id: 'testimonials-logo-marquee',
    category: 'testimonials',
    blockType: 'testimonials',
    variant: 'logo-marquee',
    title: '品牌 Logo 牆',
    description: '水平輪播合作客戶與夥伴標籤',
  },

  // FAQ
  {
    kind: 'block',
    id: 'faq-single-column',
    category: 'faq',
    blockType: 'faq',
    variant: 'single-column',
    title: '單欄展開',
    description: '聚焦閱讀的常見問題折疊清單',
  },
  {
    kind: 'block',
    id: 'faq-two-column-split',
    category: 'faq',
    blockType: 'faq',
    variant: 'two-column-split',
    title: '左標右問答',
    description: '左側標題與引導說明，右側問答展開',
  },

  // Contact
  {
    kind: 'block',
    id: 'contact-form-with-info',
    category: 'contact',
    blockType: 'contact',
    variant: 'form-with-info',
    title: '左資訊右表單',
    description: '聯絡方式與即時詢問表單並排顯示',
  },
  {
    kind: 'block',
    id: 'contact-centered-cta',
    category: 'contact',
    blockType: 'contact',
    variant: 'centered-cta',
    title: '純 CTA 導流',
    description: '簡潔置中行動呼籲搭配主要按鈕',
  },
];

function makeBlockId(type: BlockType): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${type}_${Date.now().toString(36)}_${rand}`;
}

export function createBlockFromTemplate(
  type: BlockType,
  variant: string,
  presetProps?: Record<string, unknown>,
): Block {
  const base = createDefaultBlockFromTemplate(type, variant);
  if (!presetProps || Object.keys(presetProps).length === 0) {
    return base;
  }
  const merged = BlockSchema.safeParse({
    ...base,
    props: {
      ...base.props,
      ...presetProps,
    },
  });
  return merged.success ? merged.data : base;
}

function createDefaultBlockFromTemplate(type: BlockType, variant: string): Block {
  const id = makeBlockId(type);

  switch (type) {
    case 'hero':
      return BlockSchema.parse({
        id,
        type: 'hero',
        variant,
        props: {
          badge: 'BRAND STUDIO',
          title: '為你的品牌打造令人難忘的數位體驗',
          subtitle: '從視覺定調到內容排版，透過 AI 與模組化區塊快速建置專屬形象網站。',
          ctaText: '立即預約諮詢',
          ctaHref: '#contact',
        },
      });
    case 'about':
      return BlockSchema.parse({
        id,
        type: 'about',
        variant,
        props: {
          heading: '關於我們的品牌故事',
          description: '結合設計美學與實用策略，協助每個團隊把理念轉化為清晰動人的網站體驗。',
          items: [
            {
              label: '2021',
              title: '品牌誕生',
              content: '從一間小型設計工作室出發，專注於內容與視覺的一致性。',
            },
            {
              label: '2023',
              title: '服務升級',
              content: '導入模組化網站架構，協助客戶縮短上線時間並提升轉換率。',
            },
            {
              label: '2025',
              title: 'AI 協作時代',
              content: '結合對話式編輯與即時預覽，讓網站維護變得直覺又有效率。',
            },
          ],
        },
      });
    case 'services':
      return BlockSchema.parse({
        id,
        type: 'services',
        variant,
        props: {
          heading: '核心服務項目',
          subheading: '為不同階段的品牌提供彈性且可落地的數位方案。',
          items: [
            {
              title: '品牌視覺規劃',
              description: '建立一致的色彩、字體與版面語言，強化品牌識別度。',
              icon: 'compass',
            },
            {
              title: '網站設計與開發',
              description: '響應式版型設計，確保桌機、平板與手機皆有流暢體驗。',
              icon: 'layers',
            },
            {
              title: '內容策略顧問',
              description: '梳理核心價值與轉換動線，讓訪客一眼看懂你的服務優勢。',
              icon: 'sparkles',
            },
          ],
        },
      });
    case 'stats':
      return BlockSchema.parse({
        id,
        type: 'stats',
        variant,
        props: {
          heading: '累積品牌實績',
          items: [
            { value: '120+', label: '合作客戶', description: '橫跨零售、餐飲與科技產業' },
            { value: '98%', label: '客戶續約率', description: '長期陪伴品牌成長與改版' },
            { value: '3.2x', label: '平均詢問成長', description: '優化轉換動線與行動呼籲' },
            { value: '14天', label: '快速上線', description: '模組化架構大幅縮短交付期' },
          ],
        },
      });
    case 'portfolio':
      return BlockSchema.parse({
        id,
        type: 'portfolio',
        variant,
        props: {
          heading: '精選作品案例',
          items: [
            {
              title: '晨霧選物品牌官網',
              category: '品牌電商',
              summary: '以極簡留白與溫潤色調呈現生活選物質感。',
            },
            {
              title: '山谷建築事務所',
              category: '形象網站',
              summary: '大圖輪播搭配案例索引，突顯空間光影細節。',
            },
            {
              title: '拾光咖啡烘焙所',
              category: '餐飲品牌',
              summary: '整合門市介紹、豆單展示與線上預約體驗。',
            },
          ],
        },
      });
    case 'testimonials':
      return BlockSchema.parse({
        id,
        type: 'testimonials',
        variant,
        props: {
          heading: '來自客戶的真實回饋',
          items: [
            {
              quote: '整個改版過程非常順暢，新的手機版畫面清楚又好看，客戶詢問量明顯提升。',
              author: '林雅婷',
              role: '晨霧選物 創辦人',
            },
            {
              quote: '透過模組化編輯器就能快速調整版型，行銷活動上線速度快了很多。',
              author: '陳柏翰',
              role: '拾光咖啡 行銷總監',
            },
            {
              quote: '視覺質感完全超出預期，完美傳達我們品牌想帶給顧客的安心感。',
              author: '黃思涵',
              role: '山谷建築 執行長',
            },
          ],
        },
      });
    case 'faq':
      return BlockSchema.parse({
        id,
        type: 'faq',
        variant,
        props: {
          heading: '常見問題',
          items: [
            {
              question: '網站是否支援手機與平板瀏覽？',
              answer: '所有區塊皆採用響應式設計，在手機、平板與桌機上都會自動調整為最佳閱讀排版。',
            },
            {
              question: '上線後可以自行修改文字與導覽列嗎？',
              answer: '可以，登入會員後即可隨時進入編輯器調整內容、順序與導覽列並重新發布。',
            },
            {
              question: '通常需要多久時間完成初版網站？',
              answer: '使用內建區塊庫與 AI 協作，通常當天即可完成初版預覽與文案定案。',
            },
          ],
        },
      });
    case 'contact':
      return BlockSchema.parse({
        id,
        type: 'contact',
        variant,
        props: {
          heading: '準備好開始合作了嗎？',
          description: '歡迎留下你的需求與聯絡方式，我們將於 1–2 個工作天內回覆你。',
          email: 'hello@example.com',
          phone: '02-1234-5678',
          address: '台北市信義區松仁路 100 號',
          ctaText: '送出詢問',
        },
      });
  }
}
