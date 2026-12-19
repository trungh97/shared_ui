import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import React, { createRef } from 'react';
import { Button } from '../Button';
import { Menu, MenuItem } from '../Menu';
import { Popover } from '../Popover';
import { Dialog, Modal } from '.';

const renderModal = (open = true, onClose = jest.fn()) => {
  const utils = render(
    <>
      <button type="button">Outside</button>
      <Modal open={open} onClose={onClose} title="Contacts">
        <input aria-label="Search" />
      </Modal>
    </>,
  );
  return { ...utils, onClose };
};

describe('Modal', () => {
  it('renders nothing when closed', () => {
    renderModal(false);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders a dialog labelled by its title, with its content', () => {
    renderModal();

    const dialog = screen.getByRole('dialog', { name: 'Contacts' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByLabelText('Search')).toBeInTheDocument();
  });

  it('closes when the open prop turns false', () => {
    const { rerender, onClose } = renderModal();

    rerender(
      <Modal open={false} onClose={onClose} title="Contacts">
        <input aria-label="Search" />
      </Modal>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('calls onClose on Esc', () => {
    const { onClose } = renderModal();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose on a backdrop click', () => {
    const { onClose } = renderModal();

    fireEvent.mouseDown(screen.getByTestId('modal-backdrop'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('prevents the default mousedown action on the backdrop only, so focus can return to the opener', () => {
    renderModal();

    const onScrim = fireEvent.mouseDown(screen.getByTestId('modal-backdrop'));
    const inside = fireEvent.mouseDown(screen.getByLabelText('Search'));

    // fireEvent returns false when the default action was prevented.
    expect(onScrim).toBe(false);
    expect(inside).toBe(true);
  });

  it('does not call onClose on a click inside the panel', () => {
    const { onClose } = renderModal();

    fireEvent.mouseDown(screen.getByLabelText('Search'));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('calls onClose from the close button', () => {
    const { onClose } = renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('moves focus inside when it opens', async () => {
    renderModal();

    const dialog = screen.getByRole('dialog');
    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );
  });

  it('focuses the element given by initialFocus', async () => {
    const InitialFocusModal = () => {
      const searchRef = React.useRef<HTMLInputElement>(null);
      return (
        <Modal
          open
          onClose={jest.fn()}
          title="Contacts"
          initialFocus={searchRef}
        >
          <input ref={searchRef} aria-label="Search" />
        </Modal>
      );
    };
    render(<InitialFocusModal />);

    await waitFor(() => expect(screen.getByLabelText('Search')).toHaveFocus());
  });

  it('keeps focus inside when tabbing past the last element', async () => {
    renderModal();
    const dialog = screen.getByRole('dialog');
    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );

    // FloatingFocusManager surrounds the panel with focus guards. Tabbing out of the last
    // element lands on the closing guard, which sends focus back into the panel.
    const guards = document.querySelectorAll<HTMLElement>(
      '[data-floating-ui-focus-guard]',
    );
    expect(guards.length).toBeGreaterThan(0);
    act(() => {
      guards[guards.length - 1].focus();
    });

    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );
  });

  it('hides the rest of the page from assistive technology while open', () => {
    renderModal();

    expect(
      screen.queryByRole('button', { name: 'Outside' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Outside', hidden: true }),
    ).toBeInTheDocument();
  });
});

describe('Modal with a Popover inside', () => {
  const renderNested = () => {
    const onClose = jest.fn();
    render(
      <Modal open onClose={onClose} title="Contacts">
        <input aria-label="Name" />
        <Popover
          trigger="click"
          content={<button type="button">Inside popover</button>}
        >
          <button type="button">More</button>
        </Popover>
      </Modal>,
    );
    return { onClose };
  };

  // As in a browser: the modal has settled its initial focus, and clicking the trigger focuses it.
  const openPopover = async () => {
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus(),
    );
    await act(async () => {
      const trigger = screen.getByRole('button', { name: 'More' });
      trigger.focus();
      fireEvent.click(trigger);
    });
    expect(screen.getByRole('button', { name: 'More' })).toHaveFocus();
    return screen.getByRole('button', { name: 'Inside popover' });
  };

  it('stays open on a press inside the popover', async () => {
    const { onClose } = renderNested();
    const inside = await openPopover();

    await act(async () => {
      fireEvent.pointerDown(inside);
      fireEvent.mouseDown(inside);
      fireEvent.click(inside);
    });

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes the popover, not itself, on a press elsewhere in the modal', async () => {
    const { onClose } = renderNested();
    await openPopover();

    await act(async () => {
      fireEvent.pointerDown(screen.getByLabelText('Name'));
      fireEvent.mouseDown(screen.getByLabelText('Name'));
    });

    expect(
      screen.queryByRole('button', { name: 'Inside popover' }),
    ).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes the popover on the first Escape and itself on the second', async () => {
    const { onClose } = renderNested();
    await openPopover();

    await act(async () => {
      fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    });

    expect(
      screen.queryByRole('button', { name: 'Inside popover' }),
    ).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('still closes on a press outside both', async () => {
    const { onClose } = renderNested();
    await openPopover();

    await act(async () => {
      fireEvent.pointerDown(screen.getByTestId('modal-backdrop'));
      fireEvent.mouseDown(screen.getByTestId('modal-backdrop'));
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole('button', { name: 'Inside popover' }),
    ).not.toBeInTheDocument();
  });
});

describe('Dialog', () => {
  const panel = () => screen.getByRole('dialog');

  it('is the component exported as Modal', () => {
    expect(Modal).toBe(Dialog);
  });

  it('renders the Parley dialog panel over the scrim, at the modal layer', () => {
    render(
      <Dialog open onClose={jest.fn()} title="Leave Design review?">
        Body
      </Dialog>,
    );

    expect(panel()).toHaveClass(
      'max-w-dialog',
      'gap-4',
      'p-6',
      'rounded-parley-xl',
      'bg-surface-raised',
      'shadow-parley-lg',
    );
    expect(screen.getByTestId('modal-backdrop')).toHaveClass(
      'z-modal',
      'bg-scrim',
    );
  });

  it('is 560px wide with size="wide"', () => {
    render(
      <Dialog open onClose={jest.fn()} title="New message" size="wide">
        Body
      </Dialog>,
    );

    expect(panel()).toHaveClass('max-w-dialog-wide');
    expect(panel()).not.toHaveClass('max-w-dialog');
  });

  it('styles the title, the body and the actions', () => {
    render(
      <Dialog
        open
        onClose={jest.fn()}
        title="Leave Design review?"
        actions={
          <>
            <Button variant="secondary" label="Stay" />
            <Button variant="danger" label="Leave group" />
          </>
        }
      >
        You will stop receiving messages from this group.
      </Dialog>,
    );

    const title = screen.getByRole('heading', {
      level: 2,
      name: 'Leave Design review?',
    });
    expect(title).toHaveClass('font-display', 'text-title', 'text-ink');
    expect(
      screen.getByText('You will stop receiving messages from this group.'),
    ).toHaveClass('text-body', 'text-ink-muted', 'overflow-y-auto');
    const actions = screen.getByRole('button', { name: 'Stay' }).parentElement;
    expect(actions).toHaveClass('flex', 'justify-end', 'gap-2');
    expect(actions).toContainElement(
      screen.getByRole('button', { name: 'Leave group' }),
    );
  });

  it('renders no footer without actions', () => {
    render(
      <Dialog open onClose={jest.fn()} title="Contacts">
        Body
      </Dialog>,
    );

    expect(screen.queryByTestId('dialog-actions')).not.toBeInTheDocument();
  });

  it('shows a Parley icon close button by default', () => {
    render(
      <Dialog open onClose={jest.fn()} title="Contacts">
        Body
      </Dialog>,
    );

    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveClass('focus-visible:outline-focus');
    expect(close.querySelector('svg')).toBeInTheDocument();
  });

  it('hides the close button with showCloseButton={false}', () => {
    render(
      <Dialog
        open
        onClose={jest.fn()}
        title="Leave Design review?"
        showCloseButton={false}
        actions={<Button variant="secondary" label="Stay" />}
      />,
    );

    expect(
      screen.queryByRole('button', { name: 'Close' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stay' })).toBeInTheDocument();
  });

  it('passes className and props through and forwards its ref to the panel', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Dialog
        ref={ref}
        open
        onClose={jest.fn()}
        title="Contacts"
        className="h-96"
        data-testid="contacts"
      >
        Body
      </Dialog>,
    );

    expect(ref.current).toBe(panel());
    expect(panel()).toHaveClass('h-96', 'rounded-parley-xl');
    expect(panel()).toHaveAttribute('data-testid', 'contacts');
  });

  it('stacks a Popover inside it at the modal layer', async () => {
    render(
      <Dialog open onClose={jest.fn()} title="Contacts">
        <Popover trigger="click" content="Details">
          <button type="button">More</button>
        </Popover>
      </Dialog>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'More' }));
    });

    const layer = screen.getByTestId('popover-panel').parentElement;
    expect(layer).toHaveClass('z-modal');
    expect(layer).not.toHaveClass('z-overlay');
  });

  it('stacks a Menu inside it at the modal layer', async () => {
    render(
      <Dialog open onClose={jest.fn()} title="Chat">
        <Menu trigger={<button type="button">Options</button>}>
          <MenuItem label="Mute" onSelect={jest.fn()} />
        </Menu>
      </Dialog>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Options' }));
    });

    expect(screen.getByRole('menu')).toHaveClass('z-modal');
  });

  it('leaves a Popover outside a dialog at the overlay layer', async () => {
    render(
      <Popover trigger="click" content="Details">
        <button type="button">More</button>
      </Popover>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'More' }));
    });

    expect(screen.getByTestId('popover-panel').parentElement).toHaveClass(
      'z-overlay',
    );
  });
});

describe('Dialog as a sheet', () => {
  const Sheet = ({
    onClose = jest.fn(),
    ...props
  }: Partial<React.ComponentProps<typeof Dialog>>) => (
    <>
      <button type="button">Opener</button>
      <Dialog
        open
        onClose={onClose}
        title="Leave Design review?"
        presentation="sheet"
        actions={
          <>
            <Button variant="secondary" size="lg" fullWidth label="Stay" />
            <Button variant="danger" size="lg" fullWidth label="Leave group" />
          </>
        }
        {...props}
      >
        <input aria-label="Reason" />
      </Dialog>
    </>
  );

  it('attaches a full-width panel to the bottom edge', () => {
    render(<Sheet />);

    expect(screen.getByTestId('modal-backdrop')).toHaveClass(
      'items-end',
      'z-modal',
      'bg-scrim',
    );
    for (const name of ['items-center', 'p-4']) {
      expect(screen.getByTestId('modal-backdrop')).not.toHaveClass(name);
    }
    const panel = screen.getByRole('dialog');
    expect(panel).toHaveClass(
      'w-full',
      'gap-3',
      'rounded-t-parley-xl',
      'px-4',
      'pt-2',
      'pb-6',
      'bg-surface-raised',
      'shadow-parley-lg',
    );
    for (const name of ['max-w-dialog', 'rounded-parley-xl', 'p-6']) {
      expect(panel).not.toHaveClass(name);
    }
  });

  it('stays full width with size="wide"', () => {
    render(<Sheet size="wide" />);

    expect(screen.getByRole('dialog')).not.toHaveClass('max-w-dialog-wide');
  });

  it('shows a grip above the title, hidden from assistive technology', () => {
    render(<Sheet />);

    const grip = screen.getByTestId('dialog-grip');
    expect(grip).toHaveAttribute('aria-hidden', 'true');
    expect(grip).toHaveClass(
      'h-1',
      'w-9',
      'self-center',
      'rounded-grip',
      'bg-border-strong',
    );
    expect(grip.compareDocumentPosition(screen.getByRole('heading'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('has no grip as a dialog', () => {
    render(<Sheet presentation="dialog" />);

    expect(screen.queryByTestId('dialog-grip')).not.toBeInTheDocument();
  });

  it('stacks the actions with the main action on top', () => {
    render(<Sheet />);

    const actions = screen.getByTestId('dialog-actions');
    expect(actions).toHaveClass('flex', 'flex-col-reverse', 'gap-2');
    expect(actions).not.toHaveClass('justify-end');
    expect(screen.getByRole('button', { name: 'Leave group' })).toHaveClass(
      'w-full',
      'h-control-lg',
    );
  });

  it('closes on a press on the scrim, not on one inside the panel', () => {
    const onClose = jest.fn();
    render(<Sheet onClose={onClose} />);

    fireEvent.mouseDown(screen.getByLabelText('Reason'));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.mouseDown(screen.getByTestId('modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each(['dialog', 'sheet'] as const)(
    'stays open as a %s after a drag from the panel onto the scrim',
    (presentation) => {
      const onClose = jest.fn();
      render(<Sheet onClose={onClose} presentation={presentation} />);

      fireEvent.mouseDown(screen.getByLabelText('Reason'));
      fireEvent.mouseUp(screen.getByTestId('modal-backdrop'));
      fireEvent.click(screen.getByTestId('modal-backdrop'));

      expect(onClose).not.toHaveBeenCalled();
    },
  );

  it('closes on Escape', () => {
    const onClose = jest.fn();
    render(<Sheet onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('focuses the element given by initialFocus', async () => {
    const WithInitialFocus = () => {
      const reasonRef = React.useRef<HTMLInputElement>(null);
      return (
        <Dialog
          open
          onClose={jest.fn()}
          title="Report"
          presentation="sheet"
          initialFocus={reasonRef}
        >
          <input ref={reasonRef} aria-label="Reason" />
        </Dialog>
      );
    };
    render(<WithInitialFocus />);

    await waitFor(() => expect(screen.getByLabelText('Reason')).toHaveFocus());
  });

  it('keeps focus inside and hides the page while open', async () => {
    render(<Sheet />);
    const dialog = screen.getByRole('dialog');
    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );

    const guards = document.querySelectorAll<HTMLElement>(
      '[data-floating-ui-focus-guard]',
    );
    act(() => {
      guards[guards.length - 1].focus();
    });

    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );
    expect(
      screen.queryByRole('button', { name: 'Opener' }),
    ).not.toBeInTheDocument();
  });

  it('switches presentation while open without closing or losing focus', () => {
    const onClose = jest.fn();
    const { rerender } = render(<Sheet onClose={onClose} />);
    const panel = screen.getByRole('dialog');
    const reason = screen.getByLabelText('Reason');
    act(() => {
      reason.focus();
    });
    fireEvent.change(reason, { target: { value: 'Spam' } });

    rerender(<Sheet onClose={onClose} presentation="dialog" />);

    expect(screen.getByRole('dialog')).toBe(panel);
    expect(panel).toHaveClass('rounded-parley-xl', 'max-w-dialog');
    expect(screen.queryByTestId('dialog-grip')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Reason')).toBe(reason);
    expect(reason).toHaveValue('Spam');
    expect(reason).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();

    rerender(<Sheet onClose={onClose} presentation="sheet" />);

    expect(screen.getByRole('dialog')).toBe(panel);
    expect(panel).toHaveClass('rounded-t-parley-xl');
    expect(reason).toHaveFocus();
  });

  it('returns focus to the opener when it closes', async () => {
    const Opened = () => {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            title="Report"
            presentation="sheet"
          >
            <input aria-label="Reason" />
          </Dialog>
        </>
      );
    };
    render(<Opened />);
    const opener = screen.getByRole('button', { name: 'Open' });

    await act(async () => {
      opener.focus();
      fireEvent.click(opener);
    });
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus(),
    );
    await act(async () => {
      fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    });

    await waitFor(() => expect(opener).toHaveFocus());
  });
});
