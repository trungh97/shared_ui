import { cva } from 'class-variance-authority';
import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';
import type { TagTone } from './types';

/** Parley's `pl-tag`. */
export const tagVariants = cva(
  'inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-parley-full px-2.5 font-sans text-meta font-medium leading-none',
  {
    variants: {
      tone: {
        neutral: 'bg-fill text-ink-muted',
        brand: 'bg-brand-soft text-brand-text',
        success: 'bg-success-soft text-success-text',
        warning: 'bg-warning-soft text-warning-text',
        danger: 'bg-danger-soft text-danger-text',
      } satisfies Record<TagTone, string>,
    },
    defaultVariants: { tone: 'neutral' },
  },
);

export interface TagProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'content' | 'color'> {
  /** neutral (default) · brand · success · warning · danger. */
  tone?: TagTone;
  /**
   * A leading dot in the text colour, for presence and delivery states (default). `false` gives the
   * plain tag, for roles like "Admin".
   */
  dot?: boolean;
}

/**
 * Parley tag: labels a state or a role in one or two words, in sentence case. Not a button.
 */
export const Tag = forwardRef<HTMLSpanElement, TagProps>(
  ({ tone = 'neutral', dot = true, className, children, ...props }, ref) => (
    <span ref={ref} {...props} className={cn(tagVariants({ tone }), className)}>
      {dot && (
        <span
          aria-hidden="true"
          data-tag-dot=""
          className="size-1.5 shrink-0 rounded-parley-full bg-current"
        />
      )}
      {children}
    </span>
  ),
);

Tag.displayName = 'Tag';

export default Tag;
