import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';

export interface UnreadSeparatorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The label between the rules, also the separator's name. Defaults to "New". */
  label?: string;
}

const RULE = 'h-0.5 flex-1 rounded-parley-full bg-accent';

/**
 * Parley unread separator (`pl-unread-sep`): marks where unread messages start, with a Marigold
 * label between two rules. The app removes it once the messages are seen.
 */
export const UnreadSeparator = forwardRef<HTMLDivElement, UnreadSeparatorProps>(
  ({ label = 'New', className, ...props }, ref) => (
    <div
      ref={ref}
      role="separator"
      aria-label={label}
      className={cn(
        'flex items-center gap-3 px-4 pt-4 font-sans text-overline uppercase text-warning-text',
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={RULE} />
      <span>{label}</span>
      <span aria-hidden="true" className={RULE} />
    </div>
  ),
);

UnreadSeparator.displayName = 'UnreadSeparator';

export default UnreadSeparator;
