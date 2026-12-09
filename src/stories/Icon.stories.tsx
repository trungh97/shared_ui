import React, { ComponentType } from 'react';
import * as Icons from '@components/Icons';
import { AddIcon, BellIcon, SearchIcon, SendIcon } from '@components/Icons';
import * as SocialIcons from '@components/Icons/SocialMedia';
import type { IconProps } from '@components/Icons/createIcon';
import type { Meta, StoryObj } from '@storybook/react';

const USAGE = `
Outline icons on a 24px grid: a 1.75px stroke with round caps and joins, drawn in \`currentColor\`,
so they take the text colour of whatever holds them and follow the theme. Render them at 20px
(\`icon-md\`) in controls and rows, and 24px (the default) in the rail and tab bar.

An icon is hidden from assistive tech unless it gets a \`title\`, which becomes its accessible name.
Inside a labelled button it needs none; an icon that stands alone does. Use the toolbar's Theme to
check light and dark.
`;

/** Every outline icon in the barrel; the social brand icons are artwork and live elsewhere. */
const OUTLINE_ICONS = Object.entries(
  Icons as unknown as Record<string, ComponentType<IconProps>>,
)
  .filter(([name]) => !(name in SocialIcons))
  .sort(([a], [b]) => a.localeCompare(b));

const meta = {
  title: 'Components/Icon',
  component: AddIcon,
  parameters: {
    layout: 'padded',
    docs: { description: { component: USAGE } },
  },
  tags: ['autodocs'],
  args: { size: 24 },
  argTypes: {
    size: { control: 'inline-radio', options: [20, 24] },
    title: { control: 'text' },
  },
} satisfies Meta<typeof AddIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One icon; try `size`, `title` and `className` with the controls. */
export const Playground: Story = {
  args: { className: 'text-ink' },
};

/** The full set at 20px and 24px, named so it can be searched. */
export const AllIcons: Story = {
  render: () => (
    <ul aria-label="Icons" className="flex flex-wrap gap-2 text-ink">
      {OUTLINE_ICONS.map(([name, Icon]) => (
        <li
          key={name}
          data-icon={name}
          className="flex w-48 items-center gap-3 rounded-parley-md bg-fill p-3"
        >
          <Icon size={20} data-size="20" className="shrink-0" />
          <Icon size={24} data-size="24" className="shrink-0" />
          <span className="text-caption text-ink-muted">{name}</span>
        </li>
      ))}
    </ul>
  ),
};

/** Icons take the text colour around them, so a text token recolours them in both themes. */
export const Colour: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <SendIcon className="text-brand-text" data-colour="brand-text" />
      <BellIcon className="text-ink-muted" data-colour="ink-muted" />
      <AddIcon className="text-danger-text" data-colour="danger-text" />
      <span className="flex items-center gap-2 text-label text-brand-text">
        <SearchIcon size={20} data-colour="inherited" />
        Inherited from the label
      </span>
    </div>
  ),
};

/** With `title` the icon is an image with that name; without it, assistive tech skips it. */
export const WithTitle: Story = {
  render: () => (
    <div className="flex gap-8 text-ink">
      <figure className="flex flex-col items-center gap-2">
        <BellIcon title="Notifications" />
        <figcaption className="text-caption text-ink-muted">
          title=&quot;Notifications&quot;: an image named Notifications
        </figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-2">
        <BellIcon />
        <figcaption className="text-caption text-ink-muted">
          no title: hidden from assistive tech
        </figcaption>
      </figure>
    </div>
  ),
};
