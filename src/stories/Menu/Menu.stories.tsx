import React, { useState } from 'react';
import { Avatar } from '@components/Avatar';
import { Button } from '@components/Button';
import {
  BellIcon,
  GlobeIcon,
  LogOutIcon,
  MoreIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
} from '@components/Icons';
import {
  Menu,
  MenuHeader,
  MenuItem,
  MenuSeparator,
  type MenuProps,
} from '@components/Menu';
import { Dialog } from '@components/Dialog';
import { Text } from '@components/Text';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';

const DOCS = `
A menu is a short list of actions that floats 4px from the control that opened it, on
\`surface-raised\` with a \`border\` and \`shadow-md\`. Build it from \`MenuHeader\` (optional),
\`MenuItem\` (an icon, a label, an optional current value and a \`danger\` tone) and
\`MenuSeparator\`. Keep it to two to seven items, verbs in sentence case, destructive items last.

Click, Enter, Space or ArrowDown on the trigger opens it and focuses the first item (ArrowUp: the
last). Arrow keys, Home and End move; Enter or Space chooses; Escape, an outside click, Tab or a
choice closes it, and focus returns to the trigger. It is named by its trigger unless you give
\`aria-label\`. It opens with a 200ms fade (none under reduced motion) and is safe inside a
\`Dialog\`. Use the toolbar's Theme to check light and dark.
`;

const meta = {
  title: 'Components/Menu',
  component: Menu,
  parameters: {
    layout: 'padded',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
  args: {
    trigger: <Button variant="secondary" label="Open menu" />,
    children: null,
    placement: 'bottom-start',
  },
  argTypes: {
    trigger: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="min-h-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Named spies, so each choice shows in the Actions panel. */
const select = {
  profile: fn().mockName('Profile'),
  settings: fn().mockName('Settings'),
  language: fn().mockName('Language'),
  logOut: fn().mockName('Log out'),
  viewProfile: fn().mockName('View profile'),
  mute: fn().mockName('Mute'),
  search: fn().mockName('Search in chat'),
  markAllRead: fn().mockName('Mark all as read'),
  archiveAll: fn().mockName('Archive all'),
  notifications: fn().mockName('Notifications'),
};

/** The user menu from Parley: a header, separators, a current value and a danger action. */
export const UserMenu: Story = {
  name: 'User menu',
  args: {
    trigger: (
      <button
        type="button"
        aria-label="Account"
        className="rounded-parley-full focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <Avatar name="Quang Huy" alt="" />
      </button>
    ),
  },
  render: (args: MenuProps) => (
    <Menu {...args}>
      <MenuHeader>
        <Avatar name="Quang Huy" size="sm" presence="online" alt="" />
        <span>
          <Text as="span" variant="label" className="block">
            Quang Huy
          </Text>
          <Text as="span" variant="meta" color="ink-muted" className="block">
            huy@parley.chat
          </Text>
        </span>
      </MenuHeader>
      <MenuSeparator />
      <MenuItem icon={<UserIcon />} label="Profile" onSelect={select.profile} />
      <MenuItem
        icon={<SettingsIcon />}
        label="Settings"
        onSelect={select.settings}
      />
      <MenuItem
        icon={<GlobeIcon />}
        label="Language"
        value="English"
        onSelect={select.language}
      />
      <MenuSeparator />
      <MenuItem
        icon={<LogOutIcon />}
        label="Log out"
        tone="danger"
        onSelect={select.logOut}
      />
    </Menu>
  ),
};

/** The chat options menu from Parley (`ChatMoreOptions`). */
export const ChatOptions: Story = {
  name: 'Chat options',
  args: {
    trigger: (
      <Button variant="icon" aria-label="Chat options" icon={<MoreIcon />} />
    ),
  },
  render: (args: MenuProps) => (
    <Menu {...args}>
      <MenuItem
        icon={<UserIcon />}
        label="View profile"
        onSelect={select.viewProfile}
      />
      <MenuItem icon={<BellIcon />} label="Mute" onSelect={select.mute} />
      <MenuItem
        icon={<SearchIcon />}
        label="Search in chat"
        onSelect={select.search}
      />
    </Menu>
  ),
};

/** Items without icons; the menu is named with `aria-label`. */
export const WithoutIcons: Story = {
  name: 'Without icons',
  args: { 'aria-label': 'Conversation actions' },
  render: (args: MenuProps) => (
    <Menu {...args}>
      <MenuItem label="Mark all as read" onSelect={select.markAllRead} />
      <MenuItem label="Archive all" onSelect={select.archiveAll} />
      <MenuItem
        label="Notifications"
        value="All"
        onSelect={select.notifications}
      />
    </Menu>
  ),
};

/**
 * A menu inside a Dialog: choosing an item or clicking inside the menu keeps the dialog open;
 * the first Escape closes only the menu.
 */
export const InsideDialog: Story = {
  name: 'Inside a Dialog',
  render: function MenuInDialog(args: MenuProps) {
    const [open, setOpen] = useState(false);
    const [chosen, setChosen] = useState('nothing yet');
    return (
      <>
        <Button label="Open dialog" onClick={() => setOpen(true)} />
        <Dialog open={open} onClose={() => setOpen(false)} title="Chat details">
          <div className="flex items-center justify-between gap-4">
            <Text variant="caption" color="ink-muted">
              Chosen: {chosen}
            </Text>
            <Menu
              {...args}
              trigger={
                <Button
                  variant="icon"
                  aria-label="Chat options"
                  icon={<MoreIcon />}
                />
              }
            >
              <MenuItem
                icon={<BellIcon />}
                label="Mute"
                onSelect={() => setChosen('Mute')}
              />
              <MenuItem
                icon={<SearchIcon />}
                label="Search in chat"
                onSelect={() => setChosen('Search in chat')}
              />
            </Menu>
          </div>
        </Dialog>
      </>
    );
  },
};
