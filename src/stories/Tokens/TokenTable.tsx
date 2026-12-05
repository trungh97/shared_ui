import React from 'react';
import {
  parleyTokens,
  type ParleyThemedValue,
  type ParleyToken,
} from '@utils/parleyTokens';

export type TokenFamily =
  | 'color'
  | 'shadow'
  | 'radius'
  | 'spacing'
  | 'size'
  | 'layout'
  | 'zIndex'
  | 'type'
  | 'fonts';

export const VIETNAMESE_SAMPLE = 'Nguyễn Thị Thảo';
export const VIETNAMESE_SENTENCE =
  'Tối nay họp lúc 8 giờ nhé, mình gửi link sau.';

const THEMES = parleyTokens.color.themes;
// Same rule as usesChannels in tokens/theme.js: channels when every value is hex or an alias.
// Every Parley alias points at a hex colour; theme.js throws at load if that changes.
const HEX_OR_ALIAS = /^(#[0-9a-f]{3,6}|\{.+\})$/i;
const ALIAS = /^\{(.+)\}$/;

const valueIn = (value: ParleyThemedValue, themeId: string): string =>
  typeof value === 'string' ? value : (value[themeId] ?? value[THEMES[0].id]);

/** A colour value for display, with an alias followed to its value: `{fill} → #EEF2F0`. */
const displayColor = (value: string, themeId: string): string => {
  const alias = ALIAS.exec(value);
  const target =
    alias && parleyTokens.color.tokens.find((token) => token.name === alias[1]);
  return target
    ? `${value} → ${displayColor(valueIn(target.value, themeId), themeId)}`
    : value;
};

/** The CSS colour of a Parley colour token, read from its theme variable. */
export const cssColor = (token: ParleyToken): string =>
  THEMES.every(({ id }) => HEX_OR_ALIAS.test(valueIn(token.value, id)))
    ? `rgb(var(--color-${token.name}))`
    : `var(--color-${token.name})`;

const classFor: Record<
  Exclude<TokenFamily, 'type' | 'fonts'>,
  (name: string) => string
> = {
  color: (name) => `bg-${name} · text-${name} · border-${name}`,
  shadow: (name) => name.replace(/^shadow-/, 'shadow-parley-'),
  radius: (name) => name.replace(/^radius-/, 'rounded-parley-'),
  spacing: (name) => name.replace(/^space-/, 'p-'),
  size: (name) => `h-${name} · w-${name} · size-${name}`,
  layout: (name) =>
    name.startsWith('breakpoint-')
      ? `${name.replace(/^breakpoint-/, '')}:`
      : `w-${name} · h-${name} · max-w-${name}`,
  zIndex: (name) => name,
};

const Cell = ({ children }: { children: React.ReactNode }) => (
  <td className="border-b border-border px-3 py-2 align-top">{children}</td>
);

const Head = ({ columns }: { columns: string[] }) => (
  <thead>
    <tr>
      {columns.map((column) => (
        <th
          key={column}
          className="border-b border-border-strong px-3 py-2 text-left font-semibold"
        >
          {column}
        </th>
      ))}
    </tr>
  </thead>
);

/** A sample rendered once in each theme, side by side. */
const PerTheme = ({
  render,
}: {
  render: (themeId: string) => React.ReactNode;
}) => (
  <div className="flex gap-2">
    {THEMES.map(({ id, name }) => (
      <div
        key={id}
        data-theme={id}
        className="rounded-md bg-bg p-2 text-ink-muted"
      >
        {render(id)}
        <div className="mt-1 text-meta">{name}</div>
      </div>
    ))}
  </div>
);

const ThemedRows = ({ family }: { family: 'color' | 'shadow' }) => (
  <table className="w-full border-collapse">
    <Head
      columns={[
        'Token',
        'Tailwind',
        ...THEMES.map(({ name }) => name),
        'Sample',
        'Usage',
      ]}
    />
    <tbody>
      {parleyTokens[family].tokens.map((token) => (
        <tr key={token.name} data-token={token.name}>
          <Cell>
            <code>{token.name}</code>
          </Cell>
          <Cell>
            <code>{classFor[family](token.name)}</code>
          </Cell>
          {THEMES.map(({ id }) => (
            <Cell key={id}>
              <code>
                {family === 'color'
                  ? displayColor(valueIn(token.value, id), id)
                  : valueIn(token.value, id)}
              </code>
            </Cell>
          ))}
          <Cell>
            <PerTheme
              render={() =>
                family === 'color' ? (
                  <div
                    className="size-10 rounded-md border border-border"
                    style={{ backgroundColor: cssColor(token) }}
                  />
                ) : (
                  <div
                    className="size-10 rounded-md bg-surface"
                    style={{ boxShadow: `var(--${token.name})` }}
                  />
                )
              }
            />
          </Cell>
          <Cell>{token.usage}</Cell>
        </tr>
      ))}
    </tbody>
  </table>
);

const StaticRows = ({
  family,
}: {
  family: 'radius' | 'spacing' | 'size' | 'layout' | 'zIndex';
}) => (
  <table className="w-full border-collapse">
    <Head columns={['Token', 'Tailwind', 'Value', 'Sample', 'Usage']} />
    <tbody>
      {parleyTokens[family].tokens.map((token) => {
        const value = valueIn(token.value, THEMES[0].id);
        return (
          <tr key={token.name} data-token={token.name}>
            <Cell>
              <code>{token.name}</code>
            </Cell>
            <Cell>
              <code>{classFor[family](token.name)}</code>
            </Cell>
            <Cell>
              <code>{value}</code>
            </Cell>
            <Cell>
              {family === 'radius' && (
                <div
                  className="size-10 border-2 border-brand bg-brand-soft"
                  style={{ borderRadius: value }}
                />
              )}
              {(family === 'spacing' ||
                family === 'size' ||
                (family === 'layout' &&
                  !token.name.startsWith('breakpoint-'))) && (
                <div
                  className="h-3 bg-brand"
                  style={{ width: value, maxWidth: '100%' }}
                />
              )}
            </Cell>
            <Cell>{token.usage}</Cell>
          </tr>
        );
      })}
    </tbody>
  </table>
);

const TypeRows = () => (
  <table className="w-full border-collapse">
    <Head columns={['Style', 'Tailwind', 'Value', 'Sample', 'Usage']} />
    <tbody>
      {parleyTokens.type.groups.flatMap((group) =>
        group.styles.map((style) => (
          <tr key={style.name} data-token={style.name}>
            <Cell>
              <code>{style.name}</code>
            </Cell>
            <Cell>
              <code>{`text-${style.name}`}</code>
            </Cell>
            <Cell>
              <code>
                {group.family} {style.fontSize}/{style.lineHeight}{' '}
                {style.fontWeight}
                {style.letterSpacing ? ` ${style.letterSpacing}` : ''}
              </code>
            </Cell>
            <Cell>
              <span
                style={{
                  fontFamily: parleyTokens.type.families[group.family],
                  fontSize: style.fontSize,
                  lineHeight: style.lineHeight,
                  fontWeight: style.fontWeight,
                  letterSpacing: style.letterSpacing,
                }}
              >
                {style.sample}
              </span>
            </Cell>
            <Cell>{style.usage}</Cell>
          </tr>
        )),
      )}
    </tbody>
  </table>
);

const FontRows = () => (
  <table className="w-full border-collapse">
    <Head columns={['Family', 'Tailwind', 'Stack', 'Sample']} />
    <tbody>
      {Object.entries(parleyTokens.type.families).map(([name, stack]) => (
        <tr key={name} data-token={name}>
          <Cell>
            <code>{name}</code>
          </Cell>
          <Cell>
            <code>{`font-${name}`}</code>
          </Cell>
          <Cell>
            <code>{stack}</code>
          </Cell>
          <Cell>
            <p style={{ fontFamily: stack, fontSize: '20px' }}>
              {VIETNAMESE_SAMPLE}
            </p>
            <p style={{ fontFamily: stack }}>{VIETNAMESE_SENTENCE}</p>
          </Cell>
        </tr>
      ))}
    </tbody>
  </table>
);

/** Lists one family of Parley tokens with their values in both themes. */
export const TokenTable = ({ family }: { family: TokenFamily }) => (
  // sb-unstyled opts out of Storybook's docs table styles, so the Parley tokens style the table.
  <div className="sb-unstyled bg-bg font-sans text-sm text-ink">
    {family === 'color' || family === 'shadow' ? (
      <ThemedRows family={family} />
    ) : family === 'type' ? (
      <TypeRows />
    ) : family === 'fonts' ? (
      <FontRows />
    ) : (
      <StaticRows family={family} />
    )}
  </div>
);
