import { Placement } from '@floating-ui/react';
import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { Button } from '@components/Button';
import { Popover } from '@components/Popover';
import { Text } from '@components/Text';

const DOCS = `
A small floating panel anchored to its trigger (\`children\`) and opened by hover, click or focus.
It sits on the Parley floating surface (\`surface-raised\`, a \`border\`, \`radius-md\`,
\`shadow-md\`) with an arrow whose tip is 4px from the trigger, and opens with a 200ms fade (none
under reduced motion). Escape or a click outside closes it. It is safe inside a \`Modal\`. For a
list of actions, use \`Menu\`. Use the toolbar's Theme to check light and dark.
`;

const meta: Meta<typeof Popover> = {
  title: 'Components/Popover',
  component: Popover,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: { description: { component: DOCS } },
  },
  argTypes: {
    placement: {
      control: 'select',
      options: [
        'top',
        'top-start',
        'top-end',
        'bottom',
        'bottom-start',
        'bottom-end',
        'left',
        'left-start',
        'left-end',
        'right',
        'right-start',
        'right-end',
      ] as Placement[],
    },
    trigger: {
      control: 'select',
      options: ['hover', 'click', 'focus'],
    },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-64 items-center justify-center p-16">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Popover>;

/** Opens on hover (the default trigger). */
export const Hover: Story = {
  args: {
    content: 'Messages are end-to-end encrypted.',
    children: <Button variant="secondary" label="Hover me" />,
  },
};

/** Opens and closes on click; Escape or a click outside also closes it. */
export const Click: Story = {
  args: {
    trigger: 'click',
    placement: 'bottom-start',
    content: 'Only people in this chat can see it.',
    children: <Button variant="secondary" label="Click me" />,
  },
};

/** Opens while the trigger has focus (Tab to it). */
export const Focus: Story = {
  args: {
    trigger: 'focus',
    placement: 'right',
    content: 'Use 8 or more characters.',
    children: <Button variant="secondary" label="Focus me" />,
  },
};

/** Long content is capped and scrolls inside the panel. */
export const LongContent: Story = {
  name: 'Long content',
  args: {
    trigger: 'click',
    content: (
      <div className="flex flex-col gap-2">
        {[
          'Messages are delivered as soon as the other person is online.',
          'Read receipts show when a message has been seen.',
          'Muted chats still collect unread messages, without notifications.',
          'Archived chats come back when a new message arrives.',
          'Deleting a message removes it for everyone in the chat.',
        ].map((line) => (
          <Text key={line} variant="caption">
            {line}
          </Text>
        ))}
      </div>
    ),
    children: <Button variant="secondary" label="Show details" />,
  },
};
