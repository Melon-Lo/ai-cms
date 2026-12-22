'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  ArrowLeft,
  Check,
  ExternalLink,
  Loader2,
  LogOut,
  Monitor,
  Redo2,
  Rocket,
  Save,
  Smartphone,
  Undo2,
} from 'lucide-react';

import type { AuthUser } from '@/lib/auth/session';
import { useEditorStore } from '@/store/useEditorStore';

export interface TopBarProps {
  user?: AuthUser;
  initialSlug?: string;
  initialPublished?: boolean;
}

export function TopBar({ user, initialSlug, initialPublished = false }: TopBarProps) {
  const router = useRouter();
  const siteId = useEditorStore((s) => s.siteId);
  const site = useEditorStore((s) => s.site);
  const viewport = useEditorStore((s) => s.viewport);
  const hasPreview = useEditorStore((s) => s.previewPatch !== null);
  const pastCount = useEditorStore((s) => s.past.length);
  const futureCount = useEditorStore((s) => s.future.length);
  const setViewport = useEditorStore((s) => s.setViewport);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [savedSlug, setSavedSlug] = useState<string | null>(initialSlug ?? null);
  const [hasPublished, setHasPublished] = useState(initialPublished);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'ok' | 'error'>('ok');

  const publicSlug = savedSlug ?? initialSlug ?? siteId;

  const showStatus = (message: string, tone: 'ok' | 'error' = 'ok') => {
    setStatusMessage(message);
    setStatusTone(tone);
  };

  const handleSaveDraft = async () => {
    if (isSaving || isPublishing) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/sites/${encodeURIComponent(siteId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: publicSlug,
          draft: site,
        }),
      });
      const data = (await res.json()) as {
        slug?: string;
        hasPublished?: boolean;
        error?: string;
      };
      if (!res.ok) {
        showStatus(data.error ?? '儲存失敗', 'error');
        return;
      }
      if (data.slug) setSavedSlug(data.slug);
      if (data.hasPublished !== undefined) setHasPublished(data.hasPublished);
      showStatus('草稿已儲存至 Supabase');
    } catch {
      showStatus('儲存草稿連線失敗', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (isPublishing || isSaving) return;
    setIsPublishing(true);
    try {
      const res = await fetch(`/api/sites/${encodeURIComponent(siteId)}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: publicSlug,
          draft: site,
        }),
      });
      const data = (await res.json()) as {
        slug?: string;
        publicUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        showStatus(data.error ?? '發布失敗', 'error');
        return;
      }
      if (data.slug) setSavedSlug(data.slug);
      setHasPublished(true);
      showStatus(`已發布至 ${data.publicUrl ?? `/sites/${publicSlug}`}`);
    } catch {
      showStatus('發布網站連線失敗', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <header className="z-40 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-zinc-200 bg-white px-4">
      {/* Left: Back to Dashboard & Site Identity */}
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          title="返回我的網站"
          aria-label="返回我的網站"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-zinc-900">{site.theme.brandName}</h1>
            <span className="hidden rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline">
              {siteId}
            </span>
          </div>
          <p className="truncate text-[11px] text-zinc-500">
            {hasPreview ? (
              <span className="font-medium text-amber-600">預覽暫存態中 · 尚未寫入草稿</span>
            ) : statusMessage ? (
              <span
                className={
                  statusTone === 'error'
                    ? 'font-medium text-rose-600'
                    : 'font-medium text-emerald-600'
                }
              >
                {statusMessage}
              </span>
            ) : (
              <span>已紀錄變更 {pastCount} 次</span>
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

      {/* Right: Save Draft, View Live & Publish */}
      <div className="flex items-center gap-1.5">
        {hasPublished && (
          <Link
            href={`/sites/${publicSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 xl:inline-flex"
            title="開啟公開發布網站"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>查看網站</span>
          </Link>
        )}

        <button
          type="button"
          onClick={() => void handleSaveDraft()}
          disabled={isSaving || isPublishing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : statusTone === 'ok' && statusMessage === '草稿已儲存至 Supabase' ? (
            <Check className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{isSaving ? '儲存中...' : '儲存草稿'}</span>
        </button>

        <button
          type="button"
          onClick={() => void handlePublish()}
          disabled={isPublishing || isSaving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPublishing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Rocket className="h-3.5 w-3.5" />
          )}
          <span>{isPublishing ? '發布中...' : '發布網站'}</span>
        </button>

        {user && (
          <div className="ml-1 hidden items-center gap-1.5 border-l border-zinc-200 pl-2 sm:flex">
            <span
              className="max-w-[110px] truncate text-xs font-medium text-zinc-600"
              title={user.email}
            >
              {user.name}
            </span>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              title="登出"
              aria-label="登出"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50"
            >
              {isLoggingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
