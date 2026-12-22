import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AuthForm } from '@/components/auth/AuthForm';
import { getCurrentUser } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: '登入 — AI CMS',
  description: '登入或註冊 AI CMS 帳號，管理你的網站專案。',
};

async function LoginGate() {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }
  return <AuthForm />;
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12">
      <Suspense fallback={<div className="text-sm text-zinc-500">載入中...</div>}>
        <LoginGate />
      </Suspense>
    </main>
  );
}
