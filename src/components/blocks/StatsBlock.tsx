import type { StatsBlock as StatsBlockType } from '@/lib/schemas/blocks';

type StatsBlockProps = Pick<StatsBlockType, 'id' | 'variant' | 'props'>;

export function StatsBlock({ id, variant, props }: StatsBlockProps) {
  const { heading, items } = props;

  if (variant === 'horizontal-bar') {
    return (
      <section
        id={id}
        className="w-full px-6 py-16 sm:px-10 lg:px-16 lg:py-20"
        style={{ backgroundColor: 'var(--cms-primary)', color: '#ffffff' }}
      >
        <div className="mx-auto w-full max-w-6xl">
          {heading ? (
            <p className="mb-10 text-center text-xs font-semibold tracking-[0.22em] text-white/75 uppercase">
              {heading}
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {items.map((item, idx) => (
              <div key={`${item.label}-${idx}`} className="space-y-1.5">
                <p
                  className="text-3xl sm:text-4xl lg:text-5xl"
                  style={{
                    fontFamily: 'var(--cms-font-heading)',
                    fontWeight: 'var(--cms-heading-weight)',
                    color: 'var(--cms-accent)',
                  }}
                >
                  {item.value}
                </p>
                <p className="text-sm font-medium text-white/90 sm:text-base">{item.label}</p>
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
      className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
      style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        {heading ? (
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
        ) : null}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className="border p-6"
              style={{
                backgroundColor: 'var(--cms-bg)',
                borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                borderRadius: 'var(--cms-radius-card)',
              }}
            >
              <p
                className="text-3xl sm:text-4xl"
                style={{
                  fontFamily: 'var(--cms-font-heading)',
                  fontWeight: 'var(--cms-heading-weight)',
                  color: 'var(--cms-accent)',
                }}
              >
                {item.value}
              </p>
              <p className="mt-2 text-base font-semibold">{item.label}</p>
              {item.description ? (
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                  {item.description}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
