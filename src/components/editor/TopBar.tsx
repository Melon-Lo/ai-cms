'use client';

import Link from 'next/link';

import { ArrowLeft, Monitor, Redo2, Rocket, Smartphone, Undo2 } from 'lucide-react';

import { useEditorStore } from '@/store/useEditorStore';

export function TopBar() {
  const siteId = useEditorStore((s) => s.siteId);
  const brandName = useEditorStore((s) => s.site.theme.brandName);
  const viewport = useEditorStore((s) => s.viewport);
  const hasPreview = useEditorStore((s) => s.previewPatch !== null);
  const pastCount = useEditorStore((s) => s.past.length);
  const futureCount = useEditorStore((s) => s.future.length);
  const setViewport = useEditorStore((s) => s.setViewport);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  return (
    <header className="z-40 flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4">
      {/* Left: Back & Site Identity */}
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          title="返回 Phase 1 靜態預覽"
          aria-label="返回首頁"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-zinc-900">{brandName}</h1>
            <span className="hidden rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline">
              {siteId}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">
            {hasPreview ? (
              <span className="font-medium text-amber-600">預覽暫存態中 · 尚未寫入草稿</span>
            ) : (
              <span>Phase 2 雙欄編輯器 · 已存草稿版本 {pastCount}</span>
            )}
          </p>
        </div>
      </div>

      {/* Center: Undo / Redo & Viewport */}
      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
          <button
            type="button"
            onClick={undo}
            disabled={pastCount === 0}
            title="復原 (Ctrl/Cmd + Z)"
            aria-label="復原"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-white hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Undo</span>
            {pastCount > 0 && (
              <span className="rounded bg-zinc-200/80 px-1 text-[10px] text-zinc-600">
                {pastCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={futureCount === 0}
            title="重做 (Ctrl/Cmd + Shift + Z)"
            aria-label="重做"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-white hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
          >
            <Redo2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Redo</span>
            {futureCount > 0 && (
              <span className="rounded bg-zinc-200/80 px-1 text-[10px] text-zinc-600">
                {futureCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            aria-pressed={viewport === 'desktop'}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              viewport === 'desktop'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">桌機</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            aria-pressed={viewport === 'mobile'}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              viewport === 'mobile'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">手機</span>
          </button>
        </div>
      </div>

      {/* Right: Publish placeholder (Phase 4) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled
          title="公開發布功能將於 Phase 4 接入資料庫後啟用"
          className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg bg-zinc-900/50 px-3 py-1.5 text-xs font-semibold text-white"
        >
          <Rocket className="h-3.5 w-3.5" />
          <span>發布網站</span>
        </button>
      </div>
    </header>
  );
}
