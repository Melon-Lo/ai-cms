import { VARIANT_OPTIONS } from '@/lib/editor/block-meta';
import { SAMPLE_THEME_PRESETS } from '@/lib/mock/sample-site';
import type { Block, Theme } from '@/lib/schemas';

let mockSequence = 0;

function nextMockId(prefix: string): string {
  mockSequence += 1;
  return `${prefix}_mock_${Date.now().toString(36)}_${mockSequence}`;
}

/**
 * 產生新增「核心服務」區塊的 3 種候選變體，供 Phase 2 MiniPreviewCard 與預覽流程測試。
 */
export function createAddServicesCandidates(): Block[] {
  const id = nextMockId('services');
  const baseProps = {
    heading: '企業專屬咖啡解決方案',
    subheading: '為設計團隊、飯店與品牌空間量身打造的定期補給與吧檯顧問服務。',
    items: [
      {
        title: '雙週新鮮熟豆配送',
        description: '依團隊人數彈性調整磅數，每批附產區風味卡與沖煮建議。',
        icon: 'coffee',
      },
      {
        title: '吧檯動線與器具規劃',
        description: '協助評估義式機、磨豆機與濾杯配置，打造高效率咖啡角。',
        icon: 'compass',
      },
      {
        title: '季度內部手沖交流課',
        description: '由認證杯測師到府帶領感官品飲，提升團隊生活質感與凝聚力。',
        icon: 'users',
      },
    ],
  };

  return (['card-grid-3', 'bento-grid', 'accordion-list'] as const).map((variant) => ({
    id,
    type: 'services',
    variant,
    props: baseProps,
  }));
}

/**
 * 產生新增「常見問題」區塊的 2 種候選變體。
 */
export function createAddFaqCandidates(): Block[] {
  const id = nextMockId('faq');
  const baseProps = {
    heading: '合作與訂購常見問題',
    items: [
      {
        question: '最少需要幾人以上才適合企業方案？',
        answer: '只要 8 人以上團隊即可申請雙週 2 公斤起的彈性方案，不綁長約。',
      },
      {
        question: '是否提供免費試飲樣豆？',
        answer: '可以！填寫聯絡表單後，我們將寄出 3 款人氣配方試飲包供團隊評選。',
      },
      {
        question: '能否開立統一編號發票與月結？',
        answer: '所有商業合作方案皆可開立三聯式發票，簽約夥伴享有月結 30 天服務。',
      },
    ],
  };

  return (['two-column-split', 'single-column'] as const).map((variant) => ({
    id,
    type: 'faq',
    variant,
    props: baseProps,
  }));
}

/**
 * 針對現有區塊產生所有不同變體的候選替換方案，讓使用者在畫布上 Hover 即時比對。
 */
export function createReplaceBlockCandidates(block: Block): Block[] {
  const variants = VARIANT_OPTIONS[block.type];
  const orderedVariants = [...variants.filter((v) => v !== block.variant), block.variant];

  return orderedVariants.map(
    (variant) =>
      ({
        ...block,
        variant,
      }) as Block,
  );
}

/**
 * 依序取得下一組主題預設作為預覽暫存態。
 */
export function createNextThemePreset(currentTheme: Theme): {
  label: string;
  theme: Theme;
} {
  const currentIndex = SAMPLE_THEME_PRESETS.findIndex(
    (preset) => preset.theme.palette.primary === currentTheme.palette.primary,
  );
  const nextIndex = (currentIndex + 1) % SAMPLE_THEME_PRESETS.length;
  return SAMPLE_THEME_PRESETS[nextIndex];
}
