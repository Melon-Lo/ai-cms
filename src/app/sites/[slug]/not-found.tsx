import Link from 'next/link';

export default function PublicSiteNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">找不到此公開網站</h1>
      <p className="mt-2 max-w-md text-sm text-zinc-500">
        這個網址可能尚未發布，或已被變更。請回到編輯器點擊「發布網站」後再重新整理。
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/editor/demo-roastery"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
        >
          前往編輯器
        </Link>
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
