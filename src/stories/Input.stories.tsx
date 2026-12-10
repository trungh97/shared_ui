import React, { ComponentType, useState } from 'react';
import { Button } from '@components/Button';
import { EyeIcon, EyeOffIcon, MailIcon, SearchIcon } from '@components/Icons';
import { Input, type OutlineInputProps } from '@components/Input';
import type { Meta, StoryObj } from '@storybook/react';

const DOCS = `
Text fields collect one value each, with a visible label above. The quiet pill is the search field
and the only field without a visible label, so give it an \`aria-label\`. Placeholders are examples,
never the label. Focus shows a brand border with a soft halo; tab into a story to see it. Errors
use a danger border and a message with an icon below, which replaces the hint and is announced.
Use the toolbar's Theme to check light and dark.

### Migrating from the old props

| Old | New |
|---|---|
| \`variant="default"\` | leave it out (\`variant="outline"\` is the default) |
| \`variant="leading-icon"\` with \`icon\` | \`leadingIcon={...}\`; for search, \`variant="quiet"\` with \`aria-label\` |
| \`variant="trailing-icon"\` with \`icon\` | \`trailingAction={...}\`, normally an \`icon\` Button (show password) |
| \`variant="error"\` with \`message\` | \`error="..."\` (or \`error\` alone for the look without a message); the input gets \`aria-invalid\`; the icon moves from the box to the message line |
| no hint | \`hint="..."\`, shown below until an error replaces it |
| \`label\` (a label not tied to the input) | \`label\`, now tied to the input, so it is its accessible name |
| \`className\` (applied to the box and the native input) | \`className\` styles the box only; the caller's classes win |
| \`wrapperClassName\` | unchanged: the outer field (label, box and message) |
| native numeric \`size\` attribute | \`size\`: \`"md"\` 40px (default) or \`"lg"\` 48px |
| no clear button | the quiet field shows one while it has a value (\`onClear\`, \`clearLabel\`) |
| \`TextArea\` \`variant="error"\` with \`message\` | \`error="..."\` |
| \`TextArea\` \`rows\` | not accepted: it starts 3 lines tall and grows to 8, then scrolls |
| \`FormField\` \`variant\` | old values removed (\`outline\` only): the error comes from the form's rules; new \`hint\`, \`size\`, slots and \`multiline\` |
| \`FormField\` wrapped in an extra \`div\` | no extra \`div\`; \`wrapperClassName\` styles the field |

### Frontend call sites

| File | Today | Becomes |
|---|---|---|
| \`components/ChatBox/ChatTools/SearchChat/SearchChat.tsx\` | \`variant="leading-icon" className="bg-brand-100" icon={<SearchIcon color="#717680" transform="scale(0.8)" />}\` | \`variant="quiet" aria-label={t('chat.list.searchPlaceholder')} leadingIcon={<SearchIcon />}\`; drop \`className\` and the icon's colour and transform (the slot sizes and colours it) |
| \`components/ContactList/ContactListModal.tsx\` | \`ref value onChange placeholder aria-label\` | works unchanged as an outline field; for the Parley search look add \`variant="quiet" leadingIcon={<SearchIcon />}\` (it gets a clear button) |
| \`pages/Home/ChatMessageSection/ChatInput.tsx\` | \`wrapperClassName="flex-1" className="bg-brand-100 focus-within:shadow-none"\` | keep \`wrapperClassName\`; drop \`className\` (old colours); add an \`aria-label\`, since it has no visible label |
| \`pages/Auth/Login/CredentialLogin/CredentialLogin.tsx\` | \`<FormField label name placeholder rules className="m-0" />\` | works unchanged (\`m-0\` now reaches only the box and can go); Parley uses \`size="lg"\` on auth pages, and the password field can take a show-password \`trailingAction\` |
`;

// The union props (outline | quiet) defeat Storybook's arg types; the controls use the outline field.
const meta = {
  title: 'Components/Input',
  component: Input as ComponentType<OutlineInputProps>,
  parameters: {
    layout: 'centered',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<OutlineInputProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const Stack = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col gap-4">{children}</div>
);

/** Try the props with the controls. */
export const Playground: Story = {
  args: {
    label: 'Email',
    placeholder: 'thao@parley.chat',
    hint: 'We never share your email.',
  },
};

/** md 40px (default) and lg 48px (compact screens and auth pages). */
export const Sizes: Story = {
  render: () => (
    <Stack>
      <Input label="Medium" placeholder="40px" />
      <Input label="Large" size="lg" placeholder="48px" />
    </Stack>
  ),
};

/** The pill search field on `fill`, with a clear button while it has a value. */
export const QuietSearch: Story = {
  render: function QuietSearch() {
    const [value, setValue] = useState('Thảo');
    return (
      <Input
        variant="quiet"
        aria-label="Search"
        placeholder="Search people and messages"
        leadingIcon={<SearchIcon />}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    );
  },
};

/** A leading icon and a trailing action: a working show-password toggle. */
export const Slots: Story = {
  render: function Slots() {
    const [visible, setVisible] = useState(false);
    return (
      <Stack>
        <Input
          label="Email"
          type="email"
          placeholder="thao@parley.chat"
          leadingIcon={<MailIcon />}
        />
        <Input
          label="Password"
          type={visible ? 'text' : 'password'}
          defaultValue="correct horse"
          trailingAction={
            <Button
              variant="icon"
              size="sm"
              icon={visible ? <EyeOffIcon /> : <EyeIcon />}
              aria-label="Show password"
              aria-pressed={visible}
              onClick={() => setVisible((shown) => !shown)}
            />
          }
        />
      </Stack>
    );
  },
};

/** One line below the field: a hint, or an error with an icon that replaces it. */
export const HintAndError: Story = {
  render: () => (
    <Stack>
      <Input
        label="Display name"
        defaultValue="Thảo"
        hint="Shown next to your messages."
      />
      <Input
        label="Password"
        type="password"
        defaultValue="1234"
        hint="At least 8 characters."
        error="Use at least 8 characters."
      />
      <Input
        variant="quiet"
        aria-label="Search"
        defaultValue="#general"
        leadingIcon={<SearchIcon />}
        error="No channel with that name."
      />
    </Stack>
  ),
};

/** Disabled fades the field and its actions; read-only sits on `fill`, still focusable. */
export const DisabledAndReadOnly: Story = {
  render: () => (
    <Stack>
      <Input
        label="Disabled"
        defaultValue="Can't change this now"
        disabled
        trailingAction={
          <Button
            variant="icon"
            size="sm"
            icon={<EyeIcon />}
            aria-label="Show"
          />
        }
      />
      <Input label="Read-only" defaultValue="thao@parley.chat" readOnly />
      <Input label="Default" defaultValue="Editable" />
    </Stack>
  ),
};

/** Long labels, hints and errors wrap instead of truncating. */
export const LongText: Story = {
  render: () => (
    <Input
      label="Tên hiển thị dùng trong các cuộc trò chuyện nhóm của bạn"
      hint="Tên này hiển thị bên cạnh tin nhắn của bạn trong mọi nhóm và cuộc trò chuyện riêng."
      error="Tên hiển thị không được dài quá 40 ký tự. Hãy rút ngắn rồi thử lại."
    />
  ),
};
