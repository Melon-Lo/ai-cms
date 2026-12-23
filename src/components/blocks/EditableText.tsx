'use client';

import {
  createContext,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { ExternalLink, Link2, Mail, Minus, Phone, Plus, X } from 'lucide-react';

export interface InlineEditContextValue {
  enabled: boolean;
  onTextCommit?: (blockId: string, fieldPath: string, value: string) => void;
  onItemAdd?: (blockId: string, arrayPath: string, newItem: unknown) => void;
  onItemRemove?: (blockId: string, arrayPath: string, index: number) => void;
  onItemReorder?: (blockId: string, arrayPath: string, fromIndex: number, toIndex: number) => void;
}

const InlineEditContext = createContext<InlineEditContextValue>({
  enabled: false,
});

export function InlineEditProvider({
  enabled,
  onTextCommit,
  onItemAdd,
  onItemRemove,
  onItemReorder,
  children,
}: {
  enabled: boolean;
  onTextCommit?: (blockId: string, fieldPath: string, value: string) => void;
  onItemAdd?: (blockId: string, arrayPath: string, newItem: unknown) => void;
  onItemRemove?: (blockId: string, arrayPath: string, index: number) => void;
  onItemReorder?: (blockId: string, arrayPath: string, fromIndex: number, toIndex: number) => void;
  children: React.ReactNode;
}) {
  return (
    <InlineEditContext.Provider
      value={{ enabled, onTextCommit, onItemAdd, onItemRemove, onItemReorder }}
    >
      {children}
    </InlineEditContext.Provider>
  );
}

export function useInlineEdit(): InlineEditContextValue {
  return useContext(InlineEditContext);
}

/**
 * 依據點號路徑（例如 `props.title` 或 `props.items.0.description`）不可變地更新物件欄位。
 */
export function setValueByPath<T>(target: T, path: string, value: string): T {
  const keys = path.split('.');
  const apply = (node: unknown, depth: number): unknown => {
    if (depth === keys.length) return value;
    const key = keys[depth];

    if (Array.isArray(node)) {
      const idx = Number(key);
      if (Number.isNaN(idx)) return node;
      const copy = [...node];
      copy[idx] = apply(copy[idx], depth + 1);
      return copy;
    }

    if (node && typeof node === 'object') {
      const record = node as Record<string, unknown>;
      return {
        ...record,
        [key]: apply(record[key], depth + 1),
      };
    }

    return node;
  };

  return apply(target, 0) as T;
}

/**
 * 依據點號路徑（例如 `props.items`）不可變地新增一筆項目至陣列尾端。
 */
export function appendItemByPath<T>(target: T, arrayPath: string, newItem: unknown): T {
  const keys = arrayPath.split('.');
  const apply = (node: unknown, depth: number): unknown => {
    if (depth === keys.length) {
      return Array.isArray(node) ? [...node, newItem] : [newItem];
    }
    const key = keys[depth];
    if (node && typeof node === 'object' && !Array.isArray(node)) {
      const record = node as Record<string, unknown>;
      return {
        ...record,
        [key]: apply(record[key], depth + 1),
      };
    }
    return node;
  };
  return apply(target, 0) as T;
}

/**
 * 依據點號路徑（例如 `props.items`）與索引值不可變地移除陣列項目。
 */
export function removeItemByPath<T>(target: T, arrayPath: string, index: number): T {
  const keys = arrayPath.split('.');
  const apply = (node: unknown, depth: number): unknown => {
    if (depth === keys.length) {
      if (!Array.isArray(node)) return node;
      return node.filter((_, idx) => idx !== index);
    }
    const key = keys[depth];
    if (node && typeof node === 'object' && !Array.isArray(node)) {
      const record = node as Record<string, unknown>;
      return {
        ...record,
        [key]: apply(record[key], depth + 1),
      };
    }
    return node;
  };
  return apply(target, 0) as T;
}

/**
 * 依據點號路徑（例如 `props.items`）不可變地將陣列項目從 fromIndex 移動至 toIndex。
 */
export function reorderItemByPath<T>(
  target: T,
  arrayPath: string,
  fromIndex: number,
  toIndex: number,
): T {
  if (fromIndex === toIndex) return target;
  const keys = arrayPath.split('.');
  const apply = (node: unknown, depth: number): unknown => {
    if (depth === keys.length) {
      if (!Array.isArray(node)) return node;
      if (fromIndex < 0 || fromIndex >= node.length || toIndex < 0 || toIndex >= node.length) {
        return node;
      }
      const copy = [...node];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    }
    const key = keys[depth];
    if (node && typeof node === 'object' && !Array.isArray(node)) {
      const record = node as Record<string, unknown>;
      return {
        ...record,
        [key]: apply(record[key], depth + 1),
      };
    }
    return node;
  };
  return apply(target, 0) as T;
}

const ITEM_REORDER_MIME = 'application/x-ai-cms-reorder-item';

export interface ItemDragProps {
  draggable: boolean;
  onDragStart: (e: React.DragEvent<HTMLElement>) => void;
  onDragOver: (e: React.DragEvent<HTMLElement>) => void;
  onDragLeave: (e: React.DragEvent<HTMLElement>) => void;
  onDrop: (e: React.DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
}

/**
 * 提供區塊內多項目互相拖曳排序的 props 與拖曳狀態樣式。
 * 會在 dragstart/dragover/drop 攔截事件冒泡，避免誤觸外層區塊排序。
 */
export function useItemDrag(blockId: string, arrayPath: string) {
  const { enabled, onItemReorder } = useContext(InlineEditContext);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<{
    index: number;
    edge: 'before' | 'after';
    axis: 'x' | 'y';
  } | null>(null);

  const getDragProps = (index: number): ItemDragProps | Record<string, never> => {
    if (!enabled) return {};
    return {
      draggable: true,
      onDragStart: (e) => {
        // 若事件來自文字編輯區則不攔截
        if ((e.target as HTMLElement | null)?.isContentEditable) return;
        e.stopPropagation();
        e.dataTransfer.setData(ITEM_REORDER_MIME, JSON.stringify({ blockId, arrayPath, index }));
        e.dataTransfer.effectAllowed = 'move';
        setDraggingIndex(index);
      },
      onDragOver: (e) => {
        if (
          draggingIndex === null &&
          !Array.from(e.dataTransfer.types).includes(ITEM_REORDER_MIME)
        ) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'move';
        const rect = e.currentTarget.getBoundingClientRect();
        // 卡片式區塊（高 > 120px 且偏方形／直式）顯示左右垂直線，其餘清單項目顯示上下水平線
        const axis: 'x' | 'y' = rect.height > 120 && rect.width <= rect.height * 1.6 ? 'x' : 'y';
        const edge: 'before' | 'after' =
          axis === 'x'
            ? e.clientX - rect.left < rect.width / 2
              ? 'before'
              : 'after'
            : e.clientY - rect.top < rect.height / 2
              ? 'before'
              : 'after';
        if (
          !dragOver ||
          dragOver.index !== index ||
          dragOver.edge !== edge ||
          dragOver.axis !== axis
        ) {
          setDragOver({ index, edge, axis });
        }
      },
      onDragLeave: (e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDragOver((prev) => (prev?.index === index ? null : prev));
        }
      },
      onDrop: (e) => {
        const raw = e.dataTransfer.getData(ITEM_REORDER_MIME);
        let fromIdx = draggingIndex;
        let payloadBlockId = blockId;
        let payloadArrayPath = arrayPath;
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as {
              blockId: string;
              arrayPath: string;
              index: number;
            };
            fromIdx = parsed.index;
            payloadBlockId = parsed.blockId;
            payloadArrayPath = parsed.arrayPath;
          } catch {
            // 忽略解析錯誤，改用本地 draggingIndex
          }
        }
        const edge = dragOver?.index === index ? dragOver.edge : 'before';
        let toIdx = index;
        if (fromIdx !== null) {
          if (edge === 'before') {
            toIdx = fromIdx < index ? index - 1 : index;
          } else {
            toIdx = fromIdx < index ? index : index + 1;
          }
        }
        if (
          payloadBlockId !== blockId ||
          payloadArrayPath !== arrayPath ||
          fromIdx === null ||
          fromIdx === toIdx
        ) {
          setDraggingIndex(null);
          setDragOver(null);
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        onItemReorder?.(blockId, arrayPath, fromIdx, toIdx);
        setDraggingIndex(null);
        setDragOver(null);
      },
      onDragEnd: () => {
        setDraggingIndex(null);
        setDragOver(null);
      },
    };
  };

  const getDragClassName = (index: number): string => {
    if (!enabled) return '';
    if (draggingIndex === index) return 'opacity-45 cursor-grabbing';
    if (dragOver?.index === index && draggingIndex !== null && draggingIndex !== index) {
      if (dragOver.axis === 'x') {
        return dragOver.edge === 'before'
          ? "cursor-grabbing before:pointer-events-none before:absolute before:inset-y-1 before:-left-3 before:z-30 before:w-1 before:-translate-x-1/2 before:rounded-full before:bg-blue-500 before:shadow-sm before:content-['']"
          : "cursor-grabbing after:pointer-events-none after:absolute after:inset-y-1 after:-right-3 after:z-30 after:w-1 after:translate-x-1/2 after:rounded-full after:bg-blue-500 after:shadow-sm after:content-['']";
      }
      return dragOver.edge === 'before'
        ? "cursor-grabbing before:pointer-events-none before:absolute before:inset-x-1 before:-top-2 before:z-30 before:h-1 before:-translate-y-1/2 before:rounded-full before:bg-blue-500 before:shadow-sm before:content-['']"
        : "cursor-grabbing after:pointer-events-none after:absolute after:inset-x-1 after:-bottom-2 after:z-30 after:h-1 after:translate-y-1/2 after:rounded-full after:bg-blue-500 after:shadow-sm after:content-['']";
    }
    return 'cursor-grab hover:outline-2 hover:outline-dashed hover:outline-blue-400/80 hover:outline-offset-2';
  };

  return { getDragProps, getDragClassName };
}

