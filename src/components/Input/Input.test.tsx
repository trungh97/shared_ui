import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { createRef, useState } from 'react';
import { Button } from '@components/Button';
import { EyeIcon, SearchIcon } from '@components/Icons';
import * as components from '@components/index';
import { Input } from '.';

const box = (input: HTMLElement) => input.parentElement as HTMLElement;

describe('Input', () => {
  afterEach(() => jest.restoreAllMocks());

  describe('outline field', () => {
    it('uses the Parley box tokens at the md size by default', () => {
      render(<Input aria-label="Name" />);
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(box(input)).toHaveClass(
        'border',
        'border-border-strong',
        'bg-surface',
        'text-ink',
        'rounded-parley-md',
        'px-3',
        'gap-2',
        'h-control-md',
      );
      expect(input).toHaveClass(
        'text-body',
        'placeholder:text-ink-subtle',
        'bg-transparent',
        'border-0',
        'outline-none',
      );
    });

    it('is 48px at the lg size', () => {
      render(<Input aria-label="Name" size="lg" />);
      const field = box(screen.getByRole('textbox'));
      expect(field).toHaveClass('h-control-lg');
      expect(field).not.toHaveClass('h-control-md');
    });

    it('shows a brand border and a 3px brand-soft halo on focus', () => {
      render(<Input aria-label="Name" />);
      expect(box(screen.getByRole('textbox'))).toHaveClass(
        'focus-within:border-brand',
        'focus-within:ring',
        'focus-within:ring-brand-soft',
      );
    });
  });

  describe('label and hint', () => {
    it('ties the label to the input', () => {
      render(<Input label="Email" />);
      const input = screen.getByLabelText('Email');
      const label = screen.getByText('Email');
      expect(label.tagName).toBe('LABEL');
      expect(label).toHaveAttribute('for', input.id);
      expect(label).toHaveClass('text-label', 'text-ink');
    });

    it('uses a given id for the label', () => {
      render(<Input id="email" label="Email" />);
      expect(screen.getByLabelText('Email')).toHaveAttribute('id', 'email');
    });

    it('shows the hint below and describes the input with it', () => {
      render(<Input label="Email" hint="We never share it." />);
      const input = screen.getByLabelText('Email');
      const hint = screen.getByText('We never share it.');
      expect(hint).toHaveClass('text-caption', 'text-ink-subtle');
      expect(hint).toHaveAttribute('aria-live', 'polite');
      expect(input).toHaveAttribute('aria-describedby', hint.id);
      expect(input).not.toHaveAttribute('aria-invalid');
    });

    it('keeps the caller’s aria-describedby', () => {
      render(<Input label="Email" hint="Hint" aria-describedby="other" />);
      const input = screen.getByLabelText('Email');
      expect(input.getAttribute('aria-describedby')).toMatch(/^other \S+$/);
    });

    it('keeps an empty message line mounted, visually hidden, without hint or error', () => {
      const { container } = render(<Input label="Email" />);
      const message = container.querySelector('[aria-live="polite"]');
      expect(message).toBeEmptyDOMElement();
      expect(message).toHaveClass('empty:sr-only');
      expect(message).not.toHaveClass('empty:hidden', 'hidden');
      expect(screen.getByLabelText('Email')).not.toHaveAttribute(
        'aria-describedby',
      );
    });
  });

  describe('error', () => {
    it('shows a danger border, a danger halo and the message with an icon', () => {
      render(<Input label="Password" error="Use at least 8 characters." />);
      const input = screen.getByLabelText('Password');
      expect(box(input)).toHaveClass(
        'border-danger',
        'focus-within:border-danger',
        'focus-within:ring-danger-soft',
      );
      expect(box(input)).not.toHaveClass('border-border-strong');

      const text = screen.getByText('Use at least 8 characters.');
      const message = text.parentElement as HTMLElement;
      expect(message).toHaveClass('text-caption', 'text-danger-text');
      expect(message).toHaveAttribute('aria-live', 'polite');
      const icon = message.querySelector('svg');
      expect(icon).toHaveAttribute('width', '14');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    it('marks the input invalid and describes it with the error', () => {
      render(<Input label="Password" error="Too short" />);
      const input = screen.getByLabelText('Password');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAccessibleDescription('Too short');
    });

    it('replaces the hint with the error in the same live region', () => {
      const { rerender } = render(<Input label="Name" hint="Your full name" />);
      const region = screen.getByText('Your full name');
      rerender(<Input label="Name" hint="Your full name" error="Required" />);
      expect(screen.queryByText('Your full name')).toBeNull();
      expect(region).toHaveTextContent('Required');
    });

    it('announces a first error in the region that was already mounted', () => {
      const { container, rerender } = render(<Input label="Email" />);
      const region = container.querySelector('[aria-live="polite"]');
      rerender(<Input label="Email" error="Enter your email." />);
      expect(container.querySelector('[aria-live="polite"]')).toBe(region);
      expect(region).toHaveTextContent('Enter your email.');
    });

    it('shows the error look without a message when error is true', () => {
      const { container } = render(<Input label="Name" error />);
      const input = screen.getByLabelText('Name');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(box(input)).toHaveClass('border-danger');
      expect(container.querySelector('svg')).toBeNull();
    });
  });

  describe('quiet field', () => {
    it('is a pill on fill with a transparent border', () => {
      render(<Input variant="quiet" aria-label="Search" />);
      const field = box(screen.getByRole('textbox', { name: 'Search' }));
      expect(field).toHaveClass(
        'rounded-parley-full',
        'bg-fill',
        'border-transparent',
        'focus-within:ring-brand-soft',
      );
      expect(field).not.toHaveClass('bg-surface', 'rounded-parley-md');
    });

    it('logs an error without an accessible name', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      // @ts-expect-error a quiet input needs aria-label or aria-labelledby
      render(<Input variant="quiet" />);
      expect(spy).toHaveBeenCalledWith(
        expect.stringContaining('quiet input needs an accessible name'),
      );
    });

    it('accepts aria-labelledby as its name', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      render(
        <>
          <span id="search-name">Search</span>
          <Input variant="quiet" aria-labelledby="search-name" />
        </>,
      );
      expect(spy).not.toHaveBeenCalled();
      expect(
        screen.getByRole('textbox', { name: 'Search' }),
      ).toBeInTheDocument();
    });

    it('does not take a visible label', () => {
      // @ts-expect-error the quiet field has no visible label
      render(<Input variant="quiet" aria-label="Search" label="Search" />);
      expect(document.querySelector('label')).toBeNull();
    });
  });

  describe('clear button', () => {
    it('shows only while there is a value', () => {
      render(<Input variant="quiet" aria-label="Search" />);
      expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
      fireEvent.change(screen.getByRole('textbox'), {
        target: { value: 'Thao' },
      });
      expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    });

    it('empties an uncontrolled field, fires onChange and onClear, and refocuses', () => {
      const onChange = jest.fn();
      const onClear = jest.fn();
      render(
        <Input
          variant="quiet"
          aria-label="Search"
          defaultValue="Thao"
          onChange={onChange}
          onClear={onClear}
        />,
      );
      const input = screen.getByRole('textbox') as HTMLInputElement;
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(input.value).toBe('');
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][0].target.value).toBe('');
      expect(onClear).toHaveBeenCalledTimes(1);
      expect(input).toHaveFocus();
      expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    });

    it('empties a controlled field through onChange', () => {
      const Controlled = () => {
        const [value, setValue] = useState('Thao');
        return (
          <Input
            variant="quiet"
            aria-label="Search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        );
      };
      render(<Controlled />);
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(screen.getByRole('textbox')).toHaveValue('');
      expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    });

    it('takes a custom name', () => {
      render(
        <Input
          variant="quiet"
          aria-label="Search"
          defaultValue="x"
          clearLabel="Clear search"
        />,
      );
      expect(
        screen.getByRole('button', { name: 'Clear search' }),
      ).toBeInTheDocument();
    });

    it('is not shown on a read-only field', () => {
      render(
        <Input variant="quiet" aria-label="Search" defaultValue="x" readOnly />,
      );
      expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    });

    it('is not offered by the outline field', () => {
      render(<Input label="Name" defaultValue="x" />);
      expect(screen.queryByRole('button')).toBeNull();
    });
  });

  describe('slots', () => {
    it('puts the leading icon before and the trailing action after the input', () => {
      render(
        <Input
          label="Password"
          leadingIcon={<SearchIcon data-testid="lead" />}
          trailingAction={
            <Button
              variant="icon"
              icon={<EyeIcon />}
              aria-label="Show password"
            />
          }
        />,
      );
      const input = screen.getByLabelText('Password');
      const lead = screen.getByTestId('lead').parentElement as HTMLElement;
      const action = screen.getByRole('button', { name: 'Show password' });
      expect(lead).toHaveAttribute('aria-hidden', 'true');
      expect(lead).toHaveClass('size-icon-md', 'text-ink-subtle');
      expect(Array.from(box(input).children)).toEqual([lead, input, action]);
    });
  });

  describe('disabled and read-only', () => {
    it('fades a disabled field and disables its trailing action', () => {
      render(
        <Input
          label="Password"
          disabled
          trailingAction={
            <Button
              variant="icon"
              icon={<EyeIcon />}
              aria-label="Show password"
            />
          }
        />,
      );
      const input = screen.getByLabelText('Password');
      expect(input).toBeDisabled();
      expect(box(input)).toHaveClass('opacity-45', 'cursor-not-allowed');
      expect(
        screen.getByRole('button', { name: 'Show password' }),
      ).toBeDisabled();
    });

    it('disables the clear button of a disabled quiet field', () => {
      render(
        <Input variant="quiet" aria-label="Search" defaultValue="x" disabled />,
      );
      expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled();
    });

    it('shows a read-only field on fill with a light border, still focusable', () => {
      render(<Input label="Username" readOnly defaultValue="thao" />);
      const input = screen.getByLabelText('Username');
      expect(input).toHaveAttribute('readonly');
      expect(input).not.toBeDisabled();
      expect(box(input)).toHaveClass('bg-fill', 'border-border');
      expect(box(input)).not.toHaveClass(
        'bg-surface',
        'border-border-strong',
        'opacity-45',
      );
      input.focus();
      expect(input).toHaveFocus();
    });
  });

  describe('state combinations', () => {
    it('keeps the danger border on a quiet field with an error', () => {
      render(<Input variant="quiet" aria-label="Search" error />);
      const field = box(screen.getByRole('textbox'));
      expect(field).toHaveClass(
        'border-danger',
        'bg-fill',
        'rounded-parley-full',
      );
      expect(field).not.toHaveClass('border-transparent');
    });

    it('gives a read-only quiet field the light border on fill', () => {
      render(<Input variant="quiet" aria-label="Search" readOnly />);
      const field = box(screen.getByRole('textbox'));
      expect(field).toHaveClass('border-border', 'bg-fill');
      expect(field).not.toHaveClass('border-transparent');
    });

    it('keeps the read-only fill next to an error border', () => {
      render(<Input label="Username" readOnly error="Taken" />);
      const field = box(screen.getByLabelText('Username'));
      expect(field).toHaveClass('bg-fill', 'border-danger');
      expect(field).not.toHaveClass('bg-surface', 'border-border');
    });

    it('fades a disabled field with an error and keeps it invalid', () => {
      render(<Input label="Name" disabled error="Required" />);
      const input = screen.getByLabelText('Name');
      expect(box(input)).toHaveClass('opacity-45');
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    it('leaves a Fragment trailing action alone when disabled', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      render(
        <Input
          label="Name"
          disabled
          trailingAction={
            <>
              <button type="button">Inner</button>
            </>
          }
        />,
      );
      expect(spy).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Inner' })).toBeEnabled();
    });
  });

  describe('API', () => {
    it('attaches a callback ref once across re-renders', () => {
      const ref = jest.fn();
      const { rerender } = render(<Input aria-label="Name" ref={ref} />);
      rerender(<Input aria-label="Name" ref={ref} placeholder="x" />);
      expect(ref).toHaveBeenCalledTimes(1);
      expect(ref).toHaveBeenCalledWith(screen.getByRole('textbox'));
    });

    it('forwards the ref to the native input', () => {
      const ref = createRef<HTMLInputElement>();
      render(<Input aria-label="Name" ref={ref} />);
      expect(ref.current).toBe(screen.getByRole('textbox'));
    });

    it('lets the caller’s className win on the box', () => {
      render(<Input aria-label="Name" className="bg-brand-soft px-4" />);
      const field = box(screen.getByRole('textbox'));
      expect(field).toHaveClass('bg-brand-soft', 'px-4');
      expect(field).not.toHaveClass('bg-surface', 'px-3');
    });

    it('puts wrapperClassName on the outer field', () => {
      const { container } = render(
        <Input aria-label="Name" wrapperClassName="flex-1" />,
      );
      expect(container.firstChild).toHaveClass('flex-1', 'flex-col');
    });

    it('passes native attributes through', () => {
      render(<Input aria-label="Email" type="email" placeholder="you@x.vn" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'email');
      expect(input).toHaveAttribute('placeholder', 'you@x.vn');
    });

    it('is exported from the components barrel', () => {
      expect(components.Input).toBe(Input);
    });
  });
});
