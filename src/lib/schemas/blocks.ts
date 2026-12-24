import { z } from 'zod';

import { FontFamilyKeySchema } from './theme';

/**
 * 連結 protocol 白名單驗證：僅允許 http:, https:, mailto:, tel: 與頁面錨點 #...
 */
export const SafeHrefSchema = z.string().refine(
  (value) => {
    const trimmed = value.trim();
    if (!trimmed || trimmed.startsWith('#')) return true;
    try {
      const parsed = new URL(trimmed);
      return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol);
    } catch {
      return false;
    }
  },
  { message: '連結格式不安全，僅允許 http:、https:、mailto:、tel: 或頁面錨點 #...' },
);

/**
 * 圖片網址白名單驗證：允許 http:/https: 外部圖片或站內上傳路徑 /api/uploads/...
 */
export const SafeImageUrlSchema = z.string().refine(
  (value) => {
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (/^\/api\/uploads\/[a-zA-Z0-9_-]+$/.test(trimmed)) return true;
    try {
      const parsed = new URL(trimmed);
      return ['http:', 'https:'].includes(parsed.protocol);
    } catch {
      return false;
    }
  },
  { message: '圖片網址格式不安全，僅允許 http:、https: 或站內上傳圖片' },
);

/**
 * 顏色格式驗證：僅允許 #RGB 或 #RRGGBB 的 HEX 色碼
 */
export const SafeHexColorSchema = z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, {
  message: '顏色格式須為有效的 HEX 色碼（例：#C07A3E）',
});

const AlignSchema = z.enum(['left', 'center', 'right']);
const JustifyContentSchema = z.enum(['start', 'center', 'end', 'between', 'around', 'evenly']);
export type JustifyContentValue = z.infer<typeof JustifyContentSchema>;
const ColumnsSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
const MobileColumnsSchema = z.union([z.literal(1), z.literal(2)]);
const CardRadiusSchema = z.number().min(0).max(48);
const ButtonRadiusSchema = z.number().min(0).max(9999);
const ItemGapSchema = z.number().min(0).max(128);
const LineHeightSchema = z.number().min(1).max(2.4);
const PaddingSchema = z.number().min(0).max(200);
const LetterSpacingSchema = z.number().min(-0.05).max(0.3);
const MobileOrderSchema = z.enum(['text-first', 'media-first']);
const ImageAspectRatioSchema = z.enum(['16/9', '4/3', '3/2', '1/1', '9/16', '3/4', '2/3', 'auto']);
const VerticalAlignSchema = z.enum(['top', 'center', 'bottom']);

export const TextStyleOverrideSchema = z.object({
  fontFamily: FontFamilyKeySchema.optional(),
  fontSize: z.number().min(10).max(96).optional(),
  lineHeight: LineHeightSchema.optional(),
  letterSpacing: LetterSpacingSchema.optional(),
});
export type TextStyleOverride = z.infer<typeof TextStyleOverrideSchema>;

export const BlockTextStylesSchema = z.object({
  badge: TextStyleOverrideSchema.optional(),
  heading: TextStyleOverrideSchema.optional(),
  subheading: TextStyleOverrideSchema.optional(),
  body: TextStyleOverrideSchema.optional(),
  cta: TextStyleOverrideSchema.optional(),
});
export type BlockTextStyles = z.infer<typeof BlockTextStylesSchema>;

export const AnimationTypeSchema = z.enum([
  'fade-up',
  'fade-down',
  'fade-left',
  'fade-right',
  'fade-in',
  'zoom-in',
]);
export type AnimationType = z.infer<typeof AnimationTypeSchema>;

