import { cva } from 'class-variance-authority';

/** Parley's `pl-empty`: a centred column capped at 340px, padded 40px 16px. */
export const emptyStateVariants = cva(
  'mx-auto flex w-full max-w-empty-state flex-col items-center gap-2 px-4 py-10 text-center',
);

/** `pl-empty__art`: 96px wide, its height (72px) from the viewBox. */
export const emptyStateArtVariants = cva('mb-2 h-auto w-24 flex-none');

/** `pl-empty__title`: 600 20/26 in the display font, balanced. */
export const emptyStateTitleVariants = cva(
  'm-0 text-balance font-display text-title text-ink',
);

/** `pl-empty__text`: 400 14/20 in `ink-muted`. */
export const emptyStateDescriptionVariants = cva(
  'm-0 mb-2 text-label font-normal text-ink-muted',
);
