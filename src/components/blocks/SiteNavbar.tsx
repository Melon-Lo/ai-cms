'use client';

import { useState } from 'react';

import { Menu, X } from 'lucide-react';

import type { NavLink } from '@/lib/schemas/site';
import { getSafeHref } from '@/lib/utils/theme-vars';

export interface SiteNavbarProps {
  brandText: string;
  logoUrl?: string;
  links: NavLink[];
  ctaText: string;
  ctaHref: string;
  showCta: boolean;
  sticky?: boolean;
  isEditing?: boolean;
}

export function SiteNavbar({
  brandText,
  logoUrl,
  links,
  ctaText,
  ctaHref,
  showCta,
  sticky = true,
  isEditing = false,
}: SiteNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const safeCtaHref = getSafeHref(ctaHref);
  const hasCollapsibleContent = links.length > 0 || showCta;

  return (
    <header
      className={`${sticky && !isEditing ? 'sticky top-0 z-30' : 'relative'} border-b backdrop-blur-md`}
      style={{
        backgroundColor: 'color-mix(in srgb, var(--cms-bg) 92%, transparent)',
        borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
        color: 'var(--cms-text)',
      }}
    >
      <nav className="flex items-center justify-between gap-4 px-5 py-3.5 @2xl:px-10 @2xl:py-4">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2.5">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={brandText}
              className="h-7 w-7 shrink-0 rounded-md object-cover"
            />
          ) : null}
          <span
            className="truncate text-base font-bold tracking-wide"
            style={{ fontFamily: 'var(--cms-font-heading)' }}
          >
            {brandText}
          </span>
        </div>

        {/* Desktop Links & CTA */}
        <div className="hidden items-center gap-6 @3xl:flex">
          {links.length > 0 && (
            <ul className="flex items-center gap-5">
              {links.map((link, idx) => (
                <li key={`${link.label}-${idx}`}>
                  <a
                    href={isEditing ? undefined : getSafeHref(link.href)}
                    onClick={isEditing ? (e) => e.preventDefault() : undefined}
                    className="whitespace-nowrap text-sm font-medium transition-opacity hover:opacity-70"
                    style={{ color: 'var(--cms-text)' }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {showCta && ctaText && (
            <a
              href={isEditing ? undefined : safeCtaHref}
              onClick={isEditing ? (e) => e.preventDefault() : undefined}
              className="shrink-0 px-4 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--cms-primary)',
                borderRadius: 'var(--cms-radius-btn)',
              }}
            >
              {ctaText}
            </a>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        {hasCollapsibleContent && (
          <button
            type="button"
            onClick={(e) => {
              if (isEditing) {
                e.stopPropagation();
              }
              setMobileOpen((prev) => !prev);
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? '關閉導覽選單' : '開啟導覽選單'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border @3xl:hidden"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 16%, transparent)',
              color: 'var(--cms-text)',
            }}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        )}
      </nav>

      {/* Mobile Dropdown */}
      {mobileOpen && hasCollapsibleContent && (
        <div
          className="space-y-2 border-t px-5 py-4 @3xl:hidden"
          style={{
            borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
            backgroundColor: 'var(--cms-bg)',
          }}
        >
          {links.map((link, idx) => (
            <a
              key={`${link.label}-m-${idx}`}
              href={isEditing ? undefined : getSafeHref(link.href)}
              onClick={(e) => {
                if (isEditing) e.preventDefault();
                setMobileOpen(false);
              }}
              className="block rounded-lg px-2 py-2 text-sm font-medium transition-opacity hover:opacity-75"
              style={{ color: 'var(--cms-text)' }}
            >
              {link.label}
            </a>
          ))}
          {showCta && ctaText && (
            <a
              href={isEditing ? undefined : safeCtaHref}
              onClick={(e) => {
                if (isEditing) e.preventDefault();
                setMobileOpen(false);
              }}
              className="mt-2 block w-full px-4 py-2.5 text-center text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--cms-primary)',
                borderRadius: 'var(--cms-radius-btn)',
              }}
            >
              {ctaText}
            </a>
          )}
        </div>
      )}
    </header>
  );
}
