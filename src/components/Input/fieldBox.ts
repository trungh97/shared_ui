import { cva } from 'class-variance-authority';

/**
 * The Parley field box (`pl-input`): the border, background and focus halo around a native
 * `<input>` or `<textarea>`. Tailwind's `ring` is 3px, the halo width in Parley.
 */
export const fieldBoxVariants = cva(
  [
    'flex items-center gap-2 px-3',
    'border border-border-strong bg-surface text-ink rounded-parley-md',
    'transition-shadow motion-reduce:transition-none',
    'focus-within:border-brand focus-within:ring focus-within:ring-brand-soft',
  ],
  {
    variants: {
      variant: {
        outline: '',
        quiet: 'border-transparent bg-fill rounded-parley-full',
      },
      size: {
        md: 'h-control-md',
        lg: 'h-control-lg',
        /** TextArea: grows with its content. */
        auto: 'h-auto items-start py-2.5',
      },
      /** Read-only is its own variant, so it keeps its look next to an error. */
      readOnly: {
        true: 'border-border bg-fill',
        false: '',
      },
      /** Listed after readOnly, so an error border wins over the read-only border. */
      state: {
        default: '',
        error:
          'border-danger focus-within:border-danger focus-within:ring-danger-soft',
        disabled: 'cursor-not-allowed opacity-45',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'md',
      readOnly: false,
      state: 'default',
    },
  },
);

export type FieldState = 'default' | 'error' | 'disabled';

/** Disabled wins over error. */
export const fieldState = ({
  disabled,
  invalid,
}: {
  disabled?: boolean;
  invalid?: boolean;
}): FieldState => (disabled ? 'disabled' : invalid ? 'error' : 'default');

/** The borderless native control that fills the box. */
export const fieldControlClasses =
  'min-w-0 flex-1 self-stretch border-0 bg-transparent p-0 text-body text-current outline-none placeholder:text-ink-subtle disabled:cursor-not-allowed';

/** A leading icon: 20px, `ink-subtle`, hidden from assistive tech. */
export const fieldIconClasses =
  'inline-flex size-icon-md shrink-0 items-center justify-center text-ink-subtle *:size-full';
