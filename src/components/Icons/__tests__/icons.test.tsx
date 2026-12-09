import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import React, { ComponentType, RefAttributes, createRef } from 'react';
import * as Components from '../..';
import * as Icons from '..';
import * as SocialIcons from '../SocialMedia';
import { IconProps } from '../createIcon';

type Icon = ComponentType<IconProps & RefAttributes<SVGSVGElement>>;

/** Every Parley outline icon: the barrel minus the social brand icons. */
const OUTLINE_ICONS = Object.entries(Icons as unknown as Record<string, Icon>)
  .filter(([name]) => !(name in SocialIcons))
  .sort(([a], [b]) => a.localeCompare(b));

/** The 13 redrawn icons, then the 21 added for Parley. */
const EXPECTED_NAMES = [
  'AddIcon',
  'BookIcon',
  'ErrorCircleIcon',
  'FilterIcon',
  'MailIcon',
  'MessageIcon',
  'MoreIcon',
  'SampleIcon',
  'SearchIcon',
  'SendIcon',
  'StarIcon',
  'UserIcon',
  'VectorIcon',
  'AlertIcon',
  'AttachIcon',
  'BackIcon',
  'BellIcon',
  'CalendarIcon',
  'ChatsIcon',
  'CheckIcon',
  'ChevronRightIcon',
  'ClockIcon',
  'CloseIcon',
  'EmojiIcon',
  'EyeIcon',
  'EyeOffIcon',
  'GlobeIcon',
  'ImageIcon',
  'LockIcon',
  'LogOutIcon',
  'MoonIcon',
  'PeopleIcon',
  'SettingsIcon',
  'SunIcon',
];

const svgOf = (container: HTMLElement) =>
  container.querySelector('svg') as SVGSVGElement;

describe('icon exports', () => {
  it('exports exactly the expected outline icons', () => {
    expect(OUTLINE_ICONS.map(([name]) => name)).toEqual(
      [...EXPECTED_NAMES].sort((a, b) => a.localeCompare(b)),
    );
  });

  it.each(EXPECTED_NAMES)('exports %s from the public barrel', (name) => {
    expect(Components).toHaveProperty(name);
  });
});

describe.each(OUTLINE_ICONS)('%s', (name, Icon) => {
  it('is an outline drawing on the 24px grid', () => {
    const { container } = render(<Icon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    expect(svg).toHaveAttribute('fill', 'none');
    expect(svg).toHaveAttribute('stroke', 'currentColor');
    expect(svg).toHaveAttribute('stroke-width', '1.75');
    expect(svg).toHaveAttribute('stroke-linecap', 'round');
    expect(svg).toHaveAttribute('stroke-linejoin', 'round');
    expect(svg.querySelectorAll('path, circle, rect').length).toBeGreaterThan(
      0,
    );
  });

  it('has no fill, colour or id of its own', () => {
    const { container } = render(<Icon />);
    const svg = svgOf(container);
    svg.querySelectorAll('*').forEach((el) => {
      expect(el).not.toHaveAttribute('fill');
      expect(el).not.toHaveAttribute('stroke');
      expect(el).not.toHaveAttribute('id');
    });
    expect(svg.querySelector('clipPath, defs')).toBeNull();
  });

  it('is 24px by default and takes size', () => {
    const { container, rerender } = render(<Icon />);
    expect(svgOf(container)).toHaveAttribute('width', '24');
    expect(svgOf(container)).toHaveAttribute('height', '24');
    rerender(<Icon size={20} />);
    expect(svgOf(container)).toHaveAttribute('width', '20');
    expect(svgOf(container)).toHaveAttribute('height', '20');
  });

  it('lets an explicit width and height win over size', () => {
    const { container } = render(<Icon size={20} width={12} height={14} />);
    expect(svgOf(container)).toHaveAttribute('width', '12');
    expect(svgOf(container)).toHaveAttribute('height', '14');
  });

  it('is hidden from assistive tech without a title', () => {
    const { container } = render(<Icon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(svg).not.toHaveAttribute('role');
    expect(svg.querySelector('title')).toBeNull();
  });

  it('is a named image with a title', () => {
    render(<Icon title="Label" />);
    const img = screen.getByRole('img', { name: 'Label' });
    expect(img).not.toHaveAttribute('aria-hidden');
    expect(img).not.toHaveAttribute('focusable');
  });

  it('gives two titled copies different title ids', () => {
    const { container } = render(
      <>
        <Icon title="One" />
        <Icon title="Two" />
      </>,
    );
    const ids = Array.from(container.querySelectorAll('title')).map(
      (t) => t.id,
    );
    expect(ids[0]).toBeTruthy();
    expect(ids[0]).not.toEqual(ids[1]);
    expect(screen.getByRole('img', { name: 'One' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Two' })).toBeInTheDocument();
  });

  it('passes className, style and other props through', () => {
    const { container } = render(
      <Icon
        className="text-brand-text"
        style={{ opacity: 0.5 }}
        data-testid="icon"
        color="red"
      />,
    );
    const svg = svgOf(container);
    expect(svg).toHaveClass('text-brand-text');
    expect(svg).toHaveStyle({ opacity: '0.5' });
    expect(svg).toHaveAttribute('data-testid', 'icon');
    expect(svg).toHaveAttribute('color', 'red');
  });

  it('forwards its ref to the svg', () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(<Icon ref={ref} />);
    expect(ref.current).toBe(svgOf(container));
  });

  it('has a display name', () => {
    expect((Icon as { displayName?: string }).displayName).toBe(name);
  });
});
