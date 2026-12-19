import {
  FloatingFocusManager,
  FloatingList,
  FloatingNode,
  FloatingPortal,
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useInteractions,
  useListNavigation,
  useMergeRefs,
  useRole,
} from '@floating-ui/react';
import React, {
  cloneElement,
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cn } from '@utils/cn';
import { GAP } from '../Popover/Popover';
import {
  floatingAnimationClasses,
  floatingSurfaceClasses,
  transformOriginFor,
  useFloatingLayerClasses,
} from '../Popover/surface';
import { useOutsidePress } from '../Popover/useOutsidePress';
import { withFloatingTree } from '../Popover/withFloatingTree';
import { MenuContext, type MenuContextValue } from './MenuContext';
import type { MenuProps } from './types';
import { menuPanelClasses } from './variants';

const MenuBase = forwardRef<HTMLDivElement, MenuProps>(
  (
    {
      trigger,
      children,
      placement = 'bottom-start',
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const listRef = useRef<Array<HTMLElement | null>>([]);
    const nodeId = useFloatingNodeId();
    const layerClasses = useFloatingLayerClasses();

    const { refs, floatingStyles, context } = useFloating({
      nodeId,
      placement,
      open: isOpen,
      onOpenChange: setIsOpen,
      whileElementsMounted: autoUpdate,
      middleware: [
        offset(GAP),
        flip({ padding: GAP }),
        shift({ padding: GAP }),
      ],
    });

    const click = useClick(context);
    // Escape only: outside presses go through useOutsidePress, which also works inside a Modal.
    const dismiss = useDismiss(context, { outsidePress: false });
    const outsidePress = useOutsidePress(context);
    const role = useRole(context, { role: 'menu' });
    const listNavigation = useListNavigation(context, {
      listRef,
      activeIndex,
      onNavigate: setActiveIndex,
      loop: true,
      // Clicking the trigger focuses the first item too, not only opening it by keyboard.
      focusItemOnOpen: true,
    });

    const { getReferenceProps, getFloatingProps, getItemProps } =
      useInteractions([click, dismiss, outsidePress, role, listNavigation]);

    const close = useCallback(() => setIsOpen(false), []);
    const menuContext = useMemo<MenuContextValue>(
      () => ({ activeIndex, getItemProps, close }),
      [activeIndex, getItemProps, close],
    );

    const floatingRef = useMergeRefs([refs.setFloating, ref]);

    const triggerElement = cloneElement(trigger, {
      ref: refs.setReference,
      // Inside a Popover, useRole would make the trigger a menuitem: it stays what it is.
      ...getReferenceProps({ role: undefined, ...trigger.props }),
    });

    // Arrow keys, Home and End are handled by useListNavigation.
    const floatingProps = getFloatingProps(props);

    return (
      <FloatingNode id={nodeId}>
        {triggerElement}
        {isOpen && (
          <FloatingPortal>
            {/* Not modal: Tab leaves and closes the menu. Focus goes back to the trigger. */}
            <FloatingFocusManager
              context={context}
              modal={false}
              initialFocus={-1}
            >
              <div
                ref={floatingRef}
                // The caller's style is merged under floating-ui's, which positions the menu.
                style={{ ...style, ...floatingStyles }}
                className={cn(layerClasses, 'outline-none')}
                {...floatingProps}
                // An explicit name wins over the trigger's.
                {...(props['aria-label'] && { 'aria-labelledby': undefined })}
              >
                <div
                  data-testid="menu-panel"
                  style={{
                    transformOrigin: transformOriginFor(context.placement),
                  }}
                  className={cn(
                    menuPanelClasses,
                    floatingSurfaceClasses,
                    floatingAnimationClasses,
                    className,
                  )}
                >
                  <MenuContext.Provider value={menuContext}>
                    <FloatingList elementsRef={listRef}>
                      {children}
                    </FloatingList>
                  </MenuContext.Provider>
                </div>
              </div>
            </FloatingFocusManager>
          </FloatingPortal>
        )}
      </FloatingNode>
    );
  },
);

MenuBase.displayName = 'Menu';

/**
 * A Parley menu: a short list of actions that floats 4px from the trigger that opened it. Build
 * it from `MenuHeader`, `MenuItem` and `MenuSeparator`. Arrow keys, Home and End move between
 * items, Enter or Space chooses one, and Escape, an outside click, Tab or a choice closes it,
 * returning focus to the trigger. Safe inside a `Modal`.
 */
export const Menu = withFloatingTree<MenuProps, HTMLDivElement>(MenuBase);
