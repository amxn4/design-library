import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { cn } from '../lib/utils';

export interface InputOtpProps {
  /** How many characters. Default 6. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
  /** Digits only, or letters and digits. */
  type?: 'numeric' | 'alphanumeric';
  /** Submits the whole code with a form (a hidden input). */
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Names the group. Required unless aria-labelledby points at a label. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** The name of box `n` of `of`: default "Digit 1 of 6" (or "Character" for alphanumeric). Pass it translated. */
  boxLabel?: (n: number, of: number) => string;
  className?: string;
}

/**
 * A code split into boxes that behave as one field. Typing moves forward, Backspace clears and moves back, arrows move,
 * pasting from any box fills from there, and the first box asks the browser for the one-time-code autofill. The whole code
 * is one value, also in a form.
 */
export function InputOtp({
  length = 6, value, defaultValue = '', onValueChange, onComplete, type = 'numeric', name, disabled, readOnly, invalid, boxLabel, className, ...aria
}: InputOtpProps) {
  const id = useId();
  const clean = (s: string) => (type === 'numeric' ? s.replace(/\D/g, '') : s.replace(/[^a-zA-Z0-9]/g, '')).slice(0, length);
  const [own, setOwn] = useState(clean(defaultValue));
  /** The code is one string without gaps: box i shows its character i, boxes after the end are empty. */
  const text = clean(value ?? own);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => boxes.current[Math.max(0, Math.min(length - 1, i))]?.focus();
  const set = (next: string) => {
    setOwn(next);
    onValueChange?.(next);
    if (next.length === length) onComplete?.(next);
  };
  /** Writes `t` starting at box `from` (never past the end of what is typed), keeping the rest. */
  const put = (from: number, t: string) => {
    const add = clean(t).slice(0, length - Math.min(from, text.length));
    if (!add) return;
    const at = Math.min(from, text.length);
    set(clean(text.slice(0, at) + add + text.slice(at + add.length)));
    focus(at + add.length);
  };
  const remove = (i: number) => set(text.slice(0, i) + text.slice(i + 1));
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && i >= text.length) {
      e.preventDefault();
      if (i > 0) {
        remove(i - 1);
        focus(i - 1);
      }
    } else if (e.key === 'Delete') {
      e.preventDefault();
      remove(i);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focus(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focus(length - 1);
    }
  };
  const label = boxLabel ?? ((n, of) => `${type === 'numeric' ? 'Digit' : 'Character'} ${n} of ${of}`);
  return (
    <div role="group" aria-invalid={invalid || undefined} className={cn('flex gap-2', className)} {...aria}>
      {Array.from({ length }, (_, i) => text[i] ?? '').map((c, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          id={`${id}-${i}`}
          value={c}
          inputMode={type === 'numeric' ? 'numeric' : 'text'}
          pattern={type === 'numeric' ? '[0-9]*' : '[A-Za-z0-9]*'}
          maxLength={1}
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          autoCapitalize="characters"
          spellCheck={false}
          aria-label={label(i + 1, length)}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(e) => (e.target.value === '' ? remove(i) : put(i, e.target.value))}
          onKeyDown={(e) => onKey(i, e)}
          onPaste={(e: ClipboardEvent<HTMLInputElement>) => {
            e.preventDefault();
            put(i, e.clipboardData.getData('text'));
          }}
          onFocus={(e) => e.currentTarget.select()}
          className={cn(
            'min-h-12 w-full min-w-0 rounded-kh border bg-kh-surface text-center text-kh-heading font-semibold tabular-nums text-kh-ink shadow-kh-1 transition-[border-color] duration-(--kh-dur)',
            'hover:border-kh-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus) disabled:cursor-not-allowed disabled:bg-kh-surface-2 disabled:text-kh-muted',
            invalid ? 'border-kh-danger' : 'border-kh-line-strong',
          )}
        />
      ))}
      {name && <input type="hidden" name={name} value={text} />}
    </div>
  );
}
