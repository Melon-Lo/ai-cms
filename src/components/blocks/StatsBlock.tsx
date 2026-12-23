'use client';

import type { CSSProperties } from 'react';

import type { StatsBlock as StatsBlockType } from '@/lib/schemas/blocks';
import { getContrastTextColor, getTextSpacingProps } from '@/lib/utils/theme-vars';

import { EditableText, ItemAddButton, ItemRemoveButton, useItemDrag } from './EditableText';
import { ScrollReveal } from './ScrollReveal';
import { getBackgroundOverlayState, SectionBackground } from './SectionBackground';

const NEW_STAT_ITEM = {
  value: '100+',
  label: '新數據指標',
  description: '點擊此處編輯說明。',
};

type StatsBlockProps = Pick<StatsBlockType, 'id' | 'variant' | 'props'>;

export function StatsBlock({ id, variant, props }: StatsBlockProps) {
  const {
    heading,
    showHeading,
    showDescription,
    headerAlign,
    justifyContent,
    columns,
    bgColor,
    bgImageUrl,
    showOverlay,
    overlayColor,
    overlayOpacity,
    accentColor,
    cardRadius,
    itemGap,
    itemGapX,
    itemGapY,
    lineHeight,
    letterSpacing,
    textStyles,
    enableAnimation,
    animationType,
    items,
  } = props;
  const { getDragProps, getDragClassName } = useItemDrag(id, 'props.items');

  const isHeadingVisible = showHeading !== false && Boolean(heading);
  const isDescriptionVisible = showDescription !== false;
  const align = headerAlign ?? 'center';
  const headerTextClass =
    align === 'left' ? 'text-left' : align === 'right' ? 'text-right' : 'text-center';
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

  if (variant === 'horizontal-bar') {
    const resolvedBarText = bg.hasBgImage
      ? (bg.resolvedTextColor ?? '#ffffff')
      : bgColor
        ? getContrastTextColor(bgColor)
        : '#ffffff';
    const resolvedJustify = justifyContent ?? 'center';
    const justifyClassMap = {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
      around: 'justify-around',
      evenly: 'justify-evenly',
    } as const;
    const resolvedGapX = itemGapX ?? itemGap ?? 48;
    const resolvedGapY = itemGapY ?? Math.min(itemGap ?? 32, 48);
    const cols = columns ?? 4;
    const itemRows: Array<Array<{ item: (typeof items)[number]; idx: number }>> = [];
    for (let i = 0; i < items.length; i += cols) {
      itemRows.push(items.slice(i, i + cols).map((item, offset) => ({ item, idx: i + offset })));
    }
    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-12 @2xl:px-10 @2xl:py-16 @5xl:px-16 @5xl:py-20"
        style={{ backgroundColor: 'var(--cms-primary)', color: resolvedBarText, ...sectionVars }}
      >
        <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          {isHeadingVisible && heading ? (
            <p
              data-cms-role="heading"
              className={`mb-8 text-xs font-semibold tracking-[0.22em] opacity-75 uppercase @2xl:mb-10 ${headerTextClass}`}
            >
              <EditableText blockId={id} path="props.heading" value={heading} />
            </p>
          ) : null}
          <div className="flex flex-col" style={{ rowGap: `${resolvedGapY}px` }}>
            {itemRows.map((row, rowIdx) => {
              const isSimpleAlign =
                resolvedJustify === 'start' ||
                resolvedJustify === 'center' ||
                resolvedJustify === 'end';
              if (isSimpleAlign) {
                const isCenter = resolvedJustify === 'center';
                const totalTracks = isCenter ? cols * 2 : cols;
                const k = row.length;
                const startTrack = isCenter
                  ? cols - k + 1
                  : resolvedJustify === 'end'
                    ? cols - k + 1
                    : 1;
                return (
                  <div
                    key={`row-${rowIdx}`}
                    className="grid text-center"
                    style={{
                      gridTemplateColumns: `repeat(${totalTracks}, minmax(0, 1fr))`,
                      columnGap: `${resolvedGapX}px`,
                      rowGap: `${resolvedGapY}px`,
                    }}
                  >
                    {row.map(({ item, idx }, localIdx) => {
                      const colStart = isCenter ? startTrack + localIdx * 2 : startTrack + localIdx;
                      return (
                        <ScrollReveal
                          key={`${item.label}-${idx}`}
                          enabled={Boolean(enableAnimation)}
                          animation={animationType}
                          delay={Math.min(idx * 80, 480)}
                          {...getDragProps(idx)}
                          style={{
                            gridColumn: isCenter ? `${colStart} / span 2` : `${colStart} / span 1`,
                          }}
                          className={`group/item relative space-y-1.5 rounded-lg px-2 py-1 ${getDragClassName(idx)}`}
                        >
                          <ItemRemoveButton
                            blockId={id}
                            arrayPath="props.items"
                            index={idx}
                            label="刪除此數據"
                            className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                          />
                          <p
                            data-cms-role="subheading"
                            className="text-2xl @2xl:text-4xl @5xl:text-5xl"
                            style={{
                              fontFamily: 'var(--cms-font-heading)',
                              fontWeight: 'var(--cms-heading-weight)',
                              color: 'var(--cms-accent)',
                            }}
                          >
                            <EditableText
                              blockId={id}
                              path={`props.items.${idx}.value`}
                              value={item.value}
                            />
                          </p>
                          <p className="text-xs font-medium opacity-90 @2xl:text-base">
                            <EditableText
                              blockId={id}
                              path={`props.items.${idx}.label`}
                              value={item.label}
                            />
                          </p>
                        </ScrollReveal>
                      );
                    })}
                  </div>
                );
              }

              return (
                <div
                  key={`row-${rowIdx}`}
                  className={`flex flex-wrap text-center ${justifyClassMap[resolvedJustify]}`}
                  style={{
                    columnGap: '16px',
                    rowGap: `${resolvedGapY}px`,
                  }}
                >
                  {row.map(({ item, idx }) => (
                    <ScrollReveal
                      key={`${item.label}-${idx}`}
                      enabled={Boolean(enableAnimation)}
                      animation={animationType}
                      delay={Math.min(idx * 80, 480)}
                      {...getDragProps(idx)}
                      className={`group/item relative shrink-0 grow-0 min-w-[112px] max-w-full space-y-1.5 rounded-lg px-2 py-1 ${getDragClassName(idx)}`}
                    >
                      <ItemRemoveButton
                        blockId={id}
                        arrayPath="props.items"
                        index={idx}
                        label="刪除此數據"
                        className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                      />
                      <p
                        data-cms-role="subheading"
                        className="text-2xl @2xl:text-4xl @5xl:text-5xl"
                        style={{
                          fontFamily: 'var(--cms-font-heading)',
                          fontWeight: 'var(--cms-heading-weight)',
                          color: 'var(--cms-accent)',
                        }}
                      >
                        <EditableText
                          blockId={id}
                          path={`props.items.${idx}.value`}
                          value={item.value}
                        />
                      </p>
                      <p className="text-xs font-medium opacity-90 @2xl:text-base">
                        <EditableText
                          blockId={id}
                          path={`props.items.${idx}.label`}
                          value={item.label}
                        />
                      </p>
                    </ScrollReveal>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex justify-center">
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_STAT_ITEM}
              label="新增數據項目"
              className="border-white/50 bg-white/10 text-white hover:border-white hover:bg-white/20 hover:text-white"
            />
          </div>
        </div>
      </section>
    );
  }

  // with-description
  const cardGridColsClass =
    columns === 2
      ? 'grid-cols-1 @2xl:grid-cols-2'
      : columns === 3
        ? 'grid-cols-1 @2xl:grid-cols-2 @5xl:grid-cols-3'
        : 'grid-cols-1 @2xl:grid-cols-2 @5xl:grid-cols-4';

  return (
    <section
      id={id}
      {...textSpacing.dataAttrs}
      className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)', ...sectionVars }}
    >
      <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        {isHeadingVisible && heading ? (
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
          className={`grid gap-5 @2xl:gap-6 ${cardGridColsClass}`}
          style={itemGap !== undefined ? { gap: `${itemGap}px` } : undefined}
        >
          {items.map((item, idx) => (
            <ScrollReveal
              key={`${item.label}-${idx}`}
              enabled={Boolean(enableAnimation)}
              animation={animationType}
              delay={Math.min(idx * 80, 480)}
              {...getDragProps(idx)}
              className={`group/item relative border p-5 transition-all @2xl:p-6 ${getDragClassName(idx)}`}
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
                label="刪除此數據"
                className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
              />
              <p
                data-cms-role="subheading"
                className="text-2xl @2xl:text-4xl"
                style={{
                  fontFamily: 'var(--cms-font-heading)',
                  fontWeight: 'var(--cms-heading-weight)',
                  color: 'var(--cms-accent)',
                }}
              >
                <EditableText blockId={id} path={`props.items.${idx}.value`} value={item.value} />
              </p>
              <p className="mt-2 text-base font-semibold">
                <EditableText blockId={id} path={`props.items.${idx}.label`} value={item.label} />
              </p>
              {isDescriptionVisible && item.description ? (
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                  <EditableText
                    blockId={id}
                    path={`props.items.${idx}.description`}
                    value={item.description}
                    multiline
                  />
                </p>
              ) : null}
            </ScrollReveal>
          ))}
          <ItemAddButton
            blockId={id}
            arrayPath="props.items"
            newItem={NEW_STAT_ITEM}
            label="新增數據卡片"
            className="min-h-[120px] w-full"
          />
        </div>
      </div>
    </section>
  );
}
