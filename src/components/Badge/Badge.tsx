import { cva } from 'class-variance-authority';
import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';
import type { BadgeVariant } from './types';

/** Parley's `pl-badge`: a pill for counts, a 10px circle for the dot. */
export const badgeVariants = cva(
  'inline-flex shrink-0 items-center justify-center rounded-parley-full font-sans tabular-nums',
  {
    variants: {
      variant: {
        count: 'h-5 min-w-5 bg-accent px-1.5 text-badge text-on-accent',
        muted: 'h-5 min-w-5 bg-fill-hover px-1.5 text-badge text-ink-muted',
        dot: 'size-2.5 min-w-2.5 bg-accent p-0',
      },
    },
    defaultVariants: { variant: 'count' },
  },
);

/** Counts above this show as "99+". */
const BADGE_MAX = 99;

/** The accessible name of the dot when the caller gives no `aria-label`. */
const DEFAULT_DOT_LABEL = 'Unread';

type BadgeBaseProps = Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  'children' | 'content'
>;

export interface BadgeCountProps extends BadgeBaseProps {
  /**
   * `count` (default) is on `accent` and calls for attention; `muted` is for a muted conversation.
   * Name it with `aria-label` or `aria-labelledby` to replace the shown number.
   */
  variant?: Exclude<BadgeVariant, 'dot'>;
  /** The number to show: 1–99 as is, "99+" above 99. 0, negative or not a number → nothing renders. */
  count: number;
}

export interface BadgeDotProps extends BadgeBaseProps {
  /** A small "something new" dot with no number. It is named "Unread" unless `aria-label` is given. */
  variant: Extract<BadgeVariant, 'dot'>;
  count?: never;
}

export type BadgeProps = BadgeCountProps | BadgeDotProps;

/**
 * Parley badge: counts what is waiting for the user (unread messages, mentions). Not interactive;
 * place it inside the control it belongs to.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'count', count, className, ...props }, ref) => {
    if (variant === 'dot') {
      return (
        <span
          ref={ref}
          role="img"
          aria-label={DEFAULT_DOT_LABEL}
          {...props}
          className={cn(badgeVariants({ variant: 'dot' }), className)}
        />
      );
    }

    if (typeof count !== 'number' || !Number.isFinite(count) || count <= 0) {
      return null;
    }

    return (
      <span
        ref={ref}
        role={
          props['aria-label'] || props['aria-labelledby'] ? 'img' : undefined
        }
        {...props}
        className={cn(badgeVariants({ variant }), className)}
      >
        {count > BADGE_MAX ? `${BADGE_MAX}+` : count}
      </span>
    );
  },
);

Badge.displayName = 'Badge';

export default Badge;
