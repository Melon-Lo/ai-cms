import type { Block, BlockType } from '@/lib/schemas';

export const VARIANT_OPTIONS: Record<BlockType, string[]> = {
  hero: ['full-bg', 'split-right', 'centered-minimal'],
  about: ['story-timeline', 'image-text-alternating', 'statement-large'],
  services: ['card-grid-3', 'bento-grid', 'accordion-list'],
  stats: ['horizontal-bar', 'with-description'],
  portfolio: ['masonry-gallery', 'featured-slider'],
  testimonials: ['quote-cards', 'logo-marquee'],
  faq: ['single-column', 'two-column-split'],
  contact: ['form-with-info', 'centered-cta'],
};

export const BLOCK_LABELS: Record<BlockType, string> = {
  hero: '首頁主視覺',
  about: '品牌故事',
  services: '核心服務',
  stats: '實績數據',
  portfolio: '精選作品',
  testimonials: '客戶見證',
  faq: '常見問題',
  contact: '聯絡我們',
};

export const VARIANT_LABELS: Record<string, string> = {
  'full-bg': '滿版大圖',
  'split-right': '圖文雙欄',
  'centered-minimal': '極簡置中',
  'story-timeline': '里程碑時間軸',
  'image-text-alternating': '圖文交錯',
  'statement-large': '大字宣言',
  'card-grid-3': '三欄卡片',
  'bento-grid': '便當盒格狀',
  'accordion-list': '手風琴清單',
  'horizontal-bar': '橫向數字列',
  'with-description': '數字加說明卡',
  'masonry-gallery': '瀑布流圖牆',
  'featured-slider': '大圖輪播',
  'quote-cards': '引號卡片',
  'logo-marquee': '品牌 Logo 牆',
  'single-column': '單欄展開',
  'two-column-split': '左標右問答',
  'form-with-info': '左資訊右表單',
  'centered-cta': '純 CTA 導流',
};

export function getBlockTitleSummary(block: Block): string {
  switch (block.type) {
    case 'hero':
      return block.props.title;
    case 'stats':
      return block.props.heading ?? '品牌實績數據';
    case 'about':
    case 'services':
    case 'portfolio':
    case 'testimonials':
    case 'faq':
    case 'contact':
      return block.props.heading;
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}

export function getVariantLabel(variant: string): string {
  return VARIANT_LABELS[variant] ?? variant;
}