export const HeroBlockSchema = z.object({
  id: z.string(),
  type: z.literal('hero'),
  variant: z.enum(['full-bg', 'split-right', 'centered-minimal']),
  props: z.object({
    badge: z.string().optional(),
    showBadge: z.boolean().optional(),
    title: z.string(),
    showTitle: z.boolean().optional(),
    subtitle: z.string(),
    showSubtitle: z.boolean().optional(),
    ctaText: z.string(),
    ctaHref: SafeHrefSchema.default('#contact'),
    showCta: z.boolean().optional(),
    showCtaArrow: z.boolean().optional(),
    showImage: z.boolean().optional(),
    imagePosition: z.enum(['left', 'right']).optional(),
    imageAspectRatio: ImageAspectRatioSchema.optional(),
    imageScale: z.number().min(40).max(100).optional(),
    verticalAlign: VerticalAlignSchema.optional(),
    mobileOrder: MobileOrderSchema.optional(),
    ctaBgColor: SafeHexColorSchema.optional(),
    buttonRadius: ButtonRadiusSchema.optional(),
    badgeRadius: ButtonRadiusSchema.optional(),
    bgColor: SafeHexColorSchema.optional(),
    bgImageUrl: SafeImageUrlSchema.optional(),
    cardRadius: CardRadiusSchema.optional(),
    contentPosition: AlignSchema.optional(),
    textAlign: AlignSchema.optional(),
    showOverlay: z.boolean().optional(),
    overlayColor: SafeHexColorSchema.optional(),
    overlayOpacity: z.number().min(0).max(100).optional(),
    paddingX: PaddingSchema.optional(),
    paddingY: PaddingSchema.optional(),
    lineHeight: LineHeightSchema.optional(),
    letterSpacing: LetterSpacingSchema.optional(),
    textStyles: BlockTextStylesSchema.optional(),
    enableAnimation: z.boolean().optional(),
    animationType: AnimationTypeSchema.optional(),
    imageUrl: SafeImageUrlSchema.optional(),
    imageQuery: z.string().optional(),
  }),
});

export const AboutBlockSchema = z.object({
  id: z.string(),
  type: z.literal('about'),
  variant: z.enum(['story-timeline', 'image-text-alternating', 'statement-large']),
  props: z.object({
    heading: z.string(),
    showHeading: z.boolean().optional(),
    description: z.string(),
    showDescription: z.boolean().optional(),
    showItems: z.boolean().optional(),
    headerAlign: AlignSchema.optional(),
    verticalAlign: VerticalAlignSchema.optional(),
    imageAspectRatio: ImageAspectRatioSchema.optional(),
    imageScale: z.number().min(40).max(100).optional(),
    mobileOrder: MobileOrderSchema.optional(),
    bgColor: SafeHexColorSchema.optional(),
    bgImageUrl: SafeImageUrlSchema.optional(),
    showOverlay: z.boolean().optional(),
    overlayColor: SafeHexColorSchema.optional(),
    overlayOpacity: z.number().min(0).max(100).optional(),
    accentColor: SafeHexColorSchema.optional(),
    cardRadius: CardRadiusSchema.optional(),
    itemGap: ItemGapSchema.optional(),
    paddingX: PaddingSchema.optional(),
    paddingY: PaddingSchema.optional(),
    lineHeight: LineHeightSchema.optional(),
    letterSpacing: LetterSpacingSchema.optional(),
    textStyles: BlockTextStylesSchema.optional(),
    enableAnimation: z.boolean().optional(),
    animationType: AnimationTypeSchema.optional(),
    items: z
      .array(
        z.object({
          label: z.string().optional(),
          title: z.string(),
          content: z.string(),
          imageUrl: SafeImageUrlSchema.optional(),
        }),
      )
      .default([]),
  }),
});

export const ServicesBlockSchema = z.object({
  id: z.string(),
  type: z.literal('services'),
  variant: z.enum(['card-grid-3', 'bento-grid', 'accordion-list']),
  props: z.object({
    heading: z.string(),
    showHeading: z.boolean().optional(),
    subheading: z.string().optional(),
    showSubheading: z.boolean().optional(),
    showIcons: z.boolean().optional(),
    showIndex: z.boolean().optional(),
    highlightFirst: z.boolean().optional(),
    headerAlign: AlignSchema.optional(),
    columns: ColumnsSchema.optional(),
    mobileColumns: MobileColumnsSchema.optional(),
    bgColor: SafeHexColorSchema.optional(),
    bgImageUrl: SafeImageUrlSchema.optional(),
    showOverlay: z.boolean().optional(),
    overlayColor: SafeHexColorSchema.optional(),
    overlayOpacity: z.number().min(0).max(100).optional(),
    accentColor: SafeHexColorSchema.optional(),
    cardRadius: CardRadiusSchema.optional(),
    itemGap: ItemGapSchema.optional(),
    paddingX: PaddingSchema.optional(),
    paddingY: PaddingSchema.optional(),
    lineHeight: LineHeightSchema.optional(),
    letterSpacing: LetterSpacingSchema.optional(),
    textStyles: BlockTextStylesSchema.optional(),
    enableAnimation: z.boolean().optional(),
    animationType: AnimationTypeSchema.optional(),
    items: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        icon: z.string().optional(),
        imageUrl: SafeImageUrlSchema.optional(),
      }),
    ),
  }),
});

