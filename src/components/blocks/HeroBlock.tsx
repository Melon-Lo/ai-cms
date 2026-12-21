import { ArrowRight } from 'lucide-react';

import type { HeroBlock as HeroBlockType } from '@/lib/schemas/blocks';
import { getSafeHref } from '@/lib/utils/theme-vars';

type HeroBlockProps = Pick<HeroBlockType, 'id' | 'variant' | 'props'>;

export function HeroBlock({ id, variant, props }: HeroBlockProps) {
  const { badge, title, subtitle, ctaText, ctaHref, imageUrl } = props;
  const safeHref = getSafeHref(ctaHref);

  if (variant === 'full-bg') {
    return (
      <section
        id={id}
        className="relative flex min-h-[78vh] w-full items-center overflow-hidden px-6 py-24 sm:px-10 lg:px-16"
        style={{ backgroundColor: 'var(--cms-primary)' }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, color-mix(in srgb, var(--cms-primary) 88%, black) 0%, color-mix(in srgb, var(--cms-primary) 58%, transparent) 55%, rgba(0,0,0,0.28) 100%)',
          }}
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="max-w-2xl space-y-6 text-white">
            {badge ? (
              <span
                className="inline-flex items-center border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-medium tracking-widest uppercase backdrop-blur-sm"
                style={{ borderRadius: 'var(--cms-radius-badge)' }}
              >
                {badge}
              </span>
            ) : null}
            <h1
              className="text-4xl leading-[1.15] sm:text-5xl lg:text-6xl"
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
              }}
            >
              {title}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              {subtitle}
            </p>
            <div className="pt-2">
              <a
                href={safeHref}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 sm:text-base"
                style={{
                  backgroundColor: 'var(--cms-accent)',
                  color: '#ffffff',
                  borderRadius: 'var(--cms-radius-btn)',
                }}
              >
                {ctaText}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'split-right') {
    return (
      <section
        id={id}
        className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-28"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-6">
            {badge ? (
              <span
                className="inline-flex items-center px-3.5 py-1 text-xs font-semibold tracking-wider uppercase"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                  color: 'var(--cms-accent)',
                  borderRadius: 'var(--cms-radius-badge)',
                }}
              >
                {badge}
              </span>
            ) : null}
            <h1
              className="text-4xl leading-[1.16] sm:text-5xl"
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
                color: 'var(--cms-text)',
              }}
            >
              {title}
            </h1>
            <p
              className="max-w-xl text-base leading-relaxed sm:text-lg"
              style={{ color: 'var(--cms-muted)' }}
            >
              {subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={safeHref}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--cms-primary)',
                  borderRadius: 'var(--cms-radius-btn)',
                }}
              >
                {ctaText}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div
            className="relative aspect-[4/3] w-full overflow-hidden border"
            style={{
              backgroundColor: 'var(--cms-surface)',
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={title}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center p-8 text-sm"
                style={{
                  background:
                    'linear-gradient(135deg, var(--cms-surface), color-mix(in srgb, var(--cms-primary) 12%, var(--cms-surface)))',
                  color: 'var(--cms-muted)',
                }}
              >
                品牌形象主視覺
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // centered-minimal
  return (
    <section
      id={id}
      className="w-full px-6 py-24 sm:px-10 lg:px-16 lg:py-32"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        {badge ? (
          <span
            className="mb-6 inline-flex items-center border px-4 py-1.5 text-xs font-medium tracking-[0.2em] uppercase"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 18%, transparent)',
              color: 'var(--cms-muted)',
              borderRadius: 'var(--cms-radius-badge)',
            }}
          >
            {badge}
          </span>
        ) : null}
        <h1
          className="text-4xl leading-[1.15] sm:text-5xl lg:text-6xl"
          style={{
            fontFamily: 'var(--cms-font-heading)',
            fontWeight: 'var(--cms-heading-weight)',
            letterSpacing: 'var(--cms-heading-tracking)',
            color: 'var(--cms-text)',
          }}
        >
          {title}
        </h1>
        <p
          className="mt-6 max-w-2xl text-base leading-relaxed sm:text-lg"
          style={{ color: 'var(--cms-muted)' }}
        >
          {subtitle}
        </p>
        <div className="mt-9">
          <a
            href={safeHref}
            className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 sm:text-base"
            style={{
              backgroundColor: 'var(--cms-primary)',
              borderRadius: 'var(--cms-radius-btn)',
            }}
          >
            {ctaText}
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        {imageUrl ? (
          <div
            className="mt-14 aspect-[16/9] w-full max-w-5xl overflow-hidden border"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
              borderRadius: 'var(--cms-radius-card)',
            }}
          >
            <img src={imageUrl} alt={title} className="h-full w-full object-cover object-center" />
          </div>
        ) : null}
      </div>
    </section>
  );
}
