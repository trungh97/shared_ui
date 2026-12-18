import { cva } from 'class-variance-authority';

/** A Parley menu item (`pl-menu__item`): a 36px row, `fill` on hover, the 2px focus ring. */
export const menuItemVariants = cva(
  [
    'flex h-9 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-parley-sm border-0 bg-transparent px-2.5 text-left text-label',
    'hover:bg-fill',
    'focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
  ],
  {
    variants: {
      tone: {
        default: 'text-ink',
        danger: 'text-danger-text',
      },
    },
    defaultVariants: { tone: 'default' },
  },
);

/** The item's icon box: `icon-md`, `ink-muted`, or `danger-text` on a danger item. */
export const menuItemIconVariants = cva(
  'inline-flex h-icon-md w-icon-md shrink-0 items-center justify-center *:h-icon-md *:w-icon-md',
  {
    variants: {
      tone: {
        default: 'text-ink-muted',
        danger: 'text-danger-text',
      },
    },
    defaultVariants: { tone: 'default' },
  },
);

/** The trailing value (`pl-menu__value`). */
export const menuItemValueClasses = 'ml-auto font-normal text-ink-subtle';

/** The Menu panel's own layout; the surface comes from Popover's `floatingSurfaceClasses`. */
export const menuPanelClasses = 'flex min-w-menu flex-col p-1.5';

/** `pl-menu__sep`: a 1px `border` line, 6px above and below, 4px in from the sides. */
export const menuSeparatorClasses = 'mx-1 my-1.5 h-px shrink-0 bg-border';

/** `pl-menu__head`: an optional row above the items (an avatar with name and email). */
export const menuHeaderClasses = 'flex items-center gap-2.5 px-2.5 py-2';
