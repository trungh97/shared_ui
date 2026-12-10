import { cn } from '@utils/cn';
import React, {
  ChangeEvent,
  forwardRef,
  ReactNode,
  TextareaHTMLAttributes,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import Field, { FieldMessageProps, useField } from './Field';
import { fieldBoxVariants, fieldControlClasses, fieldState } from './fieldBox';

/** The field starts this many lines tall… */
const MIN_LINES = 3;
/** …and grows up to this many, then scrolls. */
const MAX_LINES = 8;
/** The `body` line height, for environments without layout (jsdom). */
const FALLBACK_LINE_HEIGHT = 22;

export type TextAreaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'rows'
> &
  FieldMessageProps & {
    /** A visible label above the field. */
    label?: ReactNode;
    /** Classes for the outer field (label, box and message). `className` styles the box. */
    wrapperClassName?: string;
  };

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      label,
      hint,
      error,
      className,
      wrapperClassName,
      id,
      disabled,
      readOnly,
      value,
      onChange,
      'aria-describedby': describedBy,
      ...rest
    },
    ref,
  ) => {
    const textAreaRef = useRef<HTMLTextAreaElement>(null);
    useImperativeHandle(
      ref,
      () => textAreaRef.current as HTMLTextAreaElement,
      [],
    );

    const field = useField({ id, hint, error, describedBy });

    /** Fits the height to the content, from MIN_LINES (`rows`) up to MAX_LINES. */
    const resize = useCallback(() => {
      const textArea = textAreaRef.current;
      if (!textArea) return;
      const lineHeight =
        parseFloat(getComputedStyle(textArea).lineHeight) ||
        FALLBACK_LINE_HEIGHT;
      const maxHeight = lineHeight * MAX_LINES;
      // Cap first, so measuring at height auto never un-overflows a full field (which would
      // reset its scroll position to the top on every keystroke).
      textArea.style.maxHeight = `${maxHeight}px`;
      textArea.style.height = 'auto';
      const contentHeight = textArea.scrollHeight;
      if (contentHeight === 0) {
        // Not laid out (inside a hidden container): let rows set the height.
        textArea.style.height = '';
        textArea.style.overflowY = '';
        return;
      }
      textArea.style.height = `${Math.min(contentHeight, maxHeight)}px`;
      textArea.style.overflowY = contentHeight > maxHeight ? 'auto' : 'hidden';
    }, []);

    useLayoutEffect(resize, [resize, value]);

    // Refit when the width changes (window, sidebar), which re-wraps the text.
    useEffect(() => {
      const textArea = textAreaRef.current;
      if (!textArea || typeof ResizeObserver === 'undefined') return;
      let width = textArea.clientWidth;
      const observer = new ResizeObserver(() => {
        if (textArea.clientWidth === width) return;
        width = textArea.clientWidth;
        resize();
      });
      observer.observe(textArea);
      return () => observer.disconnect();
    }, [resize]);

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
      // Uncontrolled fields have no value change to trigger the layout effect.
      resize();
      onChange?.(event);
    };

    return (
      <Field
        controlId={field.controlId}
        messageId={field.messageId}
        label={label}
        hint={hint}
        errorText={field.errorText}
        className={wrapperClassName}
      >
        <div
          className={cn(
            fieldBoxVariants({
              size: 'auto',
              readOnly: Boolean(readOnly),
              state: fieldState({ disabled, invalid: field.invalid }),
            }),
            className,
          )}
        >
          <textarea
            ref={textAreaRef}
            rows={MIN_LINES}
            className={cn(fieldControlClasses, 'resize-none')}
            disabled={disabled}
            readOnly={readOnly}
            value={value}
            onChange={handleChange}
            {...field.controlProps}
            {...rest}
          />
        </div>
      </Field>
    );
  },
);

TextArea.displayName = 'TextArea';

export default TextArea;
