/**
 * The Parley design tokens (tokens/parley.json, copied from the design system), typed.
 *
 * Loaded with require so the JSON stays outside the TypeScript program: importing it would
 * move the compiler's root directory and change the dist layout.
 */
export type ParleyThemedValue = string | Record<string, string>;

export interface ParleyToken {
  name: string;
  value: ParleyThemedValue;
  usage: string;
}

export interface ParleyTextStyle {
  name: string;
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
  letterSpacing?: string;
  sample: string;
  usage: string;
}

export interface ParleyTokens {
  name: string;
  version: number;
  color: { themes: { id: string; name: string }[]; tokens: ParleyToken[] };
  type: {
    families: Record<string, string>;
    groups: { name: string; family: string; styles: ParleyTextStyle[] }[];
  };
  spacing: { tokens: ParleyToken[] };
  radius: { tokens: ParleyToken[] };
  shadow: { tokens: ParleyToken[] };
  size: { tokens: ParleyToken[] };
  layout: { tokens: ParleyToken[] };
  zIndex: { tokens: ParleyToken[] };
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
export const parleyTokens = require('../../tokens/parley.json') as ParleyTokens;
