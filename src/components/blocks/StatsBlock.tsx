import type { StatsBlock as StatsBlockType } from '@/lib/schemas/blocks';

import { EditableText } from './EditableText';

type StatsBlockProps = Pick<StatsBlockType, 'id' | 'variant' | 'props'>;

export function StatsBlock({ id, variant, props }: StatsBlockProps) {
  const { heading, items } = props;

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
              <div key={`${item.label}-${idx}`} className="space-y-1.5">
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
              className="border p-5 @2xl:p-6"
              style={{
                backgroundColor: 'var(--cms-bg)',
                borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                borderRadius: 'var(--cms-radius-card)',
              }}
            >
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
        </div>
      </div>
    </section>
  );
}
