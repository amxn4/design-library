import { useState, type ButtonHTMLAttributes } from 'react';
import { cn } from '../lib/utils';

// Own implementation (not Radix): Radix Switch renders a hidden checkbox with an inline style attribute in server-rendered HTML.
type SwitchProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'role' | 'value'> & {
  checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void; name?: string; value?: string; required?: boolean;
};

/** Toggle. Give it a label via aria-label or an associated <label htmlFor>. With `name` it posts `value` (default "on") when checked. */
export function Switch({ className, checked, defaultChecked = false, onCheckedChange, name, value = 'on', required, form, disabled, onClick, ...rest }: SwitchProps) {
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;
  const state = on ? 'checked' : 'unchecked';
  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        data-state={state}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled}
        aria-required={required || undefined}
        form={form}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          if (checked === undefined) setInner(!on);
          onCheckedChange?.(!on);
        }}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-kh-pill bg-kh-surface-3 transition-colors duration-(--kh-dur) data-[state=checked]:bg-kh-accent',
          // Off, the track also takes the band's control edge: transparent on light bands, 3:1 on the inverse and accent bands, where a quiet
          // fill alone cannot reach it (WCAG 1.4.11, KB-354).
          'data-[state=unchecked]:ring-1 data-[state=unchecked]:ring-(--kh-ghost-edge) data-[state=unchecked]:ring-inset',
          'after:absolute after:-inset-2.5 after:content-[""] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) disabled:opacity-50',
          className,
        )}
        {...rest}
      >
        <span data-state={state} className="block size-5 translate-x-0.5 rounded-kh-pill bg-kh-surface shadow-kh-1 transition-transform duration-(--kh-dur) data-[state=checked]:translate-x-[22px]" />
      </button>
      {name && on && !disabled && <input type="hidden" name={name} value={value} form={form} />}
    </>
  );
}
