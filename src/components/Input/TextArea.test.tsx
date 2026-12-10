import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { createRef, useState } from 'react';
import * as components from '@components/index';
import { TextArea } from '.';

const LINE = 22; // the fallback `body` line height jsdom gets

/**
 * jsdom has no layout. Like a browser, report the content height (one line per line of text, at
 * least `rows`), but never less than the current inline height, capped by max-height.
 */
const mockScrollHeight = () =>
  jest
    .spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get')
    .mockImplementation(function (this: HTMLTextAreaElement) {
      const content = Math.max(this.rows, this.value.split('\n').length) * LINE;
      const current = parseFloat(this.style.height);
      const box = Number.isNaN(current) ? this.rows * LINE : current;
      const maxHeight = parseFloat(this.style.maxHeight) || Infinity;
      return Math.max(content, Math.min(box, maxHeight));
    });

const lines = (n: number) =>
  Array.from({ length: n }, (_, i) => `line ${i + 1}`).join('\n');

const box = (textArea: HTMLElement) => textArea.parentElement as HTMLElement;

describe('TextArea', () => {
  afterEach(() => jest.restoreAllMocks());

  describe('growth', () => {
    beforeEach(() => {
      mockScrollHeight();
    });

    it('starts 3 lines tall with no resize handle', () => {
      render(<TextArea aria-label="About" />);
      const textArea = screen.getByRole('textbox') as HTMLTextAreaElement;
      expect(textArea.rows).toBe(3);
      expect(textArea).toHaveClass('resize-none');
      expect(textArea.style.height).toBe(`${3 * LINE}px`);
      expect(textArea.style.overflowY).toBe('hidden');
    });

    it('grows with typed content, caps at 8 lines and scrolls, then shrinks', () => {
      render(<TextArea aria-label="About" />);
      const textArea = screen.getByRole('textbox') as HTMLTextAreaElement;

      fireEvent.change(textArea, { target: { value: lines(5) } });
      expect(textArea.style.height).toBe(`${5 * LINE}px`);
      expect(textArea.style.overflowY).toBe('hidden');

      fireEvent.change(textArea, { target: { value: lines(12) } });
      expect(textArea.style.height).toBe(`${8 * LINE}px`);
      expect(textArea.style.overflowY).toBe('auto');

      fireEvent.change(textArea, { target: { value: lines(2) } });
      expect(textArea.style.height).toBe(`${3 * LINE}px`);
      expect(textArea.style.overflowY).toBe('hidden');
    });

    it('fits a controlled value set from outside', () => {
      const Controlled = () => {
        const [value, setValue] = useState('');
        return (
          <>
            <TextArea
              aria-label="About"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <button type="button" onClick={() => setValue(lines(6))}>
              Fill
            </button>
          </>
        );
      };
      render(<Controlled />);
      fireEvent.click(screen.getByRole('button', { name: 'Fill' }));
      expect(screen.getByRole('textbox').style.height).toBe(`${6 * LINE}px`);
    });

    it('caps the height before measuring, so a full field keeps its scroll position', () => {
      render(<TextArea aria-label="About" defaultValue={lines(12)} />);
      expect(screen.getByRole('textbox').style.maxHeight).toBe(`${8 * LINE}px`);
    });

    it('fits an initial value on mount', () => {
      render(<TextArea aria-label="About" defaultValue={lines(10)} />);
      const textArea = screen.getByRole('textbox');
      expect(textArea.style.height).toBe(`${8 * LINE}px`);
      expect(textArea.style.overflowY).toBe('auto');
    });

    it('still calls the caller’s onChange', () => {
      const onChange = jest.fn();
      render(<TextArea aria-label="About" onChange={onChange} />);
      fireEvent.change(screen.getByRole('textbox'), {
        target: { value: 'Hi' },
      });
      expect(onChange).toHaveBeenCalledTimes(1);
    });
  });

  it('lets rows set the height when not laid out (hidden container)', () => {
    jest
      .spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get')
      .mockReturnValue(0);
    render(<TextArea aria-label="About" defaultValue="Hi" />);
    const textArea = screen.getByRole('textbox');
    expect(textArea.style.height).toBe('');
    expect(textArea.style.overflowY).toBe('');
  });

  it('refits when the width changes', () => {
    mockScrollHeight();
    let notify: () => void = () => {};
    const observe = jest.fn();
    const disconnect = jest.fn();
    const original = global.ResizeObserver;
    global.ResizeObserver = jest.fn((callback: ResizeObserverCallback) => {
      notify = () => callback([], {} as ResizeObserver);
      return { observe, disconnect, unobserve: jest.fn() };
    }) as unknown as typeof ResizeObserver;
    const width = jest
      .spyOn(HTMLTextAreaElement.prototype, 'clientWidth', 'get')
      .mockReturnValue(300);
    try {
      const { unmount } = render(<TextArea aria-label="About" />);
      const textArea = screen.getByRole('textbox') as HTMLTextAreaElement;
      expect(observe).toHaveBeenCalledWith(textArea);

      // The text re-wraps into more lines without a value change.
      textArea.value = lines(4);
      notify();
      expect(textArea.style.height).toBe(`${3 * LINE}px`); // same width: ignored

      width.mockReturnValue(200);
      notify();
      expect(textArea.style.height).toBe(`${4 * LINE}px`);

      unmount();
      expect(disconnect).toHaveBeenCalled();
    } finally {
      global.ResizeObserver = original;
    }
  });

  describe('look and states', () => {
    it('uses the Parley box with a content height', () => {
      render(<TextArea aria-label="About" />);
      const field = box(screen.getByRole('textbox'));
      expect(field).toHaveClass(
        'border-border-strong',
        'bg-surface',
        'rounded-parley-md',
        'px-3',
        'py-2.5',
        'h-auto',
        'items-start',
        'focus-within:border-brand',
        'focus-within:ring',
        'focus-within:ring-brand-soft',
      );
      expect(field).not.toHaveClass('h-control-md');
      expect(screen.getByRole('textbox')).toHaveClass(
        'text-body',
        'placeholder:text-ink-subtle',
      );
    });

    it('shows the error border and halo, and the message with an icon', () => {
      render(<TextArea label="About" error="Too long" />);
      const textArea = screen.getByLabelText('About');
      expect(box(textArea)).toHaveClass(
        'border-danger',
        'focus-within:ring-danger-soft',
      );
      expect(textArea).toHaveAttribute('aria-invalid', 'true');
      expect(textArea).toHaveAccessibleDescription('Too long');
      const message = screen.getByText('Too long').parentElement as HTMLElement;
      expect(message).toHaveClass('text-danger-text');
      expect(message.querySelector('svg')).toHaveAttribute('width', '14');
    });

    it('replaces the hint with the error', () => {
      const { rerender } = render(
        <TextArea label="About" hint="140 at most" />,
      );
      const region = screen.getByText('140 at most');
      expect(screen.getByLabelText('About')).toHaveAccessibleDescription(
        '140 at most',
      );
      rerender(<TextArea label="About" hint="140 at most" error="Too long" />);
      expect(screen.queryByText('140 at most')).toBeNull();
      expect(region).toHaveTextContent('Too long');
    });

    it('fades a disabled field', () => {
      render(<TextArea label="About" disabled />);
      const textArea = screen.getByLabelText('About');
      expect(textArea).toBeDisabled();
      expect(box(textArea)).toHaveClass('opacity-45', 'cursor-not-allowed');
    });

    it('shows a read-only field on fill with a light border, still focusable', () => {
      render(<TextArea label="About" readOnly defaultValue="Hi" />);
      const textArea = screen.getByLabelText('About');
      expect(textArea).toHaveAttribute('readonly');
      expect(box(textArea)).toHaveClass('bg-fill', 'border-border');
      expect(box(textArea)).not.toHaveClass('border-border-strong');
      textArea.focus();
      expect(textArea).toHaveFocus();
    });
  });

  describe('API', () => {
    it('ties the label to the textarea', () => {
      render(<TextArea label="About" />);
      expect(screen.getByLabelText('About').tagName).toBe('TEXTAREA');
    });

    it('forwards the ref to the native textarea', () => {
      const ref = createRef<HTMLTextAreaElement>();
      render(<TextArea aria-label="About" ref={ref} />);
      expect(ref.current).toBe(screen.getByRole('textbox'));
    });

    it('lets the caller’s className win on the box', () => {
      render(<TextArea aria-label="About" className="bg-brand-soft" />);
      const field = box(screen.getByRole('textbox'));
      expect(field).toHaveClass('bg-brand-soft');
      expect(field).not.toHaveClass('bg-surface');
    });

    it('puts wrapperClassName on the outer field', () => {
      const { container } = render(
        <TextArea aria-label="About" wrapperClassName="w-full" />,
      );
      expect(container.firstChild).toHaveClass('w-full', 'flex-col');
    });

    it('is exported from the components barrel', () => {
      expect(components.TextArea).toBe(TextArea);
    });
  });
});
