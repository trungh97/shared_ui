import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import React, { createRef } from 'react';
import { Text, type TextColor, type TextVariant } from '..';
import { parleyTokens } from '@utils/parleyTokens';

const VARIANTS: [TextVariant, string[]][] = [
  ['display', ['font-display', 'text-display']],
  ['title-lg', ['font-display', 'text-title-lg']],
  ['title', ['font-display', 'text-title']],
  ['heading', ['font-sans', 'text-heading']],
  ['body', ['font-sans', 'text-body']],
  ['body-strong', ['font-sans', 'text-body-strong']],
  ['label', ['font-sans', 'text-label']],
  ['caption', ['font-sans', 'text-caption']],
  ['meta', ['font-sans', 'text-meta', 'tabular-nums']],
  ['overline', ['font-sans', 'text-overline', 'uppercase']],
];

const COLORS: TextColor[] = [
  'ink',
  'ink-muted',
  'ink-subtle',
  'brand-text',
  'danger-text',
];

const classesOf = (el: HTMLElement) => el.className.split(/\s+/);

describe('Text', () => {
  it('offers exactly the Parley type styles, in scale order', () => {
    const names = parleyTokens.type.groups.flatMap((group) =>
      group.styles.map((style) => style.name),
    );
    expect(VARIANTS.map(([variant]) => variant)).toEqual(names);
  });

  describe('variants', () => {
    it.each(VARIANTS)('%s uses its type style', (variant, classes) => {
      render(<Text variant={variant}>Hello</Text>);
      const el = screen.getByText('Hello');
      expect(el).toHaveClass(...classes);
      // The colour survives next to the font-size token.
      expect(el).toHaveClass('text-ink');
    });

    it.each(VARIANTS)('%s sets exactly one type style', (variant) => {
      render(<Text variant={variant}>Hello</Text>);
      const styles = classesOf(screen.getByText('Hello')).filter((c) =>
        VARIANTS.some(([name]) => c === `text-${name}`),
      );
      expect(styles).toEqual([`text-${variant}`]);
    });

    it('only overline is uppercase and only meta uses tabular numerals', () => {
      VARIANTS.forEach(([variant]) => {
        const { unmount } = render(<Text variant={variant}>Hello</Text>);
        const el = screen.getByText('Hello');
        expect(el.classList.contains('uppercase')).toBe(variant === 'overline');
        expect(el.classList.contains('tabular-nums')).toBe(variant === 'meta');
        unmount();
      });
    });
  });

  describe('colours', () => {
    it.each(COLORS)('%s uses its colour token', (color) => {
      render(
        <Text variant="caption" color={color}>
          Hello
        </Text>,
      );
      const el = screen.getByText('Hello');
      expect(el).toHaveClass(`text-${color}`, 'text-caption');
      const colours = classesOf(el).filter((c) =>
        COLORS.some((name) => c === `text-${name}`),
      );
      expect(colours).toEqual([`text-${color}`]);
    });
  });

  describe('defaults', () => {
    it('renders a body, ink <p> without margin', () => {
      render(<Text>Hello</Text>);
      const el = screen.getByText('Hello');
      expect(el.tagName).toBe('P');
      expect(el).toHaveClass('font-sans', 'text-body', 'text-ink', 'm-0');
    });
  });

  it('renders an empty <p> without children', () => {
    render(<Text data-testid="empty" />);
    const el = screen.getByTestId('empty');
    expect(el.tagName).toBe('P');
    expect(el).toBeEmptyDOMElement();
  });

  describe('as', () => {
    it.each(['span', 'div', 'h2', 'label', 'legend'] as const)(
      'renders a <%s> with the same classes',
      (tag) => {
        const { container } = render(
          <>
            <Text variant="heading">Default</Text>
            <Text as={tag} variant="heading">
              Custom
            </Text>
          </>,
        );
        const custom = screen.getByText('Custom');
        expect(custom.tagName).toBe(tag.toUpperCase());
        expect(custom.className).toBe(screen.getByText('Default').className);
        expect(container.querySelectorAll('p')).toHaveLength(1);
      },
    );

    it('passes element-specific props through', () => {
      render(
        <>
          <Text as="label" htmlFor="name">
            Name
          </Text>
          <input id="name" />
        </>,
      );
      expect(screen.getByLabelText('Name')).toHaveAttribute('id', 'name');
    });

    it('forwards the ref to the chosen element', () => {
      const ref = createRef<HTMLHeadingElement>();
      render(
        <Text as="h2" ref={ref}>
          Title
        </Text>,
      );
      expect(ref.current).toBeInstanceOf(HTMLHeadingElement);
      expect(ref.current).toBe(screen.getByRole('heading', { name: 'Title' }));
    });
  });

  describe('pass-through', () => {
    it('forwards the ref to the default <p>', () => {
      const ref = createRef<HTMLParagraphElement>();
      render(<Text ref={ref}>Hello</Text>);
      expect(ref.current).toBeInstanceOf(HTMLParagraphElement);
    });

    it('lets caller classes win', () => {
      render(
        <Text
          variant="body"
          color="ink"
          className="mb-2 text-meta text-danger-text"
        >
          Hello
        </Text>,
      );
      const el = screen.getByText('Hello');
      expect(el).toHaveClass('text-meta', 'text-danger-text', 'mb-2');
      expect(el).not.toHaveClass('text-body');
      expect(el).not.toHaveClass('text-ink');
    });

    it('passes style, id, data-* and aria-* through', () => {
      render(
        <Text
          id="t"
          style={{ maxWidth: 200 }}
          data-testid="text"
          aria-live="polite"
        >
          Hello
        </Text>,
      );
      const el = screen.getByTestId('text');
      expect(el).toHaveAttribute('id', 't');
      expect(el).toHaveAttribute('aria-live', 'polite');
      expect(el).toHaveStyle({ maxWidth: '200px' });
    });

    it('has a displayName', () => {
      expect(Text.displayName).toBe('Text');
    });
  });

  describe('accessibility', () => {
    it('is not interactive and takes its name from its children', () => {
      render(<Text as="h2">Chats</Text>);
      const el = screen.getByRole('heading', { name: 'Chats' });
      expect(el).not.toHaveAttribute('role');
      expect(el).not.toHaveAttribute('tabindex');
      expect(el.className).not.toMatch(/focus/);
    });
  });
});

// Type checks (tsc): element-specific props follow `as`.
// @ts-expect-error `htmlFor` is not a <p> prop.
export const typeCheckP = <Text htmlFor="x">x</Text>;
// @ts-expect-error not a Parley style.
export const typeCheckVariant = <Text variant="huge">x</Text>;
// @ts-expect-error not a Text colour.
export const typeCheckColor = <Text color="red">x</Text>;
// The ref follows `as`: a <label> ref is not a heading ref.
export const typeCheckRef = (
  <Text
    as="label"
    // @ts-expect-error HTMLHeadingElement is not an HTMLLabelElement.
    ref={createRef<HTMLHeadingElement>()}
  />
);
