import { readFileSync } from 'fs';
import { join } from 'path';

/** The Menu sources that must style with Parley tokens only (AC-11). */
const SOURCES = [
  'Menu.tsx',
  'MenuItem.tsx',
  'MenuSeparator.tsx',
  'MenuHeader.tsx',
  'variants.ts',
];

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['an arbitrary Tailwind value', /[\w:-]-\[[^\]]+\]/],
  ['an old purple/gray scale', /\b(purple|gray)-\d{2,3}\b/],
  ['an old brand scale', /\bbrand-\d{2,3}\b/],
  ['a non-Parley shadow', /\bshadow-(?!parley-)/],
  ['a non-Parley radius', /\brounded-(?!parley-)/],
  ['the old white', /\bwhite\b/],
  ['an arbitrary property', /\[[\w-]+:[^\]]+\]/],
  ['an arbitrary variant', /\[&/],
];

describe.each(SOURCES)('%s', (file) => {
  const source = readFileSync(join(__dirname, '..', file), 'utf8');

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
