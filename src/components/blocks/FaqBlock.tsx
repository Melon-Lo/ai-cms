'use client';

import { type CSSProperties, useState } from 'react';

import { Minus, Plus } from 'lucide-react';

import type { FaqBlock as FaqBlockType } from '@/lib/schemas/blocks';
import { getContrastTextColor, getTextSpacingProps } from '@/lib/utils/theme-vars';

import { EditableText, ItemAddButton, ItemRemoveButton, useItemDrag } from './EditableText';
import { ScrollReveal } from './ScrollReveal';
import {
  getBackgroundOverlayState,
  getVerticalAlignClass,
  SectionBackground,
} from './SectionBackground';

const NEW_FAQ_ITEM = {
  question: '點擊此處編輯新問題',
  answer: '點擊此處編輯此問題的詳細解答。',
};

type FaqBlockProps = Pick<FaqBlockType, 'id' | 'variant' | 'props'>;

export function FaqBlock({ id, variant, props }: FaqBlockProps) {
  const {
    heading,
    showHeading,
    description = '若還有其他問題，歡迎隨時透過下方聯絡資訊與我們聊聊。',
    showDescription,
    headerAlign,
    verticalAlign,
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
  const isDescriptionVisible = showDescription !== false;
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
  const verticalAlignClass = getVerticalAlignClass(verticalAlign);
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

  const renderList = () => (
    <div
      className="flex flex-col gap-3"
      style={itemGap !== undefined ? { gap: `${itemGap}px` } : undefined}
    >
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <ScrollReveal
            key={`${item.question}-${idx}`}
            enabled={Boolean(enableAnimation)}
            animation={animationType}
            delay={Math.min(idx * 60, 400)}
            {...getDragProps(idx)}
            className={`group/item relative border transition-all ${getDragClassName(idx)}`}
            style={{
              backgroundColor: isOpen ? 'var(--cms-surface)' : 'var(--cms-bg)',
              borderColor: isOpen
                ? 'color-mix(in srgb, var(--cms-accent) 45%, transparent)'
                : 'color-mix(in srgb, var(--cms-text) 12%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
            <ItemRemoveButton
              blockId={id}
              arrayPath="props.items"
              index={idx}
              label="刪除此問題"
              className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
              onRemoved={() => {
                if (openIndex >= idx && openIndex > 0) setOpenIndex(openIndex - 1);
              }}
            />
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left @2xl:gap-4 @2xl:px-6 @2xl:py-4"
            >
              <span className="text-sm font-semibold @2xl:text-base">
                <EditableText
                  blockId={id}
                  path={`props.items.${idx}.question`}
                  value={item.question}
                />
              </span>
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: isOpen
                    ? 'var(--cms-accent)'
                    : 'color-mix(in srgb, var(--cms-text) 8%, transparent)',
                  color: isOpen ? '#ffffff' : 'var(--cms-text)',
                }}
              >
                {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              </span>
            </button>
            {isOpen ? (
              <p
                className="px-4 pb-4 text-sm leading-relaxed @2xl:px-6 @2xl:pb-5"
                style={{ color: 'var(--cms-muted)' }}
              >
                <EditableText
                  blockId={id}
                  path={`props.items.${idx}.answer`}
                  value={item.answer}
                  multiline
                />
              </p>
            ) : null}
          </ScrollReveal>
        );
      })}
      <div className="pt-1">
        <ItemAddButton
          blockId={id}
          arrayPath="props.items"
          newItem={NEW_FAQ_ITEM}
          label="新增問題"
          className="w-full"
          onAdded={() => setOpenIndex(items.length)}
        />
      </div>
    </div>
  );

  if (variant === 'two-column-split') {
    const align = headerAlign ?? 'left';
    const headerTextClass =
      align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)', ...sectionVars }}
      >
        <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
        <div
          className={`relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 @5xl:grid-cols-12 @5xl:gap-10 ${verticalAlignClass}`}
        >
          {isHeadingVisible || isDescriptionVisible ? (
            <div
              className={`@5xl:col-span-4 ${headerTextClass}`}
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
              {isDescriptionVisible ? (
                <p
                  className="mt-3 text-sm leading-relaxed @2xl:mt-4 @2xl:text-base"
                  style={{ color: headerMutedColor }}
                >
                  <EditableText
                    blockId={id}
                    path="props.description"
                    value={description}
                    multiline
                  />
                </p>
              ) : null}
            </div>
          ) : null}
          <div
            className={
              isHeadingVisible || isDescriptionVisible ? '@5xl:col-span-8' : '@5xl:col-span-12'
            }
          >
            {renderList()}
          </div>
        </div>
      </section>
    );
  }

  // single-column
  const singleAlign = headerAlign ?? 'center';
  const singleHeaderTextClass =
    singleAlign === 'left' ? 'text-left' : singleAlign === 'right' ? 'text-right' : 'text-center';

  return (
    <section
      id={id}
      {...textSpacing.dataAttrs}
      className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)', ...sectionVars }}
    >
      <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
      <div className="relative z-10 mx-auto w-full max-w-3xl">
        {isHeadingVisible ? (
          <h2
            className={`mb-8 text-2xl @2xl:mb-10 @2xl:text-4xl ${singleHeaderTextClass}`}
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
        {renderList()}
      </div>
    </section>
  );
}
