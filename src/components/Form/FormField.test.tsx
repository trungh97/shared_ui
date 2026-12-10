import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { MailIcon } from '@components/Icons';
import * as components from '@components/index';
import { Form, FormField } from '.';

const type = (field: HTMLElement, value: string) =>
  fireEvent.change(field, { target: { value } });

const renderEmailForm = (onSubmit = jest.fn()) => {
  render(
    <Form onSubmit={onSubmit}>
      <FormField
        label="Email"
        name="email"
        hint="We never share it."
        rules={[
          { type: 'required', message: 'Enter your email.' },
          { type: 'email', message: 'Use an address like thao@parley.chat.' },
        ]}
      />
      <button type="submit">Sign in</button>
    </Form>,
  );
  return { onSubmit, email: screen.getByLabelText('Email') };
};

describe('FormField', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shows the label above and the hint below', () => {
    const { email } = renderEmailForm();
    expect(email.tagName).toBe('INPUT');
    expect(email).toHaveAccessibleDescription('We never share it.');
    expect(email).not.toHaveAttribute('aria-invalid');
  });

  it('replaces the hint with a rule error on each keystroke, in the live region', () => {
    const { email } = renderEmailForm();
    const region = screen.getByText('We never share it.');

    type(email, 'thao');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription(
      'Use an address like thao@parley.chat.',
    );
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveTextContent('Use an address like thao@parley.chat.');
    expect(screen.queryByText('We never share it.')).toBeNull();
    expect(email.parentElement).toHaveClass('border-danger');

    type(email, 'thao@parley.chat');
    expect(email).not.toHaveAttribute('aria-invalid');
    expect(region).toHaveTextContent('We never share it.');
  });

  it('keeps the required error ahead of the other rules', () => {
    const { email } = renderEmailForm();
    type(email, 'x');
    type(email, '');
    expect(email).toHaveAccessibleDescription('Enter your email.');
  });

  it('prefers the required error even when it is listed last', () => {
    render(
      <Form onSubmit={jest.fn()}>
        <FormField
          label="Email"
          name="email"
          rules={[
            { type: 'email', message: 'Not an email.' },
            { type: 'required', message: 'Enter your email.' },
          ]}
        />
      </Form>,
    );
    const email = screen.getByLabelText('Email');
    type(email, 'x');
    expect(email).toHaveAccessibleDescription('Not an email.');
    type(email, '');
    expect(email).toHaveAccessibleDescription('Enter your email.');
  });

  it('shows the errors found on submit and does not submit', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const { onSubmit, email } = renderEmailForm();
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription('Enter your email.');
  });

  it('submits the typed values', () => {
    const { onSubmit, email } = renderEmailForm();
    type(email, 'thao@parley.chat');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSubmit).toHaveBeenCalledWith({ email: 'thao@parley.chat' });
  });

  it('passes size, slots and wrapperClassName to the input', () => {
    render(
      <Form onSubmit={jest.fn()}>
        <FormField
          label="Email"
          name="email"
          size="lg"
          leadingIcon={<MailIcon data-testid="mail" />}
          wrapperClassName="w-full"
        />
      </Form>,
    );
    const email = screen.getByLabelText('Email');
    expect(email.parentElement).toHaveClass('h-control-lg');
    expect(screen.getByTestId('mail')).toBeInTheDocument();
    expect(email.closest('.flex-col') as HTMLElement).toHaveClass('w-full');
  });

  it('puts the caller’s className on the box, and lets a caller error win', () => {
    render(
      <Form onSubmit={jest.fn()}>
        <FormField label="Email" name="email" className="m-0" error="Taken" />
      </Form>,
    );
    const email = screen.getByLabelText('Email');
    expect(email.parentElement).toHaveClass('m-0', 'border-danger');
    expect(email).toHaveAccessibleDescription('Taken');
  });

  describe('multiline', () => {
    const renderAbout = (onSubmit = jest.fn()) => {
      render(
        <Form onSubmit={onSubmit}>
          <FormField
            multiline
            label="About"
            name="about"
            hint="Shown on your profile."
            rules={[{ type: 'required', message: 'Say something.' }]}
          />
          <button type="submit">Save</button>
        </Form>,
      );
      return { onSubmit, about: screen.getByLabelText('About') };
    };

    it('renders a growing textarea with the hint', () => {
      const { about } = renderAbout();
      expect(about.tagName).toBe('TEXTAREA');
      expect(about).toHaveAttribute('rows', '3');
      expect(about).toHaveClass('resize-none');
      expect(about).toHaveAccessibleDescription('Shown on your profile.');
    });

    it('grows with the form value and scrolls past 8 lines', () => {
      // jsdom has no layout: one 22px line per line of text, at least `rows`.
      jest
        .spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get')
        .mockImplementation(function (this: HTMLTextAreaElement) {
          return Math.max(this.rows, this.value.split('\n').length) * 22;
        });
      const { about } = renderAbout();
      const lines = (n: number) =>
        Array.from({ length: n }, () => 'a').join('\n');

      type(about, lines(5));
      expect(about.style.height).toBe('110px');
      expect(about.style.overflowY).toBe('hidden');

      type(about, lines(12));
      expect(about.style.height).toBe('176px');
      expect(about.style.overflowY).toBe('auto');
    });

    it('validates and submits like a one-line field', () => {
      const { onSubmit, about } = renderAbout();
      type(about, 'Hi');
      type(about, '');
      expect(about).toHaveAttribute('aria-invalid', 'true');
      expect(about).toHaveAccessibleDescription('Say something.');

      type(about, 'Designer in Đà Nẵng.\nOnline 9 to 6.');
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(onSubmit).toHaveBeenCalledWith({
        about: 'Designer in Đà Nẵng.\nOnline 9 to 6.',
      });
    });

    it('does not take input-only props', () => {
      // At runtime the rejected prop reaches the DOM; React warns about it.
      jest.spyOn(console, 'error').mockImplementation(() => {});
      render(
        <Form onSubmit={jest.fn()}>
          <FormField
            multiline
            label="About"
            name="about"
            // @ts-expect-error a textarea field has no leading icon
            leadingIcon={<MailIcon />}
          />
        </Form>,
      );
      expect(screen.getByLabelText('About').tagName).toBe('TEXTAREA');
    });
  });

  it('is exported from the components barrel', () => {
    expect(components.FormField).toBe(FormField);
  });
});
