import { Quote } from 'lucide-react';

import type { TestimonialsBlock as TestimonialsBlockType } from '@/lib/schemas/blocks';

import { EditableText } from './EditableText';

type TestimonialsBlockProps = Pick<TestimonialsBlockType, 'id' | 'variant' | 'props'>;

export function TestimonialsBlock({ id, variant, props }: TestimonialsBlockProps) {
  const { heading, items } = props;

  if (variant === 'quote-cards') {
    return (
      <section
        id={id}
        className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl">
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

          <div className="grid grid-cols-1 gap-5 @3xl:grid-cols-3 @2xl:gap-6">
            {items.map((item, idx) => (
              <figure
                key={`${item.author}-${idx}`}
                className="flex flex-col justify-between border p-5 @2xl:p-7"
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
                  {item.role ? (
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--cms-muted)' }}>
                      <EditableText
                        blockId={id}
                        path={`props.items.${idx}.role`}
                        value={item.role}
                      />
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
      className="w-full overflow-hidden py-12 @2xl:py-20"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto mb-8 max-w-6xl px-5 text-center @2xl:mb-10 @2xl:px-10">
        <p
          className="text-xs font-bold tracking-[0.22em] uppercase"
          style={{ color: 'var(--cms-muted)' }}
        >
          <EditableText blockId={id} path="props.heading" value={heading} />
        </p>
      </div>

      <div className="relative flex w-full overflow-hidden">
        <div className="cms-marquee flex shrink-0 items-center gap-6 px-3">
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
                    <EditableText
                      blockId={id}
                      path={`props.items.${sourceIdx}.author`}
                      value={item.author}
                    />
                  </p>
                  {item.role ? (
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
    </section>
  );
}
