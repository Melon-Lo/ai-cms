'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  ArrowLeft,
  Check,
  Eye,
  LayoutGrid,
  Loader2,
  LogOut,
  MessageSquare,
  Moon,
  Redo2,
  Rocket,
  Save,
  Sun,
  Undo2,
} from 'lucide-react';

import type { AuthUser } from '@/lib/auth/session';
import { useEditorStore } from '@/store/useEditorStore';

import { ThemeStylePopover } from './ThemeStylePopover';

export interface TopBarProps {
  user?: AuthUser;
  initialSlug?: string;
  initialPublished?: boolean;
  isLibraryOpen?: boolean;
  onToggleLibrary?: () => void;
  isChatOpen?: boolean;
  onToggleChat?: () => void;
  editorTheme?: 'light' | 'dark';
  onToggleEditorTheme?: () => void;
}

export function TopBar({
  user,
  initialSlug,
  isLibraryOpen = false,
  onToggleLibrary,
  isChatOpen = true,
  onToggleChat,
  editorTheme = 'light',
  onToggleEditorTheme,
}: TopBarProps) {
  const router = useRouter();
  const siteId = useEditorStore((s) => s.siteId);
  const site = useEditorStore((s) => s.site);
  const hasPreview = useEditorStore((s) => s.previewPatch !== null);
  const pastCount = useEditorStore((s) => s.past.length);
  const futureCount = useEditorStore((s) => s.future.length);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(initialSlug ?? null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'ok' | 'error'>('ok');

  useEffect(() => {
    if (!isUserMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (!userMenuRef.current?.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsUserMenuOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isUserMenuOpen]);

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
      showStatus('已儲存草稿');
    } catch {
      showStatus('儲存連線失敗', 'error');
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
      showStatus(`已發布 ${data.publicUrl ?? `/sites/${publicSlug}`}`);
    } catch {
      showStatus('發布連線失敗', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const handlePreviewSite = () => {
    try {
      window.localStorage.setItem(`ai_cms_preview_draft:${siteId}`, JSON.stringify(site));
    } catch {
      // 忽略本機儲存空間限制，新分頁會回退讀取資料庫草稿
    }
    window.open(`/preview/${encodeURIComponent(siteId)}`, '_blank', 'noopener,noreferrer');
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

  const userInitial = user?.name?.trim().charAt(0).toUpperCase() || 'U';

  return (
    <header className="z-40 grid h-14 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b border-zinc-200/80 bg-white px-3.5">
      {/* Left: Back & Site Identity */}
      <div className="flex min-w-0 items-center gap-2">
        <Link
          href="/"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          title="返回我的網站"
          aria-label="返回我的網站"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-zinc-900">{site.theme.brandName}</h1>
            {hasPreview ? (
              <span className="hidden shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200/80 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                預覽中
              </span>
            ) : statusMessage ? (
              <span
                className={`hidden max-w-[200px] shrink-0 items-center gap-1 truncate rounded-full px-2 py-0.5 text-xs font-medium sm:inline-flex ${
                  statusTone === 'error'
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80'
                    : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                }`}
                title={statusMessage}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    statusTone === 'error' ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                />
                <span className="truncate">{statusMessage}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Center: Workspace Panels & Theme Style */}
      <nav
        aria-label="編輯工具"
        className="flex items-center gap-0.5 rounded-xl bg-zinc-100/90 p-1"
      >
        {onToggleLibrary && (
          <button
            type="button"
            onClick={onToggleLibrary}
            aria-pressed={isLibraryOpen}
            title="開啟／關閉元件面板（元件庫與元件設定）"
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-all ${
              isLibraryOpen
                ? 'bg-white text-zinc-950 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden md:inline">元件</span>
          </button>
        )}

        {onToggleChat && (
          <button
            type="button"
            onClick={onToggleChat}
            aria-pressed={isChatOpen}
            title="開啟／關閉 AI 助理"
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-all ${
              isChatOpen ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="hidden md:inline">AI 助理</span>
          </button>
        )}

        <div className="mx-0.5 h-4 w-px bg-zinc-300/80" aria-hidden="true" />

        <ThemeStylePopover />
      </nav>

      {/* Right: History, Preview, Save, Publish & Account */}
      <div className="flex items-center justify-end gap-1.5">
        <div className="hidden items-center gap-0.5 sm:flex">
          <button
            type="button"
            onClick={undo}
            disabled={pastCount === 0}
            title={
              pastCount > 0 ? `復原 (Ctrl/Cmd + Z) · 可復原 ${pastCount} 步` : '復原 (Ctrl/Cmd + Z)'
            }
            aria-label="復原"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={futureCount === 0}
            title={
              futureCount > 0
                ? `重做 (Ctrl/Cmd + Shift + Z) · 可重做 ${futureCount} 步`
                : '重做 (Ctrl/Cmd + Shift + Z)'
            }
            aria-label="重做"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-0.5 hidden h-5 w-px bg-zinc-200 sm:block" aria-hidden="true" />

        <button
          type="button"
          onClick={handlePreviewSite}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          title="開新分頁預覽網站"
          aria-label="預覽"
        >
          <Eye className="h-4 w-4" />
          <span className="hidden lg:inline">預覽</span>
        </button>

        <button
          type="button"
          onClick={() => void handleSaveDraft()}
          disabled={isSaving || isPublishing}
          title="儲存草稿"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : statusTone === 'ok' && statusMessage === '已儲存草稿' ? (
            <Check className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{isSaving ? '儲存中' : '儲存'}</span>
        </button>

        <button
          type="button"
          onClick={() => void handlePublish()}
          disabled={isPublishing || isSaving}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPublishing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Rocket className="h-3.5 w-3.5" />
          )}
          <span>{isPublishing ? '發布中' : '發布'}</span>
        </button>

        {onToggleEditorTheme && (
          <button
            type="button"
            onClick={onToggleEditorTheme}
            title={editorTheme === 'dark' ? '切換為淺色模式' : '切換為深色模式'}
            aria-label={editorTheme === 'dark' ? '切換為淺色模式' : '切換為深色模式'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            {editorTheme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        )}

        {user && (
          <div ref={userMenuRef} className="relative ml-1 hidden sm:block">
            <button
              type="button"
              onClick={() => setIsUserMenuOpen((prev) => !prev)}
              aria-expanded={isUserMenuOpen}
              aria-haspopup="menu"
              title={`${user.name} (${user.email})`}
              aria-label="帳號選單"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700 ring-1 ring-zinc-200/80 transition-colors hover:bg-zinc-200/80 hover:text-zinc-950"
            >
              {userInitial}
            </button>

            {isUserMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1 shadow-xl"
              >
                <div className="border-b border-zinc-100 px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-zinc-900">{user.name}</p>
                  <p className="truncate text-xs text-zinc-500">{user.email}</p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleLogout()}
                  disabled={isLoggingOut}
                  className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50"
                >
                  {isLoggingOut ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  <span>{isLoggingOut ? '登出中...' : '登出'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
