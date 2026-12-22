'use client';

import { Check, RefreshCw, Sparkles, X } from 'lucide-react';

export interface PreviewToolbarProps {
  label: string;
  activeIndex: number | null;
  candidateCount: number;
  canCycle: boolean;
  onApply: () => void;
  onCycle: () => void;
  onCancel: () => void;
}

export function PreviewToolbar({
  label,
  activeIndex,
  candidateCount,
  canCycle,
  onApply,
  onCycle,
  onCancel,
}: PreviewToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="預覽暫存態操作列"
      onClick={(e) => e.stopPropagation()}
      className="flex flex-wrap items-center gap-1.5 rounded-full border border-indigo-400/50 bg-zinc-950/92 px-3 py-1.5 text-xs text-white shadow-xl backdrop-blur-md"
    >
      <span className="inline-flex items-center gap-1 pr-1 font-medium text-indigo-300">
        <Sparkles className="h-3.5 w-3.5" />
        <span>{label}</span>
        {activeIndex !== null && candidateCount > 1 && (
          <span className="ml-0.5 rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white">
            {activeIndex + 1}/{candidateCount}
          </span>
        )}
      </span>

      <button
        type="button"
        onClick={onApply}
        title="保留此調整"
        aria-label="打勾保留此調整"
        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 font-semibold text-white transition-colors hover:bg-emerald-400"
      >
        <Check className="h-3.5 w-3.5" />
        保留
      </button>

      {canCycle && (
        <button
          type="button"
          onClick={onCycle}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 font-medium text-white transition-colors hover:bg-white/22"
        >
          <RefreshCw className="h-3 w-3" />
          換一種風格
        </button>
      )}

      <button
        type="button"
        onClick={onCancel}
        title="放棄此調整並還原"
        aria-label="打叉放棄此調整"
        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-500/80 px-2.5 py-1 font-semibold text-white transition-colors hover:bg-rose-500"
      >
        <X className="h-3.5 w-3.5" />
        放棄
      </button>
    </div>
  );
}
