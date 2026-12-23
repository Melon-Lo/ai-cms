'use client';

import { type HTMLAttributes, useEffect, useRef, useState } from 'react';

import type { AnimationType } from '@/lib/schemas/blocks';

export const ANIMATION_OPTIONS: Array<{ value: AnimationType; label: string }> = [
  { value: 'fade-up', label: '向上淡入' },
  { value: 'fade-down', label: '向下淡入' },
  { value: 'fade-left', label: '向左淡入' },
  { value: 'fade-right', label: '向右淡入' },
  { value: 'fade-in', label: '原地淡入' },
  { value: 'zoom-in', label: '縮放淡入' },
];

export const DEFAULT_ANIMATION_TYPE: AnimationType = 'fade-up';

const ANIM_CLASS_MAP: Record<AnimationType, string> = {
  'fade-up': 'cms-anim-fade-up',
  'fade-down': 'cms-anim-fade-down',
  'fade-left': 'cms-anim-fade-left',
  'fade-right': 'cms-anim-fade-right',
  'fade-in': 'cms-anim-fade-in',
  'zoom-in': 'cms-anim-zoom-in',
};

export interface ScrollRevealProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'figure';
  enabled?: boolean;
  animation?: AnimationType;
  /** 進場延遲（毫秒），適合卡片列表做交錯動畫 */
  delay?: number;
}

/**
 * 輕量級捲動進場動畫包裝元件（零額外依賴，使用 IntersectionObserver + CSS keyframes）。
 * - enabled 為 false 時不掛載任何 observer，保持原始靜態渲染
 * - 在編輯器內切換 animation 類型時會自動重播一次動畫方便即時預覽
 */
export function ScrollReveal({
  as = 'div',
  enabled = false,
  animation = DEFAULT_ANIMATION_TYPE,
  delay = 0,
  className = '',
  style,
  children,
  ...rest
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const prevAnimRef = useRef<AnimationType>(animation);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const el = ref.current;
    if (!el) return;

    // 若不支援 IntersectionObserver 或使用者偏好減少動態效果，直接顯示
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled]);

  // 切換動畫樣式時原地重播 CSS animation（不卸載子元件）
  useEffect(() => {
    if (!enabled || !visible) {
      prevAnimRef.current = animation;
      return;
    }
    if (prevAnimRef.current === animation) return;
    prevAnimRef.current = animation;

    const el = ref.current;
    if (!el) return;
    const animClass = ANIM_CLASS_MAP[animation];
    el.classList.remove(animClass);
    // 強制 reflow 讓瀏覽器重新觸發 keyframes
    void el.offsetWidth;
    el.classList.add(animClass);
  }, [animation, enabled, visible]);

  const animClass = enabled ? (visible ? ANIM_CLASS_MAP[animation] : 'cms-anim-pending') : '';

  const mergedClassName = animClass ? `${className} ${animClass}`.trim() : className;
  const mergedStyle = enabled && delay > 0 ? { animationDelay: `${delay}ms`, ...style } : style;

  const Tag = as;
  return (
    <Tag ref={ref as never} className={mergedClassName || undefined} style={mergedStyle} {...rest}>
      {children}
    </Tag>
  );
}
