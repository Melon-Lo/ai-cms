import { getContrastTextColor } from '@/lib/utils/theme-vars';

export const IMAGE_ASPECT_RATIO_CLASSES: Record<string, string> = {
  '16/9': 'aspect-[16/9]',
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
  '9/16': 'aspect-[9/16]',
  '3/4': 'aspect-[3/4]',
  '2/3': 'aspect-[2/3]',
  auto: '',
};

export function getVerticalAlignClass(verticalAlign?: 'top' | 'center' | 'bottom'): string {
  if (verticalAlign === 'top') return 'items-start';
  if (verticalAlign === 'bottom') return 'items-end';
  return 'items-center';
}

export function getBackgroundOverlayState(props: {
  bgColor?: string;
  bgImageUrl?: string;
  showOverlay?: boolean;
  overlayColor?: string;
  overlayOpacity?: number;
}) {
  const hasBgImage = Boolean(props.bgImageUrl);
  const isOverlayVisible = hasBgImage && props.showOverlay !== false;
  const resolvedOverlayColor = props.overlayColor ?? props.bgColor ?? 'var(--cms-primary)';
  const resolvedOverlayOpacity = Math.min(Math.max(props.overlayOpacity ?? 60, 0), 100);
  const resolvedTextColor = hasBgImage
    ? isOverlayVisible
      ? props.overlayColor
        ? getContrastTextColor(props.overlayColor)
        : props.bgColor
          ? getContrastTextColor(props.bgColor)
          : '#FFFFFF'
      : '#FFFFFF'
    : props.bgColor
      ? getContrastTextColor(props.bgColor)
      : undefined;

  return {
    hasBgImage,
    isOverlayVisible,
    resolvedOverlayColor,
    resolvedOverlayOpacity,
    resolvedTextColor,
  };
}

export function SectionBackground({
  bgImageUrl,
  isOverlayVisible,
  resolvedOverlayColor,
  resolvedOverlayOpacity,
}: {
  bgImageUrl?: string;
  isOverlayVisible: boolean;
  resolvedOverlayColor: string;
  resolvedOverlayOpacity: number;
}) {
  if (!bgImageUrl) return null;

  return (
    <>
      <img
        src={bgImageUrl}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      {isOverlayVisible ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: `color-mix(in srgb, ${resolvedOverlayColor} ${resolvedOverlayOpacity}%, transparent)`,
          }}
        />
      ) : null}
    </>
  );
}
