import React, { forwardRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { PeopleIcon } from '../Icons/PeopleIcon';
import { UserIcon } from '../Icons/UserIcon';
import { AvatarPresence, AvatarSize } from './types';
import { getInitials, getTint } from './utils';
import {
  avatarImageVariants,
  avatarVariants,
  presenceVariants,
} from './variants';

const DEFAULT_PRESENCE_LABELS: Record<AvatarPresence, string> = {
  online: 'Online',
  away: 'Away',
  offline: 'Offline',
};

interface AvatarBaseProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The person's or group's name: the initials and the accessible name come from it. */
  name?: string | null;
  /** Image URL. Empty, missing or failing to load → initials. */
  src?: string | null;
  /** Stable key for the initials tint, normally the user or group id. Defaults to `name`. */
  tintKey?: string;
  /** xs 24 · sm 32 · md 40 (default) · lg 56 · xl 96. */
  size?: AvatarSize;
  /**
   * Replaces the name in the accessible name (the presence word is still added). `''` makes the
   * avatar decorative (hidden from assistive tech), for when the name is printed next to it.
   * With no name, no `alt` and no presence there is nothing to announce, so it is decorative too.
   */
  alt?: string;
}

export interface PersonAvatarProps extends AvatarBaseProps {
  group?: false;
  presence?: AvatarPresence;
  /** Translations of the presence words read after the name. */
  presenceLabels?: Partial<Record<AvatarPresence, string>>;
}

export interface GroupAvatarProps extends AvatarBaseProps {
  /** A rounded square instead of a circle. Groups never show presence. */
  group: true;
  presence?: never;
  presenceLabels?: never;
}

export type AvatarProps = PersonAvatarProps | GroupAvatarProps;

/**
 * Parley avatar: people are circles, groups are rounded squares. Shows the image, or up to two
 * initials on a tint picked from `tintKey`, plus an optional presence dot (people only).
 */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      name,
      src,
      tintKey,
      size = 'md',
      alt,
      group = false,
      presence,
      presenceLabels,
      className,
      ...props
    },
    ref,
  ) => {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const shape = group ? 'group' : 'person';
    const xl = size === 'xl';
    const showImage = !!src && src.trim() !== '' && failedSrc !== src;
    const shownPresence = group ? undefined : presence;
    const initials = getInitials(name);

    const trimmedAlt = alt?.trim();
    const label = [
      trimmedAlt ?? name?.trim(),
      shownPresence &&
        (presenceLabels?.[shownPresence] ??
          DEFAULT_PRESENCE_LABELS[shownPresence]),
    ]
      .filter(Boolean)
      .join(', ');
    const decorative = trimmedAlt === '' || label === '';
    const a11y = decorative
      ? { 'aria-hidden': true }
      : { role: 'img', 'aria-label': label };

    const FallbackIcon = group ? PeopleIcon : UserIcon;

    return (
      <span
        ref={ref}
        className={cn(
          avatarVariants({
            size,
            shape,
            // The no-name icon always sits on the default tint (AC-4).
            tint: initials ? getTint(tintKey ?? name ?? '') : 'brand',
          }),
          className,
        )}
        {...a11y}
        {...props}
      >
        {showImage ? (
          <img
            src={src}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className={avatarImageVariants({ shape, xl })}
            onError={() => setFailedSrc(src)}
          />
        ) : initials ? (
          <span aria-hidden="true">{initials}</span>
        ) : (
          <FallbackIcon className="size-1/2" />
        )}
        {shownPresence && (
          <span
            aria-hidden="true"
            data-presence={shownPresence}
            className={presenceVariants({ presence: shownPresence, xl })}
          />
        )}
      </span>
    );
  },
);

Avatar.displayName = 'Avatar';

export default Avatar;
