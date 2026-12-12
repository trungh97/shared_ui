import type { ButtonHTMLAttributes } from 'react';

type SwitchBaseProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | 'role'
  | 'type'
  | 'children'
  | 'onChange'
  | 'value'
  | 'defaultChecked'
  | 'aria-checked'
> & {
  /** Controlled state. With it, the switch shows exactly this value. */
  checked?: boolean;
  /** Starting state when uncontrolled. Default off. */
  defaultChecked?: boolean;
  /** Called with the new value on every toggle (click, Space or Enter). */
  onCheckedChange?: (checked: boolean) => void;
};

/** A switch has no visible label of its own, so it needs an accessible name. */
export type SwitchProps = SwitchBaseProps &
  (
    | { 'aria-label': string; 'aria-labelledby'?: string }
    | { 'aria-label'?: string; 'aria-labelledby': string }
  );
