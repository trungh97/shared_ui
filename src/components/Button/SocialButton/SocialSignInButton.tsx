import React, {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactElement,
} from 'react';
import { cn } from '@utils/cn';
import { buttonVariants } from '../Button';

export interface SocialSignInButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** The provider's logo, drawn in its own colours. */
  logo: ReactElement;
  /** "Continue with Google". Shown as text, or used as the accessible name when icon-only. */
  label: string;
  /** Show the label. Without it the button is a 48px icon-only square. */
  supportingText?: boolean;
}

/** The Parley sign-in look shared by the provider buttons: secondary, lg, full width. */
const SocialSignInButton = forwardRef<
  HTMLButtonElement,
  SocialSignInButtonProps
>(
  (
    {
      logo,
      label,
      supportingText = true,
      className,
      type = 'button',
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      aria-label={supportingText ? undefined : label}
      className={cn(
        buttonVariants({
          variant: 'secondary',
          size: 'lg',
          fullWidth: supportingText,
        }),
        !supportingText && 'w-control-lg px-0',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-icon-md shrink-0 items-center justify-center *:size-full"
      >
        {logo}
      </span>
      {supportingText && <span>{label}</span>}
    </button>
  ),
);

SocialSignInButton.displayName = 'SocialSignInButton';

export default SocialSignInButton;
