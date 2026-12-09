import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { createRef } from 'react';
import { AddIcon, SearchIcon } from '@components/Icons';
import { Button } from '.';

const FOCUS_RING = [
  'focus-visible:outline',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-2',
  'focus-visible:outline-focus',
];

describe('Button', () => {
  describe('variants', () => {
    it.each([
      [
        'primary',
        [
          'bg-brand',
          'text-on-brand',
          'hover:bg-brand-hover',
          'active:bg-brand-pressed',
        ],
      ],
      [
        'secondary',
        [
          'bg-surface',
          'text-ink',
          'border',
          'border-border-strong',
          'hover:bg-fill',
          'active:bg-fill-hover',
        ],
      ],
      [
        'ghost',
        [
          'bg-transparent',
          'text-brand-text',
          'hover:bg-brand-soft',
          'active:bg-brand-soft',
        ],
      ],
      [
        'danger',
        [
          'bg-danger',
          'text-on-danger',
          'hover:bg-danger-hover',
          'active:bg-danger-hover',
        ],
      ],
    ] as const)('renders %s with its Parley tokens', (variant, classes) => {
      render(<Button variant={variant} label="Go" />);
      const button = screen.getByRole('button', { name: 'Go' });
      expect(button).toHaveClass(
        ...classes,
        'font-semibold',
        'gap-2',
        'whitespace-nowrap',
      );
      expect(button.className).not.toMatch(/shadow/);
    });

    it('defaults to primary and md', () => {
      render(<Button label="Send" />);
      expect(screen.getByRole('button', { name: 'Send' })).toHaveClass(
        'bg-brand',
        'h-control-md',
      );
    });

    it('renders the icon variant round, square and muted, with the icon only', () => {
      render(
        <Button
          variant="icon"
          aria-label="New chat"
          icon={<AddIcon data-testid="icon" />}
        />,
      );
      const button = screen.getByRole('button', { name: 'New chat' });
      expect(button).toHaveClass(
        'bg-transparent',
        'text-ink-muted',
        'hover:bg-fill',
        'active:bg-fill-hover',
        'rounded-parley-full',
        'h-control-md',
        'w-control-md',
        'px-0',
      );
      expect(button).not.toHaveClass('rounded-parley-md', 'px-4');
      expect(button).toHaveTextContent('');
      expect(screen.getByTestId('icon')).toBeInTheDocument();
    });
  });

  describe('sizes', () => {
    it('keeps the variant text colour next to the size text style', () => {
      render(<Button variant="danger" size="sm" label="Leave group" />);
      expect(screen.getByRole('button', { name: 'Leave group' })).toHaveClass(
        'text-on-danger',
        'text-caption',
        'font-semibold',
      );
    });

    it('lets fullWidth win on an icon button too', () => {
      render(
        <Button variant="icon" fullWidth aria-label="Add" icon={<AddIcon />} />,
      );
      const button = screen.getByRole('button', { name: 'Add' });
      expect(button).toHaveClass('w-full');
      expect(button).not.toHaveClass('w-control-md');
    });

    it.each([
      [
        'sm',
        [
          'h-control-sm',
          'px-3',
          'rounded-parley-sm',
          'text-caption',
          'font-semibold',
        ],
      ],
      [
        'md',
        [
          'h-control-md',
          'px-4',
          'rounded-parley-md',
          'text-label',
          'font-semibold',
        ],
      ],
      ['lg', ['h-control-lg', 'px-5', 'rounded-parley-md', 'text-body-strong']],
    ] as const)('renders %s', (size, classes) => {
      render(<Button size={size} label="Go" />);
      expect(screen.getByRole('button', { name: 'Go' })).toHaveClass(
        ...classes,
      );
    });

    it.each([
      ['sm', 'w-control-sm'],
      ['md', 'w-control-md'],
      ['lg', 'w-control-lg'],
    ] as const)('makes the %s icon button square', (size, width) => {
      render(
        <Button
          variant="icon"
          size={size}
          aria-label="Add"
          icon={<AddIcon />}
        />,
      );
      expect(screen.getByRole('button', { name: 'Add' })).toHaveClass(width);
    });

    it('fills its container with fullWidth', () => {
      render(<Button fullWidth label="Sign in" />);
      expect(screen.getByRole('button', { name: 'Sign in' })).toHaveClass(
        'w-full',
      );
    });
  });

  it('shows the focus ring on keyboard focus only, and disables like the design', () => {
    render(<Button label="Go" />);
    expect(screen.getByRole('button')).toHaveClass(
      ...FOCUS_RING,
      'focus:outline-none',
      'disabled:opacity-45',
      'disabled:pointer-events-none',
    );
  });

  it('does not fire onClick when disabled', () => {
    const onClick = jest.fn();
    render(<Button label="Save" disabled onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  describe('loading', () => {
    it('keeps the label, shows a spinner in place of the leading icon and blocks clicks', () => {
      const onClick = jest.fn();
      render(
        <Button
          label="Send"
          loading
          leadingIcon={<SearchIcon data-testid="lead" />}
          onClick={onClick}
        />,
      );
      const button = screen.getByRole('button', { name: 'Send' });
      expect(button).toHaveTextContent('Send');
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(button).toBeDisabled();
      expect(screen.getByTestId('button-spinner')).toHaveClass(
        'animate-spin',
        'motion-reduce:animate-none',
      );
      expect(screen.queryByTestId('lead')).not.toBeInTheDocument();
      fireEvent.click(button);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('puts the spinner before the label when there is no icon', () => {
      render(<Button label="Send" loading />);
      const button = screen.getByRole('button', { name: 'Send' });
      expect(button.firstElementChild).toContainElement(
        screen.getByTestId('button-spinner'),
      );
    });

    it('replaces the icon of an icon button', () => {
      render(
        <Button
          variant="icon"
          aria-label="Attach"
          loading
          icon={<AddIcon data-testid="icon" />}
        />,
      );
      expect(screen.getByTestId('button-spinner')).toBeInTheDocument();
      expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
    });

    it('does not submit its form', () => {
      const onSubmit = jest.fn((event: React.FormEvent) =>
        event.preventDefault(),
      );
      render(
        <form onSubmit={onSubmit}>
          <Button type="submit" label="Sign in" loading />
        </form>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('is not busy by default', () => {
      render(<Button label="Send" />);
      expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
    });
  });

  describe('icons', () => {
    it('renders leading and trailing icons around the label, hidden and 20px', () => {
      render(
        <Button
          label="Next"
          leadingIcon={<SearchIcon data-testid="lead" />}
          trailingIcon={<AddIcon data-testid="trail" />}
        />,
      );
      const button = screen.getByRole('button', { name: 'Next' });
      const [first, last] = [button.firstElementChild, button.lastElementChild];
      expect(first).toContainElement(screen.getByTestId('lead'));
      expect(last).toContainElement(screen.getByTestId('trail'));
      for (const slot of [first, last]) {
        expect(slot).toHaveAttribute('aria-hidden', 'true');
        expect(slot).toHaveClass('size-icon-md', 'stroke-current');
      }
      expect(button.childNodes[1].textContent).toBe('Next');
    });

    it('renders a trailing icon on its own', () => {
      render(
        <Button label="Next" trailingIcon={<AddIcon data-testid="trail" />} />,
      );
      expect(screen.getByRole('button').lastElementChild).toContainElement(
        screen.getByTestId('trail'),
      );
    });
  });

  describe('accessible name of an icon button', () => {
    let consoleError: jest.SpyInstance;
    beforeEach(() => {
      consoleError = jest
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);
    });
    afterEach(() => consoleError.mockRestore());

    it('fails without an accessible name', () => {
      // @ts-expect-error An icon button needs aria-label or aria-labelledby.
      render(<Button variant="icon" icon={<AddIcon />} />);
      expect(consoleError).toHaveBeenCalledWith(
        expect.stringContaining('icon-only button needs an accessible name'),
      );
    });

    it('accepts aria-labelledby', () => {
      render(
        <>
          <span id="lbl">Emoji</span>
          <Button variant="icon" aria-labelledby="lbl" icon={<AddIcon />} />
        </>,
      );
      expect(screen.getByRole('button', { name: 'Emoji' })).toBeInTheDocument();
      expect(consoleError).not.toHaveBeenCalled();
    });
  });

  it('defaults type to button and lets the caller set submit', () => {
    render(
      <>
        <Button label="One" />
        <Button label="Two" type="submit" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute(
      'type',
      'button',
    );
    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute(
      'type',
      'submit',
    );
  });

  it('forwards the ref and passes className, style and other props through, caller classes winning', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button
        ref={ref}
        label="Go"
        className="mt-3 rounded-parley-sm px-6"
        style={{ minWidth: 120 }}
        data-testid="btn"
      />,
    );
    const button = screen.getByTestId('btn');
    expect(ref.current).toBe(button);
    expect(button).toHaveClass('mt-3', 'rounded-parley-sm', 'px-6');
    expect(button).not.toHaveClass('rounded-parley-md', 'px-4');
    expect(button).toHaveStyle({ minWidth: '120px' });
  });
});
