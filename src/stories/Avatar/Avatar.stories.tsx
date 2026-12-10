import React, { ComponentType } from 'react';
import {
  Avatar,
  AvatarStack,
  type AvatarSize,
  type AvatarStackPerson,
  type PersonAvatarProps,
} from '@components/Avatar';
import type { Meta, StoryObj } from '@storybook/react';

const DOCS = `
Avatars identify a person or a group: people are circles, groups are rounded squares. Pass an
image URL and a name; without an image (or when it fails to load) the avatar shows up to two
initials on one of four tints, picked from \`tintKey\` (the user or group id) so it never changes.
Presence is built in for people: a filled green dot is online, a filled amber dot is away, a hollow
ring is offline. The avatar is announced as an image named after the person, plus the presence
word; pass \`alt=""\` when the name is printed next to it. \`AvatarStack\` overlaps xs avatars for
"Seen by", showing at most three items with a \`+N\` at the end. Use the toolbar's Theme to check
light and dark.

### Migrating from the old props

| Old | New |
|---|---|
| \`<Avatar imageUrl={url} />\` | \`<Avatar src={url} name={fullName} />\`: the name gives the accessible name and the fallback initials |
| \`<NameAvatar firstName lastName />\` | \`<Avatar name={fullName} tintKey={userId} />\`, with \`fullName\` the first and last name joined by a space (\`NameAvatar\` is removed); initials are drawn locally, nothing is requested from ui-avatars.com |
| an \`Avatar\` / \`NameAvatar\` switch on whether there is a URL | one \`<Avatar src={url} name={name} />\`: an empty or failing URL falls back to initials |
| \`size="xs" | "sm" | "md"\` (24 / 32 / 40) | unchanged |
| \`size="lg"\` (48) | no 48px size: \`"md"\` (40) or \`"lg"\` (now 56) |
| \`size="xl"\` (56) | \`size="lg"\` |
| \`size="2xl"\` (64) | removed: \`"lg"\` (56) or \`"xl"\` (96, profile headers) |
| a hand-placed green dot next to the avatar | \`presence="online" | "away" | "offline"\`, with \`presenceLabels\` for the translated words |
| a group shown as a circle | \`group\`: a rounded square, never with presence |
| \`alt="avatar"\` on the \`<img>\` | the avatar is \`role="img"\` named with \`name\` (or \`alt\`); \`alt=""\` makes it decorative |
| \`className\` on the \`<img>\` (no \`ref\`; \`NameAvatar\` dropped \`className\`) | \`ref\` and \`className\` go to the root \`<span>\`; the caller's classes win |
| no stack | \`<AvatarStack people={[{ name, src, tintKey }]} />\`, with \`label\` / \`moreLabel\` for translations |

### Frontend call sites

| File | Today | Becomes |
|---|---|---|
| \`components/ChatBox/ChatList/ChatSummary/ChatSummary.tsx\` | \`<Avatar imageUrl={avatar} size="md" />\` plus a hand-placed \`bg-green-500\` dot on every row | \`<Avatar src={avatar} name={title} size="md" />\` plus \`group tintKey={conversationId}\` for a group, or \`tintKey={otherUserId}\` and \`presence\` (once known) for a 1:1 chat; delete the dot div. \`ChatSummaryProps\` has no conversation type or other-user id today, so both need adding |
| \`components/ContactList/ContactRow.tsx\` | \`Avatar\` when \`user.avatar\` is set, otherwise \`NameAvatar\` | \`<Avatar src={user.avatar} name={name} tintKey={user.id} presence={isOnline ? 'online' : 'offline'} alt="" />\` (decorative: the name and the Online badge are printed next to it, so no \`presenceLabels\` needed) |
| \`components/Layout/QuickLaunch/QuickLaunch.tsx\` | \`<NameAvatar size="xl" firstName="John" lastName="Doe" />\` (56px) | \`<Avatar size="lg" name="John Doe" />\` |
| \`components/UserAvatar/UserAvatar.tsx\` | \`Avatar\` when \`avatarURL\` is set, otherwise \`NameAvatar\` (with \`firstName!\`) | \`<Avatar src={avatarURL} name={[firstName, lastName].filter(Boolean).join(' ')} />\`, no switch and no \`!\` |
| \`pages/Home/ChatMessageSection/ChatMessageSection.tsx\` | passes \`isOnline\` (always true) to \`ChatMessage\` | no code change: \`ChatMessage\` now draws the new avatar and its online dot; pass the sender's real presence once it is known |
`;

