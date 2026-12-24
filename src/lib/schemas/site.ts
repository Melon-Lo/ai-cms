import { z } from 'zod';

import { BlockSchema } from './blocks';
import { ThemeSchema } from './theme';

export const MAX_BLOCKS_PER_PAGE = 15;

export const NavLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

export const NavbarSchema = z.object({
  brandText: z.string().optional(),
  logoUrl: z.string().optional(),
  links: z.array(NavLinkSchema).max(6).default([]),
  ctaText: z.string().optional(),
  ctaHref: z.string().optional(),
  showCta: z.boolean().default(true),
  sticky: z.boolean().default(true),
});

export const FooterSchema = z.object({
  variant: z.enum(['minimal-centered', 'split-links']).default('minimal-centered'),
  brandText: z.string().optional(),
  tagline: z.string().optional(),
  copyrightText: z.string().optional(),
  links: z.array(NavLinkSchema).max(8).default([]),
  showBrand: z.boolean().default(true),
  showLinks: z.boolean().default(true),
  align: z.enum(['left', 'center', 'right']).default('center'),
  bgColor: z.string().optional(),
  paddingX: z.number().min(0).max(200).optional(),
  paddingY: z.number().min(0).max(200).optional(),
});

export const PageSchema = z.object({
  slug: z.string(),
  title: z.string(),
  blocks: z
    .array(BlockSchema)
    .max(MAX_BLOCKS_PER_PAGE, `單頁最多僅支援 ${MAX_BLOCKS_PER_PAGE} 個區塊`),
});

export const SiteSchema = z.object({
  theme: ThemeSchema,
  navbar: NavbarSchema.optional(),
  footer: FooterSchema.optional(),
  footerText: z.string().optional(),
  pages: z.array(PageSchema).min(1),
});

export type NavLink = z.infer<typeof NavLinkSchema>;
export type Navbar = z.infer<typeof NavbarSchema>;
export type Footer = z.infer<typeof FooterSchema>;
export type Page = z.infer<typeof PageSchema>;
export type Site = z.infer<typeof SiteSchema>;

/**
 * 將選填的 navbar 欄位補齊為可直接渲染的預設設定，確保舊版網站資料向下相容。
 */
export function resolveNavbar(site: Site): Required<
  Pick<Navbar, 'links' | 'showCta' | 'sticky'>
> & {
  brandText: string;
  logoUrl: string;
  ctaText: string;
  ctaHref: string;
} {
  const firstContact = site.pages[0]?.blocks.find((b) => b.type === 'contact');
  const raw = site.navbar;

  return {
    brandText: raw?.brandText?.trim() || site.theme.brandName,
    logoUrl: raw?.logoUrl?.trim() || '',
    links: raw?.links ?? [],
    ctaText: raw?.ctaText?.trim() || '聯絡我們',
    ctaHref: raw?.ctaHref?.trim() || (firstContact ? `#${firstContact.id}` : '#contact'),
    showCta: raw?.showCta ?? true,
    sticky: raw?.sticky ?? true,
  };
}

/**
 * 將選填的 footer 欄位補齊為可直接渲染的預設設定，確保舊版 footerText 向下相容。
 */
export function resolveFooter(site: Site): {
  variant: 'minimal-centered' | 'split-links';
  brandText: string;
  tagline: string;
  copyrightText: string;
  links: NavLink[];
  showBrand: boolean;
  showLinks: boolean;
  align: 'left' | 'center' | 'right';
  bgColor?: string;
  paddingX?: number;
  paddingY?: number;
} {
  const raw = site.footer;
  return {
    variant: raw?.variant ?? 'minimal-centered',
    brandText: raw?.brandText?.trim() || site.theme.brandName,
    tagline: raw?.tagline?.trim() || '',
    copyrightText:
      raw?.copyrightText?.trim() || site.footerText?.trim() || `© 2026 ${site.theme.brandName}`,
    links: raw?.links ?? [],
    showBrand: raw?.showBrand ?? true,
    showLinks: raw?.showLinks ?? true,
    align: raw?.align ?? 'center',
    bgColor: raw?.bgColor,
    paddingX: raw?.paddingX,
    paddingY: raw?.paddingY,
  };
}
