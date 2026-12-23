'use client';

import type { CSSProperties } from 'react';

import type { AboutBlock as AboutBlockType } from '@/lib/schemas/blocks';
import { getTextSpacingProps } from '@/lib/utils/theme-vars';

import { EditableImage } from './EditableImage';
import { EditableText, ItemAddButton, ItemRemoveButton, useItemDrag } from './EditableText';
import { ScrollReveal } from './ScrollReveal';
import {
  getBackgroundOverlayState,
  getVerticalAlignClass,
  IMAGE_ASPECT_RATIO_CLASSES,
  SectionBackground,
} from './SectionBackground';

const NEW_ABOUT_ITEM = {
  label: 'NEW',
  title: '新里程碑標題',
  content: '點擊此處編輯詳細說明內容。',
};

type AboutBlockProps = Pick<AboutBlockType, 'id' | 'variant' | 'props'>;

export function AboutBlock({ id, variant, props }: AboutBlockProps) {
  const {
    heading,
    showHeading,
    description,
    showDescription,
    showItems,
    headerAlign,
    verticalAlign,
    imageAspectRatio,
    imageScale,
    mobileOrder,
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
  const { getDragProps, getDragClassName } = useItemDrag(id, 'props.items');

  const isHeadingVisible = showHeading !== false;
  const isDescriptionVisible = showDescription !== false;
  const isItemsVisible = showItems !== false;
  const textSpacing = getTextSpacingProps(lineHeight, letterSpacing, textStyles);
  const bg = getBackgroundOverlayState({
    bgColor,
    bgImageUrl,
    showOverlay,
    overlayColor,
    overlayOpacity,
  });
  const sectionTextColor = bg.resolvedTextColor;

  const sectionVars = {
    ...(bgColor ? { backgroundColor: bgColor, '--cms-bg': bgColor } : {}),
    ...(sectionTextColor
      ? {
          color: sectionTextColor,
          '--cms-text': sectionTextColor,
          '--cms-muted': `color-mix(in srgb, ${sectionTextColor} 78%, transparent)`,
        }
      : {}),
    ...(accentColor ? { '--cms-accent': accentColor } : {}),
    ...(cardRadius !== undefined ? { '--cms-radius-card': `${cardRadius}px` } : {}),
    ...textSpacing.cssVars,
  } as CSSProperties;
  const resolvedAspectRatio = imageAspectRatio ?? '4/3';
  const resolvedImageScale = Math.min(Math.max(imageScale ?? 100, 40), 100);
  const verticalAlignClass = getVerticalAlignClass(verticalAlign);

  const resolveHeaderAlign = (fallback: 'left' | 'center' | 'right') => {
    const a = headerAlign ?? fallback;
    return {
      textClass: a === 'center' ? 'text-center' : a === 'right' ? 'text-right' : 'text-left',
      boxClass: a === 'center' ? 'mx-auto' : a === 'right' ? 'ml-auto' : '',
    };
  };

  if (variant === 'story-timeline') {
    const align = resolveHeaderAlign('left');
    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)', ...sectionVars }}
      >
        <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
        <div className="relative z-10 mx-auto w-full max-w-5xl">
          {isHeadingVisible || isDescriptionVisible ? (
            <div className={`mb-10 max-w-2xl @2xl:mb-14 ${align.boxClass} ${align.textClass}`}>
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
                  className="mt-3 text-sm leading-relaxed @2xl:mt-4 @2xl:text-lg"
                  style={{ color: 'var(--cms-muted)' }}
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

          {isItemsVisible ? (
            <div
              className="relative flex flex-col gap-8 border-l-2 pl-6 @2xl:gap-10 @2xl:pl-10"
              style={{
                borderColor: 'color-mix(in srgb, var(--cms-primary) 28%, transparent)',
                ...(itemGap !== undefined ? { gap: `${itemGap}px` } : {}),
              }}
            >
              {items.map((item, idx) => (
                <ScrollReveal
                  key={`${item.title}-${idx}`}
                  enabled={Boolean(enableAnimation)}
                  animation={animationType}
                  delay={Math.min(idx * 80, 480)}
                  {...getDragProps(idx)}
                  className={`group/item relative pr-10 rounded-lg transition-all ${getDragClassName(idx)}`}
                >
                  <ItemRemoveButton
                    blockId={id}
                    arrayPath="props.items"
                    index={idx}
                    label="刪除此里程碑"
                    className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                  />
                  <span
                    className="absolute -left-[33px] top-1.5 h-3.5 w-3.5 rounded-full border-2 @2xl:-left-[49px]"
                    style={{
                      backgroundColor: 'var(--cms-accent)',
                      borderColor: 'var(--cms-surface)',
                    }}
                  />
                  {item.label ? (
                    <p
                      className="text-xs font-bold tracking-[0.18em] uppercase"
                      style={{ color: 'var(--cms-accent)' }}
                    >
                      <EditableText
                        blockId={id}
                        path={`props.items.${idx}.label`}
                        value={item.label}
                      />
                    </p>
                  ) : null}
                  <h3
                    className="mt-1 text-lg font-semibold @2xl:text-xl"
                    style={{ fontFamily: 'var(--cms-font-heading)' }}
                  >
                    <EditableText
                      blockId={id}
                      path={`props.items.${idx}.title`}
                      value={item.title}
                    />
                  </h3>
                  <p
                    className="mt-2 max-w-2xl text-sm leading-relaxed @2xl:text-base"
                    style={{ color: 'var(--cms-muted)' }}
                  >
                    <EditableText
                      blockId={id}
                      path={`props.items.${idx}.content`}
                      value={item.content}
                      multiline
                    />
                  </p>
                </ScrollReveal>
              ))}
              <div className="pt-2">
                <ItemAddButton
                  blockId={id}
                  arrayPath="props.items"
                  newItem={NEW_ABOUT_ITEM}
                  label="新增里程碑"
                />
              </div>
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  if (variant === 'image-text-alternating') {
    const align = resolveHeaderAlign('center');
    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)', ...sectionVars }}
      >
        <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
        <div className="relative z-10 mx-auto w-full max-w-6xl space-y-12 @2xl:space-y-16">
          {isHeadingVisible || isDescriptionVisible ? (
            <div className={`max-w-2xl ${align.boxClass} ${align.textClass}`}>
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
                  className="mt-3 text-sm leading-relaxed @2xl:mt-4 @2xl:text-lg"
                  style={{ color: 'var(--cms-muted)' }}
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

          {isItemsVisible ? (
            <div
              className="flex flex-col gap-12 @2xl:gap-16"
              style={itemGap !== undefined ? { gap: `${itemGap}px` } : undefined}
            >
              {items.map((item, idx) => {
                const reversed = idx % 2 === 1;
                const isTextFirstMobile = mobileOrder === 'text-first';
                const imageOrderClass = `${isTextFirstMobile ? 'order-2' : 'order-1'} ${reversed ? '@5xl:order-2' : '@5xl:order-1'}`;
                const textOrderClass = `${isTextFirstMobile ? 'order-1' : 'order-2'} ${reversed ? '@5xl:order-1' : '@5xl:order-2'}`;
                const isAutoAspect = resolvedAspectRatio === 'auto' && Boolean(item.imageUrl);
                const aspectClass = isAutoAspect
                  ? ''
                  : (IMAGE_ASPECT_RATIO_CLASSES[resolvedAspectRatio] ?? 'aspect-[4/3]');
                return (
                  <ScrollReveal
                    key={`${item.title}-${idx}`}
                    enabled={Boolean(enableAnimation)}
                    animation={animationType}
                    delay={Math.min(idx * 100, 480)}
                    {...getDragProps(idx)}
                    className={`group/item relative grid grid-cols-1 gap-6 rounded-xl transition-all @5xl:grid-cols-2 @5xl:gap-14 ${verticalAlignClass} ${getDragClassName(idx)}`}
                  >
                    <ItemRemoveButton
                      blockId={id}
                      arrayPath="props.items"
                      index={idx}
                      label="刪除此項目"
                      className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                    />
                    <div
                      className={`mx-auto overflow-hidden border ${aspectClass} ${imageOrderClass}`}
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
                        path={`props.items.${idx}.imageUrl`}
                        src={item.imageUrl}
                        alt={item.title}
                        imgClassName={
                          isAutoAspect
                            ? 'block h-auto w-full'
                            : 'h-full w-full object-cover object-center'
                        }
                      >
                        <div
                          className="flex h-full w-full items-center justify-center p-6 text-sm"
                          style={{
                            background:
                              'linear-gradient(135deg, var(--cms-surface), color-mix(in srgb, var(--cms-accent) 14%, var(--cms-surface)))',
                            color: 'var(--cms-muted)',
                          }}
                        >
                          {item.label ?? item.title}
                        </div>
                      </EditableImage>
                    </div>

                    <div className={`space-y-3 @2xl:space-y-4 ${textOrderClass}`}>
                      {item.label ? (
                        <span
                          className="inline-block text-xs font-bold tracking-[0.18em] uppercase"
                          style={{ color: 'var(--cms-accent)' }}
                        >
                          <EditableText
                            blockId={id}
                            path={`props.items.${idx}.label`}
                            value={item.label}
                          />
                        </span>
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
                          path={`props.items.${idx}.title`}
                          value={item.title}
                        />
                      </h3>
                      <p
                        className="text-sm leading-relaxed @2xl:text-base"
                        style={{ color: 'var(--cms-muted)' }}
                      >
                        <EditableText
                          blockId={id}
                          path={`props.items.${idx}.content`}
                          value={item.content}
                          multiline
                        />
                      </p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : null}
          {isItemsVisible ? (
            <div className="flex justify-center pt-2">
              <ItemAddButton
                blockId={id}
                arrayPath="props.items"
                newItem={NEW_ABOUT_ITEM}
                label="新增圖文項目"
              />
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  // statement-large
  const align = resolveHeaderAlign('left');
  return (
    <section
      id={id}
      {...textSpacing.dataAttrs}
      className="relative w-full overflow-hidden px-5 py-16 @2xl:px-10 @2xl:py-24 @5xl:px-16 @5xl:py-32"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)', ...sectionVars }}
    >
      <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
      <div className={`relative z-10 mx-auto w-full max-w-5xl ${align.textClass}`}>
        {isHeadingVisible ? (
          <p
            data-cms-role="heading"
            className="text-xs font-bold tracking-[0.22em] uppercase"
            style={{ color: 'var(--cms-accent)' }}
          >
            <EditableText blockId={id} path="props.heading" value={heading} />
          </p>
        ) : null}
        {isDescriptionVisible ? (
          <ScrollReveal enabled={Boolean(enableAnimation)} animation={animationType}>
            <blockquote
              className="mt-5 text-xl leading-[1.45] @2xl:mt-6 @2xl:text-4xl @5xl:text-[2.75rem]"
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
              }}
            >
              「<EditableText blockId={id} path="props.description" value={description} multiline />
              」
            </blockquote>
          </ScrollReveal>
        ) : null}

        {isItemsVisible && items.length > 0 ? (
          <div
            className="mt-10 grid grid-cols-1 gap-6 border-t pt-8 @2xl:mt-14 @2xl:grid-cols-3 @2xl:gap-8 @2xl:pt-10"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 12%, transparent)',
              ...(itemGap !== undefined ? { gap: `${itemGap}px` } : {}),
            }}
          >
            {items.map((item, idx) => (
              <ScrollReveal
                key={`${item.title}-${idx}`}
                enabled={Boolean(enableAnimation)}
                animation={animationType}
                delay={Math.min(idx * 80, 480)}
                {...getDragProps(idx)}
                className={`group/item relative space-y-2 rounded-lg pr-8 transition-all ${getDragClassName(idx)}`}
              >
                <ItemRemoveButton
                  blockId={id}
                  arrayPath="props.items"
                  index={idx}
                  label="刪除此項目"
                  className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                />
                {item.label ? (
                  <p
                    className="text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--cms-accent)' }}
                  >
                    <EditableText
                      blockId={id}
                      path={`props.items.${idx}.label`}
                      value={item.label}
                    />
                  </p>
                ) : null}
                <h3 className="text-base font-semibold">
                  <EditableText blockId={id} path={`props.items.${idx}.title`} value={item.title} />
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                  <EditableText
                    blockId={id}
                    path={`props.items.${idx}.content`}
                    value={item.content}
                    multiline
                  />
                </p>
              </ScrollReveal>
            ))}
          </div>
        ) : null}
        {isItemsVisible ? (
          <div className="mt-8">
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_ABOUT_ITEM}
              label="新增重點項目"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
