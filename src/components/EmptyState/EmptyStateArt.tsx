import React from 'react';
import { emptyStateArtVariants } from './variants';

/**
 * Parley's two-bubble motif: a `fill-hover` bubble behind a `brand-soft` bubble with three
 * `accent` (Marigold) dots. Decorative, so it is hidden from assistive tech.
 */
export const EmptyStateArt = () => (
  <svg
    viewBox="0 0 96 72"
    aria-hidden="true"
    focusable="false"
    className={emptyStateArtVariants()}
  >
    <path
      className="fill-fill-hover"
      d="M46 4h34a12 12 0 0 1 12 12v22a2 2 0 0 1-2 2H46a12 12 0 0 1-12-12V16A12 12 0 0 1 46 4z"
    />
    <path
      className="fill-brand-soft"
      d="M16 26h40a12 12 0 0 1 12 12v18a12 12 0 0 1-12 12H6a2 2 0 0 1-2-2V38a12 12 0 0 1 12-12z"
    />
    <circle className="fill-accent" cx="24" cy="47" r="4" />
    <circle className="fill-accent" cx="36" cy="47" r="4" />
    <circle className="fill-accent" cx="48" cy="47" r="4" />
  </svg>
);
