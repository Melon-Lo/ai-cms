'use client';

import {
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  GripHorizontal,
  GripVertical,
  LayoutGrid,
  Minus,
  PanelLeft,
  PanelRight,
  PictureInPicture2,
  Plus,
  RotateCcw,
  Search,
  Settings,
  SlidersHorizontal,
  X,
} from 'lucide-react';

import { BLOCK_LABELS, getVariantLabel } from '@/lib/editor/block-meta';
import {
  BLOCK_TEMPLATES,
  type BlockTemplateItem,
  createBlockFromTemplate,
  DND_TEMPLATE_MIME,
  type LibraryTemplateItem,
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
} from '@/lib/editor/block-templates';
import type { Block } from '@/lib/schemas';
import { useEditorStore } from '@/store/useEditorStore';

import { BlockSettingsBody, hasBlockTypeSettings } from './BlockSettingsPopover';

const TEMPLATE_PRESETS_STORAGE_KEY = 'ai_cms_template_presets_v1';

function loadTemplatePresets(): Record<string, Record<string, unknown>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TEMPLATE_PRESETS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, Record<string, unknown>>;
  } catch {
    return {};
  }
}

function saveTemplatePresets(presets: Record<string, Record<string, unknown>>) {
  try {
    window.localStorage.setItem(TEMPLATE_PRESETS_STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // 忽略本機儲存空間限制
  }
}

export type LibraryPanelTab = 'library' | 'settings';

export interface BlockLibraryDrawerProps {
  open: boolean;
  onClose: () => void;
  onInserted?: (label: string) => void;
  isStacked?: boolean;
  activeTab?: LibraryPanelTab;
  onTabChange?: (tab: LibraryPanelTab) => void;
  onDockDragMove?: (clientX: number, clientY: number) => void;
  onDockDragEnd?: (clientX: number, clientY: number) => boolean;
}

function TemplateWireframe({ item }: { item: LibraryTemplateItem }) {
  if (item.kind === 'footer') {
    if (item.preset.variant === 'split-links') {
      return (
        <div className="flex h-12 w-full flex-col justify-between rounded-md border border-indigo-200 bg-indigo-50/70 px-2.5 py-2">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="h-2 w-10 rounded-full bg-indigo-700/80" />
              <div className="h-1 w-14 rounded-full bg-indigo-300" />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-4 rounded-full bg-indigo-400" />
              <div className="h-1.5 w-4 rounded-full bg-indigo-400" />
              <div className="h-1.5 w-4 rounded-full bg-indigo-400" />
            </div>
          </div>
          <div className="h-px w-full bg-indigo-200" />
        </div>
      );
    }
    return (
      <div className="flex h-12 w-full flex-col items-center justify-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/70 px-2.5">
        <div className="h-2 w-12 rounded-full bg-indigo-700/80" />
        <div className="flex items-center gap-1.5">
          <div className="h-1.5 w-4 rounded-full bg-indigo-400" />
          <div className="h-1.5 w-4 rounded-full bg-indigo-400" />
          <div className="h-1.5 w-4 rounded-full bg-indigo-400" />
        </div>
        <div className="h-1 w-16 rounded-full bg-indigo-300" />
      </div>
    );
  }

  if (item.kind === 'navbar') {
    return (
      <div className="flex h-12 w-full items-center justify-between rounded-md border border-indigo-200 bg-indigo-50/70 px-2.5">
        <div className="flex items-center gap-1">
          <div className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <div className="h-2 w-10 rounded-full bg-indigo-700/80" />
        </div>
        <div className="flex items-center gap-1.5">
          {item.id === 'nav-standard' && (
            <>
              <div className="h-1.5 w-4 rounded-full bg-indigo-300" />
              <div className="h-1.5 w-4 rounded-full bg-indigo-300" />
            </>
          )}
          <div className="h-4 w-8 rounded bg-indigo-600" />
        </div>
      </div>
    );
  }

  switch (item.variant) {
    case 'full-bg':
      return (
        <div className="flex h-14 w-full flex-col justify-center gap-1.5 rounded-md bg-gradient-to-br from-indigo-900 via-indigo-800 to-indigo-700 px-3">
          <div className="h-2 w-16 rounded-full bg-white/90" />
          <div className="h-1.5 w-24 rounded-full bg-indigo-200/75" />
          <div className="mt-0.5 h-3 w-10 rounded bg-indigo-400" />
        </div>
      );
    case 'split-right':
      return (
        <div className="grid h-14 w-full grid-cols-2 gap-2 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="flex flex-col justify-center gap-1">
            <div className="h-2 w-12 rounded-full bg-indigo-700" />
            <div className="h-1.5 w-full rounded-full bg-indigo-300" />
            <div className="h-2.5 w-8 rounded bg-indigo-500" />
          </div>
          <div className="rounded bg-gradient-to-br from-indigo-300 to-indigo-200" />
        </div>
      );
    case 'centered-minimal':
      return (
        <div className="flex h-14 w-full flex-col items-center justify-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/60 px-3">
          <div className="h-2 w-20 rounded-full bg-indigo-700" />
          <div className="h-1.5 w-24 rounded-full bg-indigo-300" />
          <div className="h-3 w-10 rounded bg-indigo-600" />
        </div>
      );
    case 'centered-cta':
      return (
        <div className="flex h-14 w-full flex-col items-center justify-center gap-1.5 rounded-md bg-gradient-to-r from-indigo-800 to-indigo-700 px-3">
          <div className="h-2 w-20 rounded-full bg-white/90" />
          <div className="h-1.5 w-24 rounded-full bg-indigo-200/80" />
          <div className="h-3 w-10 rounded bg-indigo-400" />
        </div>
      );
    case 'card-grid-3':
      return (
        <div className="grid h-14 w-full grid-cols-3 gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="flex flex-col gap-1 rounded border border-indigo-200 bg-white p-1">
            <div className="h-2 w-2 rounded-full bg-indigo-500" />
            <div className="h-1 w-full rounded-full bg-indigo-200" />
          </div>
          <div className="flex flex-col gap-1 rounded border border-indigo-200 bg-white p-1">
            <div className="h-2 w-2 rounded-full bg-indigo-400" />
            <div className="h-1 w-full rounded-full bg-indigo-200" />
          </div>
          <div className="flex flex-col gap-1 rounded border border-indigo-200 bg-white p-1">
            <div className="h-2 w-2 rounded-full bg-indigo-300" />
            <div className="h-1 w-full rounded-full bg-indigo-200" />
          </div>
        </div>
      );
    case 'quote-cards':
      return (
        <div className="grid h-14 w-full grid-cols-3 gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="flex flex-col justify-between rounded border border-indigo-200 bg-white p-1">
            <div className="h-1.5 w-3 rounded bg-indigo-500" />
            <div className="h-1 w-full rounded-full bg-indigo-200" />
          </div>
          <div className="flex flex-col justify-between rounded border border-indigo-200 bg-white p-1">
            <div className="h-1.5 w-3 rounded bg-indigo-400" />
            <div className="h-1 w-full rounded-full bg-indigo-200" />
          </div>
          <div className="flex flex-col justify-between rounded border border-indigo-200 bg-white p-1">
            <div className="h-1.5 w-3 rounded bg-indigo-300" />
            <div className="h-1 w-full rounded-full bg-indigo-200" />
          </div>
        </div>
      );
    case 'logo-marquee':
      return (
        <div className="flex h-14 w-full items-center justify-center gap-1.5 overflow-hidden rounded-md border border-indigo-200 bg-indigo-50/60 px-2">
          <div className="flex h-6 w-12 shrink-0 items-center gap-1 rounded border border-indigo-200 bg-white px-1">
            <div className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            <div className="h-1.5 flex-1 rounded-full bg-indigo-200" />
          </div>
          <div className="flex h-6 w-12 shrink-0 items-center gap-1 rounded border border-indigo-200 bg-white px-1">
            <div className="h-2.5 w-2.5 rounded-full bg-indigo-400" />
            <div className="h-1.5 flex-1 rounded-full bg-indigo-200" />
          </div>
          <div className="flex h-6 w-12 shrink-0 items-center gap-1 rounded border border-indigo-200 bg-white px-1">
            <div className="h-2.5 w-2.5 rounded-full bg-indigo-300" />
            <div className="h-1.5 flex-1 rounded-full bg-indigo-200" />
          </div>
        </div>
      );
    case 'bento-grid':
      return (
        <div className="grid h-14 w-full grid-cols-6 gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="col-span-4 rounded bg-gradient-to-br from-indigo-800 to-indigo-600" />
          <div className="col-span-2 rounded bg-indigo-300" />
        </div>
      );
    case 'masonry-gallery':
      return (
        <div className="grid h-14 w-full grid-cols-3 gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="rounded bg-gradient-to-b from-indigo-400 to-indigo-300" />
          <div className="flex flex-col gap-1">
            <div className="h-5 rounded bg-indigo-300" />
            <div className="flex-1 rounded bg-indigo-200" />
          </div>
          <div className="rounded bg-gradient-to-b from-indigo-300 to-indigo-200" />
        </div>
      );
    case 'featured-slider':
      return (
        <div className="grid h-14 w-full grid-cols-12 gap-1.5 overflow-hidden rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="col-span-7 rounded bg-gradient-to-br from-indigo-400 to-indigo-200" />
          <div className="col-span-5 flex flex-col justify-between rounded border border-indigo-200 bg-white p-1.5">
            <div className="h-1.5 w-4/5 rounded-full bg-indigo-500" />
            <div className="h-1 w-full rounded-full bg-indigo-200" />
            <div className="flex gap-1">
              <div className="h-1.5 w-3 rounded-full bg-indigo-500" />
              <div className="h-1.5 w-1.5 rounded-full bg-indigo-200" />
            </div>
          </div>
        </div>
      );
    case 'horizontal-bar':
      return (
        <div className="grid h-14 w-full grid-cols-4 items-center gap-1.5 rounded-md bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-2.5">
          <div className="h-3 rounded bg-indigo-300" />
          <div className="h-3 rounded bg-indigo-300/80" />
          <div className="h-3 rounded bg-indigo-300/90" />
          <div className="h-3 rounded bg-indigo-300/75" />
        </div>
      );
    case 'with-description':
      return (
        <div className="grid h-14 w-full grid-cols-4 gap-1 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="flex flex-col justify-center gap-1 rounded border border-indigo-200 bg-white p-1">
            <div className="h-2 w-full rounded bg-indigo-500" />
            <div className="h-1 w-3/4 rounded-full bg-indigo-200" />
          </div>
          <div className="flex flex-col justify-center gap-1 rounded border border-indigo-200 bg-white p-1">
            <div className="h-2 w-full rounded bg-indigo-400" />
            <div className="h-1 w-3/4 rounded-full bg-indigo-200" />
          </div>
          <div className="flex flex-col justify-center gap-1 rounded border border-indigo-200 bg-white p-1">
            <div className="h-2 w-full rounded bg-indigo-500/80" />
            <div className="h-1 w-3/4 rounded-full bg-indigo-200" />
          </div>
          <div className="flex flex-col justify-center gap-1 rounded border border-indigo-200 bg-white p-1">
            <div className="h-2 w-full rounded bg-indigo-300" />
            <div className="h-1 w-3/4 rounded-full bg-indigo-200" />
          </div>
        </div>
      );
    case 'story-timeline':
      return (
        <div className="flex h-14 w-full items-center gap-2 rounded-md border border-indigo-200 bg-indigo-50/60 px-3">
          <div className="flex flex-col items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-indigo-600" />
            <div className="h-2 w-2 rounded-full bg-indigo-500" />
            <div className="h-2 w-2 rounded-full bg-indigo-300" />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-1.5 w-3/4 rounded-full bg-indigo-400" />
            <div className="h-1.5 w-2/3 rounded-full bg-indigo-300" />
            <div className="h-1.5 w-4/5 rounded-full bg-indigo-200" />
          </div>
        </div>
      );
    case 'statement-large':
      return (
        <div className="flex h-14 w-full flex-col justify-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/60 px-3">
          <div className="h-1.5 w-10 rounded-full bg-indigo-500" />
          <div className="h-2.5 w-4/5 rounded-full bg-indigo-700/80" />
          <div className="h-2 w-3/5 rounded-full bg-indigo-400/70" />
        </div>
      );
    case 'image-text-alternating':
      return (
        <div className="grid h-14 w-full grid-cols-12 gap-2 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="col-span-5 rounded bg-gradient-to-br from-indigo-300 to-indigo-200" />
          <div className="col-span-7 flex flex-col justify-center gap-1.5">
            <div className="h-2 w-3/4 rounded-full bg-indigo-700" />
            <div className="h-1.5 w-full rounded-full bg-indigo-300" />
            <div className="h-1.5 w-4/5 rounded-full bg-indigo-200" />
          </div>
        </div>
      );
    case 'accordion-list':
      return (
        <div className="grid h-14 w-full grid-cols-12 gap-2 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="col-span-5 flex flex-col justify-center gap-1">
            <div className="h-2 w-full rounded-full bg-indigo-700" />
            <div className="h-1.5 w-3/4 rounded-full bg-indigo-300" />
          </div>
          <div className="col-span-7 flex flex-col justify-center gap-1">
            <div className="h-2.5 rounded border border-indigo-200 bg-white" />
            <div className="h-2.5 rounded border border-indigo-200 bg-white" />
            <div className="h-2.5 rounded border border-indigo-200 bg-white" />
          </div>
        </div>
      );
    case 'two-column-split':
      return (
        <div className="grid h-14 w-full grid-cols-12 gap-2 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="col-span-4 flex flex-col justify-center gap-1">
            <div className="h-2 w-full rounded-full bg-indigo-700" />
            <div className="h-1.5 w-3/4 rounded-full bg-indigo-300" />
          </div>
          <div className="col-span-8 flex flex-col justify-center gap-1">
            <div className="h-2.5 rounded border border-indigo-200 bg-white" />
            <div className="h-2.5 rounded border border-indigo-200 bg-white" />
            <div className="h-2.5 rounded border border-indigo-200 bg-white" />
          </div>
        </div>
      );
    case 'single-column':
      return (
        <div className="flex h-14 w-full flex-col items-center justify-center gap-1 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="h-1.5 w-14 rounded-full bg-indigo-700" />
          <div className="h-2 w-4/5 rounded border border-indigo-200 bg-white" />
          <div className="h-2 w-4/5 rounded border border-indigo-200 bg-white" />
          <div className="h-2 w-4/5 rounded border border-indigo-200 bg-white" />
        </div>
      );
    case 'form-with-info':
      return (
        <div className="grid h-14 w-full grid-cols-12 gap-2 rounded-md border border-indigo-200 bg-indigo-50/60 p-2">
          <div className="col-span-5 flex flex-col justify-center gap-1">
            <div className="h-2 w-full rounded-full bg-indigo-700" />
            <div className="h-1.5 w-3/4 rounded-full bg-indigo-300" />
            <div className="h-1.5 w-2/3 rounded-full bg-indigo-300" />
          </div>
          <div className="col-span-7 flex flex-col justify-center gap-1 rounded border border-indigo-200 bg-white p-1">
            <div className="h-1.5 w-full rounded bg-indigo-100" />
            <div className="h-1.5 w-full rounded bg-indigo-100" />
            <div className="h-2 w-8 rounded bg-indigo-600" />
          </div>
        </div>
      );
    default:
      return (
        <div className="flex h-14 w-full flex-col justify-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/60 px-3">
          <div className="h-2 w-1/2 rounded-full bg-indigo-600" />
          <div className="h-1.5 w-full rounded-full bg-indigo-300" />
          <div className="h-1.5 w-4/5 rounded-full bg-indigo-200" />
        </div>
      );
  }
}

export function BlockLibraryDrawer({
  open,
  onClose,
  onInserted,
  isStacked = false,
  activeTab,
  onTabChange,
  onDockDragMove,
  onDockDragEnd,
}: BlockLibraryDrawerProps) {
  const [internalTab, setInternalTab] = useState<LibraryPanelTab>('library');
  const currentTab = activeTab ?? internalTab;
  const setCurrentTab = (next: LibraryPanelTab) => {
    setInternalTab(next);
    onTabChange?.(next);
  };
  const [category, setCategory] = useState<TemplateCategory>('content');
  const [query, setQuery] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDraggingFloat, setIsDraggingFloat] = useState(false);
  const [floatRect, setFloatRect] = useState({ x: 420, y: 84, width: 320, height: 540 });
  const [templatePresets, setTemplatePresets] = useState<Record<string, Record<string, unknown>>>(
    () => loadTemplatePresets(),
  );
  const [settingsTemplateId, setSettingsTemplateId] = useState<string | null>(null);

  const insertBlockAt = useEditorStore((s) => s.insertBlockAt);
  const updateNavbar = useEditorStore((s) => s.updateNavbar);
  const updateFooter = useEditorStore((s) => s.updateFooter);
  const site = useEditorStore((s) => s.site);
  const activePageSlug = useEditorStore((s) => s.activePageSlug);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const applyBlockUpdate = useEditorStore((s) => s.applyBlockUpdate);
  const palette = site.theme.palette;
  const activePage = site.pages.find((p) => p.slug === activePageSlug) ?? site.pages[0];
  const selectedBlock = activePage?.blocks.find((b) => b.id === selectedBlockId) ?? null;
  const libraryDockMode = useEditorStore((s) => s.libraryDockMode);
  const libraryWidth = useEditorStore((s) => s.libraryWidth);
  const setLibraryDockMode = useEditorStore((s) => s.setLibraryDockMode);

  const activeSettingsItem = useMemo(() => {
    if (!settingsTemplateId) return null;
    const found = BLOCK_TEMPLATES.find((t) => t.id === settingsTemplateId);
    return found?.kind === 'block' ? found : null;
  }, [settingsTemplateId]);

  const activeSettingsBlock = useMemo(() => {
    if (!activeSettingsItem) return null;
    return createBlockFromTemplate(
      activeSettingsItem.blockType,
      activeSettingsItem.variant,
      templatePresets[activeSettingsItem.id],
    );
  }, [activeSettingsItem, templatePresets]);

  useEffect(() => {
    if (!settingsTemplateId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSettingsTemplateId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settingsTemplateId]);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOCK_TEMPLATES.filter((item) => {
      if (category === 'header' && item.kind !== 'navbar') return false;
      if (category === 'content' && item.kind !== 'block') return false;
      if (category === 'footer' && item.kind !== 'footer') return false;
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
    const payload: LibraryTemplateItem =
      item.kind === 'block' && templatePresets[item.id]
        ? { ...item, presetProps: templatePresets[item.id] }
        : item;
    e.dataTransfer.setData(DND_TEMPLATE_MIME, JSON.stringify(payload));
    e.dataTransfer.setData('text/plain', item.id);
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  const handleQuickInsert = (item: LibraryTemplateItem) => {
    if (item.kind === 'navbar') {
      updateNavbar(item.preset);
      onInserted?.(`已套用「${item.title}」`);
      return;
    }
    if (item.kind === 'footer') {
      updateFooter(item.preset);
      onInserted?.(`已套用「${item.title}」`);
      return;
    }
    const newBlock = createBlockFromTemplate(
      item.blockType,
      item.variant,
      templatePresets[item.id],
    );
    insertBlockAt(newBlock);
    onInserted?.(`已加入「${item.title}」`);
  };

  const handleUpdateTemplatePreset = (
    item: BlockTemplateItem,
    updater: (current: Block) => Block,
  ) => {
    const current = createBlockFromTemplate(item.blockType, item.variant, templatePresets[item.id]);
    const updated = updater(current);
    const defaultBlock = createBlockFromTemplate(item.blockType, item.variant);
    const diff: Record<string, unknown> = {};
    const updatedProps = updated.props as Record<string, unknown>;
    const defaultProps = defaultBlock.props as Record<string, unknown>;

    for (const key of Object.keys({ ...defaultProps, ...updatedProps })) {
      const nextVal = updatedProps[key];
      const defVal = defaultProps[key];
      if (JSON.stringify(nextVal) !== JSON.stringify(defVal)) {
        diff[key] = nextVal;
      }
    }

    setTemplatePresets((prev) => {
      const next = { ...prev };
      if (Object.keys(diff).length === 0) {
        delete next[item.id];
      } else {
        next[item.id] = diff;
      }
      saveTemplatePresets(next);
      return next;
    });
  };

  const handleResetTemplatePreset = (itemId: string) => {
    setTemplatePresets((prev) => {
      const next = { ...prev };
      delete next[itemId];
      saveTemplatePresets(next);
      return next;
    });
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
          <h2 className="truncate text-base font-semibold text-zinc-900">元件</h2>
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
          {/* Tab Switcher: 元件庫 ｜ 元件設定 */}
          <div className="shrink-0 border-b border-zinc-200 bg-zinc-50 px-2.5 py-1.5">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-200/70 p-0.5">
              <button
                type="button"
                onClick={() => setCurrentTab('library')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-semibold transition-all ${
                  currentTab === 'library'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>元件庫</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('settings')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-semibold transition-all ${
                  currentTab === 'settings'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>元件設定</span>
                {selectedBlock ? (
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-blue-500" />
                ) : null}
              </button>
            </div>
          </div>

          {currentTab === 'settings' ? (
            !selectedBlock ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <p className="text-[15px] font-semibold text-zinc-800">尚未選取元件</p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                  在畫布點選任一區塊，或點擊區塊右上角的齒輪按鈕，即可在此即時細調。
                </p>
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="shrink-0 border-b border-zinc-100 px-3.5 py-2.5">
                  <p className="truncate text-[15px] font-semibold text-zinc-900">
                    {BLOCK_LABELS[selectedBlock.type]} · {getVariantLabel(selectedBlock.variant)}
                  </p>
                  <p className="mt-0.5 text-sm text-zinc-500">調整結果將即時反映在畫布上</p>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
                  <BlockSettingsBody
                    block={selectedBlock}
                    palette={palette}
                    existingBlockIds={activePage?.blocks.map((b) => b.id) ?? []}
                    unconstrained
                    onUpdate={(updater) => applyBlockUpdate(selectedBlock.id, updater)}
                  />
                </div>
              </div>
            )
          ) : (
            <>
              {/* Search */}
              <div className="border-b border-zinc-100 px-3 py-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜尋導覽列、主視覺、卡片..."
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-sm text-zinc-900 outline-none transition-colors focus:border-indigo-400 focus:bg-white"
                  />
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div className="border-b border-zinc-100 px-3 py-2">
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1">
                  {TEMPLATE_CATEGORIES.map((cat) => {
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`cursor-pointer rounded-lg px-2 py-1.5 text-sm font-medium transition-all ${
                          active
                            ? 'bg-white text-zinc-900 shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Template Cards */}
              <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                {filteredTemplates.length === 0 ? (
                  <p className="py-10 text-center text-sm text-zinc-400">
                    {category === 'footer'
                      ? '目前尚無頁尾元件，點擊畫布最下方即可直接編輯頁尾文字'
                      : '找不到符合的區塊樣式'}
                  </p>
                ) : (
                  filteredTemplates.map((item) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item)}
                      className="group cursor-grab rounded-xl border border-zinc-200 bg-white p-2.5 transition-all hover:border-indigo-400 hover:shadow-sm active:cursor-grabbing"
                    >
                      <TemplateWireframe item={item} />
                      <div className="mt-2.5">
                        <div className="flex items-center gap-1">
                          <GripVertical className="h-3.5 w-3.5 shrink-0 text-zinc-300 group-hover:text-indigo-500" />
                          <p className="text-[15px] font-semibold text-zinc-900">{item.title}</p>
                        </div>
                        <p className="mt-1 pl-4 text-sm leading-snug text-zinc-500">
                          {item.description}
                        </p>
                      </div>
                      <div className="mt-2.5 flex items-center justify-end gap-1.5 border-t border-zinc-100 pt-2">
                        {item.kind === 'block' &&
                        hasBlockTypeSettings(item.blockType, item.variant) ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSettingsTemplateId((prev) => (prev === item.id ? null : item.id));
                            }}
                            title="設定此區塊預設樣式"
                            aria-label={`設定 ${item.title} 預設樣式`}
                            className={`relative inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border px-2.5 text-sm font-medium transition-colors ${
                              settingsTemplateId === item.id
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : templatePresets[item.id]
                                  ? 'border-blue-200 bg-blue-50 text-blue-600 hover:border-blue-300 hover:bg-blue-100'
                                  : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white'
                            }`}
                          >
                            <Settings className="h-3.5 w-3.5" />
                            <span>設定</span>
                            {templatePresets[item.id] && settingsTemplateId !== item.id ? (
                              <span
                                aria-hidden="true"
                                className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-white"
                              />
                            ) : null}
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => handleQuickInsert(item)}
                          title={
                            item.kind === 'navbar'
                              ? '套用此導覽列'
                              : item.kind === 'footer'
                                ? '套用此頁尾'
                                : '加到頁面底部'
                          }
                          aria-label={
                            item.kind === 'navbar' || item.kind === 'footer'
                              ? `套用 ${item.title}`
                              : `加入 ${item.title}`
                          }
                          className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>
                            {item.kind === 'navbar' || item.kind === 'footer' ? '套用' : '加入'}
                          </span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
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

      {/* Template Preset Settings Dialog */}
      {activeSettingsItem && activeSettingsBlock ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSettingsItem.title}預設設定`}
          onClick={() => setSettingsTemplateId(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/25 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-2xl border border-zinc-200 bg-white p-4 text-zinc-900 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-2.5">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-zinc-900">
                  {activeSettingsItem.title}
                </p>
                <p className="text-sm text-zinc-500">新增區塊時的預設細調設定</p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsTemplateId(null)}
                aria-label="關閉設定"
                className="cursor-pointer rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <BlockSettingsBody
              block={activeSettingsBlock}
              palette={palette}
              showBlockId={false}
              onUpdate={(updater) => handleUpdateTemplatePreset(activeSettingsItem, updater)}
            />

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
              <button
                type="button"
                disabled={!templatePresets[activeSettingsItem.id]}
                onClick={() => handleResetTemplatePreset(activeSettingsItem.id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>恢復預設</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsTemplateId(null)}
                className="cursor-pointer rounded-lg bg-zinc-900 px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
