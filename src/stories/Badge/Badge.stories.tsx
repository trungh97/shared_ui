import React, { ComponentType } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Badge, type BadgeCountProps } from '@components/Badge';

const DOCS = `
Badges count what is waiting for the user; tags (see **Components/Tag**) label a state or a role.
\`Badge\` is the unread counter on Marigold (\`accent\`), reserved for unread counts and mentions: it
shows "99+" above 99 and renders nothing at 0. \`variant="muted"\` is the count on a muted
conversation (still visible, no longer calling), and \`variant="dot"\` marks "something new" where a
number doesn't fit. Badges are not interactive: put them inside the control they belong to. A count
is read as its number; pass \`aria-label\` (for example "3 unread messages") to replace it. The dot
is named "Unread" unless \`aria-label\` is given. Use the toolbar's Theme to check light and dark.

### Migrating from the old props

The old \`Badge\` was a coloured label. Labels are now \`Tag\`; \`Badge\` is only for counts.

| Old | New |
|---|---|
| \`<Badge content="Online" color="success" />\` | \`<Tag tone="success">Online</Tag>\` (a leading dot by default; \`dot={false}\` for roles) |
| \`content\` | the tag's children (\`content\` is rejected by TypeScript) |
| \`color="primary"\` | \`tone="brand"\` |
| \`color="success"\` | \`tone="success"\` |
| \`color="error"\` | \`tone="danger"\` |
| \`color="warning"\` | \`tone="warning"\` |
| \`color="gray"\` | \`tone="neutral"\` (the default) |
| no \`color\` (the old default was \`primary\`) | \`tone="brand"\`: \`Tag\` defaults to neutral |
| \`size="sm" / "md" / "lg"\` | removed: one Parley size (24px tag, 20px badge) |
| \`icon\`, \`iconPosition\` | removed (they never rendered) |
| an unread number in a label | \`<Badge count={n} />\` (\`variant="muted"\` when muted, \`variant="dot"\` without a number) |
| \`BadgeGroup\`, \`BadgeGroupProps\` | removed: toasts use \`message.success / .error / .warning / .info\`, unchanged |
| \`BadgeColor\` type | \`TagTone\` |
| \`BadgeSize\` type | removed (one size); new: \`BadgeVariant\` (count, muted, dot) |
| \`badgeStyles\` | \`badgeVariants\` / \`tagVariants\`; \`BadgeProps\` is now the count-or-dot union |

### Frontend call sites

| File | Today | Becomes |
|---|---|---|
| \`components/ContactList/ContactRow.tsx\` | \`<Badge size="sm" color={isOnline ? 'success' : 'gray'} content={t(isOnline ? 'contacts.online' : 'contacts.offline')} />\` | \`<Tag tone={isOnline ? 'success' : 'neutral'}>{t(isOnline ? 'contacts.online' : 'contacts.offline')}</Tag>\` (with the dot, as in the Parley preview); import \`Tag\` instead of \`Badge\` from shared-ui |
| \`message.error\` / \`message.success\` (\`ContactListModal\`, \`CredentialLogin/hooks\`) | unchanged | no code change |
`;

// The union props (count | dot) defeat Storybook's arg types; the controls use the count badge.
const meta = {
  title: 'Components/Badge',
  component: Badge as ComponentType<BadgeCountProps>,
  parameters: {
    layout: 'centered',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['count', 'muted'] },
  },
} satisfies Meta<BadgeCountProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const Item = ({
  caption,
  children,
}: {
  caption: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col items-center gap-2">
    <div className="flex h-6 items-center">{children}</div>
    <span className="font-sans text-meta text-ink-subtle">{caption}</span>
  </div>
);

/** Try the props with the controls. */
export const Playground: Story = {
  args: { count: 3, variant: 'count' },
};

/** 1–99 as they are, "99+" above 99, nothing at 0. */
export const Counts: Story = {
  args: { count: 3 },
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-end gap-6">
      <Item caption="1">
        <Badge count={1} />
      </Item>
      <Item caption="12">
        <Badge count={12} />
      </Item>
      <Item caption="99">
        <Badge count={99} />
      </Item>
      <Item caption="100 → 99+">
        <Badge count={100} />
      </Item>
      <Item caption="0 → renders nothing">
        <Badge count={0} />
      </Item>
    </div>
  ),
};

/** The count on a muted conversation: still visible, no longer calling. */
export const Muted: Story = {
  args: { count: 5, variant: 'muted' },
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-end gap-6">
      <Item caption="5">
        <Badge variant="muted" count={5} />
      </Item>
      <Item caption="120 → 99+">
        <Badge variant="muted" count={120} />
      </Item>
    </div>
  ),
};

/** "Something new" where a number doesn't fit; named "Unread". */
export const Dot: Story = {
  args: { count: 1 },
  parameters: { controls: { disable: true } },
  render: () => (
    <Item caption="dot">
      <Badge variant="dot" />
    </Item>
  ),
};

/** The Parley preview row: 3, 12, 99+, muted 5 and the dot. */
export const AllVariants: Story = {
  args: { count: 3 },
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Badge count={3} />
      <Badge count={12} />
      <Badge count={140} />
      <Badge variant="muted" count={5} />
      <Badge variant="dot" />
    </div>
  ),
};