export const StatsBlockSchema = z.object({
  id: z.string(),
  type: z.literal('stats'),
  variant: z.enum(['horizontal-bar', 'with-description']),
  props: z.object({
    heading: z.string().optional(),
    showHeading: z.boolean().optional(),
    showDescription: z.boolean().optional(),
    headerAlign: AlignSchema.optional(),
    justifyContent: JustifyContentSchema.optional(),
    columns: ColumnsSchema.optional(),
    mobileColumns: MobileColumnsSchema.optional(),
    bgColor: SafeHexColorSchema.optional(),
    bgImageUrl: SafeImageUrlSchema.optional(),
    showOverlay: z.boolean().optional(),
    overlayColor: SafeHexColorSchema.optional(),
    overlayOpacity: z.number().min(0).max(100).optional(),
    accentColor: SafeHexColorSchema.optional(),
    cardRadius: CardRadiusSchema.optional(),
    itemGap: ItemGapSchema.optional(),
    itemGapX: ItemGapSchema.optional(),
    itemGapY: ItemGapSchema.optional(),
    paddingX: PaddingSchema.optional(),
    paddingY: PaddingSchema.optional(),
    lineHeight: LineHeightSchema.optional(),
    letterSpacing: LetterSpacingSchema.optional(),
    textStyles: BlockTextStylesSchema.optional(),
    enableAnimation: z.boolean().optional(),
    animationType: AnimationTypeSchema.optional(),
    items: z.array(
      z.object({
        value: z.string(),
        label: z.string(),
        description: z.string().optional(),
      }),
    ),
  }),
});

export const PortfolioBlockSchema = z.object({
  id: z.string(),
  type: z.literal('portfolio'),
  variant: z.enum(['masonry-gallery', 'featured-slider']),
  props: z.object({
    heading: z.string(),
    showHeading: z.boolean().optional(),
    subheading: z.string().optional(),
    showSubheading: z.boolean().optional(),
    showCategory: z.boolean().optional(),
    showSummary: z.boolean().optional(),
    headerAlign: AlignSchema.optional(),
    columns: z.union([z.literal(2), z.literal(3)]).optional(),
    mobileColumns: MobileColumnsSchema.optional(),
    imageAspectRatio: ImageAspectRatioSchema.optional(),
    bgColor: SafeHexColorSchema.optional(),
    bgImageUrl: SafeImageUrlSchema.optional(),
    showOverlay: z.boolean().optional(),
    overlayColor: SafeHexColorSchema.optional(),
    overlayOpacity: z.number().min(0).max(100).optional(),
    accentColor: SafeHexColorSchema.optional(),
    cardRadius: CardRadiusSchema.optional(),
    buttonRadius: ButtonRadiusSchema.optional(),
    itemGap: ItemGapSchema.optional(),
    paddingX: PaddingSchema.optional(),
    paddingY: PaddingSchema.optional(),
    lineHeight: LineHeightSchema.optional(),
    letterSpacing: LetterSpacingSchema.optional(),
    textStyles: BlockTextStylesSchema.optional(),
    enableAnimation: z.boolean().optional(),
    animationType: AnimationTypeSchema.optional(),
    items: z.array(
      z.object({
        title: z.string(),
        category: z.string().optional(),
        summary: z.string().optional(),
        imageUrl: SafeImageUrlSchema.optional(),
        imageQuery: z.string().optional(),
      }),
    ),
  }),
});

export const TestimonialsBlockSchema = z.object({
  id: z.string(),
  type: z.literal('testimonials'),
  variant: z.enum(['quote-cards', 'logo-marquee']),
  props: z.object({
    heading: z.string(),
    showHeading: z.boolean().optional(),
    showIcons: z.boolean().optional(),
    showRole: z.boolean().optional(),
    headerAlign: AlignSchema.optional(),
    columns: z.union([z.literal(2), z.literal(3)]).optional(),
    mobileColumns: MobileColumnsSchema.optional(),
    bgColor: SafeHexColorSchema.optional(),
    bgImageUrl: SafeImageUrlSchema.optional(),
    showOverlay: z.boolean().optional(),
    overlayColor: SafeHexColorSchema.optional(),
    overlayOpacity: z.number().min(0).max(100).optional(),
    accentColor: SafeHexColorSchema.optional(),
    cardRadius: CardRadiusSchema.optional(),
    itemGap: ItemGapSchema.optional(),
    paddingX: PaddingSchema.optional(),
    paddingY: PaddingSchema.optional(),
    lineHeight: LineHeightSchema.optional(),
    letterSpacing: LetterSpacingSchema.optional(),
    textStyles: BlockTextStylesSchema.optional(),
    enableAnimation: z.boolean().optional(),
    animationType: AnimationTypeSchema.optional(),
    items: z.array(
      z.object({
        quote: z.string().optional(),
        author: z.string(),
        role: z.string().optional(),
        logoUrl: SafeImageUrlSchema.optional(),
        icon: z.string().optional(),
      }),
    ),
  }),
});

