'use client';

import Link from 'next/link';

export default function EditorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-zinc-100 px-6 text-center">
      <h1 className="text-xl font-bold text-zinc-900">編輯器發生非預期錯誤</h1>
      <p className="mt-2 max-w-md text-sm text-zinc-500">
        {error.message || '請點擊下方按鈕重試，或返回首頁。'}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
        >
          重試載入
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
