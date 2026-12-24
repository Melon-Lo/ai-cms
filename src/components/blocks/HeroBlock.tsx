import { ArrowRight } from 'lucide-react';

import type { HeroBlock as HeroBlockType } from '@/lib/schemas/blocks';
import { getContrastTextColor, getSafeHref, getTextSpacingProps } from '@/lib/utils/theme-vars';

import { EditableImage } from './EditableImage';
import { EditableLink, EditableText } from './EditableText';
import { ScrollReveal } from './ScrollReveal';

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
    showCtaArrow,
    showImage,
    imagePosition,
    imageAspectRatio,
    imageScale,
    verticalAlign,
    mobileOrder,
    ctaBgColor,
    buttonRadius,
    badgeRadius,
    bgColor,
    bgImageUrl,
    cardRadius,
    contentPosition,
    textAlign,
    showOverlay,
    overlayColor,
    overlayOpacity,
    lineHeight,
    letterSpacing,
    textStyles,
    enableAnimation,
    animationType,
    imageUrl,
  } = props;
  const safeHref = getSafeHref(ctaHref);
  const resolvedCtaRadius =
    buttonRadius !== undefined ? `${buttonRadius}px` : 'var(--cms-radius-btn)';
  const resolvedBadgeRadius =
    badgeRadius !== undefined ? `${badgeRadius}px` : 'var(--cms-radius-badge)';
  const isBadgeVisible = showBadge !== false && Boolean(badge && badge.trim());
  const isTitleVisible = showTitle !== false;
  const isSubtitleVisible = showSubtitle !== false;
  const isCtaVisible = showCta !== false;
  const isCtaArrowVisible = showCtaArrow !== false;
  const isImageVisible = showImage !== false;
  const textSpacing = getTextSpacingProps(lineHeight, letterSpacing, textStyles);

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
        {...textSpacing.dataAttrs}
        className="relative flex min-h-[520px] w-full items-center overflow-hidden px-5 py-16 @2xl:px-10 @2xl:py-24 @5xl:min-h-[78vh] @5xl:px-16"
        style={{ backgroundColor: resolvedBgColor, ...textSpacing.cssVars }}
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
          <ScrollReveal
            enabled={Boolean(enableAnimation)}
            animation={animationType}
            className={`max-w-2xl space-y-6 ${positionClass} ${textAlignClass}`}
            style={{ color: resolvedTextColor }}
          >
            {isBadgeVisible && badge ? (
              <span
                data-cms-role="badge"
                className={`inline-flex items-center border px-4 py-1.5 text-xs font-medium tracking-widest uppercase backdrop-blur-sm ${
                  isLightSolidBg ? 'border-black/15 bg-black/5' : 'border-white/30 bg-white/15'
                }`}
                style={{ borderRadius: resolvedBadgeRadius }}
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
                    borderRadius: resolvedCtaRadius,
                  }}
                >
                  <span data-cms-role="cta">
                    <EditableText blockId={id} path="props.ctaText" value={ctaText} />
                  </span>
                  {isCtaArrowVisible ? <ArrowRight className="h-4 w-4" /> : null}
                </EditableLink>
              </div>
            ) : null}
          </ScrollReveal>
        </div>
      </section>
    );
  }

  if (variant === 'split-right') {
    const resolvedTextAlign = textAlign ?? 'left';
    const textAlignClass =
      resolvedTextAlign === 'center'
        ? 'text-center'
        : resolvedTextAlign === 'right'
          ? 'text-right'
          : 'text-left';
    const ctaJustifyClass =
      resolvedTextAlign === 'center'
        ? 'justify-center'
        : resolvedTextAlign === 'right'
          ? 'justify-end'
          : 'justify-start';
    const subtitleAlignClass =
      resolvedTextAlign === 'center' ? 'mx-auto' : resolvedTextAlign === 'right' ? 'ml-auto' : '';
    const isImageLeft = imagePosition === 'left';
    const isMediaFirstMobile = mobileOrder === 'media-first';
    const textOrderClass = isImageVisible
      ? `${isMediaFirstMobile ? 'order-2' : 'order-1'} ${isImageLeft ? '@5xl:order-2' : '@5xl:order-1'}`
      : '';
    const imageOrderClass = `${isMediaFirstMobile ? 'order-1' : 'order-2'} ${isImageLeft ? '@5xl:order-1' : '@5xl:order-2'}`;
    const resolvedBgColor = bgColor ?? 'var(--cms-bg)';
    const isOverlayVisible = Boolean(bgImageUrl) && showOverlay !== false;
    const resolvedOverlayColor = overlayColor ?? bgColor ?? 'var(--cms-primary)';
    const resolvedOverlayOpacity = Math.min(Math.max(overlayOpacity ?? 60, 0), 100);
    const resolvedTextColor = bgImageUrl
      ? isOverlayVisible
        ? overlayColor
          ? getContrastTextColor(overlayColor)
          : bgColor
            ? getContrastTextColor(bgColor)
            : '#FFFFFF'
        : '#FFFFFF'
      : bgColor
        ? getContrastTextColor(bgColor)
        : 'var(--cms-text)';
    const resolvedCtaBg = ctaBgColor ?? 'var(--cms-primary)';
    const resolvedCtaColor = ctaBgColor ? getContrastTextColor(ctaBgColor) : '#ffffff';
    const aspectRatioClasses: Record<string, string> = {
      '16/9': 'aspect-[16/9]',
      '4/3': 'aspect-[4/3]',
      '3/2': 'aspect-[3/2]',
      '1/1': 'aspect-square',
      '9/16': 'aspect-[9/16]',
      '3/4': 'aspect-[3/4]',
      '2/3': 'aspect-[2/3]',
      auto: '',
    };
    const resolvedAspectRatio = imageAspectRatio ?? '4/3';
    const isAutoAspect = resolvedAspectRatio === 'auto' && Boolean(imageUrl);
    const aspectClass = isAutoAspect
      ? ''
      : (aspectRatioClasses[resolvedAspectRatio] ?? 'aspect-[4/3]');
    const resolvedImageScale = Math.min(Math.max(imageScale ?? 100, 40), 100);
    const hasCustomBgSurface = Boolean(bgColor || bgImageUrl);
    const verticalAlignClass =
      verticalAlign === 'top'
        ? 'items-start'
        : verticalAlign === 'bottom'
          ? 'items-end'
          : 'items-center';

    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-28"
        style={
          {
            backgroundColor: resolvedBgColor,
            color: resolvedTextColor,
            ...(cardRadius !== undefined ? { '--cms-radius-card': `${cardRadius}px` } : {}),
            ...textSpacing.cssVars,
          } as React.CSSProperties
        }
      >
        {bgImageUrl ? (
          <img
            src={bgImageUrl}
            alt=""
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
        <div
          className={`relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 ${verticalAlignClass} ${
            isImageVisible ? '@5xl:grid-cols-2 @5xl:gap-16' : 'max-w-3xl'
          }`}
        >
          <ScrollReveal
            enabled={Boolean(enableAnimation)}
            animation={animationType}
            className={`space-y-5 @2xl:space-y-6 ${textAlignClass} ${textOrderClass}`}
          >
            {isBadgeVisible && badge ? (
              <span
                data-cms-role="badge"
                className="inline-flex items-center px-3.5 py-1 text-xs font-semibold tracking-wider uppercase"
                style={{
                  backgroundColor:
                    bgImageUrl && resolvedTextColor === '#FFFFFF'
                      ? 'rgba(255, 255, 255, 0.16)'
                      : 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                  color:
                    bgImageUrl && resolvedTextColor === '#FFFFFF' ? '#FFFFFF' : 'var(--cms-accent)',
                  borderRadius: resolvedBadgeRadius,
                }}
              >
                <EditableText blockId={id} path="props.badge" value={badge} />
              </span>
            ) : null}
            {isTitleVisible ? (
              <h1
                className="text-3xl leading-[1.18] @2xl:text-5xl"
                style={{
                  fontFamily: 'var(--cms-font-heading)',
                  fontWeight: 'var(--cms-heading-weight)',
                  letterSpacing: 'var(--cms-heading-tracking)',
                  color: resolvedTextColor,
                }}
              >
                <EditableText blockId={id} path="props.title" value={title} />
              </h1>
            ) : null}
            {isSubtitleVisible ? (
              <p
                className={`max-w-xl text-sm leading-relaxed @2xl:text-lg ${subtitleAlignClass}`}
                style={{
                  color: hasCustomBgSurface ? 'inherit' : 'var(--cms-muted)',
                  opacity: hasCustomBgSurface ? 0.85 : 1,
                }}
              >
                <EditableText blockId={id} path="props.subtitle" value={subtitle} multiline />
              </p>
            ) : null}
            {isCtaVisible ? (
              <div className={`flex flex-wrap items-center gap-4 pt-2 ${ctaJustifyClass}`}>
                <EditableLink
                  blockId={id}
                  href={safeHref}
                  hrefPath="props.ctaHref"
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: resolvedCtaBg,
                    color: resolvedCtaColor,
                    borderRadius: resolvedCtaRadius,
                  }}
                >
                  <span data-cms-role="cta">
                    <EditableText blockId={id} path="props.ctaText" value={ctaText} />
                  </span>
                  {isCtaArrowVisible ? <ArrowRight className="h-4 w-4" /> : null}
                </EditableLink>
              </div>
            ) : null}
          </ScrollReveal>

          {isImageVisible ? (
            <ScrollReveal
              enabled={Boolean(enableAnimation)}
              animation={animationType}
              delay={120}
              className={`relative mx-auto overflow-hidden border ${aspectClass} ${imageOrderClass}`}
              style={{
                width: `${resolvedImageScale}%`,
                maxWidth: '100%',
                backgroundColor: 'var(--cms-surface)',
                borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                borderRadius: 'var(--cms-radius-card)',
              }}
            >
              <EditableImage
                blockId={id}
                path="props.imageUrl"
                src={imageUrl}
                alt={title}
                imgClassName={
                  isAutoAspect ? 'block h-auto w-full' : 'h-full w-full object-cover object-center'
                }
              >
                <div
                  className="flex h-full w-full items-center justify-center p-8 text-sm"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--cms-surface), color-mix(in srgb, var(--cms-primary) 12%, var(--cms-surface)))',
                    color: 'var(--cms-muted)',
                  }}
                >
                  品牌形象主視覺（點擊或於設定上傳圖片）
                </div>
              </EditableImage>
            </ScrollReveal>
          ) : null}
        </div>
      </section>
    );
  }

  // centered-minimal
  const resolvedTextAlign = textAlign ?? 'center';
  const alignItemsClass =
    resolvedTextAlign === 'left'
      ? 'items-start text-left'
      : resolvedTextAlign === 'right'
        ? 'items-end text-right'
        : 'items-center text-center';
  const resolvedBgColor = bgColor ?? 'var(--cms-bg)';
  const resolvedTextColor = bgColor ? getContrastTextColor(bgColor) : 'var(--cms-text)';
  const resolvedCtaBg = ctaBgColor ?? 'var(--cms-primary)';
  const resolvedCtaColor = ctaBgColor ? getContrastTextColor(ctaBgColor) : '#ffffff';

  return (
    <section
      id={id}
      {...textSpacing.dataAttrs}
      className="w-full px-5 py-16 @2xl:px-10 @2xl:py-24 @5xl:px-16 @5xl:py-32"
      style={
        {
          backgroundColor: resolvedBgColor,
          color: resolvedTextColor,
          ...(cardRadius !== undefined ? { '--cms-radius-card': `${cardRadius}px` } : {}),
          ...textSpacing.cssVars,
        } as React.CSSProperties
      }
    >
      <ScrollReveal
        enabled={Boolean(enableAnimation)}
        animation={animationType}
        className={`mx-auto flex w-full max-w-4xl flex-col ${alignItemsClass}`}
      >
        {isBadgeVisible && badge ? (
          <span
            data-cms-role="badge"
            className="mb-5 inline-flex items-center border px-4 py-1.5 text-xs font-medium tracking-[0.2em] uppercase @2xl:mb-6"
            style={{
              borderColor: 'color-mix(in srgb, currentColor 22%, transparent)',
              color: bgColor ? 'inherit' : 'var(--cms-muted)',
              opacity: bgColor ? 0.8 : 1,
              borderRadius: resolvedBadgeRadius,
            }}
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
              color: resolvedTextColor,
            }}
          >
            <EditableText blockId={id} path="props.title" value={title} />
          </h1>
        ) : null}
        {isSubtitleVisible ? (
          <p
            className="mt-5 max-w-2xl text-sm leading-relaxed @2xl:mt-6 @2xl:text-lg"
            style={{ color: bgColor ? 'inherit' : 'var(--cms-muted)', opacity: bgColor ? 0.8 : 1 }}
          >
            <EditableText blockId={id} path="props.subtitle" value={subtitle} multiline />
          </p>
        ) : null}
        {isCtaVisible ? (
          <div className="mt-7 @2xl:mt-9">
            <EditableLink
              blockId={id}
              href={safeHref}
              hrefPath="props.ctaHref"
              className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 @2xl:px-8 @2xl:py-3.5 @2xl:text-base"
              style={{
                backgroundColor: resolvedCtaBg,
                color: resolvedCtaColor,
                borderRadius: resolvedCtaRadius,
              }}
            >
              <span data-cms-role="cta">
                <EditableText blockId={id} path="props.ctaText" value={ctaText} />
              </span>
              {isCtaArrowVisible ? <ArrowRight className="h-4 w-4" /> : null}
            </EditableLink>
          </div>
        ) : null}
        {isImageVisible && imageUrl ? (
          <div
            className="mt-14 aspect-[16/9] w-full max-w-5xl overflow-hidden border"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
            <EditableImage blockId={id} path="props.imageUrl" src={imageUrl} alt={title} />
          </div>
        ) : null}
      </ScrollReveal>
    </section>
  );
}
