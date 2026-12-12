import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tag, type TagTone } from '@components/Badge';

const DOCS = `
Tags label a state or a role in one or two words, in sentence case. They are not buttons. The
leading dot (default) is for presence and delivery states; \`dot={false}\` is for roles like
"Admin". Tones: neutral (default), brand, success, warning, danger. Migrating from the old
\`Badge\`: see the table on **Components/Badge**. Use the toolbar's Theme to check light and dark.
`;

const TONES: TagTone[] = ['neutral', 'brand', 'success', 'warning', 'danger'];

const meta = {
  title: 'Components/Tag',
  component: Tag,
  parameters: {
    layout: 'centered',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
  argTypes: {
    tone: { control: 'inline-radio', options: TONES },
    dot: { control: 'boolean' },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Try the props with the controls. */
export const Playground: Story = {
  args: { tone: 'success', dot: true, children: 'Online' },
};

/** Every tone, with the leading dot (top) and plain (bottom). */
export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        {TONES.map((tone) => (
          <Tag key={tone} tone={tone}>
            {tone[0].toUpperCase() + tone.slice(1)}
          </Tag>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {TONES.map((tone) => (
          <Tag key={tone} tone={tone} dot={false}>
            {tone[0].toUpperCase() + tone.slice(1)}
          </Tag>
        ))}
      </div>
    </div>
  ),
};

/** The Parley preview set: presence and delivery states with a dot, roles without. */
export const ParleyPreview: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Tag tone="success">Online</Tag>
      <Tag tone="warning">Away</Tag>
      <Tag>Offline</Tag>
      <Tag tone="brand" dot={false}>
        Admin
      </Tag>
      <Tag tone="danger" dot={false}>
        Not delivered
      </Tag>
    </div>
  ),
};
