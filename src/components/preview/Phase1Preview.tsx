'use client';

import { useState } from 'react';
import Link from 'next/link';

import { ArrowRight, Monitor, Palette, RefreshCw, Smartphone } from 'lucide-react';

import { BlockRenderer } from '@/components/blocks';
import { SAMPLE_SITE, SAMPLE_THEME_PRESETS } from '@/lib/mock/sample-site';
import type { Block, BlockType, RadiusPreset, TypographyPreset } from '@/lib/schemas';
import { themeToCssVars } from '@/lib/utils/theme-vars';

const VARIANT_OPTIONS: Record<BlockType, string[]> = {
  hero: ['full-bg', 'split-right', 'centered-minimal'],
  about: ['story-timeline', 'image-text-alternating', 'statement-large'],
  services: ['card-grid-3', 'bento-grid', 'accordion-list'],
  stats: ['horizontal-bar', 'with-description'],
  portfolio: ['masonry-gallery', 'featured-slider'],
  testimonials: ['quote-cards', 'logo-marquee'],
  faq: ['single-column', 'two-column-split'],
  contact: ['form-with-info', 'centered-cta'],
};

const BLOCK_LABELS: Record<BlockType, string> = {
  hero: 'Hero 首屏',
  about: 'About 品牌故事',
  services: 'Services 服務',
  stats: 'Stats 數據',
  portfolio: 'Portfolio 作品集',
  testimonials: 'Testimonials 見證',
  faq: 'FAQ 常見問題',
  contact: 'Contact 聯絡',
};

const TYPOGRAPHY_OPTIONS: Array<{ value: TypographyPreset; label: string }> = [
  { value: 'modern-sans', label: '現代無襯線' },
  { value: 'elegant-serif', label: '優雅襯線' },
  { value: 'bold-editorial', label: '粗體編輯' },
];

const RADIUS_OPTIONS: RadiusPreset[] = ['none', 'sm', 'md', 'full'];

export function Phase1Preview() {
  const [presetId, setPresetId] = useState(SAMPLE_THEME_PRESETS[0].id);
  const [typography, setTypography] = useState<TypographyPreset>(SAMPLE_SITE.theme.typography);
  const [radius, setRadius] = useState<RadiusPreset>(SAMPLE_SITE.theme.radius);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [blocks, setBlocks] = useState<Block[]>(SAMPLE_SITE.pages[0].blocks);

  const basePreset =
    SAMPLE_THEME_PRESETS.find((preset) => preset.id === presetId) ?? SAMPLE_THEME_PRESETS[0];

  const activeTheme = {
    ...basePreset.theme,
    typography,
    radius,
  };

  const handleSelectPreset = (id: string) => {
    setPresetId(id);
    const next = SAMPLE_THEME_PRESETS.find((item) => item.id === id);
    if (next) {
      setTypography(next.theme.typography);
      setRadius(next.theme.radius);
    }
  };

  const handleChangeVariant = (blockId: string, nextVariant: string) => {
    setBlocks((prev) =>
      prev.map((block) =>
        block.id === blockId ? ({ ...block, variant: nextVariant } as Block) : block,
      ),
    );
  };

  const handleShuffleVariants = () => {
    setBlocks((prev) =>
      prev.map((block) => {
        const list = VARIANT_OPTIONS[block.type];
        const currentIdx = list.indexOf(block.variant);
        const nextVariant = list[(currentIdx + 1) % list.length];
        return { ...block, variant: nextVariant } as Block;
      }),
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-200">
      {/* Phase 1 Control Toolbar */}
      <header className="sticky top-0 z-50 border-b border-zinc-300 bg-white/95 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-xs font-bold text-white">
              AI
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-zinc-900">Phase 1 區塊與主題預覽</p>
              <p className="text-[11px] text-zinc-500">{activeTheme.brandName} · 8 大區塊</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Theme Palette Switcher */}
            <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1">
              <Palette className="ml-1.5 h-3.5 w-3.5 text-zinc-500" />
              {SAMPLE_THEME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    presetId === preset.id
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:bg-zinc-200/70'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.theme.palette.accent }}
                  />
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Typography */}
            <select
              aria-label="字體風格"
              value={typography}
              onChange={(e) => setTypography(e.target.value as TypographyPreset)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 outline-none"
            >
              {TYPOGRAPHY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  字體：{opt.label}
                </option>
              ))}
            </select>

            {/* Radius */}
            <select
              aria-label="圓角風格"
              value={radius}
              onChange={(e) => setRadius(e.target.value as RadiusPreset)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 outline-none"
            >
              {RADIUS_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  圓角：{r}
                </option>
              ))}
            </select>

            {/* Cycle All Variants */}
            <button
              type="button"
              onClick={handleShuffleVariants}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              切換全部變體
            </button>

            {/* Viewport Switcher */}
            <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-1">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  viewport === 'desktop'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                桌機
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  viewport === 'mobile'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                手機
              </button>
            </div>

            <Link
              href="/editor/demo-roastery"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              進入 Phase 2 編輯器
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Canvas Preview Container */}
      <main
        className={`flex-1 transition-all duration-300 ${
          viewport === 'mobile' ? 'flex justify-center py-8 px-4' : ''
        }`}
      >
        <div
          style={themeToCssVars(activeTheme)}
          className={`w-full overflow-x-clip transition-all duration-300 ${
            viewport === 'mobile'
              ? 'max-w-[390px] rounded-[28px] border-8 border-zinc-800 shadow-2xl'
              : 'min-h-full'
          }`}
        >
          {/* Minimal Site Header */}
          <nav
            className="sticky top-[57px] z-30 flex items-center justify-between border-b px-6 py-4 backdrop-blur-md sm:px-10"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--cms-bg) 88%, transparent)',
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              color: 'var(--cms-text)',
            }}
          >
            <span
              className="text-base font-bold tracking-wide"
              style={{ fontFamily: 'var(--cms-font-heading)' }}
            >
              {activeTheme.brandName}
            </span>
            <a
              href="#contact_1"
              className="px-4 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--cms-primary)',
                borderRadius: 'var(--cms-radius-btn)',
              }}
            >
              聯絡我們
            </a>
          </nav>

          {/* Blocks with floating variant switcher badge (external wrapper only) */}
          {blocks.map((block) => (
            <div key={block.id} className="group relative">
              <div className="pointer-events-auto absolute right-3 top-3 z-20 flex items-center gap-1.5 rounded-full bg-zinc-900/80 px-2.5 py-1 text-[11px] text-white opacity-0 shadow-lg backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <span className="font-medium text-zinc-300">{BLOCK_LABELS[block.type]}</span>
                <select
                  aria-label={`${block.type} 變體切換`}
                  value={block.variant}
                  onChange={(e) => handleChangeVariant(block.id, e.target.value)}
                  className="rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] font-medium text-white outline-none"
                >
                  {VARIANT_OPTIONS[block.type].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <BlockRenderer block={block} />
            </div>
          ))}

          {/* Minimal Site Footer */}
          <footer
            className="border-t px-6 py-8 text-center text-xs sm:px-10"
            style={{
              backgroundColor: 'var(--cms-bg)',
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              color: 'var(--cms-muted)',
            }}
          >
            © 2026 {activeTheme.brandName} · Phase 1 Block CMS 預覽
          </footer>
        </div>
      </main>
    </div>
  );
}
