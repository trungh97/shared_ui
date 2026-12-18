import type { Placement } from '@floating-ui/react';
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import type { TriggerElement } from '../Popover/Popover';

export interface MenuProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
  /** The element that opens the menu: usually a `Button`. It gets the menu-button ARIA. */
  trigger: TriggerElement;
  /** `MenuHeader`, `MenuItem` and `MenuSeparator` elements. */
  children: ReactNode;
  /** Where the menu opens next to its trigger. Default `bottom-start`. */
  placement?: Placement;
  /**
   * The menu's accessible name. Without it the menu is named by its trigger
   * (`aria-labelledby`).
   */
  'aria-label'?: string;
}

export interface MenuItemProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'type' | 'role' | 'value' | 'onSelect'
  > {
  /** The item's text, also its accessible name. Use a verb in sentence case. */
  label: string;
  /** An icon before the label, hidden from assistive tech. */
  icon?: ReactNode;
  /** A current value shown at the end of the row ("English"). Display only. */
  value?: ReactNode;
  /** `danger` for destructive actions; put them last. Default `default`. */
  tone?: 'default' | 'danger';
  /** Called when the item is chosen (click, Enter or Space); the menu then closes. */
  onSelect?: () => void;
}

export type MenuSeparatorProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'role'
>;

export type MenuHeaderProps = HTMLAttributes<HTMLDivElement>;
