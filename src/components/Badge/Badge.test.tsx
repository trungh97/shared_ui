import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import * as components from '@components/index';
import { Badge } from './Badge';

const root = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement | null;

describe('Badge', () => {
  describe('count rules (AC-1)', () => {
    it.each([
      [1, '1'],
      [12, '12'],
      [99, '99'],
      [100, '99+'],
      [1500, '99+'],
    ])('shows %s as "%s"', (count, text) => {
      const { container } = render(<Badge count={count} />);
      expect(root(container)).toHaveTextContent(text);
      expect(root(container)?.textContent).toBe(text);
    });

    it.each([0, -1, NaN, Infinity, -Infinity])(
      'renders nothing for %s',
      (count) => {
        const { container } = render(<Badge count={count} />);
        expect(container).toBeEmptyDOMElement();
      },
    );

    it('uses the accent pill with 11px bold tabular numerals', () => {
      const { container } = render(<Badge count={3} />);
      expect(root(container)).toHaveClass(
        'bg-accent',
        'text-on-accent',
        'rounded-parley-full',
        'h-5',
        'min-w-5',
        'px-1.5',
        'text-badge',
        'tabular-nums',
      );
    });
  });

  describe('muted (AC-2)', () => {
    it('uses fill-hover and ink-muted', () => {
      const { container } = render(<Badge variant="muted" count={5} />);
      expect(root(container)).toHaveClass(
        'bg-fill-hover',
        'text-ink-muted',
        'h-5',
        'text-badge',
      );
      expect(root(container)).not.toHaveClass('bg-accent');
    });

    it.each([
      [100, '99+'],
      [7, '7'],
    ])('follows the count rules: %s → "%s"', (count, text) => {
      const { container } = render(<Badge variant="muted" count={count} />);
      expect(root(container)?.textContent).toBe(text);
    });

    it('renders nothing at 0', () => {
      const { container } = render(<Badge variant="muted" count={0} />);
      expect(container).toBeEmptyDOMElement();
    });
  });

  describe('dot (AC-3)', () => {
    it('is a 10px accent circle with no text', () => {
      const { container } = render(<Badge variant="dot" />);
      expect(root(container)).toHaveClass(
        'size-2.5',
        'min-w-2.5',
        'p-0',
        'bg-accent',
        'rounded-parley-full',
      );
      expect(root(container)).not.toHaveClass('h-5', 'px-1.5');
      expect(root(container)?.textContent).toBe('');
    });

    it('rejects a count at compile time', () => {
      // @ts-expect-error a dot takes no count
      render(<Badge variant="dot" count={3} />);
    });
  });

  describe('accessibility (AC-4)', () => {
    it('names the dot "Unread" by default', () => {
      render(<Badge variant="dot" />);
      expect(screen.getByRole('img', { name: 'Unread' })).toBeInTheDocument();
    });

    it('lets the caller rename the dot', () => {
      render(<Badge variant="dot" aria-label="Chưa đọc" />);
      expect(screen.getByRole('img', { name: 'Chưa đọc' })).toBeInTheDocument();
    });

    it('reads a count as its shown text', () => {
      render(<Badge count={120} />);
      expect(screen.getByText('99+')).toBeInTheDocument();
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });

    it('takes an aria-label override on a count', () => {
      render(<Badge count={3} aria-label="3 unread messages" />);
      expect(
        screen.getByRole('img', { name: '3 unread messages' }),
      ).toHaveTextContent('3');
    });

    it('takes an aria-labelledby override on a count', () => {
      render(
        <>
          <span id="lbl">Five new mentions</span>
          <Badge count={5} aria-labelledby="lbl" />
        </>,
      );
      expect(
        screen.getByRole('img', { name: 'Five new mentions' }),
      ).toHaveTextContent('5');
    });

    it('is not focusable', () => {
      const { container } = render(
        <>
          <Badge count={3} />
          <Badge variant="dot" />
        </>,
      );
      container.querySelectorAll('span').forEach((el) => {
        expect(el).not.toHaveAttribute('tabindex');
      });
    });

    it('requires a count on a count badge at compile time', () => {
      // @ts-expect-error count is required
      render(<Badge />);
    });
  });

  describe('API (AC-8, AC-12)', () => {
    it('forwards its ref to the span', () => {
      const ref = createRef<HTMLSpanElement>();
      render(<Badge ref={ref} count={2} />);
      expect(ref.current).toBeInstanceOf(HTMLSpanElement);
      expect(ref.current).toHaveTextContent('2');
    });

    it('lets the caller className win', () => {
      const { container } = render(
        <Badge count={2} className="extra bg-danger" data-testid="b" />,
      );
      expect(root(container)).toHaveClass('bg-danger', 'extra');
      expect(root(container)).not.toHaveClass('bg-accent');
      expect(screen.getByTestId('b')).toBeInTheDocument();
    });

    it('keeps the caller className on the dot', () => {
      const { container } = render(<Badge variant="dot" className="extra" />);
      expect(root(container)).toHaveClass('extra', 'bg-accent');
    });

    it('drops the old API from the barrel', () => {
      expect(components).toHaveProperty('Badge');
      expect(components).toHaveProperty('Tag');
      expect(components).not.toHaveProperty('BadgeGroup');
      expect(components).not.toHaveProperty('badgeStyles');
    });

    it('rejects the old props at compile time', () => {
      // @ts-expect-error the old `size` is gone (one Parley size)
      render(<Badge size="sm" count={1} />);
      // @ts-expect-error the old `content` is gone; pass `count`
      render(<Badge content="Label" count={1} />);
      // @ts-expect-error the old `icon` is gone
      render(<Badge icon={null} count={1} />);
    });
  });
});
