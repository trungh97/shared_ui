import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { parleyTokens } from './parleyTokens';

const isBreakpoint = (name: string) => name.startsWith('breakpoint-');

const textStyles = parleyTokens.type.groups.flatMap((group) =>
  group.styles.map((style) => style.name),
);
const radii = parleyTokens.radius.tokens.map((token) =>
  token.name.replace(/^radius-/, 'parley-'),
);
const shadows = parleyTokens.shadow.tokens.map((token) =>
  token.name.replace(/^shadow-/, 'parley-'),
);
const lengths = [
  ...parleyTokens.size.tokens.map((token) => token.name),
  ...parleyTokens.layout.tokens
    .map((token) => token.name)
    .filter((name) => !isBreakpoint(name)),
];
const zLayers = parleyTokens.zIndex.tokens.map((token) =>
  token.name.replace(/^z-/, ''),
);

/**
 * tailwind-merge that knows the Parley utilities. Plain `twMerge('text-body text-ink')` reads
 * `text-body` as a colour and drops it; this keeps both and merges `text-body text-meta` to
 * `text-meta`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: { spacing: lengths, borderRadius: [...radii, 'grip'] },
    classGroups: {
      'font-size': [{ text: [...textStyles, 'avatar-xs', 'badge'] }],
      shadow: [{ shadow: shadows }],
      z: [{ z: zLayers }],
      'max-w': [
        {
          'max-w': [
            'bubble',
            'empty-state',
            'popover',
            'dialog',
            'dialog-wide',
          ],
        },
      ],
      'max-h': [{ 'max-h': ['popover'] }],
      'min-w': [{ 'min-w': ['menu'] }],
      animate: [{ animate: ['floating-in'] }],
    },
  },
});

/** Joins class names (clsx) and resolves Tailwind conflicts, Parley utilities included. */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
