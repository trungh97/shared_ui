import { readFileSync } from 'fs';
import { join } from 'path';

/** The avatar sources that must style with Parley tokens only (AC-9). */
const SOURCES = ['Avatar.tsx', 'AvatarStack.tsx', 'variants.ts', 'utils.ts'];

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['an arbitrary Tailwind value', /[\w:-]-\[[^\]]+\]/],
  ['an old gray/green scale', /\b(gray|green)-\d{2,3}\b/],
  ['an old white border', /\bborder-white\b/],
  ['an external avatar service', /ui-avatars/],
];

describe.each(SOURCES)('%s', (file) => {
  const source = readFileSync(join(__dirname, '..', file), 'utf8');

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
