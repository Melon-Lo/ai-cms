'use client';

import { type CSSProperties, useState } from 'react';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { PortfolioBlock as PortfolioBlockType } from '@/lib/schemas/blocks';
import { getContrastTextColor, getTextSpacingProps } from '@/lib/utils/theme-vars';

import { EditableImage } from './EditableImage';
import {
  EditableText,
  ItemAddButton,
  ItemRemoveButton,
  useInlineEdit,
  useItemDrag,
} from './EditableText';
import { ScrollReveal } from './ScrollReveal';
import {
  getBackgroundOverlayState,
  IMAGE_ASPECT_RATIO_CLASSES,
  SectionBackground,
} from './SectionBackground';

const NEW_PORTFOLIO_ITEM = {
  title: '新作品標題',
  category: '精選案例',
  summary: '點擊圖片可上傳作品照片，點擊文字可編輯說明。',
};

type PortfolioBlockProps = Pick<PortfolioBlockType, 'id' | 'variant' | 'props'>;

export function PortfolioBlock({ id, variant, props }: PortfolioBlockProps) {
  const {
    heading,
    showHeading,
    subheading,
    showSubheading,
    showCategory,
    showSummary,
    headerAlign,
    columns,
    mobileColumns,
    imageAspectRatio,
    bgColor,
    bgImageUrl,
    showOverlay,
    overlayColor,
    overlayOpacity,
    accentColor,
    cardRadius,
    buttonRadius,
    itemGap,
    lineHeight,
    letterSpacing,
    textStyles,
    enableAnimation,
    animationType,
    items,
  } = props;
  const subheadingText = subheading ?? `精選 ${items.length} 件代表作品`;
  const [activeIndex, setActiveIndex] = useState(0);
  const { enabled: isEditing } = useInlineEdit();
  const { getDragProps, getDragClassName } = useItemDrag(id, 'props.items');

  const resolvedButtonRadius =
    buttonRadius !== undefined ? `${buttonRadius}px` : 'var(--cms-radius-btn)';
  const isHeadingVisible = showHeading !== false;
  const isSubheadingVisible = showSubheading !== false;
  const isCategoryVisible = showCategory !== false;
  const isSummaryVisible = showSummary !== false;
  const align = headerAlign ?? 'left';
  const headerTextClass =
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
  const mobileMasonryClass = mobileColumns === 2 ? 'columns-2' : 'columns-1';
  const masonryColsClass =
    columns === 2
      ? `${mobileMasonryClass} gap-5 @2xl:columns-2 @2xl:gap-6 ${itemGap !== undefined ? 'space-y-0' : 'space-y-5 @2xl:space-y-6'}`
      : `${mobileMasonryClass} gap-5 @2xl:columns-2 @2xl:gap-6 @5xl:columns-3 ${itemGap !== undefined ? 'space-y-0' : 'space-y-5 @2xl:space-y-6'}`;
  const textSpacing = getTextSpacingProps(lineHeight, letterSpacing, textStyles);
  const bg = getBackgroundOverlayState({
    bgColor,
    bgImageUrl,
    showOverlay,
    overlayColor,
    overlayOpacity,
  });
  const headerTextColor = bg.hasBgImage ? bg.resolvedTextColor : undefined;
  const headerMutedColor =
    bg.hasBgImage && bg.resolvedTextColor
      ? `color-mix(in srgb, ${bg.resolvedTextColor} 80%, transparent)`
      : 'var(--cms-muted)';
  const sectionVars = {
    ...(bgColor
      ? {
          backgroundColor: bgColor,
          color: getContrastTextColor(bgColor),
          '--cms-bg': bgColor,
          ...(!bg.hasBgImage
            ? {
                '--cms-text': getContrastTextColor(bgColor),
                '--cms-muted': `color-mix(in srgb, ${getContrastTextColor(bgColor)} 72%, transparent)`,
              }
            : {}),
        }
      : {}),
    ...(accentColor ? { '--cms-accent': accentColor } : {}),
    ...(cardRadius !== undefined ? { '--cms-radius-card': `${cardRadius}px` } : {}),
    ...textSpacing.cssVars,
  } as CSSProperties;

  if (variant === 'masonry-gallery') {
    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)', ...sectionVars }}
      >
        <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          {isHeadingVisible || isSubheadingVisible ? (
            <div
              className={`mb-10 flex flex-col gap-2 @2xl:mb-12 ${headerTextClass}`}
              style={headerTextColor ? { color: headerTextColor } : undefined}
            >
              {isHeadingVisible ? (
                <h2
                  className="text-2xl leading-tight @2xl:text-4xl"
                  style={{
                    fontFamily: 'var(--cms-font-heading)',
                    fontWeight: 'var(--cms-heading-weight)',
                    letterSpacing: 'var(--cms-heading-tracking)',
                  }}
                >
                  <EditableText blockId={id} path="props.heading" value={heading} />
                </h2>
              ) : null}
              {isSubheadingVisible ? (
                <p className="text-sm" style={{ color: headerMutedColor }}>
                  <EditableText blockId={id} path="props.subheading" value={subheadingText} />
                </p>
              ) : null}
            </div>
          ) : null}

          <div
            className={masonryColsClass}
            style={itemGap !== undefined ? { columnGap: `${itemGap}px` } : undefined}
          >
            {items.map((item, idx) => {
              const isAutoAspect = imageAspectRatio === 'auto' && Boolean(item.imageUrl);
              const aspectClass = imageAspectRatio
                ? isAutoAspect
                  ? ''
                  : (IMAGE_ASPECT_RATIO_CLASSES[imageAspectRatio] ?? 'aspect-[4/3]')
                : idx % 3 === 0
                  ? 'aspect-[4/5]'
                  : idx % 3 === 1
                    ? 'aspect-[4/3]'
                    : 'aspect-square';
              return (
                <ScrollReveal
                  as="article"
                  key={`${item.title}-${idx}`}
                  enabled={Boolean(enableAnimation)}
                  animation={animationType}
                  delay={Math.min(idx * 80, 480)}
                  {...getDragProps(idx)}
                  className={`group/item group relative break-inside-avoid transition-all hover:z-20 ${getDragClassName(idx)}`}
                  style={{
                    borderRadius: 'var(--cms-radius-card)',
                    ...(itemGap !== undefined ? { marginBottom: `${itemGap}px` } : {}),
                  }}
                >
                  <ItemRemoveButton
                    blockId={id}
                    arrayPath="props.items"
                    index={idx}
                    label="刪除此作品卡片"
                    className="absolute right-0 top-0 z-30 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                  />
                  <div
                    className="overflow-hidden border"
                    style={{
                      backgroundColor: 'var(--cms-surface)',
                      borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                      borderRadius: 'inherit',
                    }}
                  >
                    <div className={`relative w-full overflow-hidden ${aspectClass}`}>
                      <EditableImage
                        blockId={id}
                        path={`props.items.${idx}.imageUrl`}
                        src={item.imageUrl}
                        alt={item.title}
                        imgClassName={
                          isAutoAspect
                            ? 'block h-auto w-full transition-transform duration-500 group-hover:scale-105'
                            : 'h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105'
                        }
                      >
                        <div
                          className="flex h-full w-full items-center justify-center p-6 text-sm"
                          style={{
                            background:
                              'linear-gradient(135deg, var(--cms-surface), color-mix(in srgb, var(--cms-primary) 16%, var(--cms-surface)))',
                            color: 'var(--cms-muted)',
                          }}
                        >
                          {item.category ?? item.title}
                        </div>
                      </EditableImage>
                    </div>
                    <div className="p-5">
                      {isCategoryVisible && item.category ? (
                        <p
                          className="text-xs font-semibold tracking-wider uppercase"
                          style={{ color: 'var(--cms-accent)' }}
                        >
                          <EditableText
                            blockId={id}
                            path={`props.items.${idx}.category`}
                            value={item.category}
                          />
                        </p>
                      ) : null}
                      <h3
                        className="mt-1 text-lg font-semibold"
                        style={{ fontFamily: 'var(--cms-font-heading)' }}
                      >
                        <EditableText
                          blockId={id}
                          path={`props.items.${idx}.title`}
                          value={item.title}
                        />
                      </h3>
                      {isSummaryVisible && item.summary ? (
                        <p
                          className="mt-1.5 text-sm leading-relaxed"
                          style={{ color: 'var(--cms-muted)' }}
                        >
                          <EditableText
                            blockId={id}
                            path={`props.items.${idx}.summary`}
                            value={item.summary}
                            multiline
                          />
                        </p>
                      ) : null}
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
          <div className="mt-8 flex justify-center">
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_PORTFOLIO_ITEM}
              label="新增作品圖卡"
            />
          </div>
        </div>
      </section>
    );
  }

  // featured-slider
  const total = items.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const current = total > 0 ? items[safeIndex] : null;

  const handlePrev = () => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      id={id}
      {...textSpacing.dataAttrs}
      className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)', ...sectionVars }}
    >
      <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div
          className="mb-8 flex flex-wrap items-center justify-between gap-3 @2xl:mb-10"
          style={headerTextColor ? { color: headerTextColor } : undefined}
        >
          {isHeadingVisible ? (
            <h2
              className={`text-2xl leading-tight @2xl:text-4xl ${headerTextClass}`}
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
              }}
            >
              <EditableText blockId={id} path="props.heading" value={heading} />
            </h2>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_PORTFOLIO_ITEM}
              label="新增作品"
              className="rounded-full px-3 py-1.5"
              onAdded={() => setActiveIndex(total)}
            />
            {current && isEditing && (
              <ItemRemoveButton
                blockId={id}
                arrayPath="props.items"
                index={safeIndex}
                label="刪除目前作品"
                onRemoved={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              />
            )}
            {total > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="上一件作品"
                  onClick={handlePrev}
                  className="flex h-10 w-10 items-center justify-center border transition-opacity hover:opacity-75"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--cms-text) 18%, transparent)',
                    borderRadius: resolvedButtonRadius,
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="下一件作品"
                  onClick={handleNext}
                  className="flex h-10 w-10 items-center justify-center border transition-opacity hover:opacity-75"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--cms-text) 18%, transparent)',
                    borderRadius: resolvedButtonRadius,
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            ) : null}
          </div>
        </div>

        {current ? (
          <ScrollReveal
            enabled={Boolean(enableAnimation)}
            animation={animationType}
            className="grid grid-cols-1 overflow-hidden border @5xl:grid-cols-12"
            style={{
              backgroundColor: 'var(--cms-bg)',
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
            <div
              className={`relative w-full overflow-hidden @5xl:col-span-7 ${
                imageAspectRatio
                  ? imageAspectRatio === 'auto' && Boolean(current.imageUrl)
                    ? ''
                    : (IMAGE_ASPECT_RATIO_CLASSES[imageAspectRatio] ?? 'aspect-[16/10]')
                  : 'aspect-[16/10] @5xl:aspect-auto @5xl:min-h-[420px]'
              }`}
            >
              <EditableImage
                blockId={id}
                path={`props.items.${safeIndex}.imageUrl`}
                src={current.imageUrl}
                alt={current.title}
                imgClassName={
                  imageAspectRatio === 'auto' && Boolean(current.imageUrl)
                    ? 'block h-auto w-full'
                    : 'h-full w-full object-cover object-center'
                }
              >
                <div
                  className="flex h-full w-full items-center justify-center p-8 text-sm"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--cms-surface), color-mix(in srgb, var(--cms-primary) 16%, var(--cms-surface)))',
                    color: 'var(--cms-muted)',
                  }}
                >
                  {current.category ?? current.title}
                </div>
              </EditableImage>
            </div>

            <div className="flex flex-col justify-between p-5 @2xl:p-8 @5xl:col-span-5 @5xl:p-10">
              <div className="space-y-3 @2xl:space-y-4">
                {isCategoryVisible ? (
                  <p
                    className="text-xs font-bold tracking-[0.2em] uppercase"
                    style={{ color: 'var(--cms-accent)' }}
                  >
                    <EditableText
                      blockId={id}
                      path={`props.items.${safeIndex}.category`}
                      value={current.category ?? '精選案例'}
                    />{' '}
                    · {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </p>
                ) : null}
                <h3
                  className="text-xl leading-snug @2xl:text-3xl"
                  style={{
                    fontFamily: 'var(--cms-font-heading)',
                    fontWeight: 'var(--cms-heading-weight)',
                  }}
                >
                  <EditableText
                    blockId={id}
                    path={`props.items.${safeIndex}.title`}
                    value={current.title}
                  />
                </h3>
                {isSummaryVisible && current.summary ? (
                  <p
                    className="text-sm leading-relaxed @2xl:text-base"
                    style={{ color: 'var(--cms-muted)' }}
                  >
                    <EditableText
                      blockId={id}
                      path={`props.items.${safeIndex}.summary`}
                      value={current.summary}
                      multiline
                    />
                  </p>
                ) : null}
              </div>

              {total > 1 ? (
                <div className="mt-8 flex items-center gap-2">
                  {items.map((item, idx) => (
                    <button
                      key={`${item.title}-dot-${idx}`}
                      type="button"
                      aria-label={`切換至 ${item.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className="h-2 transition-all"
                      style={{
                        width: idx === safeIndex ? '28px' : '8px',
                        borderRadius: '9999px',
                        backgroundColor:
                          idx === safeIndex
                            ? 'var(--cms-accent)'
                            : 'color-mix(in srgb, var(--cms-text) 22%, transparent)',
                      }}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </ScrollReveal>
        ) : null}
      </div>
    </section>
  );
}
