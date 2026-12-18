import type { HTMLAttributes } from 'react';

export type BannerTone = 'warning' | 'danger' | 'success';

export type BannerProps = Omit<HTMLAttributes<HTMLDivElement>, 'role'> & {
  /** Colour, icon and role. Warning and success are `status`, danger is `alert`. Default `warning`. */
  tone?: BannerTone;
  /** Label of the optional action button on the right. Shown only together with `onAction`. */
  actionLabel?: string;
  /** Called when the action button is clicked. Shown only together with `actionLabel`. */
  onAction?: () => void;
};
