import { FacebookGrayIcon, FacebookIcon } from '@components/Icons';
import React, {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactElement,
} from 'react';
import SocialSignInButton from './SocialSignInButton';
import type { Theme } from './types';

export interface FacebookSignInButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Picks the logo: colour (`brand`, `color-with-brand`) or `gray`. */
  theme?: Theme;
  /** Show the label (default). Without it the button is icon-only. */
  supportingText?: boolean;
}

const logo: Record<Theme, ReactElement> = {
  brand: <FacebookIcon />,
  'color-with-brand': <FacebookIcon />,
  gray: <FacebookGrayIcon />,
};

const FacebookSignInButton = forwardRef<
  HTMLButtonElement,
  FacebookSignInButtonProps
>(({ theme = 'brand', ...props }, ref) => (
  <SocialSignInButton
    ref={ref}
    logo={logo[theme]}
    label="Sign in with Facebook"
    {...props}
  />
));

FacebookSignInButton.displayName = 'FacebookSignInButton';

export default FacebookSignInButton;
