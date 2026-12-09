import React from 'react';
import { Text, type TextColor, type TextVariant } from '@components/Text';
import { parleyTokens } from '@utils/parleyTokens';
import type { Meta, StoryObj } from '@storybook/react';

const USAGE = `
Text in one of the Parley type styles. \`variant\` picks the style (size, line height, weight,
letter spacing and family from the tokens), \`color\` picks one of the text colours, and \`as\`
picks the element without changing the look, so a \`title\` can be an \`h2\` and a \`label\` a
\`<label>\`. Defaults: \`body\`, \`ink\`, \`<p>\`, no margin. Use the toolbar's Theme to check light
and dark.
`;

/** The Parley type styles, in scale order, with their sample and usage from the tokens. */
const STYLES = parleyTokens.type.groups.flatMap((group) =>
  group.styles.map((style) => ({ ...style, family: group.family })),
);

const COLORS: TextColor[] = [
  'ink',
  'ink-muted',
  'ink-subtle',
  'brand-text',
  'danger-text',
];

const meta = {
  title: 'Components/Text',
  component: Text,
  parameters: {
    layout: 'padded',
    docs: { description: { component: USAGE } },
  },
  tags: ['autodocs'],
  args: {
    children: 'Tối nay họp lúc 8 giờ nhé',
    variant: 'body',
    color: 'ink',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: STYLES.map((style) => style.name),
    },
    color: { control: 'inline-radio', options: COLORS },
    as: {
      control: 'select',
      options: [
        'p',
        'span',
        'div',
        'label',
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'legend',
      ],
    },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One text; try `variant`, `color` and `as` with the controls. */
export const Playground: Story = {};

/** Every style with its sample, metrics and usage. */
export const TypeScale: Story = {
  render: () => (
    <ul aria-label="Type styles" className="flex flex-col gap-4">
      {STYLES.map((style) => (
        <li
          key={style.name}
          data-variant={style.name}
          className="grid grid-cols-1 gap-1 border-b border-border pb-4 md:grid-cols-2"
        >
          <Text variant={style.name as TextVariant}>{style.sample}</Text>
          <div>
            <Text as="span" variant="label" className="block">
              {style.name}
            </Text>
            <Text variant="meta" color="ink-muted">
              {style.fontSize} / {style.lineHeight} · {style.fontWeight} ·{' '}
              {style.family}
              {style.letterSpacing ? ` · ${style.letterSpacing}` : ''}
            </Text>
            <Text variant="caption" color="ink-subtle">
              {style.usage}
            </Text>
          </div>
        </li>
      ))}
    </ul>
  ),
};

/** Every text colour; switch the theme to see both palettes. */
export const Colour: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {COLORS.map((color) => (
        <Text key={color} color={color} data-color={color}>
          {color}: Thảo Nguyễn đã xem lúc 09:41
        </Text>
      ))}
    </div>
  ),
};

/** `as` changes the element, not the look: the three titles render the same; `as="label"` keeps `htmlFor`. */
export const Element: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Text variant="title" data-as="p">
        New message (p)
      </Text>
      <Text as="h2" variant="title" data-as="h2">
        New message (h2)
      </Text>
      <Text as="span" variant="title" className="block" data-as="span">
        New message (span)
      </Text>
      <Text as="label" variant="label" htmlFor="story-name" data-as="label">
        Display name
      </Text>
      <input
        id="story-name"
        className="h-control-md rounded-parley-md border border-border-strong bg-surface px-3 text-body text-ink"
      />
    </div>
  ),
};
