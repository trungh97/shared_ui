import { formatDayLabel } from '@utils/date';
import { Locale } from 'date-fns';
import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';

export interface DaySeparatorProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** The day to label (ISO 8601 string or Date): "Today", "Yesterday", or the date. */
  date?: string | Date;
  /** date-fns locale used to format an older date. Defaults to English. */
  locale?: Locale;
  /** Word for today. Defaults to "Today". */
  todayLabel?: string;
  /** Word for yesterday. Defaults to "Yesterday". */
  yesterdayLabel?: string;
  /**
   * Replaces the whole label. Pass plain text, which also names the separator; for anything
   * else, pass an `aria-label` too.
   */
  children?: React.ReactNode;
}

/** Parley day separator (`pl-daysep`): a centred overline label between days of a thread. */
export const DaySeparator = forwardRef<HTMLDivElement, DaySeparatorProps>(
  (
    { date, locale, todayLabel, yesterdayLabel, children, className, ...props },
    ref,
  ) => {
    const label =
      children ??
      (date !== undefined
        ? formatDayLabel(date, { locale, todayLabel, yesterdayLabel })
        : null);

    // Nothing to announce or show: no separator (an unnamed one would confuse screen readers).
    if (label === null || label === '') return null;

    return (
      <div
        ref={ref}
        role="separator"
        aria-label={typeof label === 'string' ? label : undefined}
        // A caller's aria-label (in props) wins.
        className={cn(
          'self-center px-4 pt-4 text-center font-sans text-overline uppercase text-ink-subtle',
          className,
        )}
        {...props}
      >
        {label}
      </div>
    );
  },
);

DaySeparator.displayName = 'DaySeparator';

export default DaySeparator;
