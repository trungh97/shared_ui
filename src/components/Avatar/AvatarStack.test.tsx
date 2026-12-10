import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import * as components from '@components/index';
import { AvatarStack, AvatarStackPerson } from './AvatarStack';

const PEOPLE: AvatarStackPerson[] = [
  { name: 'Minh Hoang', tintKey: 'u1' },
  { name: 'Lan Anh', tintKey: 'u2', src: 'https://example.com/lan.png' },
  { name: 'Quang Vu', tintKey: 'u3' },
  { name: 'Thu Ha', tintKey: 'u4' },
  { name: 'Bao Tran', tintKey: 'u5' },
];

const stack = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement;
const items = (container: HTMLElement) =>
  Array.from(stack(container).children) as HTMLElement[];
const more = (container: HTMLElement) =>
  container.querySelector('[data-avatar-more]');

describe('AvatarStack (AC-8)', () => {
  it.each([1, 2, 3])('shows all %i people with no +N', (count) => {
    const { container } = render(
      <AvatarStack people={PEOPLE.slice(0, count)} />,
    );
    expect(items(container)).toHaveLength(count);
    expect(more(container)).not.toBeInTheDocument();
  });

  it('shows the first two and +N for more than three people', () => {
    const { container } = render(<AvatarStack people={PEOPLE.slice(0, 4)} />);
    expect(items(container)).toHaveLength(3);
    expect(screen.getByText('MH')).toBeInTheDocument();
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://example.com/lan.png',
    );
    expect(screen.queryByText('QV')).not.toBeInTheDocument();
    expect(more(container)).toHaveTextContent('+2');
  });

  it('counts everyone not shown in +N', () => {
    const { container } = render(<AvatarStack people={PEOPLE} />);
    expect(more(container)).toHaveTextContent('+3');
  });

  it('uses xs avatars with a surface ring, overlapping after the first', () => {
    const { container } = render(<AvatarStack people={PEOPLE} />);
    const [first, second, plus] = items(container);
    for (const item of [first, second, plus]) {
      expect(item).toHaveClass('size-avatar-xs', 'ring-2', 'ring-surface');
    }
    expect(first).not.toHaveClass('-ml-1.5');
    expect(second).toHaveClass('-ml-1.5');
    expect(plus).toHaveClass('-ml-1.5');
  });

  it('draws +N as a person avatar on the default tint', () => {
    const { container } = render(<AvatarStack people={PEOPLE} />);
    expect(more(container)).toHaveClass(
      'rounded-parley-full',
      'bg-brand-soft',
      'text-brand-text',
    );
  });

  it('is one image named with the names it shows and "N more"', () => {
    render(<AvatarStack people={PEOPLE} />);
    expect(
      screen.getByRole('img', { name: 'Minh Hoang, Lan Anh, 3 more' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('names a short stack with every name', () => {
    render(<AvatarStack people={PEOPLE.slice(0, 3)} />);
    expect(
      screen.getByRole('img', { name: 'Minh Hoang, Lan Anh, Quang Vu' }),
    ).toBeInTheDocument();
  });

  it('takes a translated "N more" and a full label', () => {
    const { rerender } = render(
      <AvatarStack people={PEOPLE} moreLabel={(n) => `${n} người khác`} />,
    );
    expect(
      screen.getByRole('img', { name: 'Minh Hoang, Lan Anh, 3 người khác' }),
    ).toBeInTheDocument();

    rerender(<AvatarStack people={PEOPLE} label="Seen by 5 people" />);
    expect(
      screen.getByRole('img', { name: 'Seen by 5 people' }),
    ).toBeInTheDocument();
  });

  it('hides the avatars inside from assistive tech', () => {
    const { container } = render(<AvatarStack people={PEOPLE} />);
    for (const item of items(container)) {
      expect(item).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('trims names and skips blank ones in the accessible name', () => {
    render(<AvatarStack people={[{ name: '  ' }, { name: ' Ann Lee ' }]} />);
    expect(screen.getByRole('img', { name: 'Ann Lee' })).toBeInTheDocument();
  });

  it('is decorative when there is no name to announce', () => {
    const { container, rerender } = render(
      <AvatarStack people={[{ name: '' }]} />,
    );
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(stack(container)).toHaveAttribute('aria-hidden', 'true');

    rerender(<AvatarStack people={PEOPLE} label="" />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders nothing for an empty list', () => {
    const { container } = render(<AvatarStack people={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('forwards the ref, merges className and passes props through', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <AvatarStack
        ref={ref}
        people={PEOPLE.slice(0, 2)}
        className="mt-2"
        data-testid="seen-by"
      />,
    );
    expect(ref.current).toBe(stack(container));
    expect(stack(container)).toHaveClass('inline-flex', 'mt-2');
    expect(screen.getByTestId('seen-by')).toBe(stack(container));
  });

  it('is exported from the components barrel', () => {
    expect(components.AvatarStack).toBe(AvatarStack);
  });
});
