'use client';

import { useState } from 'react';

import { ChevronDown, Coffee, Compass, Layers, Package, Sparkles, Users } from 'lucide-react';

import type { ServicesBlock as ServicesBlockType } from '@/lib/schemas/blocks';

type ServicesBlockProps = Pick<ServicesBlockType, 'id' | 'variant' | 'props'>;

function renderServiceIcon(icon?: string) {
  const className = 'h-5 w-5';
  switch (icon) {
    case 'coffee':
      return <Coffee className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'package':
      return <Package className={className} />;
    case 'users':
      return <Users className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function ServicesBlock({ id, variant, props }: ServicesBlockProps) {
  const { heading, subheading, items } = props;
  const [openIndex, setOpenIndex] = useState<number>(0);

  if (variant === 'card-grid-3') {
    return (
      <section
        id={id}
        className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-12 max-w-2xl">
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
            {subheading ? (
              <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                {subheading}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <article
                key={`${item.title}-${idx}`}
                className="flex flex-col border p-6 transition-transform duration-200 hover:-translate-y-1 sm:p-7"
                style={{
                  backgroundColor: 'var(--cms-surface)',
                  borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                  borderRadius: 'var(--cms-radius-card)',
                }}
              >
                <div
                  className="mb-5 flex h-11 w-11 items-center justify-center"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                    color: 'var(--cms-accent)',
                    borderRadius: 'var(--cms-radius-btn)',
                  }}
                >
                  {renderServiceIcon(item.icon)}
                </div>
                <h3
                  className="text-lg font-semibold"
                  style={{ fontFamily: 'var(--cms-font-heading)' }}
                >
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'bento-grid') {
    return (
      <section
        id={id}
        className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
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
            {subheading ? (
              <p
                className="max-w-md text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--cms-muted)' }}
              >
                {subheading}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-6">
            {items.map((item, idx) => {
              const isFeatured = idx === 0;
              return (
                <article
                  key={`${item.title}-${idx}`}
                  className={`relative flex flex-col justify-between overflow-hidden border p-7 ${
                    isFeatured
                      ? 'md:col-span-4 md:min-h-[260px]'
                      : idx === 1
                        ? 'md:col-span-2 md:min-h-[260px]'
                        : 'md:col-span-3'
                  }`}
                  style={{
                    backgroundColor: isFeatured ? 'var(--cms-primary)' : 'var(--cms-bg)',
                    color: isFeatured ? '#ffffff' : 'var(--cms-text)',
                    borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                    borderRadius: 'var(--cms-radius-card)',
                  }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className="flex h-10 w-10 items-center justify-center"
                      style={{
                        backgroundColor: isFeatured
                          ? 'rgba(255,255,255,0.16)'
                          : 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                        color: isFeatured ? '#ffffff' : 'var(--cms-accent)',
                        borderRadius: 'var(--cms-radius-btn)',
                      }}
                    >
                      {renderServiceIcon(item.icon)}
                    </span>
                    <span className="text-xs font-medium tracking-widest opacity-60">
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="mt-8">
                    <h3
                      className="text-xl font-semibold sm:text-2xl"
                      style={{ fontFamily: 'var(--cms-font-heading)' }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-2.5 text-sm leading-relaxed sm:text-base"
                      style={{
                        color: isFeatured ? 'rgba(255,255,255,0.82)' : 'var(--cms-muted)',
                      }}
                    >
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // accordion-list
  return (
    <section
      id={id}
      className="w-full px-6 py-20 sm:px-10 lg:px-16 lg:py-24"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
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
          {subheading ? (
            <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
              {subheading}
            </p>
          ) : null}
        </div>

        <div
          className="divide-y border-y lg:col-span-7"
          style={{
            borderColor: 'color-mix(in srgb, var(--cms-text) 14%, transparent)',
          }}
        >
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={`${item.title}-${idx}`}
                style={{
                  borderColor: 'color-mix(in srgb, var(--cms-text) 12%, transparent)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className="text-xs font-bold tracking-widest"
                      style={{ color: 'var(--cms-accent)' }}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className="text-lg font-semibold sm:text-xl"
                      style={{ fontFamily: 'var(--cms-font-heading)' }}
                    >
                      {item.title}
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
                    className="pb-6 pl-9 text-sm leading-relaxed sm:text-base"
                    style={{ color: 'var(--cms-muted)' }}
                  >
                    {item.description}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
