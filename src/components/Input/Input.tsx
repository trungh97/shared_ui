import { Button } from '@components/Button';
import { CloseIcon } from '@components/Icons';
import { cn } from '@utils/cn';
import React, {
  ChangeEvent,
  cloneElement,
  Fragment,
  forwardRef,
  InputHTMLAttributes,
  isValidElement,
  ReactElement,
  ReactNode,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import Field, { FieldMessageProps, useField } from './Field';
import {
  fieldBoxVariants,
  fieldControlClasses,
  fieldIconClasses,
  fieldState,
} from './fieldBox';
import type { InputSize } from './types';

type InputBaseProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> &
  FieldMessageProps & {
    /** md 40px (default), lg 48px (compact and auth pages). */
    size?: InputSize;
    /** An icon before the text, for example a search or mail icon. */
    leadingIcon?: ReactElement;
    /**
     * An action after the text, normally one `icon` Button (show password). A single element is
     * disabled with the field.
     */
    trailingAction?: ReactNode;
    /** Classes for the outer field (label, box and message). `className` styles the box. */
    wrapperClassName?: string;
  };

/** The default field, with a visible label above. */
export type OutlineInputProps = InputBaseProps & {
  variant?: 'outline';
  label?: ReactNode;
  onClear?: never;
  clearLabel?: never;
};

/** The pill search field. It has no visible label, so it needs an accessible name. */
export type QuietInputProps = InputBaseProps & {
  variant: 'quiet';
  label?: never;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Accessible name of the clear button. Default "Clear". */
  clearLabel?: string;
} & (
    | { 'aria-label': string; 'aria-labelledby'?: string }
    | { 'aria-label'?: string; 'aria-labelledby': string }
  );

export type InputProps = OutlineInputProps | QuietInputProps;

/** Empties the input through the native setter, so React fires `onChange`. */
const clearNativeValue = (input: HTMLInputElement) => {
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set;
  setValue?.call(input, '');
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  const {
    variant = 'outline',
    size = 'md',
    label,
    hint,
    error,
    leadingIcon,
    trailingAction,
    onClear,
    clearLabel = 'Clear',
    className,
    wrapperClassName,
    id,
    disabled,
    readOnly,
    value,
    defaultValue,
    onChange,
    'aria-describedby': describedBy,
    ...rest
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

  const field = useField({ id, hint, error, describedBy });

  // Uncontrolled, the clear button follows typing (onChange) only, not form.reset().
  const isControlled = value !== undefined;
  const [innerValue, setInnerValue] = useState(String(defaultValue ?? ''));
  const currentValue = isControlled ? String(value ?? '') : innerValue;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setInnerValue(event.target.value);
    onChange?.(event);
  };

  const isQuiet = variant === 'quiet';
  const ariaLabel = rest['aria-label'];
  const ariaLabelledBy = rest['aria-labelledby'];
  useEffect(() => {
    if (
      process.env.NODE_ENV !== 'production' &&
      isQuiet &&
      !ariaLabel &&
      !ariaLabelledBy
    ) {
      console.error(
        'Input: a quiet input needs an accessible name (aria-label or aria-labelledby).',
      );
    }
  }, [isQuiet, ariaLabel, ariaLabelledBy]);

  const handleClear = () => {
    const input = inputRef.current;
    if (!input) return;
    clearNativeValue(input);
    onClear?.();
    input.focus();
  };

  const action =
    disabled &&
    isValidElement<{ disabled?: boolean }>(trailingAction) &&
    trailingAction.type !== Fragment
      ? cloneElement(trailingAction, { disabled: true })
      : trailingAction;

  const showClear = isQuiet && !readOnly && currentValue !== '';

  return (
    <Field
      controlId={field.controlId}
      messageId={field.messageId}
      label={isQuiet ? undefined : label}
      hint={hint}
      errorText={field.errorText}
      className={wrapperClassName}
    >
      <div
        className={cn(
          fieldBoxVariants({
            variant,
            size,
            readOnly: Boolean(readOnly),
            state: fieldState({ disabled, invalid: field.invalid }),
          }),
          className,
        )}
      >
        {leadingIcon && (
          <span aria-hidden="true" className={fieldIconClasses}>
            {leadingIcon}
          </span>
        )}
        <input
          ref={inputRef}
          className={fieldControlClasses}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          {...field.controlProps}
          {...rest}
        />
        {showClear && (
          <Button
            variant="icon"
            size="sm"
            icon={<CloseIcon />}
            aria-label={clearLabel}
            disabled={disabled}
            onClick={handleClear}
          />
        )}
        {action}
      </div>
    </Field>
  );
});

Input.displayName = 'Input';

export default Input;
