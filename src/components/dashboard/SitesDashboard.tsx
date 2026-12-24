'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  ExternalLink,
  Globe,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

import type { AuthUser } from '@/lib/auth/session';
import type { SiteSummary } from '@/lib/db/sites';

export interface SitesDashboardProps {
  user: AuthUser;
  initialSites: SiteSummary[];
}

function formatUpdatedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const parts = new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Taipei',
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return `${pick('year')}/${pick('month')}/${pick('day')} ${pick('dayPeriod')}${pick('hour')}:${pick('minute')}`;
}

export function SitesDashboard({ user, initialSites }: SitesDashboardProps) {
  const router = useRouter();
  const [sites, setSites] = useState<SiteSummary[]>(initialSites);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (isCreating || !newTitle.trim()) return;

    setError(null);
    setIsCreating(true);
    try {
      const res = await fetch('/api/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          slug: newSlug.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { site?: SiteSummary; error?: string };
      if (!res.ok || !data.site) {
        setError(data.error ?? '建立網站失敗');
        return;
      }

      router.push(`/editor/${encodeURIComponent(data.site.id)}`);
    } catch {
      setError('連線失敗，請稍後再試。');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (site: SiteSummary) => {
    if (deletingId) return;
    const confirmed = window.confirm(`確定要刪除「${site.brandName}」嗎？此動作無法復原。`);
    if (!confirmed) return;

    setError(null);
    setDeletingId(site.id);
    try {
      const res = await fetch(`/api/sites/${encodeURIComponent(site.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? '刪除網站失敗');
        return;
      }
      setSites((prev) => prev.filter((item) => item.id !== site.id));
    } catch {
      setError('刪除連線失敗，請稍後再試。');
    } finally {
      setDeletingId(null);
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
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-zinc-900">AI CMS</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-zinc-900">{user.name}</p>
              <p className="text-[11px] text-zinc-500">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50"
            >
              {isLoggingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              <span>登出</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">我的網站</h1>
            <p className="mt-1 text-sm text-zinc-500">選擇一個網站繼續編輯，或建立新的形象網站。</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setIsCreateOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            <span>新增網站</span>
          </button>
        </div>

        {error && !isCreateOpen && (
          <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}

        {sites.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
              <Globe className="h-6 w-6" />
            </div>
            <h2 className="text-base font-semibold text-zinc-900">尚未建立任何網站</h2>
            <p className="mt-1 max-w-sm text-sm text-zinc-500">
              點擊下方按鈕建立你的第一個網站，之後透過 AI 對話即時編輯並發布。
            </p>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setIsCreateOpen(true);
              }}
              className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
              <span>建立第一個網站</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sites.map((site) => (
              <div
                key={site.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition-shadow hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="truncate text-base font-semibold text-zinc-900">
                      {site.brandName}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        site.hasPublished
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-zinc-100 text-zinc-600'
                      }`}
                    >
                      {site.hasPublished ? '已發布' : '草稿'}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-xs text-zinc-400">
                    /sites/{site.slug}
                  </p>
                  <p className="mt-3 text-xs text-zinc-500" suppressHydrationWarning>
                    更新於 {formatUpdatedAt(site.updatedAt)}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-zinc-100 pt-4">
                  <Link
                    href={`/editor/${encodeURIComponent(site.id)}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>進入編輯</span>
                  </Link>

                  {site.hasPublished && (
                    <Link
                      href={`/sites/${encodeURIComponent(site.slug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                      title="查看公開網站"
                      aria-label={`查看 ${site.brandName} 公開網站`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleDelete(site)}
                    disabled={deletingId === site.id}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                    title="刪除網站"
                    aria-label={`刪除 ${site.brandName}`}
                  >
                    {deletingId === site.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Site Modal */}
      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-site-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="create-site-title" className="text-lg font-bold text-zinc-900">
                建立新網站
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                aria-label="關閉視窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
              <div>
                <label
                  htmlFor="new-site-title"
                  className="mb-1.5 block text-xs font-medium text-zinc-700"
                >
                  網站名稱
                </label>
                <input
                  id="new-site-title"
                  type="text"
                  required
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="例如：山嵐咖啡焙煎所"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-900"
                />
              </div>

              <div>
                <label
                  htmlFor="new-site-slug"
                  className="mb-1.5 block text-xs font-medium text-zinc-700"
                >
                  自訂網址代稱（選填）
                </label>
                <input
                  id="new-site-slug"
                  type="text"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="例如：mountain-coffee"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-900"
                />
                <p className="mt-1 text-[11px] text-zinc-400">
                  僅限英文小寫、數字、連字號；留空將自動產生。
                </p>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
                >
                  {isCreating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>建立並編輯</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
