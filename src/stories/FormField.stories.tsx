import React from 'react';
import { Button } from '@components/Button';
import { Form, FormField } from '@components/Form';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';

const meta = {
  title: 'Components/FormField',
  component: FormField,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A field bound to `Form`: it takes `name` and `rules`, and shows the rule error below, replacing the hint. Type an invalid value, or submit empty, to see the error. `multiline` gives a growing TextArea. The props mapping is on the Input page.',
      },
    },
  },
  tags: ['autodocs'],
  // For typing only: the stories render their own fields.
  args: { name: 'email' },
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sign in: hints, then rule errors on typing or on submit. */
export const SignIn: Story = {
  render: () => (
    <Form onSubmit={fn()} className="w-80">
      <FormField
        label="Email"
        name="email"
        size="lg"
        placeholder="thao@parley.chat"
        hint="The address you signed up with."
        rules={[
          { type: 'required', message: 'Enter your email.' },
          { type: 'email', message: 'Use an address like thao@parley.chat.' },
        ]}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        size="lg"
        rules={[{ type: 'required', message: 'Enter your password.' }]}
      />
      <Button label="Sign in" type="submit" size="lg" fullWidth />
    </Form>
  ),
};

/** `multiline`: the profile "About" field. */
export const Multiline: Story = {
  render: () => (
    <Form onSubmit={fn()} className="w-80">
      <FormField
        multiline
        label="About"
        name="about"
        hint="Shown on your profile."
        rules={[{ type: 'required', message: 'Say something about yourself.' }]}
      />
      <Button label="Save" type="submit" />
    </Form>
  ),
};
