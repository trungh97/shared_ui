import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { createRef } from 'react';
import { Modal } from '../Dialog';
import { Popover } from '../Popover';
import { Menu } from './Menu';
import { MenuHeader } from './MenuHeader';
import { MenuItem } from './MenuItem';
import { MenuSeparator } from './MenuSeparator';

const handlers = () => ({
  profile: jest.fn(),
  language: jest.fn(),
  logOut: jest.fn(),
});

const renderMenu = (
  props: Partial<React.ComponentProps<typeof Menu>> = {},
  on = handlers(),
) => {
  const utils = render(
    <>
      <button type="button">Outside</button>
      <Menu trigger={<button type="button">Account</button>} {...props}>
        <MenuHeader>Quang Huy</MenuHeader>
        <MenuSeparator />
        <MenuItem
          icon={<svg data-testid="profile-icon" />}
          label="Profile"
          onSelect={on.profile}
        />
        <MenuItem label="Language" value="English" onSelect={on.language} />
        <MenuSeparator />
        <MenuItem
          icon={<svg data-testid="log-out-icon" />}
          label="Log out"
          tone="danger"
          onSelect={on.logOut}
        />
      </Menu>
    </>,
  );
  return { ...utils, on };
};

const trigger = () => screen.getByRole('button', { name: 'Account' });
const item = (name: string) => screen.getByRole('menuitem', { name });

const openByClick = async () => {
  const user = userEvent.setup();
  await user.click(trigger());
  await waitFor(() => expect(item('Profile')).toHaveFocus());
  return user;
};

