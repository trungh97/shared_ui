import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from '@components/Avatar';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Avatar>;

export default meta;

type AvatarStory = StoryObj<typeof meta>;

export const Initials: AvatarStory = {
  args: {
    name: 'Trung Hoang',
    presence: 'online',
  },
};
