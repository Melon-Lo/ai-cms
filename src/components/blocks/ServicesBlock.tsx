'use client';

import { type CSSProperties, useState } from 'react';

import { ChevronDown } from 'lucide-react';

import type { ServicesBlock as ServicesBlockType } from '@/lib/schemas/blocks';
import { getContrastTextColor, getTextSpacingProps } from '@/lib/utils/theme-vars';

import { EditableIcon } from './EditableIcon';
import { EditableText, ItemAddButton, ItemRemoveButton, useItemDrag } from './EditableText';
import { ScrollReveal } from './ScrollReveal';
import { getBackgroundOverlayState, SectionBackground } from './SectionBackground';

const NEW_SERVICE_ITEM = {
  title: '新服務項目',
  description: '點擊此處編輯這項服務的特色與說明。',
  icon: 'sparkles',
};

type ServicesBlockProps = Pick<ServicesBlockType, 'id' | 'variant' | 'props'>;

export function ServicesBlock({ id, variant, props }: ServicesBlockProps) {
  const {
    heading,
    showHeading,
    subheading,
    showSubheading,
    showIcons,
    showIndex,
    highlightFirst,
    headerAlign,
    columns,
    mobileColumns,
    bgColor,
    bgImageUrl,
    showOverlay,
    overlayColor,
    overlayOpacity,
    accentColor,
    cardRadius,
    itemGap,
    lineHeight,
    letterSpacing,
    textStyles,
    enableAnimation,
    animationType,
    items,
  } = props;
  const [openIndex, setOpenIndex] = useState<number>(0);
  const { getDragProps, getDragClassName } = useItemDrag(id, 'props.items');

  const isHeadingVisible = showHeading !== false;
  const isSubheadingVisible = showSubheading !== false && Boolean(subheading);
  const isIconsVisible = showIcons !== false;
  const isIndexVisible = showIndex !== false;
  const isFirstHighlighted = highlightFirst !== false;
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

  const align = headerAlign ?? 'left';
  const headerTextClass =
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
  const headerBoxClass = align === 'center' ? 'mx-auto' : align === 'right' ? 'ml-auto' : '';
  const mobileColsClass = mobileColumns === 2 ? 'grid-cols-2' : 'grid-cols-1';
  const gridColsClass =
    columns === 1
      ? mobileColsClass
      : columns === 2
        ? `${mobileColsClass} @3xl:grid-cols-2`
        : columns === 4
          ? `${mobileColsClass} @2xl:grid-cols-2 @5xl:grid-cols-4`
          : `${mobileColsClass} @3xl:grid-cols-2 @5xl:grid-cols-3`;

  if (variant === 'card-grid-3') {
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
              className={`mb-10 max-w-2xl @2xl:mb-12 ${headerBoxClass} ${headerTextClass}`}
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
              {isSubheadingVisible && subheading ? (
                <p
                  className="mt-3 text-sm leading-relaxed @2xl:text-base"
                  style={{ color: headerMutedColor }}
                >
                  <EditableText blockId={id} path="props.subheading" value={subheading} multiline />
                </p>
              ) : null}
            </div>
          ) : null}

          <div
            className={`grid gap-5 @2xl:gap-6 ${gridColsClass}`}
            style={itemGap !== undefined ? { gap: `${itemGap}px` } : undefined}
          >
            {items.map((item, idx) => (
              <ScrollReveal
                as="article"
                key={`${item.title}-${idx}`}
                enabled={Boolean(enableAnimation)}
                animation={animationType}
                delay={Math.min(idx * 80, 480)}
                {...getDragProps(idx)}
                className={`group/item relative flex flex-col border p-5 transition-all duration-200 hover:-translate-y-1 @2xl:p-7 ${getDragClassName(idx)}`}
                style={{
                  backgroundColor: 'var(--cms-surface)',
                  borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                  borderRadius: 'var(--cms-radius-card)',
                }}
              >
                <ItemRemoveButton
                  blockId={id}
                  arrayPath="props.items"
                  index={idx}
                  label="刪除此服務卡片"
                  className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                />
                {isIconsVisible ? (
                  <div className="mb-5">
                    <EditableIcon
                      blockId={id}
                      path={`props.items.${idx}.icon`}
                      value={item.icon}
                      className="flex h-11 w-11 items-center justify-center"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                        color: 'var(--cms-accent)',
                        borderRadius: 'var(--cms-radius-btn)',
                      }}
                    />
                  </div>
                ) : null}
                <h3
                  className="text-lg font-semibold"
                  style={{ fontFamily: 'var(--cms-font-heading)' }}
                >
                  <EditableText blockId={id} path={`props.items.${idx}.title`} value={item.title} />
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                  <EditableText
                    blockId={id}
                    path={`props.items.${idx}.description`}
                    value={item.description}
                    multiline
                  />
                </p>
              </ScrollReveal>
            ))}
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_SERVICE_ITEM}
              label="新增服務卡片"
              className="min-h-[160px] w-full"
            />
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'bento-grid') {
    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)', ...sectionVars }}
      >
        <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          {isHeadingVisible || isSubheadingVisible ? (
            <div
              className={`mb-10 flex flex-col gap-3 @3xl:mb-12 ${headerTextClass}`}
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
              {isSubheadingVisible && subheading ? (
                <p
                  className={`max-w-md text-sm leading-relaxed @2xl:text-base ${headerBoxClass}`}
                  style={{ color: headerMutedColor }}
                >
                  <EditableText blockId={id} path="props.subheading" value={subheading} multiline />
                </p>
              ) : null}
            </div>
          ) : null}

          <div
            className="grid grid-cols-1 gap-4 @3xl:grid-cols-6 @2xl:gap-5"
            style={itemGap !== undefined ? { gap: `${itemGap}px` } : undefined}
          >
            {items.map((item, idx) => {
              const isFeatured = idx === 0 && isFirstHighlighted;
              return (
                <ScrollReveal
                  as="article"
                  key={`${item.title}-${idx}`}
                  enabled={Boolean(enableAnimation)}
                  animation={animationType}
                  delay={Math.min(idx * 80, 480)}
                  {...getDragProps(idx)}
                  className={`group/item relative flex flex-col justify-between border p-5 transition-all @2xl:p-7 ${
                    idx === 0
                      ? '@3xl:col-span-4 @3xl:min-h-[260px]'
                      : idx === 1
                        ? '@3xl:col-span-2 @3xl:min-h-[260px]'
                        : '@3xl:col-span-3'
                  } ${getDragClassName(idx)}`}
                  style={{
                    backgroundColor: isFeatured ? 'var(--cms-primary)' : 'var(--cms-bg)',
                    color: isFeatured ? '#ffffff' : 'var(--cms-text)',
                    borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                    borderRadius: 'var(--cms-radius-card)',
                  }}
                >
                  <ItemRemoveButton
                    blockId={id}
                    arrayPath="props.items"
                    index={idx}
                    label="刪除此項目"
                    className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                  />
                  {isIconsVisible || isIndexVisible ? (
                    <div className="flex items-center justify-between gap-4">
                      {isIconsVisible ? (
                        <EditableIcon
                          blockId={id}
                          path={`props.items.${idx}.icon`}
                          value={item.icon}
                          className="flex h-10 w-10 items-center justify-center"
                          style={{
                            backgroundColor: isFeatured
                              ? 'rgba(255,255,255,0.16)'
                              : 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                            color: isFeatured ? '#ffffff' : 'var(--cms-accent)',
                            borderRadius: 'var(--cms-radius-btn)',
                          }}
                        />
                      ) : (
                        <span />
                      )}
                      {isIndexVisible ? (
                        <span
                          data-cms-role="badge"
                          className="text-xs font-medium tracking-widest opacity-60"
                          style={{
                            marginRight:
                              textStyles?.badge?.letterSpacing !== undefined
                                ? `${-textStyles.badge.letterSpacing}em`
                                : '-0.1em',
                          }}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className={isIconsVisible || isIndexVisible ? 'mt-8' : ''}>
                    <h3
                      className="text-lg font-semibold @2xl:text-2xl"
                      style={{ fontFamily: 'var(--cms-font-heading)' }}
                    >
                      <EditableText
                        blockId={id}
                        path={`props.items.${idx}.title`}
                        value={item.title}
                      />
                    </h3>
                    <p
                      className="mt-2 text-sm leading-relaxed @2xl:mt-2.5 @2xl:text-base"
                      style={{
                        color: isFeatured ? 'rgba(255,255,255,0.82)' : 'var(--cms-muted)',
                      }}
                    >
                      <EditableText
                        blockId={id}
                        path={`props.items.${idx}.description`}
                        value={item.description}
                        multiline
                      />
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
          <div className="mt-6 flex justify-center">
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_SERVICE_ITEM}
              label="新增服務項目"
            />
          </div>
        </div>
      </section>
    );
  }

  // accordion-list
  return (
    <section
      id={id}
      {...textSpacing.dataAttrs}
      className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{
        backgroundColor: 'var(--cms-bg)',
        color: headerTextColor ?? 'var(--cms-text)',
        ...sectionVars,
        ...(headerTextColor
          ? ({
              '--cms-text': headerTextColor,
              '--cms-muted': headerMutedColor,
            } as CSSProperties)
          : {}),
      }}
    >
      <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 @5xl:grid-cols-12 @5xl:gap-10">
        {isHeadingVisible || isSubheadingVisible ? (
          <div className={`@5xl:col-span-5 ${headerTextClass}`}>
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
            {isSubheadingVisible && subheading ? (
              <p
                className="mt-3 text-sm leading-relaxed @2xl:mt-4 @2xl:text-base"
                style={{ color: 'var(--cms-muted)' }}
              >
                <EditableText blockId={id} path="props.subheading" value={subheading} multiline />
              </p>
            ) : null}
          </div>
        ) : null}

        <div
          className={`divide-y border-y ${
            isHeadingVisible || isSubheadingVisible ? '@5xl:col-span-7' : '@5xl:col-span-12'
          }`}
          style={{
            borderColor: 'color-mix(in srgb, var(--cms-text) 14%, transparent)',
          }}
        >
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <ScrollReveal
                key={`${item.title}-${idx}`}
                enabled={Boolean(enableAnimation)}
                animation={animationType}
                delay={Math.min(idx * 60, 400)}
                {...getDragProps(idx)}
                className={`group/item relative rounded-lg transition-all ${getDragClassName(idx)}`}
                style={{
                  borderColor: 'color-mix(in srgb, var(--cms-text) 12%, transparent)',
                }}
              >
                <ItemRemoveButton
                  blockId={id}
                  arrayPath="props.items"
                  index={idx}
                  label="刪除此服務項目"
                  className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                />
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left @2xl:py-5"
                >
                  <div className="flex items-center gap-3 @2xl:gap-4">
                    <span
                      className="text-xs font-bold tracking-widest"
                      style={{ color: 'var(--cms-accent)' }}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className="text-base font-semibold @2xl:text-xl"
                      style={{ fontFamily: 'var(--cms-font-heading)' }}
                    >
                      <EditableText
                        blockId={id}
                        path={`props.items.${idx}.title`}
                        value={item.title}
                      />
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    style={{ color: 'var(--cms-muted)' }}
                  />
                </button>
                {isOpen ? (
                  <p
                    className="pb-5 pl-7 text-sm leading-relaxed @2xl:pb-6 @2xl:pl-9 @2xl:text-base"
                    style={{ color: 'var(--cms-muted)' }}
                  >
                    <EditableText
                      blockId={id}
                      path={`props.items.${idx}.description`}
                      value={item.description}
                      multiline
                    />
                  </p>
                ) : null}
              </ScrollReveal>
            );
          })}
          <div className="py-4">
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_SERVICE_ITEM}
              label="新增服務項目"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
