'use client';

import { useEffect, useRef, useState } from 'react';

import { Check, ChevronDown, Plus, Save, Trash2, Type } from 'lucide-react';

import type { CustomTypography, FontFamilyKey, TypographyPreset } from '@/lib/schemas';
import { FONT_FAMILY_STACK_MAP } from '@/lib/utils/theme-vars';
import { useEditorStore } from '@/store/useEditorStore';

interface FontPresetOption {
  id: string;
  basePreset?: TypographyPreset;
  label: string;
  shortLabel: string;
  description: string;
  config: CustomTypography;
}

const CUSTOM_FONTS_STORAGE_KEY = 'ai_cms_custom_font_presets';

const BUILTIN_FONT_PRESETS: readonly FontPresetOption[] = [
  {
    id: 'builtin-modern-sans',
    basePreset: 'modern-sans',
    label: '現代無襯線',
    shortLabel: '現代',
    description: 'Inter + Noto Sans TC（內外皆無襯線）',
    config: {
      headingFont: 'inter-sans-tc',
      bodyFont: 'inter-sans-tc',
      headingWeight: '700',
      headingTracking: '-0.01em',
      bodyWeight: '400',
      bodyTracking: '0em',
    },
  },
  {
    id: 'builtin-elegant-serif',
    basePreset: 'elegant-serif',
    label: '優雅襯線',
    shortLabel: '襯線',
    description: 'Playfair + Noto Serif TC 標題，搭配無襯線內文',
    config: {
      headingFont: 'playfair-serif-tc',
      bodyFont: 'inter-sans-tc',
      headingWeight: '600',
      headingTracking: '0.02em',
      bodyWeight: '400',
      bodyTracking: '0em',
    },
  },
  {
    id: 'builtin-bold-editorial',
    basePreset: 'bold-editorial',
    label: '雜誌編輯風',
    shortLabel: '編輯風',
    description: 'Space Grotesk + Noto Sans TC 特粗標題',
    config: {
      headingFont: 'space-sans-tc',
      bodyFont: 'inter-sans-tc',
      headingWeight: '800',
      headingTracking: '-0.03em',
      bodyWeight: '400',
      bodyTracking: '0em',
    },
  },
];

const FONT_FAMILY_OPTIONS: Array<{ key: FontFamilyKey; label: string }> = [
  { key: 'inter-sans-tc', label: 'Inter + 黑體（現代）' },
  { key: 'playfair-serif-tc', label: 'Playfair + 明體（襯線）' },
  { key: 'space-sans-tc', label: 'Space Grotesk + 黑體（編輯）' },
  { key: 'noto-sans-tc', label: 'Noto Sans TC（純黑體）' },
  { key: 'noto-serif-tc', label: 'Noto Serif TC（純明體）' },
];

const WEIGHT_OPTIONS: Array<{ value: CustomTypography['headingWeight']; label: string }> = [
  { value: '400', label: '標準 400' },
  { value: '500', label: '中細 500' },
  { value: '600', label: '中粗 600' },
  { value: '700', label: '粗體 700' },
  { value: '800', label: '特粗 800' },
];

const TRACKING_OPTIONS: Array<{ value: CustomTypography['headingTracking']; label: string }> = [
  { value: '-0.03em', label: '緊湊' },
  { value: '-0.01em', label: '略緊' },
  { value: '0em', label: '標準' },
  { value: '0.02em', label: '微寬' },
  { value: '0.06em', label: '寬鬆' },
];

function isSameConfig(a: CustomTypography, b: CustomTypography): boolean {
  return (
    a.headingFont === b.headingFont &&
    a.bodyFont === b.bodyFont &&
    a.headingWeight === b.headingWeight &&
    a.headingTracking === b.headingTracking &&
    (a.bodyWeight ?? '400') === (b.bodyWeight ?? '400') &&
    (a.bodyTracking ?? '0em') === (b.bodyTracking ?? '0em')
  );
}

function getEffectiveConfig(
  typography: TypographyPreset,
  customTypography?: CustomTypography,
): CustomTypography {
  if (customTypography) return customTypography;
  const matched = BUILTIN_FONT_PRESETS.find((item) => item.basePreset === typography);
  return matched ? matched.config : BUILTIN_FONT_PRESETS[0].config;
}

function loadSavedFontPresets(): FontPresetOption[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_FONTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FontPresetOption =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as FontPresetOption).id === 'string' &&
        typeof (item as FontPresetOption).label === 'string' &&
        Boolean((item as FontPresetOption).config?.headingFont),
    );
  } catch {
    return [];
  }
}

