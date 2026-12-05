/**
 * @jest-environment node
 */
import type { Config } from 'tailwindcss';
import resolveConfig from 'tailwindcss/resolveConfig';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import { parleyTokens as tokens } from '../utils/parleyTokens';

// The Tailwind config and theme builder are CommonJS files outside src.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const tailwindConfig = require('../../tailwind.config.js') as Config;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const theme = require('../../tokens/theme.js') as {
  themeVariables: (themeId: string) => Record<string, string>;
  parleyThemePlugin: (api: {
    addBase: (styles: Record<string, unknown>) => void;
  }) => void;
};

type ColorScale = Record<string, string>;
type ThemedValue = string | Record<string, string>;

const resolved = resolveConfig(tailwindConfig);
const colors = resolved.theme.colors as unknown as Record<
  string,
  string | ColorScale
>;
const boxShadow = resolved.theme.boxShadow as Record<string, string>;

const valueIn = (value: ThemedValue, themeId: string): string =>
  typeof value === 'string' ? value : (value[themeId] ?? value.light);

const hexToChannels = (hex: string): string => {
  const digits = hex.slice(1);
  const full =
    digits.length === 3
      ? digits
          .split('')
          .map((d) => d + d)
          .join('')
      : digits;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)).join(' ');
};

const colorOf = (name: string): string => {
  const value = colors[name];
  return typeof value === 'string' ? value : value.DEFAULT;
};

describe('Parley colour tokens', () => {
  it('has all 36 colour tokens from the design system', () => {
    expect(tokens.color.tokens).toHaveLength(36);
  });

  it.each(tokens.color.tokens.map((token) => [token.name, token] as const))(
    '%s is a Tailwind colour backed by its theme variable',
    (name, token) => {
      const isRaw = ['light', 'dark'].some((themeId) =>
        valueIn(token.value, themeId).startsWith('rgba'),
      );
      expect(colorOf(name)).toBe(
        isRaw
          ? `var(--color-${name})`
          : `rgb(var(--color-${name}) / <alpha-value>)`,
      );
    },
  );

  it.each(['light', 'dark'])(
    'the %s variables hold the exact design-system values',
    (themeId) => {
      const vars = theme.themeVariables(themeId);
      expect(vars['color-scheme']).toBeUndefined();
      for (const token of tokens.color.tokens) {
        const value = valueIn(token.value, themeId);
        const alias = /^\{(.+)\}$/.exec(value);
        const expected = alias
          ? `var(--color-${alias[1]})`
          : value.startsWith('#')
            ? hexToChannels(value)
            : value;
        expect([token.name, vars[`--color-${token.name}`]]).toEqual([
          token.name,
          expected,
        ]);
      }
    },
  );

  it('resolves aliases and literal values per theme', () => {
    const light = theme.themeVariables('light');
    const dark = theme.themeVariables('dark');
    expect(light['--color-bubble-in']).toBe('var(--color-fill)');
    expect(light['--color-bubble-out']).toBe('var(--color-brand)');
    expect(dark['--color-bubble-out']).toBe('15 118 110');
    expect(light['--color-brand']).toBe('15 118 110');
    expect(dark['--color-brand']).toBe('60 194 181');
    expect(dark['--color-scrim']).toBe('rgba(0, 0, 0, 0.6)');
  });
});

