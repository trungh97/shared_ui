import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const ICONS_DIR = join(__dirname, '..');

/** The Parley outline icon sources (the social brand icons live in SocialMedia/). */
const SOURCES = readdirSync(ICONS_DIR).filter((file) =>
  /^[A-Z]\w*Icon\.tsx$/.test(file),
);

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['a fill', /\bfill=/],
  ['a stroke of its own', /\bstroke(Width)?=/],
  ['an id', /\bid=/],
  ['a clipPath', /clipPath/],
];

it('finds the icon sources', () => {
  expect(SOURCES.length).toBeGreaterThan(0);
});

describe.each(SOURCES)('%s', (file) => {
  const source = readFileSync(join(ICONS_DIR, file), 'utf8');

  it('is built on createIcon', () => {
    expect(source).toMatch(/createIcon\(/);
  });

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
