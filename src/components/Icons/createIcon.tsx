import React, {
  ComponentPropsWithoutRef,
  ReactNode,
  forwardRef,
  useId,
} from 'react';

export type IconProps = ComponentPropsWithoutRef<'svg'> & {
  /** Width and height in px. An explicit `width` or `height` wins. */
  size?: number;
  /**
   * Accessible name; use it instead of `aria-label`. Without it the icon is hidden from
   * assistive tech (an icon inside a labelled button needs none).
   */
  title?: string;
};

/**
 * Builds a Parley outline icon: a 24px grid, a 1.75px round stroke in `currentColor`, no fill.
 * `children` are the strokes, drawn in 0–24 coordinates.
 */
export const createIcon = (displayName: string, children: ReactNode) => {
  const Icon = forwardRef<SVGSVGElement, IconProps>(
    ({ size = 24, title, width, height, ...props }, ref) => {
      const titleId = useId();
      const a11y = title
        ? { role: 'img', 'aria-labelledby': titleId }
        : { 'aria-hidden': true, focusable: false };

      return (
        <svg
          ref={ref}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width={width ?? size}
          height={height ?? size}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...a11y}
          {...props}
        >
          {title && <title id={titleId}>{title}</title>}
          {children}
        </svg>
      );
    },
  );
  Icon.displayName = displayName;
  return Icon;
};
