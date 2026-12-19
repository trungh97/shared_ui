import { cva } from 'class-variance-authority';

/**
 * The full-screen backdrop: Parley's `scrim`, stacked at `z-modal`. It centres a dialog and
 * attaches a sheet to the bottom edge.
 */
export const dialogOverlayVariants = cva(
  'z-modal flex justify-center bg-scrim',
  {
    variants: {
      presentation: {
        dialog: 'items-center p-4',
        sheet: 'items-end',
      },
    },
    defaultVariants: { presentation: 'dialog' },
  },
);

/**
 * The panel.
 * - `dialog` (`pl-dialog`): up to 420px wide (560px for task dialogs), 24px padding, 16px gap,
 *   `radius-xl`.
 * - `sheet` (`pl-sheet`): full width, padding 8px top, 16px sides and 24px bottom, 12px gap,
 *   `radius-xl` on the top corners only.
 *
 * Both use `surface-raised` and the large Parley shadow.
 */
export const dialogPanelVariants = cva(
  'flex max-h-full w-full flex-col bg-surface-raised text-ink shadow-parley-lg',
  {
    variants: {
      presentation: {
        dialog: 'gap-4 rounded-parley-xl p-6',
        sheet: 'gap-3 rounded-t-parley-xl px-4 pb-6 pt-2',
      },
      size: {
        default: '',
        wide: '',
      },
    },
    compoundVariants: [
      { presentation: 'dialog', size: 'default', className: 'max-w-dialog' },
      { presentation: 'dialog', size: 'wide', className: 'max-w-dialog-wide' },
    ],
    defaultVariants: { presentation: 'dialog', size: 'default' },
  },
);

/** The sheet's grip (`pl-sheet__grip`): 36×4px, `border-strong`, centred. */
export const dialogGripClasses =
  'h-1 w-9 shrink-0 self-center rounded-grip bg-border-strong';

/** The title (`pl-dialog__title`): Parley's `title` style in the display face. */
export const dialogTitleClasses = 'm-0 font-display text-title text-ink';

/** The body (`pl-dialog__text`): `body` in `ink-muted`; it scrolls when the content is tall. */
export const dialogBodyClasses =
  'min-h-0 flex-1 overflow-y-auto text-body text-ink-muted';

/**
 * The actions footer (`pl-dialog__actions`): end-aligned with an 8px gap in a dialog; stacked in
 * a sheet, in reverse so that the main action (passed last) is on top.
 */
export const dialogActionsVariants = cva('flex gap-2', {
  variants: {
    presentation: {
      dialog: 'justify-end',
      sheet: 'flex-col-reverse',
    },
  },
  defaultVariants: { presentation: 'dialog' },
});
