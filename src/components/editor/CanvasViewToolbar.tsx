'use client';

import { useEffect, useRef, useState } from 'react';

import { ChevronUp, Monitor, Smartphone, Tablet } from 'lucide-react';

import {
  useEditorStore,
  VIEWPORT_PRESETS,
  type ViewportMode,
  type ViewportPreset,
} from '@/store/useEditorStore';

const QUICK_VIEWPORTS: Array<{
  category: ViewportPreset['category'];
  defaultMode: ViewportMode;
  label: string;
}> = [
  { category: 'desktop', defaultMode: 'full', label: '桌面檢視' },
  { category: 'tablet', defaultMode: 'tablet-768', label: '平板檢視' },
  { category: 'mobile', defaultMode: 'mobile-390', label: '手機檢視' },
];

const ZOOM_PRESETS = [0.5, 0.75, 0.9, 1, 1.25, 1.5] as const;

export function CanvasViewToolbar() {
  const viewport = useEditorStore((s) => s.viewport);
  const canvasZoom = useEditorStore((s) => s.canvasZoom);
  const autoFitZoom = useEditorStore((s) => s.autoFitZoom);
  const effectiveZoom = useEditorStore((s) => s.effectiveZoom);
  const setViewport = useEditorStore((s) => s.setViewport);
  const setCanvasZoom = useEditorStore((s) => s.setCanvasZoom);
  const setAutoFitZoom = useEditorStore((s) => s.setAutoFitZoom);

  const [isViewportMenuOpen, setIsViewportMenuOpen] = useState(false);
  const [isZoomMenuOpen, setIsZoomMenuOpen] = useState(false);
  const viewportMenuRef = useRef<HTMLDivElement | null>(null);
  const zoomMenuRef = useRef<HTMLDivElement | null>(null);

  const activePreset: ViewportPreset =
    VIEWPORT_PRESETS.find((p) => p.id === viewport) ?? VIEWPORT_PRESETS[0];

  useEffect(() => {
    if (!isViewportMenuOpen && !isZoomMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (isViewportMenuOpen && !viewportMenuRef.current?.contains(e.target as Node)) {
        setIsViewportMenuOpen(false);
      }
      if (isZoomMenuOpen && !zoomMenuRef.current?.contains(e.target as Node)) {
        setIsZoomMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsViewportMenuOpen(false);
        setIsZoomMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isViewportMenuOpen, isZoomMenuOpen]);

  const renderCategoryIcon = (category: ViewportPreset['category']) => {
    if (category === 'mobile') return <Smartphone className="h-3.5 w-3.5" />;
    if (category === 'tablet') return <Tablet className="h-3.5 w-3.5" />;
    return <Monitor className="h-3.5 w-3.5" />;
  };

  return (
    <div
      role="toolbar"
      aria-label="畫布檢視與縮放控制"
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-zinc-200/90 bg-white/95 p-1 text-zinc-700 shadow-lg ring-1 ring-black/5 backdrop-blur-md"
    >
      {/* Quick device switcher */}
      <div className="flex items-center gap-0.5 rounded-full bg-zinc-100/90 p-0.5">
        {QUICK_VIEWPORTS.map((item) => {
          const isActive = activePreset.category === item.category;
          return (
            <button
              key={item.category}
              type="button"
              onClick={() => setViewport(item.defaultMode)}
              title={item.label}
              aria-label={item.label}
              aria-pressed={isActive}
              className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-all ${
                isActive ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {renderCategoryIcon(item.category)}
            </button>
          );
        })}
      </div>

      {/* Exact viewport preset dropdown */}
      <div ref={viewportMenuRef} className="relative">
        <button
          type="button"
          onClick={() => {
            setIsViewportMenuOpen((prev) => !prev);
            setIsZoomMenuOpen(false);
          }}
          aria-expanded={isViewportMenuOpen}
          aria-haspopup="listbox"
          title="選擇預覽螢幕寬度"
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
        >
          <span className="font-mono">{activePreset.shortLabel}</span>
          <ChevronUp className="h-3 w-3 text-zinc-400" />
        </button>

        {isViewportMenuOpen && (
          <div
            role="listbox"
            aria-label="選擇預覽螢幕寬度"
            className="absolute bottom-full left-1/2 z-50 mb-2 w-52 -translate-x-1/2 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl"
          >
            {VIEWPORT_PRESETS.map((preset) => {
              const isActive = preset.id === activePreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => {
                    setViewport(preset.id);
                    setIsViewportMenuOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                    isActive
                      ? 'bg-zinc-900 font-semibold text-white'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {renderCategoryIcon(preset.category)}
                    <span>{preset.label}</span>
                  </span>
                  <span
                    className={`font-mono text-xs ${isActive ? 'text-zinc-300' : 'text-zinc-400'}`}
                  >
                    {preset.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mx-0.5 h-4 w-px bg-zinc-200" aria-hidden="true" />

      {/* Zoom control dropdown */}
      <div ref={zoomMenuRef} className="relative">
        <button
          type="button"
          onClick={() => {
            setIsZoomMenuOpen((prev) => !prev);
            setIsViewportMenuOpen(false);
          }}
          aria-expanded={isZoomMenuOpen}
          aria-haspopup="listbox"
          title={autoFitZoom ? '目前為自動適應縮放（空間不足時自動縮小）' : '手動縮放比例'}
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
        >
          <span className="font-mono font-semibold">{Math.round(effectiveZoom * 100)}%</span>
          {autoFitZoom && effectiveZoom < 0.99 && (
            <span className="rounded bg-indigo-50 px-1 py-0.5 text-[11px] font-medium text-indigo-700">
              自動
            </span>
          )}
          <ChevronUp className="h-3 w-3 text-zinc-400" />
        </button>

        {isZoomMenuOpen && (
          <div
            role="listbox"
            aria-label="選擇縮放比例"
            className="absolute bottom-full right-0 z-50 mb-2 w-36 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl"
          >
            <button
              type="button"
              role="option"
              aria-selected={autoFitZoom}
              onClick={() => {
                setAutoFitZoom(true);
                setIsZoomMenuOpen(false);
              }}
              className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
                autoFitZoom
                  ? 'bg-zinc-900 font-semibold text-white'
                  : 'text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              <span>自動適應</span>
              {autoFitZoom && (
                <span className="font-mono text-xs text-zinc-300">
                  {Math.round(effectiveZoom * 100)}%
                </span>
              )}
            </button>
            <div className="my-1 border-t border-zinc-100" />
            {ZOOM_PRESETS.map((scale) => {
              const isActive = !autoFitZoom && Math.abs(canvasZoom - scale) < 0.01;
              return (
                <button
                  key={scale}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => {
                    setCanvasZoom(scale);
                    setIsZoomMenuOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm font-mono transition-colors ${
                    isActive
                      ? 'bg-zinc-900 font-semibold text-white'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <span>{Math.round(scale * 100)}%</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
