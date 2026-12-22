'use client';

import type { StatsBlock as StatsBlockType } from '@/lib/schemas/blocks';

import { EditableText, ItemAddButton, ItemRemoveButton, useItemDrag } from './EditableText';

const NEW_STAT_ITEM = {
  value: '100+',
  label: '新數據指標',
  description: '點擊此處編輯說明。',
};

type StatsBlockProps = Pick<StatsBlockType, 'id' | 'variant' | 'props'>;

export function StatsBlock({ id, variant, props }: StatsBlockProps) {
  const { heading, items } = props;
  const { getDragProps, getDragClassName } = useItemDrag(id, 'props.items');

  if (variant === 'horizontal-bar') {
    return (
      <section
        id={id}
        className="w-full px-5 py-12 @2xl:px-10 @2xl:py-16 @5xl:px-16 @5xl:py-20"
        style={{ backgroundColor: 'var(--cms-primary)', color: '#ffffff' }}
      >
        <div className="mx-auto w-full max-w-6xl">
          {heading ? (
            <p className="mb-8 text-center text-xs font-semibold tracking-[0.22em] text-white/75 uppercase @2xl:mb-10">
              <EditableText blockId={id} path="props.heading" value={heading} />
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-6 text-center @3xl:grid-cols-4 @2xl:gap-8">
            {items.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                {...getDragProps(idx)}
                className={`group/item relative space-y-1.5 rounded-lg p-1 transition-all ${getDragClassName(idx)}`}
              >
                <ItemRemoveButton
                  blockId={id}
                  arrayPath="props.items"
                  index={idx}
                  label="刪除此數據"
                  className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                />
                <p
                  className="text-2xl @2xl:text-4xl @5xl:text-5xl"
                  style={{
                    fontFamily: 'var(--cms-font-heading)',
                    fontWeight: 'var(--cms-heading-weight)',
                    color: 'var(--cms-accent)',
                  }}
                >
                  <EditableText blockId={id} path={`props.items.${idx}.value`} value={item.value} />
                </p>
                <p className="text-xs font-medium text-white/90 @2xl:text-base">
                  <EditableText blockId={id} path={`props.items.${idx}.label`} value={item.label} />
                </p>
              </div>
            ))}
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
  return (
    <section
      id={id}
      className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        {heading ? (
          <h2
            className="mb-10 text-center text-2xl @2xl:mb-12 @2xl:text-4xl"
            style={{
              fontFamily: 'var(--cms-font-heading)',
              fontWeight: 'var(--cms-heading-weight)',
              letterSpacing: 'var(--cms-heading-tracking)',
            }}
          >
            <EditableText blockId={id} path="props.heading" value={heading} />
          </h2>
        ) : null}
        <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @5xl:grid-cols-4 @2xl:gap-6">
          {items.map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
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
              {item.description ? (
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                  <EditableText
                    blockId={id}
                    path={`props.items.${idx}.description`}
                    value={item.description}
                    multiline
                  />
                </p>
              ) : null}
            </div>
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
