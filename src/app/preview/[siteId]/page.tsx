import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { getSiteById } from '@/lib/db/sites';
import { SAMPLE_SITE } from '@/lib/mock/sample-site';

import { PreviewPageClient } from './PreviewPageClient';

export const metadata: Metadata = {
  title: '預覽網站 — AI CMS',
  description: '即時預覽編輯中的網站草稿。',
};

interface PreviewPageProps {
  params: Promise<{ siteId: string }>;
}

async function PreviewLoader({ params }: PreviewPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const { siteId } = await params;
  const record = await getSiteById(siteId);
  if (record && record.ownerId !== user.id) {
    redirect('/');
  }

  return <PreviewPageClient siteId={siteId} initialSite={record?.draft ?? SAMPLE_SITE} />;
}

export default function PreviewPage({ params }: PreviewPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
          載入預覽網站中...
        </div>
      }
    >
      <PreviewLoader params={params} />
    </Suspense>
  );
}
