import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';
import { Avatar } from './Avatar';
import { avatarVariants } from './variants';

/** The most items a stack shows, the `+N` avatar included. */
const AVATAR_STACK_MAX = 3;

export interface AvatarStackPerson {
  name: string;
  src?: string | null;
  /** Stable key for the initials tint, normally the user id. */
  tintKey?: string;
}

export interface AvatarStackProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  people: AvatarStackPerson[];
  /** Replaces the whole accessible name ("Seen by Ann, Bob and 2 others"). */
  label?: string;
  /** Translates the "N more" part of the default accessible name. */
  moreLabel?: (count: number) => string;
}

const defaultMoreLabel = (count: number) => `${count} more`;

const ITEM = 'ring-2 ring-surface';
const OVERLAP = '-ml-1.5';

/**
 * Avatar stack (Parley's `pl-avatar-stack`) for "Seen by": overlapping xs avatars, at most three
 * items, ending with a `+N` avatar when there are more than three people. One image for
 * assistive tech, named with the names it shows and "N more".
 */
export const AvatarStack = forwardRef<HTMLSpanElement, AvatarStackProps>(
  (
    { people, label, moreLabel = defaultMoreLabel, className, ...props },
    ref,
  ) => {
    if (people.length === 0) return null;

    const overflow = people.length > AVATAR_STACK_MAX;
    const shown = overflow ? people.slice(0, AVATAR_STACK_MAX - 1) : people;
    const rest = people.length - shown.length;

    const name = (
      label ??
      [
        ...shown.map((person) => person.name.trim()),
        ...(overflow ? [moreLabel(rest)] : []),
      ]
        .filter(Boolean)
        .join(', ')
    ).trim();
    // Nothing to announce → decorative, as Avatar does, rather than an unnamed image.
    const a11y = name
      ? { role: 'img', 'aria-label': name }
      : { 'aria-hidden': true };

    return (
      <span
        ref={ref}
        {...a11y}
        className={cn('inline-flex', className)}
        {...props}
      >
        {shown.map((person, index) => (
          <Avatar
            key={`${person.tintKey ?? person.name}-${index}`}
            name={person.name}
            src={person.src}
            tintKey={person.tintKey}
            size="xs"
            alt=""
            className={cn(ITEM, index > 0 && OVERLAP)}
          />
        ))}
        {overflow && (
          <span
            aria-hidden="true"
            data-avatar-more=""
            className={cn(avatarVariants({ size: 'xs' }), ITEM, OVERLAP)}
          >
            +{rest}
          </span>
        )}
      </span>
    );
  },
);

AvatarStack.displayName = 'AvatarStack';

export default AvatarStack;
