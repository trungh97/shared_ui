import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Tag } from './Tag';
import type { TagTone } from './types';

const tag = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement;
const dot = (container: HTMLElement) =>
  container.querySelector('[data-tag-dot]') as HTMLElement | null;

describe('Tag (AC-5)', () => {
  it('is a 24px pill with 12px medium text that never wraps', () => {
    const { container } = render(<Tag>Online</Tag>);
    expect(tag(container)).toHaveClass(
      'h-6',
      'px-2.5',
      'gap-1.5',
      'rounded-parley-full',
      'text-meta',
      'font-medium',
      'leading-none',
      'whitespace-nowrap',
    );
    expect(tag(container)).toHaveTextContent('Online');
  });

  it.each<[TagTone, string, string]>([
    ['neutral', 'bg-fill', 'text-ink-muted'],
    ['brand', 'bg-brand-soft', 'text-brand-text'],
    ['success', 'bg-success-soft', 'text-success-text'],
    ['warning', 'bg-warning-soft', 'text-warning-text'],
    ['danger', 'bg-danger-soft', 'text-danger-text'],
  ])('tone %s uses %s / %s', (tone, bg, text) => {
    const { container } = render(<Tag tone={tone}>Label</Tag>);
    expect(tag(container)).toHaveClass(bg, text);
  });

  it('is neutral by default', () => {
    const { container } = render(<Tag>Offline</Tag>);
    expect(tag(container)).toHaveClass('bg-fill', 'text-ink-muted');
  });

  it.each<TagTone>(['neutral', 'brand', 'success', 'warning', 'danger'])(
    'tone %s has a 6px leading dot in the text colour by default',
    (tone) => {
      const { container } = render(<Tag tone={tone}>Away</Tag>);
      const d = dot(container);
      expect(d).not.toBeNull();
      expect(d).toHaveClass('size-1.5', 'rounded-parley-full', 'bg-current');
      expect(d).toHaveAttribute('aria-hidden', 'true');
      expect(tag(container).firstElementChild).toBe(d);
    },
  );

  it.each<TagTone>(['neutral', 'brand', 'success', 'warning', 'danger'])(
    'tone %s with dot={false} is plain',
    (tone) => {
      const { container } = render(
        <Tag tone={tone} dot={false}>
          Admin
        </Tag>,
      );
      expect(dot(container)).toBeNull();
      expect(tag(container)).toHaveTextContent('Admin');
    },
  );

  it('is not interactive and its name is the label (AC-4)', () => {
    render(<Tag tone="danger">Not delivered</Tag>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('Not delivered')).not.toHaveAttribute('tabindex');
    expect(screen.getByText('Not delivered').textContent).toBe('Not delivered');
  });

  it('forwards its ref and lets the caller className win (AC-12)', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <Tag ref={ref} tone="brand" className="extra bg-fill" id="t">
        Admin
      </Tag>,
    );
    expect(ref.current).toBe(tag(container));
    expect(tag(container)).toHaveClass('bg-fill', 'extra');
    expect(tag(container)).not.toHaveClass('bg-brand-soft');
    expect(tag(container)).toHaveAttribute('id', 't');
  });

  it('rejects the old content prop at compile time (AC-8)', () => {
    // @ts-expect-error pass the label as children
    render(<Tag content="Online" />);
    // @ts-expect-error the old `color` is now `tone`
    render(<Tag color="success">Online</Tag>);
  });
});
