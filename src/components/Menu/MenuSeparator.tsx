import React, { forwardRef } from 'react';
import { cn } from '@utils/cn';
import type { MenuSeparatorProps } from './types';
import { menuSeparatorClasses } from './variants';

/** A line between groups of items. Not focusable; the arrow keys skip it. */
export const MenuSeparator = forwardRef<HTMLDivElement, MenuSeparatorProps>(
  ({ className, ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      role="separator"
      className={cn(menuSeparatorClasses, className)}
    />
  ),
);

MenuSeparator.displayName = 'MenuSeparator';
