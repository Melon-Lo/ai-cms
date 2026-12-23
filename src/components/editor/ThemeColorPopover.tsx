'use client';

import { useEffect, useRef, useState } from 'react';

import { Check, ChevronDown, Palette, Plus, Save, Trash2 } from 'lucide-react';

import type { ThemePalette } from '@/lib/schemas';
import { useEditorStore } from '@/store/useEditorStore';

interface PalettePreset {
  id: string;
  label: string;
  palette: ThemePalette;
}

const CUSTOM_PALETTES_STORAGE_KEY = 'ai_cms_custom_palettes';

function loadSavedPalettes(): PalettePreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_PALETTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PalettePreset =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as PalettePreset).id === 'string' &&
        typeof (item as PalettePreset).label === 'string' &&
        Boolean((item as PalettePreset).palette) &&
        typeof (item as PalettePreset).palette.primary === 'string',
    );
  } catch {
    return [];
  }
}

function persistSavedPalettes(presets: PalettePreset[]) {
  try {
    window.localStorage.setItem(CUSTOM_PALETTES_STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // 忽略本機儲存空間限制
  }
}

const PALETTE_PRESETS: readonly PalettePreset[] = [
  {
    id: 'roastery-warm',
    label: '經典暖棕',
    palette: {
      primary: '#2C1E16',
      accent: '#C07A3E',
      background: '#FAF6F0',
      surface: '#F0E8DC',
      text: '#1F1611',
      mutedText: '#6E5B4E',
    },
  },
  {
    id: 'ocean-indigo',
    label: '深海靛藍',
    palette: {
      primary: '#1E293B',
      accent: '#4F46E5',
      background: '#F8FAFC',
      surface: '#EEF2F7',
      text: '#0F172A',
      mutedText: '#64748B',
    },
  },
  {
    id: 'forest-sage',
    label: '森林苔綠',
    palette: {
      primary: '#1C352D',
      accent: '#C27D38',
      background: '#F6F7F4',
      surface: '#E9EFEA',
      text: '#172620',
      mutedText: '#556B62',
    },
  },
  {
    id: 'rose-linen',
    label: '玫瑰奶茶',
    palette: {
      primary: '#5A383E',
      accent: '#C96A7A',
      background: '#FCF8F7',
      surface: '#F5EAE8',
      text: '#2B1B1E',
      mutedText: '#7D6368',
    },
  },
  {
    id: 'minimal-mono',
    label: '極簡黑白',
    palette: {
      primary: '#18181B',
      accent: '#3F3F46',
      background: '#FFFFFF',
      surface: '#F4F4F5',
      text: '#09090B',
      mutedText: '#71717A',
    },
  },
  {
    id: 'amber-studio',
    label: '夕陽琥珀',
    palette: {
      primary: '#1E2A38',
      accent: '#D97706',
      background: '#FFFDF8',
      surface: '#FBF3E4',
      text: '#18212C',
      mutedText: '#646F7D',
    },
  },
];

const PALETTE_FIELDS: Array<{ key: keyof ThemePalette; label: string }> = [
  { key: 'primary', label: '主色' },
  { key: 'accent', label: '強調色' },
  { key: 'background', label: '頁面背景' },
  { key: 'surface', label: '區塊底色' },
  { key: 'text', label: '主要文字' },
  { key: 'mutedText', label: '次要文字' },
];

function isSamePalette(a: ThemePalette, b: ThemePalette): boolean {
  return (
    a.primary.toLowerCase() === b.primary.toLowerCase() &&
    a.accent.toLowerCase() === b.accent.toLowerCase() &&
    a.background.toLowerCase() === b.background.toLowerCase() &&
    a.surface.toLowerCase() === b.surface.toLowerCase() &&
    a.text.toLowerCase() === b.text.toLowerCase() &&
    a.mutedText.toLowerCase() === b.mutedText.toLowerCase()
  );
}

export function ThemeColorPopover() {
  const palette = useEditorStore((s) => s.site.theme.palette);
  const updateTheme = useEditorStore((s) => s.updateTheme);

  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<ThemePalette>(palette);
  const [customPresets, setCustomPresets] = useState<PalettePreset[]>([]);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [presetName, setPresetName] = useState('');
  const menuRef = useRef<HTMLDivElement | null>(null);

  const allPresets = [...PALETTE_PRESETS, ...customPresets];
  const resolvedActivePresetId =
    activePresetId &&
    allPresets.some((p) => p.id === activePresetId && isSamePalette(palette, p.palette))
      ? activePresetId
      : (allPresets.find((p) => isSamePalette(palette, p.palette))?.id ?? null);
  const activeCustomPreset = customPresets.find((p) => p.id === resolvedActivePresetId) ?? null;
  const isCustomPresetDirty = Boolean(
    activeCustomPreset && !isSamePalette(draft, activeCustomPreset.palette),
  );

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
        setDraft(palette);
        setCustomPresets(loadSavedPalettes());
      }
      return next;
    });
  };

  const handleApplyPreset = (preset: PalettePreset) => {
    setDraft(preset.palette);
    setActivePresetId(preset.id);
    updateTheme({ palette: preset.palette });
  };

  const handleSaveAsPreset = () => {
    const label = presetName.trim() || `自訂配色 ${customPresets.length + 1}`;
    const newPreset: PalettePreset = {
      id: `custom_${Date.now()}`,
      label,
      palette: { ...draft },
    };
    const next = [...customPresets, newPreset];
    setCustomPresets(next);
    persistSavedPalettes(next);
    setActivePresetId(newPreset.id);
    setPresetName('');
    updateTheme({ palette: draft });
  };

  const handleDeletePreset = (id: string) => {
    const next = customPresets.filter((p) => p.id !== id);
    setCustomPresets(next);
    persistSavedPalettes(next);
    if (activePresetId === id) {
      setActivePresetId(null);
    }
  };

  const handleUpdateCustomPreset = () => {
    if (!activeCustomPreset) return;
    const next = customPresets.map((p) =>
      p.id === activeCustomPreset.id ? { ...p, palette: { ...draft } } : p,
    );
    setCustomPresets(next);
    persistSavedPalettes(next);
    setActivePresetId(activeCustomPreset.id);
    updateTheme({ palette: draft });
  };

  const handleDraftChange = (key: keyof ThemePalette, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyCustom = () => {
    setActivePresetId(null);
    updateTheme({ palette: draft });
    setIsOpen(false);
  };

  const hasCustomChanges = !isSamePalette(draft, palette);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="切換全站顏色風格或自訂配色"
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors ${
          isOpen
            ? 'border-zinc-900 bg-zinc-900 text-white'
            : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-white'
        }`}
      >
        <Palette className="h-3.5 w-3.5" />
        <span className="hidden md:inline">配色</span>
        <span className="flex items-center -space-x-1">
          <span
            className="h-3 w-3 rounded-full ring-1 ring-white"
            style={{ backgroundColor: palette.primary }}
          />
          <span
            className="h-3 w-3 rounded-full ring-1 ring-white"
            style={{ backgroundColor: palette.accent }}
          />
        </span>
        <ChevronDown className={`h-3.5 w-3.5 ${isOpen ? 'text-zinc-300' : 'text-zinc-400'}`} />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="全站顏色風格設定"
          className="absolute right-0 top-full z-50 mt-1.5 w-[380px] rounded-xl border border-zinc-200 bg-white p-3 text-zinc-900 shadow-xl"
        >
          <p className="mb-2 text-[15px] font-semibold text-zinc-700">精選配色方案</p>
          <div className="grid grid-cols-2 gap-1.5">
            {PALETTE_PRESETS.map((preset) => {
              const active = resolvedActivePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-all ${
                    active
                      ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/30'
                      : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-zinc-900">
                      {preset.label}
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.palette.primary }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.palette.accent }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.palette.background }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.palette.surface }}
                      />
                    </div>
                  </div>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
                </button>
              );
            })}
          </div>

          {customPresets.length > 0 && (
            <div className="mt-3 border-t border-zinc-100 pt-2.5">
              <p className="mb-2 text-[15px] font-semibold text-zinc-700">我的配色方案</p>
              <div className="grid grid-cols-2 gap-1.5">
                {customPresets.map((preset) => {
                  const active = resolvedActivePresetId === preset.id;
                  return (
                    <div
                      key={preset.id}
                      className={`group/preset relative flex items-center justify-between gap-1 rounded-lg border px-2.5 py-2 transition-all ${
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
                        <p className="truncate text-[15px] font-semibold text-zinc-900">
                          {preset.label}
                        </p>
                        <div className="mt-1 flex items-center gap-1">
                          <span
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: preset.palette.primary }}
                          />
                          <span
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: preset.palette.accent }}
                          />
                          <span
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: preset.palette.background }}
                          />
                          <span
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: preset.palette.surface }}
                          />
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePreset(preset.id)}
                        title={`刪除「${preset.label}」`}
                        aria-label={`刪除配色方案 ${preset.label}`}
                        className="shrink-0 cursor-pointer rounded p-1 text-zinc-400 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-600 group-hover/preset:opacity-100 focus:opacity-100"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-3 border-t border-zinc-100 pt-3">
            <p className="mb-2 text-[15px] font-semibold text-zinc-700">自訂全站顏色</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2">
              {PALETTE_FIELDS.map(({ key, label }) => {
                const value = draft[key];
                const hexBody = value.replace(/^#/, '').slice(0, 6);
                const pickerValue = /^[0-9a-fA-F]{6}$/.test(hexBody) ? `#${hexBody}` : '#000000';
                return (
                  <label key={key} className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-zinc-500">{label}</span>
                    <div className="flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-1 focus-within:border-blue-500 focus-within:bg-white">
                      <input
                        type="color"
                        value={pickerValue}
                        onChange={(e) => handleDraftChange(key, e.target.value)}
                        aria-label={`選擇${label}`}
                        className="h-5 w-5 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                      <span className="select-none font-mono text-sm text-zinc-400">#</span>
                      <input
                        type="text"
                        maxLength={6}
                        value={hexBody}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
                          handleDraftChange(key, `#${cleaned}`);
                        }}
                        aria-label={`${label}色碼`}
                        className="min-w-0 flex-1 bg-transparent font-mono text-sm uppercase text-zinc-800 outline-none"
                      />
                    </div>
                  </label>
                );
              })}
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
                placeholder="輸入方案名稱（例：品牌春季）"
                aria-label="自訂配色方案名稱"
                className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-sm text-zinc-800 outline-none transition-colors focus:border-blue-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={handleSaveAsPreset}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-sm font-semibold text-indigo-700 transition-colors hover:border-indigo-300 hover:bg-indigo-100"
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
                  className="mr-auto inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>儲存「{activeCustomPreset.label}」</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="cursor-pointer rounded-lg border border-zinc-200 px-2.5 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
              >
                關閉
              </button>
              <button
                type="button"
                disabled={!hasCustomChanges}
                onClick={handleApplyCustom}
                className="cursor-pointer rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                套用自訂配色
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
