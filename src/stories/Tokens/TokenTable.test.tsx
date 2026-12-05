import React from 'react';
import { render } from '@testing-library/react';
import { parleyTokens } from '@utils/parleyTokens';
import {
  cssColor,
  TokenTable,
  VIETNAMESE_SAMPLE,
  VIETNAMESE_SENTENCE,
  type TokenFamily,
} from './TokenTable';

const rowNames = (family: TokenFamily) => {
  const { container } = render(<TokenTable family={family} />);
  return Array.from(container.querySelectorAll('tr[data-token]')).map((row) =>
    row.getAttribute('data-token'),
  );
};

describe('TokenTable', () => {
  it.each([
    'color',
    'shadow',
    'radius',
    'spacing',
    'size',
    'layout',
    'zIndex',
  ] as const)('lists every %s token', (family) => {
    expect(rowNames(family)).toEqual(
      parleyTokens[family].tokens.map((token) => token.name),
    );
  });

  it('lists every text style', () => {
    expect(rowNames('type')).toEqual(
      parleyTokens.type.groups.flatMap((group) =>
        group.styles.map((style) => style.name),
      ),
    );
  });

  it('lists every font family with the Vietnamese sample', () => {
    const { container, getAllByText } = render(<TokenTable family="fonts" />);
    expect(
      Array.from(container.querySelectorAll('tr[data-token]')).map((row) =>
        row.getAttribute('data-token'),
      ),
    ).toEqual(['display', 'sans', 'mono']);
    expect(getAllByText(VIETNAMESE_SAMPLE)).toHaveLength(3);
    expect(getAllByText(VIETNAMESE_SENTENCE)).toHaveLength(3);
  });

  it('shows each colour in both themes, with its value per theme', () => {
    const { container } = render(<TokenTable family="color" />);
    const row = container.querySelector('tr[data-token="brand"]');
    expect(row?.textContent).toContain('#0F766E');
    expect(row?.textContent).toContain('#3CC2B5');
    expect(
      Array.from(row?.querySelectorAll('[data-theme]') ?? []).map((el) =>
        el.getAttribute('data-theme'),
      ),
    ).toEqual(['light', 'dark']);
  });

  it('reads each swatch from its theme variable and shows the usage note', () => {
    // jsdom drops var() from inline styles, so check the swatch colour directly.
    const token = (name: string) => {
      const found = parleyTokens.color.tokens.find((t) => t.name === name);
      if (!found) throw new Error(`missing token ${name}`);
      return found;
    };
    expect(cssColor(token('brand'))).toBe('rgb(var(--color-brand))');
    expect(cssColor(token('bubble-in'))).toBe('rgb(var(--color-bubble-in))');
    expect(cssColor(token('scrim'))).toBe('var(--color-scrim)');
    const { container } = render(<TokenTable family="color" />);
    const brand = token('brand');
    expect(
      container.querySelector('tr[data-token="brand"]')?.textContent,
    ).toContain(brand?.usage);
  });

  it('follows an alias to its value in each theme', () => {
    const { container } = render(<TokenTable family="color" />);
    const text = container.querySelector(
      'tr[data-token="bubble-in"]',
    )?.textContent;
    expect(text).toContain('{fill} → #EEF2F0');
    expect(text).toContain('{fill} → #1E2B28');
  });
});
