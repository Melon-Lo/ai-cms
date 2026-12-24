import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import { SAMPLE_SITE } from '@/lib/mock/sample-site';
import {
  type Block,
  type Footer,
  MAX_BLOCKS_PER_PAGE,
  type Navbar,
  type Site,
  type Theme,
} from '@/lib/schemas';

export type ViewportMode =
  | 'full'
  | 'desktop-1440'
  | 'laptop-1280'
  | 'tablet-1024'
  | 'tablet-768'
  | 'mobile-430'
  | 'mobile-390';

export interface ViewportPreset {
  id: ViewportMode;
  label: string;
  shortLabel: string;
  width: number | null;
  category: 'desktop' | 'tablet' | 'mobile';
  framed?: boolean;
}

export const VIEWPORT_PRESETS: readonly ViewportPreset[] = [
  { id: 'full', label: '自動滿版', shortLabel: '滿版', width: null, category: 'desktop' },
  {
    id: 'desktop-1440',
    label: '桌機寬螢幕',
    shortLabel: '1440px',
    width: 1440,
    category: 'desktop',
  },
  { id: 'laptop-1280', label: '筆電螢幕', shortLabel: '1280px', width: 1280, category: 'desktop' },
  { id: 'tablet-1024', label: '平板橫向', shortLabel: '1024px', width: 1024, category: 'tablet' },
  {
    id: 'tablet-768',
    label: '平板直向',
    shortLabel: '768px',
    width: 768,
    category: 'tablet',
    framed: true,
  },
  {
    id: 'mobile-430',
    label: '大手機',
    shortLabel: '430px',
    width: 430,
    category: 'mobile',
    framed: true,
  },
  {
    id: 'mobile-390',
    label: '標準手機',
    shortLabel: '390px',
    width: 390,
    category: 'mobile',
    framed: true,
  },
];

export type PanelDockMode = 'left' | 'right' | 'floating';
export type ChatDockMode = PanelDockMode;

export interface BlockPreviewPatch {
  kind: 'block';
  proposalId?: string;
  action: 'add' | 'replace';
  label: string;
  targetBlockId?: string;
  insertAfterBlockId?: string;
  candidates: Block[];
  activeCandidateIndex: number;
}

export interface ThemePreviewPatch {
  kind: 'theme';
  proposalId?: string;
  label: string;
  themePatch: Partial<Theme>;
  themeLabel?: string;
}

export interface LastCommittedPreview {
  nonce: number;
  kind: 'theme' | 'block';
  proposalId?: string;
  targetBlockId?: string;
  chosenIndex?: number;
}

export type PreviewPatch = BlockPreviewPatch | ThemePreviewPatch;

export interface ResolvedPreviewState {
  theme: Theme;
  blocks: Block[];
  previewTargetBlockId: string | null;
  previewActionLabel: string | null;
  activeCandidateIndex: number | null;
  candidateCount: number;
}

const MAX_HISTORY_LENGTH = 50;

function cloneJson<T>(value: T): T {
  // Immer draft state 為 Proxy 物件，瀏覽器的 structuredClone 會丟出 DataCloneError，
  // 網站資料結構本身為純 JSON Schema，因此改用 JSON 深拷貝確保快照安全。
  return JSON.parse(JSON.stringify(value)) as T;
}

function cloneSite(site: Site): Site {
  return cloneJson(site);
}

/**
 * 將已確認的 site 與暫存預覽 previewPatch 合成為畫布要渲染的即時狀態，
 * 不會直接污染正式的 site 草稿。
 */
