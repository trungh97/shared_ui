import { readFileSync } from 'fs';
import { join } from 'path';

/** The badge and tag sources that must style with Parley tokens only (AC-6). */
const SOURCES = ['Badge.tsx', 'Tag.tsx'];

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['an arbitrary Tailwind value', /[\w:-]-\[[^\]]+\]/],
  ['an old gray/green scale', /\b(gray|green)-\d{2,3}\b/],
  ['an old brand step', /\bbrand-\d{2,3}\b/],
  ['an old error scale', /\berror-\d{2,3}\b/],
  ['an old warning step', /\bwarning-\d{2,3}\b/],
  ['an old white background', /\bbg-white\b/],
  ['the old pill radius', /\brounded-2xl\b/],
];

describe.each(SOURCES)('%s', (file) => {
  const source = readFileSync(join(__dirname, '..', file), 'utf8');

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
