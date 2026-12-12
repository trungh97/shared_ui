import { vi } from 'date-fns/locale';
import { format } from 'date-fns';
import { formatChatDate, formatDayLabel } from '../date';

describe('formatChatDate', () => {
  it('should format today as HH:mm', () => {
    const now = new Date();
    const iso = now.toISOString();
    const formatted = formatChatDate(iso);
    // The result should be HH:mm
    expect(formatted).toMatch(/^\d{2}:\d{2}$/);
  });

  it('should format previous day as EEEE, MMM d', () => {
    const date = new Date('2023-01-01T12:34:56Z');
    const formatted = formatChatDate(date.toISOString());
    // The result should be like 'Sunday, Jan 1'
    expect(formatted).toMatch(/\w+, \w+ \d{1,2}/);
  });

  it('should format previous day with the given locale', () => {
    const formatted = formatChatDate('2023-01-01T12:00:00Z', vi);
    expect(formatted).toMatch(/^Chủ Nhật, thg 1 1$/);
  });
});

describe('formatDayLabel', () => {
  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 12, 15, 0));
  });
  afterAll(() => jest.useRealTimers());

  it('says Today and Yesterday', () => {
    expect(formatDayLabel(new Date(2026, 11, 12, 0, 1))).toBe('Today');
    expect(formatDayLabel(new Date(2026, 11, 11, 23, 59))).toBe('Yesterday');
  });

  it('gives an empty label for an invalid date', () => {
    expect(formatDayLabel('not a date')).toBe('');
  });

  it('accepts an ISO string', () => {
    expect(formatDayLabel(new Date(2026, 11, 12, 9).toISOString())).toBe(
      'Today',
    );
  });

  it('shows weekday and date within the current year', () => {
    expect(formatDayLabel(new Date(2026, 10, 3))).toBe('Tuesday, Nov 3');
  });

  it('adds the year before the current year', () => {
    expect(formatDayLabel(new Date(2025, 0, 1))).toBe('Jan 1, 2025');
  });

  it('uses the locale and the overridden words', () => {
    const options = {
      locale: vi,
      todayLabel: 'Hôm nay',
      yesterdayLabel: 'Hôm qua',
    };
    expect(formatDayLabel(new Date(2026, 11, 12), options)).toBe('Hôm nay');
    expect(formatDayLabel(new Date(2026, 11, 11), options)).toBe('Hôm qua');
    expect(formatDayLabel(new Date(2026, 10, 3), options)).toBe(
      format(new Date(2026, 10, 3), 'EEEE, MMM d', { locale: vi }),
    );
    expect(formatDayLabel(new Date(2025, 0, 1), options)).toBe(
      format(new Date(2025, 0, 1), 'MMM d, yyyy', { locale: vi }),
    );
  });
});
