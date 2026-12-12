import { forwardRef, useEffect, useId, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Calendar, parseIso, readDate, type CalendarProps } from './calendar';
import { InputGroup, InputGroupButton, InputGroupInput } from './input-group';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

export interface DatePickerProps extends Pick<CalendarProps, 'min' | 'max' | 'isDisabled' | 'today' | 'firstDay' | 'locale'> {
  /** The chosen day, "YYYY-MM-DD", or "" for none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Submits the chosen day, as "YYYY-MM-DD", with a form (a hidden input). */
  name?: string;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** Words for the button, the panel, the calendar's buttons and the two messages. Pass them translated. */
  labels?: { open: string; panel: string; previous: string; next: string; today: string; unreadable: string; outOfRange: string };
  className?: string;
}

const WORDS = { open: 'Choose date', panel: 'Choose date', previous: 'Previous month', next: 'Next month', today: 'today', unreadable: 'Enter a date like 2026-11-16 or 16/11/2026.', outOfRange: 'That date cannot be chosen.' };

/**
 * A date you can type or pick. The field takes 2026-11-16 or day first (16/11/2026) and keeps the day as ISO text; the button opens
 * the calendar in a dialog (the WAI-ARIA date picker dialog): focus lands on the chosen day, Escape closes it and returns focus to the
 * button, choosing a day closes it. Text that is not a date, or a day that cannot be chosen, is marked and said in words.
 */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  { value, defaultValue = '', onValueChange, name, id, placeholder = 'YYYY-MM-DD', disabled, invalid, labels, min, max, isDisabled, today, firstDay, locale, className, ...aria },
  ref,
) {
  const w = { ...WORDS, ...labels };
  const auto = useId();
  const pid = id ?? auto;
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const [text, setText] = useState(chosen);
  const [problem, setProblem] = useState<'unreadable' | 'outOfRange' | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setText(chosen);
    setProblem(null);
  }, [chosen]);
  const blocked = (iso: string) => (min !== undefined && iso < min) || (max !== undefined && iso > max) || !!isDisabled?.(iso);
  const set = (iso: string) => {
    setOwn(iso);
    if (iso !== chosen) onValueChange?.(iso);
  };
  /** Reads the text when the person leaves the field or presses Enter. Empty clears the date. */
  const commit = () => {
    if (text.trim() === '') {
      setProblem(null);
      set('');
      return;
    }
    const iso = readDate(text);
    if (!iso) setProblem('unreadable');
    else if (blocked(iso)) setProblem('outOfRange');
    else {
      setProblem(null);
      setText(iso);
      set(iso);
    }
  };
  const bad = invalid || problem !== null;
  return (
    <div className={className}>
      <InputGroup invalid={bad} disabled={disabled}>
        <InputGroupInput
          ref={ref}
          id={pid}
          inputMode="numeric"
          autoComplete="off"
          placeholder={placeholder}
          value={text}
          disabled={disabled}
          aria-invalid={bad || undefined}
          aria-describedby={[aria['aria-describedby'], problem ? `${pid}-e` : ''].filter(Boolean).join(' ') || undefined}
          aria-label={aria['aria-label']}
          aria-labelledby={aria['aria-labelledby']}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            else if (e.key === 'ArrowDown' && e.altKey) setOpen(true);
          }}
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <InputGroupButton aria-label={w.open} aria-haspopup="dialog" aria-expanded={open} disabled={disabled}>
              <CalendarDays aria-hidden />
            </InputGroupButton>
          </PopoverTrigger>
          <PopoverContent label={w.panel} align="end" className="w-auto p-3" onOpenAutoFocus={(e) => e.preventDefault()}>
            <Calendar
              autoFocus
              value={parseIso(chosen) ? chosen : ''}
              onValueChange={(iso) => {
                set(iso);
                setOpen(false);
              }}
              min={min}
              max={max}
              isDisabled={isDisabled}
              today={today}
              firstDay={firstDay}
              locale={locale}
              labels={{ previous: w.previous, next: w.next, today: w.today }}
            />
          </PopoverContent>
        </Popover>
      </InputGroup>
      {problem && (
        <p id={`${pid}-e`} className="mt-1.5 text-kh-small text-kh-ink">
          {w[problem]}
        </p>
      )}
      {name && <input type="hidden" name={name} value={parseIso(chosen) ? chosen : ''} />}
    </div>
  );
});
