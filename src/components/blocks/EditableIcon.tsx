'use client';

import {
  type ChangeEvent,
  type ComponentType,
  type CSSProperties,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  Clock,
  Coffee,
  Compass,
  Globe,
  Heart,
  Home,
  Layers,
  Lightbulb,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Quote,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from 'lucide-react';

import { useInlineEdit } from './EditableText';

export interface IconOption {
  key: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
}

export const SERVICE_ICON_OPTIONS: readonly IconOption[] = [
  { key: 'sparkles', label: '閃耀', Icon: Sparkles },
  { key: 'coffee', label: '咖啡', Icon: Coffee },
  { key: 'compass', label: '羅盤', Icon: Compass },
  { key: 'layers', label: '圖層', Icon: Layers },
  { key: 'package', label: '包裝', Icon: Package },
  { key: 'users', label: '團隊', Icon: Users },
  { key: 'award', label: '獎項', Icon: Award },
  { key: 'briefcase', label: '商務', Icon: Briefcase },
  { key: 'camera', label: '攝影', Icon: Camera },
  { key: 'check-circle', label: '品質', Icon: CheckCircle2 },
  { key: 'clock', label: '時間', Icon: Clock },
  { key: 'globe', label: '全球', Icon: Globe },
  { key: 'heart', label: '用心', Icon: Heart },
  { key: 'home', label: '空間', Icon: Home },
  { key: 'lightbulb', label: '創意', Icon: Lightbulb },
  { key: 'mail', label: '信件', Icon: Mail },
  { key: 'map-pin', label: '地點', Icon: MapPin },
  { key: 'message-circle', label: '諮詢', Icon: MessageCircle },
  { key: 'phone', label: '電話', Icon: Phone },
  { key: 'quote', label: '引言', Icon: Quote },
  { key: 'rocket', label: '啟動', Icon: Rocket },
  { key: 'shield', label: '安全', Icon: Shield },
  { key: 'star', label: '精選', Icon: Star },
  { key: 'target', label: '目標', Icon: Target },
  { key: 'trending-up', label: '成長', Icon: TrendingUp },
  { key: 'zap', label: '效率', Icon: Zap },
];

export function isCustomIconUrl(icon?: string): boolean {
  if (!icon) return false;
  return /^(\/api\/uploads\/|https?:\/\/)/.test(icon.trim());
}

export function renderServiceIcon(icon?: string, className = 'h-5 w-5') {
  if (isCustomIconUrl(icon)) {
    return <img src={icon} alt="" className="h-6 w-6 rounded object-contain" />;
  }
  const found = SERVICE_ICON_OPTIONS.find((opt) => opt.key === icon);
  const IconComp = found ? found.Icon : Sparkles;
  return <IconComp className={className} />;
}

export interface EditableIconProps {
  blockId: string;
  path: string;
  value?: string;
  defaultIcon?: string;
  iconClassName?: string;
  className?: string;
  style?: CSSProperties;
}

export function EditableIcon({
  blockId,
  path,
  value,
  defaultIcon = 'sparkles',
  iconClassName = 'h-5 w-5',
  className = '',
  style,
}: EditableIconProps) {
  const effectiveValue = value || defaultIcon;
  const { enabled, onTextCommit } = useInlineEdit();
  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!enabled) {
    return (
      <div className={className} style={style}>
        {renderServiceIcon(effectiveValue, iconClassName)}
      </div>
    );
  }

  const handleSelectIcon = (key: string) => {
    onTextCommit?.(blockId, path, key);
    setIsOpen(false);
    setErrorMsg(null);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploading(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErrorMsg(data.error ?? '上傳失敗，請稍後再試');
        return;
      }
      onTextCommit?.(blockId, path, data.url);
      setIsOpen(false);
    } catch {
      setErrorMsg('上傳連線失敗，請檢查網路狀態');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div
      ref={containerRef}
      draggable={false}
      onDragStart={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={(e) => e.stopPropagation()}
      className="relative inline-flex"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setErrorMsg(null);
          setIsOpen((prev) => !prev);
        }}
        title="點擊更換圖示或上傳圖片"
        aria-label="點擊更換圖示或上傳圖片"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`cursor-pointer transition-all hover:ring-2 hover:ring-blue-400 hover:ring-offset-2 ${
          isOpen ? 'ring-2 ring-blue-500 ring-offset-2' : ''
        } ${className}`}
        style={style}
      >
        {renderServiceIcon(effectiveValue, iconClassName)}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="選擇或上傳圖示"
          className="absolute left-0 top-full z-50 mt-2 w-60 rounded-xl border border-zinc-200 bg-white p-3 text-zinc-900 shadow-xl"
        >
          <p className="mb-2 text-[11px] font-semibold text-zinc-500">選擇內建圖示</p>
          <div className="grid grid-cols-6 gap-1">
            {SERVICE_ICON_OPTIONS.map(({ key, label, Icon }) => {
              const active = !isCustomIconUrl(effectiveValue) && effectiveValue === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectIcon(key)}
                  title={label}
                  aria-label={label}
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>

          <div className="mt-3 border-t border-zinc-100 pt-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => void handleFileChange(e)}
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700 disabled:cursor-wait disabled:opacity-70"
            >
              {isUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{isUploading ? '上傳中...' : '上傳自訂圖示'}</span>
            </button>
            {errorMsg && (
              <p className="mt-1.5 text-center text-[11px] font-medium text-rose-600">{errorMsg}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
