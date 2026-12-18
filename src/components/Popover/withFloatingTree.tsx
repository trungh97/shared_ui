import { FloatingTree, useFloatingParentNodeId } from '@floating-ui/react';
import React, { forwardRef } from 'react';

/**
 * Puts a floating component (Popover, Menu) in a floating-ui tree: it joins the tree of the
 * floating component around it, or starts one when there is none, so these components can nest
 * (Escape closes only the innermost). `Modal` deliberately stays out of the tree: as a parent it
 * would wait for an open child to handle Escape even when that child doesn't hold focus.
 *
 * The wrapped component calls `useFloatingNodeId()`, passes it to `useFloating({ nodeId })` and
 * renders inside `<FloatingNode id={nodeId}>`.
 */
export function withFloatingTree<P extends object, R>(
  Component: React.ForwardRefExoticComponent<
    React.PropsWithoutRef<P> & React.RefAttributes<R>
  >,
) {
  const WithFloatingTree = forwardRef<R, P>((props, ref) => {
    const parentId = useFloatingParentNodeId();
    const element = (
      <Component {...(props as React.PropsWithoutRef<P>)} ref={ref} />
    );
    return parentId === null ? <FloatingTree>{element}</FloatingTree> : element;
  });
  WithFloatingTree.displayName = Component.displayName;
  return WithFloatingTree;
}