describe('Menu: opening', () => {
  it('is closed at first, with menu-button ARIA on the trigger', () => {
    renderMenu();

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger()).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on click and focuses the first item', async () => {
    renderMenu();

    await openByClick();

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes when the trigger is clicked again', async () => {
    renderMenu();
    const user = await openByClick();

    await user.click(trigger());

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it.each(['{Enter}', ' ', '{ArrowDown}'])(
    'opens from the keyboard with %s and focuses the first item',
    async (key) => {
      renderMenu();
      const user = userEvent.setup();
      act(() => trigger().focus());

      await user.keyboard(key);

      await waitFor(() => expect(item('Profile')).toHaveFocus());
    },
  );

  it('opens with ArrowUp on the last item', async () => {
    renderMenu();
    const user = userEvent.setup();
    act(() => trigger().focus());

    await user.keyboard('{ArrowUp}');

    await waitFor(() => expect(item('Log out')).toHaveFocus());
  });
});

describe('Menu: ARIA and content', () => {
  it('is a menu named by its trigger, with menuitems and separators', async () => {
    renderMenu();
    await openByClick();

    expect(screen.getByRole('menu', { name: 'Account' })).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem').map((el) => el.textContent)).toEqual(
      ['Profile', 'LanguageEnglish', 'Log out'],
    );
    expect(screen.getAllByRole('separator')).toHaveLength(2);
  });

  it('uses aria-label as its name when given', async () => {
    renderMenu({ 'aria-label': 'Account menu' });
    await openByClick();

    const menu = screen.getByRole('menu', { name: 'Account menu' });
    expect(menu).not.toHaveAttribute('aria-labelledby');
  });

  it('names an item by its label and describes it by its value', async () => {
    renderMenu();
    await openByClick();

    expect(item('Language')).toHaveAccessibleDescription('English');
    expect(item('Profile')).not.toHaveAttribute('aria-describedby');
  });

  it('names each item by its label, with the icon hidden', async () => {
    renderMenu();
    await openByClick();

    expect(item('Profile')).toBeInTheDocument();
    expect(screen.getByTestId('profile-icon').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('keeps the header out of the items', async () => {
    renderMenu();
    await openByClick();

    const header = screen.getByText('Quang Huy');
    expect(header).not.toHaveAttribute('role');
    expect(header).not.toHaveAttribute('tabindex');
  });

  it('renders the value and the danger tone', async () => {
    renderMenu();
    await openByClick();

    expect(screen.getByText('English')).toHaveClass(
      'ml-auto',
      'font-normal',
      'text-ink-subtle',
    );
    expect(item('Log out')).toHaveClass('text-danger-text');
    expect(screen.getByTestId('log-out-icon').parentElement).toHaveClass(
      'text-danger-text',
    );
    expect(screen.getByTestId('log-out-icon').parentElement).not.toHaveClass(
      'text-ink-muted',
    );
    expect(item('Profile')).toHaveClass('text-ink');
  });

  it('renders no value for an empty or null value', async () => {
    render(
      <Menu trigger={<button type="button">Account</button>}>
        <MenuItem label="Profile" value={null} />
        <MenuItem label="Settings" value="" />
      </Menu>,
    );
    await openByClick();

    expect(item('Profile')).not.toHaveAttribute('aria-describedby');
    expect(item('Settings')).not.toHaveAttribute('aria-describedby');
  });

  it('keeps its trigger a button when the menu sits inside a Popover', async () => {
    render(
      <Popover
        trigger="click"
        content={
          <Menu trigger={<button type="button">Inner menu</button>}>
            <MenuItem label="Mute" />
          </Menu>
        }
      >
        <button type="button">Open popover</button>
      </Popover>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Open popover' }));
    });

    expect(screen.getByRole('button', { name: 'Inner menu' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );
  });

  it('gives items a roving tabIndex', async () => {
    renderMenu();
    await openByClick();

    expect(item('Profile')).toHaveAttribute('tabindex', '0');
    expect(item('Log out')).toHaveAttribute('tabindex', '-1');
  });
});

describe('Menu: keyboard', () => {
  it('moves with the arrows, skipping the header and separators, and wraps', async () => {
    renderMenu();
    const user = await openByClick();

    await user.keyboard('{ArrowDown}');
    expect(item('Language')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(item('Log out')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(item('Profile')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(item('Log out')).toHaveFocus();
  });

  it('goes to the first and last item with Home and End', async () => {
    renderMenu();
    const user = await openByClick();

    await user.keyboard('{End}');
    expect(item('Log out')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(item('Profile')).toHaveFocus();
  });

  it.each(['{Enter}', ' '])(
    'chooses the focused item with %s, once, closes and returns focus',
    async (key) => {
      const { on } = renderMenu();
      const user = await openByClick();
      await user.keyboard('{ArrowDown}');

      await user.keyboard(key);

      expect(on.language).toHaveBeenCalledTimes(1);
      expect(on.profile).not.toHaveBeenCalled();
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      await waitFor(() => expect(trigger()).toHaveFocus());
    },
  );

  it('closes on Escape and returns focus to the trigger', async () => {
    renderMenu();
    const user = await openByClick();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it('closes on Tab', async () => {
    renderMenu();
    const user = await openByClick();

    await user.tab();

    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
  });
});

describe('Menu: pointer', () => {
  it('chooses an item on click, once, and closes', async () => {
    const { on } = renderMenu();
    const user = await openByClick();

    await user.click(item('Log out'));

    expect(on.logOut).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it('closes on a press outside', async () => {
    const { on } = renderMenu();
    const user = await openByClick();

    await user.click(screen.getByRole('button', { name: 'Outside' }));

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(on.profile).not.toHaveBeenCalled();
  });

  it('lets an item onClick cancel the choice with preventDefault', async () => {
    const onSelect = jest.fn();
    render(
      <Menu trigger={<button type="button">Account</button>}>
        <MenuItem
          label="Profile"
          onSelect={onSelect}
          onClick={(event) => event.preventDefault()}
        />
      </Menu>,
    );
    const user = await openByClick();

    await user.click(item('Profile'));

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });
});

describe('Menu: look', () => {
  it('renders on the Parley surface at z-overlay, animated', async () => {
    renderMenu();
    await openByClick();

    const panel = screen.getByTestId('menu-panel');
    expect(panel).toHaveClass(
      'min-w-menu',
      'p-1.5',
      'rounded-parley-md',
      'border-border',
      'bg-surface-raised',
      'shadow-parley-md',
      'animate-floating-in',
      'motion-reduce:animate-none',
    );
    expect(screen.getByRole('menu')).toHaveClass('z-overlay');
    expect(panel.style.transformOrigin).toBe('left top');
  });

  it('has no arrow', async () => {
    renderMenu();
    await openByClick();

    expect(
      screen.getByTestId('menu-panel').querySelector(':scope > svg'),
    ).toBeNull();
  });

  it('styles items, separators and the header as in Parley', async () => {
    renderMenu();
    await openByClick();

    expect(item('Profile')).toHaveClass(
      'h-9',
      'gap-2.5',
      'px-2.5',
      'rounded-parley-sm',
      'text-label',
      'hover:bg-fill',
      'focus-visible:outline-2',
      'focus-visible:outline-offset-2',
      'focus-visible:outline-focus',
    );
    expect(screen.getByTestId('profile-icon').parentElement).toHaveClass(
      'text-ink-muted',
    );
    expect(screen.getAllByRole('separator')[0]).toHaveClass(
      'mx-1',
      'my-1.5',
      'h-px',
      'bg-border',
    );
    expect(screen.getByText('Quang Huy')).toHaveClass(
      'gap-2.5',
      'px-2.5',
      'py-2',
    );
  });
});

describe('Menu: pass-through', () => {
  it('passes className to the panel (caller wins) and props to the menu', async () => {
    renderMenu({ className: 'p-3 custom', id: 'account-menu' });
    await openByClick();

    const panel = screen.getByTestId('menu-panel');
    expect(panel).toHaveClass('p-3', 'custom');
    expect(panel).not.toHaveClass('p-1.5');
    expect(screen.getByRole('menu')).toHaveAttribute('id', 'account-menu');
  });

  it('keeps its position when given a style', async () => {
    renderMenu({ style: { maxWidth: 300 } });
    await openByClick();

    expect(screen.getByRole('menu')).toHaveStyle({
      maxWidth: '300px',
      position: 'absolute',
    });
  });

  it('forwards refs to the menu and each part', async () => {
    const menuRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLButtonElement>();
    const sepRef = createRef<HTMLDivElement>();
    const headRef = createRef<HTMLDivElement>();
    render(
      <Menu ref={menuRef} trigger={<button type="button">Account</button>}>
        <MenuHeader ref={headRef}>Head</MenuHeader>
        <MenuSeparator ref={sepRef} />
        <MenuItem ref={itemRef} label="Profile" />
      </Menu>,
    );
    await openByClick();

    expect(menuRef.current).toBe(screen.getByRole('menu'));
    expect(itemRef.current).toBe(item('Profile'));
    expect(sepRef.current).toBe(screen.getByRole('separator'));
    expect(headRef.current).toBe(screen.getByText('Head'));
  });

  it('throws when a part is used outside a Menu', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<MenuItem label="Lonely" />)).toThrow(
      'MenuItem must be used inside a Menu.',
    );
  });
});

describe('Menu inside a Modal', () => {
  const renderInModal = () => {
    const onClose = jest.fn();
    const onSelect = jest.fn();
    render(
      <Modal open onClose={onClose} title="Chat">
        <input aria-label="Name" />
        <Menu trigger={<button type="button">Options</button>}>
          <MenuItem label="Mute" onSelect={onSelect} />
          <MenuItem label="Search in chat" />
        </Menu>
      </Modal>,
    );
    return { onClose, onSelect };
  };

  const openInModal = async () => {
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus(),
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Options' }));
    await waitFor(() => expect(item('Mute')).toHaveFocus());
    return user;
  };

  it('can take focus and move between items', async () => {
    renderInModal();
    const user = await openInModal();

    await user.keyboard('{ArrowDown}');

    expect(item('Search in chat')).toHaveFocus();
  });

  it('chooses an item without closing the modal', async () => {
    const { onClose, onSelect } = renderInModal();
    const user = await openInModal();

    await user.click(item('Mute'));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes only the menu on the first Escape, then the modal', async () => {
    const { onClose } = renderInModal();
    const user = await openInModal();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Options' })).toHaveFocus(),
    );
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes the menu, not the modal, on a press elsewhere in the modal', async () => {
    const { onClose } = renderInModal();
    await openInModal();

    await act(async () => {
      fireEvent.pointerDown(screen.getByLabelText('Name'));
      fireEvent.mouseDown(screen.getByLabelText('Name'));
    });

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes both on a press on the backdrop', async () => {
    const { onClose } = renderInModal();
    await openInModal();

    await act(async () => {
      fireEvent.pointerDown(screen.getByTestId('modal-backdrop'));
      fireEvent.mouseDown(screen.getByTestId('modal-backdrop'));
    });

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