export interface ItemRemoveButtonProps {
  blockId: string;
  arrayPath: string;
  index: number;
  label?: string;
  className?: string;
  onRemoved?: () => void;
}

/**
 * 僅於編輯模式顯示的項目刪除（-）按鈕。
 */
export function ItemRemoveButton({
  blockId,
  arrayPath,
  index,
  label = '刪除此項目',
  className = '',
  onRemoved,
}: ItemRemoveButtonProps) {
  const { enabled, onItemRemove } = useContext(InlineEditContext);
  if (!enabled) return null;

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onItemRemove?.(blockId, arrayPath, index);
        onRemoved?.();
      }}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-rose-600 text-white shadow-md transition-all hover:scale-105 hover:bg-rose-700 active:scale-95 ${className}`}
    >
      <Minus className="h-3.5 w-3.5" />
    </button>
  );
}

export interface ItemAddButtonProps {
  blockId: string;
  arrayPath: string;
  newItem: unknown;
  label?: string;
  className?: string;
  onAdded?: () => void;
}

/**
 * 僅於編輯模式顯示的新增項目（+）按鈕。
 */
export function ItemAddButton({
  blockId,
  arrayPath,
  newItem,
  label = '新增項目',
  className = '',
  onAdded,
}: ItemAddButtonProps) {
  const { enabled, onItemAdd } = useContext(InlineEditContext);
  if (!enabled) return null;

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onItemAdd?.(blockId, arrayPath, newItem);
        onAdded?.();
      }}
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-blue-400/70 bg-blue-500/5 px-4 py-2.5 text-sm font-semibold text-blue-600 transition-colors hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-700 ${className}`}
    >
      <Plus className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}

