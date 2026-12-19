import {
  FloatingArrow,
  FloatingNode,
  FloatingPortal,
  arrow,
  autoUpdate,
  flip,
  offset,
  safePolygon,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
  type Placement,
} from '@floating-ui/react';
import React, { cloneElement, forwardRef, useRef, useState } from 'react';
import { cn } from '@utils/cn';
import {
  floatingAnimationClasses,
  floatingSurfaceClasses,
  transformOriginFor,
  useFloatingLayerClasses,
} from './surface';
import { useOutsidePress } from './useOutsidePress';
import { withFloatingTree } from './withFloatingTree';

/** An element that can anchor a floating panel: it takes a ref and event handlers. */
export type TriggerElement = React.ReactElement<
  React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }
>;

export interface PopoverProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'content' | 'children'> {
  /** What the popover shows. */
  content: React.ReactNode;
  placement?: Placement;
  /** What opens it. Default `hover`. */
  trigger?: 'hover' | 'click' | 'focus';
  /** The element the popover is anchored to. */
  children: TriggerElement;
}

/** The arrow's size; its tip sits `GAP` from the anchor. */
export const ARROW_WIDTH = 14;
export const ARROW_HEIGHT = 7;
/** Parley's gap between a floating surface and its anchor. */
export const GAP = 4;

const PopoverBase = forwardRef<HTMLDivElement, PopoverProps>(
  (
    {
      content,
      placement = 'bottom',
      trigger = 'hover',
      children,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const arrowRef = useRef<SVGSVGElement>(null);
    const nodeId = useFloatingNodeId();
    const layerClasses = useFloatingLayerClasses();

    const { refs, floatingStyles, context } = useFloating({
      nodeId,
      placement,
      open: isOpen,
      onOpenChange: setIsOpen,
      whileElementsMounted: autoUpdate,
      middleware: [
        offset(GAP + ARROW_HEIGHT),
        flip({
          fallbackAxisSideDirection: 'start',
          crossAxis: true,
        }),
        shift(),
        arrow({ element: arrowRef }),
      ],
    });

    const hover = useHover(context, {
      enabled: trigger === 'hover',
      handleClose: safePolygon(),
    });
    const click = useClick(context, { enabled: trigger === 'click' });
    const focus = useFocus(context, { enabled: trigger === 'focus' });
    // Escape only: outside presses go through useOutsidePress, which also works inside a Modal.
    const dismiss = useDismiss(context, { outsidePress: false });
    const outsidePress = useOutsidePress(context);

    const { getReferenceProps, getFloatingProps } = useInteractions([
      hover,
      click,
      dismiss,
      focus,
      outsidePress,
    ]);

    const floatingRef = useMergeRefs([refs.setFloating, ref]);

    const triggerElement = cloneElement(children, {
      ref: refs.setReference,
      ...getReferenceProps(children.props),
    });

    return (
      <FloatingNode id={nodeId}>
        {triggerElement}
        {isOpen && (
          <FloatingPortal>
            <div
              ref={floatingRef}
              // The caller's style is merged under floating-ui's, which positions the panel.
              style={{ ...style, ...floatingStyles }}
              className={layerClasses}
              {...getFloatingProps(props)}
            >
              <div
                data-testid="popover-panel"
                style={{
                  transformOrigin: transformOriginFor(context.placement),
                }}
                className={cn(
                  'relative inline-block p-2',
                  floatingSurfaceClasses,
                  floatingAnimationClasses,
                  className,
                )}
              >
                <FloatingArrow
                  ref={arrowRef}
                  context={context}
                  width={ARROW_WIDTH}
                  height={ARROW_HEIGHT}
                  // Filled like the panel and outlined in the border colour (the outline path
                  // strokes with currentColor). FloatingArrow strokes its fill path with the
                  // inherited stroke, so stroke-surface-raised paints over the panel border
                  // under the arrow's base and the arrow joins the panel.
                  stroke="currentColor"
                  strokeWidth={1}
                  className="fill-surface-raised stroke-surface-raised text-border"
                />
                <div className="max-h-popover max-w-popover overflow-y-auto">
                  {content}
                </div>
              </div>
            </div>
          </FloatingPortal>
        )}
      </FloatingNode>
    );
  },
);

PopoverBase.displayName = 'Popover';

/**
 * A small floating panel anchored to its trigger (`children`), opened by hover, click or focus.
 * Parley floating surface with an arrow whose tip sits 4px from the trigger. Safe inside a
 * `Modal`: a press inside the popover doesn't close the modal.
 */
const Popover = withFloatingTree<PopoverProps, HTMLDivElement>(PopoverBase);

export default Popover;
export { Popover };
