'use client';

import { useState } from 'react';

import { Minus, Plus } from 'lucide-react';

import type { FaqBlock as FaqBlockType } from '@/lib/schemas/blocks';

type FaqBlockProps = Pick<FaqBlockType, 'id' | 'variant' | 'props'>;

export function FaqBlock({ id, variant, props }: FaqBlockProps) {
  const { heading, items } = props;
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
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
            >
              <span className="text-sm font-semibold sm:text-base">{item.question}</span>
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
                className="px-6 pb-5 text-sm leading-relaxed"
                style={{ color: 'var(--cms-muted)' }}
              >
                {item.answer}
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
        className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2
              className="text-3xl leading-tight sm:text-4xl"
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
              }}
            >
              {heading}
            </h2>
            <p
              className="mt-4 text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--cms-muted)' }}
            >
              若還有其他問題，歡迎隨時透過下方聯絡資訊與我們聊聊。
            </p>
          </div>
          <div className="lg:col-span-8">{renderList()}</div>
        </div>
      </section>
    );
  }

  // single-column
  return (
    <section
      id={id}
      className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto w-full max-w-3xl">
        <h2
          className="mb-10 text-center text-3xl sm:text-4xl"
          style={{
            fontFamily: 'var(--cms-font-heading)',
            fontWeight: 'var(--cms-heading-weight)',
            letterSpacing: 'var(--cms-heading-tracking)',
          }}
        >
          {heading}
        </h2>
        {renderList()}
      </div>
    </section>
  );
}
