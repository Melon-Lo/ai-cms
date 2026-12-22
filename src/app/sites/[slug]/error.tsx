'use client';

import Link from 'next/link';

export default function PublicSiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 text-center">
      <h1 className="text-xl font-bold text-zinc-900">網站載入發生錯誤</h1>
      <p className="mt-2 max-w-md text-sm text-zinc-500">
        {error.message || '暫時無法讀取發布內容，請稍後再試。'}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
        >
          重新載入
        </button>
        <Link
          href="/"
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
        >
          返回首頁
        </Link>
      </div>
    </div>
  );
}