export function resolvePreviewState(
  site: Site,
  activePageSlug: string,
  previewPatch: PreviewPatch | null,
  hoveredCandidateIndex: number | null,
): ResolvedPreviewState {
  const page = site.pages.find((p) => p.slug === activePageSlug) ?? site.pages[0];
  const baseBlocks = page ? page.blocks : [];

  if (!previewPatch) {
    return {
      theme: site.theme,
      blocks: baseBlocks,
      previewTargetBlockId: null,
      previewActionLabel: null,
      activeCandidateIndex: null,
      candidateCount: 0,
    };
  }

  if (previewPatch.kind === 'theme') {
    return {
      theme: {
        ...site.theme,
        ...previewPatch.themePatch,
        palette: {
          ...site.theme.palette,
          ...(previewPatch.themePatch.palette ?? {}),
        },
      },
      blocks: baseBlocks,
      previewTargetBlockId: null,
      previewActionLabel: previewPatch.label,
      activeCandidateIndex: null,
      candidateCount: 1,
    };
  }

  const count = previewPatch.candidates.length;
  if (count === 0) {
    return {
      theme: site.theme,
      blocks: baseBlocks,
      previewTargetBlockId: null,
      previewActionLabel: null,
      activeCandidateIndex: null,
      candidateCount: 0,
    };
  }

  const effectiveIndex =
    hoveredCandidateIndex !== null && hoveredCandidateIndex >= 0 && hoveredCandidateIndex < count
      ? hoveredCandidateIndex
      : Math.min(Math.max(previewPatch.activeCandidateIndex, 0), count - 1);

  const candidate = previewPatch.candidates[effectiveIndex];

  if (previewPatch.action === 'replace' && previewPatch.targetBlockId) {
    const exists = baseBlocks.some((b) => b.id === previewPatch.targetBlockId);
    if (exists) {
      return {
        theme: site.theme,
        blocks: baseBlocks.map((b) => (b.id === previewPatch.targetBlockId ? candidate : b)),
        previewTargetBlockId: candidate.id,
        previewActionLabel: previewPatch.label,
        activeCandidateIndex: effectiveIndex,
        candidateCount: count,
      };
    }
  }

  // action === 'add' (or fallback when target doesn't exist)
  const nextBlocks = [...baseBlocks];
  if (previewPatch.insertAfterBlockId) {
    const insertIdx = nextBlocks.findIndex((b) => b.id === previewPatch.insertAfterBlockId);
    if (insertIdx >= 0) {
      nextBlocks.splice(insertIdx + 1, 0, candidate);
    } else {
      nextBlocks.push(candidate);
    }
  } else {
    nextBlocks.push(candidate);
  }

  return {
    theme: site.theme,
    blocks: nextBlocks,
    previewTargetBlockId: candidate.id,
    previewActionLabel: previewPatch.label,
    activeCandidateIndex: effectiveIndex,
    candidateCount: count,
  };
}

interface EditorState {
  siteId: string;
  site: Site;
  activePageSlug: string;
  previewPatch: PreviewPatch | null;
  lastCommittedPreview: LastCommittedPreview | null;
  hoveredCandidateIndex: number | null;
  selectedBlockId: string | null;
  viewport: ViewportMode;
  canvasZoom: number;
  autoFitZoom: boolean;
  effectiveZoom: number;
  chatDockMode: ChatDockMode;
  chatWidth: number;
  chatDockOrder: number;
  libraryDockMode: PanelDockMode;
  libraryWidth: number;
  libraryDockOrder: number;
  leftSplitRatio: number;
  rightSplitRatio: number;
  past: Site[];
  future: Site[];

