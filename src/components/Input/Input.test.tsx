import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import React from 'react';
import { Input, TextArea } from '.';

describe.each([
  ['Input', Input],
  ['TextArea', TextArea],
] as const)('%s error icon', (_name, Field) => {
  it('keeps the 16px red error icon', () => {
    const { container } = render(<Field variant="error" message="Required" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '16');
    expect(svg).toHaveAttribute('height', '16');
    expect(svg).toHaveClass('text-error-500');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows no error icon outside the error variant', () => {
    const { container } = render(<Field />);
    expect(container.querySelector('svg')).toBeNull();
  });
});
