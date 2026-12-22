'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  ArrowLeft,
  Check,
  ChevronDown,
  Eye,
  LayoutGrid,
  Loader2,
  LogOut,
  MessageSquare,
  Monitor,
  Redo2,
  Rocket,
  Save,
  Smartphone,
  Tablet,
  Undo2,
} from 'lucide-react';

import type { AuthUser } from '@/lib/auth/session';
import { useEditorStore, VIEWPORT_PRESETS, type ViewportPreset } from '@/store/useEditorStore';

import { ThemeColorPopover } from './ThemeColorPopover';
import { ThemeFontPopover } from './ThemeFontPopover';

export interface TopBarProps {
  user?: AuthUser;
  initialSlug?: string;
  initialPublished?: boolean;
  isLibraryOpen?: boolean;
  onToggleLibrary?: () => void;
  isChatOpen?: boolean;
  onToggleChat?: () => void;
}

export function TopBar({
  user,
  initialSlug,
  isLibraryOpen = false,
  onToggleLibrary,
  isChatOpen = true,
  onToggleChat,
}: TopBarProps) {
  const router = useRouter();
  const siteId = useEditorStore((s) => s.siteId);
  const site = useEditorStore((s) => s.site);
  const viewport = useEditorStore((s) => s.viewport);
  const canvasZoom = useEditorStore((s) => s.canvasZoom);
  const autoFitZoom = useEditorStore((s) => s.autoFitZoom);
  const effectiveZoom = useEditorStore((s) => s.effectiveZoom);
  const hasPreview = useEditorStore((s) => s.previewPatch !== null);
  const pastCount = useEditorStore((s) => s.past.length);
  const futureCount = useEditorStore((s) => s.future.length);
  const setViewport = useEditorStore((s) => s.setViewport);
  const setCanvasZoom = useEditorStore((s) => s.setCanvasZoom);
  const setAutoFitZoom = useEditorStore((s) => s.setAutoFitZoom);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isViewportMenuOpen, setIsViewportMenuOpen] = useState(false);
  const [isZoomMenuOpen, setIsZoomMenuOpen] = useState(false);
  const viewportMenuRef = useRef<HTMLDivElement | null>(null);
  const zoomMenuRef = useRef<HTMLDivElement | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(initialSlug ?? null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'ok' | 'error'>('ok');

  const activePreset: ViewportPreset =
    VIEWPORT_PRESETS.find((p) => p.id === viewport) ?? VIEWPORT_PRESETS[0];

  useEffect(() => {
    if (!isViewportMenuOpen && !isZoomMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (isViewportMenuOpen && !viewportMenuRef.current?.contains(e.target as Node)) {
        setIsViewportMenuOpen(false);
      }
      if (isZoomMenuOpen && !zoomMenuRef.current?.contains(e.target as Node)) {
        setIsZoomMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    return () => window.removeEventListener('mousedown', handlePointerDown);
  }, [isViewportMenuOpen, isZoomMenuOpen]);

  const renderCategoryIcon = (category: ViewportPreset['category']) => {
    if (category === 'mobile') return <Smartphone className="h-3.5 w-3.5" />;
    if (category === 'tablet') return <Tablet className="h-3.5 w-3.5" />;
    return <Monitor className="h-3.5 w-3.5" />;
  };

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
      showStatus(`已發布至 ${data.publicUrl ?? `/sites/${publicSlug}`}`);
    } catch {
      showStatus('發布網站連線失敗', 'error');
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

      {/* Center: Block Library, Undo / Redo & Viewport */}
      <div className="flex items-center gap-2">
        {onToggleLibrary && (
          <button
            type="button"
            onClick={onToggleLibrary}
            aria-pressed={isLibraryOpen}
            title="開啟／關閉區塊庫（拖曳加入區塊）"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              isLibraryOpen
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden md:inline">區塊庫</span>
          </button>
        )}

        {onToggleChat && (
          <button
            type="button"
            onClick={onToggleChat}
            aria-pressed={isChatOpen}
            title="開啟／關閉 AI 聊天室"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              isChatOpen
                ? 'border-zinc-900 bg-zinc-900 text-white'
                : 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="hidden md:inline">AI 聊天室</span>
          </button>
        )}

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

        <ThemeColorPopover />
        <ThemeFontPopover />

        <div ref={viewportMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsViewportMenuOpen((prev) => !prev)}
            aria-expanded={isViewportMenuOpen}
            aria-haspopup="listbox"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-white"
            title="切換預覽螢幕寬度"
          >
            {renderCategoryIcon(activePreset.category)}
            <span className="hidden sm:inline">{activePreset.label}</span>
            <span className="rounded bg-zinc-200/80 px-1 font-mono text-[10px] text-zinc-600">
              {activePreset.shortLabel}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          </button>

          {isViewportMenuOpen && (
            <div
              role="listbox"
              aria-label="選擇預覽螢幕寬度"
              className="absolute right-0 top-full z-50 mt-1.5 w-52 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg"
            >
              {VIEWPORT_PRESETS.map((preset) => {
                const isActive = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => {
                      setViewport(preset.id);
                      setIsViewportMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      isActive
                        ? 'bg-zinc-900 font-semibold text-white'
                        : 'text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {renderCategoryIcon(preset.category)}
                      <span>{preset.label}</span>
                    </span>
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? 'text-zinc-300' : 'text-zinc-400'
                      }`}
                    >
                      {preset.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Zoom Control */}
        <div ref={zoomMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsZoomMenuOpen((prev) => !prev)}
            aria-expanded={isZoomMenuOpen}
            aria-haspopup="listbox"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-white"
            title={
              autoFitZoom
                ? '目前為自動縮放模式（空間不足時會自動縮小以顯示完整畫面）'
                : '手動縮放比例'
            }
          >
            <span className="font-mono text-[11px] font-semibold">
              {Math.round(effectiveZoom * 100)}%
            </span>
            {autoFitZoom && effectiveZoom < 0.99 && (
              <span className="hidden rounded bg-indigo-100 px-1 text-[10px] font-medium text-indigo-700 sm:inline">
                自動
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          </button>

          {isZoomMenuOpen && (
            <div
              role="listbox"
              aria-label="選擇縮放比例"
              className="absolute right-0 top-full z-50 mt-1.5 w-36 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg"
            >
              <button
                type="button"
                role="option"
                aria-selected={autoFitZoom}
                onClick={() => {
                  setAutoFitZoom(true);
                  setIsZoomMenuOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                  autoFitZoom
                    ? 'bg-zinc-900 font-semibold text-white'
                    : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <span>自動適應</span>
                {autoFitZoom && (
                  <span className="font-mono text-[10px] text-zinc-300">
                    {Math.round(effectiveZoom * 100)}%
                  </span>
                )}
              </button>
              <div className="my-1 border-t border-zinc-100" />
              {[0.5, 0.75, 0.9, 1, 1.25, 1.5].map((scale) => {
                const isActive = !autoFitZoom && Math.abs(canvasZoom - scale) < 0.01;
                return (
                  <button
                    key={scale}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => {
                      setCanvasZoom(scale);
                      setIsZoomMenuOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-mono transition-colors ${
                      isActive
                        ? 'bg-zinc-900 font-semibold text-white'
                        : 'text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <span>{Math.round(scale * 100)}%</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Preview, Save Draft & Publish */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handlePreviewSite}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50"
          title="開新分頁預覽網站"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">預覽網站</span>
        </button>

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
