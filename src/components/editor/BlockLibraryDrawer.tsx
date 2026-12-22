'use client';

import { type DragEvent, type PointerEvent as ReactPointerEvent, useMemo, useState } from 'react';

import {
  GripHorizontal,
  GripVertical,
  LayoutGrid,
  Minus,
  PanelLeft,
  PanelRight,
  PictureInPicture2,
  Plus,
  Search,
  X,
} from 'lucide-react';

import {
  BLOCK_TEMPLATES,
  createBlockFromTemplate,
  DND_TEMPLATE_MIME,
  type LibraryTemplateItem,
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
} from '@/lib/editor/block-templates';
import { useEditorStore } from '@/store/useEditorStore';

export interface BlockLibraryDrawerProps {
  open: boolean;
  onClose: () => void;
  onInserted?: (label: string) => void;
  isStacked?: boolean;
  onDockDragMove?: (clientX: number, clientY: number) => void;
  onDockDragEnd?: (clientX: number, clientY: number) => boolean;
}

function TemplateWireframe({ item }: { item: LibraryTemplateItem }) {
  if (item.kind === 'navbar') {
    return (
      <div className="flex h-12 w-full items-center justify-between rounded-md border border-zinc-200 bg-zinc-50 px-2.5">
        <div className="h-2 w-10 rounded-full bg-zinc-400" />
        <div className="flex items-center gap-1.5">
          {item.id === 'nav-standard' && (
            <>
              <div className="h-1.5 w-4 rounded-full bg-zinc-300" />
              <div className="h-1.5 w-4 rounded-full bg-zinc-300" />
            </>
          )}
          <div className="h-4 w-8 rounded bg-zinc-800" />
        </div>
      </div>
    );
  }

  switch (item.variant) {
    case 'full-bg':
      return (
        <div className="flex h-14 w-full flex-col justify-center gap-1.5 rounded-md bg-zinc-800 px-3">
          <div className="h-2 w-16 rounded-full bg-white/80" />
          <div className="h-1.5 w-24 rounded-full bg-white/40" />
          <div className="mt-0.5 h-3 w-10 rounded bg-amber-400" />
        </div>
      );
    case 'split-right':
      return (
        <div className="grid h-14 w-full grid-cols-2 gap-2 rounded-md border border-zinc-200 bg-zinc-50 p-2">
          <div className="flex flex-col justify-center gap-1">
            <div className="h-2 w-12 rounded-full bg-zinc-700" />
            <div className="h-1.5 w-full rounded-full bg-zinc-300" />
            <div className="h-2.5 w-8 rounded bg-zinc-800" />
          </div>
          <div className="rounded bg-zinc-300/80" />
        </div>
      );
    case 'centered-minimal':
    case 'centered-cta':
      return (
        <div className="flex h-14 w-full flex-col items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-3">
          <div className="h-2 w-20 rounded-full bg-zinc-700" />
          <div className="h-1.5 w-24 rounded-full bg-zinc-300" />
          <div className="h-3 w-10 rounded bg-zinc-800" />
        </div>
      );
    case 'card-grid-3':
    case 'quote-cards':
      return (
        <div className="grid h-14 w-full grid-cols-3 gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 p-2">
          <div className="rounded border border-zinc-200 bg-white" />
          <div className="rounded border border-zinc-200 bg-white" />
          <div className="rounded border border-zinc-200 bg-white" />
        </div>
      );
    case 'bento-grid':
      return (
        <div className="grid h-14 w-full grid-cols-6 gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 p-2">
          <div className="col-span-4 rounded bg-zinc-800" />
          <div className="col-span-2 rounded bg-zinc-300" />
        </div>
      );
    case 'masonry-gallery':
      return (
        <div className="grid h-14 w-full grid-cols-3 gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 p-2">
          <div className="rounded bg-zinc-300" />
          <div className="flex flex-col gap-1">
            <div className="h-5 rounded bg-zinc-400/70" />
            <div className="flex-1 rounded bg-zinc-300" />
          </div>
          <div className="rounded bg-zinc-300/80" />
        </div>
      );
    case 'horizontal-bar':
      return (
        <div className="grid h-14 w-full grid-cols-4 items-center gap-1.5 rounded-md bg-zinc-800 px-2.5">
          <div className="h-3 rounded bg-white/80" />
          <div className="h-3 rounded bg-white/80" />
          <div className="h-3 rounded bg-white/80" />
          <div className="h-3 rounded bg-white/80" />
        </div>
      );
    case 'with-description':
      return (
        <div className="grid h-14 w-full grid-cols-4 gap-1 rounded-md border border-zinc-200 bg-zinc-50 p-2">
          <div className="rounded border border-zinc-200 bg-white" />
          <div className="rounded border border-zinc-200 bg-white" />
          <div className="rounded border border-zinc-200 bg-white" />
          <div className="rounded border border-zinc-200 bg-white" />
        </div>
      );
    case 'story-timeline':
      return (
        <div className="flex h-14 w-full items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3">
          <div className="flex flex-col items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-amber-500" />
            <div className="h-2 w-2 rounded-full bg-amber-500" />
            <div className="h-2 w-2 rounded-full bg-amber-500" />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-1.5 w-3/4 rounded-full bg-zinc-400" />
            <div className="h-1.5 w-2/3 rounded-full bg-zinc-400" />
            <div className="h-1.5 w-4/5 rounded-full bg-zinc-400" />
          </div>
        </div>
      );
    case 'form-with-info':
    case 'two-column-split':
    case 'accordion-list':
    case 'image-text-alternating':
      return (
        <div className="grid h-14 w-full grid-cols-12 gap-2 rounded-md border border-zinc-200 bg-zinc-50 p-2">
          <div className="col-span-5 flex flex-col justify-center gap-1">
            <div className="h-2 w-full rounded-full bg-zinc-700" />
            <div className="h-1.5 w-3/4 rounded-full bg-zinc-300" />
          </div>
          <div className="col-span-7 flex flex-col justify-center gap-1">
            <div className="h-2.5 rounded bg-white border border-zinc-200" />
            <div className="h-2.5 rounded bg-white border border-zinc-200" />
            <div className="h-2.5 rounded bg-white border border-zinc-200" />
          </div>
        </div>
      );
    default:
      return (
        <div className="flex h-14 w-full flex-col justify-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-3">
          <div className="h-2 w-1/2 rounded-full bg-zinc-500" />
          <div className="h-1.5 w-full rounded-full bg-zinc-300" />
          <div className="h-1.5 w-4/5 rounded-full bg-zinc-300" />
        </div>
      );
  }
}

