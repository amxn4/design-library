import { forwardRef, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { firstEnabled, lastEnabled, listboxClass, optionClass, stepEnabled, useChoice, type SelectOption } from './select';

export interface ComboboxProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Shown when the typed text matches nothing. */
  emptyText?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  invalid?: boolean;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  className?: string;
}

/**
 * A text field that filters a list as you type and picks one option: the WAI-ARIA combobox with a listbox popup and
 * list autocomplete. For fewer than about seven options use Select; for free text use Input. Leaving the field with
 * text that matches no option puts the chosen label back, so the shown text always equals the value.
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  { options, value, defaultValue, onValueChange, placeholder, emptyText = 'No matches', name, id, disabled, invalid, className, ...aria },
  ref,
) {
  const auto = useId();
  const cid = id ?? auto;
  const listId = `${cid}-list`;
  const [current, setCurrent] = useChoice(value, defaultValue, onValueChange);
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? '';
  const [text, setText] = useState(labelOf(current));
  const [open, setOpen] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [active, setActive] = useState(-1);
  const list = useRef<HTMLUListElement>(null);

  // Keep the text in step when the value changes from outside.
  useEffect(() => { setText(labelOf(current)); setFiltering(false); }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = filtering ? options.filter((o) => o.label.toLowerCase().includes(text.trim().toLowerCase())) : options;

  useEffect(() => {
    if (!open || active < 0) return;
    list.current?.querySelector<HTMLElement>(`[id="${cid}-o${active}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active, cid]);

  const show = (at?: number) => {
    setOpen(true);
    const sel = shown.findIndex((o) => o.value === current);
    setActive(at ?? (sel >= 0 ? sel : firstEnabled(shown)));
  };
  const close = () => { setOpen(false); setFiltering(false); setText(labelOf(current)); };
  const pick = (i: number) => {
    const o = shown[i];
    if (!o || o.disabled) return;
    setCurrent(o.value);
    setText(o.label);
    setOpen(false);
    setFiltering(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const k = e.key;
    if (k === 'ArrowDown') {
      e.preventDefault();
      if (!open) show();
      else setActive((a) => (a < 0 ? firstEnabled(shown) : stepEnabled(shown, a, 1)));
    } else if (k === 'ArrowUp') {
      e.preventDefault();
      if (!open) show(lastEnabled(shown));
      else setActive((a) => (a < 0 ? lastEnabled(shown) : stepEnabled(shown, a, -1)));
    } else if (k === 'Enter') {
      if (open && active >= 0) { e.preventDefault(); pick(active); }
    } else if (k === 'Escape') {
      if (open) { e.preventDefault(); e.stopPropagation(); close(); }
      else if (text) { e.preventDefault(); setText(''); setFiltering(false); setCurrent(''); }
    }
    // Home, End, PageUp/PageDown and the other keys stay with the text field.
  };

  return (
    <span className={cn('relative inline-flex min-w-0 max-w-full flex-col', className)}>
      <input
        ref={ref}
        id={cid}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 && shown[active] ? `${cid}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          const next = e.target.value;
          setText(next);
          setFiltering(true);
          setOpen(true);
          const hits = options.filter((o) => o.label.toLowerCase().includes(next.trim().toLowerCase()));
          setActive(firstEnabled(hits));
          if (!next) setCurrent('');
        }}
        onKeyDown={onKeyDown}
        onBlur={() => close()}
        className={cn(
          'min-h-11 w-full min-w-0 rounded-kh border border-kh-line-strong bg-kh-surface py-2 pl-3 pr-10 text-kh-body text-kh-ink shadow-kh-1 placeholder:text-kh-muted',
          'hover:border-kh-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus)',
          'disabled:cursor-not-allowed disabled:bg-kh-surface-2 disabled:text-kh-muted aria-[invalid=true]:border-kh-danger',
        )}
        {...aria}
      />
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-[1.375rem] size-4 -translate-y-1/2 text-kh-muted" />
      {name && <input type="hidden" name={name} value={current} />}
      <ul ref={list} id={listId} role="listbox" hidden={!open || shown.length === 0} aria-label={aria['aria-label']} aria-labelledby={aria['aria-labelledby']} onMouseDown={(e) => e.preventDefault()} className={listboxClass}>
        {shown.map((o, i) => (
          <li
            key={o.value}
            id={`${cid}-o${i}`}
            role="option"
            aria-selected={o.value === current}
            aria-disabled={o.disabled || undefined}
            data-active={i === active}
            onClick={() => pick(i)}
            onMouseMove={() => !o.disabled && i !== active && setActive(i)}
            className={optionClass}
          >
            <span className="truncate">{o.label}</span>
            {o.value === current && <Check aria-hidden className="size-4 shrink-0" />}
          </li>
        ))}
      </ul>
      {open && shown.length === 0 && (
        <div aria-hidden className={cn(listboxClass, 'px-3 py-3 text-kh-small text-kh-muted')}>{emptyText}</div>
      )}
      {/* Announces how many options match, so a screen reader hears the list change as the person types. */}
      <span role="status" className="sr-only">{open && filtering ? (shown.length === 0 ? emptyText : `${shown.length} ${shown.length === 1 ? 'option' : 'options'} available`) : ''}</span>
    </span>
  );
});
