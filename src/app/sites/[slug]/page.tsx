import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { BlockRenderer } from '@/components/blocks';
import { getPublishedSiteBySlug } from '@/lib/db/sites';
import { getSafeHref, themeToCssVars } from '@/lib/utils/theme-vars';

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
  const contactBlock = page?.blocks.find((b) => b.type === 'contact');

  return (
    <div style={themeToCssVars(site.theme)} className="min-h-screen w-full overflow-x-clip">
      <nav
        className="sticky top-0 z-30 flex items-center justify-between border-b px-6 py-4 backdrop-blur-md sm:px-10"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--cms-bg) 88%, transparent)',
          borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
          color: 'var(--cms-text)',
        }}
      >
        <span
          className="text-base font-bold tracking-wide"
          style={{ fontFamily: 'var(--cms-font-heading)' }}
        >
          {site.theme.brandName}
        </span>
        {contactBlock && (
          <a
            href={getSafeHref(`#${contactBlock.id}`)}
            className="px-4 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--cms-primary)',
              borderRadius: 'var(--cms-radius-btn)',
            }}
          >
            聯絡我們
          </a>
        )}
      </nav>

      <main>
        {page?.blocks.map((block) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
      </main>

      <footer
        className="border-t px-6 py-8 text-center text-xs sm:px-10"
        style={{
          backgroundColor: 'var(--cms-bg)',
          borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
          color: 'var(--cms-muted)',
        }}
      >
        © 2026 {site.theme.brandName}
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
