import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';
import { Avatar } from '../Avatar';
import { bubbleVariants, messageRowVariants } from './variants';

export interface TypingIndicatorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What screen readers hear, e.g. "Thảo is typing". Defaults to "Someone is typing". */
  label?: string;
  /** Show the typist's avatar beside the bubble, as on a received message. */
  showAvatar?: boolean;
  /** The typist's avatar URL; without one the avatar shows their initials. */
  avatarUrl?: string | null;
  /** The typist's name, for the avatar's initials. */
  senderName?: string | null;
  /** Adds an online dot to the avatar. */
  isOnline?: boolean;
}

const DOTS = ['animate-typing-1', 'animate-typing-2', 'animate-typing-3'];

/**
 * Parley typing indicator (`pl-typing`): a received bubble with three pulsing dots, placed like
 * the last message of a thread. The dots stand still under reduced motion.
 *
 * It is a `status` live region. Screen readers may not announce a live region that is inserted
 * with its text already in it, so for a reliable announcement keep a status region mounted and
 * change its content (e.g. render this always and toggle `hidden`, or update `label`).
 */
export const TypingIndicator = forwardRef<HTMLDivElement, TypingIndicatorProps>(
  (
    {
      label = 'Someone is typing',
      showAvatar = false,
      avatarUrl = null,
      senderName,
      isOnline = false,
      className,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      role="status"
      aria-label={label}
      className={cn(messageRowVariants({ type: 'received' }), className)}
      {...props}
    >
      {showAvatar ? (
        <Avatar
          src={avatarUrl}
          name={senderName}
          size="sm"
          presence={isOnline ? 'online' : undefined}
          alt=""
        />
      ) : (
        // Keeps the bubble in line with received messages, which always reserve the slot.
        <span
          aria-hidden="true"
          data-avatar-slot
          className="size-avatar-sm shrink-0"
        />
      )}
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className={bubbleVariants({ type: 'received' })}>
        <span className="flex h-typing-indicator items-center gap-1">
          {DOTS.map((animation) => (
            <span
              key={animation}
              data-typing-dot
              className={`size-1.5 rounded-parley-full bg-ink-subtle motion-reduce:animate-none ${animation}`}
            />
          ))}
        </span>
      </div>
    </div>
  ),
);

TypingIndicator.displayName = 'TypingIndicator';

export default TypingIndicator;
