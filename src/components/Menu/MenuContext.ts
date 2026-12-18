import { createContext, useContext } from 'react';
import type { useInteractions } from '@floating-ui/react';

export interface MenuContextValue {
  /** The index of the item that has focus, or null. */
  activeIndex: number | null;
  getItemProps: ReturnType<typeof useInteractions>['getItemProps'];
  /** Closes the menu after an item was chosen; focus returns to the trigger. */
  close: () => void;
}

export const MenuContext = createContext<MenuContextValue | null>(null);

export const useMenuContext = (part: string): MenuContextValue => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error(`${part} must be used inside a Menu.`);
  }
  return context;
};
