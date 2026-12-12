import React, { forwardRef, useEffect, useState, type MouseEvent } from 'react';
import { cn } from '@utils/cn';
import type { SwitchProps } from './types';
import { switchKnobVariants, switchTrackVariants } from './variants';

/**
 * Parley switch, for settings that apply immediately. A native button with `role="switch"`, so
 * click, Space and Enter toggle it. Controlled (`checked`) or uncontrolled (`defaultChecked`).
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      onClick,
      className,
      ...props
    },
    ref,
  ) => {
    const isControlled = checked !== undefined;
    const [innerChecked, setInnerChecked] = useState(defaultChecked);
    const isOn = isControlled ? checked : innerChecked;

    const ariaLabel = props['aria-label'];
    const ariaLabelledBy = props['aria-labelledby'];
    useEffect(() => {
      if (
        process.env.NODE_ENV !== 'production' &&
        !ariaLabel &&
        !ariaLabelledBy
      ) {
        console.error(
          'Switch: a switch needs an accessible name (aria-label or aria-labelledby).',
        );
      }
    }, [ariaLabel, ariaLabelledBy]);

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      const next = !isOn;
      if (!isControlled) setInnerChecked(next);
      onCheckedChange?.(next);
    };

    return (
      <button
        {...props}
        ref={ref}
        type="button"
        role="switch"
        aria-checked={isOn}
        className={cn(switchTrackVariants({ checked: isOn }), className)}
        onClick={handleClick}
      >
        <span aria-hidden className={switchKnobVariants({ checked: isOn })} />
      </button>
    );
  },
);

Switch.displayName = 'Switch';
