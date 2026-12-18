import React from 'react';
import { Button } from '@components/Button';
import { EmptyState } from '@components/EmptyState';
import { AddIcon } from '@components/Icons';
import type { Meta, StoryObj } from '@storybook/react';

const DOCS = `
An empty state explains why a list or pane is empty and offers the next step. Give it a headline,
one sentence and at most one primary \`Button\`. The two-bubble art is the same on every empty
state (\`fill-hover\`, \`brand-soft\` and three \`accent\` dots) and is hidden from assistive tech;
the words do the work. Write the next step, not the absence. Centre it in the pane it describes
(it centres itself horizontally and caps itself at 340px); turn the art off with
\`illustration={false}\` in compact places. Errors are not empty states: a failed load shows the
reason and a Try again button. Use the toolbar's Theme to check light and dark.
`;

const newMessage = <Button label="New message" leadingIcon={<AddIcon />} />;

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: {
    layout: 'centered',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
  argTypes: {
    action: { control: false },
    titleAs: { control: 'inline-radio', options: ['h2', 'h3', 'h4'] },
  },
  args: {
    title: 'No chats yet',
    description: 'Find someone you know and send the first message.',
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Try the props with the controls. */
export const Playground: Story = {
  args: { action: newMessage, illustration: true, titleAs: 'h3' },
};

/** An empty conversation list, with the next step as a button. */
export const NoChats: Story = {
  name: 'No chats yet',
  args: { action: newMessage },
};

/** A new conversation with no messages: no button, the composer is the next step. */
export const NewConversation: Story = {
  name: 'Say hi',
  args: {
    title: 'Say hi to Thảo',
    description: 'Your first message starts the conversation.',
  },
};

/** No result for a search: a hint to check the spelling, and no button. */
export const NoSearchResults: Story = {
  name: 'No search results',
  args: {
    title: "No people found for 'thao'",
    description: 'Check the spelling or try their email address.',
  },
};

/** No conversation selected on desktop. */
export const PickAConversation: Story = {
  name: 'Pick a conversation',
  args: {
    title: 'Pick a conversation',
    description: 'Choose a chat on the left, or start a new one.',
    action: newMessage,
  },
};

/** Compact placements (a popover, a narrow panel) hide the art. */
export const Compact: Story = {
  args: {
    title: 'No contacts yet',
    description: 'People you chat with show up here.',
    illustration: false,
  },
};

/** Centred in the pane it describes; the pane centres it vertically. */
export const InAPane: Story = {
  name: 'In a pane',
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, height: '480px' } },
  },
  render: (args) => (
    <div className="flex h-screen items-center justify-center bg-surface">
      <EmptyState {...args} />
    </div>
  ),
  args: {
    title: 'Pick a conversation',
    description: 'Choose a chat on the left, or start a new one.',
    action: newMessage,
  },
};
