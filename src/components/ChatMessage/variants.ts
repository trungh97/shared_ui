import { cva } from 'class-variance-authority';

/**
 * One message row (`pl-msg`): sent rows are mirrored. A row that starts a group sits `space-4`
 * below the previous group; the rest of the group follows 2px below.
 */
export const messageRowVariants = cva('flex min-w-0 items-end gap-2 px-4', {
  variants: {
    type: {
      received: 'flex-row',
      sent: 'flex-row-reverse',
    },
    position: {
      single: 'pt-4',
      start: 'pt-4',
      middle: 'pt-0.5',
      end: 'pt-0.5',
    },
  },
  defaultVariants: { type: 'received', position: 'single' },
});

/** The column beside the avatar slot (`pl-msg__stack`): meta, bubble and status. */
export const messageStackVariants = cva(
  'flex min-w-0 max-w-bubble flex-col gap-0.5',
  {
    variants: {
      type: {
        received: 'items-start',
        sent: 'items-end',
      },
    },
    defaultVariants: { type: 'received' },
  },
);

/**
 * A bubble (`pl-bubble`). Every corner is `radius-lg` except on the sender's side: the bottom one
 * is always squared, and the top one too once the bubble follows another of the same group.
 */
export const bubbleVariants = cva(
  'm-0 max-w-full break-words rounded-parley-lg px-3 py-2 font-sans text-body',
  {
    variants: {
      type: {
        received: 'rounded-bl-parley-xs bg-bubble-in text-ink',
        sent: 'rounded-br-parley-xs bg-bubble-out text-on-bubble-out',
      },
      position: {
        single: '',
        start: '',
        middle: '',
        end: '',
      },
    },
    compoundVariants: [
      {
        type: 'received',
        position: 'middle',
        className: 'rounded-tl-parley-xs',
      },
      { type: 'received', position: 'end', className: 'rounded-tl-parley-xs' },
      { type: 'sent', position: 'middle', className: 'rounded-tr-parley-xs' },
      { type: 'sent', position: 'end', className: 'rounded-tr-parley-xs' },
    ],
    defaultVariants: { type: 'received', position: 'single' },
  },
);

/** The status line under a message (`pl-msg__status`). */
export const statusVariants = cva(
  'flex items-center gap-1 px-1 pt-0.5 font-sans text-meta',
  {
    variants: {
      error: {
        false: 'text-ink-subtle',
        true: 'text-danger-text',
      },
    },
    defaultVariants: { error: false },
  },
);

/** The Retry action: a text button with the Parley keyboard focus ring. */
export const retryButtonClassName =
  'cursor-pointer border-0 bg-transparent p-0 font-semibold text-current underline focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
