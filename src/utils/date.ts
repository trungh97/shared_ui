import {
  format,
  isThisYear,
  isValid,
  isToday,
  isYesterday,
  Locale,
  parseISO,
} from 'date-fns';

/**
 * Formats an ISO 8601 date string:
 * - If the date is today, returns 'HH:mm'
 * - Otherwise, returns 'EEEE, MMM d'
 * @param isoString ISO 8601 date string
 * @param locale date-fns locale for day and month names. Defaults to English
 */
export function formatChatDate(isoString: string, locale?: Locale): string {
  const date = parseISO(isoString);
  if (isToday(date)) {
    return format(date, 'HH:mm', { locale });
  }
  return format(date, 'EEEE, MMM d', { locale });
}

export interface DayLabelOptions {
  /** date-fns locale for day and month names. Defaults to English. */
  locale?: Locale;
  /** Word for today. Defaults to "Today". */
  todayLabel?: string;
  /** Word for yesterday. Defaults to "Yesterday". */
  yesterdayLabel?: string;
}

/**
 * The label of a day separator: "Today", "Yesterday", then `EEEE, MMM d` within the current year
 * and `MMM d, yyyy` before it. An invalid date gives an empty label.
 * @param date ISO 8601 date string or a Date
 */
export function formatDayLabel(
  date: string | Date,
  {
    locale,
    todayLabel = 'Today',
    yesterdayLabel = 'Yesterday',
  }: DayLabelOptions = {},
): string {
  const day = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(day)) return '';
  if (isToday(day)) return todayLabel;
  if (isYesterday(day)) return yesterdayLabel;
  if (isThisYear(day)) return format(day, 'EEEE, MMM d', { locale });
  return format(day, 'MMM d, yyyy', { locale });
}
