/**
 * Turns the Parley design tokens (tokens/parley.json, copied from the design system) into
 * Tailwind theme entries and the CSS variables that switch them between light and dark.
 *
 * Theme switch: `data-theme="light" | "dark"` on the root element. With no attribute the
 * theme follows the operating system (`prefers-color-scheme`).
 */
const tokens = require('./parley.json');

const THEMES = tokens.color.themes.map((theme) => theme.id);
const [FIRST_THEME] = THEMES;
const ALIAS = /^\{([A-Za-z0-9_.-]+)\}$/;
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** A token's value in one theme; a theme without its own value inherits the first theme's. */
function valueIn(token, themeId) {
  if (typeof token.value === 'string') return token.value;
  return token.value[themeId] ?? token.value[FIRST_THEME];
}

function hexToChannels(hex) {
  let digits = HEX.exec(hex)[1];
  if (digits.length === 3) {
    digits = digits
      .split('')
      .map((d) => d + d)
      .join('');
  }
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16)).join(' ');
}

const colorTokens = tokens.color.tokens;
const colorByName = new Map(colorTokens.map((token) => [token.name, token]));

/**
 * A colour is stored as RGB channels (so Tailwind opacity modifiers work) when every theme value
 * is a hex colour or an alias of such a colour. Others (e.g. `scrim`, an rgba) are used as is.
 */
function usesChannels(token, seen = new Set()) {
  if (seen.has(token.name)) {
    throw new Error(`Parley colour alias loop at ${token.name}`);
  }
  seen.add(token.name);
  return THEMES.every((themeId) => {
    const value = valueIn(token, themeId);
    const alias = ALIAS.exec(value);
    if (alias) {
      const target = colorByName.get(alias[1]);
      if (!target) {
        throw new Error(
          `Parley colour ${token.name} aliases a missing token ${alias[1]}`,
        );
      }
      return usesChannels(target, new Set(seen));
    }
    return HEX.test(value);
  });
}

// A colour must use channels in every theme or in none: a mixed token would get a var()
// colour whose channel-valued theme is not a valid colour.
for (const token of colorTokens) {
  const perTheme = THEMES.map((themeId) =>
    usesChannels({ name: token.name, value: valueIn(token, themeId) }),
  );
  if (perTheme.some((channels) => channels !== perTheme[0])) {
    throw new Error(
      `Parley colour ${token.name} mixes hex and non-hex values across themes`,
    );
  }
}

const colorVar = (name) => `--color-${name}`;
const shadowVar = (name) => `--${name}`;

function cssColorValue(value, channels) {
  const alias = ALIAS.exec(value);
  if (alias) return `var(${colorVar(alias[1])})`;
  return channels ? hexToChannels(value) : value;
}

/** The CSS custom properties for one theme. */
function themeVariables(themeId) {
  const vars = {};
  for (const token of colorTokens) {
    vars[colorVar(token.name)] = cssColorValue(
      valueIn(token, themeId),
      usesChannels(token),
    );
  }
  for (const token of tokens.shadow.tokens) {
    vars[shadowVar(token.name)] = valueIn(token, themeId);
  }
  return vars;
}

/** Tailwind colours for every Parley colour token, keyed by its Parley name. */
const parleyColors = Object.fromEntries(
  colorTokens.map((token) => [
    token.name,
    usesChannels(token)
      ? `rgb(var(${colorVar(token.name)}) / <alpha-value>)`
      : `var(${colorVar(token.name)})`,
  ]),
);

/**
 * Adds the Parley colours to a colour palette. Where a Parley name is already an old colour
 * scale (`brand`, `warning`), the Parley colour becomes that scale's DEFAULT, so `bg-brand` is
 * Parley and `bg-brand-600` keeps its old value.
 */
function withParleyColors(legacyColors) {
  const colors = { ...legacyColors };
  for (const [name, value] of Object.entries(parleyColors)) {
    const existing = colors[name];
    colors[name] =
      existing && typeof existing === 'object'
        ? { ...existing, DEFAULT: value }
        : value;
  }
  return colors;
}

/**
 * Shadows switch with the theme. Named `parley-*` so Tailwind's own `shadow-sm/md/lg` keep
 * their values until every component has moved to Parley.
 */
const parleyBoxShadow = Object.fromEntries(
  tokens.shadow.tokens.map((token) => [
    token.name.replace(/^shadow-/, 'parley-'),
    `var(${shadowVar(token.name)})`,
  ]),
);

/**
 * Tailwind plugin that writes the theme variables into the base layer.
 *
 * `color-scheme` (native canvas, text, scrollbars and controls) is set only with an explicit
 * `data-theme`, so a consumer that has not turned the theme on keeps the browser's light
 * defaults on a dark OS.
 */
function parleyThemePlugin({ addBase }) {
  const [light, dark] = THEMES;
  addBase({
    ':root': themeVariables(light),
    [`[data-theme="${light}"]`]: {
      ...themeVariables(light),
      'color-scheme': light,
    },
    '@media (prefers-color-scheme: dark)': {
      [`:root:not([data-theme="${light}"])`]: themeVariables(dark),
    },
    [`[data-theme="${dark}"]`]: {
      ...themeVariables(dark),
      'color-scheme': dark,
    },
  });
}

const entries = (family, rename = (name) => name) =>
  Object.fromEntries(
    family.tokens.map((token) => [rename(token.name), token.value]),
  );

/**
 * Radii. Named `parley-*` so Tailwind's own `rounded-sm/md/lg/xl/full` keep their values until
 * every component has moved to Parley.
 */
const parleyBorderRadius = entries(tokens.radius, (name) =>
  name.replace(/^radius-/, 'parley-'),
);

const BREAKPOINT = /^breakpoint-/;

/** Size tokens and layout lengths, under their Parley names (`h-control-md`, `w-sidebar-width`). */
const parleySpacing = {
  ...entries(tokens.size),
  ...entries({
    tokens: tokens.layout.tokens.filter(
      (token) => !BREAKPOINT.test(token.name),
    ),
  }),
};

/** Breakpoints as responsive variants: `medium:` and `expanded:`. */
const parleyScreens = Object.fromEntries(
  tokens.layout.tokens
    .filter((token) => BREAKPOINT.test(token.name))
    .map((token) => [token.name.replace(BREAKPOINT, ''), token.value]),
);

/** z-index layers: `z-sticky`, `z-overlay`, `z-modal`, `z-toast`. */
const parleyZIndex = entries(tokens.zIndex, (name) => name.replace(/^z-/, ''));

/** Text styles, one utility each (`text-body`): size, line height, weight, letter spacing. */
const parleyFontSize = Object.fromEntries(
  tokens.type.groups.flatMap((group) =>
    group.styles.map((style) => [
      style.name,
      [
        style.fontSize,
        {
          lineHeight: style.lineHeight,
          fontWeight: String(style.fontWeight),
          ...(style.letterSpacing && { letterSpacing: style.letterSpacing }),
        },
      ],
    ]),
  ),
);

/** Font families: `font-display`, `font-sans`, `font-mono`. */
const parleyFontFamily = { ...tokens.type.families };

module.exports = {
  tokens,
  themeVariables,
  parleyColors,
  withParleyColors,
  parleyBoxShadow,
  parleyBorderRadius,
  parleySpacing,
  parleyScreens,
  parleyZIndex,
  parleyFontSize,
  parleyFontFamily,
  parleyThemePlugin,
};
