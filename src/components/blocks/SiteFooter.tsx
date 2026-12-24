'use client';

import type { CSSProperties } from 'react';

import type { NavLink } from '@/lib/schemas/site';
import { getContrastTextColor, getSafeHref } from '@/lib/utils/theme-vars';

export interface SiteFooterProps {
  variant?: 'minimal-centered' | 'split-links';
  brandText: string;
  tagline?: string;
  copyrightText: string;
  links: NavLink[];
  showBrand?: boolean;
  showLinks?: boolean;
  align?: 'left' | 'center' | 'right';
  bgColor?: string;
  paddingX?: number;
  paddingY?: number;
  isEditing?: boolean;
}

export function SiteFooter({
  variant = 'minimal-centered',
  brandText,
  tagline,
  copyrightText,
  links,
  showBrand = true,
  showLinks = true,
  align = 'center',
  bgColor,
  paddingX,
  paddingY,
  isEditing = false,
}: SiteFooterProps) {
  const textColor = bgColor ? getContrastTextColor(bgColor) : 'var(--cms-text)';
  const mutedColor = bgColor
    ? `color-mix(in srgb, ${textColor} 70%, transparent)`
    : 'var(--cms-muted)';
  const borderColor = bgColor
    ? `color-mix(in srgb, ${textColor} 14%, transparent)`
    : 'color-mix(in srgb, var(--cms-text) 10%, transparent)';

  const style: CSSProperties = {
    backgroundColor: bgColor ?? 'var(--cms-bg)',
    color: textColor,
    borderColor,
    ...(paddingX !== undefined
      ? { paddingLeft: `${paddingX}px`, paddingRight: `${paddingX}px` }
      : {}),
    ...(paddingY !== undefined
      ? { paddingTop: `${paddingY}px`, paddingBottom: `${paddingY}px` }
      : {}),
  };

  if (variant === 'split-links') {
    return (
      <footer className="w-full border-t px-5 py-10 @2xl:px-10 @2xl:py-12" style={style}>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 @2xl:flex-row @2xl:items-start @2xl:justify-between">
          <div className="space-y-1.5">
            {showBrand && brandText ? (
              <p
                className="text-base font-bold tracking-wide"
                style={{ fontFamily: 'var(--cms-font-heading)' }}
              >
                {brandText}
              </p>
            ) : null}
            {tagline ? (
              <p className="max-w-sm text-sm leading-relaxed" style={{ color: mutedColor }}>
                {tagline}
              </p>
            ) : null}
          </div>

          {showLinks && links.length > 0 ? (
            <nav aria-label="頁尾導覽">
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {links.map((link, idx) => (
                  <li key={`${link.label}-${idx}`}>
                    <a
                      href={isEditing ? undefined : getSafeHref(link.href)}
                      onClick={isEditing ? (e) => e.preventDefault() : undefined}
                      className="text-sm font-medium transition-opacity hover:opacity-70"
                      style={{ color: textColor }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        <div
          className="mx-auto mt-8 w-full max-w-6xl border-t pt-5 text-xs"
          style={{ borderColor, color: mutedColor }}
        >
          {copyrightText}
        </div>
      </footer>
    );
  }

  // minimal-centered
  const alignClass =
    align === 'left'
      ? 'items-start text-left'
      : align === 'right'
        ? 'items-end text-right'
        : 'items-center text-center';
  const justifyClass =
    align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center';

  return (
    <footer className="w-full border-t px-5 py-8 @2xl:px-10 @2xl:py-10" style={style}>
      <div className={`mx-auto flex w-full max-w-6xl flex-col gap-3 ${alignClass}`}>
        {showBrand && brandText ? (
          <p
            className="text-base font-bold tracking-wide"
            style={{ fontFamily: 'var(--cms-font-heading)' }}
          >
            {brandText}
          </p>
        ) : null}

        {tagline ? (
          <p className="max-w-md text-sm leading-relaxed" style={{ color: mutedColor }}>
            {tagline}
          </p>
        ) : null}

        {showLinks && links.length > 0 ? (
          <nav aria-label="頁尾導覽">
            <ul className={`flex flex-wrap gap-x-5 gap-y-2 ${justifyClass}`}>
              {links.map((link, idx) => (
                <li key={`${link.label}-${idx}`}>
                  <a
                    href={isEditing ? undefined : getSafeHref(link.href)}
                    onClick={isEditing ? (e) => e.preventDefault() : undefined}
                    className="text-sm font-medium transition-opacity hover:opacity-70"
                    style={{ color: textColor }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <p className="text-xs" style={{ color: mutedColor }}>
          {copyrightText}
        </p>
      </div>
    </footer>
  );
}
