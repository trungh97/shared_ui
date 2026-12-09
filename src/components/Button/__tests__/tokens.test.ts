import { readFileSync } from 'fs';
import { join } from 'path';

/** The button sources that must style with Parley tokens only (AC-3). */
const SOURCES = [
  'Button.tsx',
  'Spinner.tsx',
  'SocialButton/SocialSignInButton.tsx',
  'SocialButton/GoogleSignInButton.tsx',
  'SocialButton/FacebookSignInButton.tsx',
];

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['an arbitrary Tailwind value', /[\w:-]-\[[^\]]+\]/],
  ['an old purple/gray scale', /\b(purple|gray)-\d{2,3}\b/],
  ['an old brand scale', /\bbrand-\d{2,3}\b/],
  ['an old shadow', /\bshadow-(button|social)-/],
  ['an old social colour', /\b(bg|text|border)-social-/],
];

describe.each(SOURCES)('%s', (file) => {
  const source = readFileSync(join(__dirname, '..', file), 'utf8');

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
