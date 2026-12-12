import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { vi } from 'date-fns/locale';
import {
  ChatMessage,
  DaySeparator,
  MessageStatus,
  TypingIndicator,
  UnreadSeparator,
} from '../../components/ChatMessage';

const PHOTO =
  'https://fastly.picsum.photos/id/75/200/200.jpg?hmac=iXY_MolS8m8RDrh8BblWo-XCw9TRR_YvkeuRIko1Q1A';

/** Today at the given time, so the meta line shows `HH:mm`. */
const todayAt = (hours: number, minutes: number) => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};
const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};
/** A day earlier this year, at least two days ago (falls back to today in early January). */
const earlierThisYear = () => {
  const date = daysAgo(9);
  return date.getFullYear() === new Date().getFullYear() ? date : new Date();
};

/** The pane a thread sits in: Parley `surface`, and as wide as a chat column. */
const Pane = ({
  children,
  width = 640,
}: {
  children: React.ReactNode;
  width?: number;
}) => (
  <div
    className="flex flex-col bg-surface pb-4"
    style={{ width, maxWidth: '100%' }}
  >
    {children}
  </div>
);

const meta: Meta<typeof ChatMessage> = {
  title: 'Components/ChatMessage',
  component: ChatMessage,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          "Parley message group. Render one `ChatMessage` per message with its `groupPosition` (`start`, `middle`, `end`, or unset for a message on its own): the first message shows the time (and the name in group chats), the last one the avatar, and bubbles in a group sit 2px apart. `DaySeparator`, `UnreadSeparator` and `TypingIndicator` are the other parts of a thread. Use the toolbar's Theme to see light and dark.",
      },
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <Pane width={parameters.paneWidth as number | undefined}>
        <Story />
      </Pane>
    ),
  ],
  argTypes: {
    type: { control: { type: 'select' }, options: ['received', 'sent'] },
    groupPosition: {
      control: { type: 'select' },
      options: [undefined, 'start', 'middle', 'end'],
    },
    status: {
      control: { type: 'select' },
      options: Object.values(MessageStatus),
    },
    locale: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    avatarUrl: PHOTO,
    senderName: 'Thảo Nguyễn',
    message: 'Tối nay họp lúc 8 giờ nhé, mình gửi link sau.',
    timestamp: todayAt(9, 41),
    isOnline: true,
    type: 'received',
    showSenderName: true,
  },
};

/** The Parley Message preview: days, groups from both sides, the unread mark, a failure and typing. */
export const Thread: Story = {
  render: () => (
    <>
      <DaySeparator date={new Date()} />
      <ChatMessage
        avatarUrl={null}
        senderName="Thảo Nguyễn"
        message="Tối nay họp lúc 8 giờ nhé, mình gửi link sau."
        timestamp={todayAt(9, 41)}
        groupPosition="start"
      />
      <ChatMessage
        avatarUrl={null}
        senderName="Thảo Nguyễn"
        message="Also, the new onboarding copy is ready for a look."
        timestamp={todayAt(9, 41)}
        groupPosition="middle"
      />
      <ChatMessage
        avatarUrl={null}
        senderName="Thảo Nguyễn"
        message="It's in the shared folder."
        timestamp={todayAt(9, 42)}
        groupPosition="end"
        isOnline
      />
      <ChatMessage
        avatarUrl={null}
        type="sent"
        message="8pm works. I'll read the copy before then."
        timestamp={todayAt(9, 44)}
        groupPosition="start"
      />
      <ChatMessage
        avatarUrl={null}
        type="sent"
        message="Send the link whenever."
        timestamp={todayAt(9, 44)}
        groupPosition="end"
        showStatus
        status={MessageStatus.SEEN}
        statusText="Seen by Thảo"
      />
      <UnreadSeparator />
      <ChatMessage
        avatarUrl={null}
        senderName="Thảo Nguyễn"
        message="meet.parley.chat/design-review"
        timestamp={todayAt(10, 2)}
        isOnline
      />
      <ChatMessage
        avatarUrl={null}
        type="sent"
        message="Joining from my phone"
        timestamp={todayAt(10, 3)}
        showStatus
        status={MessageStatus.ERROR}
        onRetry={fn()}
      />
      <TypingIndicator
        showAvatar
        senderName="Thảo Nguyễn"
        isOnline
        label="Thảo is typing"
      />
    </>
  ),
};

const POSITIONS = [undefined, 'start', 'middle', 'end'] as const;

/** Each position on its own, received then sent, to compare corners, avatar and meta. */
export const Positions: Story = {
  render: () => (
    <>
      {(['received', 'sent'] as const).map((type) =>
        POSITIONS.map((position) => (
          <ChatMessage
            key={`${type}-${position ?? 'single'}`}
            avatarUrl={PHOTO}
            senderName="Phoenix Baker"
            type={type}
            groupPosition={position}
            message={`${type}, ${position ?? 'single'}`}
            timestamp={todayAt(18, 1)}
            className="pt-4"
          />
        )),
      )}
    </>
  ),
};

