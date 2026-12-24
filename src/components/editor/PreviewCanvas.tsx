'use client';

import { type DragEvent, useEffect, useMemo, useRef, useState } from 'react';

import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  MessageSquarePlus,
  MousePointerClick,
  Pencil,
  Trash2,
} from 'lucide-react';

const DND_REORDER_MIME = 'application/x-ai-cms-reorder-block';

import { BlockRenderer, SiteFooter, SiteNavbar } from '@/components/blocks';
import {
  appendItemByPath,
  InlineEditProvider,
  removeItemByPath,
  reorderItemByPath,
  setValueByPath,
} from '@/components/blocks/EditableText';
import { getVariantLabel } from '@/lib/editor/block-meta';
import {
  createBlockFromTemplate,
  DND_TEMPLATE_MIME,
  type LibraryTemplateItem,
} from '@/lib/editor/block-templates';
import { resolveFooter, resolveNavbar } from '@/lib/schemas/site';
import { themeToCssVars } from '@/lib/utils/theme-vars';
import { resolvePreviewState, useEditorStore, VIEWPORT_PRESETS } from '@/store/useEditorStore';

import { BlockSettingsPopover } from './BlockSettingsPopover';
import { CanvasViewToolbar } from './CanvasViewToolbar';
import { FooterEditorPopover } from './FooterEditorPopover';
import { NavbarEditorPopover } from './NavbarEditorPopover';
import { PreviewToolbar } from './PreviewToolbar';

export interface PreviewCanvasProps {
  onAddBlockToChat?: (blockId: string) => void;
  onOpenBlockSettings?: (blockId: string) => void;
  activeSettingsBlockId?: string | null;
}

