import React, { useState, type ComponentType } from 'react';
import { BellIcon, MoonIcon } from '@components/Icons';
import { Switch, type SwitchProps } from '@components/Switch';
import { Text } from '@components/Text';
import type { Meta, StoryObj } from '@storybook/react';

const DOCS = `
A switch is for settings that apply immediately, normally at the end of a settings row. On is
\`brand\`, off is \`border-strong\`, and the knob's position carries the state too. It is a
\`<button role="switch">\` with \`aria-checked\`: click, Space and Enter toggle it. It has no
visible label, so give it \`aria-label\` or point \`aria-labelledby\` at the row's title (TypeScript
requires one). Use \`checked\` + \`onCheckedChange\` (controlled) or \`defaultChecked\`
(uncontrolled). The knob transition is removed under reduced motion. Use the toolbar's Theme to
check light and dark.
`;

// The name union (aria-label | aria-labelledby) defeats Storybook's arg types; the controls use aria-label.
type StoryProps = SwitchProps & { 'aria-label': string };

const meta = {
  title: 'Components/Switch',
  component: Switch as ComponentType<StoryProps>,
  parameters: {
    layout: 'centered',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
  args: { 'aria-label': 'Message notifications' },
} satisfies Meta<StoryProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Try the props with the controls (uncontrolled). */
export const Playground: Story = {
  args: { defaultChecked: false, disabled: false },
};

export const Off: Story = {};

export const On: Story = { args: { defaultChecked: true } };

export const DisabledOff: Story = {
  name: 'Disabled off',
  args: { disabled: true },
};

export const DisabledOn: Story = {
  name: 'Disabled on',
  args: { disabled: true, defaultChecked: true },
};

/** The caller owns the state; the text next to the switch follows it. */
export const Controlled: Story = {
  render: function ControlledSwitch() {
    const [on, setOn] = useState(true);
    return (
      <div className="flex items-center gap-3">
        <Switch
          aria-label="Read receipts"
          checked={on}
          onCheckedChange={setOn}
        />
        <Text as="output" data-testid="switch-state">
          Read receipts: {on ? 'On' : 'Off'}
        </Text>
      </div>
    );
  },
};

const SettingsRow = ({
  id,
  icon,
  title,
  description,
  defaultChecked,
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  description?: string;
  defaultChecked?: boolean;
}) => (
  <div className="flex min-h-14 items-center gap-3 px-4 py-3">
    <span className="text-ink-subtle">{icon}</span>
    <span className="min-w-0 flex-1">
      <Text as="span" id={id} className="block">
        {title}
      </Text>
      {description && (
        <Text as="span" variant="caption" color="ink-subtle" className="block">
          {description}
        </Text>
      )}
    </span>
    <Switch aria-labelledby={id} defaultChecked={defaultChecked} />
  </div>
);

/** Two settings rows, as in the Parley preview: each switch is named by its row's title. */
export const SettingsRows: Story = {
  name: 'Settings rows',
  render: () => (
    <div className="w-96 max-w-full">
      <Text
        as="div"
        variant="overline"
        color="ink-subtle"
        className="mb-2 px-1"
      >
        Notifications
      </Text>
      <div className="divide-y divide-border overflow-hidden rounded-parley-lg border border-border bg-surface">
        <SettingsRow
          id="row-message-notifications"
          icon={<BellIcon size={20} />}
          title="Message notifications"
          description="Show a banner for new messages"
          defaultChecked
        />
        <SettingsRow
          id="row-do-not-disturb"
          icon={<MoonIcon size={20} />}
          title="Do not disturb"
        />
      </div>
    </div>
  ),
};
