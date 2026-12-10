import { cva } from 'class-variance-authority';

/**
 * The Parley avatar box (`pl-avatar`): size × shape × tint. `leading-none` follows each text size,
 * because tailwind-merge drops a line height that comes before a font size.
 */
export const avatarVariants = cva(
  'relative inline-flex shrink-0 select-none items-center justify-center font-sans font-semibold',
  {
    variants: {
      size: {
        xs: 'size-avatar-xs text-avatar-xs leading-none',
        sm: 'size-avatar-sm text-xs leading-none',
        md: 'size-avatar-md text-sm leading-none',
        lg: 'size-avatar-lg text-lg leading-none',
        // tracking-normal: Parley's xl avatar keeps normal letter spacing, unlike text-display.
        xl: 'size-avatar-xl font-display text-display font-bold leading-none tracking-normal',
      },
      shape: {
        person: 'rounded-parley-full',
        group: 'rounded-parley-md',
      },
      tint: {
        brand: 'bg-brand-soft text-brand-text',
        amber: 'bg-warning-soft text-warning-text',
        green: 'bg-success-soft text-success-text',
        rose: 'bg-danger-soft text-danger-text',
      },
    },
    compoundVariants: [
      { size: 'xl', shape: 'group', className: 'rounded-parley-xl' },
    ],
    defaultVariants: { size: 'md', shape: 'person', tint: 'brand' },
  },
);

/** The image inside the box: cropped to the same shape (the box can't clip; the dot overhangs). */
export const avatarImageVariants = cva('size-full object-cover', {
  variants: {
    shape: {
      person: 'rounded-parley-full',
      group: 'rounded-parley-md',
    },
    xl: { true: '', false: '' },
  },
  compoundVariants: [
    { shape: 'group', xl: true, className: 'rounded-parley-xl' },
  ],
  defaultVariants: { shape: 'person', xl: false },
});

/** The presence dot: 12px with a 2px surface border; 18px with a 3px border at xl. */
export const presenceVariants = cva(
  'absolute rounded-parley-full border-surface',
  {
    variants: {
      presence: {
        online: 'bg-success',
        away: 'bg-warning',
        offline: 'bg-surface ring-2 ring-inset ring-ink-subtle',
      },
      xl: {
        true: 'bottom-1 right-1 size-4.5 border-3',
        false: '-bottom-px -right-px size-3 border-2',
      },
    },
    defaultVariants: { xl: false },
  },
);
