import { TextArea } from '@components/Input';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/TextArea',
  component: TextArea,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof TextArea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Standard: Story = {
  args: {
    label: 'About',
    placeholder: 'Product designer in Đà Nẵng.',
    hint: 'Shown on your profile. 140 characters at most.',
  },
};
