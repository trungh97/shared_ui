import type { ElementProps, FloatingContext } from '@floating-ui/react';
import { useEffect, useMemo, useRef } from 'react';

/**
 * Closes a floating panel on a press outside it and its trigger. An interaction hook: pass its
 * result to `useInteractions` with the others.
 *
 * Used instead of `useDismiss`'s own outside press, which ignores presses inside an open
 * `Modal`: the modal marks the rest of the page inert, and `useDismiss` takes any element
 * outside those markers (the whole modal) for content injected later. So a Popover or Menu in a
 * Modal would stay open when the user clicks elsewhere in the Modal.
 *
 * A press inside a nested Popover or Menu counts as inside: its panel is portalled out of this
 * one in the DOM, but React events still bubble through the portal, so the floating element's
 * `onPointerDownCapture` sees it (React's root listener runs before the document's).
 * Unlike `useDismiss`, a press on a page scrollbar also closes the panel.
 */
export const useOutsidePress = (context: FloatingContext): ElementProps => {
  const { open, onOpenChange, elements } = context;
  const { floating, domReference } = elements;
  const insideReactTreeRef = useRef(false);

  useEffect(() => {
    // A flag left by a press that closed the panel before reaching the document is stale.
    insideReactTreeRef.current = false;
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const insideReactTree = insideReactTreeRef.current;
      insideReactTreeRef.current = false;
      if (insideReactTree) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (floating?.contains(target) || domReference?.contains(target)) return;
      onOpenChange(false, event, 'outside-press');
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, onOpenChange, floating, domReference]);

  return useMemo(
    () => ({
      floating: {
        onPointerDownCapture: () => {
          insideReactTreeRef.current = true;
        },
      },
    }),
    [],
  );
};
