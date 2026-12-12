import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

// ---------- Dates as ISO text. No clock, no time zone: "2026-11-16" is the same day everywhere. ----------

const pad = (n: number) => String(n).padStart(2, '0');
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
/** "YYYY-MM-DD" of a UTC date. */
export const isoOf = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
/** The date for "YYYY-MM-DD", or null when the text is not a real calendar day (2026-02-30 is not). */
export function parseIso(text: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const d = utc(Number(m[1]), Number(m[2]), Number(m[3]));
  return isoOf(d) === `${m[1]}-${m[2]}-${m[3]}` ? d : null;
}
/** ISO text from what a person types: "2026-11-16", or day first with / . or - ("16/11/2026", "16.11.2026"). null when it is neither. */
export function readDate(text: string): string | null {
  const t = text.trim();
  if (parseIso(t)) return t;
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t);
  return m ? (parseIso(`${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`) ? `${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}` : null) : null;
}
export const addDays = (iso: string, n: number) => isoOf(utc(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), Number(iso.slice(8, 10)) + n));
/** Same day of the month `n` months on, held to the end of a shorter month (31 Jan + 1 month = 28 Feb). */
export function addMonths(iso: string, n: number): string {
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7));
  const first = utc(y, m + n, 1);
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return isoOf(utc(first.getUTCFullYear(), first.getUTCMonth() + 1, Math.min(Number(iso.slice(8, 10)), last)));
}
const monthOf = (iso: string) => iso.slice(0, 7);
const fmt = (iso: string, locale: string, o: Intl.DateTimeFormatOptions) => {
  try {
    return new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' }).format(parseIso(iso)!);
  } catch {
    return iso;
  }
};
/** Whole weeks covering a month, each seven ISO days from Monday or Sunday; days outside the month are null. */
export function weeksOf(month: string, first: 'mon' | 'sun'): (string | null)[][] {
  const [y, m] = month.split('-').map(Number) as [number, number];
  const start = utc(y, m, 1);
  const offset = (start.getUTCDay() - (first === 'mon' ? 1 : 0) + 7) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, i) => (i >= offset && i < offset + days ? `${month}-${pad(i - offset + 1)}` : null));
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

export interface CalendarProps {
  /** The chosen day, "YYYY-MM-DD", or "" for none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The month shown, "YYYY-MM". Defaults to the chosen day's month, then today's, then the month of `today`. */
  month?: string;
  onMonthChange?: (month: string) => void;
  /** The earliest and latest day that can be chosen. Other days are shown but cannot be picked. */
  min?: string;
  max?: string;
  isDisabled?: (iso: string) => boolean;
  /** Today, "YYYY-MM-DD". Marked with a ring and the word. Never read from the clock here, so it renders the same on the server. */
  today?: string;
  firstDay?: 'mon' | 'sun';
  locale?: string;
  /** Names the grid when there is no other label. */
  'aria-label'?: string;
  /** Move focus to the day when it mounts (a calendar opened from a button). */
  autoFocus?: boolean;
  /** Button names and the word added to today's name. Pass them translated. */
  labels?: { previous: string; next: string; today: string };
  className?: string;
}

/**
 * A month of days to choose from: the WAI-ARIA date picker grid. One day is the tab stop; arrows move by a day or a week, Home and End
 * to the start and end of the week, Page Up and Page Down by a month (with Shift, a year), Enter or Space chooses. The month is
 * announced when it changes, today is ringed and named, and days that cannot be chosen say so.
 */
