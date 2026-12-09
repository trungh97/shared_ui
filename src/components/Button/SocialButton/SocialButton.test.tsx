import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { createRef, type ReactElement } from 'react';
import {
  FacebookGrayIcon,
  FacebookIcon,
  GoogleGrayIcon,
  GoogleIcon,
} from '@components/Icons';
import { FacebookSignInButton, GoogleSignInButton } from '.';

const SECONDARY_LG = [
  'bg-surface',
  'text-ink',
  'border-border-strong',
  'hover:bg-fill',
  'active:bg-fill-hover',
  'h-control-lg',
  'px-5',
  'rounded-parley-md',
  'text-body-strong',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-2',
  'focus-visible:outline-focus',
  'disabled:opacity-45',
];

const logoOf = (button: HTMLElement) => button.querySelector('svg')?.outerHTML;
/** The logo's markup on its own, to compare with the one inside the button. */
const markup = (icon: ReactElement) => {
  const { container, unmount } = render(icon);
  const html = container.innerHTML;
  unmount();
  return html;
};

describe('GoogleSignInButton', () => {
  it('uses the secondary lg full-width look with the colour logo and its label', () => {
    render(<GoogleSignInButton />);
    const button = screen.getByRole('button', { name: 'Continue with Google' });
    expect(button).toHaveClass(...SECONDARY_LG, 'w-full');
    expect(button.className).not.toMatch(/shadow|gray-|social-/);
    expect(button).toHaveAttribute('type', 'button');
    expect(logoOf(button)).toBe(markup(<GoogleIcon />));
    expect(button.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows customText and the gray logo for the gray theme', () => {
    render(
      <GoogleSignInButton theme="gray" customText="Sign up with Google" />,
    );
    const button = screen.getByRole('button', { name: 'Sign up with Google' });
    expect(logoOf(button)).toBe(markup(<GoogleGrayIcon />));
  });

  it('becomes a 48px icon-only square that keeps its label as the name', () => {
    render(<GoogleSignInButton supportingText={false} />);
    const button = screen.getByRole('button', { name: 'Continue with Google' });
    expect(button).toHaveClass('h-control-lg', 'w-control-lg', 'px-0');
    expect(button).not.toHaveClass('w-full', 'px-5');
    expect(button).toHaveTextContent('');
  });

  it('passes props, className and the ref through, and respects disabled', () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = jest.fn();
    render(
      <GoogleSignInButton
        ref={ref}
        className="mt-3"
        disabled
        onClick={onClick}
        data-testid="google"
      />,
    );
    const button = screen.getByTestId('google');
    expect(ref.current).toBe(button);
    expect(button).toHaveClass('mt-3', 'w-full');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('FacebookSignInButton', () => {
  it('uses the secondary lg full-width look with the colour logo and its label', () => {
    render(<FacebookSignInButton />);
    const button = screen.getByRole('button', {
      name: 'Sign in with Facebook',
    });
    expect(button).toHaveClass(...SECONDARY_LG, 'w-full');
    expect(button.className).not.toMatch(/bg-social|text-white/);
    expect(logoOf(button)).toBe(markup(<FacebookIcon />));
  });

  it('shows the gray logo for the gray theme', () => {
    render(<FacebookSignInButton theme="gray" />);
    expect(logoOf(screen.getByRole('button'))).toBe(
      markup(<FacebookGrayIcon />),
    );
  });

  it('becomes icon-only without supporting text, keeping its name', () => {
    const onClick = jest.fn();
    render(<FacebookSignInButton supportingText={false} onClick={onClick} />);
    const button = screen.getByRole('button', {
      name: 'Sign in with Facebook',
    });
    expect(button).toHaveClass('w-control-lg', 'px-0');
    expect(button).not.toHaveClass('w-full', 'px-5');
    expect(button).toHaveAttribute('aria-label', 'Sign in with Facebook');
    expect(button).toHaveTextContent('');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
