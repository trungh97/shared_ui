import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import React, { createRef } from 'react';
import { Popover } from './Popover';
import { transformOriginFor } from './surface';

const renderPopover = (
  props: Partial<React.ComponentProps<typeof Popover>> = {},
) =>
  render(
    <>
      <button type="button">Outside</button>
      <Popover content="Popover text" trigger="click" {...props}>
        <button type="button">Open</button>
      </Popover>
    </>,
  );

const open = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
  });
  return screen.getByTestId('popover-panel');
};

describe('Popover', () => {
  it('is closed until its trigger is used', () => {
    renderPopover();

    expect(screen.queryByText('Popover text')).not.toBeInTheDocument();
  });

  it('opens on click and closes on a second click', async () => {
    renderPopover();

    await open();
    expect(screen.getByText('Popover text')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    });
    expect(screen.queryByText('Popover text')).not.toBeInTheDocument();
  });

  it('opens on hover by default', async () => {
    render(
      <Popover content="Hover text">
        <button type="button">Open</button>
      </Popover>,
    );

    await act(async () => {
      fireEvent.mouseEnter(screen.getByRole('button', { name: 'Open' }));
    });

    await waitFor(() =>
      expect(screen.getByText('Hover text')).toBeInTheDocument(),
    );
  });

  it('opens on focus with the focus trigger', async () => {
    render(
      <Popover content="Focus text" trigger="focus">
        <button type="button">Open</button>
      </Popover>,
    );

    await act(async () => {
      screen.getByRole('button', { name: 'Open' }).focus();
    });

    await waitFor(() =>
      expect(screen.getByText('Focus text')).toBeInTheDocument(),
    );
  });

  it('closes on Escape and on a press outside', async () => {
    renderPopover();

    await open();
    await act(async () => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(screen.queryByText('Popover text')).not.toBeInTheDocument();

    await open();
    await act(async () => {
      fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
      fireEvent.mouseDown(screen.getByRole('button', { name: 'Outside' }));
    });
    expect(screen.queryByText('Popover text')).not.toBeInTheDocument();
  });

  it('renders in a portal on the Parley floating surface at z-overlay', async () => {
    const { container } = renderPopover();

    const panel = await open();

    expect(container).not.toContainElement(panel);
    expect(panel).toHaveClass(
      'rounded-parley-md',
      'border',
      'border-border',
      'bg-surface-raised',
      'text-ink',
      'shadow-parley-md',
    );
    expect(panel.parentElement).toHaveClass('z-overlay');
  });

  it('animates in, except under reduced motion, from the side of its trigger', async () => {
    renderPopover({ placement: 'bottom-start' });

    const panel = await open();

    expect(panel).toHaveClass(
      'animate-floating-in',
      'motion-reduce:animate-none',
    );
    expect(panel.style.transformOrigin).toBe('left top');
  });

  it('keeps an arrow filled like the panel and outlined in the border colour', async () => {
    renderPopover();

    const panel = await open();
    const svg = panel.querySelector('svg');

    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass(
      'fill-surface-raised',
      'stroke-surface-raised',
      'text-border',
    );
    expect(svg?.querySelector('path')).toHaveAttribute(
      'stroke',
      'currentColor',
    );
  });

  it('caps its content and lets it scroll', async () => {
    renderPopover();

    await open();

    expect(screen.getByText('Popover text')).toHaveClass(
      'max-h-popover',
      'max-w-popover',
      'overflow-y-auto',
    );
  });

  it('passes className to the panel (caller classes win) and props to the floating element', async () => {
    renderPopover({ className: 'p-4 custom', id: 'tip' });

    const panel = await open();

    expect(panel).toHaveClass('p-4', 'custom');
    expect(panel).not.toHaveClass('p-2');
    expect(panel.parentElement).toHaveAttribute('id', 'tip');
  });

  it('merges a caller style without losing its position', async () => {
    renderPopover({ style: { maxWidth: 400 } });

    const panel = await open();

    expect(panel.parentElement).toHaveStyle({
      maxWidth: '400px',
      position: 'absolute',
    });
  });

  it('forwards its ref to the floating element', async () => {
    const ref = createRef<HTMLDivElement>();
    renderPopover({ ref });

    const panel = await open();

    expect(ref.current).toBe(panel.parentElement);
  });

  it('keeps the trigger handlers it was given', async () => {
    const onClick = jest.fn();
    render(
      <Popover content="Popover text" trigger="click">
        <button type="button" onClick={onClick}>
          Open
        </button>
      </Popover>,
    );

    await open();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Popover text')).toBeInTheDocument();
  });
});

describe('Popover inside a Popover', () => {
  it('keeps both open on a press inside the inner one, and its click runs', async () => {
    const onInner = jest.fn();
    render(
      <>
        <button type="button">Outside</button>
        <Popover
          trigger="click"
          content={
            <Popover
              trigger="click"
              content={
                <button type="button" onClick={onInner}>
                  Inner action
                </button>
              }
            >
              <button type="button">Open inner</button>
            </Popover>
          }
        >
          <button type="button">Open outer</button>
        </Popover>
      </>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Open outer' }));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Open inner' }));
    });
    const inner = screen.getByRole('button', { name: 'Inner action' });
    await act(async () => {
      fireEvent.pointerDown(inner);
      fireEvent.mouseDown(inner);
      fireEvent.click(inner);
    });

    expect(onInner).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Open inner' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Inner action' }),
    ).toBeInTheDocument();

    await act(async () => {
      fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
    });
    expect(
      screen.queryByRole('button', { name: 'Open inner' }),
    ).not.toBeInTheDocument();
  });
});

describe('transformOriginFor', () => {
  it.each([
    ['bottom', 'center top'],
    ['bottom-start', 'left top'],
    ['top-end', 'right bottom'],
    ['right', 'left center'],
    ['left-start', 'right top'],
  ] as const)('%s → %s', (placement, origin) => {
    expect(transformOriginFor(placement)).toBe(origin);
  });
});
