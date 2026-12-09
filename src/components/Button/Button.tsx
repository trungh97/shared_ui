import React, {
  forwardRef,
  useEffect,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@utils/cn';
import Spinner from './Spinner';
import type { ButtonSize, ButtonVariant } from './types';

/** Parley button classes. Every value is a design token (see `tailwind.config.js`). */
export const buttonVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap',
    'border border-transparent font-semibold',
    'transition-colors motion-reduce:transition-none',
    'focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    'disabled:pointer-events-none disabled:opacity-45',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-pressed',
        secondary:
          'border-border-strong bg-surface text-ink hover:bg-fill active:bg-fill-hover',
        ghost:
          'bg-transparent text-brand-text hover:bg-brand-soft active:bg-brand-soft',
        danger:
          'bg-danger text-on-danger hover:bg-danger-hover active:bg-danger-hover',
        icon: 'bg-transparent text-ink-muted hover:bg-fill active:bg-fill-hover',
      },
      size: {
        sm: 'h-control-sm rounded-parley-sm px-3 text-caption font-semibold',
        md: 'h-control-md rounded-parley-md px-4 text-label font-semibold',
        lg: 'h-control-lg rounded-parley-md px-5 text-body-strong',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    compoundVariants: [
      { variant: 'icon', className: 'rounded-parley-full px-0' },
      { variant: 'icon', size: 'sm', className: 'w-control-sm' },
      { variant: 'icon', size: 'md', className: 'w-control-md' },
      { variant: 'icon', size: 'lg', className: 'w-control-lg' },
      { variant: 'icon', fullWidth: true, className: 'w-full' },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  },
);

type BaseButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children'
> & {
  /** sm 32px (dense rows), md 40px (default), lg 48px (compact and auth pages). */
  size?: ButtonSize;
  /** Fill the container's width (sheets, auth forms). */
  fullWidth?: boolean;
  /** Keep the label, show a spinner, and block clicks until the work is done. */
  loading?: boolean;
};

export type TextButtonProps = BaseButtonProps & {
  variant?: Exclude<ButtonVariant, 'icon'>;
  /** What happens, in sentence case: "Send", "Create group". */
  label: string;
  leadingIcon?: ReactElement;
  trailingIcon?: ReactElement;
  icon?: never;
};

/** An icon-only, round button. It must have an accessible name. */
export type IconButtonProps = BaseButtonProps & {
  variant: 'icon';
  icon: ReactElement;
  label?: never;
  leadingIcon?: never;
  trailingIcon?: never;
} & (
    | { 'aria-label': string; 'aria-labelledby'?: string }
    | { 'aria-label'?: string; 'aria-labelledby': string }
  );

export type ButtonProps = TextButtonProps | IconButtonProps;

const IconSlot = ({ children }: { children: ReactNode }) => (
  <span
    aria-hidden="true"
    className="inline-flex size-icon-md shrink-0 items-center justify-center stroke-current *:size-full"
  >
    {children}
  </span>
);

const Button = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    loading = false,
    label,
    icon,
    leadingIcon,
    trailingIcon,
    className,
    disabled,
    type = 'button',
    ...rest
  } = props;

  const ariaLabel = rest['aria-label'];
  const ariaLabelledBy = rest['aria-labelledby'];
  useEffect(() => {
    if (
      process.env.NODE_ENV !== 'production' &&
      variant === 'icon' &&
      !ariaLabel &&
      !ariaLabelledBy
    ) {
      console.error(
        'Button: an icon-only button needs an accessible name (aria-label or aria-labelledby).',
      );
    }
  }, [variant, ariaLabel, ariaLabelledBy]);

  const isIconOnly = variant === 'icon';
  const leading = loading ? <Spinner /> : isIconOnly ? icon : leadingIcon;

  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {leading && <IconSlot>{leading}</IconSlot>}
      {!isIconOnly && label}
      {!isIconOnly && trailingIcon && <IconSlot>{trailingIcon}</IconSlot>}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;
