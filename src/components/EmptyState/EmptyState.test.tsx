import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import * as components from '@components/index';
import { Button } from '@components/Button';
import { AddIcon } from '@components/Icons';
import { EmptyState } from './EmptyState';

const root = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement;

const art = (container: HTMLElement) => container.querySelector('svg');

describe('EmptyState', () => {
  describe('parts (AC-1)', () => {
    it('renders the art, title, description and action in order', () => {
      const { container } = render(
        <EmptyState
          title="No chats yet"
          description="Find someone you know and send the first message."
          action={<Button label="New message" />}
        />,
      );
      const children = Array.from(root(container).children);
      expect(children.map((el) => el.tagName.toLowerCase())).toEqual([
        'svg',
        'h3',
        'p',
        'button',
      ]);
      expect(
        screen.getByRole('heading', { level: 3, name: 'No chats yet' }),
      ).toBeInTheDocument();
      expect(
        screen.getByText('Find someone you know and send the first message.'),
      ).toBeInTheDocument();
    });

    it('renders only the art and title when nothing else is given', () => {
      const { container } = render(<EmptyState title="Say hi to Thảo" />);
      const children = Array.from(root(container).children);
      expect(children.map((el) => el.tagName.toLowerCase())).toEqual([
        'svg',
        'h3',
      ]);
      expect(container.querySelector('p')).toBeNull();
      expect(screen.queryByRole('button')).toBeNull();
    });

    it.each([null, undefined, false, ''])(
      'renders no paragraph for a %s description',
      (description) => {
        const { container } = render(
          <EmptyState title="Empty" description={description} />,
        );
        expect(container.querySelector('p')).toBeNull();
      },
    );

    it.each(['h2', 'h4'] as const)('renders the title as %s', (tag) => {
      render(<EmptyState title="Pick a conversation" titleAs={tag} />);
      expect(
        screen.getByRole('heading', {
          level: Number(tag[1]),
          name: 'Pick a conversation',
        }),
      ).toBeInTheDocument();
    });
  });

  describe('illustration (AC-2, AC-4)', () => {
    it('is decorative and not focusable', () => {
      const { container } = render(<EmptyState title="Empty" />);
      const svg = art(container);
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveAttribute('focusable', 'false');
      expect(svg).toHaveAttribute('viewBox', '0 0 96 72');
      expect(screen.queryByRole('img')).toBeNull();
    });

    it('fills the bubbles with fill-hover and brand-soft and the dots with accent', () => {
      const { container } = render(<EmptyState title="Empty" />);
      const svg = art(container) as SVGSVGElement;
      const paths = svg.querySelectorAll('path');
      expect(paths).toHaveLength(2);
      expect(paths[0]).toHaveClass('fill-fill-hover');
      expect(paths[1]).toHaveClass('fill-brand-soft');
      const dots = svg.querySelectorAll('circle');
      expect(dots).toHaveLength(3);
      dots.forEach((dot) => expect(dot).toHaveClass('fill-accent'));
    });

    it('is 96px wide with an 8px margin below', () => {
      const { container } = render(<EmptyState title="Empty" />);
      expect(art(container)).toHaveClass('w-24', 'h-auto', 'mb-2', 'flex-none');
    });

    it('is hidden with illustration={false}', () => {
      const { container } = render(
        <EmptyState title="Empty" illustration={false} />,
      );
      expect(art(container)).toBeNull();
      expect(root(container).firstElementChild?.tagName).toBe('H3');
    });
  });

  describe('layout (AC-3)', () => {
    it('is a centred column capped at 340px', () => {
      const { container } = render(<EmptyState title="Empty" />);
      expect(root(container)).toHaveClass(
        'mx-auto',
        'flex',
        'w-full',
        'max-w-empty-state',
        'flex-col',
        'items-center',
        'gap-2',
        'px-4',
        'py-10',
        'text-center',
      );
    });

    it('styles the title and the description with Parley type tokens', () => {
      render(<EmptyState title="Title" description="Text" />);
      expect(screen.getByRole('heading')).toHaveClass(
        'm-0',
        'font-display',
        'text-title',
        'text-ink',
        'text-balance',
      );
      expect(screen.getByText('Text')).toHaveClass(
        'm-0',
        'mb-2',
        'text-label',
        'font-normal',
        'text-ink-muted',
      );
    });
  });

  describe('action (AC-5)', () => {
    it('renders a Button with its accessible name, focus ring and click handler', () => {
      const onClick = jest.fn();
      render(
        <EmptyState
          title="No chats yet"
          action={
            <Button
              label="New message"
              leadingIcon={<AddIcon />}
              onClick={onClick}
            />
          }
        />,
      );
      const button = screen.getByRole('button', { name: 'New message' });
      expect(button).toHaveClass(
        'focus-visible:outline',
        'focus-visible:outline-2',
        'focus-visible:outline-offset-2',
        'focus-visible:outline-focus',
      );
      button.focus();
      expect(button).toHaveFocus();
      fireEvent.click(button);
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('API (AC-8, AC-9)', () => {
    it('passes className through, with caller classes winning', () => {
      const { container } = render(
        <EmptyState title="Empty" className="extra py-4" />,
      );
      expect(root(container)).toHaveClass('extra', 'py-4');
      expect(root(container)).not.toHaveClass('py-10');
    });

    it('lets a caller replace the 340px cap', () => {
      const { container } = render(
        <EmptyState title="Empty" className="max-w-none" />,
      );
      expect(root(container)).toHaveClass('max-w-none');
      expect(root(container)).not.toHaveClass('max-w-empty-state');
    });

    it('passes other div attributes through', () => {
      const { container } = render(
        <EmptyState title="Empty" id="empty" data-x="1" aria-live="polite" />,
      );
      expect(root(container)).toHaveAttribute('id', 'empty');
      expect(root(container)).toHaveAttribute('data-x', '1');
      expect(root(container)).toHaveAttribute('aria-live', 'polite');
    });

    it('forwards the ref to the div', () => {
      const ref = createRef<HTMLDivElement>();
      const { container } = render(<EmptyState ref={ref} title="Empty" />);
      expect(ref.current).toBe(root(container));
    });

    it('is exported from the components barrel', () => {
      expect(components.EmptyState).toBe(EmptyState);
    });
  });
});
