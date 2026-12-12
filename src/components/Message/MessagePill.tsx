import { cva } from 'class-variance-authority';
import React, { forwardRef } from 'react';

/**
 * The toast's pill: the old `BadgeGroup` markup and classes, kept private to `Message` until the
 * toast is restyled on the Parley inverse surface (trungh97/shared_ui#38).
 */
export type MessagePillColor =
  | 'primary'
  | 'success'
  | 'error'
  | 'warning'
  | 'gray';

type PillSize = 'md' | 'lg';
type PillType = 'leading' | 'trailing';
type SmallPillSize = 'sm' | 'md';

const smallPillStyles = cva(
  'text-center rounded-2xl flex justify-center items-center bg-white border',
  {
    variants: {
      size: {
        sm: ['text-xs', 'px-2', 'py-0.5'],
        md: ['text-sm', 'px-2.5', 'py-0.5'],
      },
      color: {
        primary: ['border-brand-200', 'text-brand-700'],
        success: ['border-green-200', 'text-green-700'],
        error: ['border-error-200', 'text-error-700'],
        warning: ['border-warning-200', 'text-warning-700'],
        gray: ['border-gray-200', 'text-gray-700'],
      },
    },
  },
);

const defaultSmallPillContent: Record<MessagePillColor, string> = {
  primary: 'Info',
  success: 'Success',
  error: 'Error',
  warning: 'Warning',
  gray: 'Info',
};

const pillStyles = cva(
  'text-center rounded-2xl inline-flex items-center gap-2',
  {
    variants: {
      type: {
        leading: ['py-1 pr-3 pl-1'],
        trailing: ['py-1 pr-1 pl-3'],
      },
      size: {
        md: ['text-xs', 'py-1 pr-3 pl-1'],
        lg: ['text-sm'],
      },
      color: {
        primary: ['bg-brand-50', 'text-brand-700'],
        success: ['bg-green-50', 'text-green-700'],
        error: ['bg-error-50', 'text-error-700'],
        warning: ['bg-warning-50', 'text-warning-700'],
        gray: ['bg-gray-100', 'text-gray-700'],
      },
    },
    compoundVariants: [
      { type: 'trailing', size: 'lg', className: 'py-1 pr-1.5 pl-3.5' },
    ],
    defaultVariants: {
      type: 'leading',
      size: 'md',
    },
  },
);

const smallPillSize: Record<PillSize, SmallPillSize> = { md: 'sm', lg: 'md' };

export interface MessagePillProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'content'> {
  content: string;
  color?: MessagePillColor;
  type?: PillType;
  size?: PillSize;
}

export const MessagePill = forwardRef<HTMLDivElement, MessagePillProps>(
  (
    {
      content,
      color = 'primary',
      type = 'leading',
      size = 'md',
      className,
      ...props
    },
    ref,
  ) => {
    const small = (
      <div className={smallPillStyles({ size: smallPillSize[size], color })}>
        {defaultSmallPillContent[color]}
      </div>
    );

    return (
      <div
        ref={ref}
        className={pillStyles({ type, size, color, className })}
        {...props}
      >
        {type === 'leading' && small}
        {content}
        {type === 'trailing' && small}
      </div>
    );
  },
);

MessagePill.displayName = 'MessagePill';
