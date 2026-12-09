import React from 'react';
import { Button } from '@components/Button';
import { AddIcon, SearchIcon, SendIcon } from '@components/Icons';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';

const VARIANTS = ['primary', 'secondary', 'ghost', 'danger'] as const;
const SIZES = ['sm', 'md', 'lg'] as const;

const MAPPING = `
Buttons start an action. One primary button per view; everything else is secondary, ghost or an
icon button. \`danger\` confirms something destructive, inside a dialog only. Labels are sentence
case and are never truncated. Hover, pressed and keyboard focus show by interacting with a story;
use the toolbar's Theme to check light and dark.

### Migrating from the old props

| Old | New |
|---|---|
| \`intent\`: \`"primary"\`, \`"secondary"\`, \`"ghost"\` | \`variant\`: \`"primary"\`, \`"secondary"\`, \`"ghost"\` (no alias; \`danger\` is new) |
| \`intent="ghost"\` + \`icon={{ content, iconOnly: true }}\` | \`variant="icon" icon={...}\` plus \`aria-label\` or \`aria-labelledby\` (required) |
| \`icon={{ content }}\` / \`icon={{ content, position: 'leading' }}\` | \`leadingIcon={...}\` |
| \`icon={{ content, position: 'trailing' }}\` | \`trailingIcon={...}\` |
| \`size\`: \`"sm"\`, \`"md"\`, \`"lg"\`, \`"xl"\`, \`"2xl"\` | \`size\`: \`"sm"\`, \`"md"\`, \`"lg"\`, \`"lg"\`, \`"lg"\` (32 / 40 / 48px) |
| optional \`label\`; \`children\` compiled but was never rendered | \`label\` is required on text buttons; \`children\` is not accepted |
| \`className="w-full"\` | \`fullWidth\` (\`className\` still works) |
| — | \`loading\`: keeps the label, shows a spinner, blocks clicks |
| \`type\` defaulted to \`"submit"\` (browser default) | \`type\` defaults to \`"button"\`: set \`type="submit"\` on submit buttons |
| \`FacebookSignInButton\` \`supportingText\` defaulted to off, blue \`brand\` look | \`supportingText\` defaults to on; one secondary look, \`theme\` only picks the logo |

### Frontend call sites

| File | Today | Becomes |
|---|---|---|
| \`components/ChatBox/ChatTools/AddNewChat/AddNewChat.tsx\` | \`intent="ghost" size="sm" icon={{ content: <AddIcon …/>, iconOnly: true }}\` | \`variant="icon" size="sm" icon={<AddIcon />}\` (keep \`aria-label\`; drop the \`scale(0.75)\` transform, the slot sizes the icon to 20px) |
| \`components/ContactList/ContactRow.tsx\` | \`size="sm" intent="secondary" disabled={isOpening}\` | \`size="sm" variant="secondary"\`; \`loading={isOpening}\` instead of \`disabled\` to show progress |
| \`pages/About/About.tsx\` | \`intent="primary" size="2xl" icon={{ content: <VectorIcon />, position: 'trailing' }}\` | \`variant="primary" size="lg" trailingIcon={<VectorIcon />}\` |
| \`pages/Auth/Login/CredentialLogin/CredentialLogin.tsx\` | \`size="lg" type="submit"\` | unchanged (the form column already stretches it to full width) |
| \`pages/Auth/Login/GoogleLogin/GoogleLogin.tsx\` | \`<GoogleSignInButton className="mt-3 w-full" />\` | unchanged; \`w-full\` is now the default, so \`className="mt-3"\` is enough |
`;

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: { description: { component: MAPPING } },
  },
  tags: ['autodocs'],
  args: { onClick: fn(), label: 'Send message' },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: SIZES },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-4">{children}</div>
);

/** Try any combination with the controls. */
export const Playground: Story = {
  args: { variant: 'primary', size: 'md' },
};

/** primary, secondary, ghost and danger, plus the round icon button. */
export const Variants: Story = {
  render: () => (
    <Row>
      <Button variant="primary" label="Sign in" />
      <Button variant="secondary" label="Cancel" />
      <Button variant="ghost" label="See all" />
      <Button variant="danger" label="Leave group" />
      <Button variant="icon" aria-label="Search" icon={<SearchIcon />} />
    </Row>
  ),
};

/** sm 32px, md 40px, lg 48px for every variant. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {VARIANTS.map((variant) => (
        <Row key={variant}>
          {SIZES.map((size) => (
            <Button
              key={size}
              variant={variant}
              size={size}
              label={`${variant} ${size}`}
            />
          ))}
        </Row>
      ))}
      <Row>
        {SIZES.map((size) => (
          <Button
            key={size}
            variant="icon"
            size={size}
            aria-label={`Add, ${size}`}
            icon={<AddIcon />}
          />
        ))}
      </Row>
    </div>
  ),
};

/** Fills its container: sheets and auth forms. */
export const FullWidth: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <Button size="lg" fullWidth label="Sign in" />
      <Button
        variant="secondary"
        size="lg"
        fullWidth
        label="Create an account"
      />
    </div>
  ),
};

/** Leading, trailing, or both. Icons take the text colour at 20px. */
export const Icons: Story = {
  render: () => (
    <Row>
      <Button label="New chat" leadingIcon={<AddIcon />} />
      <Button variant="secondary" label="Send" trailingIcon={<SendIcon />} />
      <Button
        variant="ghost"
        label="Search people"
        leadingIcon={<SearchIcon />}
        trailingIcon={<AddIcon />}
      />
    </Row>
  ),
};

/** Round, icon-only. Always give it an accessible name. */
export const IconOnly: Story = {
  render: () => (
    <Row>
      {SIZES.map((size) => (
        <Button
          key={size}
          variant="icon"
          size={size}
          aria-label="New chat"
          icon={<AddIcon />}
        />
      ))}
    </Row>
  ),
};

/** 45% opacity, not clickable. */
export const Disabled: Story = {
  render: () => (
    <Row>
      {VARIANTS.map((variant) => (
        <Button key={variant} variant={variant} label="Send" disabled />
      ))}
      <Button variant="icon" aria-label="Add" icon={<AddIcon />} disabled />
    </Row>
  ),
};

/** Keeps the label, shows a spinner in place of the icon, blocks clicks. */
export const Loading: Story = {
  render: () => (
    <Row>
      {VARIANTS.map((variant) => (
        <Button key={variant} variant={variant} label="Sending" loading />
      ))}
      <Button label="Sending" leadingIcon={<SendIcon />} loading />
      <Button
        variant="icon"
        aria-label="Attaching"
        icon={<AddIcon />}
        loading
      />
    </Row>
  ),
};
