import React from 'react';
import { GoogleSignInButton } from '@components/Button/SocialButton';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';

const googleMeta = {
  title: 'Components/SocialButton/Google',
  component: GoogleSignInButton,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Secondary, lg (48px), full width, with the Google logo. `theme` picks the colour or gray logo; `supportingText={false}` gives an icon-only square.',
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
} satisfies Meta<typeof GoogleSignInButton>;

export default googleMeta;

type GoogleStory = StoryObj<typeof googleMeta>;

export const Standard: GoogleStory = {
  args: { theme: 'brand' },
};

export const CustomText: GoogleStory = {
  args: { customText: 'Sign up with Google' },
};

export const GrayLogo: GoogleStory = {
  args: { theme: 'gray' },
};

export const IconOnly: GoogleStory = {
  args: { supportingText: false },
};

export const Disabled: GoogleStory = {
  args: { disabled: true },
};
