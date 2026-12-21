import { Quote } from 'lucide-react';

import type { TestimonialsBlock as TestimonialsBlockType } from '@/lib/schemas/blocks';

type TestimonialsBlockProps = Pick<TestimonialsBlockType, 'id' | 'variant' | 'props'>;

export function TestimonialsBlock({ id, variant, props }: TestimonialsBlockProps) {
  const { heading, items } = props;

  if (variant === 'quote-cards') {
    return (
      <section
        id={id}
        className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <h2
            className="mb-12 text-center text-3xl sm:text-4xl"
            style={{
              fontFamily: 'var(--cms-font-heading)',
              fontWeight: 'var(--cms-heading-weight)',
              letterSpacing: 'var(--cms-heading-tracking)',
            }}
          >
            {heading}
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {items.map((item, idx) => (
              <figure
                key={`${item.author}-${idx}`}
                className="flex flex-col justify-between border p-7"
                style={{
                  backgroundColor: 'var(--cms-bg)',
                  borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                  borderRadius: 'var(--cms-radius-card)',
                }}
              >
                <div>
                  <Quote
                    className="mb-4 h-7 w-7 opacity-80"
                    style={{ color: 'var(--cms-accent)' }}
                  />
                  <blockquote className="text-sm leading-relaxed sm:text-base">
                    {item.quote ?? '與團隊合作是非常愉快的體驗，成品超出期待。'}
                  </blockquote>
                </div>
                <figcaption
                  className="mt-6 border-t pt-4"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                  }}
                >
                  <p className="text-sm font-semibold">{item.author}</p>
                  {item.role ? (
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--cms-muted)' }}>
                      {item.role}
                    </p>
                  ) : null}
                </figcaption>
              </figure>
            ))}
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
      className="w-full overflow-hidden py-16 sm:py-20"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto mb-10 max-w-6xl px-6 text-center sm:px-10">
        <p
          className="text-xs font-bold tracking-[0.22em] uppercase"
          style={{ color: 'var(--cms-muted)' }}
        >
          {heading}
        </p>
      </div>

      <div className="relative flex w-full overflow-hidden">
        <div className="cms-marquee flex shrink-0 items-center gap-6 px-3">
          {marqueeItems.map((item, idx) => (
            <div
              key={`${item.author}-${idx}`}
              className="flex shrink-0 items-center gap-3 border px-6 py-4"
              style={{
                backgroundColor: 'var(--cms-surface)',
                borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                borderRadius: 'var(--cms-radius-card)',
              }}
            >
              {item.logoUrl ? (
                <img
                  src={item.logoUrl}
                  alt={item.author}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: 'var(--cms-primary)' }}
                >
                  {item.author.slice(0, 1)}
                </span>
              )}
              <div>
                <p
                  className="whitespace-nowrap text-sm font-semibold"
                  style={{ fontFamily: 'var(--cms-font-heading)' }}
                >
                  {item.author}
                </p>
                {item.role ? (
                  <p className="whitespace-nowrap text-xs" style={{ color: 'var(--cms-muted)' }}>
                    {item.role}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