export function BlockLibraryDrawer({
  open,
  onClose,
  onInserted,
  isStacked = false,
  onDockDragMove,
  onDockDragEnd,
}: BlockLibraryDrawerProps) {
  const [category, setCategory] = useState<TemplateCategory>('all');
  const [query, setQuery] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDraggingFloat, setIsDraggingFloat] = useState(false);
  const [floatRect, setFloatRect] = useState({ x: 420, y: 84, width: 320, height: 540 });

  const insertBlockAt = useEditorStore((s) => s.insertBlockAt);
  const updateNavbar = useEditorStore((s) => s.updateNavbar);
  const libraryDockMode = useEditorStore((s) => s.libraryDockMode);
  const libraryWidth = useEditorStore((s) => s.libraryWidth);
  const setLibraryDockMode = useEditorStore((s) => s.setLibraryDockMode);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOCK_TEMPLATES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  if (!open) return null;

  const isFloating = libraryDockMode === 'floating';

  const handleHeaderPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();

    const startX = e.clientX;
    const startY = e.clientY;
    const originX = floatRect.x;
    const originY = floatRect.y;
    let enteredFloat = isFloating;
    setIsDraggingFloat(true);

    const handleMove = (moveEvent: PointerEvent) => {
      const dist = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY);
      if (!enteredFloat && dist > 12) {
        enteredFloat = true;
        setLibraryDockMode('floating');
        setFloatRect((prev) => ({
          ...prev,
          x: Math.min(
            Math.max(12, moveEvent.clientX - prev.width / 2),
            Math.max(12, window.innerWidth - prev.width - 12),
          ),
          y: Math.max(60, moveEvent.clientY - 18),
        }));
      }

      if (enteredFloat) {
        onDockDragMove?.(moveEvent.clientX, moveEvent.clientY);
        if (isFloating) {
          const nextX = originX + (moveEvent.clientX - startX);
          const nextY = originY + (moveEvent.clientY - startY);
          const maxX = Math.max(12, window.innerWidth - floatRect.width - 12);
          const maxY = Math.max(60, window.innerHeight - (isMinimized ? 48 : 120));
          setFloatRect((prev) => ({
            ...prev,
            x: Math.min(Math.max(12, nextX), maxX),
            y: Math.min(Math.max(60, nextY), maxY),
          }));
        } else {
          setFloatRect((prev) => ({
            ...prev,
            x: Math.min(
              Math.max(12, moveEvent.clientX - prev.width / 2),
              Math.max(12, window.innerWidth - prev.width - 12),
            ),
            y: Math.max(60, moveEvent.clientY - 18),
          }));
        }
      }
    };

    const handleUp = (upEvent: PointerEvent) => {
      setIsDraggingFloat(false);
      if (enteredFloat) {
        const snapped = onDockDragEnd?.(upEvent.clientX, upEvent.clientY) ?? false;
        if (snapped) {
          setIsMinimized(false);
        }
      }
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleFloatResizeStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isFloating) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const originW = floatRect.width;
    const originH = floatRect.height;

    const handleMove = (moveEvent: PointerEvent) => {
      const nextW = originW + (moveEvent.clientX - startX);
      const nextH = originH + (moveEvent.clientY - startY);
      const maxW = Math.max(280, window.innerWidth - floatRect.x - 16);
      const maxH = Math.max(300, window.innerHeight - floatRect.y - 16);
      setFloatRect((prev) => ({
        ...prev,
        width: Math.min(Math.max(280, nextW), maxW),
        height: Math.min(Math.max(300, nextH), maxH),
      }));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, item: LibraryTemplateItem) => {
    e.dataTransfer.setData(DND_TEMPLATE_MIME, JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleQuickInsert = (item: LibraryTemplateItem) => {
    if (item.kind === 'navbar') {
      updateNavbar(item.preset);
      onInserted?.(`已套用「${item.title}」`);
      return;
    }
    const newBlock = createBlockFromTemplate(item.blockType, item.variant);
    insertBlockAt(newBlock);
    onInserted?.(`已加入「${item.title}」`);
  };

  return (
    <aside
      aria-label="區塊元件庫"
      style={
        isFloating
          ? {
              left: `${floatRect.x}px`,
              top: `${floatRect.y}px`,
              width: `${floatRect.width}px`,
              height: isMinimized ? 'auto' : `${floatRect.height}px`,
            }
          : isStacked
            ? undefined
            : ({ '--lib-panel-w': `${libraryWidth}px` } as React.CSSProperties)
      }
      className={
        isFloating
          ? `fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-zinc-300/90 bg-white shadow-2xl ${
              isDraggingFloat ? 'select-none ring-2 ring-indigo-500/40' : ''
            }`
          : isStacked
            ? 'flex h-full min-h-0 w-full flex-col bg-white'
            : `flex h-full w-full shrink-0 flex-col bg-white lg:w-[var(--lib-panel-w)] ${
                libraryDockMode === 'left' ? 'border-r border-zinc-200' : 'border-l border-zinc-200'
              }`
      }
    >
      {/* Header (draggable to move or snap to left/right edge) */}
      <div
        onPointerDown={handleHeaderPointerDown}
        onDoubleClick={() => {
          if (isFloating) {
            setFloatRect({ x: 420, y: 84, width: 320, height: 540 });
          }
        }}
        title="拖曳標題列可自由移動，拖至畫布最左／最右側可停靠"
        className="flex h-10 shrink-0 cursor-grab items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 active:cursor-grabbing"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {isFloating ? (
            <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          ) : (
            <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
          )}
          <h2 className="truncate text-xs font-semibold text-zinc-900">區塊庫</h2>
        </div>

        <div className="flex items-center gap-1">
          <div className="flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
            <button
              type="button"
              onClick={() => {
                setIsMinimized(false);
                setLibraryDockMode('left');
              }}
              aria-pressed={libraryDockMode === 'left'}
              title="靠左停靠"
              aria-label="區塊庫靠左停靠"
              className={`rounded p-1 transition-colors ${
                libraryDockMode === 'left'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-700'
              }`}
            >
              <PanelLeft className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMinimized(false);
                setLibraryDockMode('right');
              }}
              aria-pressed={libraryDockMode === 'right'}
              title="靠右停靠"
              aria-label="區塊庫靠右停靠"
              className={`rounded p-1 transition-colors ${
                libraryDockMode === 'right'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-700'
              }`}
            >
              <PanelRight className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setLibraryDockMode('floating')}
              aria-pressed={libraryDockMode === 'floating'}
              title="浮動視窗"
              aria-label="區塊庫浮動視窗"
              className={`rounded p-1 transition-colors ${
                libraryDockMode === 'floating'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-700'
              }`}
            >
              <PictureInPicture2 className="h-3 w-3" />
            </button>
          </div>
          {isFloating && (
            <button
              type="button"
              onClick={() => setIsMinimized((prev) => !prev)}
              aria-label={isMinimized ? '展開區塊庫' : '收合區塊庫'}
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
            >
              {isMinimized ? <Plus className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉區塊庫"
            className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Search */}
          <div className="border-b border-zinc-100 px-3 py-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜尋導覽列、首頁大圖、卡片..."
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-900 outline-none transition-colors focus:border-indigo-400 focus:bg-white"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-zinc-100 px-3 py-2">
            {TEMPLATE_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Template Cards */}
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
            {filteredTemplates.length === 0 ? (
              <p className="py-10 text-center text-xs text-zinc-400">找不到符合的區塊樣式</p>
            ) : (
              filteredTemplates.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item)}
                  className="group cursor-grab rounded-xl border border-zinc-200 bg-white p-2.5 transition-all hover:border-indigo-400 hover:shadow-sm active:cursor-grabbing"
                >
                  <TemplateWireframe item={item} />
                  <div className="mt-2 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <GripVertical className="h-3 w-3 shrink-0 text-zinc-300 group-hover:text-indigo-500" />
                        <p className="truncate text-xs font-semibold text-zinc-900">{item.title}</p>
                      </div>
                      <p className="mt-0.5 line-clamp-2 pl-4 text-[11px] leading-snug text-zinc-500">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickInsert(item)}
                      title={item.kind === 'navbar' ? '套用此導覽列' : '加到頁面底部'}
                      aria-label={
                        item.kind === 'navbar' ? `套用 ${item.title}` : `加入 ${item.title}`
                      }
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* Bottom-right resize handle in floating mode */}
      {isFloating && !isMinimized && (
        <div
          onPointerDown={handleFloatResizeStart}
          title="拖曳調整區塊庫大小"
          aria-label="拖曳調整區塊庫大小"
          className="absolute bottom-0 right-0 h-4 w-4 cursor-nwse-resize"
        >
          <span className="absolute bottom-1 right-1 block h-2 w-2 rounded-br border-b-2 border-r-2 border-zinc-400/80" />
        </div>
      )}
    </aside>
  );
}
