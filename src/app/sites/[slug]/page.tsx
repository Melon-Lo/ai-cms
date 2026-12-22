import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { BlockRenderer, SiteNavbar } from '@/components/blocks';
import { getPublishedSiteBySlug } from '@/lib/db/sites';
import { resolveNavbar } from '@/lib/schemas/site';
import { themeToCssVars } from '@/lib/utils/theme-vars';

interface PublicSitePageProps {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: 'AI CMS 公開發布網站',
  description: '由 AI 輔助形象網站 CMS 系統發布的形象網站',
};

async function PublishedSiteContent({ params }: PublicSitePageProps) {
  const { slug } = await params;
  const record = await getPublishedSiteBySlug(slug);

  if (!record || !record.published) {
    notFound();
  }

  const site = record.published;
  const page = site.pages[0];
  const navbar = resolveNavbar(site);

  return (
    <div
      style={themeToCssVars(site.theme)}
      className="@container min-h-screen w-full overflow-x-clip"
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

      <footer
        className="border-t px-5 py-6 text-center text-xs @2xl:px-10 @2xl:py-8"
        style={{
          backgroundColor: 'var(--cms-bg)',
          borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
          color: 'var(--cms-muted)',
        }}
      >
        {site.footerText?.trim() || `© 2026 ${site.theme.brandName}`}
      </footer>
    </div>
  );
}

export default function PublicSitePage({ params }: PublicSitePageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
          載入網站中...
        </div>
      }
    >
      <PublishedSiteContent params={params} />
    </Suspense>
  );
}
