import { GoogleGrayIcon, GoogleIcon } from '@components/Icons';
import React, {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactElement,
} from 'react';
import SocialSignInButton from './SocialSignInButton';
import type { Theme } from './types';

export interface GoogleSignInButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Picks the logo: colour (`brand`, `color-with-brand`) or `gray`. */
  theme?: Theme;
  /** Show the label (default). Without it the button is icon-only. */
  supportingText?: boolean;
  /** Replaces "Continue with Google". */
  customText?: string;
}

const logo: Record<Theme, ReactElement> = {
  brand: <GoogleIcon />,
  'color-with-brand': <GoogleIcon />,
  gray: <GoogleGrayIcon />,
};

const GoogleSignInButton = forwardRef<
  HTMLButtonElement,
  GoogleSignInButtonProps
>(({ theme = 'brand', customText, ...props }, ref) => (
  <SocialSignInButton
    ref={ref}
    logo={logo[theme]}
    label={customText || 'Continue with Google'}
    {...props}
  />
));

GoogleSignInButton.displayName = 'GoogleSignInButton';

export default GoogleSignInButton;
