import { cn } from '../cn';

describe('cn', () => {
  it('keeps a Parley text style next to a Parley text colour', () => {
    expect(cn('text-body text-ink')).toBe('text-body text-ink');
  });

  it('lets a later text style win over an earlier one', () => {
    expect(cn('text-body', 'text-meta')).toBe('text-meta');
  });

  it('lets a later text colour win over an earlier one', () => {
    expect(cn('text-ink text-body', 'text-ink-muted')).toBe(
      'text-body text-ink-muted',
    );
  });

  it('merges Parley radii, shadows, sizes and layers', () => {
    expect(cn('rounded-lg', 'rounded-parley-md')).toBe('rounded-parley-md');
    expect(cn('shadow-md', 'shadow-parley-lg')).toBe('shadow-parley-lg');
    expect(cn('h-10', 'h-control-md')).toBe('h-control-md');
    expect(cn('size-8', 'size-avatar-lg')).toBe('size-avatar-lg');
    expect(cn('w-80', 'w-sidebar-width')).toBe('w-sidebar-width');
    expect(cn('max-w-xl', 'max-w-content-max')).toBe('max-w-content-max');
    expect(cn('max-w-empty-state', 'max-w-sm')).toBe('max-w-sm');
    expect(cn('max-w-none', 'max-w-empty-state')).toBe('max-w-empty-state');
    expect(cn('max-w-dialog', 'max-w-sm')).toBe('max-w-sm');
    expect(cn('max-w-dialog', 'max-w-dialog-wide')).toBe('max-w-dialog-wide');
    expect(cn('rounded-grip', 'rounded-parley-sm')).toBe('rounded-parley-sm');
    expect(cn('min-h-10', 'min-h-touch-min')).toBe('min-h-touch-min');
    expect(cn('z-10', 'z-modal')).toBe('z-modal');
  });

  it('accepts clsx inputs', () => {
    const disabled = false;
    expect(cn('bg-brand', disabled && 'opacity-50', { 'p-4': true })).toBe(
      'bg-brand p-4',
    );
  });
});
