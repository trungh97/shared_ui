import { cva } from 'class-variance-authority';

/** The Parley banner (`pl-banner`): a full-width row in the tone's soft colours. */
export const bannerVariants = cva(
  'flex min-h-9 w-full items-center gap-2.5 px-4 py-2 text-caption font-medium',
  {
    variants: {
      tone: {
        warning: 'bg-warning-soft text-warning-text',
        danger: 'bg-danger-soft text-danger-text',
        success: 'bg-success-soft text-success-text',
      },
    },
    defaultVariants: { tone: 'warning' },
  },
);

/** The action (`pl-banner__action`): bold, underlined text in the banner's colour, on the right. */
export const bannerActionClasses = [
  'ml-auto flex-none cursor-pointer border-0 bg-transparent p-0 font-bold text-current underline',
  'focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
].join(' ');
