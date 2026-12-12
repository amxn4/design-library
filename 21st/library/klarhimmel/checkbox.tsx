import { forwardRef, useId, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Check, Minus } from 'lucide-react';
import { cn } from '../lib/utils';

// Own implementation (not Radix): Radix Checkbox writes a hidden input with an inline style attribute into server-rendered HTML.
export interface CheckboxProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onChange' | 'role' | 'value'> {
  /** Visible label. Without one, pass aria-label. */
  label?: ReactNode;
  hint?: ReactNode;
  invalid?: boolean;
  checked?: boolean | 'indeterminate';
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** With a name, the checkbox posts `value` (default "on") when checked. */
  name?: string;
  value?: string;
  required?: boolean;
}

/** A checkbox with its label inside a 44 px row. Controlled or not; `checked="indeterminate"` shows a dash for "some". */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  { label, hint, invalid, className, id, checked, defaultChecked = false, onCheckedChange, name, value = 'on', required, form, disabled, onClick, ...rest }, ref) {
  const auto = useId();
  const cid = id ?? auto;
  const [inner, setInner] = useState(defaultChecked);
  const state = checked ?? inner;
  const mixed = state === 'indeterminate';
  const on = state === true;
  const dataState = mixed ? 'indeterminate' : on ? 'checked' : 'unchecked';
  const box = (
    <>
      <button
        ref={ref}
        id={cid}
        type="button"
        role="checkbox"
        aria-checked={mixed ? 'mixed' : on}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={hint ? `${cid}-h` : undefined}
        data-state={dataState}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled}
        form={form}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          const next = mixed ? true : !on;
          if (checked === undefined) setInner(next);
          onCheckedChange?.(next);
        }}
        className={cn(
          'peer relative inline-flex size-5 shrink-0 items-center justify-center rounded-kh-sm border border-kh-line-strong bg-kh-surface text-kh-on-ink shadow-kh-1',
          'transition-[background-color,border-color] duration-(--kh-dur) hover:border-kh-muted',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)',
          'data-[state=checked]:border-kh-ink data-[state=checked]:bg-kh-ink data-[state=indeterminate]:border-kh-ink data-[state=indeterminate]:bg-kh-ink',
          'disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-kh-danger',
          // Beside a label the box sits on the label's first line, not the middle of a wrapped one.
          label ? 'mt-[calc((1lh-1.25rem)/2)]' : 'after:absolute after:-inset-3 after:content-[""]',
          className,
        )}
        {...rest}
      >
        {mixed ? <Minus aria-hidden className="size-3.5" /> : on ? <Check aria-hidden className="size-3.5" /> : null}
      </button>
      {name && on && !disabled && <input type="hidden" name={name} value={value} form={form} />}
    </>
  );
  if (!label) return box;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={cid} className="flex min-h-11 cursor-pointer items-start gap-3 py-[max(0px,calc((2.75rem-1lh)/2))] text-kh-body text-kh-ink has-[:disabled]:cursor-not-allowed has-[:disabled]:text-kh-muted">
        {box}
        <span>{label}</span>
      </label>
      {hint && <p id={`${cid}-h`} className={cn('pl-8 text-kh-small', invalid ? 'text-kh-danger' : 'text-kh-muted')}>{hint}</p>}
    </div>
  );
});
