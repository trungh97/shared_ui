import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TypingIndicator } from '../index';

describe('TypingIndicator', () => {
  it('is a status named "Someone is typing" by default', () => {
    render(<TypingIndicator />);
    expect(screen.getByRole('status')).toHaveTextContent('Someone is typing');
    expect(screen.getByText('Someone is typing')).toHaveClass('sr-only');
  });

  it('takes a label', () => {
    render(<TypingIndicator label="Thảo is typing" />);
    expect(
      screen.getByRole('status', { name: 'Thảo is typing' }),
    ).toHaveTextContent('Thảo is typing');
  });

  it('draws three hidden dots in a received single bubble', () => {
    const { container } = render(<TypingIndicator />);
    const dots = container.querySelectorAll('[data-typing-dot]');
    expect(dots).toHaveLength(3);
    const bubble = dots[0].parentElement?.parentElement;
    expect(bubble).toHaveAttribute('aria-hidden', 'true');
    expect(bubble).toHaveClass(
      'bg-bubble-in',
      'rounded-parley-lg',
      'rounded-bl-parley-xs',
    );
    expect(bubble).not.toHaveClass('rounded-tl-parley-xs');
    expect(dots[0].parentElement).toHaveClass('h-typing-indicator');
    dots.forEach((dot, i) => {
      expect(dot).toHaveClass(
        'size-1.5',
        'rounded-parley-full',
        'bg-ink-subtle',
        `animate-typing-${i + 1}`,
        'motion-reduce:animate-none',
      );
    });
  });

  it('keeps an empty avatar slot by default, in line with received messages', () => {
    const { container } = render(<TypingIndicator />);
    const slot = container.querySelector('[data-avatar-slot]');
    expect(slot).toHaveClass('size-avatar-sm');
    expect(slot).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('[role="img"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-presence]')).not.toBeInTheDocument();
  });

  it('shows a decorative sm avatar with initials and presence', () => {
    const { container } = render(
      <TypingIndicator showAvatar senderName="Thảo Nguyễn" isOnline />,
    );
    expect(
      container.querySelector('[data-avatar-slot]'),
    ).not.toBeInTheDocument();
    const avatar = container.querySelector('.size-avatar-sm');
    expect(avatar).toHaveAttribute('aria-hidden', 'true');
    expect(avatar).toHaveTextContent('TN');
    expect(
      container.querySelector('[data-presence="online"]'),
    ).toBeInTheDocument();
  });

  it('lines up with received messages', () => {
    render(<TypingIndicator />);
    expect(screen.getByRole('status')).toHaveClass(
      'flex-row',
      'items-end',
      'gap-2',
      'px-4',
      'pt-4',
    );
  });

  it('forwards the ref and lets the caller className win', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<TypingIndicator ref={ref} className="pt-0" />);
    expect(ref.current).toBe(screen.getByRole('status'));
    expect(ref.current).toHaveClass('pt-0');
    expect(ref.current).not.toHaveClass('pt-4');
  });
});
