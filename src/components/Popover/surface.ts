import type { Placement } from '@floating-ui/react';

/**
 * The Parley floating surface shared by `Popover` and `Menu` (`pl-menu`): `surface-raised` with
 * a `border`, `radius-md` and the medium Parley shadow.
 */
export const floatingSurfaceClasses =
  'rounded-parley-md border border-border bg-surface-raised text-ink shadow-parley-md';

/**
 * The open animation: a 200ms fade and scale, none under reduced motion. It goes on an element
 * inside the positioned one, because floating-ui positions that one with `transform`.
 */
export const floatingAnimationClasses =
  'animate-floating-in motion-reduce:animate-none';

/** Stacks a floating panel with Parley's `z-overlay` layer (menus and popovers). */
export const floatingLayerClasses = 'z-overlay';

const ORIGIN_SIDE = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
} as const;

const ORIGIN_ALIGN = {
  top: { start: 'left', end: 'right' },
  bottom: { start: 'left', end: 'right' },
  left: { start: 'top', end: 'bottom' },
  right: { start: 'top', end: 'bottom' },
} as const;

/** The CSS `transform-origin` that makes a panel grow out of its trigger's side. */
export const transformOriginFor = (placement: Placement): string => {
  const [side, align] = placement.split('-') as [
    keyof typeof ORIGIN_SIDE,
    'start' | 'end' | undefined,
  ];
  const across = align ? ORIGIN_ALIGN[side][align] : 'center';
  return side === 'top' || side === 'bottom'
    ? `${across} ${ORIGIN_SIDE[side]}`
    : `${ORIGIN_SIDE[side]} ${across}`;
};
