'use client';

import type { CSSProperties } from 'react';

import type { TestimonialsBlock as TestimonialsBlockType } from '@/lib/schemas/blocks';
import { getContrastTextColor, getTextSpacingProps } from '@/lib/utils/theme-vars';

import { EditableIcon } from './EditableIcon';
import { EditableImage } from './EditableImage';
import {
  EditableText,
  ItemAddButton,
  ItemRemoveButton,
  useInlineEdit,
  useItemDrag,
} from './EditableText';
import { ScrollReveal } from './ScrollReveal';
import { getBackgroundOverlayState, SectionBackground } from './SectionBackground';

const NEW_TESTIMONIAL_ITEM = {
  quote: '點擊此處編輯客戶推薦內容。',
  author: '新客戶名稱',
  role: '職稱／公司名稱',
};

type TestimonialsBlockProps = Pick<TestimonialsBlockType, 'id' | 'variant' | 'props'>;

export function TestimonialsBlock({ id, variant, props }: TestimonialsBlockProps) {
  const {
    heading,
    showHeading,
    showIcons,
    showRole,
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
  const { enabled: isEditing } = useInlineEdit();
  const { getDragProps, getDragClassName } = useItemDrag(id, 'props.items');

  const isHeadingVisible = showHeading !== false;
  const isIconsVisible = showIcons !== false;
  const isRoleVisible = showRole !== false;
  const align = headerAlign ?? 'center';
  const headerTextClass =
    align === 'left' ? 'text-left' : align === 'right' ? 'text-right' : 'text-center';
  const mobileColsClass = mobileColumns === 2 ? 'grid-cols-2' : 'grid-cols-1';
  const gridColsClass =
    columns === 2 ? `${mobileColsClass} @3xl:grid-cols-2` : `${mobileColsClass} @3xl:grid-cols-3`;
  const textSpacing = getTextSpacingProps(lineHeight, letterSpacing, textStyles);
  const bg = getBackgroundOverlayState({
    bgColor,
    bgImageUrl,
    showOverlay,
    overlayColor,
    overlayOpacity,
  });
  const headerTextColor = bg.hasBgImage ? bg.resolvedTextColor : undefined;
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

  if (variant === 'quote-cards') {
    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)', ...sectionVars }}
      >
        <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          {isHeadingVisible ? (
            <h2
              className={`mb-10 text-2xl @2xl:mb-12 @2xl:text-4xl ${headerTextClass}`}
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
                ...(headerTextColor ? { color: headerTextColor } : {}),
              }}
            >
              <EditableText blockId={id} path="props.heading" value={heading} />
            </h2>
          ) : null}

          <div
            className={`grid gap-5 @2xl:gap-6 ${gridColsClass}`}
            style={itemGap !== undefined ? { gap: `${itemGap}px` } : undefined}
          >
            {items.map((item, idx) => (
              <ScrollReveal
                as="figure"
                key={`${item.author}-${idx}`}
                enabled={Boolean(enableAnimation)}
                animation={animationType}
                delay={Math.min(idx * 80, 480)}
                {...getDragProps(idx)}
                className={`group/item relative flex flex-col justify-between border p-5 transition-all @2xl:p-7 ${getDragClassName(idx)}`}
                style={{
                  backgroundColor: 'var(--cms-bg)',
                  borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                  borderRadius: 'var(--cms-radius-card)',
                }}
              >
                <ItemRemoveButton
                  blockId={id}
                  arrayPath="props.items"
                  index={idx}
                  label="刪除此推薦卡片"
                  className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                />
                <div>
                  {isIconsVisible ? (
                    <div className="mb-4">
                      <EditableIcon
                        blockId={id}
                        path={`props.items.${idx}.icon`}
                        value={item.icon}
                        defaultIcon="quote"
                        iconClassName="h-7 w-7 opacity-80"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md"
                        style={{ color: 'var(--cms-accent)' }}
                      />
                    </div>
                  ) : null}
                  <blockquote className="text-sm leading-relaxed @2xl:text-base">
                    <EditableText
                      blockId={id}
                      path={`props.items.${idx}.quote`}
                      value={item.quote ?? '與團隊合作是非常愉快的體驗，成品超出期待。'}
                      multiline
                    />
                  </blockquote>
                </div>
                <figcaption
                  className="mt-6 border-t pt-4"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                  }}
                >
                  <p className="text-sm font-semibold">
                    <EditableText
                      blockId={id}
                      path={`props.items.${idx}.author`}
                      value={item.author}
                    />
                  </p>
                  {isRoleVisible && item.role ? (
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--cms-muted)' }}>
                      <EditableText
                        blockId={id}
                        path={`props.items.${idx}.role`}
                        value={item.role}
                      />
                    </p>
                  ) : null}
                </figcaption>
              </ScrollReveal>
            ))}
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_TESTIMONIAL_ITEM}
              label="新增見證卡片"
              className="min-h-[160px] w-full"
            />
          </div>
        </div>
      </section>
    );
  }

  // logo-marquee
  const marqueeItems = items.length > 0 ? [...items, ...items] : [];

  return (
    <section
      id={id}
      {...textSpacing.dataAttrs}
      className="relative w-full overflow-hidden py-12 @2xl:py-20"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)', ...sectionVars }}
    >
      <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
      {isHeadingVisible ? (
        <div
          className={`relative z-10 mx-auto mb-8 max-w-6xl px-5 @2xl:mb-10 @2xl:px-10 ${headerTextClass}`}
        >
          <p
            data-cms-role="heading"
            className="text-xs font-bold tracking-[0.22em] uppercase"
            style={{ color: headerTextColor ?? 'var(--cms-muted)' }}
          >
            <EditableText blockId={id} path="props.heading" value={heading} />
          </p>
        </div>
      ) : null}

      <div className="relative z-10 flex w-full overflow-hidden">
        <div
          className="cms-marquee flex shrink-0 items-center gap-6 px-3"
          style={itemGap !== undefined ? { gap: `${itemGap}px` } : undefined}
        >
          {marqueeItems.map((item, idx) => {
            const sourceIdx = items.length > 0 ? idx % items.length : 0;
            return (
              <div
                key={`${item.author}-${idx}`}
                className="flex shrink-0 items-center gap-3 border px-6 py-4"
                style={{
                  backgroundColor: 'var(--cms-surface)',
                  borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                  borderRadius: 'var(--cms-radius-card)',
                }}
              >
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full">
                  <EditableImage
                    blockId={id}
                    path={`props.items.${sourceIdx}.logoUrl`}
                    src={item.logoUrl}
                    alt={item.author}
                    imgClassName="h-8 w-8 rounded-full object-cover"
                    hint="上傳 Logo"
                  >
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: 'var(--cms-primary)' }}
                    >
                      {item.author.slice(0, 1)}
                    </span>
                  </EditableImage>
                </div>
                <div>
                  <p
                    className="whitespace-nowrap text-sm font-semibold"
                    style={{ fontFamily: 'var(--cms-font-heading)' }}
                  >
                    <EditableText
                      blockId={id}
                      path={`props.items.${sourceIdx}.author`}
                      value={item.author}
                    />
                  </p>
                  {isRoleVisible && item.role ? (
                    <p className="whitespace-nowrap text-xs" style={{ color: 'var(--cms-muted)' }}>
                      <EditableText
                        blockId={id}
                        path={`props.items.${sourceIdx}.role`}
                        value={item.role}
                      />
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isEditing && (
        <div className="relative z-10 mx-auto mt-6 flex max-w-6xl flex-wrap items-center justify-center gap-2 px-5 @2xl:px-10">
          {items.map((item, idx) => (
            <span
              key={`edit-chip-${item.author}-${idx}`}
              {...getDragProps(idx)}
              className={`inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-700 shadow-xs transition-all ${getDragClassName(idx)}`}
            >
              <span>{item.author}</span>
              <ItemRemoveButton
                blockId={id}
                arrayPath="props.items"
                index={idx}
                label={`刪除 ${item.author}`}
                className="h-4 w-4 border-none"
              />
            </span>
          ))}
          <ItemAddButton
            blockId={id}
            arrayPath="props.items"
            newItem={NEW_TESTIMONIAL_ITEM}
            label="新增品牌"
            className="rounded-full px-3 py-1"
          />
        </div>
      )}
    </section>
  );
}
