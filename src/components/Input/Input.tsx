import { ErrorCircleIcon } from '@components/Icons';
import { cva, VariantProps } from 'class-variance-authority';
import clsx from 'clsx';
import React, { forwardRef, ReactElement, ReactNode } from 'react';
import { InputVariant } from './types';

const styles = cva(
  [
    'flex',
    'justify-between',
    'gap-2',
    'items-center',
    'font-normal',
    'rounded-lg',
    'border',
    'disabled:bg-gray-50',
    'shadow-input',
    'px-3.5',
    'py-2.5',
    'transition-all',
  ],
  {
    variants: {
      variant: {
        default: [
          'focus-within:border-brand-300',
          'focus-within:shadow-input-focus',
          'border-gray-300',
        ],
        'leading-icon': [
          'focus-within:border-brand-300',
          'focus-within:shadow-input-focus',
          'border-gray-300',
        ],
        error: [
          'border-error-300',
          'focus-within:border-error-300',
          'focus-within:shadow-error-input-focus',
        ],
        'trailing-icon': [
          'focus-within:border-brand-300',
          'focus-within:shadow-input-focus',
          'border-gray-300',
        ],
      },
      disabled: {
        true: ['bg-gray-50', 'cursor-not-allowed'],
        false: '',
      },
    },
  },
);

const inputElementStyles = cva(
  'outline-none disabled:cursor-not-allowed disabled:bg-gray-50 w-full',
  {
    variants: {},
  },
);

const inputIcon = cva([], {
  variants: {},
});

const messageStyles = cva([''], {
  variants: {},
});

const dropdown = cva('', {
  variants: {},
});

export interface InputElementProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputElementStyles> {}

const InputElement = forwardRef<HTMLInputElement, InputElementProps>(
  (props, ref) => {
    return <input ref={ref} {...props} />;
  },
);

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof styles> {
  variant?: InputVariant;
  disabled?: boolean;
  icon?: ReactElement;
  message?: string;
  label?: ReactNode;
  wrapperClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = 'default',
      className,
      disabled,
      icon,
      message,
      label,
      wrapperClassName,
      ...props
    },
    ref,
  ) => {
    return (
      <div className={clsx('flex flex-col gap-y-2', wrapperClassName)}>
        {label && (
          <label className="text-sm font-medium text-gray-700">{label}</label>
        )}
        <div className={styles({ variant, disabled, className })}>
          {icon && variant === 'leading-icon' && (
            <span className={inputIcon()}>{icon}</span>
          )}
          <InputElement
            className={inputElementStyles({ className })}
            ref={ref}
            disabled={disabled}
            {...props}
          />
          {variant === 'error' && (
            <span className={inputIcon()}>
              <ErrorCircleIcon size={16} className="text-error-500" />
            </span>
          )}
          {icon && variant === 'trailing-icon' && (
            <span className={inputIcon()}>{icon}</span>
          )}
        </div>
        {variant === 'error' && (
          <span className="text-sm text-error-500">{message}</span>
        )}
      </div>
    );
  },
);

export default Input;
