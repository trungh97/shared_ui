import React, { forwardRef } from 'react';
import { CheckIcon, ErrorCircleIcon } from '@components/Icons';
import { cn } from '@utils/cn';
import type { BannerProps, BannerTone } from './types';
import { bannerActionClasses, bannerVariants } from './variants';

const ICONS: Record<BannerTone, typeof CheckIcon> = {
  warning: ErrorCircleIcon,
  danger: ErrorCircleIcon,
  success: CheckIcon,
};

const ROLES: Record<BannerTone, 'status' | 'alert'> = {
  warning: 'status',
  danger: 'alert',
  success: 'status',
};

/**
 * Parley banner, for a condition that lasts, such as the connection state. It spans its
 * container, shows an icon and the text, and optionally an action on the right.
 */
export const Banner = forwardRef<HTMLDivElement, BannerProps>(
  (
    { tone = 'warning', actionLabel, onAction, className, children, ...props },
    ref,
  ) => {
    const Icon = ICONS[tone];

    return (
      <div
        {...props}
        ref={ref}
        role={ROLES[tone]}
        className={cn(bannerVariants({ tone }), className)}
      >
        <Icon className="size-icon-md shrink-0" />
        <span className="min-w-0 flex-1 break-words">{children}</span>
        {actionLabel && onAction && (
          <button
            type="button"
            className={bannerActionClasses}
            onClick={onAction}
          >
            {actionLabel}
          </button>
        )}
      </div>
    );
  },
);

Banner.displayName = 'Banner';
