'use client';

import { useMemo, useSyncExternalStore } from 'react';

import { BlockRenderer, SiteFooter, SiteNavbar } from '@/components/blocks';
import { type Site, SiteSchema } from '@/lib/schemas';
import { resolveFooter, resolveNavbar } from '@/lib/schemas/site';
import { themeToCssVars } from '@/lib/utils/theme-vars';

export function getPreviewStorageKey(siteId: string): string {
  return `ai_cms_preview_draft:${siteId}`;
}

export interface PreviewPageClientProps {
  siteId: string;
  initialSite: Site;
}

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

export function PreviewPageClient({ siteId, initialSite }: PreviewPageClientProps) {
  const storageKey = getPreviewStorageKey(siteId);

  const rawDraft = useSyncExternalStore(
    subscribeStorage,
    () => {
      try {
        return window.localStorage.getItem(storageKey);
      } catch {
        return null;
      }
    },
    () => null,
  );

  const site = useMemo(() => {
    if (!rawDraft) return initialSite;
    try {
      const parsed = SiteSchema.safeParse(JSON.parse(rawDraft));
      return parsed.success ? parsed.data : initialSite;
    } catch {
      return initialSite;
    }
  }, [rawDraft, initialSite]);

  const page = site.pages[0];
  const navbar = resolveNavbar(site);
  const footer = resolveFooter(site);

  return (
    <div
      style={themeToCssVars(site.theme)}
      className="@container relative min-h-screen w-full overflow-x-clip"
    >
      <SiteNavbar
        brandText={navbar.brandText}
        logoUrl={navbar.logoUrl}
        links={navbar.links}
        ctaText={navbar.ctaText}
        ctaHref={navbar.ctaHref}
        showCta={navbar.showCta}
        sticky={navbar.sticky}
      />

      <main>
        {page?.blocks.map((block) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
      </main>

      <SiteFooter {...footer} />
    </div>
  );
}
