import { readFileSync } from 'fs';
import { join } from 'path';

/** The message sources that must style with Parley tokens only (AC-10). */
const SOURCES = [
  'ChatMessage.tsx',
  'variants.ts',
  'DaySeparator.tsx',
  'UnreadSeparator.tsx',
  'TypingIndicator.tsx',
];

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['an arbitrary Tailwind value', /[\w:-]-\[[^\]]+\]/],
  [
    'an old colour scale',
    /\b(gray|green|brand|error|purple|warning)-\d{2,3}\b/,
  ],
  ['plain white text or background', /\b(text|bg)-white\b/],
  [
    'a Tailwind default radius',
    /\brounded(-[trbl]{1,2})?-(sm|md|lg|xl|2xl|3xl|full)\b/,
  ],
];

describe.each(SOURCES)('%s', (file) => {
  const source = readFileSync(join(__dirname, '..', file), 'utf8');

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
