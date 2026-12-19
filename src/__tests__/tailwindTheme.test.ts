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

describe('Parley static tokens', () => {
  const resolvedTheme = resolved.theme as unknown as Record<
    string,
    Record<string, unknown>
  >;
  const compile = async (classes: string) => {
    const { css } = await postcss([
      tailwindcss({
        ...tailwindConfig,
        content: [{ raw: classes, extension: 'html' }],
      }),
    ]).process('@tailwind utilities;', { from: undefined });
    return css.replace(/\s+/g, ' ');
  };

  it('has every radius as rounded-parley-*', () => {
    for (const token of tokens.radius.tokens) {
      expect(
        resolvedTheme.borderRadius[token.name.replace(/^radius-/, 'parley-')],
      ).toBe(token.value);
    }
  });

  it('has every size and layout length under its Parley name', () => {
    const lengths = [...tokens.size.tokens, ...tokens.layout.tokens].filter(
      (token) => !token.name.startsWith('breakpoint-'),
    );
    expect(lengths).toHaveLength(16);
    for (const token of lengths) {
      expect([token.name, resolvedTheme.spacing[token.name]]).toEqual([
        token.name,
        token.value,
      ]);
    }
  });

  it('adds the breakpoints as medium and expanded, keeping the defaults', () => {
    expect(resolvedTheme.screens).toMatchObject({
      medium: '768px',
      expanded: '1200px',
      sm: '640px',
      md: '768px',
    });
  });

  it('has the z-index layers', () => {
    expect(resolvedTheme.zIndex).toMatchObject({
      sticky: '10',
      overlay: '100',
      modal: '200',
      toast: '300',
    });
  });

  it('keeps Tailwind spacing equal to the Parley spacing scale', () => {
    for (const token of tokens.spacing.tokens) {
      const step = token.name.replace(/^space-/, '');
      const px = parseFloat(String(resolvedTheme.spacing[step])) * 16;
      expect([token.name, `${px}px`]).toEqual([token.name, token.value]);
    }
  });

  it('has every text style with size, line height, weight and letter spacing', () => {
    const styles = tokens.type.groups.flatMap((group) => group.styles);
    expect(styles).toHaveLength(10);
    for (const style of styles) {
      expect([style.name, resolvedTheme.fontSize[style.name]]).toEqual([
        style.name,
        [
          style.fontSize,
          {
            lineHeight: style.lineHeight,
            fontWeight: String(style.fontWeight),
            ...(style.letterSpacing && { letterSpacing: style.letterSpacing }),
          },
        ],
      ]);
    }
  });

  it('has the Parley font families', () => {
    expect(resolvedTheme.fontFamily).toMatchObject(tokens.type.families);
  });

  it('emits the static utilities in the generated CSS', async () => {
    const css = await compile(
      'text-body text-overline xl:block rounded-parley-lg h-control-md size-avatar-lg w-sidebar-width max-w-content-max max-w-dialog max-w-dialog-wide rounded-grip min-h-touch-min z-modal p-16 text-display font-display medium:flex expanded:hidden',
    );
    expect(css).toContain('.rounded-parley-lg { border-radius: 18px }');
    expect(css).toContain('.h-control-md { height: 40px }');
    expect(css).toContain('.size-avatar-lg { width: 56px; height: 56px }');
    expect(css).toContain('.w-sidebar-width { width: 320px }');
    expect(css).toContain('.max-w-content-max { max-width: 720px }');
    expect(css).toContain('.max-w-dialog { max-width: 420px }');
    expect(css).toContain('.max-w-dialog-wide { max-width: 560px }');
    expect(css).toContain('.rounded-grip { border-radius: 2px }');
    expect(css).toContain('.min-h-touch-min { min-height: 44px }');
    expect(css).toContain('.z-modal { z-index: 200 }');
    expect(css).toContain('.p-16 { padding: 4rem }');
    expect(css).toContain(
      '.text-display { font-size: 32px; line-height: 38px; letter-spacing: -0.02em; font-weight: 700 }',
    );
    expect(css).toContain(
      '.font-display { font-family: "Bricolage Grotesque", "Be Vietnam Pro", system-ui, sans-serif }',
    );
    expect(css).toContain('@media (min-width: 768px) { .medium\\:flex');
    expect(css).toContain('@media (min-width: 1200px) { .expanded\\:hidden');
    expect(css).toContain(
      '.text-body { font-size: 15px; line-height: 22px; font-weight: 400 }',
    );
    expect(css).toContain(
      '.text-overline { font-size: 11px; line-height: 14px; letter-spacing: 0.04em; font-weight: 600 }',
    );
    // Breakpoints are ordered by width, so xl: (1280px) still wins over expanded: (1200px).
    expect(css.indexOf('.expanded\\:hidden')).toBeLessThan(
      css.indexOf('.xl\\:block'),
    );
  });
});
