import { ArrowRight } from 'lucide-react';

import type { HeroBlock as HeroBlockType } from '@/lib/schemas/blocks';
import { getContrastTextColor, getSafeHref } from '@/lib/utils/theme-vars';

import { EditableImage } from './EditableImage';
import { EditableLink, EditableText } from './EditableText';

type HeroBlockProps = Pick<HeroBlockType, 'id' | 'variant' | 'props'>;

export function HeroBlock({ id, variant, props }: HeroBlockProps) {
  const {
    badge,
    showBadge,
    title,
    showTitle,
    subtitle,
    showSubtitle,
    ctaText,
    ctaHref,
    showCta,
    ctaBgColor,
    bgColor,
    contentPosition,
    textAlign,
    showOverlay,
    overlayColor,
    overlayOpacity,
    imageUrl,
  } = props;
  const safeHref = getSafeHref(ctaHref);
  const isBadgeVisible = showBadge !== false && Boolean(badge && badge.trim());
  const isTitleVisible = showTitle !== false;
  const isSubtitleVisible = showSubtitle !== false;
  const isCtaVisible = showCta !== false;

  if (variant === 'full-bg') {
    const resolvedBgColor = bgColor ?? 'var(--cms-primary)';
    const isOverlayVisible = Boolean(imageUrl) && showOverlay !== false;
    const resolvedOverlayColor = overlayColor ?? resolvedBgColor;
    const resolvedOverlayOpacity = Math.min(Math.max(overlayOpacity ?? 60, 0), 100);
    const resolvedTextColor = imageUrl
      ? isOverlayVisible && overlayColor
        ? getContrastTextColor(overlayColor)
        : '#FFFFFF'
      : getContrastTextColor(bgColor);
    const isLightSolidBg = !imageUrl && resolvedTextColor === '#18181B';
    const resolvedCtaBg = ctaBgColor ?? 'var(--cms-accent)';
    const resolvedCtaColor = ctaBgColor ? getContrastTextColor(ctaBgColor) : '#ffffff';

    const resolvedPosition = contentPosition ?? 'left';
    const positionClass =
      resolvedPosition === 'center'
        ? 'mx-auto'
        : resolvedPosition === 'right'
          ? 'ml-auto'
          : 'mr-auto';

    const resolvedTextAlign = textAlign ?? 'left';
    const textAlignClass =
      resolvedTextAlign === 'center'
        ? 'text-center'
        : resolvedTextAlign === 'right'
          ? 'text-right'
          : 'text-left';
    const subtitleAlignClass =
      resolvedTextAlign === 'center' ? 'mx-auto' : resolvedTextAlign === 'right' ? 'ml-auto' : '';

    return (
      <section
        id={id}
        className="relative flex min-h-[520px] w-full items-center overflow-hidden px-5 py-16 @2xl:px-10 @2xl:py-24 @5xl:min-h-[78vh] @5xl:px-16"
        style={{ backgroundColor: resolvedBgColor }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : null}
        {isOverlayVisible ? (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundColor: `color-mix(in srgb, ${resolvedOverlayColor} ${resolvedOverlayOpacity}%, transparent)`,
            }}
          />
        ) : null}
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div
            className={`max-w-2xl space-y-6 ${positionClass} ${textAlignClass}`}
            style={{ color: resolvedTextColor }}
          >
            {isBadgeVisible && badge ? (
              <span
                className={`inline-flex items-center border px-4 py-1.5 text-xs font-medium tracking-widest uppercase backdrop-blur-sm ${
                  isLightSolidBg ? 'border-black/15 bg-black/5' : 'border-white/30 bg-white/15'
                }`}
                style={{ borderRadius: 'var(--cms-radius-badge)' }}
              >
                <EditableText blockId={id} path="props.badge" value={badge} />
              </span>
            ) : null}
            {isTitleVisible ? (
              <h1
                className="text-3xl leading-[1.18] @2xl:text-5xl @5xl:text-6xl"
                style={{
                  fontFamily: 'var(--cms-font-heading)',
                  fontWeight: 'var(--cms-heading-weight)',
                  letterSpacing: 'var(--cms-heading-tracking)',
                }}
              >
                <EditableText blockId={id} path="props.title" value={title} />
              </h1>
            ) : null}
            {isSubtitleVisible ? (
              <p
                className={`max-w-xl text-sm leading-relaxed @2xl:text-lg ${subtitleAlignClass} ${
                  isLightSolidBg ? 'text-zinc-700' : 'text-white/85'
                }`}
              >
                <EditableText blockId={id} path="props.subtitle" value={subtitle} multiline />
              </p>
            ) : null}
            {isCtaVisible ? (
              <div className="pt-2">
                <EditableLink
                  blockId={id}
                  href={safeHref}
                  hrefPath="props.ctaHref"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 @2xl:px-7 @2xl:py-3.5 @2xl:text-base"
                  style={{
                    backgroundColor: resolvedCtaBg,
                    color: resolvedCtaColor,
                    borderRadius: 'var(--cms-radius-btn)',
                  }}
                >
                  <EditableText blockId={id} path="props.ctaText" value={ctaText} />
                  <ArrowRight className="h-4 w-4" />
                </EditableLink>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'split-right') {
    return (
      <section
        id={id}
        className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-28"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 @5xl:grid-cols-2 @5xl:gap-16">
          <div className="space-y-5 @2xl:space-y-6">
            {badge ? (
              <span
                className="inline-flex items-center px-3.5 py-1 text-xs font-semibold tracking-wider uppercase"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                  color: 'var(--cms-accent)',
                  borderRadius: 'var(--cms-radius-badge)',
                }}
              >
                <EditableText blockId={id} path="props.badge" value={badge} />
              </span>
            ) : null}
            <h1
              className="text-3xl leading-[1.18] @2xl:text-5xl"
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
                color: 'var(--cms-text)',
              }}
            >
              <EditableText blockId={id} path="props.title" value={title} />
            </h1>
            <p
              className="max-w-xl text-sm leading-relaxed @2xl:text-lg"
              style={{ color: 'var(--cms-muted)' }}
            >
              <EditableText blockId={id} path="props.subtitle" value={subtitle} multiline />
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <EditableLink
                blockId={id}
                href={safeHref}
                hrefPath="props.ctaHref"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--cms-primary)',
                  borderRadius: 'var(--cms-radius-btn)',
                }}
              >
                <EditableText blockId={id} path="props.ctaText" value={ctaText} />
                <ArrowRight className="h-4 w-4" />
              </EditableLink>
            </div>
          </div>

          <div
            className="relative aspect-[4/3] w-full overflow-hidden border"
            style={{
              backgroundColor: 'var(--cms-surface)',
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
            <EditableImage blockId={id} path="props.imageUrl" src={imageUrl} alt={title}>
              <div
                className="flex h-full w-full items-center justify-center p-8 text-sm"
                style={{
                  background:
                    'linear-gradient(135deg, var(--cms-surface), color-mix(in srgb, var(--cms-primary) 12%, var(--cms-surface)))',
                  color: 'var(--cms-muted)',
                }}
              >
                品牌形象主視覺（點擊上傳圖片）
              </div>
            </EditableImage>
          </div>
        </div>
      </section>
    );
  }

  // centered-minimal
  return (
    <section
      id={id}
      className="w-full px-5 py-16 @2xl:px-10 @2xl:py-24 @5xl:px-16 @5xl:py-32"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        {badge ? (
          <span
            className="mb-5 inline-flex items-center border px-4 py-1.5 text-xs font-medium tracking-[0.2em] uppercase @2xl:mb-6"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 18%, transparent)',
              color: 'var(--cms-muted)',
              borderRadius: 'var(--cms-radius-badge)',
            }}
          >
            <EditableText blockId={id} path="props.badge" value={badge} />
          </span>
        ) : null}
        <h1
          className="text-3xl leading-[1.18] @2xl:text-5xl @5xl:text-6xl"
          style={{
            fontFamily: 'var(--cms-font-heading)',
            fontWeight: 'var(--cms-heading-weight)',
            letterSpacing: 'var(--cms-heading-tracking)',
            color: 'var(--cms-text)',
          }}
        >
          <EditableText blockId={id} path="props.title" value={title} />
        </h1>
        <p
          className="mt-5 max-w-2xl text-sm leading-relaxed @2xl:mt-6 @2xl:text-lg"
          style={{ color: 'var(--cms-muted)' }}
        >
          <EditableText blockId={id} path="props.subtitle" value={subtitle} multiline />
        </p>
        <div className="mt-7 @2xl:mt-9">
          <EditableLink
            blockId={id}
            href={safeHref}
            hrefPath="props.ctaHref"
            className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 @2xl:px-8 @2xl:py-3.5 @2xl:text-base"
            style={{
              backgroundColor: 'var(--cms-primary)',
              borderRadius: 'var(--cms-radius-btn)',
            }}
          >
            <EditableText blockId={id} path="props.ctaText" value={ctaText} />
            <ArrowRight className="h-4 w-4" />
          </EditableLink>
        </div>
        {imageUrl ? (
          <div
            className="mt-14 aspect-[16/9] w-full max-w-5xl overflow-hidden border"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
            <EditableImage blockId={id} path="props.imageUrl" src={imageUrl} alt={title} />
          </div>
        ) : (
          <EditableImage
            blockId={id}
            path="props.imageUrl"
            src={imageUrl}
            alt={title}
            mode="overlay-button"
            hint="新增主視覺圖片"
            buttonClassName="mt-6"
          />
        )}
      </div>
    </section>
  );
}