function persistSavedFontPresets(presets: FontPresetOption[]) {
  try {
    window.localStorage.setItem(CUSTOM_FONTS_STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // 忽略本機儲存空間限制
  }
}

export function ThemeFontPopover() {
  const typography = useEditorStore((s) => s.site.theme.typography);
  const customTypography = useEditorStore((s) => s.site.theme.customTypography);
  const updateTheme = useEditorStore((s) => s.updateTheme);

  const currentConfig = getEffectiveConfig(typography, customTypography);

  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<CustomTypography>(currentConfig);
  const [customPresets, setCustomPresets] = useState<FontPresetOption[]>([]);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [presetName, setPresetName] = useState('');
  const menuRef = useRef<HTMLDivElement | null>(null);

  const allPresets = [...BUILTIN_FONT_PRESETS, ...customPresets];
  const resolvedActivePresetId =
    activePresetId &&
    allPresets.some((p) => p.id === activePresetId && isSameConfig(currentConfig, p.config))
      ? activePresetId
      : (allPresets.find((p) =>
          customTypography
            ? !p.basePreset && isSameConfig(customTypography, p.config)
            : p.basePreset === typography,
        )?.id ?? null);
  const activeCustomPreset = customPresets.find((p) => p.id === resolvedActivePresetId) ?? null;
  const isCustomPresetDirty = Boolean(
    activeCustomPreset && !isSameConfig(draft, activeCustomPreset.config),
  );
  const hasCustomChanges = !isSameConfig(draft, currentConfig);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setDraft(currentConfig);
        setCustomPresets(loadSavedFontPresets());
      }
      return next;
    });
  };

  const handleApplyPreset = (preset: FontPresetOption) => {
    setDraft(preset.config);
    setActivePresetId(preset.id);
    if (preset.basePreset) {
      updateTheme({ typography: preset.basePreset, customTypography: undefined });
    } else {
      updateTheme({ customTypography: preset.config });
    }
  };

  const handleSaveAsPreset = () => {
    const label = presetName.trim() || `自訂字體 ${customPresets.length + 1}`;
    const newPreset: FontPresetOption = {
      id: `custom_font_${Date.now()}`,
      label,
      shortLabel: label.slice(0, 4),
      description: '自訂字體組合',
      config: { ...draft },
    };
    const next = [...customPresets, newPreset];
    setCustomPresets(next);
    persistSavedFontPresets(next);
    setActivePresetId(newPreset.id);
    setPresetName('');
    updateTheme({ customTypography: draft });
  };

  const handleUpdateCustomPreset = () => {
    if (!activeCustomPreset) return;
    const next = customPresets.map((p) =>
      p.id === activeCustomPreset.id ? { ...p, config: { ...draft } } : p,
    );
    setCustomPresets(next);
    persistSavedFontPresets(next);
    setActivePresetId(activeCustomPreset.id);
    updateTheme({ customTypography: draft });
  };

  const handleDeletePreset = (id: string) => {
    const next = customPresets.filter((p) => p.id !== id);
    setCustomPresets(next);
    persistSavedFontPresets(next);
    if (activePresetId === id) {
      setActivePresetId(null);
    }
  };

  const handleApplyCustom = () => {
    setActivePresetId(null);
    updateTheme({ customTypography: draft });
    setIsOpen(false);
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="切換全站字體風格或自訂字體組合"
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
          isOpen
            ? 'border-zinc-900 bg-zinc-900 text-white'
            : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-white'
        }`}
      >
        <Type className="h-3.5 w-3.5" />
        <span className="hidden md:inline">字體</span>
        <ChevronDown className={`h-3.5 w-3.5 ${isOpen ? 'text-zinc-300' : 'text-zinc-400'}`} />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="全站字體風格設定"
          className="absolute right-0 top-full z-50 mt-1.5 max-h-[80vh] w-80 overflow-y-auto rounded-xl border border-zinc-200 bg-white p-3 text-zinc-900 shadow-xl"
        >
          <p className="mb-2 text-[11px] font-semibold text-zinc-500">精選字體組合</p>
          <div className="space-y-1.5">
            {BUILTIN_FONT_PRESETS.map((preset) => {
              const active = resolvedActivePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`flex w-full cursor-pointer items-start justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-all ${
                    active
                      ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/30'
                      : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className="text-sm leading-snug text-zinc-900"
                      style={{
                        fontFamily: FONT_FAMILY_STACK_MAP[preset.config.headingFont],
                        fontWeight: Number(preset.config.headingWeight),
                        letterSpacing: preset.config.headingTracking,
                      }}
                    >
                      Aa 永字 · {preset.label}
                    </p>
                    <p
                      className="mt-0.5 text-[11px] leading-snug text-zinc-500"
                      style={{ fontFamily: FONT_FAMILY_STACK_MAP[preset.config.bodyFont] }}
                    >
                      {preset.description}
                    </p>
                  </div>
                  {active && <Check className="mt-1 h-4 w-4 shrink-0 text-blue-600" />}
                </button>
              );
            })}
          </div>

          {customPresets.length > 0 && (
            <div className="mt-3 border-t border-zinc-100 pt-2.5">
              <p className="mb-2 text-[11px] font-semibold text-zinc-500">我的字體方案</p>
              <div className="space-y-1.5">
                {customPresets.map((preset) => {
                  const active = resolvedActivePresetId === preset.id;
                  return (
                    <div
                      key={preset.id}
                      className={`group/preset flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-all ${
                        active
                          ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/30'
                          : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <p
                          className="truncate text-sm leading-snug text-zinc-900"
                          style={{
                            fontFamily: FONT_FAMILY_STACK_MAP[preset.config.headingFont],
                            fontWeight: Number(preset.config.headingWeight),
                            letterSpacing: preset.config.headingTracking,
                          }}
                        >
                          Aa · {preset.label}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePreset(preset.id)}
                        title={`刪除「${preset.label}」`}
                        aria-label={`刪除字體方案 ${preset.label}`}
                        className="shrink-0 cursor-pointer rounded p-1 text-zinc-400 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-600 group-hover/preset:opacity-100 focus:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-3 border-t border-zinc-100 pt-3">
            <p className="mb-2 text-[11px] font-semibold text-zinc-500">自訂字體組合</p>

            {/* Live preview */}
            <div className="mb-2.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
              <p
                className="text-sm text-zinc-900"
                style={{
                  fontFamily: FONT_FAMILY_STACK_MAP[draft.headingFont],
                  fontWeight: Number(draft.headingWeight),
                  letterSpacing: draft.headingTracking,
                }}
              >
                標題預覽 Heading Style
              </p>
              <p
                className="mt-0.5 text-[11px] text-zinc-600"
                style={{
                  fontFamily: FONT_FAMILY_STACK_MAP[draft.bodyFont],
                  fontWeight: Number(draft.bodyWeight ?? '400'),
                  letterSpacing: draft.bodyTracking ?? '0em',
                }}
              >
                內文字體預覽，兼顧中英文閱讀體驗。
              </p>
            </div>

            <div className="space-y-2.5">
              {/* 標題設定區塊 */}
              <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-2.5">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-600">
                  標題
                </p>
                <div className="space-y-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] font-medium text-zinc-500">字體</span>
                    <select
                      value={draft.headingFont}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          headingFont: e.target.value as FontFamilyKey,
                        }))
                      }
                      className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-800 outline-none focus:border-blue-500"
                    >
                      {FONT_FAMILY_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-medium text-zinc-500">字重</span>
                      <select
                        value={draft.headingWeight}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            headingWeight: e.target.value as CustomTypography['headingWeight'],
                          }))
                        }
                        className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-800 outline-none focus:border-blue-500"
                      >
                        {WEIGHT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-medium text-zinc-500">字距</span>
                      <select
                        value={draft.headingTracking}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            headingTracking: e.target.value as CustomTypography['headingTracking'],
                          }))
                        }
                        className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-800 outline-none focus:border-blue-500"
                      >
                        {TRACKING_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              </div>

              {/* 內文設定區塊 */}
              <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-2.5">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-600">
                  內文
                </p>
                <div className="space-y-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] font-medium text-zinc-500">字體</span>
                    <select
                      value={draft.bodyFont}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          bodyFont: e.target.value as FontFamilyKey,
                        }))
                      }
                      className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-800 outline-none focus:border-blue-500"
                    >
                      {FONT_FAMILY_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-medium text-zinc-500">字重</span>
                      <select
                        value={draft.bodyWeight ?? '400'}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            bodyWeight: e.target.value as CustomTypography['bodyWeight'],
                          }))
                        }
                        className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-800 outline-none focus:border-blue-500"
                      >
                        {WEIGHT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-medium text-zinc-500">字距</span>
                      <select
                        value={draft.bodyTracking ?? '0em'}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            bodyTracking: e.target.value as CustomTypography['bodyTracking'],
                          }))
                        }
                        className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-800 outline-none focus:border-blue-500"
                      >
                        {TRACKING_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveAsPreset();
                  }
                }}
                placeholder="輸入方案名稱（例：雜誌明體）"
                aria-label="自訂字體方案名稱"
                className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-800 outline-none transition-colors focus:border-blue-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={handleSaveAsPreset}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:border-indigo-300 hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>存成方案</span>
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-end gap-1.5">
              {isCustomPresetDirty && activeCustomPreset && (
                <button
                  type="button"
                  onClick={handleUpdateCustomPreset}
                  className="mr-auto inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>儲存「{activeCustomPreset.label}」</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="cursor-pointer rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
              >
                關閉
              </button>
              <button
                type="button"
                disabled={!hasCustomChanges}
                onClick={handleApplyCustom}
                className="cursor-pointer rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                套用自訂字體
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