export function Calendar({
  value, defaultValue = '', onValueChange, month, onMonthChange, min, max, isDisabled, today, firstDay = 'mon', locale = 'en', autoFocus, className, labels = { previous: 'Previous month', next: 'Next month', today: 'today' }, ...aria
}: CalendarProps) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const start = chosen && parseIso(chosen) ? chosen : today && parseIso(today) ? today : '2026-01-01';
  const [focused, setFocused] = useState(start);
  const [ownMonth, setOwnMonth] = useState(monthOf(start));
  const shown = month ?? ownMonth;
  const cells = useRef(new Map<string, HTMLButtonElement>());
  const [pending, setPending] = useState<string | null>(null);
  const weeks = useMemo(() => weeksOf(shown, firstDay), [shown, firstDay]);
  const blocked = (iso: string) => (min !== undefined && iso < min) || (max !== undefined && iso > max) || !!isDisabled?.(iso);
  const setMonth = (m: string) => {
    setOwnMonth(m);
    onMonthChange?.(m);
  };
  /** Moves the roving day (and the month, when it leaves the one shown), then focuses it once it is drawn. */
  const go = (iso: string) => {
    setFocused(iso);
    if (monthOf(iso) !== shown) setMonth(monthOf(iso));
    setPending(iso);
  };
  useEffect(() => {
    if (pending) cells.current.get(pending)?.focus();
    setPending(null);
  }, [pending, shown]);
  useEffect(() => {
    if (autoFocus) cells.current.get(focused)?.focus();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // The roving day must be in the month shown, or there is no tab stop.
  const stop = monthOf(focused) === shown ? focused : `${shown}-01`;
  const pick = (iso: string) => {
    if (blocked(iso)) return;
    setOwn(iso);
    onValueChange?.(iso);
  };
  const onKey = (e: KeyboardEvent) => {
    const dow = (parseIso(stop)!.getUTCDay() - (firstDay === 'mon' ? 1 : 0) + 7) % 7;
    const to: Record<string, string> = {
      ArrowLeft: addDays(stop, -1), ArrowRight: addDays(stop, 1), ArrowUp: addDays(stop, -7), ArrowDown: addDays(stop, 7),
      Home: addDays(stop, -dow), End: addDays(stop, 6 - dow),
      PageUp: addMonths(stop, e.shiftKey ? -12 : -1), PageDown: addMonths(stop, e.shiftKey ? 12 : 1),
    };
    if (to[e.key]) {
      e.preventDefault();
      go(to[e.key]!);
    }
  };
  const heading = fmt(`${shown}-01`, locale, { month: 'long', year: 'numeric' });
  const off = (parseIso(`${shown}-01`)!.getUTCDay() - (firstDay === 'mon' ? 1 : 0) + 7) % 7;
  const weekdayIso = Array.from({ length: 7 }, (_, i) => addDays(`${shown}-01`, i - off));
  const nav = (by: number, label: string, Icon: typeof ChevronLeft) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => setMonth(addMonths(`${shown}-01`, by).slice(0, 7))}
      className="inline-flex size-11 items-center justify-center rounded-kh text-kh-ink-2 hover:bg-kh-surface-2 hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus)"
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
  return (
    <div className={cn('w-fit max-w-full select-none', className)}>
      <div className="flex items-center justify-between gap-2">
        {nav(-1, labels.previous, ChevronLeft)}
        <h2 id={`${id}-h`} aria-live="polite" className="text-kh-small font-semibold">
          {heading}
        </h2>
        {nav(1, labels.next, ChevronRight)}
      </div>
      <table role="grid" aria-labelledby={aria['aria-label'] ? undefined : `${id}-h`} aria-label={aria['aria-label']} onKeyDown={onKey} className="mt-2 border-separate border-spacing-0.5 text-center">
        <thead>
          <tr>
            {weekdayIso.map((d, i) => (
              <th key={i} scope="col" abbr={fmt(d, locale, { weekday: 'long' })} className="size-11 text-kh-caption font-medium text-kh-muted">
                {fmt(d, locale, { weekday: 'short' })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, r) => (
            <tr key={r}>
              {week.map((iso, c) =>
                iso === null ? (
                  <td key={c} className="size-11" />
                ) : (
                  <td key={c} role="gridcell" aria-selected={iso === chosen} className="p-0">
                    <button
                      type="button"
                      ref={(el) => {
                        if (el) cells.current.set(iso, el);
                      }}
                      tabIndex={iso === stop ? 0 : -1}
                      aria-disabled={blocked(iso) || undefined}
                      aria-current={iso === today ? 'date' : undefined}
                      aria-label={`${fmt(iso, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${iso === today ? `, ${labels.today}` : ''}`}
                      onFocus={() => setFocused(iso)}
                      onClick={() => pick(iso)}
                      className={cn(
                        'inline-flex size-11 items-center justify-center rounded-kh text-kh-small tabular-nums',
                        'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus)',
                        iso === chosen ? 'bg-kh-ink font-semibold text-kh-on-ink' : 'text-kh-ink hover:bg-kh-surface-2',
                        iso === today && iso !== chosen && 'ring-2 ring-inset ring-kh-ink',
                        blocked(iso) && 'cursor-not-allowed text-kh-muted line-through hover:bg-transparent',
                      )}
                    >
                      {Number(iso.slice(8))}
                    </button>
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
