'use client';

import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Bot,
  GripHorizontal,
  Image as ImageIcon,
  Layers,
  Loader2,
  Mic,
  MicOff,
  Minus,
  Palette,
  PanelLeft,
  PanelRight,
  PictureInPicture2,
  Plus,
  Send,
  Sparkles,
  User,
  Wand2,
  X,
} from 'lucide-react';

import type { AiToolAction } from '@/lib/ai/tools';
import type { AiQuotaSummary } from '@/lib/db/ai-usage';
import { BLOCK_LABELS, getBlockTitleSummary } from '@/lib/editor/block-meta';
import type { BrandImageResult } from '@/lib/images/search';
import type { Block } from '@/lib/schemas';
import { useEditorStore } from '@/store/useEditorStore';

import { MiniPreviewCard } from './MiniPreviewCard';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  mode?: 'live' | 'demo';
  provider?: 'google' | 'openai' | null;
  proposal?: {
    id: string;
    action: 'add' | 'replace';
    targetBlockId?: string;
    insertAfterBlockId?: string;
    label: string;
    candidates: Block[];
    committedIndex?: number;
  };
  imageResults?: {
    blockId: string;
    source: 'unsplash' | 'pexels' | 'fallback';
    keywords: string;
    images: BrandImageResult[];
  };
}

let msgSeq = 0;
function nextMsgId(): string {
  msgSeq += 1;
  return `msg_${msgSeq}`;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg_welcome',
    role: 'assistant',
    text: '嗨！我已接上 `/api/chat` Tool Calling、圖片搜尋 API 與語音輸入。你可以直接輸入需求、點右側畫布鎖定區塊，或點擊下方快捷指令開始體驗。',
  },
];

function applyImageUrlToBlock(block: Block, url: string): Block {
  if (block.type === 'hero') {
    return { ...block, props: { ...block.props, imageUrl: url } };
  }
  if (block.type === 'about' && block.props.items.length > 0) {
    const items = [...block.props.items];
    items[0] = { ...items[0], imageUrl: url };
    return { ...block, props: { ...block.props, items } };
  }
  if (block.type === 'portfolio' && block.props.items.length > 0) {
    const items = [...block.props.items];
    items[0] = { ...items[0], imageUrl: url };
    return { ...block, props: { ...block.props, items } };
  }
  if (block.type === 'services' && block.props.items.length > 0) {
    const items = [...block.props.items];
    items[0] = { ...items[0], imageUrl: url };
    return { ...block, props: { ...block.props, items } };
  }
  return block;
}

export interface ChatPanelProps {
  isStacked?: boolean;
  onClose?: () => void;
  onDockDragMove?: (clientX: number, clientY: number) => void;
  onDockDragEnd?: (clientX: number, clientY: number) => boolean;
}

