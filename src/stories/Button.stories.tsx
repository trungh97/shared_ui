import React from 'react';
import { Button } from '@components/Button';
import { AddIcon, SampleIcon } from '@components/Icons';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';

const meta = {
  title: 'Example/Button',
  component: Button,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { onClick: fn(), label: 'Button CTA' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: 'primary', leadingIcon: <SampleIcon />, size: 'lg' },
};

export const Secondary: Story = {
  args: { variant: 'secondary', leadingIcon: <SampleIcon />, size: 'lg' },
};

export const Disabled: Story = {
  args: { variant: 'primary', disabled: true, leadingIcon: <SampleIcon /> },
};

export const Ghost: Story = {
  args: { variant: 'ghost', leadingIcon: <SampleIcon />, size: 'sm' },
};

export const IconOnly: Story = {
  render: () => (
    <Button variant="icon" aria-label="New chat" icon={<AddIcon />} />
  ),
};
