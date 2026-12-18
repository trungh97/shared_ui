import React, { forwardRef } from 'react';
import { cn } from '@utils/cn';
import { EmptyStateArt } from './EmptyStateArt';
import type { EmptyStateProps } from './types';
import {
  emptyStateDescriptionVariants,
  emptyStateTitleVariants,
  emptyStateVariants,
} from './variants';

/**
 * Parley empty state: explains why a list or pane is empty and offers the next step. Centre it in
 * the pane it describes; it caps itself at 340px wide. Errors are not empty states.
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      title,
      description,
      action,
      illustration = true,
      titleAs: Title = 'h3',
      className,
      ...props
    },
    ref,
  ) => (
    <div {...props} ref={ref} className={cn(emptyStateVariants(), className)}>
      {illustration && <EmptyStateArt />}
      <Title className={emptyStateTitleVariants()}>{title}</Title>
      {description != null && description !== false && description !== '' && (
        <p className={emptyStateDescriptionVariants()}>{description}</p>
      )}
      {action}
    </div>
  ),
);

EmptyState.displayName = 'EmptyState';