/** Name shown (group chats) and hidden (1:1 chats; screen readers still read it). */
export const SenderName: Story = {
  render: () => (
    <>
      <ChatMessage
        avatarUrl={null}
        senderName="Lan Anh"
        message="Group chat: the name shows."
        timestamp={todayAt(8, 15)}
      />
      <ChatMessage
        avatarUrl={null}
        senderName="Lan Anh"
        showSenderName={false}
        message="1:1 chat: only the time shows."
        timestamp={todayAt(8, 16)}
      />
    </>
  ),
};

/** The avatar with an image, and with initials when there is no image. */
export const Avatars: Story = {
  render: () => (
    <>
      <ChatMessage
        avatarUrl={PHOTO}
        senderName="Phoenix Baker"
        isOnline
        message="With a photo, online."
        timestamp={todayAt(11, 0)}
      />
      <ChatMessage
        avatarUrl={null}
        senderName="Đặng Thu Hà"
        message="Without a photo: initials."
        timestamp={todayAt(11, 1)}
      />
    </>
  ),
};

/** Long words and links wrap inside the bubble, which stays within min(76%, 520px). */
export const LongContent: Story = {
  render: () => (
    <>
      <ChatMessage
        avatarUrl={null}
        senderName="Minh Hoàng"
        message={'a'.repeat(200)}
        timestamp={todayAt(14, 20)}
      />
      <ChatMessage
        avatarUrl={null}
        type="sent"
        message="https://meet.parley.chat/design-review/2026/12/a-very-long-path-segment-that-keeps-going-and-going?with=query&and=more-parameters"
        timestamp={todayAt(14, 21)}
      />
      <ChatMessage
        avatarUrl={null}
        senderName="Minh Hoàng"
        message="Thanks for the feedback on the project. I'll implement the changes by tomorrow, and send the updated copy, the screenshots and the notes from today's review to everyone in the thread."
        timestamp={todayAt(14, 22)}
      />
    </>
  ),
};

/** The same long content at a 320px pane. */
export const LongContentNarrow: Story = {
  ...LongContent,
  parameters: { paneWidth: 320 },
};

/** Every status, and a failure with and without Retry. */
export const Statuses: Story = {
  render: () => (
    <>
      {[
        MessageStatus.SENDING,
        MessageStatus.SENT,
        MessageStatus.DELIVERED,
        MessageStatus.SEEN,
      ].map((status, i) => (
        <ChatMessage
          key={status}
          avatarUrl={null}
          type="sent"
          message={`Status: ${status}`}
          timestamp={todayAt(16, i)}
          showStatus
          status={status}
        />
      ))}
      <ChatMessage
        avatarUrl={null}
        type="sent"
        message="Seen in a group"
        timestamp={todayAt(16, 5)}
        showStatus
        status={MessageStatus.SEEN}
        statusText="Seen by Bob, Alice and 2 others"
      />
      <ChatMessage
        avatarUrl={null}
        type="sent"
        message="Failed, with Retry"
        timestamp={todayAt(16, 6)}
        showStatus
        status={MessageStatus.ERROR}
        onRetry={fn()}
      />
      <ChatMessage
        avatarUrl={null}
        type="sent"
        message="Failed, without Retry"
        timestamp={todayAt(16, 7)}
        showStatus
        status={MessageStatus.ERROR}
      />
    </>
  ),
};

/** Vietnamese labels, as the frontend passes them. */
export const Localized: Story = {
  args: {
    avatarUrl: null,
    message: 'Tin nhắn này chưa gửi được',
    timestamp: '2025-07-28T12:46:49.109Z',
    type: 'sent',
    showStatus: true,
    status: MessageStatus.ERROR,
    statusText: 'Gửi thất bại.',
    retryLabel: 'Thử lại',
    selfLabel: 'Bạn',
    locale: vi,
    onRetry: fn(),
  },
};

/** Day separators: today, yesterday, this year and an older year. */
export const DaySeparators: Story = {
  render: () => (
    <>
      <DaySeparator date={new Date()} />
      <DaySeparator date={daysAgo(1)} />
      <DaySeparator date={earlierThisYear()} />
      <DaySeparator date={new Date(2024, 4, 17)} />
      <DaySeparator date={daysAgo(1)} yesterdayLabel="Hôm qua" />
    </>
  ),
};

/** Where unread messages start. */
export const UnreadSeparators: Story = {
  render: () => (
    <>
      <UnreadSeparator />
      <UnreadSeparator label="Mới" />
    </>
  ),
};

/** The typing bubble, with and without the avatar. Its dots stand still under reduced motion. */
export const Typing: Story = {
  render: () => (
    <>
      <TypingIndicator label="Someone is typing" />
      <TypingIndicator
        showAvatar
        avatarUrl={PHOTO}
        senderName="Phoenix Baker"
        isOnline
        label="Phoenix is typing"
      />
    </>
  ),
};
