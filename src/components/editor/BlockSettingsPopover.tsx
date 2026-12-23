'use client';

import { type ChangeEvent, useEffect, useRef, useState } from 'react';

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ImageOff,
  ImagePlus,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react';

import { BLOCK_LABELS, getVariantLabel } from '@/lib/editor/block-meta';
import type { Block, HeroBlock, ThemePalette } from '@/lib/schemas';

export interface BlockSettingsPopoverProps {
  block: Block;
  palette: ThemePalette;
  onUpdate: (updater: (current: Block) => Block) => void;
  onReset?: () => void;
  canReset?: boolean;
  onClose: () => void;
}

/**
 * 判斷指定區塊目前是否有提供細調設定項目（後續擴充其他區塊時在此加入）。
 */
export function hasBlockSettings(block: Block): boolean {
  if (block.type === 'hero' && block.variant === 'full-bg') return true;
  return false;
}

/**
 * 判斷指定區塊型別與樣式是否有提供細調設定項目（供區塊庫使用）。
 */
export function hasBlockTypeSettings(blockType: Block['type'], variant: string): boolean {
  if (blockType === 'hero' && variant === 'full-bg') return true;
  return false;
}

function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return `#${cleaned.toUpperCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return null;
}

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({ label, description, checked, onChange }: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-zinc-200/80 bg-zinc-50/60 px-2.5 py-2 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-50"
    >
      <span className="min-w-0">
        <span className="block text-xs font-medium text-zinc-800">{label}</span>
        {description ? (
          <span className="block text-[10px] text-zinc-500">{description}</span>
        ) : null}
      </span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-zinc-300'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
          }`}
        />
      </span>
    </button>
  );
}

type AlignValue = 'left' | 'center' | 'right';

const ALIGN_OPTIONS: Array<{ value: AlignValue; label: string }> = [
  { value: 'left', label: '置左' },
  { value: 'center', label: '置中' },
  { value: 'right', label: '置右' },
];

