import { cva } from 'class-variance-authority';

/** The full-screen backdrop: Parley's `scrim`, stacked at `z-modal`. */
export const dialogOverlayClasses =
  'z-modal flex items-center justify-center bg-scrim p-4';

/**
 * The panel (`pl-dialog`): up to 420px wide (560px for task dialogs), 24px padding, 16px gap,
 * `radius-xl`, `surface-raised` and the large Parley shadow.
 */
export const dialogPanelVariants = cva(
  'flex max-h-full w-full flex-col gap-4 rounded-parley-xl bg-surface-raised p-6 text-ink shadow-parley-lg',
  {
    variants: {
      size: {
        default: 'max-w-dialog',
        wide: 'max-w-dialog-wide',
      },
    },
    defaultVariants: { size: 'default' },
  },
);

/** The title (`pl-dialog__title`): Parley's `title` style in the display face. */
export const dialogTitleClasses = 'm-0 font-display text-title text-ink';

/** The body (`pl-dialog__text`): `body` in `ink-muted`; it scrolls when the content is tall. */
export const dialogBodyClasses =
  'min-h-0 flex-1 overflow-y-auto text-body text-ink-muted';

/** The actions footer (`pl-dialog__actions`): end-aligned with an 8px gap. */
export const dialogActionsClasses = 'flex justify-end gap-2';