  initSite: (siteId: string, site: Site) => void;
  setViewport: (viewport: ViewportMode) => void;
  setCanvasZoom: (zoom: number) => void;
  setAutoFitZoom: (auto: boolean) => void;
  setEffectiveZoom: (zoom: number) => void;
  setChatDockMode: (mode: ChatDockMode) => void;
  setChatWidth: (width: number) => void;
  setChatDockOrder: (order: number) => void;
  setLibraryDockMode: (mode: PanelDockMode) => void;
  setLibraryWidth: (width: number) => void;
  setLibraryDockOrder: (order: number) => void;
  setColumnSplitRatio: (side: 'left' | 'right', ratio: number) => void;
  setSelectedBlockId: (blockId: string | null) => void;
  setPreviewPatch: (patch: PreviewPatch | null) => void;
  setHoveredCandidateIndex: (index: number | null) => void;
  selectPreviewCandidate: (index: number) => void;
  cyclePreviewCandidate: () => void;
  commitPreviewPatch: (overrideCandidateIndex?: number) => void;
  cancelPreviewPatch: () => void;
  applyBlockUpdate: (blockId: string, updater: (block: Block) => Block) => void;
  updateTheme: (themePatch: Partial<Theme>) => void;
  updateNavbar: (navbar: Navbar) => void;
  updateFooter: (footer: Footer) => void;
  updateFooterText: (footerText: string) => void;
  insertBlockAt: (block: Block, index?: number) => void;
  reorderBlocks: (pageSlug: string, orderedBlockIds: string[]) => void;
  deleteBlock: (blockId: string) => void;
  undo: () => void;
  redo: () => void;
}

function pushHistory(state: EditorState) {
  state.past.push(cloneSite(state.site));
  if (state.past.length > MAX_HISTORY_LENGTH) {
    state.past.shift();
  }
  state.future = [];
}