function AlignmentControl({
  label,
  value,
  onChange,
  showIcons = false,
}: {
  label: string;
  value: AlignValue;
  onChange: (next: AlignValue) => void;
  showIcons?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <span className="block text-[11px] font-medium text-zinc-600">{label}</span>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-0.5">
        {ALIGN_OPTIONS.map((opt) => {
          const active = value === opt.value;
          const Icon =
            opt.value === 'left' ? AlignLeft : opt.value === 'center' ? AlignCenter : AlignRight;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-all ${
                active ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {showIcons ? <Icon className="h-3.5 w-3.5" /> : null}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface ColorFieldProps {
  label: string;
  value?: string;
  fallbackHex: string;
  onChange: (nextHex: string | undefined) => void;
}

function ColorField({ label, value, fallbackHex, onChange }: ColorFieldProps) {
  const effectiveHex = normalizeHex(value ?? '') ?? normalizeHex(fallbackHex) ?? '#18181B';
  const hexBody = effectiveHex.replace(/^#/, '');

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-zinc-600">{label}</span>
        {value ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-[10px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            <span>重設主題色</span>
          </button>
        ) : (
          <span className="text-[10px] text-zinc-400">跟隨主題</span>
        )}
      </div>
      <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 focus-within:border-blue-500 focus-within:bg-white">
        <input
          type="color"
          value={effectiveHex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          aria-label={`選擇${label}`}
          className="h-6 w-6 shrink-0 cursor-pointer rounded border border-black/10 bg-transparent p-0"
        />
        <span className="select-none font-mono text-xs text-zinc-400">#</span>
        <input
          type="text"
          maxLength={6}
          value={hexBody}
          onChange={(e) => {
            const cleaned = e.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
            if (cleaned.length === 6) {
              onChange(`#${cleaned.toUpperCase()}`);
            }
          }}
          aria-label={`${label}色碼`}
          className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase text-zinc-800 outline-none"
        />
      </div>
    </div>
  );
}

function HeroFullBgSettings({
  block,
  palette,
  onUpdate,
}: {
  block: HeroBlock;
  palette: ThemePalette;
  onUpdate: (updater: (current: Block) => Block) => void;
}) {
  const {
    badge,
    showBadge,
    showTitle,
    showSubtitle,
    showCta,
    ctaBgColor,
    bgColor,
    contentPosition,
    textAlign,
    showOverlay,
    overlayColor,
    overlayOpacity,
    imageUrl,
  } = block.props;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const isBadgeVisible = showBadge !== false && Boolean(badge && badge.trim());
  const isTitleVisible = showTitle !== false;
  const isSubtitleVisible = showSubtitle !== false;
  const isCtaVisible = showCta !== false;
  const isOverlayVisible = showOverlay !== false;
  const resolvedOverlayOpacity = Math.min(Math.max(overlayOpacity ?? 60, 0), 100);

  const patchHeroProps = (patch: Partial<HeroBlock['props']>) => {
    onUpdate((current) => {
      if (current.type !== 'hero') return current;
      const nextProps = { ...current.props, ...patch };
      // 清除為 undefined 的可選欄位，避免留下無效空字串通過 Schema 驗證
      for (const key of Object.keys(patch) as Array<keyof HeroBlock['props']>) {
        if (patch[key] === undefined) {
          delete nextProps[key];
        }
      }
      return { ...current, props: nextProps };
    });
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const MAX_BYTES = 10 * 1024 * 1024;
    if (file.size === 0 || file.size > MAX_BYTES) {
      setUploadError('圖片大小不可超過 10 MB');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });

      const rawText = await res.text();
      let data: { url?: string; error?: string } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as { url?: string; error?: string };
        } catch {
          data = {};
        }
      }

      if (!res.ok || !data.url) {
        setUploadError(
          data.error ??
            (res.status === 413
              ? '圖片檔案過大，請壓縮後再試'
              : `上傳失敗（HTTP ${res.status}），請稍後再試`),
        );
        return;
      }

      patchHeroProps({ imageUrl: data.url });
    } catch {
      setUploadError('上傳連線失敗，請檢查網路狀態');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold text-zinc-500">顯示項目</p>
        <ToggleRow
          label="標籤徽章"
          description="主標題上方的膠囊標籤"
          checked={isBadgeVisible}
          onChange={(checked) => {
            if (checked) {
              patchHeroProps({
                showBadge: true,
                badge: badge && badge.trim() ? badge : 'BRAND STUDIO',
              });
            } else {
              patchHeroProps({ showBadge: false });
            }
          }}
        />
        <ToggleRow
          label="主標題"
          description="區塊核心大標題文字"
          checked={isTitleVisible}
          onChange={(checked) => patchHeroProps({ showTitle: checked })}
        />
        <ToggleRow
          label="副標題"
          description="主標題下方的說明文字"
          checked={isSubtitleVisible}
          onChange={(checked) => patchHeroProps({ showSubtitle: checked })}
        />
        <ToggleRow
          label="行動按鈕"
          description="區塊下方的 CTA 按鈕"
          checked={isCtaVisible}
          onChange={(checked) => patchHeroProps({ showCta: checked })}
        />
      </div>

      <div className="space-y-2.5 border-t border-zinc-100 pt-3">
        <p className="text-[11px] font-semibold text-zinc-500">文字排版</p>
        <AlignmentControl
          label="區塊位置"
          value={contentPosition ?? 'left'}
          onChange={(next) => patchHeroProps({ contentPosition: next })}
        />
        <AlignmentControl
          label="文字對齊"
          value={textAlign ?? 'left'}
          showIcons
          onChange={(next) => patchHeroProps({ textAlign: next })}
        />
      </div>

      {isCtaVisible ? (
        <div className="border-t border-zinc-100 pt-3">
          <ColorField
            label="按鈕顏色"
            value={ctaBgColor}
            fallbackHex={palette.accent}
            onChange={(nextHex) => patchHeroProps({ ctaBgColor: nextHex })}
          />
        </div>
      ) : null}

      <div className="space-y-2.5 border-t border-zinc-100 pt-3">
        <p className="text-[11px] font-semibold text-zinc-500">背景設定</p>
        <ColorField
          label="背景顏色"
          value={bgColor}
          fallbackHex={palette.primary}
          onChange={(nextHex) => patchHeroProps({ bgColor: nextHex })}
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => void handleImageFileChange(e)}
        />

        {imageUrl ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2">
              <div className="flex min-w-0 items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="目前背景圖縮圖"
                  className="h-9 w-12 shrink-0 rounded object-cover ring-1 ring-black/10"
                />
                <span className="truncate text-[11px] font-medium text-zinc-700">已設定背景圖</span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[10px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50"
                >
                  {isUploading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <ImagePlus className="h-3 w-3" />
                  )}
                  <span>更換</span>
                </button>
                <button
                  type="button"
                  onClick={() => patchHeroProps({ imageUrl: undefined })}
                  title="移除背景圖片"
                  aria-label="移除背景圖片"
                  className="inline-flex cursor-pointer items-center justify-center rounded-md border border-rose-200 bg-white p-1 text-rose-600 transition-colors hover:bg-rose-50"
                >
                  <ImageOff className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-zinc-200/80 bg-zinc-50/60 p-2.5">
              <ToggleRow
                label="圖片遮罩"
                description="提升背景圖上的文字閱讀對比"
                checked={isOverlayVisible}
                onChange={(checked) => patchHeroProps({ showOverlay: checked })}
              />

              {isOverlayVisible ? (
                <div className="space-y-2.5 pt-1">
                  <ColorField
                    label="遮罩顏色"
                    value={overlayColor}
                    fallbackHex={bgColor ?? palette.primary}
                    onChange={(nextHex) => patchHeroProps({ overlayColor: nextHex })}
                  />
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-zinc-600">遮罩透明度</span>
                      <span className="font-mono text-zinc-500">{resolvedOverlayOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={resolvedOverlayOpacity}
                      onChange={(e) => patchHeroProps({ overlayOpacity: Number(e.target.value) })}
                      aria-label="遮罩透明度"
                      className="h-1.5 w-full cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            {isUploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" />
            )}
            <span>{isUploading ? '上傳中...' : '上傳背景圖片'}</span>
          </button>
        )}

        {uploadError ? (
          <p className="rounded-md bg-rose-50 px-2 py-1 text-[10px] font-medium text-rose-600">
            {uploadError}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function BlockSettingsBody({
  block,
  palette,
  onUpdate,
}: {
  block: Block;
  palette: ThemePalette;
  onUpdate: (updater: (current: Block) => Block) => void;
}) {
  if (block.type === 'hero' && block.variant === 'full-bg') {
    return <HeroFullBgSettings block={block} palette={palette} onUpdate={onUpdate} />;
  }
  return <p className="text-xs text-zinc-500">此區塊尚未開放細調設定。</p>;
}

export function BlockSettingsPopover({
  block,
  palette,
  onUpdate,
  onReset,
  canReset = true,
  onClose,
}: BlockSettingsPopoverProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`${BLOCK_LABELS[block.type]}區塊設定`}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className="absolute right-3 top-12 z-40 w-72 cursor-default rounded-xl border border-zinc-200 bg-white p-3.5 text-zinc-900 shadow-2xl"
    >
      <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-zinc-900">
            {BLOCK_LABELS[block.type]} · {getVariantLabel(block.variant)}
          </p>
          <p className="text-[10px] text-zinc-500">區塊細調設定</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉設定"
          className="cursor-pointer rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <BlockSettingsBody block={block} palette={palette} onUpdate={onUpdate} />

      {onReset ? (
        <div className="mt-3 flex items-center justify-end border-t border-zinc-100 pt-2.5">
          <button
            type="button"
            disabled={!canReset}
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" />
            <span>恢復預設設定</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
