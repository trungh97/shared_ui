import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'date-fns/locale';
import { DaySeparator, UnreadSeparator } from '../index';

describe('DaySeparator', () => {
  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 12, 15, 0));
  });
  afterAll(() => jest.useRealTimers());

  it.each([
    [new Date(2026, 11, 12, 8), 'Today'],
    [new Date(2026, 11, 11, 8), 'Yesterday'],
    [new Date(2026, 10, 3, 8), 'Tuesday, Nov 3'],
    [new Date(2025, 0, 1, 8), 'Jan 1, 2025'],
  ])('labels %s as %s and is a separator named by it', (date, label) => {
    render(<DaySeparator date={date} />);
    const sep = screen.getByRole('separator', { name: label });
    expect(sep).toHaveTextContent(label);
  });

  it('takes translated words and a locale', () => {
    const { rerender } = render(
      <DaySeparator
        date={new Date(2026, 11, 12)}
        todayLabel="Hôm nay"
        yesterdayLabel="Hôm qua"
        locale={vi}
      />,
    );
    expect(
      screen.getByRole('separator', { name: 'Hôm nay' }),
    ).toBeInTheDocument();
    rerender(
      <DaySeparator date={new Date(2026, 11, 11)} yesterdayLabel="Hôm qua" />,
    );
    expect(
      screen.getByRole('separator', { name: 'Hôm qua' }),
    ).toBeInTheDocument();
  });

  it('lets children replace the label', () => {
    render(
      <DaySeparator date={new Date(2026, 11, 12)}>Last week</DaySeparator>,
    );
    expect(
      screen.getByRole('separator', { name: 'Last week' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Today')).not.toBeInTheDocument();
  });

  it('renders nothing without a date or children, or with an invalid date', () => {
    const { container, rerender } = render(<DaySeparator />);
    expect(container).toBeEmptyDOMElement();
    rerender(<DaySeparator date="not a date" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('takes an aria-label for non-text children', () => {
    render(
      <DaySeparator aria-label="Last week">
        <b>Last week</b>
      </DaySeparator>,
    );
    expect(
      screen.getByRole('separator', { name: 'Last week' }),
    ).toBeInTheDocument();
  });

  it('uses the overline style in ink-subtle, centred', () => {
    render(<DaySeparator date={new Date(2026, 11, 12)} />);
    expect(screen.getByRole('separator')).toHaveClass(
      'self-center',
      'text-overline',
      'uppercase',
      'text-ink-subtle',
    );
  });

  it('forwards the ref and lets the caller className win', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<DaySeparator ref={ref} date={new Date()} className="pt-0" />);
    expect(ref.current).toBe(screen.getByRole('separator'));
    expect(ref.current).toHaveClass('pt-0');
    expect(ref.current).not.toHaveClass('pt-4');
  });
});

describe('UnreadSeparator', () => {
  it('says New by default and is a separator named by it', () => {
    render(<UnreadSeparator />);
    const sep = screen.getByRole('separator', { name: 'New' });
    expect(sep).toHaveTextContent('New');
    expect(sep).toHaveClass('text-overline', 'uppercase', 'text-warning-text');
  });

  it('takes a translated label', () => {
    render(<UnreadSeparator label="Mới" />);
    expect(screen.getByRole('separator', { name: 'Mới' })).toBeInTheDocument();
  });

  it('draws two hidden accent rules that fill the width', () => {
    const { container } = render(<UnreadSeparator />);
    const rules = container.querySelectorAll('[aria-hidden="true"]');
    expect(rules).toHaveLength(2);
    rules.forEach((rule) =>
      expect(rule).toHaveClass('h-0.5', 'flex-1', 'bg-accent'),
    );
  });

  it('forwards the ref and lets the caller className win', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<UnreadSeparator ref={ref} className="px-0" />);
    expect(ref.current).toBe(screen.getByRole('separator'));
    expect(ref.current).toHaveClass('px-0');
    expect(ref.current).not.toHaveClass('px-4');
  });
});
