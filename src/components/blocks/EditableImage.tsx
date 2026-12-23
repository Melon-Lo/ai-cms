'use client';

import { type ChangeEvent, type MouseEvent, useRef, useState } from 'react';

import { ImagePlus, Loader2, Upload } from 'lucide-react';

import { useInlineEdit } from './EditableText';

export interface EditableImageProps {
  blockId: string;
  path: string;
  src?: string;
  alt: string;
  imgClassName?: string;
  containerClassName?: string;
  /** 編輯模式時的點擊提示文字 */
  hint?: string;
  /**
   * `wrap`: 包覆圖片／佔位區域，點擊整張圖即開啟上傳視窗（預設）
   * `overlay-button`: 僅渲染右上／右下角的「更換圖片」浮動按鈕，不遮擋背景上的文字編輯
   */
  mode?: 'wrap' | 'overlay-button';
  buttonClassName?: string;
  children?: React.ReactNode;
}

export function EditableImage({
  blockId,
  path,
  src,
  alt,
  imgClassName = 'h-full w-full object-cover object-center',
  containerClassName = '',
  hint,
  mode = 'wrap',
  buttonClassName = '',
  children,
}: EditableImageProps) {
  const { enabled, onTextCommit } = useInlineEdit();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openFilePicker = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (isUploading) return;
    setErrorMsg(null);
    inputRef.current?.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    const MAX_BYTES = 10 * 1024 * 1024;
    if (file.size === 0 || file.size > MAX_BYTES) {
      setErrorMsg('圖片大小不可超過 10 MB');
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });

      const rawText = await res.text();
      let data: { url?: string; error?: string } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as { url?: string; error?: string };
        } catch {
          data = {};
        }
      }

      if (!res.ok || !data.url) {
        setErrorMsg(
          data.error ??
            (res.status === 413
              ? '圖片檔案過大，請壓縮後再試'
              : `上傳失敗（HTTP ${res.status}），請稍後再試`),
        );
        return;
      }

      onTextCommit?.(blockId, path, data.url);
    } catch {
      setErrorMsg('上傳連線失敗，請檢查網路狀態');
    } finally {
      setIsUploading(false);
    }
  };

  if (mode === 'overlay-button') {
    if (!enabled) return null;
    return (
      <div className={buttonClassName || 'absolute bottom-4 right-4 z-30'}>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => void handleFileChange(e)}
        />
        <button
          type="button"
          onClick={openFilePicker}
          disabled={isUploading}
          title={hint ?? (src ? '點擊更換圖片' : '點擊上傳圖片')}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-zinc-900/80 px-3 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-sm transition-all hover:bg-zinc-900 disabled:cursor-wait disabled:opacity-75"
        >
          {isUploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5" />
          )}
          <span>{isUploading ? '上傳中...' : (hint ?? (src ? '更換背景圖' : '上傳背景圖'))}</span>
        </button>
        {errorMsg && (
          <p className="mt-1.5 rounded-md bg-rose-600/95 px-2.5 py-1 text-[11px] font-medium text-white shadow">
            {errorMsg}
          </p>
        )}
      </div>
    );
  }

  const content = src ? (
    <img src={src} alt={alt} draggable={false} className={imgClassName} />
  ) : (
    (children ?? null)
  );

  if (!enabled) {
    return containerClassName ? (
      <div className={containerClassName}>{content}</div>
    ) : (
      <>{content}</>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={hint ?? (src ? '點擊更換圖片' : '點擊上傳圖片')}
      title={hint ?? (src ? '點擊更換圖片' : '點擊上傳圖片')}
      onClick={openFilePicker}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          if (!isUploading) inputRef.current?.click();
        }
      }}
      className={`group/img relative cursor-pointer ${containerClassName || 'h-full w-full'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => void handleFileChange(e)}
      />

      {content}

      {/* Hover / uploading overlay */}
      <div
        className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-zinc-900/55 p-3 text-center text-white backdrop-blur-[1px] transition-opacity duration-150 ${
          isUploading || errorMsg ? 'opacity-100' : 'opacity-0 group-hover/img:opacity-100'
        }`}
      >
        {isUploading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-xs font-medium">上傳圖片中...</span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-zinc-900 shadow-md">
              <Upload className="h-3.5 w-3.5" />
              {hint ?? (src ? '點擊更換圖片' : '點擊上傳圖片')}
            </span>
            {errorMsg && (
              <span className="rounded bg-rose-600/95 px-2 py-0.5 text-[11px] font-medium text-white shadow">
                {errorMsg}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
