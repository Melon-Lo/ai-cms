'use client';

import { type ChangeEvent, type ReactNode, useEffect, useRef, useState } from 'react';

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  ImageOff,
  ImagePlus,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react';

import { ANIMATION_OPTIONS, DEFAULT_ANIMATION_TYPE } from '@/components/blocks/ScrollReveal';
import { BLOCK_LABELS, getVariantLabel } from '@/lib/editor/block-meta';
import type {
  AnimationType,
  Block,
  BlockTextStyles,
  FontFamilyKey,
  HeroBlock,
  TextStyleOverride,
  ThemePalette,
} from '@/lib/schemas';

export interface BlockSettingsPopoverProps {
  block: Block;
  palette: ThemePalette;
  existingBlockIds?: string[];
  onUpdate: (updater: (current: Block) => Block) => void;
  onReset?: () => void;
  canReset?: boolean;
  onClose: () => void;
}

/**
 * 所有區塊皆已支援細調設定。
 */
export function hasBlockSettings(_block: Block): boolean {
  return true;
}

/**
 * 供區塊庫判斷指定區塊型別與樣式是否有提供細調設定項目。
 */
export function hasBlockTypeSettings(_blockType: Block['type'], _variant: string): boolean {
  return true;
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

function patchProps<T extends Block>(
  block: T,
  patch: Record<string, unknown>,
  onUpdate: (updater: (current: Block) => Block) => void,
) {
  onUpdate((current) => {
    if (current.type !== block.type) return current;
    const nextProps = { ...current.props, ...patch } as Record<string, unknown>;
    for (const key of Object.keys(patch)) {
      if (patch[key] === undefined) {
        delete nextProps[key];
      }
    }
    return { ...current, props: nextProps } as Block;
  });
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
        <span className="block text-[15px] font-medium text-zinc-900">{label}</span>
        {description ? <span className="block text-sm text-zinc-500">{description}</span> : null}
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
      <span className="block text-sm font-medium text-zinc-600">{label}</span>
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
              className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1.5 text-sm font-medium transition-all ${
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

function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-zinc-600">{label}</span>
      <div
        className="grid gap-1 rounded-lg bg-zinc-100 p-0.5"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`cursor-pointer rounded-md py-1.5 text-sm font-medium transition-all ${
                active ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const RADIUS_PRESETS: Array<{ value: number; label: string }> = [
  { value: 0, label: '直角' },
  { value: 8, label: '微圓' },
  { value: 20, label: '圓角' },
];

const BUTTON_RADIUS_PRESETS: Array<{ value: number; label: string }> = [
  ...RADIUS_PRESETS,
  { value: 9999, label: '膠囊' },
];

function RadiusSliderField({
  label = '倒角程度',
  value,
  allowPill = false,
  defaultValue,
  onChange,
}: {
  label?: string;
  value?: number;
  allowPill?: boolean;
  defaultValue?: number;
  onChange: (next: number | undefined) => void;
}) {
  const presets = allowPill ? BUTTON_RADIUS_PRESETS : RADIUS_PRESETS;
  const effectiveValue = value ?? defaultValue ?? (allowPill ? 8 : 20);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-zinc-600">{label}</span>
        {value !== undefined ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="inline-flex cursor-pointer items-center gap-0.5 rounded px-1 py-0.5 text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
          >
            <RotateCcw className="h-3 w-3" />
            <span>重設</span>
          </button>
        ) : (
          <span className="text-sm text-zinc-400">預設</span>
        )}
      </div>
      <div
        className={`grid gap-1 rounded-lg bg-zinc-100 p-0.5 ${
          allowPill ? 'grid-cols-4' : 'grid-cols-3'
        }`}
      >
        {presets.map((opt) => {
          const active = effectiveValue === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`cursor-pointer rounded-md py-1.5 text-sm font-medium transition-all ${
                active ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CollapsibleSection({
  title,
  defaultOpen = true,
  bordered = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  bordered?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={bordered ? 'border-t border-zinc-100 pt-3' : ''}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md py-0.5 text-left transition-colors hover:text-zinc-900"
      >
        <span className="text-[15px] font-semibold text-zinc-700">{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
            open ? 'rotate-0' : '-rotate-90'
          }`}
        />
      </button>
      {open ? <div className="mt-2 space-y-2 pl-2.5">{children}</div> : null}
    </div>
  );
}

function RangeSliderField({
  label,
  value,
  fallbackValue,
  min,
  max,
  step,
  formatValue,
  disabled = false,
  disabledHint,
  onChange,
}: {
  label: string;
  value?: number;
  fallbackValue: number;
  min: number;
  max: number;
  step: number;
  formatValue: (v: number) => string;
  disabled?: boolean;
  disabledHint?: string;
  onChange: (next: number | undefined) => void;
}) {
  const effectiveValue = value ?? fallbackValue;
  return (
    <div className={`space-y-1 ${disabled ? 'opacity-50' : ''}`}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-zinc-600">{label}</span>
        {disabled ? (
          <span className="text-xs text-zinc-400">{disabledHint ?? '目前不可調整'}</span>
        ) : value !== undefined ? (
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xs text-zinc-500">{formatValue(value)}</span>
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="inline-flex cursor-pointer items-center gap-0.5 rounded px-1 py-0.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
            >
              <RotateCcw className="h-3 w-3" />
              <span>重設</span>
            </button>
          </div>
        ) : (
          <span className="text-xs text-zinc-400">預設</span>
        )}
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={effectiveValue}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="h-1.5 w-full cursor-pointer accent-blue-600 disabled:cursor-not-allowed"
      />
    </div>
  );
}

function ItemGapField({
  label = '卡片間距',
  value,
  fallbackValue = 24,
  max = 64,
  step = 2,
  disabled = false,
  disabledHint,
  onChange,
}: {
  label?: string;
  value?: number;
  fallbackValue?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  disabledHint?: string;
  onChange: (next: number | undefined) => void;
}) {
  return (
    <RangeSliderField
      label={label}
      value={value}
      fallbackValue={fallbackValue}
      min={0}
      max={max}
      step={step}
      formatValue={(v) => `${v}px`}
      disabled={disabled}
      disabledHint={disabledHint}
      onChange={onChange}
    />
  );
}

type TextRoleKey = 'badge' | 'heading' | 'subheading' | 'body' | 'cta';

interface TextRoleOption {
  key: TextRoleKey;
  label: string;
  hideLineHeight?: boolean;
}

const FONT_FAMILY_OPTIONS: Array<{ key: FontFamilyKey; label: string }> = [
  { key: 'inter-sans-tc', label: 'Inter + 黑體（現代）' },
  { key: 'playfair-serif-tc', label: 'Playfair + 明體（襯線）' },
  { key: 'space-sans-tc', label: 'Space Grotesk + 黑體（編輯）' },
  { key: 'noto-sans-tc', label: 'Noto Sans TC（純黑體）' },
  { key: 'noto-serif-tc', label: 'Noto Serif TC（純明體）' },
];

const TEXT_ROLE_META: Record<
  TextRoleKey,
  { label: string; minSize: number; maxSize: number; fallbackSize: number; fallbackLh: number }
> = {
  badge: { label: '標籤徽章', minSize: 10, maxSize: 24, fallbackSize: 12, fallbackLh: 1.4 },
  heading: { label: '主標題', minSize: 16, maxSize: 72, fallbackSize: 36, fallbackLh: 1.25 },
  subheading: { label: '副標題', minSize: 12, maxSize: 48, fallbackSize: 20, fallbackLh: 1.35 },
  body: { label: '內文', minSize: 10, maxSize: 36, fallbackSize: 16, fallbackLh: 1.6 },
  cta: { label: '行動按鈕', minSize: 12, maxSize: 32, fallbackSize: 16, fallbackLh: 1.4 },
};

function TextSpacingSection({
  textStyles,
  roles,
  onChange,
}: {
  textStyles?: BlockTextStyles;
  roles: TextRoleOption[];
  onChange: (patch: { textStyles?: BlockTextStyles }) => void;
}) {
  const [activeRole, setActiveRole] = useState<TextRoleKey>(roles[0]?.key ?? 'heading');
  const currentRole: TextRoleKey = roles.some((r) => r.key === activeRole)
    ? activeRole
    : (roles[0]?.key ?? 'heading');
  const currentRoleOption = roles.find((r) => r.key === currentRole);
  const meta = TEXT_ROLE_META[currentRole];
  const currentStyle: TextStyleOverride = textStyles?.[currentRole] ?? {};

  if (roles.length === 0) return null;

  const updateRoleStyle = (patch: Partial<TextStyleOverride>) => {
    const nextRoleStyle: TextStyleOverride = { ...currentStyle, ...patch };
    for (const key of Object.keys(patch) as Array<keyof TextStyleOverride>) {
      if (patch[key] === undefined) {
        delete nextRoleStyle[key];
      }
    }
    const nextTextStyles: BlockTextStyles = { ...textStyles };
    if (Object.keys(nextRoleStyle).length === 0) {
      delete nextTextStyles[currentRole];
    } else {
      nextTextStyles[currentRole] = nextRoleStyle;
    }
    onChange({
      textStyles: Object.keys(nextTextStyles).length === 0 ? undefined : nextTextStyles,
    });
  };

  return (
    <CollapsibleSection title="文字樣式">
      <div className="flex flex-wrap gap-1.5">
        {roles.map((role) => {
          const active = currentRole === role.key;
          const hasOverride = Boolean(
            textStyles?.[role.key] && Object.keys(textStyles[role.key]!).length > 0,
          );
          return (
            <button
              key={role.key}
              type="button"
              onClick={() => setActiveRole(role.key)}
              className={`relative inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                active
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'
              }`}
            >
              <span>{role.label}</span>
              {hasOverride ? (
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-blue-600' : 'bg-blue-500'}`}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5 pt-1">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-zinc-600">字體</span>
            {currentStyle.fontFamily ? (
              <button
                type="button"
                onClick={() => updateRoleStyle({ fontFamily: undefined })}
                className="inline-flex cursor-pointer items-center gap-0.5 rounded px-1 py-0.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
              >
                <RotateCcw className="h-3 w-3" />
                <span>重設</span>
              </button>
            ) : (
              <span className="text-xs text-zinc-400">跟隨主題</span>
            )}
          </div>
          <select
            value={currentStyle.fontFamily ?? ''}
            onChange={(e) =>
              updateRoleStyle({
                fontFamily: e.target.value ? (e.target.value as FontFamilyKey) : undefined,
              })
            }
            aria-label={`${meta.label}字體`}
            className="w-full cursor-pointer rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-sm text-zinc-800 outline-none transition-colors focus:border-blue-500 focus:bg-white"
          >
            <option value="">跟隨主題預設</option>
            {FONT_FAMILY_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <RangeSliderField
          label="文字大小"
          value={currentStyle.fontSize}
          fallbackValue={meta.fallbackSize}
          min={meta.minSize}
          max={meta.maxSize}
          step={1}
          formatValue={(v) => `${v}px`}
          onChange={(next) => updateRoleStyle({ fontSize: next })}
        />
        {!currentRoleOption?.hideLineHeight ? (
          <RangeSliderField
            label="行高"
            value={currentStyle.lineHeight}
            fallbackValue={meta.fallbackLh}
            min={1}
            max={2.4}
            step={0.05}
            formatValue={(v) => v.toFixed(2)}
            onChange={(next) => updateRoleStyle({ lineHeight: next })}
          />
        ) : null}
        <RangeSliderField
          label="字距"
          value={currentStyle.letterSpacing}
          fallbackValue={0}
          min={-0.05}
          max={0.3}
          step={0.01}
          formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}em`}
          onChange={(next) => updateRoleStyle({ letterSpacing: next })}
        />
      </div>
    </CollapsibleSection>
  );
}

function AnimationSettingsSection({
  enableAnimation,
  animationType,
  onChange,
}: {
  enableAnimation?: boolean;
  animationType?: AnimationType;
  onChange: (patch: { enableAnimation?: boolean; animationType?: AnimationType }) => void;
}) {
  const isEnabled = Boolean(enableAnimation);
  const currentType = animationType ?? DEFAULT_ANIMATION_TYPE;

  return (
    <CollapsibleSection title="動畫設定">
      <ToggleRow
        label="啟用進場動畫"
        description="捲動至元件時播放動態效果"
        checked={isEnabled}
        onChange={(checked) =>
          onChange(
            checked
              ? { enableAnimation: true, animationType: currentType }
              : { enableAnimation: false },
          )
        }
      />
      {isEnabled ? (
        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-zinc-600">動畫樣式</span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1">
            {ANIMATION_OPTIONS.map((opt) => {
              const active = currentType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ enableAnimation: true, animationType: opt.value })}
                  className={`cursor-pointer rounded-md py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </CollapsibleSection>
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
        <span className="text-sm font-medium text-zinc-600">{label}</span>
        {value ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
          >
            <RotateCcw className="h-3 w-3" />
            <span>重設</span>
          </button>
        ) : (
          <span className="text-sm text-zinc-400">跟隨主題</span>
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
        <span className="select-none font-mono text-sm text-zinc-400">#</span>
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
          className="min-w-0 flex-1 bg-transparent font-mono text-sm uppercase text-zinc-800 outline-none"
        />
      </div>
    </div>
  );
}

function ImageUploadField({
  imageUrl,
  label = '圖片',
  onUpload,
  onRemove,
}: {
  imageUrl?: string;
  label?: string;
  onUpload: (url: string) => void;
  onRemove: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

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

      onUpload(data.url);
    } catch {
      setUploadError('上傳連線失敗，請檢查網路狀態');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => void handleImageFileChange(e)}
      />

      {imageUrl ? (
        <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={`${label}預覽`}
            className="h-12 w-20 shrink-0 rounded-md object-cover ring-1 ring-black/10"
          />
          <div className="flex flex-1 items-center justify-end gap-1.5 pr-0.5">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span>更換</span>
            </button>
            <button
              type="button"
              onClick={onRemove}
              title={`移除${label}`}
              aria-label={`移除${label}`}
              className="inline-flex cursor-pointer items-center justify-center rounded-md border border-rose-200 bg-white p-1.5 text-rose-600 transition-colors hover:bg-rose-50"
            >
              <ImageOff className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700 disabled:cursor-wait disabled:opacity-60"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          <span>{isUploading ? '上傳中...' : `上傳${label}`}</span>
        </button>
      )}

      {uploadError ? (
        <p className="rounded-md bg-rose-50 px-2 py-1 text-sm font-medium text-rose-600">
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}

const IMAGE_ASPECT_RATIO_OPTIONS = [
  { value: '16/9', label: '16:9' },
  { value: '4/3', label: '4:3' },
  { value: '3/2', label: '3:2' },
  { value: '1/1', label: '1:1' },
  { value: '9/16', label: '9:16' },
  { value: '3/4', label: '3:4' },
  { value: '2/3', label: '2:3' },
  { value: 'auto', label: '原始' },
] as const;

type ImageAspectRatioValue = (typeof IMAGE_ASPECT_RATIO_OPTIONS)[number]['value'];

function AspectRatioField({
  value,
  onChange,
}: {
  value?: ImageAspectRatioValue;
  onChange: (next: ImageAspectRatioValue | undefined) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-zinc-600">圖片比例</span>
        {value ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="inline-flex cursor-pointer items-center gap-0.5 rounded px-1 py-0.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
          >
            <RotateCcw className="h-3 w-3" />
            <span>重設</span>
          </button>
        ) : (
          <span className="text-xs text-zinc-400">預設</span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-zinc-100 p-0.5">
        {IMAGE_ASPECT_RATIO_OPTIONS.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`cursor-pointer rounded-md py-1.5 text-xs font-medium transition-all ${
                active ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function VerticalAlignField({
  value,
  onChange,
}: {
  value?: 'top' | 'center' | 'bottom';
  onChange: (next: 'top' | 'center' | 'bottom') => void;
}) {
  return (
    <SegmentedControl
      label="圖文垂直對齊"
      value={value ?? 'center'}
      options={[
        { value: 'top', label: '靠上' },
        { value: 'center', label: '置中' },
        { value: 'bottom', label: '靠下' },
      ]}
      onChange={onChange}
    />
  );
}

function BackgroundSettingsSection({
  bgColor,
  bgFallbackHex,
  bgImageUrl,
  showOverlay,
  overlayColor,
  overlayOpacity,
  accentColor,
  accentFallbackHex,
  accentLabel = '強調色',
  onChange,
}: {
  bgColor?: string;
  bgFallbackHex: string;
  bgImageUrl?: string;
  showOverlay?: boolean;
  overlayColor?: string;
  overlayOpacity?: number;
  accentColor?: string;
  accentFallbackHex?: string;
  accentLabel?: string;
  onChange: (patch: Record<string, unknown>) => void;
}) {
  const isOverlayVisible = showOverlay !== false;
  const resolvedOverlayOpacity = Math.min(Math.max(overlayOpacity ?? 60, 0), 100);

  return (
    <CollapsibleSection title="背景設定">
      <ColorField
        label="背景顏色"
        value={bgColor}
        fallbackHex={bgFallbackHex}
        onChange={(nextHex) => onChange({ bgColor: nextHex })}
      />
      {accentFallbackHex ? (
        <ColorField
          label={accentLabel}
          value={accentColor}
          fallbackHex={accentFallbackHex}
          onChange={(nextHex) => onChange({ accentColor: nextHex })}
        />
      ) : null}
      <ImageUploadField
        imageUrl={bgImageUrl}
        label="背景圖片"
        onUpload={(url) => onChange({ bgImageUrl: url })}
        onRemove={() => onChange({ bgImageUrl: undefined })}
      />
      {bgImageUrl ? (
        <div className="space-y-2.5 pt-1">
          <ToggleRow
            label="圖片遮罩"
            description="提升背景圖上的文字閱讀對比"
            checked={isOverlayVisible}
            onChange={(checked) => onChange({ showOverlay: checked })}
          />
          {isOverlayVisible ? (
            <div className="space-y-2.5 pl-2.5">
              <ColorField
                label="遮罩顏色"
                value={overlayColor}
                fallbackHex={bgColor ?? bgFallbackHex}
                onChange={(nextHex) => onChange({ overlayColor: nextHex })}
              />
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-zinc-600">遮罩透明度</span>
                  <span className="font-mono text-zinc-500">{resolvedOverlayOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={resolvedOverlayOpacity}
                  onChange={(e) => onChange({ overlayOpacity: Number(e.target.value) })}
                  aria-label="遮罩透明度"
                  className="h-1.5 w-full cursor-pointer accent-blue-600"
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </CollapsibleSection>
  );
}

function HeroSettings({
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
    showCtaArrow,
    showImage,
    imagePosition,
    imageAspectRatio,
    imageScale,
    verticalAlign,
    mobileOrder,
    ctaBgColor,
    buttonRadius,
    badgeRadius,
    bgColor,
    bgImageUrl,
    cardRadius,
    contentPosition,
    textAlign,
    showOverlay,
    overlayColor,
    overlayOpacity,
    textStyles,
    enableAnimation,
    animationType,
    imageUrl,
  } = block.props;

  const isFullBg = block.variant === 'full-bg';
  const isSplitRight = block.variant === 'split-right';
  const isCenteredMinimal = block.variant === 'centered-minimal';

  const isBadgeVisible = showBadge !== false && Boolean(badge && badge.trim());
  const isTitleVisible = showTitle !== false;
  const isSubtitleVisible = showSubtitle !== false;
  const isCtaVisible = showCta !== false;
  const isCtaArrowVisible = showCtaArrow !== false;
  const isImageVisible = showImage !== false;
  const isOverlayVisible = showOverlay !== false;
  const resolvedOverlayOpacity = Math.min(Math.max(overlayOpacity ?? 60, 0), 100);
  const resolvedBgImageUrl = isFullBg ? imageUrl : isSplitRight ? bgImageUrl : undefined;
  const resolvedAspectRatio = imageAspectRatio ?? '4/3';
  const update = (patch: Partial<HeroBlock['props']>) => patchProps(block, patch, onUpdate);

  return (
    <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
      <CollapsibleSection title="顯示項目" bordered={false}>
        <ToggleRow
          label="標籤徽章"
          description="主標題上方的膠囊標籤"
          checked={isBadgeVisible}
          onChange={(checked) => {
            if (checked) {
              update({
                showBadge: true,
                badge: badge && badge.trim() ? badge : 'BRAND STUDIO',
              });
            } else {
              update({ showBadge: false });
            }
          }}
        />
        <ToggleRow
          label="主標題"
          description="區塊核心大標題文字"
          checked={isTitleVisible}
          onChange={(checked) => update({ showTitle: checked })}
        />
        <ToggleRow
          label="副標題"
          description="主標題下方的說明文字"
          checked={isSubtitleVisible}
          onChange={(checked) => update({ showSubtitle: checked })}
        />
        <ToggleRow
          label="行動按鈕"
          description="區塊下方的 CTA 按鈕"
          checked={isCtaVisible}
          onChange={(checked) => update({ showCta: checked })}
        />
        {!isFullBg ? (
          <ToggleRow
            label="主視覺圖片"
            description="顯示或隱藏搭配圖片"
            checked={isImageVisible}
            onChange={(checked) => update({ showImage: checked })}
          />
        ) : null}
      </CollapsibleSection>

      <CollapsibleSection title="排版設定">
        {isFullBg ? (
          <AlignmentControl
            label="區塊位置"
            value={contentPosition ?? 'left'}
            onChange={(next) => update({ contentPosition: next })}
          />
        ) : null}
        {isSplitRight && isImageVisible ? (
          <>
            <SegmentedControl
              label="桌面版圖文順序"
              value={imagePosition ?? 'right'}
              options={[
                { value: 'right', label: '左文右圖' },
                { value: 'left', label: '左圖右文' },
              ]}
              onChange={(next) => update({ imagePosition: next })}
            />
            <SegmentedControl
              label="手機版圖文順序"
              value={mobileOrder ?? 'text-first'}
              options={[
                { value: 'text-first', label: '上文下圖' },
                { value: 'media-first', label: '上圖下文' },
              ]}
              onChange={(next) => update({ mobileOrder: next })}
            />
            <VerticalAlignField
              value={verticalAlign}
              onChange={(next) => update({ verticalAlign: next })}
            />
          </>
        ) : null}
        <AlignmentControl
          label="文字對齊"
          value={textAlign ?? (isCenteredMinimal ? 'center' : 'left')}
          showIcons
          onChange={(next) => update({ textAlign: next })}
        />
      </CollapsibleSection>

      {!isFullBg && isImageVisible ? (
        <CollapsibleSection title="圖片設定">
          <ImageUploadField
            imageUrl={imageUrl}
            label="主視覺圖片"
            onUpload={(url) => update({ imageUrl: url })}
            onRemove={() => update({ imageUrl: undefined })}
          />
          {isSplitRight ? (
            <>
              <AspectRatioField
                value={resolvedAspectRatio}
                onChange={(next) => update({ imageAspectRatio: next })}
              />
              <RangeSliderField
                label="圖片大小"
                value={imageScale}
                fallbackValue={100}
                min={40}
                max={100}
                step={5}
                formatValue={(v) => `${v}%`}
                onChange={(next) => update({ imageScale: next })}
              />
            </>
          ) : null}
          <RadiusSliderField
            label="圖片倒角程度"
            value={cardRadius}
            onChange={(next) => update({ cardRadius: next })}
          />
        </CollapsibleSection>
      ) : null}

      {isCtaVisible ? (
        <CollapsibleSection title="按鈕設定">
          <ToggleRow
            label="顯示按鈕箭頭"
            description="在按鈕文字右側顯示箭頭圖示"
            checked={isCtaArrowVisible}
            onChange={(checked) => update({ showCtaArrow: checked })}
          />
          <ColorField
            label="按鈕顏色"
            value={ctaBgColor}
            fallbackHex={isFullBg ? palette.accent : palette.primary}
            onChange={(nextHex) => update({ ctaBgColor: nextHex })}
          />
          <RadiusSliderField
            label="按鈕倒角程度"
            value={buttonRadius}
            allowPill
            onChange={(next) => update({ buttonRadius: next })}
          />
        </CollapsibleSection>
      ) : null}

      {isBadgeVisible ? (
        <CollapsibleSection title="徽章設定">
          <RadiusSliderField
            label="徽章倒角程度"
            value={badgeRadius}
            allowPill
            defaultValue={9999}
            onChange={(next) => update({ badgeRadius: next })}
          />
        </CollapsibleSection>
      ) : null}

      <CollapsibleSection title="背景設定">
        <ColorField
          label="背景顏色"
          value={bgColor}
          fallbackHex={isFullBg ? palette.primary : palette.background}
          onChange={(nextHex) => update({ bgColor: nextHex })}
        />

        {isFullBg ? (
          <ImageUploadField
            imageUrl={imageUrl}
            label="背景圖片"
            onUpload={(url) => update({ imageUrl: url })}
            onRemove={() => update({ imageUrl: undefined })}
          />
        ) : isSplitRight ? (
          <ImageUploadField
            imageUrl={bgImageUrl}
            label="背景圖片"
            onUpload={(url) => update({ bgImageUrl: url })}
            onRemove={() => update({ bgImageUrl: undefined })}
          />
        ) : null}

        {(isFullBg || isSplitRight) && resolvedBgImageUrl ? (
          <div className="space-y-2.5 pt-1">
            <ToggleRow
              label="圖片遮罩"
              description="提升背景圖上的文字閱讀對比"
              checked={isOverlayVisible}
              onChange={(checked) => update({ showOverlay: checked })}
            />

            {isOverlayVisible ? (
              <div className="space-y-2.5 pl-2.5">
                <ColorField
                  label="遮罩顏色"
                  value={overlayColor}
                  fallbackHex={bgColor ?? palette.primary}
                  onChange={(nextHex) => update({ overlayColor: nextHex })}
                />
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-zinc-600">遮罩透明度</span>
                    <span className="font-mono text-zinc-500">{resolvedOverlayOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={resolvedOverlayOpacity}
                    onChange={(e) => update({ overlayOpacity: Number(e.target.value) })}
                    aria-label="遮罩透明度"
                    className="h-1.5 w-full cursor-pointer accent-blue-600"
                  />
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </CollapsibleSection>

      <TextSpacingSection
        textStyles={textStyles}
        roles={[
          ...(isBadgeVisible ? [{ key: 'badge' as const, label: '標籤徽章' }] : []),
          ...(isTitleVisible ? [{ key: 'heading' as const, label: '主標題' }] : []),
          ...(isSubtitleVisible ? [{ key: 'body' as const, label: '副標題' }] : []),
          ...(isCtaVisible ? [{ key: 'cta' as const, label: '行動按鈕' }] : []),
        ]}
        onChange={(patch) => update(patch)}
      />

      <AnimationSettingsSection
        enableAnimation={enableAnimation}
        animationType={animationType}
        onChange={(patch) => update(patch)}
      />
    </div>
  );
}

const BLOCK_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

function validateBlockId(
  candidate: string,
  currentId: string,
  existingIds: string[],
): string | null {
  const trimmed = candidate.trim();
  if (!trimmed) {
    return 'ID 不可為空';
  }
  if (!BLOCK_ID_PATTERN.test(trimmed)) {
    return '不能輸入中文或特殊符號，僅允許英文字母、數字、- 與 _';
  }
  if (trimmed !== currentId && existingIds.includes(trimmed)) {
    return '此 ID 已被其他區塊使用，不得重複';
  }
  return null;
}

function BlockIdField({
  blockId,
  existingBlockIds,
  onCommit,
}: {
  blockId: string;
  existingBlockIds: string[];
  onCommit: (nextId: string) => void;
}) {
  const [draftId, setDraftId] = useState(blockId);

  const trimmed = draftId.trim();
  const isDirty = trimmed !== blockId;
  const error = validateBlockId(draftId, blockId, existingBlockIds);

  const handleCommit = () => {
    if (error || !isDirty) return;
    onCommit(trimmed);
  };

  return (
    <div className="mb-3 border-b border-zinc-100 pb-3">
      <CollapsibleSection title="基本設定" bordered={false}>
        <div className="space-y-1.5">
          <label
            htmlFor={`block-id-input-${blockId}`}
            className="block text-sm font-medium text-zinc-600"
          >
            區塊 ID
          </label>
          <div className="flex items-center gap-1.5">
            <div
              className={`flex min-w-0 flex-1 items-stretch overflow-hidden rounded-lg border transition-colors ${
                error
                  ? 'border-red-400 focus-within:border-red-500'
                  : 'border-zinc-200 focus-within:border-blue-500'
              }`}
            >
              <span
                aria-hidden="true"
                className="flex shrink-0 select-none items-center border-r border-zinc-200 bg-zinc-100 px-2 font-mono text-sm text-zinc-500"
              >
                #
              </span>
              <input
                id={`block-id-input-${blockId}`}
                type="text"
                value={draftId}
                autoComplete="off"
                spellCheck={false}
                placeholder="例如：about-us"
                onChange={(e) => setDraftId(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCommit();
                  } else if (e.key === 'Escape') {
                    e.stopPropagation();
                    setDraftId(blockId);
                  }
                }}
                className="min-w-0 flex-1 bg-white px-2 py-1.5 font-mono text-sm text-zinc-900 outline-none"
              />
            </div>
            {isDirty ? (
              <button
                type="button"
                disabled={Boolean(error)}
                onClick={handleCommit}
                className="shrink-0 cursor-pointer rounded-lg bg-blue-600 px-2.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                套用
              </button>
            ) : null}
          </div>
          {error ? (
            <p className="text-xs text-red-600">{error}</p>
          ) : (
            <p className="text-xs text-zinc-400">不可重複，僅限英文、數字、連字號 (-) 與底線 (_)</p>
          )}
        </div>
      </CollapsibleSection>
    </div>
  );
}

export function BlockSettingsBody({
  block,
  palette,
  existingBlockIds = [],
  showBlockId = true,
  unconstrained = false,
  onUpdate,
}: {
  block: Block;
  palette: ThemePalette;
  existingBlockIds?: string[];
  showBlockId?: boolean;
  unconstrained?: boolean;
  onUpdate: (updater: (current: Block) => Block) => void;
}) {
  const idField = showBlockId ? (
    <BlockIdField
      key={block.id}
      blockId={block.id}
      existingBlockIds={existingBlockIds}
      onCommit={(nextId) => onUpdate((current) => ({ ...current, id: nextId }))}
    />
  ) : null;
  const isLogoMarquee = block.type === 'testimonials' && block.variant === 'logo-marquee';
  const paddingSection = (
    <CollapsibleSection title="邊緣間距">
      {!isLogoMarquee ? (
        <RangeSliderField
          label="水平邊緣間距"
          value={block.props.paddingX}
          fallbackValue={64}
          min={0}
          max={200}
          step={4}
          formatValue={(v) => `${v}px`}
          onChange={(next) => patchProps(block, { paddingX: next }, onUpdate)}
        />
      ) : null}
      <RangeSliderField
        label="垂直邊緣間距"
        value={block.props.paddingY}
        fallbackValue={80}
        min={0}
        max={200}
        step={4}
        formatValue={(v) => `${v}px`}
        onChange={(next) => patchProps(block, { paddingY: next }, onUpdate)}
      />
    </CollapsibleSection>
  );
  const content = <BlockSettingsFields block={block} palette={palette} onUpdate={onUpdate} />;
  return unconstrained ? (
    <div>
      {idField}
      <div className="[&>div]:max-h-none [&>div]:overflow-visible [&>div]:pr-0">
        {content}
        <div className="mt-3">{paddingSection}</div>
      </div>
    </div>
  ) : (
    <>
      {idField}
      {content}
      <div className="mt-3">{paddingSection}</div>
    </>
  );
}

function BlockSettingsFields({
  block,
  palette,
  onUpdate,
}: {
  block: Block;
  palette: ThemePalette;
  onUpdate: (updater: (current: Block) => Block) => void;
}) {
  if (block.type === 'hero') {
    return <HeroSettings block={block} palette={palette} onUpdate={onUpdate} />;
  }

  if (block.type === 'about') {
    const update = (patch: Record<string, unknown>) => patchProps(block, patch, onUpdate);
    const defaultAlign: AlignValue = block.variant === 'image-text-alternating' ? 'center' : 'left';
    return (
      <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
        <CollapsibleSection title="顯示項目" bordered={false}>
          <ToggleRow
            label="區塊標題"
            checked={block.props.showHeading !== false}
            onChange={(checked) => update({ showHeading: checked })}
          />
          <ToggleRow
            label="說明文字"
            checked={block.props.showDescription !== false}
            onChange={(checked) => update({ showDescription: checked })}
          />
          <ToggleRow
            label="內容項目清單"
            checked={block.props.showItems !== false}
            onChange={(checked) => update({ showItems: checked })}
          />
        </CollapsibleSection>
        <CollapsibleSection title="排版設定">
          <AlignmentControl
            label="標題對齊"
            value={block.props.headerAlign ?? defaultAlign}
            showIcons
            onChange={(next) => update({ headerAlign: next })}
          />
          {block.variant === 'image-text-alternating' ? (
            <>
              <SegmentedControl
                label="手機版圖文順序"
                value={block.props.mobileOrder ?? 'media-first'}
                options={[
                  { value: 'text-first', label: '上文下圖' },
                  { value: 'media-first', label: '上圖下文' },
                ]}
                onChange={(next) => update({ mobileOrder: next })}
              />
              <VerticalAlignField
                value={block.props.verticalAlign}
                onChange={(next) => update({ verticalAlign: next })}
              />
            </>
          ) : null}
          <ItemGapField
            label={block.variant === 'story-timeline' ? '項目間距' : '區塊間距'}
            value={block.props.itemGap}
            fallbackValue={block.variant === 'image-text-alternating' ? 48 : 32}
            onChange={(next) => update({ itemGap: next })}
          />
        </CollapsibleSection>
        {block.variant === 'image-text-alternating' ? (
          <CollapsibleSection title="圖片設定">
            <AspectRatioField
              value={block.props.imageAspectRatio ?? '4/3'}
              onChange={(next) => update({ imageAspectRatio: next })}
            />
            <RangeSliderField
              label="圖片大小"
              value={block.props.imageScale}
              fallbackValue={100}
              min={40}
              max={100}
              step={5}
              formatValue={(v) => `${v}%`}
              onChange={(next) => update({ imageScale: next })}
            />
            <RadiusSliderField
              label="圖片倒角程度"
              value={block.props.cardRadius}
              onChange={(next) => update({ cardRadius: next })}
            />
          </CollapsibleSection>
        ) : null}
        <TextSpacingSection
          textStyles={block.props.textStyles}
          roles={[
            ...(block.props.showHeading !== false
              ? [{ key: 'heading' as const, label: '主標題' }]
              : []),
            ...(block.props.showItems !== false
              ? [{ key: 'subheading' as const, label: '項目標題' }]
              : []),
            ...(block.props.showDescription !== false || block.props.showItems !== false
              ? [{ key: 'body' as const, label: '說明' }]
              : []),
          ]}
          onChange={(patch) => update(patch)}
        />
        <BackgroundSettingsSection
          bgColor={block.props.bgColor}
          bgFallbackHex={block.variant === 'story-timeline' ? palette.surface : palette.background}
          bgImageUrl={block.props.bgImageUrl}
          showOverlay={block.props.showOverlay}
          overlayColor={block.props.overlayColor}
          overlayOpacity={block.props.overlayOpacity}
          accentColor={block.props.accentColor}
          accentFallbackHex={palette.accent}
          onChange={update}
        />
        <AnimationSettingsSection
          enableAnimation={block.props.enableAnimation}
          animationType={block.props.animationType}
          onChange={(patch) => update(patch)}
        />
      </div>
    );
  }

  if (block.type === 'services') {
    const update = (patch: Record<string, unknown>) => patchProps(block, patch, onUpdate);
    return (
      <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
        <CollapsibleSection title="顯示項目" bordered={false}>
          <ToggleRow
            label="區塊標題"
            checked={block.props.showHeading !== false}
            onChange={(checked) => update({ showHeading: checked })}
          />
          <ToggleRow
            label="副標題"
            checked={block.props.showSubheading !== false}
            onChange={(checked) => update({ showSubheading: checked })}
          />
          {block.variant !== 'accordion-list' ? (
            <ToggleRow
              label="服務圖示"
              checked={block.props.showIcons !== false}
              onChange={(checked) => update({ showIcons: checked })}
            />
          ) : null}
          {block.variant === 'bento-grid' ? (
            <>
              <ToggleRow
                label="右上角數字"
                checked={block.props.showIndex !== false}
                onChange={(checked) => update({ showIndex: checked })}
              />
              <ToggleRow
                label="首卡強調樣式"
                description="第一張卡片使用深色主題強調"
                checked={block.props.highlightFirst !== false}
                onChange={(checked) => update({ highlightFirst: checked })}
              />
            </>
          ) : null}
        </CollapsibleSection>
        <CollapsibleSection title="排版設定">
          <AlignmentControl
            label="標題對齊"
            value={block.props.headerAlign ?? 'left'}
            showIcons
            onChange={(next) => update({ headerAlign: next })}
          />
          {block.variant === 'card-grid-3' ? (
            <>
              <SegmentedControl
                label="桌面版欄數"
                value={block.props.columns ?? 3}
                options={[
                  { value: 1, label: '1 欄' },
                  { value: 2, label: '2 欄' },
                  { value: 3, label: '3 欄' },
                  { value: 4, label: '4 欄' },
                ]}
                onChange={(next) => update({ columns: next })}
              />
              <SegmentedControl
                label="手機版欄數"
                value={block.props.mobileColumns ?? 1}
                options={[
                  { value: 1, label: '1 欄' },
                  { value: 2, label: '2 欄' },
                ]}
                onChange={(next) => update({ mobileColumns: next })}
              />
            </>
          ) : null}
          {block.variant !== 'accordion-list' ? (
            <>
              <RadiusSliderField
                label="卡片倒角程度"
                value={block.props.cardRadius}
                onChange={(next) => update({ cardRadius: next })}
              />
              <ItemGapField
                label="卡片間距"
                value={block.props.itemGap}
                fallbackValue={block.variant === 'bento-grid' ? 20 : 24}
                onChange={(next) => update({ itemGap: next })}
              />
            </>
          ) : null}
        </CollapsibleSection>
        <TextSpacingSection
          textStyles={block.props.textStyles}
          roles={[
            ...(block.props.showHeading !== false
              ? [{ key: 'heading' as const, label: '主標題' }]
              : []),
            ...(block.variant === 'bento-grid' && block.props.showIndex !== false
              ? [{ key: 'badge' as const, label: '數字', hideLineHeight: true }]
              : []),
            { key: 'subheading' as const, label: '項目標題' },
            { key: 'body' as const, label: '說明' },
          ]}
          onChange={(patch) => update(patch)}
        />
        <BackgroundSettingsSection
          bgColor={block.props.bgColor}
          bgFallbackHex={block.variant === 'bento-grid' ? palette.surface : palette.background}
          bgImageUrl={block.props.bgImageUrl}
          showOverlay={block.props.showOverlay}
          overlayColor={block.props.overlayColor}
          overlayOpacity={block.props.overlayOpacity}
          accentColor={block.props.accentColor}
          accentFallbackHex={palette.accent}
          onChange={update}
        />
        <AnimationSettingsSection
          enableAnimation={block.props.enableAnimation}
          animationType={block.props.animationType}
          onChange={(patch) => update(patch)}
        />
      </div>
    );
  }

  if (block.type === 'stats') {
    const update = (patch: Record<string, unknown>) => patchProps(block, patch, onUpdate);
    return (
      <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
        <CollapsibleSection title="顯示項目" bordered={false}>
          <ToggleRow
            label="區塊標題"
            checked={block.props.showHeading !== false}
            onChange={(checked) => update({ showHeading: checked })}
          />
          {block.variant === 'with-description' ? (
            <ToggleRow
              label="項目說明文字"
              checked={block.props.showDescription !== false}
              onChange={(checked) => update({ showDescription: checked })}
            />
          ) : null}
        </CollapsibleSection>
        <CollapsibleSection title="排版設定">
          <AlignmentControl
            label="標題對齊"
            value={block.props.headerAlign ?? 'center'}
            showIcons
            onChange={(next) => update({ headerAlign: next })}
          />
          {block.variant === 'horizontal-bar' ? (
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-zinc-600">排列方式</span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1">
                {(
                  [
                    { value: 'start', label: '靠左', title: 'justify-content: flex-start' },
                    { value: 'center', label: '置中', title: 'justify-content: center' },
                    { value: 'end', label: '靠右', title: 'justify-content: flex-end' },
                    { value: 'between', label: '兩端', title: 'justify-content: space-between' },
                    { value: 'around', label: '環繞', title: 'justify-content: space-around' },
                    { value: 'evenly', label: '均分', title: 'justify-content: space-evenly' },
                  ] as const
                ).map((opt) => {
                  const active = (block.props.justifyContent ?? 'center') === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      title={opt.title}
                      onClick={() => update({ justifyContent: opt.value })}
                      className={`cursor-pointer rounded-md py-1.5 text-sm font-medium transition-all ${
                        active
                          ? 'bg-white text-zinc-900 shadow-xs'
                          : 'text-zinc-500 hover:text-zinc-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
          <SegmentedControl
            label="桌面版欄數"
            value={block.props.columns ?? 4}
            options={[
              { value: 1, label: '1 欄' },
              { value: 2, label: '2 欄' },
              { value: 3, label: '3 欄' },
              { value: 4, label: '4 欄' },
            ]}
            onChange={(next) => update({ columns: next })}
          />
          <SegmentedControl
            label="手機版欄數"
            value={block.props.mobileColumns ?? (block.variant === 'horizontal-bar' ? 2 : 1)}
            options={[
              { value: 1, label: '1 欄' },
              { value: 2, label: '2 欄' },
            ]}
            onChange={(next) => update({ mobileColumns: next })}
          />
          {block.variant === 'with-description' ? (
            <RadiusSliderField
              label="卡片倒角程度"
              value={block.props.cardRadius}
              onChange={(next) => update({ cardRadius: next })}
            />
          ) : null}
          {block.variant === 'with-description' ? (
            <ItemGapField
              label="卡片間距"
              value={block.props.itemGap}
              fallbackValue={24}
              onChange={(next) => update({ itemGap: next })}
            />
          ) : (
            (() => {
              const currentJustify = block.props.justifyContent ?? 'center';
              const isHorizontalAuto =
                currentJustify === 'between' ||
                currentJustify === 'around' ||
                currentJustify === 'evenly';
              return (
                <>
                  <ItemGapField
                    label="水平間距"
                    value={block.props.itemGapX ?? block.props.itemGap}
                    fallbackValue={48}
                    max={120}
                    step={4}
                    disabled={isHorizontalAuto}
                    disabledHint="由排列方式自動分配"
                    onChange={(next) => update({ itemGapX: next })}
                  />
                  <ItemGapField
                    label="垂直間距"
                    value={block.props.itemGapY ?? block.props.itemGap}
                    fallbackValue={32}
                    max={96}
                    step={4}
                    onChange={(next) => update({ itemGapY: next })}
                  />
                </>
              );
            })()
          )}
        </CollapsibleSection>
        <TextSpacingSection
          textStyles={block.props.textStyles}
          roles={[
            ...(block.props.showHeading !== false
              ? [{ key: 'heading' as const, label: '主標題' }]
              : []),
            { key: 'subheading' as const, label: '數字' },
            { key: 'body' as const, label: '標籤與說明' },
          ]}
          onChange={(patch) => update(patch)}
        />
        <BackgroundSettingsSection
          bgColor={block.props.bgColor}
          bgFallbackHex={block.variant === 'horizontal-bar' ? palette.primary : palette.surface}
          bgImageUrl={block.props.bgImageUrl}
          showOverlay={block.props.showOverlay}
          overlayColor={block.props.overlayColor}
          overlayOpacity={block.props.overlayOpacity}
          accentColor={block.props.accentColor}
          accentFallbackHex={palette.accent}
          accentLabel="數字強調色"
          onChange={update}
        />
        <AnimationSettingsSection
          enableAnimation={block.props.enableAnimation}
          animationType={block.props.animationType}
          onChange={(patch) => update(patch)}
        />
      </div>
    );
  }

  if (block.type === 'portfolio') {
    const update = (patch: Record<string, unknown>) => patchProps(block, patch, onUpdate);
    return (
      <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
        <CollapsibleSection title="顯示項目" bordered={false}>
          <ToggleRow
            label="區塊標題"
            checked={block.props.showHeading !== false}
            onChange={(checked) => update({ showHeading: checked })}
          />
          {block.variant === 'masonry-gallery' ? (
            <ToggleRow
              label="副標題"
              checked={block.props.showSubheading !== false}
              onChange={(checked) => update({ showSubheading: checked })}
            />
          ) : null}
          <ToggleRow
            label="分類標籤"
            checked={block.props.showCategory !== false}
            onChange={(checked) => update({ showCategory: checked })}
          />
          <ToggleRow
            label="作品摘要"
            checked={block.props.showSummary !== false}
            onChange={(checked) => update({ showSummary: checked })}
          />
        </CollapsibleSection>
        <CollapsibleSection title="排版設定">
          <AlignmentControl
            label="標題對齊"
            value={block.props.headerAlign ?? 'left'}
            showIcons
            onChange={(next) => update({ headerAlign: next })}
          />
          {block.variant === 'masonry-gallery' ? (
            <>
              <SegmentedControl
                label="桌面版圖牆欄數"
                value={block.props.columns ?? 3}
                options={[
                  { value: 2, label: '2 欄' },
                  { value: 3, label: '3 欄' },
                ]}
                onChange={(next) => update({ columns: next })}
              />
              <SegmentedControl
                label="手機版圖牆欄數"
                value={block.props.mobileColumns ?? 1}
                options={[
                  { value: 1, label: '1 欄' },
                  { value: 2, label: '2 欄' },
                ]}
                onChange={(next) => update({ mobileColumns: next })}
              />
            </>
          ) : null}
          {block.variant === 'masonry-gallery' ? (
            <ItemGapField
              label="卡片間距"
              value={block.props.itemGap}
              fallbackValue={24}
              onChange={(next) => update({ itemGap: next })}
            />
          ) : null}
        </CollapsibleSection>
        <CollapsibleSection title="圖片設定">
          <AspectRatioField
            value={block.props.imageAspectRatio}
            onChange={(next) => update({ imageAspectRatio: next })}
          />
          <RadiusSliderField
            label="卡片與圖片倒角程度"
            value={block.props.cardRadius}
            onChange={(next) => update({ cardRadius: next })}
          />
        </CollapsibleSection>
        {block.variant === 'featured-slider' ? (
          <CollapsibleSection title="按鈕設定">
            <RadiusSliderField
              label="切換按鈕倒角程度"
              value={block.props.buttonRadius}
              allowPill
              onChange={(next) => update({ buttonRadius: next })}
            />
          </CollapsibleSection>
        ) : null}
        <TextSpacingSection
          textStyles={block.props.textStyles}
          roles={[
            ...(block.props.showHeading !== false
              ? [{ key: 'heading' as const, label: '主標題' }]
              : []),
            { key: 'subheading' as const, label: '作品標題' },
            { key: 'body' as const, label: '副標題／摘要' },
          ]}
          onChange={(patch) => update(patch)}
        />
        <BackgroundSettingsSection
          bgColor={block.props.bgColor}
          bgFallbackHex={block.variant === 'featured-slider' ? palette.surface : palette.background}
          bgImageUrl={block.props.bgImageUrl}
          showOverlay={block.props.showOverlay}
          overlayColor={block.props.overlayColor}
          overlayOpacity={block.props.overlayOpacity}
          accentColor={block.props.accentColor}
          accentFallbackHex={palette.accent}
          onChange={update}
        />
        <AnimationSettingsSection
          enableAnimation={block.props.enableAnimation}
          animationType={block.props.animationType}
          onChange={(patch) => update(patch)}
        />
      </div>
    );
  }

  if (block.type === 'testimonials') {
    const update = (patch: Record<string, unknown>) => patchProps(block, patch, onUpdate);
    return (
      <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
        <CollapsibleSection title="顯示項目" bordered={false}>
          <ToggleRow
            label="區塊標題"
            checked={block.props.showHeading !== false}
            onChange={(checked) => update({ showHeading: checked })}
          />
          {block.variant === 'quote-cards' ? (
            <ToggleRow
              label="引號圖示"
              checked={block.props.showIcons !== false}
              onChange={(checked) => update({ showIcons: checked })}
            />
          ) : null}
          <ToggleRow
            label="職稱／副標"
            checked={block.props.showRole !== false}
            onChange={(checked) => update({ showRole: checked })}
          />
        </CollapsibleSection>
        <CollapsibleSection title="排版設定">
          <AlignmentControl
            label="標題對齊"
            value={block.props.headerAlign ?? 'center'}
            showIcons
            onChange={(next) => update({ headerAlign: next })}
          />
          {block.variant === 'quote-cards' ? (
            <>
              <SegmentedControl
                label="桌面版欄數"
                value={block.props.columns ?? 3}
                options={[
                  { value: 2, label: '2 欄' },
                  { value: 3, label: '3 欄' },
                ]}
                onChange={(next) => update({ columns: next })}
              />
              <SegmentedControl
                label="手機版欄數"
                value={block.props.mobileColumns ?? 1}
                options={[
                  { value: 1, label: '1 欄' },
                  { value: 2, label: '2 欄' },
                ]}
                onChange={(next) => update({ mobileColumns: next })}
              />
            </>
          ) : null}
          <RadiusSliderField
            label="卡片倒角程度"
            value={block.props.cardRadius}
            onChange={(next) => update({ cardRadius: next })}
          />
          <ItemGapField
            label="卡片間距"
            value={block.props.itemGap}
            fallbackValue={24}
            onChange={(next) => update({ itemGap: next })}
          />
        </CollapsibleSection>
        <TextSpacingSection
          textStyles={block.props.textStyles}
          roles={[
            ...(block.props.showHeading !== false
              ? [{ key: 'heading' as const, label: '主標題' }]
              : []),
            { key: 'body' as const, label: '見證內文' },
          ]}
          onChange={(patch) => update(patch)}
        />
        <BackgroundSettingsSection
          bgColor={block.props.bgColor}
          bgFallbackHex={block.variant === 'quote-cards' ? palette.surface : palette.background}
          bgImageUrl={block.props.bgImageUrl}
          showOverlay={block.props.showOverlay}
          overlayColor={block.props.overlayColor}
          overlayOpacity={block.props.overlayOpacity}
          accentColor={block.props.accentColor}
          accentFallbackHex={palette.accent}
          onChange={update}
        />
        {block.variant !== 'logo-marquee' ? (
          <AnimationSettingsSection
            enableAnimation={block.props.enableAnimation}
            animationType={block.props.animationType}
            onChange={(patch) => update(patch)}
          />
        ) : null}
      </div>
    );
  }

  if (block.type === 'faq') {
    const update = (patch: Record<string, unknown>) => patchProps(block, patch, onUpdate);
    const defaultAlign: AlignValue = block.variant === 'single-column' ? 'center' : 'left';
    return (
      <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
        <CollapsibleSection title="顯示項目" bordered={false}>
          <ToggleRow
            label="區塊標題"
            checked={block.props.showHeading !== false}
            onChange={(checked) => update({ showHeading: checked })}
          />
          {block.variant === 'two-column-split' ? (
            <ToggleRow
              label="說明文字"
              checked={block.props.showDescription !== false}
              onChange={(checked) => update({ showDescription: checked })}
            />
          ) : null}
        </CollapsibleSection>
        <CollapsibleSection title="排版設定">
          <AlignmentControl
            label="標題對齊"
            value={block.props.headerAlign ?? defaultAlign}
            showIcons
            onChange={(next) => update({ headerAlign: next })}
          />
          {block.variant === 'two-column-split' ? (
            <VerticalAlignField
              value={block.props.verticalAlign}
              onChange={(next) => update({ verticalAlign: next })}
            />
          ) : null}
          <RadiusSliderField
            label="問答卡片倒角程度"
            value={block.props.cardRadius}
            onChange={(next) => update({ cardRadius: next })}
          />
          <ItemGapField
            label="卡片間距"
            value={block.props.itemGap}
            fallbackValue={12}
            onChange={(next) => update({ itemGap: next })}
          />
        </CollapsibleSection>
        <TextSpacingSection
          textStyles={block.props.textStyles}
          roles={[
            ...(block.props.showHeading !== false
              ? [{ key: 'heading' as const, label: '主標題' }]
              : []),
            { key: 'body' as const, label: '問答內容' },
          ]}
          onChange={(patch) => update(patch)}
        />
        <BackgroundSettingsSection
          bgColor={block.props.bgColor}
          bgFallbackHex={palette.background}
          bgImageUrl={block.props.bgImageUrl}
          showOverlay={block.props.showOverlay}
          overlayColor={block.props.overlayColor}
          overlayOpacity={block.props.overlayOpacity}
          accentColor={block.props.accentColor}
          accentFallbackHex={palette.accent}
          onChange={update}
        />
        <AnimationSettingsSection
          enableAnimation={block.props.enableAnimation}
          animationType={block.props.animationType}
          onChange={(patch) => update(patch)}
        />
      </div>
    );
  }

  // contact
  const update = (patch: Record<string, unknown>) => patchProps(block, patch, onUpdate);
  const isCenteredCta = block.variant === 'centered-cta';
  return (
    <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-0.5">
      <CollapsibleSection title="顯示項目" bordered={false}>
        <ToggleRow
          label="區塊標題"
          checked={block.props.showHeading !== false}
          onChange={(checked) => update({ showHeading: checked })}
        />
        <ToggleRow
          label="說明文字"
          checked={block.props.showDescription !== false}
          onChange={(checked) => update({ showDescription: checked })}
        />
        <ToggleRow
          label="聯絡資訊"
          description="Email、電話與地址"
          checked={block.props.showContactInfo !== false}
          onChange={(checked) => update({ showContactInfo: checked })}
        />
        {isCenteredCta ? (
          <ToggleRow
            label="行動按鈕"
            checked={block.props.showCta !== false}
            onChange={(checked) => update({ showCta: checked })}
          />
        ) : null}
      </CollapsibleSection>
      <CollapsibleSection title="排版設定">
        <AlignmentControl
          label="文字對齊"
          value={block.props.headerAlign ?? (isCenteredCta ? 'center' : 'left')}
          showIcons
          onChange={(next) => update({ headerAlign: next })}
        />
        {!isCenteredCta ? (
          <>
            <VerticalAlignField
              value={block.props.verticalAlign}
              onChange={(next) => update({ verticalAlign: next })}
            />
            <RadiusSliderField
              label="表單卡片倒角程度"
              value={block.props.cardRadius}
              onChange={(next) => update({ cardRadius: next })}
            />
          </>
        ) : null}
      </CollapsibleSection>
      {!isCenteredCta || block.props.showCta !== false ? (
        <CollapsibleSection title="按鈕設定">
          <ToggleRow
            label="顯示按鈕箭頭"
            description="在按鈕文字右側顯示箭頭圖示"
            checked={block.props.showCtaArrow !== false}
            onChange={(checked) => update({ showCtaArrow: checked })}
          />
          <ColorField
            label="按鈕顏色"
            value={block.props.ctaBgColor}
            fallbackHex={isCenteredCta ? palette.accent : palette.primary}
            onChange={(nextHex) => update({ ctaBgColor: nextHex })}
          />
          <RadiusSliderField
            label="按鈕倒角程度"
            value={block.props.buttonRadius}
            allowPill
            onChange={(next) => update({ buttonRadius: next })}
          />
        </CollapsibleSection>
      ) : null}
      <BackgroundSettingsSection
        bgColor={block.props.bgColor}
        bgFallbackHex={isCenteredCta ? palette.primary : palette.surface}
        bgImageUrl={block.props.bgImageUrl}
        showOverlay={block.props.showOverlay}
        overlayColor={block.props.overlayColor}
        overlayOpacity={block.props.overlayOpacity}
        accentColor={block.props.accentColor}
        accentFallbackHex={palette.accent}
        onChange={update}
      />
      <TextSpacingSection
        textStyles={block.props.textStyles}
        roles={[
          ...(block.props.showHeading !== false
            ? [{ key: 'heading' as const, label: '主標題' }]
            : []),
          { key: 'body' as const, label: '說明' },
          ...(isCenteredCta && block.props.showCta !== false
            ? [{ key: 'cta' as const, label: '行動按鈕' }]
            : []),
        ]}
        onChange={(patch) => update(patch)}
      />
      <AnimationSettingsSection
        enableAnimation={block.props.enableAnimation}
        animationType={block.props.animationType}
        onChange={(patch) => update(patch)}
      />
    </div>
  );
}

export function BlockSettingsPopover({
  block,
  palette,
  existingBlockIds = [],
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
      className="absolute right-3 top-12 z-40 w-[340px] cursor-default rounded-xl border border-zinc-200 bg-white p-3.5 text-zinc-900 shadow-2xl"
    >
      <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-2">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-zinc-900">
            {BLOCK_LABELS[block.type]} · {getVariantLabel(block.variant)}
          </p>
          <p className="text-sm text-zinc-500">區塊細調設定</p>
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

      <BlockSettingsBody
        block={block}
        palette={palette}
        existingBlockIds={existingBlockIds}
        onUpdate={onUpdate}
      />

      {onReset ? (
        <div className="mt-3 flex items-center justify-end border-t border-zinc-100 pt-2.5">
          <button
            type="button"
            disabled={!canReset}
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>恢復預設設定</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
