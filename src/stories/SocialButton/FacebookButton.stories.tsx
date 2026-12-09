import React from 'react';
import { FacebookSignInButton } from '@components/Button/SocialButton';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';

const facebookMeta = {
  title: 'Components/SocialButton/Facebook',
  component: FacebookSignInButton,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Secondary, lg (48px), full width, with the Facebook logo. `theme` picks the colour or gray logo; `supportingText={false}` gives an icon-only square.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  tags: ['autodocs'],
  args: {
    onClick: fn(),
  },
} satisfies Meta<typeof FacebookSignInButton>;

export default facebookMeta;

type FacebookStory = StoryObj<typeof facebookMeta>;

export const Standard: FacebookStory = {
  args: { theme: 'brand' },
};

export const GrayLogo: FacebookStory = {
  args: { theme: 'gray' },
};

export const IconOnly: FacebookStory = {
  args: { supportingText: false },
};

export const Disabled: FacebookStory = {
  args: { disabled: true },
};
