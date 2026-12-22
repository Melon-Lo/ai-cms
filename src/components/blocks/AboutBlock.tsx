'use client';

import type { AboutBlock as AboutBlockType } from '@/lib/schemas/blocks';

import { EditableImage } from './EditableImage';
import { EditableText, ItemAddButton, ItemRemoveButton, useItemDrag } from './EditableText';

const NEW_ABOUT_ITEM = {
  label: 'NEW',
  title: '新里程碑標題',
  content: '點擊此處編輯詳細說明內容。',
};

type AboutBlockProps = Pick<AboutBlockType, 'id' | 'variant' | 'props'>;

export function AboutBlock({ id, variant, props }: AboutBlockProps) {
  const { heading, description, items } = props;
  const { getDragProps, getDragClassName } = useItemDrag(id, 'props.items');

  if (variant === 'story-timeline') {
    return (
      <section
        id={id}
        className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-surface)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-10 max-w-2xl @2xl:mb-14">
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
            <p
              className="mt-3 text-sm leading-relaxed @2xl:mt-4 @2xl:text-lg"
              style={{ color: 'var(--cms-muted)' }}
            >
              <EditableText blockId={id} path="props.description" value={description} multiline />
            </p>
          </div>

          <div
            className="relative space-y-8 border-l-2 pl-6 @2xl:space-y-10 @2xl:pl-10"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-primary) 28%, transparent)',
            }}
          >
            {items.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                {...getDragProps(idx)}
                className={`group/item relative pr-10 rounded-lg transition-all ${getDragClassName(idx)}`}
              >
                <ItemRemoveButton
                  blockId={id}
                  arrayPath="props.items"
                  index={idx}
                  label="刪除此里程碑"
                  className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                />
                <span
                  className="absolute -left-[33px] top-1.5 h-3.5 w-3.5 rounded-full border-2 @2xl:-left-[49px]"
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
                    <EditableText
                      blockId={id}
                      path={`props.items.${idx}.label`}
                      value={item.label}
                    />
                  </p>
                ) : null}
                <h3
                  className="mt-1 text-lg font-semibold @2xl:text-xl"
                  style={{ fontFamily: 'var(--cms-font-heading)' }}
                >
                  <EditableText blockId={id} path={`props.items.${idx}.title`} value={item.title} />
                </h3>
                <p
                  className="mt-2 max-w-2xl text-sm leading-relaxed @2xl:text-base"
                  style={{ color: 'var(--cms-muted)' }}
                >
                  <EditableText
                    blockId={id}
                    path={`props.items.${idx}.content`}
                    value={item.content}
                    multiline
                  />
                </p>
              </div>
            ))}
            <div className="pt-2">
              <ItemAddButton
                blockId={id}
                arrayPath="props.items"
                newItem={NEW_ABOUT_ITEM}
                label="新增里程碑"
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'image-text-alternating') {
    return (
      <section
        id={id}
        className="w-full px-5 py-14 @2xl:px-10 @2xl:py-20 @5xl:px-16 @5xl:py-24"
        style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
      >
        <div className="mx-auto w-full max-w-6xl space-y-12 @2xl:space-y-16">
          <div className="mx-auto max-w-2xl text-center">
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
            <p
              className="mt-3 text-sm leading-relaxed @2xl:mt-4 @2xl:text-lg"
              style={{ color: 'var(--cms-muted)' }}
            >
              <EditableText blockId={id} path="props.description" value={description} multiline />
            </p>
          </div>

          <div className="space-y-12 @2xl:space-y-16">
            {items.map((item, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <div
                  key={`${item.title}-${idx}`}
                  {...getDragProps(idx)}
                  className={`group/item relative grid grid-cols-1 items-center gap-6 rounded-xl transition-all @5xl:grid-cols-2 @5xl:gap-14 ${getDragClassName(idx)}`}
                >
                  <ItemRemoveButton
                    blockId={id}
                    arrayPath="props.items"
                    index={idx}
                    label="刪除此項目"
                    className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                  />
                  <div
                    className={`aspect-[4/3] w-full overflow-hidden border ${
                      reversed ? '@5xl:order-2' : ''
                    }`}
                    style={{
                      backgroundColor: 'var(--cms-surface)',
                      borderColor: 'color-mix(in srgb, var(--cms-text) 10%, transparent)',
                      borderRadius: 'var(--cms-radius-card)',
                    }}
                  >
                    <EditableImage
                      blockId={id}
                      path={`props.items.${idx}.imageUrl`}
                      src={item.imageUrl}
                      alt={item.title}
                    >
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
                    </EditableImage>
                  </div>

                  <div className={`space-y-3 @2xl:space-y-4 ${reversed ? '@5xl:order-1' : ''}`}>
                    {item.label ? (
                      <span
                        className="inline-block text-xs font-bold tracking-[0.18em] uppercase"
                        style={{ color: 'var(--cms-accent)' }}
                      >
                        <EditableText
                          blockId={id}
                          path={`props.items.${idx}.label`}
                          value={item.label}
                        />
                      </span>
                    ) : null}
                    <h3
                      className="text-xl leading-snug @2xl:text-3xl"
                      style={{
                        fontFamily: 'var(--cms-font-heading)',
                        fontWeight: 'var(--cms-heading-weight)',
                      }}
                    >
                      <EditableText
                        blockId={id}
                        path={`props.items.${idx}.title`}
                        value={item.title}
                      />
                    </h3>
                    <p
                      className="text-sm leading-relaxed @2xl:text-base"
                      style={{ color: 'var(--cms-muted)' }}
                    >
                      <EditableText
                        blockId={id}
                        path={`props.items.${idx}.content`}
                        value={item.content}
                        multiline
                      />
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-center pt-2">
            <ItemAddButton
              blockId={id}
              arrayPath="props.items"
              newItem={NEW_ABOUT_ITEM}
              label="新增圖文項目"
            />
          </div>
        </div>
      </section>
    );
  }

  // statement-large
  return (
    <section
      id={id}
      className="w-full px-5 py-16 @2xl:px-10 @2xl:py-24 @5xl:px-16 @5xl:py-32"
      style={{ backgroundColor: 'var(--cms-bg)', color: 'var(--cms-text)' }}
    >
      <div className="mx-auto w-full max-w-5xl">
        <p
          className="text-xs font-bold tracking-[0.22em] uppercase"
          style={{ color: 'var(--cms-accent)' }}
        >
          <EditableText blockId={id} path="props.heading" value={heading} />
        </p>
        <blockquote
          className="mt-5 text-xl leading-[1.45] @2xl:mt-6 @2xl:text-4xl @5xl:text-[2.75rem]"
          style={{
            fontFamily: 'var(--cms-font-heading)',
            fontWeight: 'var(--cms-heading-weight)',
            letterSpacing: 'var(--cms-heading-tracking)',
          }}
        >
          「<EditableText blockId={id} path="props.description" value={description} multiline />」
        </blockquote>

        {items.length > 0 ? (
          <div
            className="mt-10 grid grid-cols-1 gap-6 border-t pt-8 @2xl:mt-14 @2xl:grid-cols-3 @2xl:gap-8 @2xl:pt-10"
            style={{
              borderColor: 'color-mix(in srgb, var(--cms-text) 12%, transparent)',
            }}
          >
            {items.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                {...getDragProps(idx)}
                className={`group/item relative space-y-2 rounded-lg pr-8 transition-all ${getDragClassName(idx)}`}
              >
                <ItemRemoveButton
                  blockId={id}
                  arrayPath="props.items"
                  index={idx}
                  label="刪除此項目"
                  className="absolute right-0 top-0 z-20 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                />
                {item.label ? (
                  <p
                    className="text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--cms-accent)' }}
                  >
                    <EditableText
                      blockId={id}
                      path={`props.items.${idx}.label`}
                      value={item.label}
                    />
                  </p>
                ) : null}
                <h3 className="text-base font-semibold">
                  <EditableText blockId={id} path={`props.items.${idx}.title`} value={item.title} />
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--cms-muted)' }}>
                  <EditableText
                    blockId={id}
                    path={`props.items.${idx}.content`}
                    value={item.content}
                    multiline
                  />
                </p>
              </div>
            ))}
          </div>
        ) : null}
        <div className="mt-8">
          <ItemAddButton
            blockId={id}
            arrayPath="props.items"
            newItem={NEW_ABOUT_ITEM}
            label="新增重點項目"
          />
        </div>
      </div>
    </section>
  );
}
