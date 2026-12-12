import { formatChatDate } from '@utils/date';
import { Locale } from 'date-fns';
import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';
import { Avatar } from '../Avatar';
import { CheckIcon } from '../Icons/CheckIcon';
import { ErrorCircleIcon } from '../Icons/ErrorCircleIcon';
import {
  GroupPosition,
  MessageStatus,
  MessageStatusText,
  MessageType,
} from './types';
import {
  bubbleVariants,
  messageRowVariants,
  messageStackVariants,
  retryButtonClassName,
  statusVariants,
} from './variants';

export interface ChatMessageProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The sender's avatar URL. Without one, a received message shows the sender's initials. */
  avatarUrl: string | null;
  /** The name of the message sender */
  senderName?: string | null;
  /** The message content */
  message: string;
  /** The timestamp for the message (ISO 8601) */
  timestamp: string;
  /** Whether the sender is online: adds a presence dot to the avatar. */
  isOnline?: boolean;
  /** Message type - received or sent */
  type?: MessageType;
  /** Additional className for the row */
  className?: string;
  /**
   * Where the message sits in its sender's group: `start`, `middle`, `end`, or unset for a
   * message on its own. The first message shows the time (and name), the last one the avatar.
   */
  groupPosition?: GroupPosition;
  /** Message status */
  status?: MessageStatus;
  /** Whether to show the message status */
  showStatus?: boolean;
  /** Custom status text, e.g. "Seen by Bob, Alice". Defaults to the text for `status`. */
  statusText?: string;
  /** Called when the user retries a message whose status is `ERROR`. Shows a Retry action. */
  onRetry?: () => void;
  /** Label of the Retry action. Defaults to "Retry". */
  retryLabel?: string;
  /**
   * Sender label of the current user's own messages, read by screen readers before the time.
   * Defaults to "You". Not shown: Parley shows no name on your own messages.
   */
  selfLabel?: string;
  /**
   * Show the sender's name above a received group (group conversations). `false` hides it, for 1:1
   * chats; screen readers still read it. Defaults to `true`.
   */
  showSenderName?: boolean;
  /** date-fns locale used to format the timestamp. Defaults to English. */
  locale?: Locale;
}

/**
 * One message of a Parley message group (`pl-msg`). Render one per message, in order, with its
 * `groupPosition`: consecutive rows then read as a group of bubbles 2px apart.
 */
export const ChatMessage = forwardRef<HTMLDivElement, ChatMessageProps>(
  (
    {
      senderName,
      message,
      timestamp,
      isOnline = false,
      type = 'received',
      className,
      avatarUrl = null,
      groupPosition = undefined,
      status = MessageStatus.SENT,
      showStatus = false,
      statusText,
      onRetry,
      retryLabel = 'Retry',
      selfLabel = 'You',
      showSenderName = true,
      locale,
      ...props
    },
    ref,
  ) => {
    const position = groupPosition ?? 'single';
    const received = type === 'received';
    const opensGroup = position === 'single' || position === 'start';
    const closesGroup = position === 'single' || position === 'end';
    const isError = status === MessageStatus.ERROR;
    // Received: the sender's name (shown, or read only); sent: `selfLabel`, read only.
    const senderLabel = received ? senderName?.trim() : selfLabel.trim();

    return (
      <div
        ref={ref}
        className={cn(messageRowVariants({ type, position }), className)}
        {...props}
      >
        {received &&
          (closesGroup ? (
            <Avatar
              src={avatarUrl}
              name={senderName}
              size="sm"
              presence={isOnline ? 'online' : undefined}
            />
          ) : (
            <span
              aria-hidden="true"
              data-avatar-slot
              className="size-avatar-sm shrink-0"
            />
          ))}

        <div className={messageStackVariants({ type })}>
          {opensGroup && (
            <div className="px-1 pb-0.5 font-sans text-meta tabular-nums text-ink-subtle">
              {senderLabel && (
                <>
                  <span
                    className={
                      received && showSenderName
                        ? 'me-1.5 font-semibold text-ink-muted'
                        : 'sr-only'
                    }
                  >
                    {senderLabel}
                  </span>
                  {/* Screen readers hear "You, 09:44" rather than "You09:44". */}
                  <span className="sr-only">, </span>
                </>
              )}
              <time dateTime={timestamp}>
                {formatChatDate(timestamp, locale)}
              </time>
            </div>
          )}

          <p className={bubbleVariants({ type, position })}>{message}</p>

          {showStatus && (
            <div className={statusVariants({ error: isError })}>
              {status === MessageStatus.SEEN && (
                <CheckIcon size={14} className="shrink-0" />
              )}
              {isError && <ErrorCircleIcon size={14} className="shrink-0" />}
              <span>{statusText ?? MessageStatusText[status]}</span>
              {isError && onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className={retryButtonClassName}
                >
                  {retryLabel}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  },
);

ChatMessage.displayName = 'ChatMessage';

export default ChatMessage;