export function ChatPanel({
  isStacked = false,
  onClose,
  onDockDragMove,
  onDockDragEnd,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDraggingFloat, setIsDraggingFloat] = useState(false);
  const [floatRect, setFloatRect] = useState({ x: 24, y: 76, width: 390, height: 560 });
  const [quota, setQuota] = useState<AiQuotaSummary | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceBaseInputRef = useRef('');

  const fillPrompt = (text: string) => {
    setInput(text);
    textareaRef.current?.focus();
  };

  const siteId = useEditorStore((s) => s.siteId);
  const site = useEditorStore((s) => s.site);
  const activePageSlug = useEditorStore((s) => s.activePageSlug);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const previewPatch = useEditorStore((s) => s.previewPatch);
  const hoveredCandidateIndex = useEditorStore((s) => s.hoveredCandidateIndex);
  const chatDockMode = useEditorStore((s) => s.chatDockMode);
  const chatWidth = useEditorStore((s) => s.chatWidth);
  const setChatDockMode = useEditorStore((s) => s.setChatDockMode);

  const initSite = useEditorStore((s) => s.initSite);
  const setPreviewPatch = useEditorStore((s) => s.setPreviewPatch);
  const setHoveredCandidateIndex = useEditorStore((s) => s.setHoveredCandidateIndex);
  const commitPreviewPatch = useEditorStore((s) => s.commitPreviewPatch);
  const cancelPreviewPatch = useEditorStore((s) => s.cancelPreviewPatch);
  const applyBlockUpdate = useEditorStore((s) => s.applyBlockUpdate);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const reorderBlocks = useEditorStore((s) => s.reorderBlocks);
  const deleteBlock = useEditorStore((s) => s.deleteBlock);

  const activePage = site.pages.find((p) => p.slug === activePageSlug) ?? site.pages[0];
  const selectedBlock = activePage?.blocks.find((b) => b.id === selectedBlockId) ?? null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  useEffect(() => {
    let active = true;
    fetch('/api/ai/usage')
      .then(async (res) => {
        if (!res.ok || !active) return;
        const data = (await res.json()) as { quota?: AiQuotaSummary };
        if (active && data.quota) {
          setQuota(data.quota);
        }
      })
      .catch(() => {
        // 未登入或暫時無法讀取時隱藏額度指示器
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleToggleVoice = () => {
    setVoiceError(null);

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError('此瀏覽器不支援 Web Speech API，請使用 Chrome / Edge 體驗語音輸入。');
      return;
    }

    const recognition = new Ctor();
    recognition.lang = 'zh-TW';
    recognition.continuous = true;
    recognition.interimResults = true;
    voiceBaseInputRef.current = input.trim();

    recognition.onresult = (event) => {
      let sessionText = '';
      for (let i = 0; i < event.results.length; i += 1) {
        sessionText += event.results[i][0]?.transcript ?? '';
      }
      const prefix = voiceBaseInputRef.current ? `${voiceBaseInputRef.current} ` : '';
      setInput(`${prefix}${sessionText}`.trim());
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceError('語音辨識中斷，請確認麥克風權限後重試。');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const dispatchToolActions = (
    actions: AiToolAction[],
  ): {
    proposal?: ChatMessage['proposal'];
    imageResults?: ChatMessage['imageResults'];
  } => {
    let proposal: ChatMessage['proposal'];
    let imageResults: ChatMessage['imageResults'];

    for (const action of actions) {
      switch (action.type) {
        case 'propose_block_preview': {
          proposal = {
            id: nextMsgId(),
            action: action.payload.action,
            targetBlockId: action.payload.targetBlockId,
            insertAfterBlockId: action.payload.insertAfterBlockId,
            label: action.payload.label,
            candidates: action.payload.candidates,
          };
          setPreviewPatch({
            kind: 'block',
            action: action.payload.action,
            label: action.payload.label,
            targetBlockId: action.payload.targetBlockId,
            insertAfterBlockId: action.payload.insertAfterBlockId,
            candidates: action.payload.candidates,
            activeCandidateIndex: 0,
          });
          break;
        }
        case 'apply_block_update': {
          applyBlockUpdate(action.payload.blockId, (block) => {
            const nextVariant = action.payload.newVariant ?? block.variant;
            const nextProps = action.payload.partialProps
              ? { ...block.props, ...action.payload.partialProps }
              : block.props;
            return {
              ...block,
              variant: nextVariant,
              props: nextProps,
            } as Block;
          });
          break;
        }
        case 'update_theme_style': {
          const themePatch = {
            ...(action.payload.brandName ? { brandName: action.payload.brandName } : {}),
            ...(action.payload.typography ? { typography: action.payload.typography } : {}),
            ...(action.payload.radius ? { radius: action.payload.radius } : {}),
            ...(action.payload.palette
              ? { palette: { ...site.theme.palette, ...action.payload.palette } }
              : {}),
          };

          if (action.payload.previewOnly === false) {
            updateTheme(themePatch);
          } else {
            setPreviewPatch({
              kind: 'theme',
              label: '主題風格預覽',
              themePatch,
            });
          }
          break;
        }
        case 'reorder_blocks': {
          reorderBlocks(action.payload.pageSlug, action.payload.orderedBlockIds);
          break;
        }
        case 'delete_block': {
          deleteBlock(action.payload.blockId);
          break;
        }
        case 'fetch_brand_images': {
          imageResults = {
            blockId: action.payload.blockId,
            source: action.payload.source,
            keywords: action.payload.searchKeywords,
            images: action.payload.images,
          };
          break;
        }
        case 'generate_site_blueprint': {
          initSite(siteId, action.payload.site);
          break;
        }
      }
    }

    return { proposal, imageResults };
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    setInput('');
    setVoiceError(null);

    const userMsg: ChatMessage = {
      id: nextMsgId(),
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsLoading(true);

    try {
      const pageOutline = (activePage?.blocks ?? []).map((b) => ({
        id: b.id,
        type: b.type,
        variant: b.variant,
        titleSummary: getBlockTitleSummary(b),
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.slice(-12).map((m) => ({
            role: m.role,
            content: m.text,
          })),
          context: {
            activePageSlug,
            selectedBlockId,
            currentTheme: site.theme,
            pageOutline,
            selectedBlock,
          },
        }),
      });

      const data = (await res.json()) as {
        mode?: 'live' | 'demo';
        provider?: 'google' | 'openai' | null;
        text?: string;
        toolActions?: AiToolAction[];
        quota?: AiQuotaSummary | null;
        error?: string;
      };

      if (data.quota) {
        setQuota(data.quota);
      }

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: nextMsgId(),
            role: 'assistant',
            text: data.error ?? '發生未知錯誤，請稍後再試。',
          },
        ]);
        return;
      }

      const { proposal, imageResults } = dispatchToolActions(data.toolActions ?? []);

      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId(),
          role: 'assistant',
          text: data.text ?? '已完成操作。',
          mode: data.mode,
          provider: data.provider,
          proposal,
          imageResults,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId(),
          role: 'assistant',
          text: '連線 `/api/chat` 失敗，請確認開發伺服器是否正常運作。',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyCandidateFromCard = (
    messageId: string,
    proposal: NonNullable<ChatMessage['proposal']>,
    candidateIndex: number,
  ) => {
    const isSamePatchActive =
      previewPatch?.kind === 'block' &&
      previewPatch.candidates.length === proposal.candidates.length &&
      previewPatch.candidates[0]?.id === proposal.candidates[0]?.id;

    if (!isSamePatchActive) {
      setPreviewPatch({
        kind: 'block',
        action: proposal.action,
        label: proposal.label,
        targetBlockId: proposal.targetBlockId,
        insertAfterBlockId: proposal.insertAfterBlockId,
        candidates: proposal.candidates,
        activeCandidateIndex: candidateIndex,
      });
    }

    commitPreviewPatch(candidateIndex);

    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId && msg.proposal
          ? { ...msg, proposal: { ...msg.proposal, committedIndex: candidateIndex } }
          : msg,
      ),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleFloatDragStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();

    const startX = e.clientX;
    const startY = e.clientY;
    const originX = floatRect.x;
    const originY = floatRect.y;
    let enteredFloat = chatDockMode === 'floating';
    setIsDraggingFloat(true);

    const handleMove = (moveEvent: PointerEvent) => {
      const dist = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY);
      if (!enteredFloat && dist > 12) {
        enteredFloat = true;
        setChatDockMode('floating');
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
        if (chatDockMode === 'floating') {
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
    if (chatDockMode !== 'floating') return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const originW = floatRect.width;
    const originH = floatRect.height;

    const handleMove = (moveEvent: PointerEvent) => {
      const nextW = originW + (moveEvent.clientX - startX);
      const nextH = originH + (moveEvent.clientY - startY);
      const maxW = Math.max(320, window.innerWidth - floatRect.x - 16);
      const maxH = Math.max(320, window.innerHeight - floatRect.y - 16);
      setFloatRect((prev) => ({
        ...prev,
        width: Math.min(Math.max(320, nextW), maxW),
        height: Math.min(Math.max(320, nextH), maxH),
      }));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const isFloating = chatDockMode === 'floating';
  const dockStyle = isFloating
    ? {
        left: `${floatRect.x}px`,
        top: `${floatRect.y}px`,
        width: `${floatRect.width}px`,
        height: isMinimized ? 'auto' : `${floatRect.height}px`,
      }
    : undefined;

  return (
    <aside
      aria-label="AI 對話與預覽提案面板"
      style={
        isFloating
          ? dockStyle
          : isStacked
            ? undefined
            : ({ '--chat-panel-w': `${chatWidth}px` } as React.CSSProperties)
      }
      className={
        isFloating
          ? `fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-zinc-300/90 bg-white shadow-2xl ${
              isDraggingFloat ? 'select-none ring-2 ring-indigo-500/40' : ''
            }`
          : isStacked
            ? 'flex h-full min-h-0 w-full flex-col bg-white'
            : `flex h-full w-full shrink-0 flex-col bg-white lg:w-[var(--chat-panel-w)] ${
                chatDockMode === 'left' ? 'border-r border-zinc-200' : 'border-l border-zinc-200'
              }`
      }
    >
      {/* Panel Header & Layout Mode Switcher */}
      <div
        onPointerDown={handleFloatDragStart}
        onDoubleClick={() => {
          if (isFloating) {
            setFloatRect({ x: 24, y: 76, width: 390, height: 560 });
          }
        }}
        className="flex h-10 shrink-0 cursor-grab items-center justify-between border-b border-zinc-200 bg-white px-3 active:cursor-grabbing"
        title="拖曳標題列可自由移動，拖至畫布最左／最右側可停靠"
      >
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800">
          {isFloating ? (
            <GripHorizontal className="h-3.5 w-3.5 text-zinc-400" />
          ) : (
            <Bot className="h-3.5 w-3.5 text-indigo-500" />
          )}
          <span>AI 聊天室</span>
          {isFloating && (
            <span className="hidden text-[10px] font-normal text-zinc-400 sm:inline">可拖曳</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <div className="flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
            <button
              type="button"
              onClick={() => {
                setIsMinimized(false);
                setChatDockMode('left');
              }}
              aria-pressed={chatDockMode === 'left'}
              title="靠左停靠"
              aria-label="聊天室靠左停靠"
              className={`rounded p-1 transition-colors ${
                chatDockMode === 'left'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-700'
              }`}
            >
              <PanelLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMinimized(false);
                setChatDockMode('right');
              }}
              aria-pressed={chatDockMode === 'right'}
              title="靠右停靠"
              aria-label="聊天室靠右停靠"
              className={`rounded p-1 transition-colors ${
                chatDockMode === 'right'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-700'
              }`}
            >
              <PanelRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setChatDockMode('floating');
              }}
              aria-pressed={chatDockMode === 'floating'}
              title="浮動視窗（可拖曳移動與調整大小）"
              aria-label="聊天室浮動視窗"
              className={`rounded p-1 transition-colors ${
                chatDockMode === 'floating'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-700'
              }`}
            >
              <PictureInPicture2 className="h-3.5 w-3.5" />
            </button>
          </div>
          {isFloating && (
            <button
              type="button"
              onClick={() => setIsMinimized((prev) => !prev)}
              title={isMinimized ? '展開聊天室' : '收合聊天室'}
              aria-label={isMinimized ? '展開聊天室' : '收合聊天室'}
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
            >
              {isMinimized ? <Plus className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="關閉 AI 聊天室"
              aria-label="關閉 AI 聊天室"
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Quick Prompt Bar */}
          <div className="border-b border-zinc-200 bg-zinc-50/90 px-4 py-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                快捷指令（呼叫 /api/chat）
              </span>
              {previewPatch && (
                <button
                  type="button"
                  onClick={cancelPreviewPatch}
                  className="text-[11px] font-medium text-rose-600 hover:underline"
                >
                  取消目前預覽
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fillPrompt('幫我新增一個核心服務區塊，想先看看不同版型')}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 shadow-2xs transition-colors hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-700 disabled:opacity-50"
              >
                <Layers className="h-3.5 w-3.5 text-indigo-500" />
                新增服務候選
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() =>
                  fillPrompt(
                    selectedBlock
                      ? `幫我換一下「${BLOCK_LABELS[selectedBlock.type]}」的版型風格`
                      : '幫我換一下首屏的版型風格',
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 shadow-2xs transition-colors hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700 disabled:opacity-50"
              >
                <Wand2 className="h-3.5 w-3.5 text-blue-500" />
                {selectedBlock ? `換「${BLOCK_LABELS[selectedBlock.type]}」風格` : '換首屏風格'}
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fillPrompt('幫我預覽換一組全域主題配色')}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 shadow-2xs transition-colors hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-emerald-700 disabled:opacity-50"
              >
                <Palette className="h-3.5 w-3.5 text-emerald-500" />
                預覽主題換色
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fillPrompt('幫我找適合的咖啡廳空間圖片素材')}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 shadow-2xs transition-colors hover:border-amber-400 hover:bg-amber-50/50 hover:text-amber-700 disabled:opacity-50"
              >
                <ImageIcon className="h-3.5 w-3.5 text-amber-500" />
                搜尋圖片素材
              </button>
            </div>
          </div>

          {/* Chat Messages Stream */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isProposalActive =
                msg.proposal &&
                previewPatch?.kind === 'block' &&
                previewPatch.candidates.length === msg.proposal.candidates.length &&
                previewPatch.candidates[0]?.id === msg.proposal.candidates[0]?.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`flex max-w-[92%] items-start gap-2 ${isUser ? 'flex-row-reverse' : ''}`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                        isUser ? 'bg-zinc-900 text-white' : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                    </span>
                    <div className="space-y-1">
                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isUser
                            ? 'rounded-tr-xs bg-zinc-900 text-white'
                            : 'rounded-tl-xs border border-zinc-200/80 bg-zinc-50 text-zinc-800'
                        }`}
                      >
                        {msg.text}
                      </div>
                      {!isUser && msg.mode && (
                        <span className="inline-block pl-1 font-mono text-[10px] text-zinc-400">
                          {msg.mode === 'live'
                            ? `LIVE · ${msg.provider ?? 'ai'}`
                            : 'DEMO · 未設定 API Key'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Embedded MiniPreviewCard Candidates */}
                  {msg.proposal && (
                    <div className="w-full space-y-2 pl-8">
                      {msg.proposal.candidates.map((candidate, idx) => {
                        const isCardActive = Boolean(
                          isProposalActive &&
                          ((hoveredCandidateIndex !== null && hoveredCandidateIndex === idx) ||
                            (hoveredCandidateIndex === null &&
                              previewPatch?.kind === 'block' &&
                              previewPatch.activeCandidateIndex === idx)),
                        );

                        return (
                          <MiniPreviewCard
                            key={`${msg.proposal!.id}_${candidate.variant}_${idx}`}
                            block={candidate}
                            theme={site.theme}
                            index={idx}
                            isActive={isCardActive}
                            isCommitted={msg.proposal!.committedIndex === idx}
                            onHoverStart={() => {
                              if (!isProposalActive) {
                                setPreviewPatch({
                                  kind: 'block',
                                  action: msg.proposal!.action,
                                  label: msg.proposal!.label,
                                  targetBlockId: msg.proposal!.targetBlockId,
                                  insertAfterBlockId: msg.proposal!.insertAfterBlockId,
                                  candidates: msg.proposal!.candidates,
                                  activeCandidateIndex: idx,
                                });
                              }
                              setHoveredCandidateIndex(idx);
                            }}
                            onHoverEnd={() => {
                              setHoveredCandidateIndex(null);
                            }}
                            onApply={() => handleApplyCandidateFromCard(msg.id, msg.proposal!, idx)}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Embedded Image Search Results */}
                  {msg.imageResults && (
                    <div className="w-full pl-8">
                      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5">
                        <p className="mb-2 text-[11px] font-medium text-zinc-500">
                          關鍵字：{msg.imageResults.keywords}（來源：{msg.imageResults.source}）
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {msg.imageResults.images.map((img) => (
                            <button
                              key={img.id}
                              type="button"
                              onClick={() => {
                                const targetId =
                                  selectedBlockId ??
                                  msg.imageResults?.blockId ??
                                  activePage?.blocks[0]?.id;
                                if (!targetId) return;
                                applyBlockUpdate(targetId, (block) =>
                                  applyImageUrlToBlock(block, img.url),
                                );
                              }}
                              title={`套用至區塊：${img.alt}`}
                              className="group relative aspect-video overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 text-left"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={img.url}
                                alt={img.alt}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <span className="absolute inset-x-0 bottom-0 bg-zinc-950/70 px-1.5 py-0.5 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                                點擊套用圖片
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                </span>
                <span>AI 正在分析需求並產生結構化工具呼叫...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Composer with Web Speech API */}
          <div className="border-t border-zinc-200 bg-white px-4 py-3">
            {voiceError && (
              <p className="mb-2 text-[11px] font-medium text-rose-600">{voiceError}</p>
            )}

            {isListening && (
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
                <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                正在聆聽語音（繁體中文）... 說完可確認草稿再送出
              </p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              <textarea
                ref={textareaRef}
                rows={3}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage(input);
                  }
                }}
                placeholder="輸入指令（例：新增服務區塊、找咖啡廳圖片、換主題配色）..."
                className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
              />

              <div className="flex items-center justify-between gap-2">
                {quota ? (
                  <div
                    className="flex min-w-0 items-center gap-2 text-[11px]"
                    title={`今日已用 ${quota.tokensUsed.toLocaleString()} / ${quota.tokensLimit.toLocaleString()} tokens（剩餘 ${quota.tokensRemaining.toLocaleString()} tokens）`}
                  >
                    <div className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-zinc-200">
                      <div
                        className={`h-full rounded-full transition-all ${
                          quota.requestsRemaining === 0
                            ? 'bg-rose-500'
                            : quota.requestsRemaining / quota.requestsLimit <= 0.2
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((quota.requestsRemaining / quota.requestsLimit) * 100),
                          )}%`,
                        }}
                      />
                    </div>
                    <span
                      className={`truncate font-medium ${
                        quota.requestsRemaining === 0
                          ? 'text-rose-600'
                          : quota.requestsRemaining / quota.requestsLimit <= 0.2
                            ? 'text-amber-600'
                            : 'text-zinc-500'
                      }`}
                    >
                      剩餘 {quota.requestsRemaining}/{quota.requestsLimit} 次
                    </span>
                  </div>
                ) : (
                  <div />
                )}

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    title={isListening ? '停止語音辨識' : '開始語音輸入（Web Speech API）'}
                    aria-label={isListening ? '停止語音輸入' : '開始語音輸入'}
                    aria-pressed={isListening}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                      isListening
                        ? 'border-rose-500 bg-rose-500 text-white hover:bg-rose-600'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="h-3.5 w-3.5" />
                    ) : (
                      <Mic className="h-3.5 w-3.5" />
                    )}
                    <span>{isListening ? '停止' : '語音'}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={
                      !input.trim() ||
                      isLoading ||
                      Boolean(quota && (quota.requestsRemaining <= 0 || quota.tokensRemaining <= 0))
                    }
                    aria-label="送出訊息"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>傳送</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Bottom-right resize handle in floating mode */}
      {isFloating && !isMinimized && (
        <div
          onPointerDown={handleFloatResizeStart}
          title="拖曳調整聊天室大小"
          aria-label="拖曳調整聊天室大小"
          className="absolute bottom-0 right-0 h-4 w-4 cursor-nwse-resize"
        >
          <span className="absolute bottom-1 right-1 block h-2 w-2 rounded-br border-b-2 border-r-2 border-zinc-400/80" />
        </div>
      )}
    </aside>
  );
}
