import { useListItem, useMergeRefs } from '@floating-ui/react';
import React, { forwardRef, useId, type MouseEvent } from 'react';
import { cn } from '@utils/cn';
import { useMenuContext } from './MenuContext';
import type { MenuItemProps } from './types';
import {
  menuItemIconVariants,
  menuItemValueClasses,
  menuItemVariants,
} from './variants';

/**
 * One action in a `Menu`: an optional icon, a label, an optional trailing value and a danger
 * tone. Choosing it calls `onSelect` and closes the menu.
 */
export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(
  (
    {
      label,
      icon,
      value,
      tone = 'default',
      onSelect,
      onClick,
      className,
      ...props
    },
    ref,
  ) => {
    const { activeIndex, getItemProps, close } = useMenuContext('MenuItem');
    const item = useListItem({ label });
    const mergedRef = useMergeRefs([item.ref, ref]);
    const isActive = item.index === activeIndex;
    const labelId = useId();
    const valueId = useId();
    const hasValue = value != null && value !== '';

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      onSelect?.();
      close();
    };

    return (
      <button
        {...getItemProps({ ...props, onClick: handleClick })}
        ref={mergedRef}
        type="button"
        role="menuitem"
        tabIndex={isActive ? 0 : -1}
        // Named by the label alone; a current value is its description ("Language", "English").
        aria-labelledby={labelId}
        aria-describedby={hasValue ? valueId : undefined}
        className={cn(menuItemVariants({ tone }), className)}
      >
        {icon && (
          <span aria-hidden="true" className={menuItemIconVariants({ tone })}>
            {icon}
          </span>
        )}
        <span id={labelId}>{label}</span>
        {hasValue && (
          <span id={valueId} className={menuItemValueClasses}>
            {value}
          </span>
        )}
      </button>
    );
  },
);

MenuItem.displayName = 'MenuItem';
