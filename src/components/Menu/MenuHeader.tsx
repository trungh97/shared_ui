import React, { forwardRef } from 'react';
import { cn } from '@utils/cn';
import type { MenuHeaderProps } from './types';
import { menuHeaderClasses } from './variants';

/** An optional row above the items, such as an avatar with a name and email. Not focusable. */
export const MenuHeader = forwardRef<HTMLDivElement, MenuHeaderProps>(
  ({ className, ...props }, ref) => (
    <div {...props} ref={ref} className={cn(menuHeaderClasses, className)} />
  ),
);

MenuHeader.displayName = 'MenuHeader';
