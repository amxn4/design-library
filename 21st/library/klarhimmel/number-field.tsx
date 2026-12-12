import { forwardRef, useEffect, useId, useState, type KeyboardEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../lib/utils';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './input-group';

export interface NumberFieldProps {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** What the arrows and the buttons add. Default 1. Its decimals set how many the field shows (0.25 shows two). */
  step?: number;
  /** What Page Up and Page Down add. Default ten steps. */
  largeStep?: number;
  /** A unit after the number ("kg", "nights"). Said as part of the value to assistive tech. */
  unit?: string;
  /** Submits the number with a form (a hidden input). */
  name?: string;
  id?: string;
  disabled?: boolean;
  invalid?: boolean;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** The two buttons' names; pass them translated. */
  decreaseLabel?: string;
  increaseLabel?: string;
  /** The language numbers are written in (decimal comma or point). */
  locale?: string;
  className?: string;
}

const decimalsOf = (n: number) => (String(n).split('.')[1] ?? '').length;

/**
 * A number you can type or step: the WAI-ARIA spin button. Up and Down add the step, Page Up and Page Down a larger one, Home and
 * End jump to the limits. Typed text is read when you leave the field or press Enter, kept inside the limits, and put back if it is
 * not a number. The two buttons are for the pointer; the keyboard has the arrow keys.
 */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  { value, defaultValue = null, onValueChange, min, max, step = 1, largeStep, unit, name, id, disabled, invalid, decreaseLabel = 'Decrease', increaseLabel = 'Increase', locale = 'en', className, ...aria },
  ref,
) {
  const auto = useId();
  const nid = id ?? auto;
  const dec = decimalsOf(step);
  const fmt = (n: number | null) => (n === null ? '' : new Intl.NumberFormat(locale, { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: false }).format(n));
  const [own, setOwn] = useState<number | null>(defaultValue);
  const current = value === undefined ? own : value;
  const [text, setText] = useState(fmt(current));
  useEffect(() => setText(fmt(current)), [current, dec, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  const clamp = (n: number) => {
    const lo = min ?? -Infinity;
    const hi = max ?? Infinity;
    return Number(Math.min(hi, Math.max(lo, n)).toFixed(Math.max(dec, 6)));
  };
  const commit = (n: number | null) => {
    setOwn(n);
    setText(fmt(n));
    if (n !== current) onValueChange?.(n);
  };
  /** Reads what was typed: a decimal point or comma, a minus sign, optional spaces; anything else is not a number. */
  const read = (s: string): number | null | undefined => {
    const t = s.replace(/\s/g, '').replace(',', '.').replace(/−/g, '-');
    if (t === '') return null;
    return /^-?\d*\.?\d+$|^-?\d+\.?$/.test(t) ? clamp(Number(t)) : undefined;
  };
  /** From empty, the first step up goes to the minimum (or 0) and the first step down to the maximum (or 0). */
  const bump = (by: number) => commit(clamp(current === null ? (by > 0 ? (min ?? 0) : (max ?? 0)) : current + by));
  const settle = () => {
    const n = read(text);
    if (n === undefined) setText(fmt(current));
    else commit(n);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const big = largeStep ?? step * 10;
    const act: Record<string, () => void> = {
      ArrowUp: () => bump(step),
      ArrowDown: () => bump(-step),
      PageUp: () => bump(big),
      PageDown: () => bump(-big),
      Home: () => min !== undefined && commit(min),
      End: () => max !== undefined && commit(max),
      Enter: settle,
    };
    const f = act[e.key];
    if (!f || (e.key === 'Home' && min === undefined) || (e.key === 'End' && max === undefined)) return;
    e.preventDefault();
    f();
  };
  const atMin = current !== null && min !== undefined && current <= min;
  const atMax = current !== null && max !== undefined && current >= max;
  return (
    <InputGroup invalid={invalid} disabled={disabled} className={cn('max-w-48', className)}>
      <InputGroupButton aria-label={decreaseLabel} aria-controls={nid} tabIndex={-1} disabled={disabled || atMin} onClick={() => bump(-step)} className="border-l-0 border-r">
        <Minus aria-hidden />
      </InputGroupButton>
      <InputGroupInput
        ref={ref}
        id={nid}
        role="spinbutton"
        type="text"
        inputMode={dec > 0 || (min !== undefined && min < 0) ? 'decimal' : 'numeric'}
        autoComplete="off"
        value={text}
        aria-valuenow={current ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={current === null ? undefined : `${fmt(current)}${unit ? ` ${unit}` : ''}`}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onBlur={settle}
        onKeyDown={onKey}
        className="text-center tabular-nums"
        {...aria}
      />
      {unit && <InputGroupAddon align="end">{unit}</InputGroupAddon>}
      <InputGroupButton aria-label={increaseLabel} aria-controls={nid} tabIndex={-1} disabled={disabled || atMax} onClick={() => bump(step)}>
        <Plus aria-hidden />
      </InputGroupButton>
      {name && <input type="hidden" name={name} value={current ?? ''} />}
    </InputGroup>
  );
});
