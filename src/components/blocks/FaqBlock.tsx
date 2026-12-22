'use client';

import { useState } from 'react';

import { Minus, Plus } from 'lucide-react';

import type { FaqBlock as FaqBlockType } from '@/lib/schemas/blocks';

import { EditableText } from './EditableText';

type FaqBlockProps = Pick<FaqBlockType, 'id' | 'variant' | 'props'>;

export function FaqBlock({ id, variant, props }: FaqBlockProps) {
  const {
    heading,
    description = '若還有其他問題，歡迎隨時透過下方聯絡資訊與我們聊聊。',
    items,
  } = props;
  const [openIndex, setOpenIndex] = useState<number>(0);

  const renderList = () => (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={`${item.question}-${idx}`}
            className="overflow-hidden border transition-colors"
            style={{
              backgroundColor: isOpen ? 'var(--cms-surface)' : 'var(--cms-bg)',
              borderColor: isOpen
                ? 'color-mix(in srgb, var(--cms-accent) 45%, transparent)'
                : 'color-mix(in srgb, var(--cms-text) 12%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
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
          </div>
        );
      })}
    </div>
  );

  if (variant === 'two-column-split') {
    return (
      <section
        id={id}
        className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 @5xl:grid-cols-12 @5xl:gap-10">
          <div className="@5xl:col-span-4">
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
            <p
              className="mt-3 text-sm leading-relaxed @2xl:mt-4 @2xl:text-base"
              style={{ color: 'var(--cms-muted)' }}
            >
              <EditableText blockId={id} path="props.description" value={description} multiline />
            </p>
          </div>
          <div className="@5xl:col-span-8">{renderList()}</div>
        </div>
      </section>
    );
  }

  // single-column
  return (
    <section
      id={id}
      className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto w-full max-w-3xl">
        <h2
          className="mb-8 text-center text-2xl @2xl:mb-10 @2xl:text-4xl"
          style={{
            fontFamily: 'var(--cms-font-heading)',
            fontWeight: 'var(--cms-heading-weight)',
            letterSpacing: 'var(--cms-heading-tracking)',
          }}
        >
          <EditableText blockId={id} path="props.heading" value={heading} />
        </h2>
        {renderList()}
      </div>
    </section>
  );
}