export const useEditorStore = create<EditorState>()(
  immer((set) => ({
    siteId: 'demo-roastery',
    site: cloneSite(SAMPLE_SITE),
    activePageSlug: SAMPLE_SITE.pages[0]?.slug ?? 'home',
    previewPatch: null,
    lastCommittedPreview: null,
    hoveredCandidateIndex: null,
    selectedBlockId: null,
    viewport: 'full',
    canvasZoom: 1,
    autoFitZoom: true,
    effectiveZoom: 1,
    chatDockMode: 'right',
    chatWidth: 380,
    chatDockOrder: 1,
    libraryDockMode: 'left',
    libraryWidth: 300,
    libraryDockOrder: 0,
    leftSplitRatio: 0.45,
    rightSplitRatio: 0.45,
    past: [],
    future: [],

    initSite: (siteId, site) =>
      set((state) => {
        state.siteId = siteId;
        state.site = cloneSite(site);
        state.activePageSlug = site.pages[0]?.slug ?? 'home';
        state.previewPatch = null;
        state.hoveredCandidateIndex = null;
        state.selectedBlockId = null;
        state.past = [];
        state.future = [];
      }),

    setViewport: (viewport) =>
      set((state) => {
        state.viewport = viewport;
      }),

    setCanvasZoom: (zoom) =>
      set((state) => {
        state.canvasZoom = Math.min(Math.max(zoom, 0.25), 2);
        state.autoFitZoom = false;
      }),

    setAutoFitZoom: (auto) =>
      set((state) => {
        state.autoFitZoom = auto;
        if (auto) {
          state.canvasZoom = 1;
        }
      }),

    setEffectiveZoom: (zoom) =>
      set((state) => {
        state.effectiveZoom = zoom;
      }),

    setChatDockMode: (mode) =>
      set((state) => {
        state.chatDockMode = mode;
      }),

    setChatWidth: (width) =>
      set((state) => {
        state.chatWidth = Math.min(Math.max(Math.round(width), 320), 680);
      }),

    setChatDockOrder: (order) =>
      set((state) => {
        state.chatDockOrder = order;
      }),

    setLibraryDockMode: (mode) =>
      set((state) => {
        state.libraryDockMode = mode;
      }),

    setLibraryWidth: (width) =>
      set((state) => {
        state.libraryWidth = Math.min(Math.max(Math.round(width), 260), 520);
      }),

    setLibraryDockOrder: (order) =>
      set((state) => {
        state.libraryDockOrder = order;
      }),

    setColumnSplitRatio: (side, ratio) =>
      set((state) => {
        const clamped = Math.min(Math.max(ratio, 0.22), 0.78);
        if (side === 'left') {
          state.leftSplitRatio = clamped;
        } else {
          state.rightSplitRatio = clamped;
        }
      }),

    setSelectedBlockId: (blockId) =>
      set((state) => {
        state.selectedBlockId = blockId;
      }),

    setPreviewPatch: (patch) =>
      set((state) => {
        state.previewPatch = patch;
        state.hoveredCandidateIndex = null;
      }),

    setHoveredCandidateIndex: (index) =>
      set((state) => {
        state.hoveredCandidateIndex = index;
      }),

    selectPreviewCandidate: (index) =>
      set((state) => {
        if (state.previewPatch?.kind === 'block') {
          const count = state.previewPatch.candidates.length;
          if (index >= 0 && index < count) {
            state.previewPatch.activeCandidateIndex = index;
          }
        }
      }),

    cyclePreviewCandidate: () =>
      set((state) => {
        if (state.previewPatch?.kind === 'block') {
          const count = state.previewPatch.candidates.length;
          if (count > 1) {
            state.previewPatch.activeCandidateIndex =
              (state.previewPatch.activeCandidateIndex + 1) % count;
            state.hoveredCandidateIndex = null;
          }
        }
      }),

    commitPreviewPatch: (overrideCandidateIndex) =>
      set((state) => {
        const patch = state.previewPatch;
        if (!patch) return;

        const nextNonce = (state.lastCommittedPreview?.nonce ?? 0) + 1;
        pushHistory(state);

        if (patch.kind === 'theme') {
          state.site.theme = {
            ...state.site.theme,
            ...patch.themePatch,
            palette: {
              ...state.site.theme.palette,
              ...(patch.themePatch.palette ?? {}),
            },
          };
          state.lastCommittedPreview = {
            nonce: nextNonce,
            kind: 'theme',
            proposalId: patch.proposalId,
          };
          state.previewPatch = null;
          state.hoveredCandidateIndex = null;
          return;
        }

        const count = patch.candidates.length;
        if (count === 0) {
          state.previewPatch = null;
          state.hoveredCandidateIndex = null;
          return;
        }

        const targetIndex =
          overrideCandidateIndex !== undefined
            ? Math.min(Math.max(overrideCandidateIndex, 0), count - 1)
            : Math.min(Math.max(patch.activeCandidateIndex, 0), count - 1);

        const chosen = cloneJson(patch.candidates[targetIndex]);
        const page =
          state.site.pages.find((p) => p.slug === state.activePageSlug) ?? state.site.pages[0];

        if (page) {
          if (patch.action === 'replace' && patch.targetBlockId) {
            const idx = page.blocks.findIndex((b) => b.id === patch.targetBlockId);
            if (idx >= 0) {
              page.blocks[idx] = chosen;
            } else {
              page.blocks.push(chosen);
            }
          } else if (page.blocks.length >= MAX_BLOCKS_PER_PAGE) {
            state.previewPatch = null;
            state.hoveredCandidateIndex = null;
            return;
          } else if (patch.insertAfterBlockId) {
            const insertIdx = page.blocks.findIndex((b) => b.id === patch.insertAfterBlockId);
            if (insertIdx >= 0) {
              page.blocks.splice(insertIdx + 1, 0, chosen);
            } else {
              page.blocks.push(chosen);
            }
          } else {
            page.blocks.push(chosen);
          }
        }

        state.lastCommittedPreview = {
          nonce: nextNonce,
          kind: 'block',
          proposalId: patch.proposalId,
          targetBlockId: patch.targetBlockId,
          chosenIndex: targetIndex,
        };
        state.selectedBlockId = chosen.id;
        state.previewPatch = null;
        state.hoveredCandidateIndex = null;
      }),

    cancelPreviewPatch: () =>
      set((state) => {
        state.previewPatch = null;
        state.hoveredCandidateIndex = null;
      }),

    applyBlockUpdate: (blockId, updater) =>
      set((state) => {
        const page =
          state.site.pages.find((p) => p.slug === state.activePageSlug) ?? state.site.pages[0];
        if (!page) return;
        const idx = page.blocks.findIndex((b) => b.id === blockId);
        if (idx < 0) return;

        const nextBlock = updater(page.blocks[idx]);
        if (
          nextBlock.id !== blockId &&
          page.blocks.some((b, i) => i !== idx && b.id === nextBlock.id)
        ) {
          return;
        }

        pushHistory(state);
        page.blocks[idx] = nextBlock;
        if (state.selectedBlockId === blockId && nextBlock.id !== blockId) {
          state.selectedBlockId = nextBlock.id;
        }
      }),

    updateTheme: (themePatch) =>
      set((state) => {
        pushHistory(state);
        state.site.theme = {
          ...state.site.theme,
          ...themePatch,
          palette: {
            ...state.site.theme.palette,
            ...(themePatch.palette ?? {}),
          },
        };
      }),

    updateNavbar: (navbar) =>
      set((state) => {
        pushHistory(state);
        state.site.navbar = cloneJson(navbar);
      }),

    updateFooter: (footer) =>
      set((state) => {
        pushHistory(state);
        state.site.footer = cloneJson(footer);
        if (footer.copyrightText !== undefined) {
          state.site.footerText = footer.copyrightText;
        }
      }),

    updateFooterText: (footerText) =>
      set((state) => {
        pushHistory(state);
        state.site.footerText = footerText;
      }),

    insertBlockAt: (block, index) =>
      set((state) => {
        const page =
          state.site.pages.find((p) => p.slug === state.activePageSlug) ?? state.site.pages[0];
        if (!page || page.blocks.length >= MAX_BLOCKS_PER_PAGE) return;

        pushHistory(state);
        const cloned = cloneJson(block);
        if (index === undefined || index < 0 || index >= page.blocks.length) {
          page.blocks.push(cloned);
        } else {
          page.blocks.splice(index, 0, cloned);
        }
        state.selectedBlockId = cloned.id;
        state.previewPatch = null;
        state.hoveredCandidateIndex = null;
      }),

    reorderBlocks: (pageSlug, orderedBlockIds) =>
      set((state) => {
        const page = state.site.pages.find((p) => p.slug === pageSlug);
        if (!page) return;

        const blockMap = new Map(page.blocks.map((b) => [b.id, b]));
        const reordered: Block[] = [];
        for (const id of orderedBlockIds) {
          const block = blockMap.get(id);
          if (block) {
            reordered.push(block);
            blockMap.delete(id);
          }
        }
        // Keep any remaining blocks that were not in orderedBlockIds
        for (const block of blockMap.values()) {
          reordered.push(block);
        }

        pushHistory(state);
        page.blocks = reordered;
      }),

    deleteBlock: (blockId) =>
      set((state) => {
        const page =
          state.site.pages.find((p) => p.slug === state.activePageSlug) ?? state.site.pages[0];
        if (!page) return;
        const exists = page.blocks.some((b) => b.id === blockId);
        if (!exists) return;

        pushHistory(state);
        page.blocks = page.blocks.filter((b) => b.id !== blockId);
        if (state.selectedBlockId === blockId) {
          state.selectedBlockId = null;
        }
      }),

    undo: () =>
      set((state) => {
        if (state.past.length === 0) return;
        const previous = state.past.pop();
        if (!previous) return;
        state.future.push(cloneSite(state.site));
        state.site = previous;
        state.previewPatch = null;
        state.hoveredCandidateIndex = null;
      }),

    redo: () =>
      set((state) => {
        if (state.future.length === 0) return;
        const next = state.future.pop();
        if (!next) return;
        state.past.push(cloneSite(state.site));
        state.site = next;
        state.previewPatch = null;
        state.hoveredCandidateIndex = null;
      }),
  })),
);
