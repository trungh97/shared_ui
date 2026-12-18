import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { createRef } from 'react';
import * as components from '..';
import { Banner, type BannerTone } from '.';

const FOCUS_RING = [
  'focus:outline-none',
  'focus-visible:outline',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-2',
  'focus-visible:outline-focus',
];

const iconOf = (banner: HTMLElement) =>
  banner.querySelector('svg') as SVGSVGElement;

/** The path that tells the circle-"!" icon from the check. */
const CHECK_PATH = 'm5 12.5 4.5 4.5L19 7.5';
const isCheck = (icon: SVGSVGElement) =>
  icon.querySelector('path')?.getAttribute('d') === CHECK_PATH;
const isErrorCircle = (icon: SVGSVGElement) =>
  icon.querySelector('circle') !== null;

describe('Banner', () => {
  describe('tones', () => {
    it('defaults to warning: status role, warning colours, circle icon', () => {
      render(<Banner>Reconnecting…</Banner>);
      const banner = screen.getByRole('status');
      expect(banner).toHaveTextContent('Reconnecting…');
      expect(banner).toHaveClass('bg-warning-soft', 'text-warning-text');
      expect(isErrorCircle(iconOf(banner))).toBe(true);
    });

    it.each<[BannerTone, 'status' | 'alert', string, string]>([
      ['warning', 'status', 'bg-warning-soft', 'text-warning-text'],
      ['danger', 'alert', 'bg-danger-soft', 'text-danger-text'],
      ['success', 'status', 'bg-success-soft', 'text-success-text'],
    ])('%s has role %s and its soft colours', (tone, role, bg, text) => {
      render(<Banner tone={tone}>Message</Banner>);
      expect(screen.getByRole(role)).toHaveClass(bg, text);
    });

    it('uses the circle icon for danger and the check for success', () => {
      render(
        <>
          <Banner tone="danger">Offline</Banner>
          <Banner tone="success">Back online</Banner>
        </>,
      );
      expect(isErrorCircle(iconOf(screen.getByRole('alert')))).toBe(true);
      expect(isCheck(iconOf(screen.getByRole('status')))).toBe(true);
    });

    it('keeps the role of its tone even when a role is passed', () => {
      // `role` is left out of the props type; at run time the tone's role still wins.
      const props = { role: 'note' } as Record<string, string>;
      render(
        <Banner tone="danger" {...props}>
          Offline
        </Banner>,
      );
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('hides the icon from assistive tech, so the words carry the meaning', () => {
      render(<Banner tone="success">Back online</Banner>);
      const icon = iconOf(screen.getByRole('status'));
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByRole('status')).toHaveAccessibleName('');
      expect(screen.getByRole('status')).toHaveTextContent('Back online');
    });
  });

  describe('layout', () => {
    it('is a full-width row with the Parley spacing and caption text', () => {
      render(<Banner>Reconnecting…</Banner>);
      expect(screen.getByRole('status')).toHaveClass(
        'flex',
        'w-full',
        'items-center',
        'gap-2.5',
        'min-h-9',
        'px-4',
        'py-2',
        'text-caption',
        'font-medium',
      );
    });

    it('keeps the 20px icon from shrinking', () => {
      render(<Banner>Reconnecting…</Banner>);
      expect(iconOf(screen.getByRole('status'))).toHaveClass(
        'size-icon-md',
        'shrink-0',
      );
    });

    it('lets long text wrap, unbroken words too', () => {
      render(<Banner>Text</Banner>);
      expect(screen.getByText('Text')).toHaveClass(
        'min-w-0',
        'flex-1',
        'break-words',
      );
    });

    it('has no radius, border or shadow', () => {
      render(<Banner>Text</Banner>);
      expect(screen.getByRole('status').className).not.toMatch(
        /\b(rounded|border|shadow)/,
      );
    });
  });

  describe('action', () => {
    it('renders a named button on the right that calls onAction', () => {
      const onAction = jest.fn();
      render(
        <Banner tone="danger" actionLabel="Retry" onAction={onAction}>
          You&apos;re offline.
        </Banner>,
      );
      const action = screen.getByRole('button', { name: 'Retry' });
      expect(action).toHaveAttribute('type', 'button');
      expect(action).toHaveClass(
        'ml-auto',
        'flex-none',
        'font-bold',
        'underline',
        'text-current',
        'bg-transparent',
        'border-0',
        ...FOCUS_RING,
      );
      fireEvent.click(action);
      expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('does not submit a surrounding form', () => {
      const onSubmit = jest.fn((event: React.FormEvent) =>
        event.preventDefault(),
      );
      const onAction = jest.fn();
      render(
        <form onSubmit={onSubmit}>
          <Banner tone="danger" actionLabel="Retry" onAction={onAction}>
            Offline
          </Banner>
        </form>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
      expect(onAction).toHaveBeenCalledTimes(1);
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('renders no button without both actionLabel and onAction', () => {
      render(
        <>
          <Banner actionLabel="Retry">Label only</Banner>
          <Banner onAction={jest.fn()}>Handler only</Banner>
          <Banner>Neither</Banner>
        </>,
      );
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('API', () => {
    it('forwards its ref to the root div', () => {
      const ref = createRef<HTMLDivElement>();
      render(<Banner ref={ref}>Text</Banner>);
      expect(ref.current).toBe(screen.getByRole('status'));
      expect(ref.current?.tagName).toBe('DIV');
    });

    it('passes className through, caller classes win', () => {
      render(<Banner className="custom px-6">Text</Banner>);
      const banner = screen.getByRole('status');
      expect(banner).toHaveClass('px-6', 'custom');
      expect(banner).not.toHaveClass('px-4');
    });

    it('passes other props through', () => {
      render(
        <Banner data-testid="conn" id="conn-banner" aria-live="polite">
          Text
        </Banner>,
      );
      const banner = screen.getByTestId('conn');
      expect(banner).toHaveAttribute('id', 'conn-banner');
      expect(banner).toHaveAttribute('aria-live', 'polite');
    });

    it('is exported from the components barrel', () => {
      expect(components.Banner).toBe(Banner);
    });
  });
});
