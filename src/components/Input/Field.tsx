import { ErrorCircleIcon } from '@components/Icons';
import { cn } from '@utils/cn';
import React, { ReactNode, useId } from 'react';

export type FieldMessageProps = {
  /** Shown below the control while there is no error. */
  hint?: ReactNode;
  /** A message replaces the hint; `true` shows the error look without a message. */
  error?: ReactNode | boolean;
};

const hasText = (node: ReactNode | boolean): node is ReactNode =>
  node !== undefined &&
  node !== null &&
  node !== false &&
  node !== true &&
  node !== '';

/**
 * Ids and ARIA attributes that tie a control to its label and message line.
 * `describedBy` is merged with the caller's own `aria-describedby`.
 */
export const useField = ({
  id,
  hint,
  error,
  describedBy,
}: FieldMessageProps & { id?: string; describedBy?: string }) => {
  const autoId = useId();
  const controlId = id ?? autoId;
  const messageId = `${controlId}-message`;
  const errorText = hasText(error) ? error : undefined;
  const invalid = error === true || errorText !== undefined;
  const message = errorText ?? (hasText(hint) ? hint : undefined);

  return {
    controlId,
    messageId,
    invalid,
    errorText,
    message,
    controlProps: {
      id: controlId,
      'aria-invalid': invalid || undefined,
      'aria-describedby':
        [describedBy, message !== undefined ? messageId : undefined]
          .filter(Boolean)
          .join(' ') || undefined,
    },
  };
};

type FieldProps = {
  controlId: string;
  messageId: string;
  label?: ReactNode;
  hint?: ReactNode;
  errorText?: ReactNode;
  className?: string;
  children: ReactNode;
};

/**
 * The Parley field (`pl-field`): label above, the control, and one line of hint or error below.
 * The message line is always mounted as a polite live region, so an error that replaces the hint
 * is announced.
 */
export const Field = ({
  controlId,
  messageId,
  label,
  hint,
  errorText,
  className,
  children,
}: FieldProps) => (
  <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
    {label && (
      <label htmlFor={controlId} className="text-label text-ink">
        {label}
      </label>
    )}
    {children}
    <p
      id={messageId}
      aria-live="polite"
      className={cn(
        'm-0 text-caption empty:sr-only',
        errorText !== undefined
          ? 'flex items-center gap-1.5 text-danger-text'
          : 'text-ink-subtle',
      )}
    >
      {errorText !== undefined ? (
        <>
          <ErrorCircleIcon size={14} className="shrink-0" />
          <span>{errorText}</span>
        </>
      ) : (
        hasText(hint) && hint
      )}
    </p>
  </div>
);

export default Field;
