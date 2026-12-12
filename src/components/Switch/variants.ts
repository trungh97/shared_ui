import { cva } from 'class-variance-authority';

/** The Parley switch track (`pl-switch`): a 44×26 pill, `border-strong` off and `brand` on. */
export const switchTrackVariants = cva(
  [
    'relative inline-flex h-6.5 w-11 shrink-0 cursor-pointer rounded-parley-full border-0 p-0',
    'transition-colors duration-120 motion-reduce:transition-none',
    'focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    'disabled:cursor-not-allowed disabled:opacity-45',
  ],
  {
    variants: {
      checked: {
        true: 'bg-brand',
        false: 'bg-border-strong',
      },
    },
    defaultVariants: { checked: false },
  },
);

/** The 20px knob, inset 3px; it moves 18px right when on, so position carries the state too. */
export const switchKnobVariants = cva(
  [
    'pointer-events-none absolute left-0.75 top-0.75 h-5 w-5 rounded-parley-full bg-on-brand',
    'transition-transform duration-120 motion-reduce:transition-none',
  ],
  {
    variants: {
      checked: {
        true: 'translate-x-4.5',
        false: 'translate-x-0',
      },
    },
    defaultVariants: { checked: false },
  },
);
