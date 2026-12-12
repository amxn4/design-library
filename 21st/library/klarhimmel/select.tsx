import { forwardRef, useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  /** Submits the value with a form. */
  name?: string;
  id?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Needed when no <label htmlFor> or Field names it. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  className?: string;
}

/** Controlled or uncontrolled string value. */
export function useChoice(value: string | undefined, defaultValue: string | undefined, onChange?: (v: string) => void) {
  const [own, setOwn] = useState(defaultValue ?? '');
  const current = value ?? own;
  const set = useCallback((v: string) => { setOwn(v); onChange?.(v); }, [onChange]);
  return [current, set] as const;
}

/** The index of the enabled option to move to, from `from`, wrapping never: it stops at the ends. */
export const stepEnabled = (options: SelectOption[], from: number, dir: 1 | -1, by = 1) => {
  let i = from;
  let moved = 0;
  for (let n = from + dir; n >= 0 && n < options.length && moved < by; n += dir) {
    if (!options[n]!.disabled) { i = n; moved++; }
  }
  return i;
};
export const firstEnabled = (options: SelectOption[]) => options.findIndex((o) => !o.disabled);
export const lastEnabled = (options: SelectOption[]) => options.length - 1 - [...options].reverse().findIndex((o) => !o.disabled);

export const listboxClass =
  'absolute inset-x-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto overscroll-contain rounded-kh-lg border border-kh-line bg-kh-surface p-1 text-kh-ink shadow-kh-3';
export const optionClass =
  'flex min-h-11 cursor-pointer select-none items-center justify-between gap-3 rounded-kh px-3 text-kh-small ' +
  'data-[active=true]:bg-kh-surface-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-selected:font-medium';

/**
 * A custom dropdown that follows the WAI-ARIA "select-only combobox" pattern: a button-like combobox that owns a
 * listbox, with arrow, Home, End, Page, type-ahead, Enter/Space, Escape and Tab behaviour. Tab commits the highlighted option; a click outside only closes the list. The list opens below the
 * control and is clipped by an ancestor that scrolls, so inside a small scrolling panel prefer NativeSelect.
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  { options, value, defaultValue, onValueChange, placeholder = 'Choose…', name, id, disabled, invalid, className, ...aria },
  ref,
) {
  const auto = useId();
  const cid = id ?? auto;
  const listId = `${cid}-list`;
  const [current, setCurrent] = useChoice(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef({ text: '', at: 0 });
  const list = useRef<HTMLUListElement>(null);
  const selectedIndex = options.findIndex((o) => o.value === current);
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!open || active < 0) return;
    list.current?.querySelector<HTMLElement>(`[id="${cid}-o${active}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active, cid]);

  const show = (at?: number) => {
    setOpen(true);
    setActive(at ?? (selectedIndex >= 0 ? selectedIndex : firstEnabled(options)));
  };
  const commit = (i: number) => {
    const o = options[i];
    if (o?.disabled) return; // a click on a disabled option does nothing
    if (o) setCurrent(o.value);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); show(); return; }
      if (k === 'Home') { e.preventDefault(); show(firstEnabled(options)); return; }
      if (k === 'End') { e.preventDefault(); show(lastEnabled(options)); return; }
    } else {
      if (k === 'ArrowDown' && e.altKey) return;
      if (k === 'ArrowDown') { e.preventDefault(); setActive((a) => stepEnabled(options, a, 1)); return; }
      if (k === 'ArrowUp' && e.altKey) { e.preventDefault(); commit(active); return; }
      if (k === 'ArrowUp') { e.preventDefault(); setActive((a) => stepEnabled(options, a, -1)); return; }
      if (k === 'PageDown') { e.preventDefault(); setActive((a) => stepEnabled(options, a, 1, 10)); return; }
      if (k === 'PageUp') { e.preventDefault(); setActive((a) => stepEnabled(options, a, -1, 10)); return; }
      if (k === 'Home') { e.preventDefault(); setActive(firstEnabled(options)); return; }
      if (k === 'End') { e.preventDefault(); setActive(lastEnabled(options)); return; }
      if (k === 'Enter' || k === ' ') { e.preventDefault(); commit(active); return; }
      if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); return; }
      if (k === 'Tab') { commit(active); return; }
    }
    // Type-ahead: letters typed within a second of each other make one search string; a repeated letter cycles.
    if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && k !== ' ') {
      const t = typed.current;
      t.text = e.timeStamp - t.at < 1000 ? t.text + k.toLowerCase() : k.toLowerCase();
      t.at = e.timeStamp;
      const same = [...t.text].every((c) => c === t.text[0]);
      const needle = same ? t.text[0]! : t.text;
      const from = open ? active : selectedIndex;
      const start = from < 0 ? 0 : from + (same && t.text.length > 1 ? 1 : 0);
      const order = options.map((_, i) => (start + i) % options.length);
      const hit = order.find((i) => !options[i]!.disabled && options[i]!.label.toLowerCase().startsWith(needle));
      if (hit !== undefined) { e.preventDefault(); if (open) setActive(hit); else show(hit); }
    }
  };

  return (
    <span className={cn('relative inline-flex min-w-0 max-w-full flex-col', className)}>
      <button
        ref={ref}
        id={cid}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${cid}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        // Leaving by pointer or script only closes the list: the arrowed option is committed by Enter, Space or Tab, never by a click elsewhere.
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className={cn(
          'flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-kh border border-kh-line-strong bg-kh-surface py-2 pl-3 pr-3 text-left text-kh-body shadow-kh-1',
          'hover:border-kh-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus)',
          'disabled:cursor-not-allowed disabled:bg-kh-surface-2 disabled:text-kh-muted aria-[invalid=true]:border-kh-danger',
          selected ? 'text-kh-ink' : 'text-kh-muted',
        )}
        {...aria}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-kh-muted transition-transform duration-(--kh-dur)', open && 'rotate-180')} />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
      {/* Pressing an option must not blur the combobox, or the blur handler would close the list before the click lands. */}
      <ul ref={list} id={listId} role="listbox" hidden={!open} aria-label={aria['aria-label']} aria-labelledby={aria['aria-labelledby']} onMouseDown={(e) => e.preventDefault()} className={listboxClass}>
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${cid}-o${i}`}
            role="option"
            aria-selected={o.value === current}
            aria-disabled={o.disabled || undefined}
            data-active={i === active}
            onClick={() => commit(i)}
            onMouseMove={() => !o.disabled && i !== active && setActive(i)}
            className={optionClass}
          >
            <span className="truncate">{o.label}</span>
            {o.value === current && <Check aria-hidden className="size-4 shrink-0" />}
          </li>
        ))}
      </ul>
    </span>
  );
});
