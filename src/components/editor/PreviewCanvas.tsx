'use client';

import { useEffect, useMemo, useRef } from 'react';

import { ArrowDown, ArrowUp, MousePointerClick, Trash2 } from 'lucide-react';

import { BlockRenderer } from '@/components/blocks';
import { BLOCK_LABELS, getVariantLabel } from '@/lib/editor/block-meta';
import { themeToCssVars } from '@/lib/utils/theme-vars';
import { resolvePreviewState, useEditorStore } from '@/store/useEditorStore';

import { PreviewToolbar } from './PreviewToolbar';

export function PreviewCanvas() {
  const site = useEditorStore((s) => s.site);
  const activePageSlug = useEditorStore((s) => s.activePageSlug);
  const previewPatch = useEditorStore((s) => s.previewPatch);
  const hoveredCandidateIndex = useEditorStore((s) => s.hoveredCandidateIndex);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const viewport = useEditorStore((s) => s.viewport);

  const setSelectedBlockId = useEditorStore((s) => s.setSelectedBlockId);
  const commitPreviewPatch = useEditorStore((s) => s.commitPreviewPatch);
  const cyclePreviewCandidate = useEditorStore((s) => s.cyclePreviewCandidate);
  const cancelPreviewPatch = useEditorStore((s) => s.cancelPreviewPatch);
  const reorderBlocks = useEditorStore((s) => s.reorderBlocks);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);

  const previewNodeRef = useRef<HTMLDivElement | null>(null);

  const resolved = useMemo(
    () => resolvePreviewState(site, activePageSlug, previewPatch, hoveredCandidateIndex),
    [site, activePageSlug, previewPatch, hoveredCandidateIndex],
  );

  // Smoothly bring the newly proposed/replaced preview block into view.
  useEffect(() => {
    if (resolved.previewTargetBlockId && previewNodeRef.current) {
      previewNodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [resolved.previewTargetBlockId, previewPatch]);

  const isThemePreview = previewPatch?.kind === 'theme';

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

  return (
    <section
      aria-label="即時預覽畫布"
      onClick={() => setSelectedBlockId(null)}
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
          viewport === 'mobile' ? 'flex justify-center px-4 py-8' : 'min-h-full w-full p-4 lg:p-6'
        }`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={themeToCssVars(resolved.theme)}
          className={`w-full overflow-x-clip bg-white transition-all duration-300 ${
            viewport === 'mobile'
              ? 'max-w-[390px] rounded-[28px] border-8 border-zinc-800 shadow-2xl'
              : 'min-h-full rounded-2xl border border-zinc-300/80 shadow-sm'
          } ${isThemePreview ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-zinc-200' : ''}`}
        >
          {/* Minimal Site Header */}
          <nav
            className="flex items-center justify-between border-b px-6 py-4 sm:px-10"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--cms-bg) 92%, transparent)',
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              color: 'var(--cms-text)',
            }}
          >
            <span
              className="text-base font-bold tracking-wide"
              style={{ fontFamily: 'var(--cms-font-heading)' }}
            >
              {resolved.theme.brandName}
            </span>
            <span
              className="px-4 py-1.5 text-xs font-semibold text-white"
              style={{
                backgroundColor: 'var(--cms-primary)',
                borderRadius: 'var(--cms-radius-btn)',
              }}
            >
              聯絡我們
            </span>
          </nav>

          {/* Blocks wrapped strictly outside BlockRenderer */}
          {resolved.blocks.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-28 text-center text-zinc-500">
              <MousePointerClick className="mb-3 h-8 w-8 text-zinc-400" />
              <p className="text-sm font-medium">目前頁面還沒有任何區塊</p>
              <p className="mt-1 text-xs text-zinc-400">
                點擊左側面板的「模擬：新增服務區塊預覽」開始體驗。
              </p>
            </div>
          ) : (
            resolved.blocks.map((block, index) => {
              const isPreviewTarget = resolved.previewTargetBlockId === block.id;
              const isSelected = !isPreviewTarget && selectedBlockId === block.id;
              const canMoveUp = !previewPatch && index > 0;
              const canMoveDown = !previewPatch && index < resolved.blocks.length - 1;

              return (
                <div
                  key={block.id}
                  ref={isPreviewTarget ? previewNodeRef : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isPreviewTarget) {
                      setSelectedBlockId(block.id);
                    }
                  }}
                  className={`group relative cursor-pointer transition-shadow ${
                    isPreviewTarget
                      ? 'z-20 outline-[3px] -outline-offset-[3px] outline-dashed outline-indigo-500'
                      : isSelected
                        ? 'z-10 outline-2 -outline-offset-2 outline-blue-500'
                        : 'hover:outline hover:-outline-offset-1 hover:outline-blue-400/70'
                  }`}
                >
                  {/* Floating Preview Toolbar on Proposed Block */}
                  {isPreviewTarget && previewPatch?.kind === 'block' && (
                    <div className="absolute left-1/2 top-3 z-30 -translate-x-1/2 px-2">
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

                  {/* External Label & Actions Badge (Non-preview blocks) */}
                  {!isPreviewTarget && (
                    <div
                      className={`absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium shadow-md backdrop-blur-sm transition-opacity ${
                        isSelected
                          ? 'bg-blue-600 text-white opacity-100'
                          : 'bg-zinc-900/80 text-white opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <span>{BLOCK_LABELS[block.type]}</span>
                      <span className="opacity-70">· {getVariantLabel(block.variant)}</span>
                    </div>
                  )}

                  {/* Quick Reorder / Delete controls when selected */}
                  {isSelected && !previewPatch && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-3 top-3 z-20 flex items-center gap-0.5 rounded-full bg-zinc-900/90 p-1 text-white shadow-md backdrop-blur-sm"
                    >
                      <button
                        type="button"
                        disabled={!canMoveUp}
                        onClick={() => handleMoveBlock(block.id, 'up')}
                        title="上移區塊"
                        aria-label="上移區塊"
                        className="rounded-full p-1 transition-colors hover:bg-white/15 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!canMoveDown}
                        onClick={() => handleMoveBlock(block.id, 'down')}
                        title="下移區塊"
                        aria-label="下移區塊"
                        className="rounded-full p-1 transition-colors hover:bg-white/15 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <span className="mx-0.5 h-3.5 w-px bg-white/20" />
                      <button
                        type="button"
                        onClick={() => deleteBlock(block.id)}
                        title="刪除此區塊"
                        aria-label="刪除此區塊"
                        className="rounded-full p-1 text-rose-300 transition-colors hover:bg-rose-500/25 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <BlockRenderer block={block} />
                </div>
              );
            })
          )}

          {/* Minimal Site Footer */}
          <footer
            className="border-t px-6 py-8 text-center text-xs sm:px-10"
            style={{
              backgroundColor: 'var(--cms-bg)',
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              color: 'var(--cms-muted)',
            }}
          >
            © 2026 {resolved.theme.brandName} · Phase 2 Live Preview Canvas
          </footer>
        </div>
      </div>
    </section>
  );
}
