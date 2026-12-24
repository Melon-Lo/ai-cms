'use client';

import { Check, Eye } from 'lucide-react';

import { BlockRenderer } from '@/components/blocks';
import { getVariantLabel } from '@/lib/editor/block-meta';
import type { Block, Theme } from '@/lib/schemas';
import { themeToCssVars } from '@/lib/utils/theme-vars';

export interface MiniPreviewCardProps {
  block: Block;
  theme: Theme;
  index: number;
  isActive: boolean;
  isCommitted: boolean;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  onApply: () => void;
}

const VIRTUAL_WIDTH = 960;
const PREVIEW_SCALE = 0.28;
const PREVIEW_CONTAINER_HEIGHT = 128;

/**
 * 對話框內嵌的真實區塊縮圖卡片：
 * 透過 CSS transform 縮小渲染純 UI 的 BlockRenderer，
 * 點擊後直接套用該方案。
 */
export function MiniPreviewCard({
  block,
  theme,
  index,
  isActive,
  isCommitted,
  onHoverStart,
  onHoverEnd,
  onApply,
}: MiniPreviewCardProps) {
  return (
    <div
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      className={`group overflow-hidden rounded-xl border bg-white transition-all ${
        isActive
          ? 'border-indigo-500 ring-2 ring-indigo-500/25 shadow-md'
          : isCommitted
            ? 'border-emerald-500/60 bg-emerald-50/30'
            : 'border-zinc-200 hover:border-indigo-400 hover:shadow-sm'
      }`}
    >
      {/* Scaled Live Block Thumbnail (use div role="button" to avoid nested <button> inside blocks) */}
      <div
        role="button"
        tabIndex={0}
        onClick={onApply}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onApply();
          }
        }}
        className="relative block w-full cursor-pointer overflow-hidden border-b border-zinc-100 bg-zinc-50 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
        style={{ height: `${PREVIEW_CONTAINER_HEIGHT}px` }}
        title={`點擊套用變體：${getVariantLabel(block.variant)}`}
      >
        <div
          aria-hidden="true"
          data-cms-canvas-frame="true"
          className="pointer-events-none origin-top-left select-none"
          style={{
            ...themeToCssVars(theme),
            width: `${VIRTUAL_WIDTH}px`,
            transform: `scale(${PREVIEW_SCALE})`,
          }}
        >
          <BlockRenderer block={block} />
        </div>

        {/* Hover overlay cue */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-zinc-950/0 transition-colors group-hover:bg-zinc-950/15">
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900/85 px-2.5 py-1 text-sm font-medium text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
            {isCommitted ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                已套用
              </>
            ) : (
              <>
                <Eye className="h-3 w-3 text-indigo-300" />
                點擊套用
              </>
            )}
          </span>
        </div>
      </div>

      {/* Card Footer Meta */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-900">
            方案 {index + 1} · {getVariantLabel(block.variant)}
          </p>
          <p className="truncate font-mono text-sm text-zinc-400">{block.variant}</p>
        </div>
        <button
          type="button"
          onClick={onApply}
          className={`shrink-0 rounded-md px-2 py-1 text-sm font-semibold transition-colors ${
            isCommitted
              ? 'bg-emerald-600 text-white'
              : isActive
                ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-900 hover:text-white'
          }`}
        >
          {isCommitted ? '已套用' : '套用'}
        </button>
      </div>
    </div>
  );
}
