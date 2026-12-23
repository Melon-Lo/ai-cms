'use client';

import { useEffect, useRef, useState } from 'react';

import { Palette, Type } from 'lucide-react';

import { useEditorStore } from '@/store/useEditorStore';

import { ThemeColorPanel } from './ThemeColorPopover';
import { ThemeFontPanel } from './ThemeFontPopover';

type ThemeTab = 'color' | 'font';

export function ThemeStylePopover() {
  const palette = useEditorStore((s) => s.site.theme.palette);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ThemeTab>('color');
  const menuRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="設定全站主題配色與字體風格"
        className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors ${
          isOpen ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950'
        }`}
      >
        <span className="flex items-center -space-x-1">
          <span
            className="h-3.5 w-3.5 rounded-full ring-1 ring-white/90"
            style={{ backgroundColor: palette.primary }}
          />
          <span
            className="h-3.5 w-3.5 rounded-full ring-1 ring-white/90"
            style={{ backgroundColor: palette.accent }}
          />
        </span>
        <span className="hidden md:inline">主題</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="全站主題風格設定"
          className="absolute left-1/2 top-full z-50 mt-2 w-[392px] max-w-[calc(100vw-24px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white text-zinc-900 shadow-2xl"
        >
          <div className="border-b border-zinc-100 bg-zinc-50/70 p-2">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-200/70 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('color')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-semibold transition-all ${
                  activeTab === 'color'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Palette className="h-3.5 w-3.5" />
                <span>配色方案</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('font')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-semibold transition-all ${
                  activeTab === 'font'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                <span>字體組合</span>
              </button>
            </div>
          </div>

          <div className="max-h-[75vh] overflow-y-auto p-3.5">
            {activeTab === 'color' ? (
              <ThemeColorPanel onClose={() => setIsOpen(false)} />
            ) : (
              <ThemeFontPanel onClose={() => setIsOpen(false)} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
