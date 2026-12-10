import React from 'react';
import { TextArea } from '@components/Input';
import type { Meta, StoryObj } from '@storybook/react';

const LINES = Array.from(
  { length: 12 },
  (_, i) => `Line ${i + 1}: usually online 9 to 6.`,
).join('\n');

const meta = {
  title: 'Components/TextArea',
  component: TextArea,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A multi-line text field. It starts 3 lines tall, grows with its content up to 8 lines, then scrolls; it has no resize handle. Borders, focus, error, disabled and read-only match Input. The props mapping is on the Input page.',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Empty: 3 lines tall. Type to watch it grow. */
export const Empty: Story = {
  args: {
    label: 'About',
    placeholder: 'Product designer in Đà Nẵng.',
    hint: 'Shown on your profile. 140 characters at most.',
  },
};

/** A few lines of text: the field fits them. */
export const Growing: Story = {
  args: {
    label: 'About',
    defaultValue:
      'Product designer in Đà Nẵng.\nUsually online 9 to 6.\nAsk me about the Parley icons.\nOff on Fridays.',
  },
};

/** 12 lines: capped at 8, then it scrolls. */
export const Capped: Story = {
  args: { label: 'Notes', defaultValue: LINES },
};

export const WithError: Story = {
  args: {
    label: 'About',
    defaultValue: 'Product designer in Đà Nẵng. '.repeat(6).trim(),
    hint: '140 characters at most.',
    error: 'Keep it under 140 characters.',
  },
};

export const DisabledAndReadOnly: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TextArea
        label="Disabled"
        defaultValue="Can't change this now."
        disabled
      />
      <TextArea
        label="Read-only"
        defaultValue="Product designer in Đà Nẵng."
        readOnly
      />
    </div>
  ),
};
