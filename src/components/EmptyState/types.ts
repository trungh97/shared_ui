import type { HTMLAttributes, ReactNode } from 'react';

/** The heading levels an empty state's title can use. */
export type EmptyStateTitleTag = 'h2' | 'h3' | 'h4';

export interface EmptyStateProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** The headline. Write the situation, e.g. "No chats yet". */
  title: ReactNode;
  /** One sentence with the next step, e.g. "Find someone you know and send the first message." */
  description?: ReactNode;
  /** At most one action, normally a primary `Button`. */
  action?: ReactNode;
  /** Show the two-bubble illustration. Turn it off for compact placements. Default `true`. */
  illustration?: boolean;
  /** The heading element for the title, to fit the page's outline. Default `h3`. */
  titleAs?: EmptyStateTitleTag;
}
