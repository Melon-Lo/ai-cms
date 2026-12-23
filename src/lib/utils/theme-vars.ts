import type { CSSProperties } from 'react';

import type {
  CustomTypography,
  FontFamilyKey,
  RadiusPreset,
  Theme,
  TypographyPreset,
} from '@/lib/schemas/theme';

export const FONT_FAMILY_STACK_MAP: Record<FontFamilyKey, string> = {
  'inter-sans-tc':
    'var(--font-sans-display), var(--font-noto-sans-tc), "PingFang TC", "Microsoft JhengHei", sans-serif',
  'playfair-serif-tc':
    'var(--font-serif-display), var(--font-noto-serif-tc), "Songti TC", Georgia, serif',
  'space-sans-tc':
    'var(--font-editorial-display), var(--font-noto-sans-tc), "PingFang TC", sans-serif',
  'noto-sans-tc': 'var(--font-noto-sans-tc), "PingFang TC", "Microsoft JhengHei", sans-serif',
  'noto-serif-tc': 'var(--font-noto-serif-tc), "Songti TC", Georgia, serif',
};

const RADIUS_MAP: Record<
  RadiusPreset,
  {
    base: string;
    card: string;
    button: string;
    badge: string;
  }
> = {
  none: {
    base: '0px',
    card: '0px',
    button: '0px',
    badge: '0px',
  },
  sm: {
    base: '4px',
    card: '6px',
    button: '4px',
    badge: '4px',
  },
  md: {
    base: '12px',
    card: '20px',
    button: '10px',
    badge: '9999px',
  },
  full: {
    base: '24px',
    card: '28px',
    button: '9999px',
    badge: '9999px',
  },
};

const TYPOGRAPHY_MAP: Record<
  TypographyPreset,
  {
    heading: string;
    body: string;
    headingWeight: string;
    tracking: string;
  }
> = {
  'modern-sans': {
    heading:
      'var(--font-sans-display), var(--font-noto-sans-tc), "PingFang TC", "Microsoft JhengHei", sans-serif',
    body: 'var(--font-sans-display), var(--font-noto-sans-tc), "PingFang TC", "Microsoft JhengHei", sans-serif',
    headingWeight: '700',
    tracking: '-0.02em',
  },
  'elegant-serif': {
    heading: 'var(--font-serif-display), var(--font-noto-serif-tc), "Songti TC", Georgia, serif',
    body: 'var(--font-sans-display), var(--font-noto-sans-tc), "PingFang TC", sans-serif',
    headingWeight: '600',
    tracking: '0.01em',
  },
  'bold-editorial': {
    heading: 'var(--font-editorial-display), var(--font-noto-sans-tc), "PingFang TC", sans-serif',
    body: 'var(--font-sans-display), var(--font-noto-sans-tc), "PingFang TC", sans-serif',
    headingWeight: '800',
    tracking: '-0.03em',
  },
};

export function resolveTypographyVars(theme: Pick<Theme, 'typography' | 'customTypography'>): {
  heading: string;
  body: string;
  headingWeight: string;
  tracking: string;
  bodyWeight: string;
  bodyTracking: string;
} {
  const custom: CustomTypography | undefined = theme.customTypography;
  if (custom) {
    return {
      heading: FONT_FAMILY_STACK_MAP[custom.headingFont],
      body: FONT_FAMILY_STACK_MAP[custom.bodyFont],
      headingWeight: custom.headingWeight,
      tracking: custom.headingTracking,
      bodyWeight: custom.bodyWeight ?? '400',
      bodyTracking: custom.bodyTracking ?? '0em',
    };
  }
  return {
    ...TYPOGRAPHY_MAP[theme.typography],
    bodyWeight: '400',
    bodyTracking: '0em',
  };
}

/**
 * 將 Theme 設定轉換為可注入預覽容器或公開頁面根節點的 CSS Variables。
 */
export function themeToCssVars(theme: Theme): CSSProperties {
  const radius = RADIUS_MAP[theme.radius];
  const typography = resolveTypographyVars(theme);

  return {
    '--cms-primary': theme.palette.primary,
    '--cms-accent': theme.palette.accent,
    '--cms-bg': theme.palette.background,
    '--cms-surface': theme.palette.surface,
    '--cms-text': theme.palette.text,
    '--cms-muted': theme.palette.mutedText,
    '--cms-radius': radius.base,
    '--cms-radius-card': radius.card,
    '--cms-radius-btn': radius.button,
    '--cms-radius-badge': radius.badge,
    '--cms-font-heading': typography.heading,
    '--cms-font-body': typography.body,
    '--cms-heading-weight': typography.headingWeight,
    '--cms-heading-tracking': typography.tracking,
    '--cms-body-weight': typography.bodyWeight,
    '--cms-body-tracking': typography.bodyTracking,
    backgroundColor: 'var(--cms-bg)',
    color: 'var(--cms-text)',
    fontFamily: 'var(--cms-font-body)',
    fontWeight: 'var(--cms-body-weight)',
    letterSpacing: 'var(--cms-body-tracking)',
  } as CSSProperties;
}

/**
 * 驗證連結 protocol，僅允許 http:, https:, mailto:, tel: 與頁面錨點 #...
 */
export function getSafeHref(href?: string): string {
  if (!href) return '#';
  const trimmed = href.trim();
  if (trimmed.startsWith('#')) return trimmed;

  try {
    const parsed = new URL(trimmed);
    const allowed = ['http:', 'https:', 'mailto:', 'tel:'];
    return allowed.includes(parsed.protocol) ? trimmed : '#';
  } catch {
    return '#';
  }
}

/**
 * 依 HEX 背景色亮度回傳高對比的文字顏色（深色或白色）。
 */
export function getContrastTextColor(hex?: string): '#18181B' | '#FFFFFF' {
  if (!hex) return '#FFFFFF';
  const clean = hex.trim().replace(/^#/, '');
  let r: number;
  let g: number;
  let b: number;
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (clean.length === 6) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  } else {
    return '#FFFFFF';
  }
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return '#FFFFFF';
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#18181B' : '#FFFFFF';
}
