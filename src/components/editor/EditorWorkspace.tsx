'use client';

import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

import type { AuthUser } from '@/lib/auth/session';
import { SAMPLE_SITE } from '@/lib/mock/sample-site';
import type { Site } from '@/lib/schemas';
import { type PanelDockMode, useEditorStore } from '@/store/useEditorStore';

import { BlockLibraryDrawer, type LibraryPanelTab } from './BlockLibraryDrawer';
import { ChatPanel } from './ChatPanel';
import { PreviewCanvas } from './PreviewCanvas';
import { TopBar } from './TopBar';

const WORKSPACE_PREFS_KEY = 'ai_cms_workspace_layout_prefs_v2';
const EDITOR_THEME_KEY = 'ai_cms_editor_theme_v1';
const DOCK_EDGE_THRESHOLD = 96;

export type EditorTheme = 'light' | 'dark';

function subscribeEditorTheme(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('ai-cms-editor-theme-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('ai-cms-editor-theme-change', callback);
  };
}

function getEditorThemeSnapshot(): EditorTheme {
  try {
    return window.localStorage.getItem(EDITOR_THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getEditorThemeServerSnapshot(): EditorTheme {
  return 'light';
}

type ResizablePanel = 'chat' | 'library';

export interface EditorWorkspaceProps {
  siteId: string;
  user?: AuthUser;
  initialSite?: Site;
  initialSlug?: string;
  initialPublished?: boolean;
}

export function EditorWorkspace({
  siteId,
  user,
  initialSite,
  initialSlug,
  initialPublished = false,
}: EditorWorkspaceProps) {
  const initSite = useEditorStore((s) => s.initSite);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const cancelPreviewPatch = useEditorStore((s) => s.cancelPreviewPatch);
  const setSelectedBlockId = useEditorStore((s) => s.setSelectedBlockId);
  const hasPreview = useEditorStore((s) => s.previewPatch !== null);

  const chatDockMode = useEditorStore((s) => s.chatDockMode);
  const chatWidth = useEditorStore((s) => s.chatWidth);
  const chatDockOrder = useEditorStore((s) => s.chatDockOrder);
  const setChatDockMode = useEditorStore((s) => s.setChatDockMode);
  const setChatWidth = useEditorStore((s) => s.setChatWidth);
  const setChatDockOrder = useEditorStore((s) => s.setChatDockOrder);

  const libraryDockMode = useEditorStore((s) => s.libraryDockMode);
  const libraryWidth = useEditorStore((s) => s.libraryWidth);
  const libraryDockOrder = useEditorStore((s) => s.libraryDockOrder);
  const setLibraryDockMode = useEditorStore((s) => s.setLibraryDockMode);
  const setLibraryWidth = useEditorStore((s) => s.setLibraryWidth);
  const setLibraryDockOrder = useEditorStore((s) => s.setLibraryDockOrder);

  const leftSplitRatio = useEditorStore((s) => s.leftSplitRatio);
  const rightSplitRatio = useEditorStore((s) => s.rightSplitRatio);
  const setColumnSplitRatio = useEditorStore((s) => s.setColumnSplitRatio);

  const [resizeAxis, setResizeAxis] = useState<'col' | 'row' | null>(null);
  const editorTheme = useSyncExternalStore(
    subscribeEditorTheme,
    getEditorThemeSnapshot,
    getEditorThemeServerSnapshot,
  );
  const [isLibraryOpen, setIsLibraryOpen] = useState(true);
  const [libraryTab, setLibraryTab] = useState<LibraryPanelTab>('library');
  const [isChatOpen, setIsChatOpen] = useState(true);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const [chatAttachRequest, setChatAttachRequest] = useState<{
    blockId: string;
    nonce: number;
  } | null>(null);
  const [dockSnapPreview, setDockSnapPreview] = useState<{
    side: 'left' | 'right';
    slot: 'full' | 'top' | 'bottom';
  } | null>(null);

  useEffect(() => {
    initSite(siteId, initialSite ?? SAMPLE_SITE);
  }, [siteId, initialSite, initSite]);

  const handleToggleEditorTheme = () => {
    const next: EditorTheme = editorTheme === 'dark' ? 'light' : 'dark';
    try {
      window.localStorage.setItem(EDITOR_THEME_KEY, next);
    } catch {
      // 忽略本機儲存寫入失敗
    }
    window.dispatchEvent(new Event('ai-cms-editor-theme-change'));
  };

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WORKSPACE_PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        chatMode?: PanelDockMode;
        chatWidth?: number;
        chatOrder?: number;
        libraryMode?: PanelDockMode;
        libraryWidth?: number;
        libraryOrder?: number;
        leftSplitRatio?: number;
        rightSplitRatio?: number;
      };
      if (
        parsed.chatMode === 'left' ||
        parsed.chatMode === 'right' ||
        parsed.chatMode === 'floating'
      ) {
        setChatDockMode(parsed.chatMode);
      }
      if (typeof parsed.chatWidth === 'number' && Number.isFinite(parsed.chatWidth)) {
        setChatWidth(parsed.chatWidth);
      }
      if (typeof parsed.chatOrder === 'number' && Number.isFinite(parsed.chatOrder)) {
        setChatDockOrder(parsed.chatOrder);
      }
      if (
        parsed.libraryMode === 'left' ||
        parsed.libraryMode === 'right' ||
        parsed.libraryMode === 'floating'
      ) {
        setLibraryDockMode(parsed.libraryMode);
      }
      if (typeof parsed.libraryWidth === 'number' && Number.isFinite(parsed.libraryWidth)) {
        setLibraryWidth(parsed.libraryWidth);
      }
      if (typeof parsed.libraryOrder === 'number' && Number.isFinite(parsed.libraryOrder)) {
        setLibraryDockOrder(parsed.libraryOrder);
      }
      if (typeof parsed.leftSplitRatio === 'number' && Number.isFinite(parsed.leftSplitRatio)) {
        setColumnSplitRatio('left', parsed.leftSplitRatio);
      }
      if (typeof parsed.rightSplitRatio === 'number' && Number.isFinite(parsed.rightSplitRatio)) {
        setColumnSplitRatio('right', parsed.rightSplitRatio);
      }
    } catch {
      // 忽略無效的本機偏好資料
    }
  }, [
    setChatDockMode,
    setChatWidth,
    setChatDockOrder,
    setLibraryDockMode,
    setLibraryWidth,
    setLibraryDockOrder,
    setColumnSplitRatio,
  ]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WORKSPACE_PREFS_KEY,
        JSON.stringify({
          chatMode: chatDockMode,
          chatWidth,
          chatOrder: chatDockOrder,
          libraryMode: libraryDockMode,
          libraryWidth,
          libraryOrder: libraryDockOrder,
          leftSplitRatio,
          rightSplitRatio,
        }),
      );
    } catch {
      // 忽略 storage 配額錯誤
    }
  }, [
    chatDockMode,
    chatWidth,
    chatDockOrder,
    libraryDockMode,
    libraryWidth,
    libraryDockOrder,
    leftSplitRatio,
    rightSplitRatio,
  ]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isEditable) {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y' && !isEditable) {
        e.preventDefault();
        redo();
        return;
      }

      if (e.key === 'Escape') {
        if (hasPreview) {
          cancelPreviewPatch();
        } else {
          setSelectedBlockId(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, cancelPreviewPatch, setSelectedBlockId, hasPreview]);

  const computeDockTarget = (
    panel: ResizablePanel,
    clientX: number,
    clientY: number,
  ): { side: 'left' | 'right'; slot: 'full' | 'top' | 'bottom' } | null => {
    let side: 'left' | 'right' | null = null;
    if (clientX < DOCK_EDGE_THRESHOLD) {
      side = 'left';
    } else if (clientX > window.innerWidth - DOCK_EDGE_THRESHOLD) {
      side = 'right';
    }
    if (!side) return null;

    const otherIsVisible = panel === 'chat' ? isLibraryOpen : isChatOpen;
    const otherSide = panel === 'chat' ? libraryDockMode : chatDockMode;
    if (otherIsVisible && otherSide === side) {
      const midY = (window.innerHeight + 56) / 2;
      return { side, slot: clientY < midY ? 'top' : 'bottom' };
    }
    return { side, slot: 'full' };
  };

  const handleDockDragMove = (panel: ResizablePanel, clientX: number, clientY: number) => {
    setDockSnapPreview(computeDockTarget(panel, clientX, clientY));
  };

  const handleDockDragEnd = (panel: ResizablePanel, clientX: number, clientY: number): boolean => {
    const target = computeDockTarget(panel, clientX, clientY);
    setDockSnapPreview(null);
    if (!target) return false;

    if (panel === 'chat') {
      setChatDockMode(target.side);
      if (target.slot === 'top') {
        setChatDockOrder(0);
        setLibraryDockOrder(1);
      } else if (target.slot === 'bottom') {
        setChatDockOrder(1);
        setLibraryDockOrder(0);
      }
    } else {
      setLibraryDockMode(target.side);
      if (target.slot === 'top') {
        setLibraryDockOrder(0);
        setChatDockOrder(1);
      } else if (target.slot === 'bottom') {
        setLibraryDockOrder(1);
        setChatDockOrder(0);
      }
    }
    return true;
  };

  const handleColumnWidthResize = (
    e: ReactPointerEvent<HTMLDivElement>,
    side: 'left' | 'right',
    primaryPanel: ResizablePanel,
  ) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = primaryPanel === 'chat' ? chatWidth : libraryWidth;
    setResizeAxis('col');

    const handleMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const nextWidth = side === 'left' ? startWidth + deltaX : startWidth - deltaX;
      const maxAllowed = Math.min(680, Math.max(300, window.innerWidth - 360));
      const clamped = Math.min(Math.max(260, nextWidth), maxAllowed);

      if (primaryPanel === 'chat') {
        setChatWidth(clamped);
      } else {
        setLibraryWidth(clamped);
      }
    };

    const handleUp = () => {
      setResizeAxis(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleRowSplitResize = (e: ReactPointerEvent<HTMLDivElement>, side: 'left' | 'right') => {
    e.preventDefault();
    const container = e.currentTarget.parentElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    setResizeAxis('row');

    const handleMove = (moveEvent: PointerEvent) => {
      const ratio = (moveEvent.clientY - rect.top) / rect.height;
      setColumnSplitRatio(side, ratio);
    };

    const handleUp = () => {
      setResizeAxis(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const getColumnPanels = (side: 'left' | 'right'): ResizablePanel[] => {
    const items: Array<{ id: ResizablePanel; order: number }> = [];
    if (isLibraryOpen && libraryDockMode === side) {
      items.push({ id: 'library', order: libraryDockOrder });
    }
    if (isChatOpen && chatDockMode === side) {
      items.push({ id: 'chat', order: chatDockOrder });
    }
    items.sort((a, b) => a.order - b.order);
    return items.slice(0, 2).map((item) => item.id);
  };

  const handleAddBlockToChat = (blockId: string) => {
    setSelectedBlockId(blockId);
    setIsChatOpen(true);
    setChatAttachRequest({ blockId, nonce: Date.now() });
  };

  const handleOpenBlockSettings = (blockId: string) => {
    setSelectedBlockId(blockId);
    setIsLibraryOpen(true);
    setLibraryTab('settings');
  };

  const renderPanelElement = (panel: ResizablePanel, isStacked: boolean) => {
    if (panel === 'chat') {
      return (
        <ChatPanel
          key="panel-chat"
          isStacked={isStacked}
          attachBlockRequest={chatAttachRequest}
          onClose={() => setIsChatOpen(false)}
          onDockDragMove={(x, y) => handleDockDragMove('chat', x, y)}
          onDockDragEnd={(x, y) => handleDockDragEnd('chat', x, y)}
        />
      );
    }
    return (
      <BlockLibraryDrawer
        key="panel-library"
        open={isLibraryOpen}
        isStacked={isStacked}
        activeTab={libraryTab}
        onTabChange={setLibraryTab}
        onClose={() => setIsLibraryOpen(false)}
        onDockDragMove={(x, y) => handleDockDragMove('library', x, y)}
        onDockDragEnd={(x, y) => handleDockDragEnd('library', x, y)}
      />
    );
  };

  const renderDockedColumn = (side: 'left' | 'right') => {
    const panels = getColumnPanels(side);
    if (panels.length === 0) return null;

    const isStacked = panels.length === 2;
    const widthOwner: ResizablePanel = panels.includes('chat') ? 'chat' : 'library';
    const columnWidth = widthOwner === 'chat' ? chatWidth : libraryWidth;
    const splitRatio = side === 'left' ? leftSplitRatio : rightSplitRatio;

    const colBorderClass =
      side === 'left' ? 'border-r border-zinc-200' : 'border-l border-zinc-200';
    const widthHandle = (
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={side === 'left' ? '拖曳調整左側欄位寬度' : '拖曳調整右側欄位寬度'}
        onPointerDown={(e) => handleColumnWidthResize(e, side, widthOwner)}
        className={`hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center transition-colors lg:flex ${
          resizeAxis === 'col' ? 'bg-indigo-500' : 'bg-zinc-200/80 hover:bg-indigo-400/70'
        }`}
      >
        <div className="h-8 w-0.5 rounded-full bg-zinc-400/80" />
      </div>
    );

    const columnBody = isStacked ? (
      <div
        style={{ '--dock-col-w': `${columnWidth}px` } as React.CSSProperties}
        className={`flex h-full w-full shrink-0 flex-col overflow-hidden bg-white lg:w-[var(--dock-col-w)] ${colBorderClass}`}
      >
        <div style={{ height: `${Math.round(splitRatio * 100)}%` }} className="min-h-0 w-full">
          {renderPanelElement(panels[0], true)}
        </div>
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="拖曳調整上下區塊高度"
          onPointerDown={(e) => handleRowSplitResize(e, side)}
          className={`flex h-1.5 shrink-0 cursor-row-resize items-center justify-center transition-colors ${
            resizeAxis === 'row' ? 'bg-indigo-500' : 'bg-zinc-200/90 hover:bg-indigo-400/70'
          }`}
        >
          <div className="h-0.5 w-8 rounded-full bg-zinc-400/80" />
        </div>
        <div className="min-h-0 flex-1 w-full">{renderPanelElement(panels[1], true)}</div>
      </div>
    ) : (
      renderPanelElement(panels[0], false)
    );

    return side === 'left' ? (
      <>
        {columnBody}
        {widthHandle}
      </>
    ) : (
      <>
        {widthHandle}
        {columnBody}
      </>
    );
  };

  return (
    <div
      data-editor-theme={editorTheme}
      className={`flex h-screen flex-col overflow-hidden bg-zinc-100 ${
        resizeAxis === 'col'
          ? 'cursor-col-resize select-none'
          : resizeAxis === 'row'
            ? 'cursor-row-resize select-none'
            : ''
      }`}
    >
      <TopBar
        user={user}
        initialSlug={initialSlug ?? siteId}
        initialPublished={initialPublished}
        isLibraryOpen={isLibraryOpen}
        onToggleLibrary={() => setIsLibraryOpen((prev) => !prev)}
        isChatOpen={isChatOpen}
        onToggleChat={() => setIsChatOpen((prev) => !prev)}
        editorTheme={editorTheme}
        onToggleEditorTheme={handleToggleEditorTheme}
      />

      <main className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Dock Snap Drop Zone Overlay (supports full column, top half, bottom half) */}
        {dockSnapPreview && (
          <div
            className={`pointer-events-none fixed z-[60] flex w-28 items-center justify-center rounded-2xl border-2 border-dashed border-indigo-500 bg-indigo-500/15 backdrop-blur-[2px] ${
              dockSnapPreview.side === 'left' ? 'left-3' : 'right-3'
            } ${
              dockSnapPreview.slot === 'full'
                ? 'bottom-3 top-[68px]'
                : dockSnapPreview.slot === 'top'
                  ? 'top-[68px] h-[calc(50%-44px)]'
                  : 'bottom-3 h-[calc(50%-44px)]'
            }`}
          >
            <span className="rounded-full bg-indigo-600 px-2.5 py-1 text-sm font-semibold text-white shadow">
              {dockSnapPreview.side === 'left'
                ? dockSnapPreview.slot === 'top'
                  ? '停靠左上'
                  : dockSnapPreview.slot === 'bottom'
                    ? '停靠左下'
                    : '停靠左側'
                : dockSnapPreview.slot === 'top'
                  ? '停靠右上'
                  : dockSnapPreview.slot === 'bottom'
                    ? '停靠右下'
                    : '停靠右側'}
            </span>
          </div>
        )}

        {/* Left Docked Column (max 2 stacked panels) */}
        {renderDockedColumn('left')}

        {/* Center Preview Canvas */}
        <PreviewCanvas
          onAddBlockToChat={handleAddBlockToChat}
          onOpenBlockSettings={handleOpenBlockSettings}
          activeSettingsBlockId={
            isLibraryOpen && libraryTab === 'settings' ? selectedBlockId : null
          }
        />

        {/* Right Docked Column (max 2 stacked panels) */}
        {renderDockedColumn('right')}

        {/* Floating Panels */}
        {isChatOpen && chatDockMode === 'floating' && renderPanelElement('chat', false)}
        {isLibraryOpen && libraryDockMode === 'floating' && renderPanelElement('library', false)}
      </main>
    </div>
  );
}
