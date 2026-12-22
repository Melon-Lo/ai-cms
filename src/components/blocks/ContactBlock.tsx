'use client';

import { type FormEvent, useState } from 'react';

import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';

import type { ContactBlock as ContactBlockType } from '@/lib/schemas/blocks';
import { getSafeHref } from '@/lib/utils/theme-vars';

type ContactBlockProps = Pick<ContactBlockType, 'id' | 'variant' | 'props'>;

export function ContactBlock({ id, variant, props }: ContactBlockProps) {
  const { heading, description, email, phone, address, ctaText } = props;
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  if (variant === 'centered-cta') {
    const ctaHref = email ? getSafeHref(`mailto:${email}`) : '#contact';
    return (
      <section
        id={id}
        className="w-full px-5 py-16 @2xl:px-10 @2xl:py-24 @5xl:px-16 @5xl:py-28"
        style={{ backgroundColor: 'var(--cms-primary)', color: '#ffffff' }}
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          <h2
            className="text-2xl leading-tight @2xl:text-4xl @5xl:text-5xl"
            style={{
              fontFamily: 'var(--cms-font-heading)',
              fontWeight: 'var(--cms-heading-weight)',
              letterSpacing: 'var(--cms-heading-tracking)',
            }}
          >
            {heading}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 @2xl:mt-5 @2xl:text-lg">
            {description}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 @2xl:mt-9">
            <a
              href={ctaHref}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 @2xl:px-8 @2xl:py-4 @2xl:text-base"
              style={{
                backgroundColor: 'var(--cms-accent)',
                borderRadius: 'var(--cms-radius-btn)',
              }}
            >
              {ctaText}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          {email || phone || address ? (
            <div className="mt-8 flex flex-col items-center justify-center gap-3 text-sm text-white/75 @2xl:mt-10 @2xl:flex-row @2xl:flex-wrap @2xl:gap-6">
              {email ? <span className="break-all">{email}</span> : null}
              {phone ? <span>{phone}</span> : null}
              {address ? <span>{address}</span> : null}
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  // form-with-info
  return (
    <section
      id={id}
      className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 @5xl:grid-cols-12 @5xl:gap-12">
        <div className="space-y-5 @5xl:col-span-5 @2xl:space-y-6">
          <h2
            className="text-2xl leading-tight @2xl:text-4xl"
            style={{
              fontFamily: 'var(--cms-font-heading)',
              fontWeight: 'var(--cms-heading-weight)',
              letterSpacing: 'var(--cms-heading-tracking)',
            }}
          >
            {heading}
          </h2>
          <p
            className="text-sm leading-relaxed @2xl:text-base"
            style={{ color: 'var(--cms-muted)' }}
          >
            {description}
          </p>

          <div className="space-y-3.5 pt-2 text-sm @2xl:space-y-4 @2xl:text-base">
            {email ? (
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                    color: 'var(--cms-accent)',
                    borderRadius: 'var(--cms-radius-btn)',
                  }}
                >
                  <Mail className="h-4 w-4" />
                </span>
                <a href={getSafeHref(`mailto:${email}`)} className="break-all hover:underline">
                  {email}
                </a>
              </div>
            ) : null}

            {phone ? (
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                    color: 'var(--cms-accent)',
                    borderRadius: 'var(--cms-radius-btn)',
                  }}
                >
                  <Phone className="h-4 w-4" />
                </span>
                <a href={getSafeHref(`tel:${phone}`)} className="hover:underline">
                  {phone}
                </a>
              </div>
            ) : null}

            {address ? (
              <div className="flex items-start gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                    color: 'var(--cms-accent)',
                    borderRadius: 'var(--cms-radius-btn)',
                  }}
                >
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="pt-1">{address}</span>
              </div>
            ) : null}
          </div>
        </div>

        <div
          className="border p-5 @2xl:p-8 @5xl:col-span-7"
          style={{
            backgroundColor: 'var(--cms-bg)',
            borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
            borderRadius: 'var(--cms-radius-card)',
          }}
        >
          {submitted ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 text-center">
              <CheckCircle2 className="h-10 w-10" style={{ color: 'var(--cms-accent)' }} />
              <h3 className="text-lg font-semibold">已收到您的詢問</h3>
              <p className="text-sm" style={{ color: 'var(--cms-muted)' }}>
                （預覽模式：表單未實際寄出）
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 border px-4 py-2 text-xs font-medium"
                style={{
                  borderColor: 'color-mix(in srgb, var(--cms-text) 20%, transparent)',
                  borderRadius: 'var(--cms-radius-btn)',
                }}
              >
                重新填寫
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium">您的姓名</span>
                  <input
                    type="text"
                    required
                    placeholder="王小明"
                    className="w-full border bg-transparent px-4 py-2.5 outline-none focus:ring-2"
                    style={{
                      borderColor: 'color-mix(in srgb, var(--cms-text) 18%, transparent)',
                      borderRadius: 'var(--cms-radius-btn)',
                    }}
                  />
                </label>
                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium">聯絡信箱</span>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    className="w-full border bg-transparent px-4 py-2.5 outline-none focus:ring-2"
                    style={{
                      borderColor: 'color-mix(in srgb, var(--cms-text) 18%, transparent)',
                      borderRadius: 'var(--cms-radius-btn)',
                    }}
                  />
                </label>
              </div>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">詢問內容</span>
                <textarea
                  rows={4}
                  required
                  placeholder="請告訴我們您的需求或想預約的時間..."
                  className="w-full resize-none border bg-transparent px-4 py-2.5 outline-none focus:ring-2"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--cms-text) 18%, transparent)',
                    borderRadius: 'var(--cms-radius-btn)',
                  }}
                />
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 @2xl:w-auto"
                style={{
                  backgroundColor: 'var(--cms-primary)',
                  borderRadius: 'var(--cms-radius-btn)',
                }}
              >
                {ctaText}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
