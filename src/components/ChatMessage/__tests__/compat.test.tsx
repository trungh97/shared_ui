import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'date-fns/locale';
import { ChatMessage, MessageStatus } from '../../index';

/**
 * The frontend's current call (ChatMessageSection.tsx), prop for prop: it must keep compiling and
 * rendering after the Parley restyle (AC-9).
 */
describe('ChatMessage compatibility with the frontend call', () => {
  it('accepts the props the frontend passes today', () => {
    const message = {
      senderAvatar: null as string | null,
      senderName: 'Phoenix Baker' as string | null,
      content: 'Hello',
      createdAt: '2025-07-27T18:01:00Z',
      groupPosition: 'end' as 'start' | 'middle' | 'end' | undefined,
    };
    const currentUserId = 'u1';
    const senderId = 'u2' as string;
    const isError = true as boolean;
    // Same shapes as the frontend's getStatusProps.
    const getStatusProps = (latest: boolean) => {
      if (isError) {
        return {
          showStatus: true,
          status: MessageStatus['ERROR'],
          statusText: 'Gửi thất bại',
          onRetry: isError ? () => undefined : undefined,
        };
      }
      if (latest) {
        return {
          showStatus: true,
          status: MessageStatus['SEEN'],
          statusText: 'Seen by Bob',
        };
      }
      return { showStatus: false };
    };
    render(
      <ChatMessage
        avatarUrl={message.senderAvatar!}
        senderName={message.senderName!}
        message={message.content}
        timestamp={message.createdAt}
        isOnline
        type={senderId === currentUserId ? 'sent' : 'received'}
        groupPosition={message.groupPosition}
        selfLabel="Bạn"
        retryLabel="Thử lại"
        locale={vi}
        {...getStatusProps(true)}
      />,
    );
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('Gửi thất bại')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
  });
});
