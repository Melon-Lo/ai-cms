import type { AboutBlock as AboutBlockType } from '@/lib/schemas/blocks';

type AboutBlockProps = Pick<AboutBlockType, 'id' | 'variant' | 'props'>;

export function AboutBlock({ id, variant, props }: AboutBlockProps) {
  const { heading, description, items } = props;

  if (variant === 'story-timeline') {
    return (
      <section
        id={id}
        className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-14 max-w-2xl">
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
              className="mt-4 text-base leading-relaxed sm:text-lg"
              style={{ color: 'var(--cms-muted)' }}
            >
              {description}
            </p>
          </div>

          <div
            className="relative space-y-10 border-l-2 pl-6 sm:pl-10"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-primary) 28%, transparent)',
            }}
          >
            {items.map((item, idx) => (
              <div key={`${item.title}-${idx}`} className="relative">
                <span
                  className="absolute -left-[33px] top-1.5 h-3.5 w-3.5 rounded-full border-2 sm:-left-[49px]"
                  style={{
                    backgroundColor: 'var(--cms-accent)',
                    borderColor: 'var(--cms-surface)',
                  }}
                />
                {item.label ? (
                  <p
                    className="text-xs font-bold tracking-[0.18em] uppercase"
                    style={{ color: 'var(--cms-accent)' }}
                  >
                    {item.label}
                  </p>
                ) : null}
                <h3
                  className="mt-1 text-xl font-semibold"
                  style={{ fontFamily: 'var(--cms-font-heading)' }}
                >
                  {item.title}
                </h3>
                <p
                  className="mt-2 max-w-2xl text-sm leading-relaxed sm:text-base"
                  style={{ color: 'var(--cms-muted)' }}
                >
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'image-text-alternating') {
    return (
      <section
        id={id}
        className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl space-y-16">
          <div className="mx-auto max-w-2xl text-center">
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
              className="mt-4 text-base leading-relaxed sm:text-lg"
              style={{ color: 'var(--cms-muted)' }}
            >
              {description}
            </p>
          </div>

          <div className="space-y-16">
            {items.map((item, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <div
                  key={`${item.title}-${idx}`}
                  className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-14"
                >
                  <div
                    className={`aspect-[4/3] w-full overflow-hidden border ${
                      reversed ? 'lg:order-2' : ''
                    }`}
                    style={{
                      backgroundColor: 'var(--cms-surface)',
                      borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                      borderRadius: 'var(--cms-radius-card)',
                    }}
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center p-6 text-sm"
                        style={{
                          background:
                            'linear-gradient(135deg, var(--cms-surface), color-mix(in srgb, var(--cms-accent) 14%, var(--cms-surface)))',
                          color: 'var(--cms-muted)',
                        }}
                      >
                        {item.label ?? item.title}
                      </div>
                    )}
                  </div>

                  <div className={`space-y-4 ${reversed ? 'lg:order-1' : ''}`}>
                    {item.label ? (
                      <span
                        className="inline-block text-xs font-bold tracking-[0.18em] uppercase"
                        style={{ color: 'var(--cms-accent)' }}
                      >
                        {item.label}
                      </span>
                    ) : null}
                    <h3
                      className="text-2xl leading-snug sm:text-3xl"
                      style={{
                        fontFamily: 'var(--cms-font-heading)',
                        fontWeight: 'var(--cms-heading-weight)',
                      }}
                    >
                      {item.title}
                    </h3>
                    <p className="text-base leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                      {item.content}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // statement-large
  return (
    <section
      id={id}
      className="w-full px-6 py-24 sm:px-10 lg:px-16 lg:py-32"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto w-full max-w-5xl">
        <p
          className="text-xs font-bold tracking-[0.22em] uppercase"
          style={{ color: 'var(--cms-accent)' }}
        >
          {heading}
        </p>
        <blockquote
          className="mt-6 text-2xl leading-[1.4] sm:text-4xl lg:text-[2.75rem]"
          style={{
            fontFamily: 'var(--cms-font-heading)',
            fontWeight: 'var(--cms-heading-weight)',
            letterSpacing: 'var(--cms-heading-tracking)',
          }}
        >
          「{description}」
        </blockquote>

        {items.length > 0 ? (
          <div
            className="mt-14 grid grid-cols-1 gap-8 border-t pt-10 sm:grid-cols-3"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 12%, transparent)',
            }}
          >
            {items.map((item, idx) => (
              <div key={`${item.title}-${idx}`} className="space-y-2">
                {item.label ? (
                  <p
                    className="text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--cms-accent)' }}
                  >
                    {item.label}
                  </p>
                ) : null}
                <h3 className="text-base font-semibold">{item.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
