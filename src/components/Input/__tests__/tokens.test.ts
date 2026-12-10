import { readFileSync } from 'fs';
import { join } from 'path';

/** The field sources that must style with Parley tokens only (AC-9). */
const SOURCES = [
  'fieldBox.ts',
  'Field.tsx',
  'Input.tsx',
  'TextArea.tsx',
  '../Form/FormField.tsx',
];

const FORBIDDEN: [string, RegExp][] = [
  ['a hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['an rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['an arbitrary Tailwind value', /[\w:-]-\[[^\]]+\]/],
  ['an old gray scale', /\bgray-\d{2,3}\b/],
  ['an old brand scale', /\bbrand-\d{2,3}\b/],
  ['an old error scale', /\berror-\d{2,3}\b/],
  ['an old input shadow', /\bshadow-(input|error-input)/],
];

describe.each(SOURCES)('%s', (file) => {
  const source = readFileSync(join(__dirname, '..', file), 'utf8');

  it.each(FORBIDDEN)('contains no %s', (_label, pattern) => {
    expect(source).not.toMatch(pattern);
  });
});
