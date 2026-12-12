import { createContext, forwardRef, useContext, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/utils';

interface Ctx {
  name: string;
  value: string;
  setValue: (v: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}
const RadioCtx = createContext<Ctx | null>(null);

export interface RadioGroupProps {
  /** Required: the question the options answer. It names the group for assistive tech. */
  legend: ReactNode;
  /** The form field name. Radios sharing a name are one group to the browser. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * One choice from a few, all visible. It is built on native radio inputs, so the arrow keys, the single tab stop and
 * form submission (even without script) are the browser's own. A fieldset and legend name the group.
 */
export function RadioGroup({ legend, name, value, defaultValue, onValueChange, disabled, invalid, hint, className, children }: RadioGroupProps) {
  const auto = useId();
  const [own, setOwn] = useState(defaultValue ?? '');
  const current = value ?? own;
  const hintId = hint ? `${auto}-h` : undefined;
  return (
    <fieldset role="radiogroup" disabled={disabled} aria-describedby={hintId} aria-invalid={invalid || undefined} className={cn('m-0 flex min-w-0 flex-col gap-1 border-0 p-0', className)}>
      <legend className="mb-1 p-0 text-kh-small font-medium text-kh-ink">{legend}</legend>
      <RadioCtx.Provider value={{ name: name ?? auto, value: current, setValue: (v) => { setOwn(v); onValueChange?.(v); }, disabled, invalid }}>
        {children}
      </RadioCtx.Provider>
      {hint && <p id={hintId} className={cn('text-kh-small', invalid ? 'text-kh-danger' : 'text-kh-muted')}>{hint}</p>}
    </fieldset>
  );
}

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'name' | 'checked' | 'defaultChecked' | 'value' | 'onChange'> {
  value: string;
  label: ReactNode;
  hint?: ReactNode;
}

/** One option inside a RadioGroup, with its label in a 44 px row. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio({ value, label, hint, className, id, ...rest }, ref) {
  const ctx = useContext(RadioCtx);
  if (!ctx) throw new Error('Radio must sit inside a RadioGroup');
  const auto = useId();
  const rid = id ?? auto;
  return (
    <div className="flex flex-col">
      <label htmlFor={rid} className="flex min-h-11 cursor-pointer items-center gap-3 text-kh-body text-kh-ink has-[:disabled]:cursor-not-allowed has-[:disabled]:text-kh-muted">
        <input
          ref={ref}
          id={rid}
          type="radio"
          name={ctx.name}
          value={value}
          checked={ctx.value === value}
          onChange={() => ctx.setValue(value)}
          aria-describedby={hint ? `${rid}-h` : undefined}
          className={cn(
            'size-5 shrink-0 cursor-pointer appearance-none rounded-full border border-kh-line-strong bg-kh-surface shadow-kh-1',
            'transition-[border-color] duration-(--kh-dur) hover:border-kh-muted checked:border-kh-ink checked:bg-[radial-gradient(circle,var(--kh-ink)_0_42%,transparent_46%)]',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) disabled:cursor-not-allowed disabled:opacity-50',
            ctx.invalid && 'border-kh-danger',
            className,
          )}
          {...rest}
        />
        <span>{label}</span>
      </label>
      {hint && <p id={`${rid}-h`} className="pl-8 text-kh-small text-kh-muted">{hint}</p>}
    </div>
  );
});
