// Date arithmetic for the scheduling blocks. Pure functions on ISO text ("2026-11-16", "2026-11"): no clock, no time zone,
// so a block renders the same everywhere and the same on the server. "Today" is a prop, never `new Date()`.

export interface DayCell { iso: string; day: number; inMonth: boolean }

const pad = (n: number) => String(n).padStart(2, '0');
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const isoOf = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

/** [year, month] from "YYYY-MM"; null when it is not one. */
export function parseMonth(text: string): [number, number] | null {
  const m = /^(\d{4})-(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? [Number(m[1]), month] : null;
}

/** The month before or after "YYYY-MM". */
export function shiftMonth(month: string, by: number): string {
  const [y, m] = parseMonth(month) ?? [1970, 1];
  const d = utc(y, m + by, 1);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}

/** Whole weeks covering the month, each a row of seven cells starting on Monday or Sunday. */
export function monthGrid(month: string, first: 'mon' | 'sun'): DayCell[][] {
  const [y, m] = parseMonth(month) ?? [1970, 1];
  const start = utc(y, m, 1);
  const offset = (start.getUTCDay() - (first === 'mon' ? 1 : 0) + 7) % 7;
  const total = Math.ceil((offset + new Date(Date.UTC(y, m, 0)).getUTCDate()) / 7) * 7;
  const cells: DayCell[] = Array.from({ length: total }, (_, i) => {
    const d = utc(y, m, 1 - offset + i);
    return { iso: isoOf(d), day: d.getUTCDate(), inMonth: d.getUTCMonth() === m - 1 };
  });
  return Array.from({ length: total / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** "November 2026" for "2026-11", in the given language. */
export function monthName(month: string, locale: string): string {
  const [y, m] = parseMonth(month) ?? [1970, 1];
  try {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(y, m, 1));
  } catch {
    return month;
  }
}

/** "Monday 16 November 2026" for "2026-11-16". */
export function dayName(iso: string, locale: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(Number(m[1]), Number(m[2]), Number(m[3])));
  } catch {
    return iso;
  }
}

/** Orders events by their date and then their time, both read as numbers ("2026-11-9" before "2026-11-10"; "9:00" before "10:00"). */
export function byWhen<T extends { date: string; time?: string }>(events: T[]): T[] {
  const mins = (t?: string) => {
    const m = /(\d{1,2})[:.](\d{2})/.exec(t ?? '');
    return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
  };
  const day = (d: string) => d.split('-').map(Number);
  const cmp = (a: number[], b: number[]) => (a[0]! - b[0]!) || (a[1]! - b[1]!) || (a[2]! - b[2]!);
  return [...events].sort((a, b) => cmp(day(a.date), day(b.date)) || mins(a.time) - mins(b.time));
}
