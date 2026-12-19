import {
  FloatingFocusManager,
  FloatingOverlay,
  FloatingPortal,
  useDismiss,
  useFloating,
  useId,
  useInteractions,
  useMergeRefs,
  useRole,
} from '@floating-ui/react';
import React, { forwardRef, useRef } from 'react';
import { cn } from '@utils/cn';
import { Button } from '../Button';
import { CloseIcon } from '../Icons';
import { FloatingLayerContext } from '../Popover/surface';
import {
  dialogActionsVariants,
  dialogBodyClasses,
  dialogGripClasses,
  dialogOverlayVariants,
  dialogPanelVariants,
  dialogTitleClasses,
} from './variants';

/** The layer a `Popover` or `Menu` inside the dialog stacks with, so it shows above it. */
const DIALOG_LAYER = 'z-modal';

// `id` is omitted because the dialog role sets the panel's id.
export interface DialogProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'id'> {
  /** Whether the dialog is shown. It is controlled: the parent owns this state. */
  open: boolean;
  /** Called when the user asks to close it: Esc, a press on the scrim or the close button. */
  onClose: () => void;
  /** Names the decision or the task: "Leave Design review?", "New message". */
  title: React.ReactNode;
  /** The body: text or form content. */
  children?: React.ReactNode;
  /**
   * The footer's buttons, the main action last. A sheet stacks them with the main action on top;
   * give them `fullWidth` and `size="lg"` there. Without them there is no footer.
   */
  actions?: React.ReactNode;
  /**
   * `dialog` (default) is centred; `sheet` is attached to the bottom edge with a grip, for
   * compact screens. A caller switches it by breakpoint; switching keeps the dialog open.
   */
  presentation?: 'dialog' | 'sheet';
  /**
   * `wide` (560px) is for task dialogs such as New message; the default is 420px. A sheet is
   * always full width.
   */
  size?: 'default' | 'wide';
  /** Show the close button in the title row. Defaults to `true`. */
  showCloseButton?: boolean;
  /**
   * The element focused when the dialog opens: a ref, or the index of a tabbable element
   * inside it. Defaults to the first tabbable element. In a destructive dialog, pass the safe
   * choice.
   */
  initialFocus?: number | React.MutableRefObject<HTMLElement | null>;
}

/**
 * A Parley dialog rendered in a portal over the scrim. While open, focus stays inside it, the
 * page behind is hidden from assistive technology and doesn't scroll, and closing returns focus
 * to the element that opened it.
 *
 * A press anywhere outside the panel closes it. A `Popover` or `Menu` inside it is safe: it
 * stacks with the dialog's `z-modal` layer, a press inside it doesn't close the dialog, and
 * Escape closes it first while it holds focus.
 */
export const Dialog = forwardRef<HTMLDivElement, DialogProps>(
  (
    {
      open,
      onClose,
      title,
      children,
      actions,
      presentation = 'dialog',
      size,
      showCloseButton = true,
      className,
      initialFocus,
      ...props
    },
    ref,
  ) => {
    const titleId = useId();

    const { refs, context } = useFloating({
      open,
      onOpenChange: (nextOpen) => {
        if (!nextOpen) onClose();
      },
    });

    // `mousedown` so that a drag that starts inside the panel and ends on the scrim doesn't
    // close it.
    const scrimRef = useRef<HTMLDivElement>(null);
    const dismiss = useDismiss(context, {
      outsidePressEvent: 'mousedown',
      // The press closes the dialog and focus goes back to the opener before the browser's own
      // `mousedown` handling, which would then move focus to the body. A press on the scrim has
      // nothing to focus, so prevent it.
      outsidePress: (event) => {
        if (event.target === scrimRef.current) event.preventDefault();
        return true;
      },
    });
    const role = useRole(context, { role: 'dialog' });
    const { getFloatingProps } = useInteractions([dismiss, role]);

    const mergedRef = useMergeRefs([refs.setFloating, ref]);

    if (!open) return null;

    return (
      <FloatingPortal>
        <FloatingOverlay
          lockScroll
          className={dialogOverlayVariants({ presentation })}
          data-testid="modal-backdrop"
          ref={scrimRef}
        >
          <FloatingFocusManager context={context} initialFocus={initialFocus}>
            <div
              ref={mergedRef}
              aria-labelledby={titleId}
              aria-modal="true"
              className={cn(
                dialogPanelVariants({ presentation, size }),
                className,
              )}
              {...getFloatingProps(props)}
            >
              <FloatingLayerContext.Provider value={DIALOG_LAYER}>
                {presentation === 'sheet' && (
                  <span
                    aria-hidden="true"
                    data-testid="dialog-grip"
                    className={dialogGripClasses}
                  />
                )}
                <div className="flex items-start justify-between gap-4">
                  <h2 id={titleId} className={dialogTitleClasses}>
                    {title}
                  </h2>
                  {showCloseButton && (
                    <Button
                      variant="icon"
                      size="sm"
                      icon={<CloseIcon />}
                      aria-label="Close"
                      onClick={onClose}
                    />
                  )}
                </div>
                {children != null && (
                  <div className={dialogBodyClasses}>{children}</div>
                )}
                {actions != null && (
                  <div
                    data-testid="dialog-actions"
                    className={dialogActionsVariants({ presentation })}
                  >
                    {actions}
                  </div>
                )}
              </FloatingLayerContext.Provider>
            </div>
          </FloatingFocusManager>
        </FloatingOverlay>
      </FloatingPortal>
    );
  },
);

Dialog.displayName = 'Dialog';
