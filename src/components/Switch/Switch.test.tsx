import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { createRef, useState } from 'react';
import { Switch } from '.';

const FOCUS_RING = [
  'focus:outline-none',
  'focus-visible:outline',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-2',
  'focus-visible:outline-focus',
];

const getSwitch = () => screen.getByRole('switch');
const knobOf = (element: HTMLElement) =>
  element.firstElementChild as HTMLElement;

describe('Switch', () => {
  describe('semantics', () => {
    it('is a button with role="switch", off by default', () => {
      render(<Switch aria-label="Do not disturb" />);
      const toggle = getSwitch();
      expect(toggle.tagName).toBe('BUTTON');
      expect(toggle).toHaveAttribute('type', 'button');
      expect(toggle).toHaveAttribute('aria-checked', 'false');
      expect(toggle).toHaveAccessibleName('Do not disturb');
    });

    it('takes its name from aria-labelledby', () => {
      render(
        <>
          <span id="dnd-title">Do not disturb</span>
          <Switch aria-labelledby="dnd-title" />
        </>,
      );
      expect(getSwitch()).toHaveAccessibleName('Do not disturb');
    });

    it('hides the knob from assistive tech', () => {
      render(<Switch aria-label="Sounds" />);
      expect(knobOf(getSwitch())).toHaveAttribute('aria-hidden', 'true');
    });

    it('does not submit a surrounding form', () => {
      const onSubmit = jest.fn((event: React.FormEvent) =>
        event.preventDefault(),
      );
      render(
        <form onSubmit={onSubmit}>
          <Switch aria-label="Sounds" />
        </form>,
      );
      fireEvent.click(getSwitch());
      expect(onSubmit).not.toHaveBeenCalled();
      expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
    });
  });

  describe('uncontrolled', () => {
    it('toggles on each click and reports the new value', () => {
      const onCheckedChange = jest.fn();
      render(<Switch aria-label="Sounds" onCheckedChange={onCheckedChange} />);
      fireEvent.click(getSwitch());
      expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
      fireEvent.click(getSwitch());
      expect(getSwitch()).toHaveAttribute('aria-checked', 'false');
      expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
    });

    it('starts from defaultChecked', () => {
      const onCheckedChange = jest.fn();
      render(
        <Switch
          aria-label="Sounds"
          defaultChecked
          onCheckedChange={onCheckedChange}
        />,
      );
      expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
      fireEvent.click(getSwitch());
      expect(getSwitch()).toHaveAttribute('aria-checked', 'false');
      expect(onCheckedChange).toHaveBeenCalledWith(false);
    });
  });

  describe('controlled', () => {
    it('shows exactly `checked` and only reports the requested value', () => {
      const onCheckedChange = jest.fn();
      const { rerender } = render(
        <Switch
          aria-label="Sounds"
          checked={false}
          onCheckedChange={onCheckedChange}
        />,
      );
      fireEvent.click(getSwitch());
      expect(onCheckedChange).toHaveBeenCalledWith(true);
      expect(getSwitch()).toHaveAttribute('aria-checked', 'false');

      rerender(
        <Switch
          aria-label="Sounds"
          checked
          onCheckedChange={onCheckedChange}
        />,
      );
      expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
      fireEvent.click(getSwitch());
      expect(onCheckedChange).toHaveBeenLastCalledWith(false);
      expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
    });

    it('follows the caller state', () => {
      const Controlled = () => {
        const [on, setOn] = useState(true);
        return (
          <>
            <Switch aria-label="Sounds" checked={on} onCheckedChange={setOn} />
            <output>{on ? 'On' : 'Off'}</output>
          </>
        );
      };
      render(<Controlled />);
      fireEvent.click(getSwitch());
      expect(getSwitch()).toHaveAttribute('aria-checked', 'false');
      expect(screen.getByText('Off')).toBeInTheDocument();
    });
  });

  describe('onClick', () => {
    it('runs the caller onClick before toggling', () => {
      const onClick = jest.fn();
      render(<Switch aria-label="Sounds" onClick={onClick} />);
      fireEvent.click(getSwitch());
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
    });

    it('cancels the toggle when onClick calls preventDefault', () => {
      const onCheckedChange = jest.fn();
      render(
        <Switch
          aria-label="Sounds"
          onClick={(event) => event.preventDefault()}
          onCheckedChange={onCheckedChange}
        />,
      );
      fireEvent.click(getSwitch());
      expect(getSwitch()).toHaveAttribute('aria-checked', 'false');
      expect(onCheckedChange).not.toHaveBeenCalled();
    });
  });

  describe('disabled', () => {
    it.each([false, true])(
      'ignores clicks and keeps its state (checked=%s)',
      (initial) => {
        const onCheckedChange = jest.fn();
        render(
          <Switch
            aria-label="Sounds"
            disabled
            defaultChecked={initial}
            onCheckedChange={onCheckedChange}
          />,
        );
        const toggle = getSwitch();
        expect(toggle).toBeDisabled();
        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute('aria-checked', String(initial));
        expect(onCheckedChange).not.toHaveBeenCalled();
        expect(toggle).toHaveClass(
          initial ? 'bg-brand' : 'bg-border-strong',
          'disabled:opacity-45',
          'disabled:cursor-not-allowed',
        );
      },
    );
  });

  describe('accessible name', () => {
    it('logs an error without aria-label or aria-labelledby', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      try {
        // @ts-expect-error a switch needs aria-label or aria-labelledby
        render(<Switch />);
        expect(spy).toHaveBeenCalledWith(
          expect.stringContaining('Switch: a switch needs an accessible name'),
        );
      } finally {
        spy.mockRestore();
      }
    });

    it('logs nothing with a name', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      try {
        render(<Switch aria-label="Sounds" />);
        expect(spy).not.toHaveBeenCalled();
      } finally {
        spy.mockRestore();
      }
    });
  });

  describe('look', () => {
    it('off: border-strong track, knob at the start', () => {
      render(<Switch aria-label="Sounds" />);
      const toggle = getSwitch();
      expect(toggle).toHaveClass(
        'h-6.5',
        'w-11',
        'rounded-parley-full',
        'border-0',
        'bg-border-strong',
      );
      expect(toggle).not.toHaveClass('bg-brand');
      expect(knobOf(toggle)).toHaveClass(
        'absolute',
        'left-0.75',
        'top-0.75',
        'h-5',
        'w-5',
        'rounded-parley-full',
        'bg-on-brand',
        'translate-x-0',
      );
    });

    it('on: brand track, knob moved 18px', () => {
      render(<Switch aria-label="Sounds" defaultChecked />);
      const toggle = getSwitch();
      expect(toggle).toHaveClass('bg-brand');
      expect(toggle).not.toHaveClass('bg-border-strong');
      expect(knobOf(toggle)).toHaveClass('translate-x-4.5');
      expect(knobOf(toggle)).not.toHaveClass('translate-x-0');
    });

    it('shows the focus ring on keyboard focus only', () => {
      render(<Switch aria-label="Sounds" />);
      expect(getSwitch()).toHaveClass(...FOCUS_RING);
    });

    it('animates over 120ms, with no transition under reduced motion', () => {
      render(<Switch aria-label="Sounds" />);
      const toggle = getSwitch();
      expect(toggle).toHaveClass(
        'transition-colors',
        'duration-120',
        'motion-reduce:transition-none',
      );
      expect(knobOf(toggle)).toHaveClass(
        'transition-transform',
        'duration-120',
        'motion-reduce:transition-none',
      );
    });
  });

  describe('pass-through', () => {
    it('lets caller classes win and passes other props', () => {
      render(
        <Switch
          aria-label="Sounds"
          className="ml-2 bg-success"
          data-testid="sounds"
          id="sounds"
        />,
      );
      const toggle = getSwitch();
      expect(toggle).toHaveClass('bg-success', 'ml-2');
      expect(toggle).not.toHaveClass('bg-border-strong');
      expect(toggle).toHaveAttribute('data-testid', 'sounds');
      expect(toggle).toHaveAttribute('id', 'sounds');
    });

    it('forwards the ref to the button', () => {
      const ref = createRef<HTMLButtonElement>();
      render(<Switch aria-label="Sounds" ref={ref} />);
      expect(ref.current).toBe(getSwitch());
    });
  });
});
