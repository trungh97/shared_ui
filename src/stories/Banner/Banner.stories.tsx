import React from 'react';
import { fn } from '@storybook/test';
import { Banner } from '@components/Banner';
import type { Meta, StoryObj } from '@storybook/react';

const DOCS = `
A banner reports a condition that lasts, such as the connection state. It spans the top of the
pane it affects and pushes the content down. Tones: \`warning\` (reconnecting), \`danger\`
(offline) and \`success\` (back online); each shows an icon and words, and colour is the third
signal. Warning and success are \`role="status"\`, danger is \`role="alert"\`, so mount the banner
when the state changes rather than keeping it mounted and swapping its text. Give \`actionLabel\`
and \`onAction\` together for an action on the right, such as Retry. One banner at a time; not for
marketing or tips. Use the toolbar's Theme to check light and dark.
`;

const LONG_MESSAGE =
  "You're offline. Messages you send now will wait in the outbox and go out as soon as the connection comes back, in the order you wrote them. Averyveryverylongunbrokenwordthatstillhastowrapinsidethebanner.";

const meta = {
  title: 'Components/Banner',
  component: Banner,
  parameters: {
    layout: 'padded',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['warning', 'danger', 'success'],
    },
    actionLabel: { control: 'text' },
  },
  args: { tone: 'warning', children: 'Reconnecting…', onAction: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Try the props with the controls; type an action label to show the action. */
export const Playground: Story = {};

/** Reconnecting: shown after the WebSocket has been down for 2 seconds. */
export const Warning: Story = {
  args: { tone: 'warning', children: 'Reconnecting…' },
};

/** Offline: the browser is offline or reconnecting has failed for 15 seconds. */
export const Danger: Story = {
  args: {
    tone: 'danger',
    children: "You're offline. Messages will send when you're back.",
  },
};

/** Back online: shown for 2 seconds, then removed. */
export const Success: Story = {
  args: { tone: 'success', children: 'Back online' },
};

/** Offline with a Retry action on the right. */
export const DangerWithRetry: Story = {
  name: 'Danger with Retry',
  args: {
    tone: 'danger',
    children: "You're offline. Messages will send when you're back.",
    actionLabel: 'Retry',
    onAction: fn(),
  },
};

/** Long text wraps, an unbroken word too; the icon keeps its size. */
export const LongText: Story = {
  name: 'Long text',
  args: { tone: 'danger', children: LONG_MESSAGE },
};

/** Long text next to an action: the text wraps and the action stays on the right. */
export const LongTextWithAction: Story = {
  name: 'Long text with action',
  args: {
    tone: 'danger',
    children: LONG_MESSAGE,
    actionLabel: 'Retry',
    onAction: fn(),
  },
};

/** The three connection states, as in the Parley preview. */
export const ConnectionStates: Story = {
  name: 'Connection states',
  render: () => (
    <div className="flex flex-col gap-3">
      <Banner tone="warning">Reconnecting…</Banner>
      <Banner tone="danger" actionLabel="Retry" onAction={fn()}>
        You&apos;re offline. Messages will send when you&apos;re back.
      </Banner>
      <Banner tone="success">Back online</Banner>
    </div>
  ),
};
