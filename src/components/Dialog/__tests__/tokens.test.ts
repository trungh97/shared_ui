import { readFileSync } from 'fs';
import { join } from 'path';

/** The Dialog sources that must style with Parley tokens only (AC-11). */
const SOURCES = ['Dialog.tsx', 'variants.ts'];

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['an arbitrary Tailwind value', /[\w:-]-\[[^\]]+\]/],
  ['an old purple/gray scale', /\b(purple|gray)-\d{2,3}\b/],
  ['an old brand scale', /\bbrand-\d{2,3}\b/],
  ['a non-Parley shadow', /\bshadow-(?!parley-)/],
  // Corner variants (`rounded-t-parley-xl`) and the named `grip` radius are allowed.
  ['a non-Parley radius', /\brounded-(?!(?:[trblse]{1,2}-)?parley-|grip\b)/],
  ['a bare rounded corner', /\brounded(?=["'\s])/],
  ['the old white', /\bwhite\b/],
  ['the old popover shadow', /\bshadow-popover\b/],
  ['an old z-index', /\bz-(?:10|20|30|40|50)\b/],
  ['an arbitrary property', /\[[\w-]+:[^\]]+\]/],
  ['an arbitrary variant', /\[&/],
];

describe('the radius rule', () => {
  const radius = FORBIDDEN.find(
    ([label]) => label === 'a non-Parley radius',
  )![1];

  it.each(['rounded-parley-xl', 'rounded-t-parley-xl', 'rounded-grip'])(
    'allows %s',
    (name) => {
      expect(name).not.toMatch(radius);
    },
  );

  it.each(['rounded-lg', 'rounded-t-lg', 'rounded-sm'])(
    'forbids %s',
    (name) => {
      expect(name).toMatch(radius);
    },
  );
});

describe.each(SOURCES)('%s', (file) => {
  const source = readFileSync(join(__dirname, '..', file), 'utf8');

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
