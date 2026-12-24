'use client';

import { type CSSProperties, type FormEvent, useState } from 'react';

import { ArrowRight, CheckCircle2 } from 'lucide-react';

import type { ContactBlock as ContactBlockType } from '@/lib/schemas/blocks';
import { getContrastTextColor, getSafeHref, getTextSpacingProps } from '@/lib/utils/theme-vars';

import { EditableIcon } from './EditableIcon';
import { EditableLink, EditableText, useInlineEdit } from './EditableText';
import { ScrollReveal } from './ScrollReveal';
import {
  getBackgroundOverlayState,
  getVerticalAlignClass,
  SectionBackground,
} from './SectionBackground';

type ContactBlockProps = Pick<ContactBlockType, 'id' | 'variant' | 'props'>;

export function ContactBlock({ id, variant, props }: ContactBlockProps) {
  const {
    heading,
    showHeading,
    description,
    showDescription,
    showContactInfo,
    showCta,
    showCtaArrow,
    headerAlign,
    verticalAlign,
    ctaBgColor,
    buttonRadius,
    bgColor,
    bgImageUrl,
    showOverlay,
    overlayColor,
    overlayOpacity,
    accentColor,
    cardRadius,
    lineHeight,
    letterSpacing,
    textStyles,
    enableAnimation,
    animationType,
    email,
    emailIcon,
    phone,
    phoneIcon,
    address,
    addressIcon,
    ctaText,
    nameLabel = '您的姓名',
    emailLabel = '聯絡信箱',
    messageLabel = '詢問內容',
  } = props;
  const [submitted, setSubmitted] = useState(false);
  const { enabled: isEditing } = useInlineEdit();

  const resolvedButtonRadius =
    buttonRadius !== undefined ? `${buttonRadius}px` : 'var(--cms-radius-btn)';
  const isHeadingVisible = showHeading !== false;
  const isDescriptionVisible = showDescription !== false;
  const isContactInfoVisible = showContactInfo !== false;
  const isCtaVisible = showCta !== false;
  const isCtaArrowVisible = showCtaArrow !== false;
  const textSpacing = getTextSpacingProps(lineHeight, letterSpacing, textStyles);
  const bg = getBackgroundOverlayState({
    bgColor,
    bgImageUrl,
    showOverlay,
    overlayColor,
    overlayOpacity,
  });
  const headerTextColor = bg.hasBgImage ? bg.resolvedTextColor : undefined;
  const headerMutedColor =
    bg.hasBgImage && bg.resolvedTextColor
      ? `color-mix(in srgb, ${bg.resolvedTextColor} 80%, transparent)`
      : 'var(--cms-muted)';
  const verticalAlignClass = getVerticalAlignClass(verticalAlign);

  const sectionVars = {
    ...(bgColor
      ? {
          backgroundColor: bgColor,
          color: getContrastTextColor(bgColor),
          '--cms-bg': bgColor,
          ...(!bg.hasBgImage
            ? {
                '--cms-text': getContrastTextColor(bgColor),
                '--cms-muted': `color-mix(in srgb, ${getContrastTextColor(bgColor)} 72%, transparent)`,
              }
            : {}),
        }
      : {}),
    ...(accentColor ? { '--cms-accent': accentColor } : {}),
    ...(cardRadius !== undefined ? { '--cms-radius-card': `${cardRadius}px` } : {}),
    ...textSpacing.cssVars,
  } as CSSProperties;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isEditing) return;
    setSubmitted(true);
  };

  if (variant === 'centered-cta') {
    const ctaHref = getSafeHref(props.ctaHref || (email ? `mailto:${email}` : '#contact'));
    const align = headerAlign ?? 'center';
    const alignClass =
      align === 'left'
        ? 'items-start text-left'
        : align === 'right'
          ? 'items-end text-right'
          : 'items-center text-center';
    const justifyClass =
      align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center';
    const resolvedTextColor = bg.hasBgImage
      ? (bg.resolvedTextColor ?? '#ffffff')
      : bgColor
        ? getContrastTextColor(bgColor)
        : '#ffffff';
    const resolvedCtaBg = ctaBgColor ?? 'var(--cms-accent)';
    const resolvedCtaColor = ctaBgColor ? getContrastTextColor(ctaBgColor) : '#ffffff';

    return (
      <section
        id={id}
        {...textSpacing.dataAttrs}
        className="relative w-full overflow-hidden px-5 py-16 @2xl:px-10 @2xl:py-24 @5xl:px-16 @5xl:py-28"
        style={{ backgroundColor: 'var(--cms-primary)', color: resolvedTextColor, ...sectionVars }}
      >
        <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
        <ScrollReveal
          enabled={Boolean(enableAnimation)}
          animation={animationType}
          className={`relative z-10 mx-auto flex w-full max-w-3xl flex-col ${alignClass}`}
        >
          {isHeadingVisible ? (
            <h2
              className="text-2xl leading-tight @2xl:text-4xl @5xl:text-5xl"
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
              }}
            >
              <EditableText blockId={id} path="props.heading" value={heading} />
            </h2>
          ) : null}
          {isDescriptionVisible ? (
            <p className="mt-4 max-w-xl text-sm leading-relaxed opacity-80 @2xl:mt-5 @2xl:text-lg">
              <EditableText blockId={id} path="props.description" value={description} multiline />
            </p>
          ) : null}
          {isCtaVisible ? (
            <div className={`mt-7 flex flex-wrap items-center gap-4 @2xl:mt-9 ${justifyClass}`}>
              <EditableLink
                blockId={id}
                href={ctaHref}
                hrefPath="props.ctaHref"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 @2xl:px-8 @2xl:py-4 @2xl:text-base"
                style={{
                  backgroundColor: resolvedCtaBg,
                  color: resolvedCtaColor,
                  borderRadius: resolvedButtonRadius,
                }}
              >
                <span data-cms-role="cta">
                  <EditableText blockId={id} path="props.ctaText" value={ctaText} />
                </span>
                {isCtaArrowVisible ? <ArrowRight className="h-4 w-4" /> : null}
              </EditableLink>
            </div>
          ) : null}
          {isContactInfoVisible && (email || phone || address) ? (
            <div
              className={`mt-8 flex flex-col gap-3 text-sm opacity-75 @2xl:mt-10 @2xl:flex-row @2xl:flex-wrap @2xl:gap-6 ${alignClass} ${justifyClass}`}
            >
              {email ? (
                <span className="break-all">
                  <EditableText blockId={id} path="props.email" value={email} />
                </span>
              ) : null}
              {phone ? (
                <span>
                  <EditableText blockId={id} path="props.phone" value={phone} />
                </span>
              ) : null}
              {address ? (
                <span>
                  <EditableText blockId={id} path="props.address" value={address} />
                </span>
              ) : null}
            </div>
          ) : null}
        </ScrollReveal>
      </section>
    );
  }

  // form-with-info
  const infoAlign = headerAlign ?? 'left';
  const infoTextClass =
    infoAlign === 'center' ? 'text-center' : infoAlign === 'right' ? 'text-right' : 'text-left';
  const resolvedSubmitBg = ctaBgColor ?? 'var(--cms-primary)';
  const resolvedSubmitColor = ctaBgColor ? getContrastTextColor(ctaBgColor) : '#ffffff';

  return (
    <section
      id={id}
      {...textSpacing.dataAttrs}
      className="relative w-full overflow-hidden px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
      style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)', ...sectionVars }}
    >
      <SectionBackground bgImageUrl={bgImageUrl} {...bg} />
      <div
        className={`relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 @5xl:grid-cols-12 @5xl:gap-12 ${verticalAlignClass}`}
      >
        <ScrollReveal
          enabled={Boolean(enableAnimation)}
          animation={animationType}
          className={`space-y-5 @5xl:col-span-5 @2xl:space-y-6 ${infoTextClass}`}
          style={headerTextColor ? { color: headerTextColor } : undefined}
        >
          {isHeadingVisible ? (
            <h2
              className="text-2xl leading-tight @2xl:text-4xl"
              style={{
                fontFamily: 'var(--cms-font-heading)',
                fontWeight: 'var(--cms-heading-weight)',
                letterSpacing: 'var(--cms-heading-tracking)',
              }}
            >
              <EditableText blockId={id} path="props.heading" value={heading} />
            </h2>
          ) : null}
          {isDescriptionVisible ? (
            <p
              className="text-sm leading-relaxed @2xl:text-base"
              style={{ color: headerMutedColor }}
            >
              <EditableText blockId={id} path="props.description" value={description} multiline />
            </p>
          ) : null}

          {isContactInfoVisible ? (
            <div className="space-y-3.5 pt-2 text-sm @2xl:space-y-4 @2xl:text-base">
              {email ? (
                <div className="flex items-center gap-3">
                  <EditableIcon
                    blockId={id}
                    path="props.emailIcon"
                    value={emailIcon}
                    defaultIcon="mail"
                    iconClassName="h-4 w-4"
                    className="flex h-9 w-9 shrink-0 items-center justify-center"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                      color: 'var(--cms-accent)',
                      borderRadius: 'var(--cms-radius-btn)',
                    }}
                  />
                  <EditableLink
                    blockId={id}
                    href={getSafeHref(`mailto:${email}`)}
                    hrefPath="props.email"
                    valueMode="email"
                    className="break-all hover:underline"
                  >
                    <EditableText blockId={id} path="props.email" value={email} />
                  </EditableLink>
                </div>
              ) : null}

              {phone ? (
                <div className="flex items-center gap-3">
                  <EditableIcon
                    blockId={id}
                    path="props.phoneIcon"
                    value={phoneIcon}
                    defaultIcon="phone"
                    iconClassName="h-4 w-4"
                    className="flex h-9 w-9 shrink-0 items-center justify-center"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                      color: 'var(--cms-accent)',
                      borderRadius: 'var(--cms-radius-btn)',
                    }}
                  />
                  <EditableLink
                    blockId={id}
                    href={getSafeHref(`tel:${phone}`)}
                    hrefPath="props.phone"
                    valueMode="phone"
                    className="hover:underline"
                  >
                    <EditableText blockId={id} path="props.phone" value={phone} />
                  </EditableLink>
                </div>
              ) : null}

              {address ? (
                <div className="flex items-start gap-3">
                  <EditableIcon
                    blockId={id}
                    path="props.addressIcon"
                    value={addressIcon}
                    defaultIcon="map-pin"
                    iconClassName="h-4 w-4"
                    className="flex h-9 w-9 shrink-0 items-center justify-center"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--cms-accent) 16%, transparent)',
                      color: 'var(--cms-accent)',
                      borderRadius: 'var(--cms-radius-btn)',
                    }}
                  />
                  <span className="pt-1">
                    <EditableText blockId={id} path="props.address" value={address} />
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}
        </ScrollReveal>

        <ScrollReveal
          enabled={Boolean(enableAnimation)}
          animation={animationType}
          delay={120}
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
                <div className="block space-y-1.5 text-sm">
                  <span className="block font-medium">
                    <EditableText blockId={id} path="props.nameLabel" value={nameLabel} />
                  </span>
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
                </div>
                <div className="block space-y-1.5 text-sm">
                  <span className="block font-medium">
                    <EditableText blockId={id} path="props.emailLabel" value={emailLabel} />
                  </span>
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
                </div>
              </div>
              <div className="block space-y-1.5 text-sm">
                <span className="block font-medium">
                  <EditableText blockId={id} path="props.messageLabel" value={messageLabel} />
                </span>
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
              </div>
              <button
                type={isEditing ? 'button' : 'submit'}
                onClick={isEditing ? (e) => e.preventDefault() : undefined}
                className="inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold transition-opacity hover:opacity-90 @2xl:w-auto"
                style={{
                  backgroundColor: resolvedSubmitBg,
                  color: resolvedSubmitColor,
                  borderRadius: resolvedButtonRadius,
                }}
              >
                <EditableText blockId={id} path="props.ctaText" value={ctaText} />
                {isCtaArrowVisible ? <ArrowRight className="h-4 w-4" /> : null}
              </button>
            </form>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
