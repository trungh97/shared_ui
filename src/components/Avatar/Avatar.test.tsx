import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import * as components from '@components/index';
import { Avatar } from './Avatar';
import { AvatarSize } from './types';

const IMAGE = 'https://example.com/ann.png';

const box = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement;
const dot = (container: HTMLElement) =>
  container.querySelector('[data-presence]') as HTMLElement | null;

describe('Avatar', () => {
  describe('shape (AC-1)', () => {
    it('is a circle for a person', () => {
      const { container } = render(<Avatar name="Ann Lee" />);
      expect(box(container)).toHaveClass('rounded-parley-full');
    });

    it('is a rounded square for a group', () => {
      const { container } = render(<Avatar group name="Design" />);
      expect(box(container)).toHaveClass('rounded-parley-md');
      expect(box(container)).not.toHaveClass('rounded-parley-full');
    });

    it('uses radius-xl for a group at xl', () => {
      const { container } = render(<Avatar group size="xl" name="Design" />);
      expect(box(container)).toHaveClass('rounded-parley-xl');
      expect(box(container)).not.toHaveClass('rounded-parley-md');
    });

    it('crops the image to the same shape', () => {
      const { container, rerender } = render(<Avatar src={IMAGE} name="Ann" />);
      expect(container.querySelector('img')).toHaveClass(
        'rounded-parley-full',
        'object-cover',
        'size-full',
      );
      rerender(<Avatar group size="xl" src={IMAGE} name="Design" />);
      expect(container.querySelector('img')).toHaveClass('rounded-parley-xl');
    });
  });

  describe('size (AC-2)', () => {
    it.each<[AvatarSize, string[]]>([
      ['xs', ['size-avatar-xs', 'text-avatar-xs']],
      ['sm', ['size-avatar-sm', 'text-xs']],
      ['md', ['size-avatar-md', 'text-sm']],
      ['lg', ['size-avatar-lg', 'text-lg']],
      [
        'xl',
        [
          'size-avatar-xl',
          'text-display',
          'font-display',
          'font-bold',
          'tracking-normal',
        ],
      ],
    ])('%s uses its token and initials size', (size, classes) => {
      const { container } = render(<Avatar size={size} name="Ann Lee" />);
      expect(box(container)).toHaveClass(...classes, 'leading-none');
    });

    it('defaults to md, semibold sans', () => {
      const { container } = render(<Avatar name="Ann Lee" />);
      expect(box(container)).toHaveClass(
        'size-avatar-md',
        'font-sans',
        'font-semibold',
      );
    });
  });

  describe('image and fallback (AC-3, AC-4)', () => {
    it('shows the image when src is set', () => {
      const { container } = render(<Avatar src={IMAGE} name="Ann Lee" />);
      const img = container.querySelector('img');
      expect(img).toHaveAttribute('src', IMAGE);
      expect(img).toHaveAttribute('alt', '');
      expect(screen.queryByText('AL')).not.toBeInTheDocument();
    });

    it.each([null, undefined, '', '   '])(
      'shows initials when src is %p',
      (src) => {
        const { container } = render(<Avatar src={src} name="Ann Lee" />);
        expect(container.querySelector('img')).not.toBeInTheDocument();
        expect(screen.getByText('AL')).toBeInTheDocument();
      },
    );

    it('falls back to initials when the image fails, and retries a new src', () => {
      const { container, rerender } = render(
        <Avatar src={IMAGE} name="Ann Lee" />,
      );
      fireEvent.error(container.querySelector('img') as HTMLImageElement);
      expect(container.querySelector('img')).not.toBeInTheDocument();
      expect(screen.getByText('AL')).toBeInTheDocument();

      rerender(<Avatar src="https://example.com/new.png" name="Ann Lee" />);
      expect(container.querySelector('img')).toHaveAttribute(
        'src',
        'https://example.com/new.png',
      );
    });

    it('never builds a ui-avatars URL', () => {
      const { container } = render(<Avatar name="Ann Lee" />);
      expect(container.innerHTML).not.toMatch(/ui-avatars/);
    });

    it('renders Vietnamese initials with their marks', () => {
      render(<Avatar name="Đặng Thu Hà" />);
      expect(screen.getByText('ĐH')).toBeInTheDocument();
    });

    it('renders one letter for a one-word name', () => {
      render(<Avatar name="madonna" />);
      expect(screen.getByText('M')).toBeInTheDocument();
    });

    it('shows a person icon with no name, and a people icon for a group', () => {
      const { container, rerender } = render(<Avatar />);
      const personIcon = container.querySelector('svg');
      expect(personIcon).toHaveAttribute('aria-hidden', 'true');
      expect(box(container)).toHaveClass('bg-brand-soft');

      rerender(<Avatar group />);
      const groupIcon = container.querySelector('svg');
      expect(groupIcon).toBeInTheDocument();
      expect(groupIcon?.innerHTML).not.toEqual(personIcon?.innerHTML);
    });
  });

  describe('tint (AC-5)', () => {
    it.each([
      ['user-2', ['bg-brand-soft', 'text-brand-text']],
      ['user-1', ['bg-warning-soft', 'text-warning-text']],
      ['user-4', ['bg-success-soft', 'text-success-text']],
      ['user-3', ['bg-danger-soft', 'text-danger-text']],
    ])('%s gets its tint classes', (tintKey, classes) => {
      const { container } = render(<Avatar tintKey={tintKey} name="Ann Lee" />);
      expect(box(container)).toHaveClass(...classes);
    });

    it('gets the same tint for the same key', () => {
      const first = render(<Avatar tintKey="user-42" name="Ann" />);
      const second = render(<Avatar tintKey="user-42" name="Bob" />);
      const tintOf = (el: HTMLElement) =>
        Array.from(el.classList).find((c) => c.startsWith('bg-'));
      expect(tintOf(box(first.container))).toBe(tintOf(box(second.container)));
    });

    it('uses the name as the key when there is no tintKey', () => {
      const a = render(<Avatar name="Ann Lee" />);
      const b = render(<Avatar tintKey="Ann Lee" name="Someone" />);
      expect(box(a.container).className).toBe(box(b.container).className);
    });
  });

  describe('no-name icon tint (AC-4)', () => {
    it.each([
      ['a person with a tintKey', <Avatar key="p" tintKey="user-1" />],
      ['a group with a tintKey', <Avatar key="g" group tintKey="user-3" />],
      ['a whitespace name', <Avatar key="w" name="   " tintKey="user-4" />],
    ])('keeps the default tint for %s', (_label, element) => {
      const { container } = render(element);
      expect(container.querySelector('svg')).toBeInTheDocument();
      expect(box(container)).toHaveClass('bg-brand-soft', 'text-brand-text');
    });
  });

  describe('presence (AC-6)', () => {
    it('shows no dot without presence', () => {
      const { container } = render(<Avatar name="Ann" />);
      expect(dot(container)).not.toBeInTheDocument();
    });

    it.each([
      ['online', ['bg-success']],
      ['away', ['bg-warning']],
      ['offline', ['bg-surface', 'ring-2', 'ring-inset', 'ring-ink-subtle']],
    ] as const)('%s', (presence, classes) => {
      const { container } = render(<Avatar name="Ann" presence={presence} />);
      expect(dot(container)).toHaveClass(
        ...classes,
        'size-3',
        'border-2',
        'border-surface',
        'rounded-parley-full',
        '-bottom-px',
        '-right-px',
      );
      expect(dot(container)).toHaveAttribute('aria-hidden', 'true');
    });

    it('uses the larger dot at xl', () => {
      const { container } = render(
        <Avatar size="xl" name="Ann" presence="online" />,
      );
      expect(dot(container)).toHaveClass(
        'size-4.5',
        'border-3',
        'bottom-1',
        'right-1',
      );
      expect(dot(container)).not.toHaveClass('size-3');
    });

    it('never shows presence on a group', () => {
      const { container } = render(
        // @ts-expect-error presence is not allowed on a group avatar
        <Avatar group name="Design" presence="online" />,
      );
      expect(dot(container)).not.toBeInTheDocument();
      expect(screen.getByRole('img', { name: 'Design' })).toBeInTheDocument();
    });
  });

  describe('accessibility (AC-7)', () => {
    it('is an image named after the person', () => {
      render(<Avatar src={IMAGE} name="Trung Hoang" />);
      expect(
        screen.getByRole('img', { name: 'Trung Hoang' }),
      ).toBeInTheDocument();
    });

    it('adds the presence word', () => {
      render(<Avatar name="Trung Hoang" presence="away" />);
      expect(
        screen.getByRole('img', { name: 'Trung Hoang, Away' }),
      ).toBeInTheDocument();
    });

    it('takes translated presence words', () => {
      render(
        <Avatar
          name="Trung Hoang"
          presence="online"
          presenceLabels={{ online: 'Trực tuyến' }}
        />,
      );
      expect(
        screen.getByRole('img', { name: 'Trung Hoang, Trực tuyến' }),
      ).toBeInTheDocument();
    });

    it('lets alt replace the name', () => {
      render(<Avatar name="Trung Hoang" alt="You" presence="offline" />);
      expect(
        screen.getByRole('img', { name: 'You, Offline' }),
      ).toBeInTheDocument();
    });

    it('is hidden from assistive tech with alt=""', () => {
      const { container } = render(
        <Avatar name="Trung Hoang" alt="" presence="online" />,
      );
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(box(container)).toHaveAttribute('aria-hidden', 'true');
    });

    it('treats a blank alt as decorative', () => {
      const { container } = render(<Avatar name="Trung Hoang" alt="  " />);
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(box(container)).toHaveAttribute('aria-hidden', 'true');
    });

    it('is decorative with no name and no presence, and named by presence alone', () => {
      const { container, rerender } = render(<Avatar />);
      expect(box(container)).toHaveAttribute('aria-hidden', 'true');
      rerender(<Avatar presence="online" />);
      expect(screen.getByRole('img', { name: 'Online' })).toBeInTheDocument();
    });

    it('hides the initials text and takes no tab stop', () => {
      const { container } = render(<Avatar name="Ann Lee" />);
      expect(screen.getByText('AL')).toHaveAttribute('aria-hidden', 'true');
      expect(box(container)).not.toHaveAttribute('tabindex');
    });
  });

  describe('conventions (AC-13)', () => {
    it('forwards the ref to the root span', () => {
      const ref = createRef<HTMLSpanElement>();
      render(<Avatar ref={ref} name="Ann" />);
      expect(ref.current?.tagName).toBe('SPAN');
      expect(ref.current).toHaveAttribute('role', 'img');
    });

    it("lets the caller's className win and passes other props through", () => {
      const { container } = render(
        <Avatar
          name="Ann"
          className="mx-2 size-avatar-lg"
          data-testid="avatar"
          id="me"
        />,
      );
      expect(box(container)).toHaveClass('size-avatar-lg', 'mx-2');
      expect(box(container)).not.toHaveClass('size-avatar-md');
      expect(box(container)).toHaveAttribute('id', 'me');
      expect(screen.getByTestId('avatar')).toBe(box(container));
    });

    it('is exported from the barrel without NameAvatar', () => {
      expect(components.Avatar).toBe(Avatar);
      expect('NameAvatar' in components).toBe(false);
    });
  });
});