const PHOTO =
  'https://fastly.picsum.photos/id/64/200/200.jpg?hmac=lktgjFbyp1ZUTbXEhPzPS8uX2HgbVwdGJ1TaFmXHdZs';
const BROKEN = 'https://invalid.example/avatar-missing.png';
const SIZES: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

// The union props (person | group) defeat Storybook's arg types; the controls use the person avatar.
const meta = {
  title: 'Components/Avatar',
  component: Avatar as ComponentType<PersonAvatarProps>,
  parameters: {
    layout: 'centered',
    docs: { description: { component: DOCS } },
  },
  tags: ['autodocs'],
} satisfies Meta<PersonAvatarProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-4">{children}</div>
);

/** Try the props with the controls. */
export const Playground: Story = {
  args: {
    name: 'Trung Hoang',
    tintKey: 'user-1',
    size: 'md',
    presence: 'online',
  },
};

/** xs 24 · sm 32 · md 40 · lg 56 · xl 96, as a person (top) and a group (bottom). */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Row>
        {SIZES.map((size) => (
          <Avatar key={size} size={size} name="Thao Nguyen" tintKey="user-2" />
        ))}
      </Row>
      <Row>
        {SIZES.map((size) => (
          <Avatar
            key={size}
            group
            size={size}
            name="Design Review"
            tintKey="user-1"
          />
        ))}
      </Row>
    </div>
  ),
};

/** An image is cropped to the shape; a URL that fails falls back to initials. */
export const Images: Story = {
  render: () => (
    <Row>
      <Avatar src={PHOTO} name="Minh Hoang" />
      <Avatar src={PHOTO} name="Minh Hoang" size="xl" presence="online" />
      <Avatar src={PHOTO} name="Weekend Trip" group size="lg" />
      <Avatar src={BROKEN} name="Lan Anh" tintKey="user-4" />
    </Row>
  ),
};

/** The four tints, picked from the id: the same id always gets the same tint. */
export const Tints: Story = {
  render: () => (
    <Row>
      <Avatar name="Thao Nguyen" tintKey="user-2" />
      <Avatar name="Minh Hoang" tintKey="user-1" />
      <Avatar name="Lan Anh" tintKey="user-4" />
      <Avatar name="Quang Vu" tintKey="user-3" />
      <Avatar name="Đặng Thu Hà" tintKey="user-3" size="lg" />
    </Row>
  ),
};

/** No name: a person icon, or a people icon for a group, on the default tint. */
export const NoName: Story = {
  render: () => (
    <Row>
      <Avatar />
      <Avatar group />
      <Avatar size="xl" />
      <Avatar group size="xl" />
    </Row>
  ),
};

/** Online (filled green), away (filled amber), offline (hollow ring), at md and xl. Groups never show presence. */
export const Presence: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Row>
        <Avatar name="Thao Nguyen" tintKey="user-2" presence="online" />
        <Avatar name="Minh Hoang" tintKey="user-1" presence="away" />
        <Avatar name="Lan Anh" tintKey="user-4" presence="offline" />
        <Avatar group name="Design Review" tintKey="user-1" />
      </Row>
      <Row>
        <Avatar
          size="xl"
          name="Thao Nguyen"
          tintKey="user-2"
          presence="online"
        />
        <Avatar size="xl" name="Minh Hoang" tintKey="user-1" presence="away" />
        <Avatar size="xl" name="Lan Anh" tintKey="user-4" presence="offline" />
        <Avatar size="xl" group name="Design Review" tintKey="user-1" />
      </Row>
    </div>
  ),
};

const PEOPLE: AvatarStackPerson[] = [
  { name: 'Minh Hoang', tintKey: 'user-4' },
  { name: 'Lan Anh', tintKey: 'user-3' },
  { name: 'Quang Vu', tintKey: 'user-2', src: PHOTO },
  { name: 'Thu Ha', tintKey: 'user-1' },
  { name: 'Bao Tran', tintKey: 'user-5' },
];

/** "Seen by" stacks of 2, 3 and 5 people: at most three items, ending with +N. */
export const Stack: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <AvatarStack people={PEOPLE.slice(0, 2)} />
      <AvatarStack people={PEOPLE.slice(0, 3)} />
      <AvatarStack people={PEOPLE} />
    </div>
  ),
};
