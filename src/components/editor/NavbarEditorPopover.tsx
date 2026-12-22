'use client';

import { useState } from 'react';

import { Plus, Trash2, X } from 'lucide-react';

import type { Navbar, NavLink } from '@/lib/schemas/site';

export interface NavbarEditorPopoverProps {
  initialValue: {
    brandText: string;
    logoUrl: string;
    links: NavLink[];
    ctaText: string;
    ctaHref: string;
    showCta: boolean;
    sticky: boolean;
  };
  onSave: (next: Navbar) => void;
  onClose: () => void;
}

const MAX_NAV_LINKS = 6;

export function NavbarEditorPopover({ initialValue, onSave, onClose }: NavbarEditorPopoverProps) {
  const [brandText, setBrandText] = useState(initialValue.brandText);
  const [logoUrl, setLogoUrl] = useState(initialValue.logoUrl);
  const [links, setLinks] = useState<NavLink[]>(initialValue.links);
  const [ctaText, setCtaText] = useState(initialValue.ctaText);
  const [ctaHref, setCtaHref] = useState(initialValue.ctaHref);
  const [showCta, setShowCta] = useState(initialValue.showCta);
  const [sticky, setSticky] = useState(initialValue.sticky);

  const handleAddLink = () => {
    if (links.length >= MAX_NAV_LINKS) return;
    setLinks((prev) => [...prev, { label: '新連結', href: '#services' }]);
  };

  const handleUpdateLink = (index: number, patch: Partial<NavLink>) => {
    setLinks((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const handleRemoveLink = (index: number) => {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleApply = () => {
    const cleanedLinks = links
      .map((l) => ({ label: l.label.trim(), href: l.href.trim() || '#' }))
      .filter((l) => l.label.length > 0);

    onSave({
      brandText: brandText.trim() || undefined,
      logoUrl: logoUrl.trim() || undefined,
      links: cleanedLinks,
      ctaText: ctaText.trim() || '聯絡我們',
      ctaHref: ctaHref.trim() || '#contact',
      showCta,
      sticky,
    });
    onClose();
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mx-3 my-2 rounded-xl border border-zinc-200 bg-white p-4 text-zinc-900 shadow-xl"
      role="dialog"
      aria-label="編輯頂部導覽列"
    >
      <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-2.5">
        <h3 className="text-xs font-bold text-zinc-900">編輯頂部導覽列 (Top Nav Bar)</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉導覽列編輯器"
          className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4">
        {/* Brand & Logo */}
        <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-zinc-700">品牌名稱文字</span>
            <input
              type="text"
              value={brandText}
              onChange={(e) => setBrandText(e.target.value)}
              placeholder="留空則使用主題品牌名稱"
              className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs outline-none focus:border-zinc-900"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-zinc-700">Logo 圖片網址（選填）</span>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs outline-none focus:border-zinc-900"
            />
          </label>
        </div>

        {/* Navigation Links */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-700">
              導覽連結（{links.length}/{MAX_NAV_LINKS}）
            </span>
            <button
              type="button"
              onClick={handleAddLink}
              disabled={links.length >= MAX_NAV_LINKS}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40"
            >
              <Plus className="h-3 w-3" />
              新增連結
            </button>
          </div>

          {links.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 px-3 py-2.5 text-center text-[11px] text-zinc-400">
              尚無導覽連結，點擊「新增連結」加入（例如：關於我們、服務項目）
            </p>
          ) : (
            <div className="space-y-2">
              {links.map((link, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) => handleUpdateLink(idx, { label: e.target.value })}
                    placeholder="連結文字"
                    className="w-2/5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs outline-none focus:border-zinc-900"
                  />
                  <input
                    type="text"
                    value={link.href}
                    onChange={(e) => handleUpdateLink(idx, { href: e.target.value })}
                    placeholder="#about 或 https://..."
                    className="flex-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 font-mono text-[11px] outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveLink(idx)}
                    aria-label="刪除連結"
                    className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CTA Button Settings */}
        <div className="space-y-2 border-t border-zinc-100 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={showCta}
                onChange={(e) => setShowCta(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-300"
              />
              <span>顯示右側行動按鈕 (CTA)</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={sticky}
                onChange={(e) => setSticky(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-300"
              />
              <span>公開頁面固定於頂部</span>
            </label>
          </div>

          {showCta && (
            <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
              <label className="block space-y-1 text-xs">
                <span className="font-medium text-zinc-700">按鈕文字</span>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="聯絡我們"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs outline-none focus:border-zinc-900"
                />
              </label>
              <label className="block space-y-1 text-xs">
                <span className="font-medium text-zinc-700">按鈕連結</span>
                <input
                  type="text"
                  value={ctaHref}
                  onChange={(e) => setCtaHref(e.target.value)}
                  placeholder="#contact 或 https://..."
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 font-mono text-[11px] outline-none focus:border-zinc-900"
                />
              </label>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            套用導覽列
          </button>
        </div>
      </div>
    </div>
  );
}
