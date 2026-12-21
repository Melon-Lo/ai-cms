'use client';

import { useState } from 'react';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { PortfolioBlock as PortfolioBlockType } from '@/lib/schemas/blocks';

type PortfolioBlockProps = Pick<PortfolioBlockType, 'id' | 'variant' | 'props'>;

export function PortfolioBlock({ id, variant, props }: PortfolioBlockProps) {
  const { heading, items } = props;
  const [activeIndex, setActiveIndex] = useState(0);

  if (variant === 'masonry-gallery') {
    return (
      <section
        id={id}
        className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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
            <p className="text-sm" style={{ color: 'var(--cms-muted)' }}>
              精選 {items.length} 件代表作品
            </p>
          </div>

          <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
            {items.map((item, idx) => {
              const aspectClass =
                idx % 3 === 0 ? 'aspect-[4/5]' : idx % 3 === 1 ? 'aspect-[4/3]' : 'aspect-square';
              return (
                <article
                  key={`${item.title}-${idx}`}
                  className="group break-inside-avoid overflow-hidden border"
                  style={{
                    backgroundColor: 'var(--cms-surface)',
                    borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                    borderRadius: 'var(--cms-radius-card)',
                  }}
                >
                  <div className={`relative w-full overflow-hidden ${aspectClass}`}>
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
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
                    )}
                  </div>
                  <div className="p-5">
                    {item.category ? (
                      <p
                        className="text-xs font-semibold tracking-wider uppercase"
                        style={{ color: 'var(--cms-accent)' }}
                      >
                        {item.category}
                      </p>
                    ) : null}
                    <h3
                      className="mt-1 text-lg font-semibold"
                      style={{ fontFamily: 'var(--cms-font-heading)' }}
                    >
                      {item.title}
                    </h3>
                    {item.summary ? (
                      <p
                        className="mt-1.5 text-sm leading-relaxed"
                        style={{ color: 'var(--cms-muted)' }}
                      >
                        {item.summary}
                      </p>
                    ) : null}
                  </div>
                </article>
              );
            })}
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
      className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
      style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-10 flex items-center justify-between gap-4">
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
          {total > 1 ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="上一件作品"
                onClick={handlePrev}
                className="flex h-10 w-10 items-center justify-center border transition-opacity hover:opacity-75"
                style={{
                  borderColor: 'color-mix(in srgb, var(--cms-text) 18%, transparent)',
                  borderRadius: 'var(--cms-radius-btn)',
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
                  borderRadius: 'var(--cms-radius-btn)',
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>

        {current ? (
          <div
            className="grid grid-cols-1 overflow-hidden border lg:grid-cols-12"
            style={{
              backgroundColor: 'var(--cms-bg)',
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[420px]">
              {current.imageUrl ? (
                <img
                  src={current.imageUrl}
                  alt={current.title}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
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
              )}
            </div>

            <div className="flex flex-col justify-between p-8 lg:col-span-5 lg:p-10">
              <div className="space-y-4">
                <p
                  className="text-xs font-bold tracking-[0.2em] uppercase"
                  style={{ color: 'var(--cms-accent)' }}
                >
                  {current.category ?? '精選案例'} · {String(safeIndex + 1).padStart(2, '0')} /{' '}
                  {String(total).padStart(2, '0')}
                </p>
                <h3
                  className="text-2xl leading-snug sm:text-3xl"
                  style={{
                    fontFamily: 'var(--cms-font-heading)',
                    fontWeight: 'var(--cms-heading-weight)',
                  }}
                >
                  {current.title}
                </h3>
                {current.summary ? (
                  <p
                    className="text-sm leading-relaxed sm:text-base"
                    style={{ color: 'var(--cms-muted)' }}
                  >
                    {current.summary}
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
          </div>
        ) : null}
      </div>
    </section>
  );
}
