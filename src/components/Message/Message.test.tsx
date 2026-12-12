import React, { createRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import * as components from '@components/index';
import { Message, message } from './Message';
import { MessagePill } from './MessagePill';

const pillOf = (text: string) =>
  screen.getByText(text).closest('div') as HTMLElement;

describe('Message', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('keeps the old BadgeGroup markup and classes (until #38)', () => {
    render(<Message content="Saved" messageType="success" />);
    const pill = pillOf('Saved');
    expect(pill.className).toBe(
      'text-center rounded-2xl inline-flex items-center gap-2 py-1 pr-1 pl-3 text-xs py-1 pr-3 pl-1 bg-green-50 text-green-700 fixed left-1/2 top-5 -translate-x-1/2 transform animate-message-fade-in transition-opacity duration-300',
    );
    expect((pill.lastElementChild as HTMLElement).className).toBe(
      'text-center rounded-2xl flex justify-center items-center bg-white border text-xs px-2 py-0.5 border-green-200 text-green-700',
    );
  });

  it('renders the content in the trailing pill with its type label', () => {
    render(<Message content="Saved" messageType="success" />);
    const pill = pillOf('Saved');
    expect(pill).toHaveClass('bg-green-50', 'text-green-700', 'pl-3', 'fixed');
    expect(pill.lastElementChild).toHaveTextContent('Success');
  });

  it.each([
    ['default', 'bg-brand-50', 'Info'],
    ['success', 'bg-green-50', 'Success'],
    ['error', 'bg-error-50', 'Error'],
    ['warning', 'bg-warning-50', 'Warning'],
    ['info', 'bg-gray-100', 'Info'],
  ] as const)('maps %s to %s', (messageType, bg, label) => {
    render(<Message content="Hello" messageType={messageType} />);
    expect(pillOf('Hello')).toHaveClass(bg);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('hides itself after the duration', () => {
    jest.useFakeTimers();
    render(<Message content="Bye" duration={1000} />);
    expect(screen.getByText('Bye')).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.queryByText('Bye')).not.toBeInTheDocument();
  });
});

describe('message helpers (AC-7)', () => {
  afterEach(() => {
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  it.each([
    ['success', 'bg-green-50'],
    ['error', 'bg-error-50'],
    ['warning', 'bg-warning-50'],
    ['info', 'bg-gray-100'],
  ] as const)(
    'message.%s(content, duration) renders a toast and removes it',
    (kind, bg) => {
      jest.useFakeTimers();
      act(() => {
        message[kind]('Toast text', 500);
      });
      expect(pillOf('Toast text')).toHaveClass(bg);
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(screen.queryByText('Toast text')).not.toBeInTheDocument();
    },
  );
});

describe('MessagePill', () => {
  it('forwards its ref and keeps the caller className', () => {
    const ref = createRef<HTMLDivElement>();
    render(<MessagePill ref={ref} content="x" className="extra" />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveClass('extra');
  });

  it('is private: BadgeGroup and MessagePill are not in the barrel', () => {
    expect(components).not.toHaveProperty('BadgeGroup');
    expect(components).not.toHaveProperty('MessagePill');
    expect(components).toHaveProperty('Message');
    expect(components).toHaveProperty('message');
  });
});