export const FaqBlockSchema = z.object({
  id: z.string(),
  type: z.literal('faq'),
  variant: z.enum(['single-column', 'two-column-split']),
  props: z.object({
    heading: z.string(),
    showHeading: z.boolean().optional(),
    description: z.string().optional(),
    showDescription: z.boolean().optional(),
    headerAlign: AlignSchema.optional(),
    verticalAlign: VerticalAlignSchema.optional(),
    bgColor: SafeHexColorSchema.optional(),
    bgImageUrl: SafeImageUrlSchema.optional(),
    showOverlay: z.boolean().optional(),
    overlayColor: SafeHexColorSchema.optional(),
    overlayOpacity: z.number().min(0).max(100).optional(),
    accentColor: SafeHexColorSchema.optional(),
    cardRadius: CardRadiusSchema.optional(),
    itemGap: ItemGapSchema.optional(),
    paddingX: PaddingSchema.optional(),
    paddingY: PaddingSchema.optional(),
    lineHeight: LineHeightSchema.optional(),
    letterSpacing: LetterSpacingSchema.optional(),
    textStyles: BlockTextStylesSchema.optional(),
    enableAnimation: z.boolean().optional(),
    animationType: AnimationTypeSchema.optional(),
    items: z.array(
      z.object({
        question: z.string(),
        answer: z.string(),
      }),
    ),
  }),
});

export const ContactBlockSchema = z.object({
  id: z.string(),
  type: z.literal('contact'),
  variant: z.enum(['form-with-info', 'centered-cta']),
  props: z.object({
    heading: z.string(),
    showHeading: z.boolean().optional(),
    description: z.string(),
    showDescription: z.boolean().optional(),
    showContactInfo: z.boolean().optional(),
    showCta: z.boolean().optional(),
    showCtaArrow: z.boolean().optional(),
    headerAlign: AlignSchema.optional(),
    verticalAlign: VerticalAlignSchema.optional(),
    ctaBgColor: SafeHexColorSchema.optional(),
    buttonRadius: ButtonRadiusSchema.optional(),
    bgColor: SafeHexColorSchema.optional(),
    bgImageUrl: SafeImageUrlSchema.optional(),
    showOverlay: z.boolean().optional(),
    overlayColor: SafeHexColorSchema.optional(),
    overlayOpacity: z.number().min(0).max(100).optional(),
    accentColor: SafeHexColorSchema.optional(),
    cardRadius: CardRadiusSchema.optional(),
    paddingX: PaddingSchema.optional(),
    paddingY: PaddingSchema.optional(),
    lineHeight: LineHeightSchema.optional(),
    letterSpacing: LetterSpacingSchema.optional(),
    textStyles: BlockTextStylesSchema.optional(),
    enableAnimation: z.boolean().optional(),
    animationType: AnimationTypeSchema.optional(),
    email: z.string().optional(),
    emailIcon: z.string().optional(),
    phone: z.string().optional(),
    phoneIcon: z.string().optional(),
    address: z.string().optional(),
    addressIcon: z.string().optional(),
    ctaText: z.string().default('送出詢問'),
    ctaHref: SafeHrefSchema.optional(),
    nameLabel: z.string().optional(),
    emailLabel: z.string().optional(),
    messageLabel: z.string().optional(),
  }),
});

export const BlockSchema = z.discriminatedUnion('type', [
  HeroBlockSchema,
  AboutBlockSchema,
  ServicesBlockSchema,
  StatsBlockSchema,
  PortfolioBlockSchema,
  TestimonialsBlockSchema,
  FaqBlockSchema,
  ContactBlockSchema,
]);

export type HeroBlock = z.infer<typeof HeroBlockSchema>;
export type AboutBlock = z.infer<typeof AboutBlockSchema>;
export type ServicesBlock = z.infer<typeof ServicesBlockSchema>;
export type StatsBlock = z.infer<typeof StatsBlockSchema>;
export type PortfolioBlock = z.infer<typeof PortfolioBlockSchema>;
export type TestimonialsBlock = z.infer<typeof TestimonialsBlockSchema>;
export type FaqBlock = z.infer<typeof FaqBlockSchema>;
export type ContactBlock = z.infer<typeof ContactBlockSchema>;
export type Block = z.infer<typeof BlockSchema>;
export type BlockType = Block['type'];
