import { readFileSync } from 'fs';
import { join } from 'path';

/** `Text` must style with Parley tokens only (AC-5). */
const source = readFileSync(join(__dirname, '..', 'Text.tsx'), 'utf8');

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['an arbitrary Tailwind value', /[\w:-]-\[[^\]]+\]/],
  ['an arbitrary Tailwind property', /(^|[\s'"`])\[[\w-]+:/m],
  ['an old purple/gray/brand scale', /\b(purple|gray|brand)-\d{2,3}\b/],
  ['a Tailwind default font size', /\btext-(xs|sm|base|lg|xl|[2-9]xl)\b/],
];

describe('Text.tsx', () => {
  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
