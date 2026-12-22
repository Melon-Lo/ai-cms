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
  ChevronDown,
  GripHorizontal,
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
import { BLOCK_LABELS, getBlockTitleSummary, getVariantLabel } from '@/lib/editor/block-meta';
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
    text: '嗨！目前 AI 助理專注於協助「調整網站樣式」（全站配色、字體與圓角）。你可以直接描述想要的風格，或點上方「快捷指令」取得靈感。',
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
  attachBlockRequest?: { blockId: string; nonce: number } | null;
  onClose?: () => void;
  onDockDragMove?: (clientX: number, clientY: number) => void;
  onDockDragEnd?: (clientX: number, clientY: number) => boolean;
}

export function ChatPanel({
  isStacked = false,
  attachBlockRequest = null,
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
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);
  const [attachedBlockNonce, setAttachedBlockNonce] = useState<{
    blockId: string;
    nonce: number;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const quickMenuRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceBaseInputRef = useRef('');

  const fillPrompt = (text: string) => {
    setInput(text);
    setIsQuickMenuOpen(false);
    textareaRef.current?.focus();
  };

  useEffect(() => {
    if (!isQuickMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (!quickMenuRef.current?.contains(e.target as Node)) {
        setIsQuickMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    return () => window.removeEventListener('mousedown', handlePointerDown);
  }, [isQuickMenuOpen]);

  const site = useEditorStore((s) => s.site);
  const activePageSlug = useEditorStore((s) => s.activePageSlug);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const previewPatch = useEditorStore((s) => s.previewPatch);
  const chatDockMode = useEditorStore((s) => s.chatDockMode);
  const chatWidth = useEditorStore((s) => s.chatWidth);
  const setChatDockMode = useEditorStore((s) => s.setChatDockMode);

  const setPreviewPatch = useEditorStore((s) => s.setPreviewPatch);
  const commitPreviewPatch = useEditorStore((s) => s.commitPreviewPatch);
  const cancelPreviewPatch = useEditorStore((s) => s.cancelPreviewPatch);
  const applyBlockUpdate = useEditorStore((s) => s.applyBlockUpdate);

  const activePage = site.pages.find((p) => p.slug === activePageSlug) ?? site.pages[0];
  const selectedBlock = activePage?.blocks.find((b) => b.id === selectedBlockId) ?? null;
  const activeAttach =
    attachBlockRequest && attachBlockRequest.nonce !== attachedBlockNonce?.nonce
      ? attachBlockRequest
      : attachedBlockNonce;
  const attachedBlock = activeAttach
    ? (activePage?.blocks.find((b) => b.id === activeAttach.blockId) ?? null)
    : null;

  useEffect(() => {
    if (!attachBlockRequest) return;
    textareaRef.current?.focus();
  }, [attachBlockRequest]);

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
    notice?: string;
  } => {
    let blockedNotice: string | undefined;

    for (const action of actions) {
      // 僅允許調整網站樣式（配色、字體、圓角），忽略所有其他變更工具
      if (action.type !== 'update_theme_style') {
        blockedNotice =
          '※ 目前 AI 助理僅開放調整網站樣式（配色、字體與圓角），區塊佈局、文字內容與圖片請直接在畫布或左側區塊庫手動編輯。';
        continue;
      }

      const themePatch = {
        ...(action.payload.typography ? { typography: action.payload.typography } : {}),
        ...(action.payload.radius ? { radius: action.payload.radius } : {}),
        ...(action.payload.palette
          ? { palette: { ...site.theme.palette, ...action.payload.palette } }
          : {}),
      };

      // 一律先進入主題預覽模式，由使用者打勾「保留」或打叉「放棄」
      setPreviewPatch({
        kind: 'theme',
        label: '主題風格預覽',
        themePatch,
      });
    }

    return { notice: blockedNotice };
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
            selectedBlockId: attachedBlock ? attachedBlock.id : selectedBlockId,
            lockedBlockId: attachedBlock ? attachedBlock.id : null,
            currentTheme: site.theme,
            pageOutline,
            selectedBlock: attachedBlock ?? selectedBlock,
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

      const { proposal, imageResults, notice } = dispatchToolActions(data.toolActions ?? []);

      const baseText = data.text ?? '已完成操作。';
      const displayText = notice ? `${baseText}\n\n${notice}` : baseText;

      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId(),
          role: 'assistant',
          text: displayText,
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
          {/* Quick Prompt Dropdown Bar */}
          <div className="border-b border-zinc-200 bg-zinc-50/90 px-4 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div ref={quickMenuRef} className="relative">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setIsQuickMenuOpen((prev) => !prev)}
                  aria-expanded={isQuickMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 shadow-2xs transition-colors hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-700 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                  <span>快捷指令</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                      isQuickMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isQuickMenuOpen && (
                  <div
                    role="menu"
                    aria-label="快捷指令靈感選單"
                    className="absolute left-0 top-full z-50 mt-1.5 max-h-[380px] w-72 overflow-y-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl sm:w-80"
                  >
                    <p className="px-2 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      配色風格靈感
                    </p>
                    {[
                      {
                        icon: <Palette className="h-3.5 w-3.5 text-emerald-500" />,
                        label: '隨機換一組主題配色',
                        prompt: '幫我預覽換一組有質感的全站主題配色',
                      },
                      {
                        icon: <Palette className="h-3.5 w-3.5 text-amber-600" />,
                        label: '溫暖精品咖啡館風格',
                        prompt: '把網站樣式調整成溫暖質感的精品咖啡館配色與襯線字體',
                      },
                      {
                        icon: <Palette className="h-3.5 w-3.5 text-indigo-600" />,
                        label: '極簡現代科技感風格',
                        prompt: '把網站樣式調整成極簡現代的科技感配色與俐落無襯線字體',
                      },
                      {
                        icon: <Palette className="h-3.5 w-3.5 text-teal-600" />,
                        label: '森林自然療癒風格',
                        prompt: '把網站樣式調整成沉穩放鬆的森林苔綠與自然米白配色',
                      },
                      {
                        icon: <Palette className="h-3.5 w-3.5 text-rose-500" />,
                        label: '柔和玫瑰奶茶風格',
                        prompt: '把網站樣式調整成柔和優雅的玫瑰奶茶配色',
                      },
                      {
                        icon: <Palette className="h-3.5 w-3.5 text-zinc-700" />,
                        label: '高對比黑白建築風格',
                        prompt: '把網站樣式調整成高對比的極簡黑白建築美學風格',
                      },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        role="menuitem"
                        onClick={() => fillPrompt(item.prompt)}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    ))}

                    <div className="my-1 border-t border-zinc-100" />
                    <p className="px-2 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      字體與圓角
                    </p>
                    {[
                      {
                        icon: <Sparkles className="h-3.5 w-3.5 text-violet-500" />,
                        label: '改成優雅襯線字體',
                        prompt: '把全站字體改成優雅的襯線字體',
                      },
                      {
                        icon: <Sparkles className="h-3.5 w-3.5 text-blue-500" />,
                        label: '改成醒目雜誌標題風',
                        prompt: '把全站字體改成鮮明有張力的雜誌感標題風格',
                      },
                      {
                        icon: <Wand2 className="h-3.5 w-3.5 text-amber-500" />,
                        label: '圓角改得更柔和圓潤',
                        prompt: '把全站卡片與按鈕圓角調整得更柔和圓潤',
                      },
                      {
                        icon: <Wand2 className="h-3.5 w-3.5 text-slate-600" />,
                        label: '改成俐落直角風格',
                        prompt: '把全站卡片與按鈕改成俐落的直角風格',
                      },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        role="menuitem"
                        onClick={() => fillPrompt(item.prompt)}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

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
                        className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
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
                          previewPatch?.kind === 'block' &&
                          previewPatch.activeCandidateIndex === idx,
                        );

                        return (
                          <MiniPreviewCard
                            key={`${msg.proposal!.id}_${candidate.variant}_${idx}`}
                            block={candidate}
                            theme={site.theme}
                            index={idx}
                            isActive={isCardActive}
                            isCommitted={msg.proposal!.committedIndex === idx}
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
                                  attachedBlock?.id ??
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
              {attachedBlock && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50/80 px-2.5 py-1.5 text-[11px] text-indigo-800">
                  <span className="flex min-w-0 items-center gap-1.5 font-medium">
                    <Layers className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                    <span className="truncate">
                      {BLOCK_LABELS[attachedBlock.type]} · {getVariantLabel(attachedBlock.variant)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAttachedBlockNonce({ blockId: '', nonce: attachBlockRequest?.nonce ?? 0 })
                    }
                    title="移除附加區塊"
                    aria-label="移除附加區塊"
                    className="shrink-0 rounded p-0.5 text-indigo-500 transition-colors hover:bg-indigo-100 hover:text-indigo-800"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}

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
                placeholder="輸入想要的網站樣式（例：溫暖咖啡館配色、極簡科技風、襯線字體、圓角改大）..."
                className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
              />

              <div className="flex items-center justify-between gap-2">
                {quota ? (
                  (() => {
                    const tokRatio =
                      quota.tokensLimit > 0 ? quota.tokensRemaining / quota.tokensLimit : 0;
                    const isExhausted = quota.tokensRemaining <= 0;
                    const isLow = !isExhausted && tokRatio <= 0.2;
                    const barColor = isExhausted
                      ? 'bg-rose-500'
                      : isLow
                        ? 'bg-amber-500'
                        : 'bg-emerald-500';
                    const textColor = isExhausted
                      ? 'text-rose-600'
                      : isLow
                        ? 'text-amber-600'
                        : 'text-zinc-600';

                    return (
                      <div
                        className="flex min-w-0 flex-col gap-0.5 text-[10px] leading-tight"
                        title={`今日已用 ${quota.tokensUsed.toLocaleString()} / ${quota.tokensLimit.toLocaleString()} tokens（輸入 ${quota.inputTokens.toLocaleString()}、輸出 ${quota.outputTokens.toLocaleString()}）`}
                      >
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-12 shrink-0 overflow-hidden rounded-full bg-zinc-200">
                            <div
                              className={`h-full rounded-full transition-all ${barColor}`}
                              style={{
                                width: `${Math.min(100, Math.max(0, Math.round(tokRatio * 100)))}%`,
                              }}
                            />
                          </div>
                          <span className={`truncate font-semibold ${textColor}`}>
                            {isExhausted
                              ? 'Token 已用完'
                              : `剩餘 ${quota.tokensRemaining.toLocaleString()} tokens`}
                          </span>
                        </div>
                        <span className="truncate text-zinc-400">
                          {quota.tokensUsed.toLocaleString()} / {quota.tokensLimit.toLocaleString()}{' '}
                          tokens
                        </span>
                      </div>
                    );
                  })()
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
                      !input.trim() || isLoading || Boolean(quota && quota.tokensRemaining <= 0)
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
