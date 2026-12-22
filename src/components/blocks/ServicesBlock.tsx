'use client';

import { useState } from 'react';

import { ChevronDown } from 'lucide-react';

import type { ServicesBlock as ServicesBlockType } from '@/lib/schemas/blocks';

import { EditableIcon } from './EditableIcon';
import { EditableText, ItemAddButton, ItemRemoveButton, useItemDrag } from './EditableText';

const NEW_SERVICE_ITEM = {
  title: '新服務項目',
  description: '點擊此處編輯這項服務的特色與說明。',
  icon: 'sparkles',
};

type ServicesBlockProps = Pick<ServicesBlockType, 'id' | 'variant' | 'props'>;

export function ServicesBlock({ id, variant, props }: ServicesBlockProps) {
  const { heading, subheading, items } = props;
  const [openIndex, setOpenIndex] = useState<number>(0);
  const { getDragProps, getDragClassName } = useItemDrag(id, 'props.items');

  if (variant === 'card-grid-3') {
    return (
      <section
        id={id}
        className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-10 max-w-2xl @2xl:mb-12">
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
            {subheading ? (
              <p
                className="mt-3 text-sm leading-relaxed @2xl:text-base"
                style={{ color: 'var(--cms-muted)' }}
              >
                <EditableText blockId={id} path="props.subheading" value={subheading} multiline />
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-5 @3xl:grid-cols-2 @5xl:grid-cols-3 @2xl:gap-6">
            {items.map((item, idx) => (
              <article
                key={`${item.title}-${idx}`}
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
              </article>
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
        className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-10 flex flex-col gap-3 @3xl:mb-12 @3xl:flex-row @3xl:items-end @3xl:justify-between">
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
            {subheading ? (
              <p
                className="max-w-md text-sm leading-relaxed @2xl:text-base"
                style={{ color: 'var(--cms-muted)' }}
              >
                <EditableText blockId={id} path="props.subheading" value={subheading} multiline />
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-6 @2xl:gap-5">
            {items.map((item, idx) => {
              const isFeatured = idx === 0;
              return (
                <article
                  key={`${item.title}-${idx}`}
                  {...getDragProps(idx)}
                  className={`group/item relative flex flex-col justify-between border p-5 transition-all @2xl:p-7 ${
                    isFeatured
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
                  <div className="flex items-center justify-between gap-4">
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
                    <span className="text-xs font-medium tracking-widest opacity-60">
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="mt-8">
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
                </article>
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
      className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 @5xl:grid-cols-12 @5xl:gap-10">
        <div className="@5xl:col-span-5">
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
          {subheading ? (
            <p
              className="mt-3 text-sm leading-relaxed @2xl:mt-4 @2xl:text-base"
              style={{ color: 'var(--cms-muted)' }}
            >
              <EditableText blockId={id} path="props.subheading" value={subheading} multiline />
            </p>
          ) : null}
        </div>

        <div
          className="divide-y border-y @5xl:col-span-7"
          style={{
            borderColor: 'color-mix(in srgb, var(--cms-text) 14%, transparent)',
          }}
        >
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={`${item.title}-${idx}`}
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
              </div>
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
