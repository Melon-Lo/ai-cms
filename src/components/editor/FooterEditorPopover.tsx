'use client';

import { useRef, useState } from 'react';

import { Plus, RotateCcw, Trash2, X } from 'lucide-react';

import type { Footer, NavLink } from '@/lib/schemas/site';

export interface FooterEditorPopoverProps {
  initialValue: {
    variant: 'minimal-centered' | 'split-links';
    brandText: string;
    tagline: string;
    copyrightText: string;
    links: NavLink[];
    showBrand: boolean;
    showLinks: boolean;
    align: 'left' | 'center' | 'right';
    bgColor?: string;
    paddingX?: number;
    paddingY?: number;
  };
  onSave: (next: Footer) => void;
  onClose: () => void;
}

const MAX_FOOTER_LINKS = 8;

function toFooterPayload(value: {
  variant: 'minimal-centered' | 'split-links';
  brandText: string;
  tagline: string;
  copyrightText: string;
  links: NavLink[];
  showBrand: boolean;
  showLinks: boolean;
  align: 'left' | 'center' | 'right';
  bgColor?: string;
  paddingX?: number;
  paddingY?: number;
}): Footer {
  const cleanedLinks = value.links
    .map((l) => ({ label: l.label.trim(), href: l.href.trim() || '#' }))
    .filter((l) => l.label.length > 0);
  return {
    variant: value.variant,
    brandText: value.brandText.trim() || undefined,
    tagline: value.tagline.trim() || undefined,
    copyrightText: value.copyrightText.trim() || undefined,
    links: cleanedLinks,
    showBrand: value.showBrand,
    showLinks: value.showLinks,
    align: value.align,
    bgColor: value.bgColor?.trim() || undefined,
    paddingX: value.paddingX,
    paddingY: value.paddingY,
  };
}