export function PreviewCanvas({ onAddBlockToChat, onOpenBlockSettings }: PreviewCanvasProps = {}) {
  const site = useEditorStore((s) => s.site);
  const activePageSlug = useEditorStore((s) => s.activePageSlug);
  const previewPatch = useEditorStore((s) => s.previewPatch);
  const hoveredCandidateIndex = useEditorStore((s) => s.hoveredCandidateIndex);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const viewport = useEditorStore((s) => s.viewport);
  const canvasZoom = useEditorStore((s) => s.canvasZoom);
  const autoFitZoom = useEditorStore((s) => s.autoFitZoom);

  const setSelectedBlockId = useEditorStore((s) => s.setSelectedBlockId);
  const setEffectiveZoom = useEditorStore((s) => s.setEffectiveZoom);
  const commitPreviewPatch = useEditorStore((s) => s.commitPreviewPatch);
  const cyclePreviewCandidate = useEditorStore((s) => s.cyclePreviewCandidate);
  const cancelPreviewPatch = useEditorStore((s) => s.cancelPreviewPatch);
  const insertBlockAt = useEditorStore((s) => s.insertBlockAt);
  const reorderBlocks = useEditorStore((s) => s.reorderBlocks);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);
  const updateNavbar = useEditorStore((s) => s.updateNavbar);
  const updateFooter = useEditorStore((s) => s.updateFooter);
  const applyBlockUpdate = useEditorStore((s) => s.applyBlockUpdate);

  const [isEditingNavbar, setIsEditingNavbar] = useState(false);
  const [isEditingFooter, setIsEditingFooter] = useState(false);
  const [settingsBlockId, setSettingsBlockId] = useState<string | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null);
  const [dragKind, setDragKind] = useState<'template' | 'reorder' | null>(null);
  const [isDraggingOverNav, setIsDraggingOverNav] = useState(false);

  const previewNodeRef = useRef<HTMLDivElement | null>(null);
  const canvasSectionRef = useRef<HTMLElement | null>(null);
  const canvasFrameRef = useRef<HTMLDivElement | null>(null);
  const [availableWidth, setAvailableWidth] = useState<number>(0);
  const [unscaledHeight, setUnscaledHeight] = useState<number>(0);

  const resolved = useMemo(
    () => resolvePreviewState(site, activePageSlug, previewPatch, hoveredCandidateIndex),
    [site, activePageSlug, previewPatch, hoveredCandidateIndex],
  );
  const resolvedNavbar = useMemo(
    () =>
      resolveNavbar({
        ...site,
        theme: resolved.theme,
      }),
    [site, resolved.theme],
  );
  const resolvedFooter = useMemo(
    () =>
      resolveFooter({
        ...site,
        theme: resolved.theme,
      }),
    [site, resolved.theme],
  );

  // Smoothly bring the newly proposed/replaced preview block into view.
  useEffect(() => {
    if (resolved.previewTargetBlockId && previewNodeRef.current) {
      previewNodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [resolved.previewTargetBlockId, previewPatch]);

  const isThemePreview = previewPatch?.kind === 'theme';
  const activePreset = VIEWPORT_PRESETS.find((p) => p.id === viewport) ?? VIEWPORT_PRESETS[0];
  const isFixedWidth = activePreset.width !== null;
  const isMobileFrame = activePreset.category === 'mobile' && activePreset.framed;
  const isTabletFrame = activePreset.category === 'tablet' && activePreset.framed;

  // Observe available canvas width for automatic scaling
  useEffect(() => {
    const el = canvasSectionRef.current;
    if (!el) return;
    const updateWidth = () => {
      // Reserve horizontal padding (~48px) so the frame never touches the edges
      setAvailableWidth(Math.max(0, el.clientWidth - 48));
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Observe unscaled frame height so scaled wrapper avoids extra blank scroll space
  useEffect(() => {
    const el = canvasFrameRef.current;
    if (!el) return;
    const updateHeight = () => {
      setUnscaledHeight(el.offsetHeight);
    };
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [resolved.blocks, activePreset.width]);

  const effectiveScale = useMemo(() => {
    if (!autoFitZoom) return canvasZoom;
    if (activePreset.width === null || availableWidth <= 0) return 1;
    const frameExtra = isMobileFrame ? 16 : isTabletFrame ? 12 : 0;
    const targetOuterWidth = activePreset.width + frameExtra;
    if (availableWidth < targetOuterWidth) {
      return Math.max(0.25, availableWidth / targetOuterWidth);
    }
    return 1;
  }, [autoFitZoom, canvasZoom, activePreset.width, availableWidth, isMobileFrame, isTabletFrame]);

  const inverseScaleStyle = useMemo(() => {
    if (effectiveScale === 1) return null;
    const inv = 1 / effectiveScale;
    const offset = `${Math.round(12 * inv)}px`;
    const navOffset = `${Math.round(6 * inv)}px`;
    return {
      topLeft: {
        top: offset,
        left: offset,
        transform: `scale(${inv})`,
        transformOrigin: 'top left',
      } as const,
      topRight: {
        top: offset,
        right: offset,
        transform: `scale(${inv})`,
        transformOrigin: 'top right',
      } as const,
      topCenter: {
        top: offset,
        transform: `translateX(-50%) scale(${inv})`,
        transformOrigin: 'top center',
      } as const,
      navCenter: {
        top: navOffset,
        transform: `translateX(-50%) scale(${inv})`,
        transformOrigin: 'top center',
      } as const,
    };
  }, [effectiveScale]);

  useEffect(() => {
    setEffectiveZoom(effectiveScale);
  }, [effectiveScale, setEffectiveZoom]);

  const handleMoveBlock = (blockId: string, direction: 'up' | 'down') => {
    const page = site.pages.find((p) => p.slug === activePageSlug) ?? site.pages[0];
    if (!page) return;
    const ids = page.blocks.map((b) => b.id);
    const idx = ids.indexOf(blockId);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= ids.length) return;
    [ids[idx], ids[swapIdx]] = [ids[swapIdx], ids[idx]];
    reorderBlocks(page.slug, ids);
  };

  const parseDroppedTemplate = (e: DragEvent<HTMLElement>): LibraryTemplateItem | null => {
    const raw = e.dataTransfer.getData(DND_TEMPLATE_MIME);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as LibraryTemplateItem;
    } catch {
      return null;
    }
  };

  const isTemplateDrag = (e: DragEvent<HTMLElement>): boolean =>
    Array.from(e.dataTransfer.types).includes(DND_TEMPLATE_MIME);

  const isReorderDrag = (e: DragEvent<HTMLElement>): boolean =>
    Array.from(e.dataTransfer.types).includes(DND_REORDER_MIME);

  const handleReorderDropAt = (e: DragEvent<HTMLElement>, targetIndex: number) => {
    const sourceId = e.dataTransfer.getData(DND_REORDER_MIME) || draggedBlockId;
    setDropTargetIndex(null);
    setDraggedBlockId(null);
    setDragKind(null);
    if (!sourceId) return;

    e.preventDefault();
    e.stopPropagation();

    const page = site.pages.find((p) => p.slug === activePageSlug) ?? site.pages[0];
    if (!page) return;
    const ids = page.blocks.map((b) => b.id);
    const fromIdx = ids.indexOf(sourceId);
    if (fromIdx < 0) return;

    const [moved] = ids.splice(fromIdx, 1);
    const adjustedIndex = fromIdx < targetIndex ? targetIndex - 1 : targetIndex;
    const clampedIndex = Math.min(Math.max(0, adjustedIndex), ids.length);
    if (clampedIndex === fromIdx) return;

    ids.splice(clampedIndex, 0, moved);
    reorderBlocks(page.slug, ids);
    setSelectedBlockId(moved);
  };

  const handleTemplateDropAt = (e: DragEvent<HTMLElement>, index: number) => {
    const item = parseDroppedTemplate(e);
    setDropTargetIndex(null);
    setDragKind(null);
    setIsDraggingOverNav(false);
    if (!item) return;
    e.preventDefault();
    e.stopPropagation();

    if (item.kind === 'navbar') {
      updateNavbar(item.preset);
      return;
    }
    if (item.kind === 'footer') {
      updateFooter(item.preset);
      return;
    }
    const newBlock = createBlockFromTemplate(item.blockType, item.variant, item.presetProps);
    insertBlockAt(newBlock, index);
  };

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <section
        ref={canvasSectionRef}
        aria-label="即時預覽畫布"
        onClick={() => {
          setSelectedBlockId(null);
          setSettingsBlockId(null);
          setIsEditingNavbar(false);
          setIsEditingFooter(false);
        }}
        onDragOver={(e) => {
          if (!isTemplateDrag(e) && !isReorderDrag(e)) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = isReorderDrag(e) ? 'move' : 'copy';
          if (isTemplateDrag(e) && dropTargetIndex === null) {
            setDragKind('template');
            setDropTargetIndex(resolved.blocks.length);
          }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDropTargetIndex(null);
            setIsDraggingOverNav(false);
          }
        }}
        onDrop={(e) => {
          const targetIdx = dropTargetIndex ?? resolved.blocks.length;
          if (isReorderDrag(e)) {
            handleReorderDropAt(e, targetIdx);
          } else if (isTemplateDrag(e)) {
            handleTemplateDropAt(e, targetIdx);
          }
        }}
        className="relative flex-1 overflow-y-auto bg-zinc-200/80"
      >
        {/* Floating Theme Preview Toolbar */}
        {isThemePreview && (
          <div className="sticky top-4 z-40 flex justify-center px-4">
            <PreviewToolbar
              label={resolved.previewActionLabel ?? '主題風格預覽'}
              activeIndex={null}
              candidateCount={1}
              canCycle={false}
              onApply={() => commitPreviewPatch()}
              onCycle={cyclePreviewCandidate}
              onCancel={cancelPreviewPatch}
            />
          </div>
        )}

        {/* Canvas Shell */}
        <div
          className={`mx-auto transition-all duration-300 ${
            isFixedWidth
              ? 'flex flex-col items-center px-4 pt-6 pb-20 lg:px-6'
              : 'min-h-full w-full p-4 pb-20 lg:p-6 lg:pb-20'
          }`}
        >
          <div
            className="relative flex items-start justify-center"
            style={
              isFixedWidth && activePreset.width !== null
                ? {
                    width: `${Math.round(
                      (activePreset.width + (isMobileFrame ? 16 : isTabletFrame ? 12 : 0)) *
                        effectiveScale,
                    )}px`,
                    height:
                      unscaledHeight > 0 && effectiveScale !== 1
                        ? `${Math.round(unscaledHeight * effectiveScale)}px`
                        : undefined,
                  }
                : { width: '100%' }
            }
          >
            <div
              ref={canvasFrameRef}
              data-cms-canvas-frame="true"
              onClick={(e) => e.stopPropagation()}
              style={{
                ...themeToCssVars(resolved.theme),
                ...(activePreset.width !== null
                  ? {
                      width: `${activePreset.width}px`,
                      minWidth: `${activePreset.width}px`,
                    }
                  : {}),
                ...(effectiveScale !== 1
                  ? {
                      transform: `scale(${effectiveScale})`,
                      transformOrigin: 'top center',
                    }
                  : {}),
              }}
              className={`@container w-full shrink-0 overflow-clip bg-white transition-shadow duration-300 ${
                isMobileFrame
                  ? 'rounded-[28px] border-8 border-zinc-800 shadow-2xl'
                  : isTabletFrame
                    ? 'rounded-[20px] border-[6px] border-zinc-700 shadow-xl'
                    : isFixedWidth
                      ? 'min-h-[640px] rounded-2xl border border-zinc-300/80 shadow-md'
                      : 'min-h-full rounded-2xl border border-zinc-300/80 shadow-sm'
              } ${isThemePreview ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-zinc-200' : ''}`}
            >
              {/* Editable Site Top Nav Bar */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedBlockId(null);
                  setSettingsBlockId(null);
                  setIsEditingFooter(false);
                  setIsEditingNavbar((prev) => !prev);
                }}
                onDragOver={(e) => {
                  if (!isTemplateDrag(e)) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'copy';
                  setIsDraggingOverNav(true);
                }}
                onDragLeave={() => setIsDraggingOverNav(false)}
                onDrop={(e) => handleTemplateDropAt(e, 0)}
                className={`group/nav ${
                  resolvedNavbar.sticky ? 'sticky top-0 z-30' : 'relative'
                } cursor-pointer transition-shadow ${
                  isDraggingOverNav
                    ? 'z-30 outline-[3px] -outline-offset-[3px] outline-dashed outline-indigo-500'
                    : isEditingNavbar
                      ? 'z-30 outline-2 -outline-offset-2 outline-blue-500'
                      : 'hover:outline hover:-outline-offset-1 hover:outline-blue-400/70'
                }`}
              >
                <div
                  style={inverseScaleStyle?.navCenter}
                  className={`pointer-events-none absolute left-1/2 top-1.5 z-30 inline-flex -translate-x-1/2 items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-medium shadow-sm transition-opacity ${
                    isEditingNavbar
                      ? 'bg-blue-600 text-white opacity-100'
                      : 'bg-zinc-900/80 text-white opacity-0 group-hover/nav:opacity-100'
                  }`}
                >
                  <Pencil className="h-2.5 w-2.5" />
                  <span>導覽列 · 點擊編輯</span>
                </div>

                <SiteNavbar
                  brandText={resolvedNavbar.brandText}
                  logoUrl={resolvedNavbar.logoUrl}
                  links={resolvedNavbar.links}
                  ctaText={resolvedNavbar.ctaText}
                  ctaHref={resolvedNavbar.ctaHref}
                  showCta={resolvedNavbar.showCta}
                  sticky={resolvedNavbar.sticky}
                  isEditing
                />

                {isEditingNavbar && (
                  <NavbarEditorPopover
                    initialValue={resolvedNavbar}
                    onSave={(nextNavbar) => updateNavbar(nextNavbar)}
                    onClose={() => setIsEditingNavbar(false)}
                  />
                )}
              </div>

              {/* Blocks wrapped strictly outside BlockRenderer */}
              {resolved.blocks.length === 0 ? (
                <div
                  onDragOver={(e) => {
                    if (!isTemplateDrag(e)) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'copy';
                    setDropTargetIndex(0);
                  }}
                  onDragLeave={() => setDropTargetIndex(null)}
                  onDrop={(e) => handleTemplateDropAt(e, 0)}
                  className={`m-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-28 text-center transition-colors ${
                    dropTargetIndex === 0
                      ? 'border-indigo-500 bg-indigo-50/70 text-indigo-700'
                      : 'border-zinc-300 text-zinc-500'
                  }`}
                >
                  <MousePointerClick className="mb-3 h-8 w-8 text-zinc-400" />
                  <p className="text-sm font-medium">拖曳左側區塊到這裡，或透過 AI 對話生成</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    點擊上方「區塊庫」即可瀏覽導覽列、主視覺與各種排列樣式。
                  </p>
                </div>
              ) : (
                resolved.blocks.map((block, index) => {
                  const isPreviewTarget = resolved.previewTargetBlockId === block.id;
                  const isSelected = !isPreviewTarget && selectedBlockId === block.id;
                  const canMoveUp = !previewPatch && index > 0;
                  const canMoveDown = !previewPatch && index < resolved.blocks.length - 1;
                  const isDropBefore = dropTargetIndex === index;
                  const isDropAfter =
                    dropTargetIndex === index + 1 && index === resolved.blocks.length - 1;
                  const isBeingDragged = draggedBlockId === block.id;
                  const dropLabel = dragKind === 'reorder' ? '移至此處' : '放置於此處';

                  return (
                    <div
                      key={block.id}
                      ref={isPreviewTarget ? previewNodeRef : undefined}
                      draggable={!previewPatch && !isPreviewTarget}
                      onDragStart={(e) => {
                        if (previewPatch || isPreviewTarget) return;
                        e.dataTransfer.setData(DND_REORDER_MIME, block.id);
                        e.dataTransfer.effectAllowed = 'move';
                        setDraggedBlockId(block.id);
                        setDragKind('reorder');
                      }}
                      onDragEnd={() => {
                        setDraggedBlockId(null);
                        setDropTargetIndex(null);
                        setDragKind(null);
                      }}
                      onDragOver={(e) => {
                        const templateDrag = isTemplateDrag(e);
                        const reorderDrag = isReorderDrag(e);
                        if (!templateDrag && !reorderDrag) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = reorderDrag ? 'move' : 'copy';
                        if (reorderDrag && dragKind !== 'reorder') setDragKind('reorder');
                        if (templateDrag && dragKind !== 'template') setDragKind('template');
                        const rect = e.currentTarget.getBoundingClientRect();
                        const isTopHalf = e.clientY - rect.top < rect.height / 2;
                        setDropTargetIndex(isTopHalf ? index : index + 1);
                      }}
                      onDragLeave={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          setDropTargetIndex(null);
                        }
                      }}
                      onDrop={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const isTopHalf = e.clientY - rect.top < rect.height / 2;
                        const targetIdx = isTopHalf ? index : index + 1;
                        if (isReorderDrag(e)) {
                          handleReorderDropAt(e, targetIdx);
                        } else {
                          handleTemplateDropAt(e, targetIdx);
                        }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsEditingNavbar(false);
                        if (settingsBlockId && settingsBlockId !== block.id) {
                          setSettingsBlockId(null);
                        }
                        if (!isPreviewTarget) {
                          setSelectedBlockId(block.id);
                          onOpenBlockSettings?.(block.id);
                        }
                      }}
                      className={`group relative cursor-pointer transition-all ${
                        isBeingDragged ? 'opacity-45' : ''
                      } ${
                        isPreviewTarget
                          ? 'z-20 outline-[3px] -outline-offset-[3px] outline-dashed outline-indigo-500'
                          : isSelected
                            ? 'z-10'
                            : 'hover:outline-2 hover:-outline-offset-2 hover:outline-blue-400/80'
                      }`}
                    >
                      {/* High-contrast double-ring selection overlay (border only, no tint) */}
                      {isSelected && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-20 ring-4 ring-inset ring-blue-500 shadow-[inset_0_0_0_6px_rgba(255,255,255,0.88)]"
                        />
                      )}

                      {isDropBefore && (
                        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 h-1.5 bg-blue-500 shadow-md">
                          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600 px-3 py-0.5 text-sm font-semibold text-white shadow ring-2 ring-white">
                            {dropLabel}
                          </span>
                        </div>
                      )}
                      {isDropAfter && (
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-1.5 bg-blue-500 shadow-md">
                          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600 px-3 py-0.5 text-sm font-semibold text-white shadow ring-2 ring-white">
                            {dropLabel}
                          </span>
                        </div>
                      )}
                      {/* Floating Preview Toolbar on Proposed Block */}
                      {isPreviewTarget && previewPatch?.kind === 'block' && (
                        <div
                          style={inverseScaleStyle?.topCenter}
                          className="absolute left-1/2 top-3 z-40 -translate-x-1/2 px-2"
                        >
                          <PreviewToolbar
                            label={resolved.previewActionLabel ?? '預覽中'}
                            activeIndex={resolved.activeCandidateIndex}
                            candidateCount={resolved.candidateCount}
                            canCycle={resolved.candidateCount > 1}
                            onApply={() => commitPreviewPatch()}
                            onCycle={cyclePreviewCandidate}
                            onCancel={cancelPreviewPatch}
                          />
                        </div>
                      )}

                      {/* External Label & Drag Handle Badge (Non-preview blocks) */}
                      {!isPreviewTarget && (
                        <div
                          title="按住此區塊可上下拖曳排序"
                          style={inverseScaleStyle?.topLeft}
                          className={`absolute left-3 top-3 z-30 flex cursor-grab items-center gap-1 rounded-full px-2.5 py-1 text-sm font-medium shadow-lg backdrop-blur-sm transition-opacity active:cursor-grabbing ${
                            isSelected
                              ? 'bg-blue-600 text-white opacity-100 ring-2 ring-white/90'
                              : 'bg-zinc-900/85 text-white opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <GripVertical className="h-3 w-3 opacity-85" />
                          <span>{getVariantLabel(block.variant)}</span>
                        </div>
                      )}

                      {/* Reorder / Add to Chat / Delete controls */}
                      {!isPreviewTarget && !previewPatch && isSelected && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={inverseScaleStyle?.topRight}
                          className="absolute right-3 top-3 z-30 flex items-center gap-0.5 rounded-full bg-zinc-900/90 p-1 text-white shadow-md backdrop-blur-sm transition-opacity opacity-100"
                        >
                          {onAddBlockToChat && (
                            <>
                              <button
                                type="button"
                                onClick={() => onAddBlockToChat(block.id)}
                                title="將此區塊加入聊天室"
                                aria-label="將此區塊加入聊天室"
                                className="cursor-pointer rounded-full p-1 text-indigo-300 transition-colors hover:bg-indigo-500/25 hover:text-indigo-200"
                              >
                                <MessageSquarePlus className="h-3.5 w-3.5" />
                              </button>
                              <span className="mx-0.5 h-3.5 w-px bg-white/20" />
                            </>
                          )}
                          <button
                            type="button"
                            disabled={!canMoveUp}
                            onClick={() => handleMoveBlock(block.id, 'up')}
                            title="上移區塊"
                            aria-label="上移區塊"
                            className="cursor-pointer rounded-full p-1 transition-colors hover:bg-white/15 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!canMoveDown}
                            onClick={() => handleMoveBlock(block.id, 'down')}
                            title="下移區塊"
                            aria-label="下移區塊"
                            className="cursor-pointer rounded-full p-1 transition-colors hover:bg-white/15 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <span className="mx-0.5 h-3.5 w-px bg-white/20" />
                          <button
                            type="button"
                            onClick={() => {
                              if (settingsBlockId === block.id) setSettingsBlockId(null);
                              deleteBlock(block.id);
                            }}
                            title="刪除此區塊"
                            aria-label="刪除此區塊"
                            className="cursor-pointer rounded-full p-1 text-rose-300 transition-colors hover:bg-rose-500/25 hover:text-rose-200"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      {!onOpenBlockSettings &&
                        settingsBlockId === block.id &&
                        !previewPatch &&
                        !isPreviewTarget && (
                          <BlockSettingsPopover
                            block={block}
                            palette={resolved.theme.palette}
                            existingBlockIds={resolved.blocks.map((b) => b.id)}
                            onUpdate={(updater) => {
                              let nextId = block.id;
                              applyBlockUpdate(block.id, (current) => {
                                const updated = updater(current);
                                nextId = updated.id;
                                return updated;
                              });
                              if (nextId !== block.id) {
                                setSettingsBlockId(nextId);
                              }
                            }}
                            onClose={() => setSettingsBlockId(null)}
                          />
                        )}

                      <InlineEditProvider
                        enabled={!isPreviewTarget && !previewPatch}
                        onTextCommit={(targetBlockId, fieldPath, nextValue) => {
                          applyBlockUpdate(targetBlockId, (current) =>
                            setValueByPath(current, fieldPath, nextValue),
                          );
                        }}
                        onItemAdd={(targetBlockId, arrayPath, newItem) => {
                          applyBlockUpdate(targetBlockId, (current) =>
                            appendItemByPath(current, arrayPath, newItem),
                          );
                        }}
                        onItemRemove={(targetBlockId, arrayPath, itemIdx) => {
                          applyBlockUpdate(targetBlockId, (current) =>
                            removeItemByPath(current, arrayPath, itemIdx),
                          );
                        }}
                        onItemReorder={(targetBlockId, arrayPath, fromIdx, toIdx) => {
                          applyBlockUpdate(targetBlockId, (current) =>
                            reorderItemByPath(current, arrayPath, fromIdx, toIdx),
                          );
                        }}
                      >
                        <BlockRenderer block={block} />
                      </InlineEditProvider>
                    </div>
                  );
                })
              )}

              {/* Editable Site Footer */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedBlockId(null);
                  setSettingsBlockId(null);
                  setIsEditingNavbar(false);
                  setIsEditingFooter((prev) => !prev);
                }}
                onDragOver={(e) => {
                  if (!isTemplateDrag(e) && !isReorderDrag(e)) return;
                  e.preventDefault();
                  e.stopPropagation();
                  e.dataTransfer.dropEffect = isReorderDrag(e) ? 'move' : 'copy';
                  setDragKind(isReorderDrag(e) ? 'reorder' : 'template');
                  setDropTargetIndex(resolved.blocks.length);
                }}
                onDrop={(e) => {
                  if (isReorderDrag(e)) {
                    handleReorderDropAt(e, resolved.blocks.length);
                  } else if (isTemplateDrag(e)) {
                    handleTemplateDropAt(e, resolved.blocks.length);
                  }
                }}
                className={`group/footer relative cursor-pointer transition-shadow ${
                  dropTargetIndex === resolved.blocks.length && resolved.blocks.length > 0
                    ? 'border-t-4 border-t-blue-500'
                    : ''
                } ${
                  isEditingFooter
                    ? 'z-30 outline-2 -outline-offset-2 outline-blue-500'
                    : 'hover:outline hover:-outline-offset-1 hover:outline-blue-400/70'
                }`}
              >
                <div
                  style={
                    effectiveScale !== 1
                      ? {
                          transform: `translateX(-50%) scale(${1 / effectiveScale})`,
                          transformOrigin: 'bottom center',
                        }
                      : undefined
                  }
                  className={`pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 inline-flex -translate-x-1/2 items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-medium shadow-sm transition-opacity ${
                    isEditingFooter
                      ? 'bg-blue-600 text-white opacity-100'
                      : 'bg-zinc-900/80 text-white opacity-0 group-hover/footer:opacity-100'
                  }`}
                >
                  <Pencil className="h-2.5 w-2.5" />
                  <span>頁尾 · 點擊編輯</span>
                </div>

                <SiteFooter {...resolvedFooter} isEditing />

                {isEditingFooter && (
                  <FooterEditorPopover
                    initialValue={resolvedFooter}
                    onSave={(nextFooter) => updateFooter(nextFooter)}
                    onClose={() => setIsEditingFooter(false)}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Floating Canvas View Toolbar (Viewport & Zoom) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-40 flex justify-center px-4">
        <CanvasViewToolbar />
      </div>
    </div>
  );
}