export interface EditableTextProps {
  blockId: string;
  path: string;
  value: string;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
}

export function EditableText({
  blockId,
  path,
  value,
  multiline: _multiline = false,
  placeholder = '點擊輸入文字',
  className = '',
}: EditableTextProps) {
  const { enabled, onTextCommit } = useContext(InlineEditContext);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const initialRef = useRef(value);

  useEffect(() => {
    if (elRef.current && document.activeElement !== elRef.current) {
      elRef.current.textContent = value;
    }
    initialRef.current = value;
  }, [value]);

  if (!enabled) {
    return <span className={`whitespace-pre-line ${className}`.trim()}>{value}</span>;
  }

  const handleFocus = (e: FocusEvent<HTMLSpanElement>) => {
    initialRef.current = (e.currentTarget.innerText ?? value).replace(/\r\n/g, '\n');
  };

  const handleBlur = (e: FocusEvent<HTMLSpanElement>) => {
    const raw = (e.currentTarget.innerText ?? '').replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ');
    // 若使用者刪空只留換行符，清成真正空字串以觸發 :empty placeholder
    const next = raw.trim() === '' ? '' : raw;
    if (next === '' && e.currentTarget.innerHTML !== '') {
      e.currentTarget.textContent = '';
    }
    if (next !== initialRef.current) {
      initialRef.current = next;
      onTextCommit?.(blockId, path, next);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.currentTarget.textContent = initialRef.current;
      e.currentTarget.blur();
      return;
    }
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      // 使用 insertLineBreak 插入 <br>，避免部分瀏覽器產生多餘的 <div> 包覆或雙重換行
      if (!document.execCommand('insertLineBreak')) {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          range.deleteContents();
          const br = document.createElement('br');
          range.insertNode(br);
          range.setStartAfter(br);
          range.setEndAfter(br);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    }
  };

  const handleClick = (e: MouseEvent<HTMLSpanElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (elRef.current && document.activeElement !== elRef.current) {
      elRef.current.focus();
    }
  };

  return (
    <span
      ref={elRef}
      contentEditable
      suppressContentEditableWarning
      draggable={false}
      role="textbox"
      aria-label="點擊直接編輯文字"
      title="點擊直接編輯文字"
      data-placeholder={placeholder}
      onClick={handleClick}
      onDragStart={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={`cursor-text whitespace-pre-line rounded-[4px] outline-1 outline-offset-2 outline-dashed outline-transparent transition-all duration-150 hover:bg-blue-500/10 hover:outline-blue-400/90 focus:bg-blue-500/10 focus:outline-2 focus:outline-solid focus:outline-blue-500 empty:inline-block empty:min-w-[5.5rem] empty:bg-blue-500/[0.06] empty:px-1.5 empty:outline-blue-400/70 empty:before:pointer-events-none empty:before:text-inherit empty:before:opacity-55 empty:before:italic empty:before:content-[attr(data-placeholder)] ${className}`}
    >
      {value}
    </span>
  );
}

type LinkKind = 'url' | 'anchor' | 'tel' | 'mailto';

const LINK_KIND_META: Array<{ id: LinkKind; label: string; prefix: string; placeholder: string }> =
  [
    { id: 'url', label: '連結', prefix: 'https://', placeholder: 'example.com' },
    { id: 'anchor', label: '前往區塊', prefix: '#', placeholder: 'contact' },
    { id: 'tel', label: '致電', prefix: 'tel:', placeholder: '02-1234-5678' },
    { id: 'mailto', label: '寄信', prefix: 'mailto:', placeholder: 'hello@example.com' },
  ];

const QUICK_ANCHORS = [
  { label: '首頁', val: 'hero' },
  { label: '品牌故事', val: 'about' },
  { label: '服務', val: 'services' },
  { label: '作品', val: 'portfolio' },
  { label: 'FAQ', val: 'faq' },
  { label: '聯絡我們', val: 'contact' },
];

function detectHrefKind(href: string): LinkKind {
  const trimmed = href.trim().toLowerCase();
  if (trimmed.startsWith('tel:')) return 'tel';
  if (trimmed.startsWith('mailto:')) return 'mailto';
  if (trimmed.startsWith('#')) return 'anchor';
  return 'url';
}

function stripKnownPrefix(href: string): string {
  return href.trim().replace(/^(tel:|mailto:|https?:\/\/|#)/i, '');
}

function buildFullHref(kind: LinkKind, body: string): string {
  const cleaned = stripKnownPrefix(body);
  if (!cleaned) return '#';
  const prefix = LINK_KIND_META.find((m) => m.id === kind)?.prefix ?? '';
  return `${prefix}${cleaned}`;
}

function describeHref(href: string): { label: string; kind: LinkKind } {
  const trimmed = href.trim();
  if (trimmed.startsWith('mailto:')) {
    return { label: `寄信：${trimmed.slice(7)}`, kind: 'mailto' };
  }
  if (trimmed.startsWith('tel:')) {
    return { label: `致電：${trimmed.slice(4)}`, kind: 'tel' };
  }
  if (trimmed.startsWith('#')) {
    const target = trimmed.slice(1) || '頁首';
    const anchorNames: Record<string, string> = {
      hero: '首頁主視覺',
      about: '品牌故事',
      services: '核心服務',
      stats: '實績數據',
      portfolio: '精選作品',
      testimonials: '客戶見證',
      faq: '常見問題',
      contact: '聯絡我們',
    };
    const friendly = anchorNames[target.toLowerCase()];
    return {
      label: friendly ? `前往：${friendly} (${trimmed})` : `前往區塊：${trimmed}`,
      kind: 'anchor',
    };
  }
  return { label: `連結：${trimmed || '未設定'}`, kind: 'url' };
}

export interface EditableLinkProps {
  blockId: string;
  href: string;
  hrefPath?: string;
  /** 若欄位存的是純 Email 或電話（不含 `mailto:`/`tel:` 前綴），可指定對應模式 */
  valueMode?: 'href' | 'email' | 'phone';
  className?: string;
  style?: CSSProperties;
  children: React.ReactNode;
}

/**
 * 編輯模式中攔截按鈕／連結跳轉，改於 Hover 時顯示「前往...區塊 / 連結：...」提示膠囊，
 * 點開「編輯連結」後可一鍵切換「連結 / 前往區塊 / 致電 / 寄信」，前綴固定不可編輯。
 */
export function EditableLink({
  blockId,
  href,
  hrefPath,
  valueMode = 'href',
  className = '',
  style,
  children,
}: EditableLinkProps) {
  const { enabled, onTextCommit } = useContext(InlineEditContext);
  const [isEditingHref, setIsEditingHref] = useState(false);
  const [draftKind, setDraftKind] = useState<LinkKind>(() => detectHrefKind(href));
  const [draftBody, setDraftBody] = useState(() => stripKnownPrefix(href));
  const [popoverPos, setPopoverPos] = useState<{
    left: number;
    top?: number;
    bottom?: number;
    width: number;
  } | null>(null);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const popoverRef = useRef<HTMLSpanElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const updatePopoverPosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const margin = 12;
    const gap = 8;
    const width = Math.min(340, window.innerWidth - margin * 2);
    const centeredLeft = rect.left + rect.width / 2 - width / 2;
    const left = Math.max(margin, Math.min(centeredLeft, window.innerWidth - width - margin));
    const estimatedHeight = popoverRef.current?.offsetHeight ?? 210;
    const fitsAbove = rect.top >= estimatedHeight + gap + margin;

    if (fitsAbove) {
      setPopoverPos({
        left,
        bottom: window.innerHeight - rect.top + gap,
        width,
      });
    } else {
      setPopoverPos({
        left,
        top: Math.min(rect.bottom + gap, window.innerHeight - margin),
        width,
      });
    }
  }, []);

  useLayoutEffect(() => {
    if (!isEditingHref) return;
    updatePopoverPosition();
  }, [isEditingHref, draftKind, updatePopoverPosition]);

  useEffect(() => {
    if (!isEditingHref) return;
    const handleViewportChange = () => updatePopoverPosition();
    const handleMouseDown = (event: globalThis.MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target) || anchorRef.current?.contains(target)) {
        return;
      }
      setIsEditingHref(false);
    };
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isEditingHref, updatePopoverPosition]);

  if (!enabled) {
    return (
      <a href={href} className={className} style={style}>
        {children}
      </a>
    );
  }

  const info = describeHref(href);
  const Icon =
    info.kind === 'mailto'
      ? Mail
      : info.kind === 'tel'
        ? Phone
        : info.kind === 'anchor'
          ? Link2
          : ExternalLink;

  const activeKindMeta = LINK_KIND_META.find((m) => m.id === draftKind) ?? LINK_KIND_META[0];

  const openEditor = () => {
    setDraftKind(
      valueMode === 'email' ? 'mailto' : valueMode === 'phone' ? 'tel' : detectHrefKind(href),
    );
    setDraftBody(stripKnownPrefix(href));
    setIsEditingHref(true);
  };

  const handleSwitchKind = (kind: LinkKind) => {
    setDraftKind(kind);
    inputRef.current?.focus();
  };

  const handleSaveHref = () => {
    if (!hrefPath) {
      setIsEditingHref(false);
      return;
    }

    if (valueMode === 'email' || valueMode === 'phone') {
      const cleaned = stripKnownPrefix(draftBody);
      onTextCommit?.(blockId, hrefPath, cleaned);
      setIsEditingHref(false);
      return;
    }

    const nextHref = buildFullHref(draftKind, draftBody);
    if (nextHref !== href) {
      onTextCommit?.(blockId, hrefPath, nextHref);
    }
    setIsEditingHref(false);
  };

  return (
    <span ref={anchorRef} className="group/link relative inline-block">
      <a
        href={href}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className={className}
        style={style}
      >
        {children}
      </a>

      {/* Hover action badge showing link target & inline edit (with hover bridge padding) */}
      {!isEditingHref && (
        <span
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-none absolute bottom-full left-1/2 z-40 -translate-x-1/2 pb-2 opacity-0 transition-all duration-150 group-hover/link:pointer-events-auto group-hover/link:opacity-100"
        >
          <span className="flex max-w-[360px] items-center gap-1.5 whitespace-nowrap rounded-full bg-zinc-900/95 px-2.5 py-1 text-sm font-medium text-white shadow-lg ring-1 ring-white/15 backdrop-blur-sm">
            <Icon className="h-3 w-3 shrink-0 text-blue-300" />
            <span className="truncate">{info.label}</span>
            {hrefPath && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openEditor();
                }}
                className="ml-0.5 shrink-0 rounded-full bg-blue-500 px-2 py-0.5 text-sm font-semibold text-white transition-colors hover:bg-blue-400"
              >
                編輯連結
              </button>
            )}
          </span>
        </span>
      )}

      {/* Render editor popover in a portal so it is never clipped by canvas overflow-clip */}
      {isEditingHref &&
        hrefPath &&
        popoverPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <span
            ref={popoverRef}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              left: `${popoverPos.left}px`,
              top: popoverPos.top !== undefined ? `${popoverPos.top}px` : undefined,
              bottom: popoverPos.bottom !== undefined ? `${popoverPos.bottom}px` : undefined,
              width: `${popoverPos.width}px`,
            }}
            className="z-[9999] flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-2.5 text-zinc-900 shadow-xl"
          >
            <span className="grid grid-cols-4 gap-1 rounded-lg bg-zinc-100 p-0.5">
              {LINK_KIND_META.map((item) => {
                const active = draftKind === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSwitchKind(item.id)}
                    className={`rounded-md py-1 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </span>

            {/* Fixed read-only prefix + editable body */}
            <span className="flex items-stretch overflow-hidden rounded-lg border border-zinc-200 focus-within:border-blue-500">
              <span
                aria-hidden="true"
                className="flex shrink-0 select-none items-center border-r border-zinc-200 bg-zinc-100 px-2 font-mono text-sm text-zinc-500"
              >
                {activeKindMeta.prefix}
              </span>
              <input
                ref={inputRef}
                type="text"
                autoFocus
                value={draftBody}
                onChange={(e) => setDraftBody(stripKnownPrefix(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveHref();
                  } else if (e.key === 'Escape') {
                    setIsEditingHref(false);
                  }
                }}
                placeholder={activeKindMeta.placeholder}
                className="min-w-0 flex-1 bg-white px-2 py-1.5 font-mono text-sm outline-none"
              />
            </span>

            {draftKind === 'anchor' && valueMode === 'href' && (
              <span className="flex flex-wrap gap-1">
                {QUICK_ANCHORS.map((anchor) => (
                  <button
                    key={anchor.val}
                    type="button"
                    onClick={() => setDraftBody(anchor.val)}
                    className={`rounded-md border px-1.5 py-0.5 text-sm font-medium transition-colors ${
                      draftBody === anchor.val
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                    }`}
                  >
                    {anchor.label}
                  </button>
                ))}
              </span>
            )}

            <span className="flex items-center justify-end gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => setIsEditingHref(false)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
              >
                <X className="h-3 w-3" />
                取消
              </button>
              <button
                type="button"
                onClick={handleSaveHref}
                className="rounded-md bg-blue-600 px-2.5 py-1 text-sm font-semibold text-white hover:bg-blue-700"
              >
                儲存
              </button>
            </span>
          </span>,
          document.body,
        )}
    </span>
  );
}
