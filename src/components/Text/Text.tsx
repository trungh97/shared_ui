import React, {
  forwardRef,
  type ComponentPropsWithRef,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ForwardedRef,
  type ReactElement,
} from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@utils/cn';
import type { TextColor, TextVariant } from './types';

/**
 * Parley type classes. `text-<style>` sets size, line height, weight and letter spacing from the
 * tokens (see `tailwind.config.js`); the family, case and numerals are set here.
 */
export const textVariants = cva('m-0', {
  variants: {
    variant: {
      display: 'font-display text-display',
      'title-lg': 'font-display text-title-lg',
      title: 'font-display text-title',
      heading: 'font-sans text-heading',
      body: 'font-sans text-body',
      'body-strong': 'font-sans text-body-strong',
      label: 'font-sans text-label',
      caption: 'font-sans text-caption',
      meta: 'font-sans text-meta tabular-nums',
      overline: 'font-sans text-overline uppercase',
    } satisfies Record<TextVariant, string>,
    color: {
      ink: 'text-ink',
      'ink-muted': 'text-ink-muted',
      'ink-subtle': 'text-ink-subtle',
      'brand-text': 'text-brand-text',
      'danger-text': 'text-danger-text',
    } satisfies Record<TextColor, string>,
  },
  defaultVariants: {
    variant: 'body',
    color: 'ink',
  },
});

type TextOwnProps<T extends ElementType> = {
  /** The element to render; the look stays the same. Defaults to `p`. */
  as?: T;
  /** The Parley type style. Defaults to `body`. */
  variant?: TextVariant;
  /** The text colour token. Defaults to `ink`. */
  color?: TextColor;
};

export type TextProps<T extends ElementType = 'p'> = TextOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof TextOwnProps<T>>;

type TextComponent = (<T extends ElementType = 'p'>(
  props: TextProps<T> & { ref?: ComponentPropsWithRef<T>['ref'] },
) => ReactElement | null) & { displayName?: string };

const TextRender = (
  { as, variant, color, className, ...props }: TextProps<ElementType>,
  ref: ForwardedRef<Element>,
) => {
  const Component: ElementType = as ?? 'p';
  return (
    <Component
      ref={ref}
      className={cn(textVariants({ variant, color }), className)}
      {...props}
    />
  );
};

/** Text in one of the Parley type styles and colours, on any element. */
const Text = forwardRef(TextRender) as unknown as TextComponent;
Text.displayName = 'Text';

export default Text;