export function FooterEditorPopover({ initialValue, onSave, onClose }: FooterEditorPopoverProps) {
  const snapshotRef = useRef(initialValue);
  const [draft, setDraft] = useState(initialValue);

  const emit = (patch: Partial<typeof initialValue>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    onSave(toFooterPayload(next));
  };

  const handleAddLink = () => {
    if (draft.links.length >= MAX_FOOTER_LINKS) return;
    emit({ links: [...draft.links, { label: '新連結', href: '#about' }] });
  };

  const handleUpdateLink = (index: number, patch: Partial<NavLink>) => {
    emit({
      links: draft.links.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  };

  const handleRemoveLink = (index: number) => {
    emit({ links: draft.links.filter((_, i) => i !== index) });
  };

  const handleCancel = () => {
    onSave(toFooterPayload(snapshotRef.current));
    onClose();
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mx-3 my-2 rounded-xl border border-zinc-200 bg-white p-4 text-zinc-900 shadow-xl"
      role="dialog"
      aria-label="編輯網站頁尾"
    >
      <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-2.5">
        <div>
          <h3 className="text-base font-bold text-zinc-900">編輯網站頁尾</h3>
          <p className="text-xs text-zinc-500">調整內容將即時反映於畫布</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉頁尾編輯器"
          className="cursor-pointer rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4">
        {/* Layout Variant & Toggles */}
        <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-zinc-700">版型樣式</span>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 p-0.5">
              {(
                [
                  { id: 'minimal-centered', label: '極簡單列' },
                  { id: 'split-links', label: '左右分欄' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => emit({ variant: opt.id })}
                  className={`cursor-pointer rounded-md py-1.5 text-sm font-medium transition-all ${
                    draft.variant === opt.id
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-4 pb-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={draft.showBrand}
                onChange={(e) => emit({ showBrand: e.target.checked })}
                className="h-3.5 w-3.5 rounded border-zinc-300"
              />
              <span>顯示品牌名稱</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={draft.showLinks}
                onChange={(e) => emit({ showLinks: e.target.checked })}
                className="h-3.5 w-3.5 rounded border-zinc-300"
              />
              <span>顯示連結列</span>
            </label>
          </div>
        </div>

        {/* Text Fields */}
        <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-zinc-700">品牌名稱文字</span>
            <input
              type="text"
              value={draft.brandText}
              onChange={(e) => emit({ brandText: e.target.value })}
              placeholder="留空則使用主題品牌名稱"
              className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-sm outline-none focus:border-zinc-900"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-zinc-700">版權宣告文字</span>
            <input
              type="text"
              value={draft.copyrightText}
              onChange={(e) => emit({ copyrightText: e.target.value })}
              placeholder="© 2026 Brand Name"
              className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-sm outline-none focus:border-zinc-900"
            />
          </label>
        </div>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-zinc-700">品牌簡介／副標（選填）</span>
          <input
            type="text"
            value={draft.tagline}
            onChange={(e) => emit({ tagline: e.target.value })}
            placeholder="簡短的一句品牌描述或聯絡提醒"
            className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-sm outline-none focus:border-zinc-900"
          />
        </label>

        {/* Footer Links */}
        {draft.showLinks && (
          <div className="space-y-2 border-t border-zinc-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-700">
                頁尾連結（{draft.links.length}/{MAX_FOOTER_LINKS}）
              </span>
              <button
                type="button"
                onClick={handleAddLink}
                disabled={draft.links.length >= MAX_FOOTER_LINKS}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40"
              >
                <Plus className="h-3 w-3" />
                新增連結
              </button>
            </div>

            {draft.links.length === 0 ? (
              <p className="rounded-lg border border-dashed border-zinc-200 px-3 py-2.5 text-center text-sm text-zinc-400">
                尚無頁尾連結，點擊「新增連結」加入（例如：隱私權政策、聯絡我們）
              </p>
            ) : (
              <div className="space-y-2">
                {draft.links.map((link, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => handleUpdateLink(idx, { label: e.target.value })}
                      placeholder="連結文字"
                      className="w-2/5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-sm outline-none focus:border-zinc-900"
                    />
                    <input
                      type="text"
                      value={link.href}
                      onChange={(e) => handleUpdateLink(idx, { href: e.target.value })}
                      placeholder="#contact 或 https://..."
                      className="flex-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 font-mono text-sm outline-none focus:border-zinc-900"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveLink(idx)}
                      aria-label="刪除連結"
                      className="cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Style & Spacing */}
        <div className="grid grid-cols-1 gap-3 border-t border-zinc-100 pt-3 @2xl:grid-cols-2">
          {draft.variant === 'minimal-centered' && (
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-zinc-700">內容對齊</span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-0.5">
                {(
                  [
                    { value: 'left', label: '置左' },
                    { value: 'center', label: '置中' },
                    { value: 'right', label: '置右' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => emit({ align: opt.value })}
                    className={`cursor-pointer rounded-md py-1.5 text-sm font-medium transition-all ${
                      draft.align === opt.value
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-zinc-700">背景顏色</span>
              {draft.bgColor ? (
                <button
                  type="button"
                  onClick={() => emit({ bgColor: undefined })}
                  className="inline-flex cursor-pointer items-center gap-0.5 rounded px-1 py-0.5 text-xs text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                >
                  <RotateCcw className="h-3 w-3" />
                  重設
                </button>
              ) : (
                <span className="text-xs text-zinc-400">跟隨主題</span>
              )}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1">
              <input
                type="color"
                value={
                  draft.bgColor && /^#[0-9a-fA-F]{6}$/.test(draft.bgColor)
                    ? draft.bgColor
                    : '#FFFFFF'
                }
                onChange={(e) => emit({ bgColor: e.target.value.toUpperCase() })}
                aria-label="選擇頁尾背景顏色"
                className="h-6 w-6 cursor-pointer rounded border border-black/10 bg-transparent p-0"
              />
              <span className="font-mono text-xs text-zinc-600 uppercase">
                {draft.bgColor ?? '預設'}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-zinc-700">水平邊緣間距</span>
              {draft.paddingX !== undefined ? (
                <span className="font-mono text-xs text-zinc-500">{draft.paddingX}px</span>
              ) : (
                <span className="text-xs text-zinc-400">預設</span>
              )}
            </div>
            <input
              type="range"
              min={0}
              max={200}
              step={4}
              value={draft.paddingX ?? 40}
              onChange={(e) => emit({ paddingX: Number(e.target.value) })}
              className="h-1.5 w-full cursor-pointer accent-blue-600"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-zinc-700">垂直邊緣間距</span>
              {draft.paddingY !== undefined ? (
                <span className="font-mono text-xs text-zinc-500">{draft.paddingY}px</span>
              ) : (
                <span className="text-xs text-zinc-400">預設</span>
              )}
            </div>
            <input
              type="range"
              min={0}
              max={200}
              step={4}
              value={draft.paddingY ?? 40}
              onChange={(e) => emit({ paddingY: Number(e.target.value) })}
              className="h-1.5 w-full cursor-pointer accent-blue-600"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-3">
          <button
            type="button"
            onClick={handleCancel}
            className="cursor-pointer rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            還原
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-zinc-900 px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
}