describe('Parley theme switch', () => {
  const captureBase = () => {
    let base: Record<string, unknown> = {};
    theme.parleyThemePlugin({
      addBase: (styles) => {
        base = styles;
      },
    });
    return base;
  };

  it('defaults to light, follows the OS dark setting unless light is chosen, and honours an explicit dark choice', () => {
    const base = captureBase();
    const light = theme.themeVariables('light');
    const dark = theme.themeVariables('dark');
    expect(base).toEqual({
      ':root': light,
      '[data-theme="light"]': { ...light, 'color-scheme': 'light' },
      '@media (prefers-color-scheme: dark)': {
        ':root:not([data-theme="light"])': dark,
      },
      '[data-theme="dark"]': { ...dark, 'color-scheme': 'dark' },
    });
    // The light block must come before the explicit dark choice, which wins at equal specificity.
    expect(Object.keys(base)).toEqual([
      ':root',
      '[data-theme="light"]',
      '@media (prefers-color-scheme: dark)',
      '[data-theme="dark"]',
    ]);
  });

  it('sets color-scheme only for an explicit theme choice', () => {
    const base = captureBase();
    expect(base[':root']).not.toHaveProperty('color-scheme');
    expect(
      (base['@media (prefers-color-scheme: dark)'] as Record<string, object>)[
        ':root:not([data-theme="light"])'
      ],
    ).not.toHaveProperty('color-scheme');
  });

  it('emits the theme blocks and opacity-aware utilities in the generated CSS', async () => {
    const { css } = await postcss([
      tailwindcss({
        ...tailwindConfig,
        content: [
          {
            raw: 'bg-brand bg-brand/10 text-ink/60 bg-scrim bg-brand-600',
            extension: 'html',
          },
        ],
      }),
    ]).process('@tailwind base; @tailwind utilities;', { from: undefined });
    const flat = css.replace(/\s+/g, ' ');
    expect(flat).toContain(':root { --color-bg: 246 248 247;');
    expect(flat).toContain('[data-theme="light"] { --color-bg: 246 248 247;');
    expect(flat).toContain(
      '@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --color-bg: 12 20 19;',
    );
    expect(flat).toContain('[data-theme="dark"] { --color-bg: 12 20 19;');
    expect(flat).toContain('background-color: rgb(var(--color-brand) / 0.1)');
    expect(flat).toContain('color: rgb(var(--color-ink) / 0.6)');
    expect(flat).toContain('background-color: var(--color-scrim)');
    expect(flat).toContain('rgb(127 86 217 / var(--tw-bg-opacity, 1))');
  });

  it('switches the shadows with the theme', () => {
    for (const token of tokens.shadow.tokens) {
      const name = token.name.replace(/^shadow-/, 'parley-');
      expect(boxShadow[name]).toBe(`var(--${token.name})`);
      expect(theme.themeVariables('light')[`--${token.name}`]).toBe(
        valueIn(token.value, 'light'),
      );
      expect(theme.themeVariables('dark')[`--${token.name}`]).toBe(
        valueIn(token.value, 'dark'),
      );
    }
  });
});

describe('old tokens keep their values', () => {
  it('keeps the old brand and warning scales next to the Parley colour', () => {
    const brand = colors.brand as ColorScale;
    const warning = colors.warning as ColorScale;
    expect(brand['600']).toBe('#7F56D9');
    expect(brand['25']).toBe('#FCFAFF');
    expect(warning['500']).toBe('#F79009');
    expect(brand.DEFAULT).toBe('rgb(var(--color-brand) / <alpha-value>)');
    expect(warning.DEFAULT).toBe('rgb(var(--color-warning) / <alpha-value>)');
  });

  it('keeps the other old scales and shadows', () => {
    expect((colors.gray as ColorScale)['500']).toBe('#717680');
    expect((colors.error as ColorScale)['500']).toBe('#F04438');
    expect((colors.purple as ColorScale)['600']).toBe('#6938EF');
    expect((colors.green as ColorScale)['500']).toBe('#12B76A');
    expect(colors.white).toBe('#fff');
    expect(boxShadow.input).toBe('0px 1px 2px 0px rgba(10, 13, 18, 0.05)');
    expect(boxShadow['button-focus']).toBe('0px 0px 0px 4px #F4EBFF');
  });

  it("keeps Tailwind's own shadow and radius values", () => {
    expect(boxShadow.md).toBe(
      '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    );
    expect((resolved.theme.borderRadius as Record<string, string>).lg).toBe(
      '0.5rem',
    );
  });
});
