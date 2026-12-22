import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { EditorWorkspace } from '@/components/editor';
import { getCurrentUser } from '@/lib/auth/session';
import { getSiteById } from '@/lib/db/sites';

export const metadata: Metadata = {
  title: 'AI CMS — 雙欄即時預覽編輯器',
  description: '雙欄對話式 AI 網站編輯器，支援預覽暫存態、MiniPreviewCard Hover 比對與 Undo/Redo。',
};

interface EditorPageProps {
  params: Promise<{ siteId: string }>;
}

async function EditorLoader({ params }: EditorPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const { siteId } = await params;
  const record = await getSiteById(siteId);
  if (record && record.ownerId !== user.id) {
    redirect('/');
  }

  return (
    <EditorWorkspace
      siteId={siteId}
      user={user}
      initialSite={record?.draft}
      initialSlug={record?.slug}
      initialPublished={Boolean(record?.published)}
    />
  );
}

export default function EditorPage({ params }: EditorPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-zinc-100 text-sm text-zinc-500">
          載入編輯器中...
        </div>
      }
    >
      <EditorLoader params={params} />
    </Suspense>
  );
}
