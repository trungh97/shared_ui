import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@components/Button';
import { Dialog, type DialogProps } from '@components/Dialog';
import { BellIcon, MoreIcon, SearchIcon } from '@components/Icons';
import { Input } from '@components/Input';
import { Menu, MenuItem } from '@components/Menu';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';

const DOCS = `
A dialog interrupts for a decision or a short task. It is centred over the \`scrim\`, up to 420px
wide (\`size="wide"\`: 560px for task dialogs), on \`surface-raised\` with \`radius-xl\` and
\`shadow-lg\`. Give it a title that names the decision ("Leave Design review?") or the task, body
text or form content, and one or two \`actions\`, the main one last, its verb repeated from the
title ("Leave group").

On compact screens pass \`presentation="sheet"\`: it attaches to the bottom with a grip and stacks
the actions full width, the main one on top (give the buttons \`fullWidth\` and \`size="lg"\`).
Switching the prop keeps the dialog open.

Focus stays inside; Escape, a press on the scrim or the close button (\`showCloseButton\`, on by
default) close it, and focus returns to the opener. In a destructive dialog give the safe choice
initial focus with \`initialFocus\`. Menus and popovers inside it show above it. \`Modal\` is the old
name of this component. Use the toolbar's Theme to check light and dark.
`;

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  parameters: {
    layout: 'centered',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
  args: {
    open: false,
    onClose: fn().mockName('onClose'),
    title: 'Leave Design review?',
    presentation: 'dialog',
    size: 'default',
    showCloseButton: true,
  },
  argTypes: {
    open: { control: false },
    children: { control: false },
    actions: { control: false },
    initialFocus: { control: false },
    presentation: { control: 'inline-radio', options: ['dialog', 'sheet'] },
    size: { control: 'inline-radio', options: ['default', 'wide'] },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

const leave = fn().mockName('Leave group');

/** Opens from a button and closes through `onClose`, like a real caller. */
const useOpen = (onClose: () => void) => {
  const [open, setOpen] = useState(false);
  return {
    open,
    show: () => setOpen(true),
    close: () => {
      onClose();
      setOpen(false);
    },
  };
};

/** The destructive confirmation from the Parley page, with the safe choice focused first. */
const LeaveGroup = (args: DialogProps) => {
  const { open, show, close } = useOpen(args.onClose);
  const stayRef = useRef<HTMLButtonElement>(null);
  const sheet = args.presentation === 'sheet';
  return (
    <>
      <Button variant="danger" label="Leave group…" onClick={show} />
      <Dialog
        {...args}
        open={open}
        onClose={close}
        initialFocus={stayRef}
        actions={
          <>
            <Button
              ref={stayRef}
              variant="secondary"
              label="Stay"
              size={sheet ? 'lg' : 'md'}
              fullWidth={sheet}
              onClick={close}
            />
            <Button
              variant="danger"
              label="Leave group"
              size={sheet ? 'lg' : 'md'}
              fullWidth={sheet}
              onClick={() => {
                leave();
                close();
              }}
            />
          </>
        }
      >
        You will stop receiving messages from this group. Someone in the group
        has to add you again if you change your mind.
      </Dialog>
    </>
  );
};

export const Confirmation: Story = {
  render: (args) => <LeaveGroup {...args} />,
};

export const WithoutCloseButton: Story = {
  name: 'Without close button',
  args: { showCloseButton: false },
  render: (args) => <LeaveGroup {...args} />,
};

export const Sheet: Story = {
  args: { presentation: 'sheet' },
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
  },
  render: (args) => (
    <div className="p-4">
      <LeaveGroup {...args} />
    </div>
  ),
};

/** A 560px task dialog whose first field takes focus. */
export const WideTaskDialog: Story = {
  name: 'Wide task dialog',
  args: { title: 'New message', size: 'wide' },
  render: function NewMessage(args) {
    const { open, show, close } = useOpen(args.onClose);
    const searchRef = useRef<HTMLInputElement>(null);
    return (
      <>
        <Button label="New message" onClick={show} />
        <Dialog
          {...args}
          open={open}
          onClose={close}
          initialFocus={searchRef}
          actions={<Button label="Start chat" onClick={close} />}
        >
          <div className="flex flex-col gap-3">
            <Input
              ref={searchRef}
              aria-label="Search people"
              placeholder="Search people"
            />
            <p className="m-0">
              Pick one person for a direct message, or several for a group.
            </p>
          </div>
        </Dialog>
      </>
    );
  },
};

/** `matchMedia` for Parley's `medium` breakpoint (768px), written in the story as a caller would. */
const useIsMedium = () => {
  const query = '(min-width: 768px)';
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches,
  );
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    // Catch a change between the first render and this effect.
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, []);
  return matches;
};

/** A dialog from 768px up and a sheet below it. Resize the window with it open. */
export const ByBreakpoint: Story = {
  name: 'By breakpoint',
  parameters: { layout: 'fullscreen' },
  argTypes: { presentation: { control: false } },
  render: function Responsive(args) {
    const presentation = useIsMedium() ? 'dialog' : 'sheet';
    return (
      <div className="p-4">
        <LeaveGroup {...args} presentation={presentation} />
      </div>
    );
  },
};

/** Body content taller than the screen scrolls inside the dialog; the title and actions stay. */
export const LongContent: Story = {
  name: 'Long content',
  args: { title: 'Group rules' },
  render: function Rules(args) {
    const { open, show, close } = useOpen(args.onClose);
    return (
      <>
        <Button label="Read the rules" onClick={show} />
        <Dialog
          {...args}
          open={open}
          onClose={close}
          actions={<Button label="Got it" onClick={close} />}
        >
          {Array.from({ length: 30 }, (_, i) => (
            <p key={i} className="m-0 mb-3">
              Rule {i + 1}: be kind, stay on topic, and keep personal details
              out of the group.
            </p>
          ))}
        </Dialog>
      </>
    );
  },
};

/** A Menu inside the dialog shows above it; choosing an item keeps the dialog open. */
export const WithMenu: Story = {
  name: 'With a menu inside',
  args: { title: 'Chat details' },
  render: function DialogWithMenu(args) {
    const { open, show, close } = useOpen(args.onClose);
    const [chosen, setChosen] = useState('nothing yet');
    return (
      <>
        <Button label="Open dialog" onClick={show} />
        <Dialog {...args} open={open} onClose={close}>
          <div className="flex items-center justify-between gap-4">
            <span>Chosen: {chosen}</span>
            <Menu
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
