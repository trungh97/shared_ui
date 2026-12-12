import React from 'react';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'date-fns/locale';
import { ChatMessage } from './ChatMessage';
import { MessageStatus, MessageType } from './types';

describe('ChatMessage', () => {
  it('renders received message with avatar, name, and timestamp', () => {
    render(
      <ChatMessage
        avatarUrl="https://avatar.iran.liara.run/public/8"
        senderName="Phoenix Baker"
        message="Hello!"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={true}
        type="received"
      />,
    );
    expect(screen.getByText('Phoenix Baker')).toBeInTheDocument();
    expect(screen.getByText('Hello!')).toBeInTheDocument();
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('renders sent message', () => {
    render(
      <ChatMessage
        avatarUrl={null}
        message="Hi!"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={false}
        type="sent"
      />,
    );
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('Hi!')).toBeInTheDocument();
  });

  // Changed in #30: Parley shows the sender's initials when there is no image, instead of no avatar.
  it('shows the initials avatar for a received message without avatarUrl', () => {
    render(
      <ChatMessage
        avatarUrl={null}
        senderName="Phoenix Baker"
        message="Hi!"
        timestamp="2025-07-27T18:01:00Z"
        isOnline
        type="received"
      />,
    );
    expect(
      screen.getByRole('img', { name: 'Phoenix Baker, Online' }),
    ).toBeInTheDocument();
    expect(screen.getByText('PB')).toBeInTheDocument();
  });

  // Changed in #30: Parley's message avatar is `sm` (32px), not `md`.
  it('shows the image avatar at sm, cropped to a circle', () => {
    const { container } = render(
      <ChatMessage
        avatarUrl="https://avatar.iran.liara.run/public/8"
        senderName="Phoenix Baker"
        message="Hi!"
        timestamp="2025-07-27T18:01:00Z"
        type="received"
      />,
    );
    const avatar = screen.getByRole('img', { name: 'Phoenix Baker' });
    expect(avatar).toHaveClass('size-avatar-sm', 'rounded-parley-full');
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://avatar.iran.liara.run/public/8',
    );
  });

  it('does not show avatar for sent message', () => {
    render(
      <ChatMessage
        avatarUrl={null}
        message="Hi!"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={false}
        type="sent"
      />,
    );
    // Should not find an img element
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows only message bubble for groupPosition middle', () => {
    const { container } = render(
      <ChatMessage
        avatarUrl="https://avatar.iran.liara.run/public/8"
        senderName="Phoenix Baker"
        message="Middle message"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={true}
        type="received"
        groupPosition="middle"
      />,
    );
    // Should not show sender name, timestamp or avatar
    expect(screen.queryByText('Phoenix Baker')).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('time')).not.toBeInTheDocument();
    // Should show message
    expect(screen.getByText('Middle message')).toBeInTheDocument();
  });

  it('shows name and timestamp for groupPosition start', () => {
    render(
      <ChatMessage
        avatarUrl="https://avatar.iran.liara.run/public/8"
        senderName="Phoenix Baker"
        message="Start message"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={true}
        type="received"
        groupPosition="start"
      />,
    );
    expect(screen.getByText('Phoenix Baker')).toBeInTheDocument();
  });

  it('shows online indicator when isOnline is true', () => {
    const { container } = render(
      <ChatMessage
        avatarUrl="https://avatar.iran.liara.run/public/8"
        senderName="Phoenix Baker"
        message="Online message"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={true}
        type="received"
      />,
    );
    expect(
      screen.getByRole('img', { name: 'Phoenix Baker, Online' }),
    ).toBeInTheDocument();
    expect(container.querySelector('[data-presence="online"]')).toHaveClass(
      'bg-success',
    );
  });

  it('does not show online indicator when isOnline is false', () => {
    const { container } = render(
      <ChatMessage
        avatarUrl="https://avatar.iran.liara.run/public/8"
        senderName="Phoenix Baker"
        message="Offline message"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={false}
        type="received"
      />,
    );
    expect(
      screen.getByRole('img', { name: 'Phoenix Baker' }),
    ).toBeInTheDocument();
    expect(container.querySelector('[data-presence]')).not.toBeInTheDocument();
  });

  it('applies the className prop to the container', () => {
    const { container } = render(
      <ChatMessage
        avatarUrl="https://avatar.iran.liara.run/public/8"
        senderName="Phoenix Baker"
        message="Custom class"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={true}
        type="received"
        className="custom-class-test"
      />,
    );
    // The outermost div should have the custom class
    const outerDiv = container.firstChild as HTMLElement;
    expect(outerDiv.className).toMatch(/custom-class-test/);
  });

  it('shows correct status text for each message status', () => {
    const baseProps = {
      avatarUrl: null,
      message: 'Status message',
      timestamp: '2025-07-27T18:01:00Z',
      type: 'received' as MessageType,
    };

    const statusCases = [
      { status: MessageStatus.SENDING, expected: 'Sending' },
      { status: MessageStatus.SENT, expected: 'Sent' },
      { status: MessageStatus.DELIVERED, expected: 'Delivered' },
      { status: MessageStatus.SEEN, expected: 'Seen' },
      // Changed in #30: Parley's failed-message text (decided at Gate A).
      { status: MessageStatus.ERROR, expected: 'Not sent.' },
    ];

    statusCases.forEach(({ status, expected }) => {
      render(<ChatMessage {...baseProps} status={status} showStatus />);
      expect(screen.getByText(expected)).toBeInTheDocument();
      cleanup();
    });
  });

  it('shows custom status text instead of the default text', () => {
    render(
      <ChatMessage
        avatarUrl={null}
        message="Hi all"
        timestamp="2025-07-27T18:01:00Z"
        type="sent"
        status={MessageStatus.SEEN}
        statusText="Seen by Bob, Alice"
        showStatus
      />,
    );
    expect(screen.getByText('Seen by Bob, Alice')).toBeInTheDocument();
    expect(screen.queryByText('Seen')).not.toBeInTheDocument();
  });

  it('shows a Retry action for a failed message and calls onRetry', () => {
    const onRetry = jest.fn();
    render(
      <ChatMessage
        avatarUrl={null}
        message="Failed message"
        timestamp="2025-07-27T18:01:00Z"
        type="sent"
        status={MessageStatus.ERROR}
        showStatus
        onRetry={onRetry}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('does not show Retry when the message has not failed', () => {
    render(
      <ChatMessage
        avatarUrl={null}
        message="Sending message"
        timestamp="2025-07-27T18:01:00Z"
        type="sent"
        status={MessageStatus.SENDING}
        showStatus
        onRetry={jest.fn()}
      />,
    );
    expect(
      screen.queryByRole('button', { name: 'Retry' }),
    ).not.toBeInTheDocument();
  });

  it('renders sent message without avatar even when avatarUrl is provided', () => {
    render(
      <ChatMessage
        avatarUrl="https://avatar.iran.liara.run/public/8"
        senderName="You"
        message="Hi!"
        timestamp="2025-07-27T18:01:00Z"
        isOnline={false}
        type="sent"
      />,
    );
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('Hi!')).toBeInTheDocument();
  });

  describe('localisation', () => {
    it('uses a custom Retry label', () => {
      render(
        <ChatMessage
          avatarUrl={null}
          message="Failed message"
          timestamp="2025-07-27T18:01:00Z"
          type="sent"
          status={MessageStatus.ERROR}
          showStatus
          onRetry={jest.fn()}
          retryLabel="Thử lại"
        />,
      );
      expect(
        screen.getByRole('button', { name: 'Thử lại' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: 'Retry' }),
      ).not.toBeInTheDocument();
    });

    it('uses a custom label for the current user', () => {
      render(
        <ChatMessage
          avatarUrl={null}
          message="Hi!"
          timestamp="2025-07-27T18:01:00Z"
          type="sent"
          selfLabel="Bạn"
        />,
      );
      expect(screen.getByText('Bạn')).toBeInTheDocument();
      expect(screen.queryByText('You')).not.toBeInTheDocument();
    });

    it('formats the timestamp with the given locale', () => {
      render(
        <ChatMessage
          avatarUrl={null}
          message="Hi!"
          timestamp="2023-01-01T12:00:00Z"
          type="sent"
          locale={vi}
        />,
      );
      expect(screen.getByText(/^Chủ Nhật, thg 1 1$/)).toBeInTheDocument();
    });
  });

  describe('Parley message group', () => {
    const base = {
      avatarUrl: null,
      senderName: 'Phoenix Baker',
      message: 'Hello',
      timestamp: '2025-07-27T18:01:00Z',
    };
    const positions = [undefined, 'start', 'middle', 'end'] as const;
    const bubble = () => screen.getByText('Hello');

    it('puts received messages on the left on bubble-in', () => {
      const { container } = render(<ChatMessage {...base} type="received" />);
      expect(container.firstChild).toHaveClass('flex-row');
      expect(bubble()).toHaveClass('bg-bubble-in', 'text-ink', 'text-body');
    });

    it('puts sent messages on the right on bubble-out, with no avatar', () => {
      const { container } = render(<ChatMessage {...base} type="sent" />);
      expect(container.firstChild).toHaveClass('flex-row-reverse');
      expect(bubble()).toHaveClass('bg-bubble-out', 'text-on-bubble-out');
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(
        container.querySelector('[data-avatar-slot]'),
      ).not.toBeInTheDocument();
    });

    it.each([
      [undefined, true],
      ['start', false],
      ['middle', false],
      ['end', true],
    ] as const)(
      'received %s: avatar on the last bubble only (%s), a slot otherwise',
      (groupPosition, hasAvatar) => {
        const { container } = render(
          <ChatMessage {...base} groupPosition={groupPosition} />,
        );
        const avatar = screen.queryByRole('img', { name: 'Phoenix Baker' });
        const slot = container.querySelector('[data-avatar-slot]');
        if (hasAvatar) {
          expect(avatar).toHaveClass('size-avatar-sm');
          expect(slot).not.toBeInTheDocument();
        } else {
          expect(avatar).not.toBeInTheDocument();
          expect(slot).toHaveClass('size-avatar-sm');
          expect(slot).toHaveAttribute('aria-hidden', 'true');
        }
      },
    );

    it.each([
      [undefined, 'pt-4'],
      ['start', 'pt-4'],
      ['middle', 'pt-0.5'],
      ['end', 'pt-0.5'],
    ] as const)('%s opens with %s', (groupPosition, gap) => {
      const { container } = render(
        <ChatMessage {...base} groupPosition={groupPosition} />,
      );
      expect(container.firstChild).toHaveClass(gap);
    });

    it.each([
      [
        'received',
        undefined,
        ['rounded-bl-parley-xs'],
        ['rounded-tl-parley-xs'],
      ],
      ['received', 'start', ['rounded-bl-parley-xs'], ['rounded-tl-parley-xs']],
      [
        'received',
        'middle',
        ['rounded-bl-parley-xs', 'rounded-tl-parley-xs'],
        [],
      ],
      ['received', 'end', ['rounded-bl-parley-xs', 'rounded-tl-parley-xs'], []],
      ['sent', undefined, ['rounded-br-parley-xs'], ['rounded-tr-parley-xs']],
      ['sent', 'start', ['rounded-br-parley-xs'], ['rounded-tr-parley-xs']],
      ['sent', 'middle', ['rounded-br-parley-xs', 'rounded-tr-parley-xs'], []],
      ['sent', 'end', ['rounded-br-parley-xs', 'rounded-tr-parley-xs'], []],
    ] as const)(
      '%s %s squares the sender-side corners',
      (type, groupPosition, squared, rounded) => {
        render(
          <ChatMessage {...base} type={type} groupPosition={groupPosition} />,
        );
        expect(bubble()).toHaveClass('rounded-parley-lg', ...squared);
        rounded.forEach((c) => expect(bubble()).not.toHaveClass(c));
        expect(bubble()).not.toHaveClass(
          type === 'sent' ? 'rounded-bl-parley-xs' : 'rounded-br-parley-xs',
        );
      },
    );

    it.each(positions)('%s shows the time only on the first bubble', (p) => {
      const { container } = render(<ChatMessage {...base} groupPosition={p} />);
      const times = container.querySelectorAll('time');
      expect(times).toHaveLength(p === undefined || p === 'start' ? 1 : 0);
    });

    it('styles the meta line with tokens and tabular numerals', () => {
      const { container } = render(<ChatMessage {...base} />);
      const time = container.querySelector('time');
      expect(time).toHaveAttribute('dateTime', base.timestamp);
      expect(time?.parentElement).toHaveClass(
        'text-meta',
        'text-ink-subtle',
        'tabular-nums',
      );
      expect(screen.getByText('Phoenix Baker')).toHaveClass(
        'font-semibold',
        'text-ink-muted',
      );
    });

    it('hides the sender name visually with showSenderName={false}', () => {
      render(<ChatMessage {...base} showSenderName={false} />);
      expect(screen.getByText('Phoenix Baker')).toHaveClass('sr-only');
    });

    it('reads selfLabel to screen readers only on sent groups', () => {
      render(<ChatMessage {...base} type="sent" selfLabel="Bạn" />);
      expect(screen.getByText('Bạn')).toHaveClass('sr-only');
      expect(screen.getByText('Bạn').parentElement).toHaveTextContent(
        /^Bạn, \d{2}:\d{2}|^Bạn, \w+, \w+ \d+$/,
      );
      expect(screen.queryByText('Phoenix Baker')).not.toBeInTheDocument();
    });

    it('caps the bubble width and wraps long words', () => {
      render(<ChatMessage {...base} message={'a'.repeat(200)} />);
      const text = screen.getByText('a'.repeat(200));
      expect(text).toHaveClass('break-words', 'max-w-full');
      expect(text.parentElement).toHaveClass('max-w-bubble', 'min-w-0');
    });

    it('shows a check icon before Seen only', () => {
      const { container, rerender } = render(
        <ChatMessage {...base} status={MessageStatus.SEEN} showStatus />,
      );
      const icon = container.querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon).toHaveAttribute('width', '14');
      expect(screen.getByText('Seen').parentElement).toHaveClass(
        'text-ink-subtle',
        'text-meta',
      );
      rerender(
        <ChatMessage {...base} status={MessageStatus.DELIVERED} showStatus />,
      );
      expect(container.querySelector('svg')).not.toBeInTheDocument();
    });

    it('shows a failed message in danger-text with an icon and a focusable Retry', () => {
      const onRetry = jest.fn();
      const { container } = render(
        <ChatMessage
          {...base}
          type="sent"
          status={MessageStatus.ERROR}
          showStatus
          onRetry={onRetry}
          retryLabel="Thử lại"
        />,
      );
      const line = screen.getByText('Not sent.').parentElement;
      expect(line).toHaveClass('text-danger-text');
      expect(container.querySelector('svg')).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      const retry = screen.getByRole('button', { name: 'Thử lại' });
      expect(retry).toHaveAttribute('type', 'button');
      expect(retry).toHaveClass(
        'focus-visible:outline-2',
        'focus-visible:outline-offset-2',
        'focus-visible:outline-focus',
      );
      fireEvent.click(retry);
      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it('shows no Retry for a failed message without onRetry', () => {
      render(<ChatMessage {...base} status={MessageStatus.ERROR} showStatus />);
      expect(screen.getByText('Not sent.')).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('forwards the ref and extra props to the row', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<ChatMessage {...base} ref={ref} data-testid="row" />);
      expect(ref.current).toBe(screen.getByTestId('row'));
    });

    it("lets the caller's className win", () => {
      const { container } = render(
        <ChatMessage {...base} className="px-0 pt-8" />,
      );
      expect(container.firstChild).toHaveClass('pt-8', 'px-0');
      expect(container.firstChild).not.toHaveClass('pt-4');
      expect(container.firstChild).not.toHaveClass('px-4');
    });
  });
});
