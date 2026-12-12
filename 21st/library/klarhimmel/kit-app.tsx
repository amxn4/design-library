// Pieces shared by the App UI blocks (settings, data, dashboard, onboarding, billing).
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { useEditing } from './kit';

/** The framed surface every App UI block draws its screen on. */
export function AppPanel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('rounded-kh-xl border border-kh-line bg-kh-surface shadow-kh-1', className)}>{children}</div>;
}

/**
 * Copy that belongs to one state of a block (a saved note, an error, an empty message). It stays in the DOM, hidden,
 * while another state shows, so every string is reachable; in the canvas editor all states show so each can be edited.
 */
export function StateSlot({ show, className, children }: { show: boolean; className?: string; children: ReactNode }) {
  const editing = useEditing();
  return (
    <div hidden={!show && !editing} className={className}>
      {children}
    </div>
  );
}

/** Inline copy for one of two or more variants of a label (Show / Hide): the other stays in the DOM, hidden, so every string is reachable and editable in the canvas. */
export function Swap({ show, children }: { show: boolean; children: ReactNode }) {
  const editing = useEditing();
  return <span hidden={!show && !editing}>{children}</span>;
}

// ---------- State that follows props ----------

/**
 * Local state that starts from `initial` and starts over when `initial` changes (compared by value). A block keeps its own
 * UI state (an open group, a ticked step) but must still obey its props after mount: the props panel, a host re-rendering
 * with new data, and the "States" previews all change props while the block stays mounted.
 */
export function useSynced<T>(initial: T, resetOn?: unknown): [T, (v: T | ((prev: T) => T)) => void] {
  const key = JSON.stringify([initial, resetOn ?? null]); // `resetOn`: other props that should also start the state over
  const [box, setBox] = useState({ key, value: initial });
  if (box.key !== key) setBox({ key, value: initial }); // adjust during render: no stale frame, no effect
  const value = box.key === key ? box.value : initial;
  const set = useCallback((v: T | ((prev: T) => T)) => setBox((b) => ({ key: b.key, value: typeof v === 'function' ? (v as (p: T) => T)(b.value) : v })), []);
  return [value, set];
}

// ---------- Typed values from display text ----------

/**
 * A number from the text people write: "12 000 kr", "1,840", "1 840", "1.840,50", "-5", "4.5k" is not one (null).
 * A lone separator followed by exactly three digits is a thousands separator; otherwise it is the decimal point.
 * Text with no digits (Unlimited, none) is null.
 */
export function parseAmount(text: string): number | null {
  const t = text.replace(/[\u2212\u2012\u2013]/g, '-');
  const m = t.replace(/[\u00a0\u202f\s']/g, '').match(/\d[\d.,]*/);
  if (!m) return null;
  if (/\d[.,]?\d*\s?[kKmM](?![a-zA-Z])/.test(t)) return null; // "4.5k": a shorthand we will not guess at
  const neg = /^[^\d]*-\s?\d/.test(t);
  let n = m[0].replace(/[.,]$/, '');
  const dots = (n.match(/\./g) ?? []).length;
  const commas = (n.match(/,/g) ?? []).length;
  if (dots && commas) {
    const dec = n.lastIndexOf('.') > n.lastIndexOf(',') ? '.' : ',';
    n = n.replace(dec === '.' ? /,/g : /\./g, '').replace(dec, '.');
  } else if (dots > 1 || commas > 1) n = n.replace(/[.,]/g, '');
  else if (dots + commas === 1) {
    const sep = dots ? '.' : ',';
    const [head = '', tail = ''] = n.split(sep);
    n = tail.length === 3 && head.length <= 3 && head !== '0' ? head + tail : `${head}.${tail}`;
  }
  const v = Number(n);
  if (!Number.isFinite(v)) return null;
  return neg ? -v : v;
}

const MONTHS: Record<string, number> = {};
['jan', 'feb', 'mar', 'apr', 'may|maj', 'jun', 'jul', 'aug', 'sep', 'oct|okt', 'nov', 'dec'].forEach((m, i) => m.split('|').forEach((x) => (MONTHS[x] = i + 1)));

/** A sortable number from a date written as "2026-06-12", "12 Jun", "30 May 2026" or "12 juni" (no year sorts by month then day); null if it is not a date. */
export function parseDate(text: string): number | null {
  const iso = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return Number(iso[1]) * 10000 + Number(iso[2]) * 100 + Number(iso[3]);
  const m = text.match(/(\d{1,2})\.?\s+([A-Za-zåäöÅÄÖ]{3,})\.?(?:,?\s+(\d{4}))?/);
  if (!m) return null;
  const month = MONTHS[m[2]!.slice(0, 3).toLowerCase()];
  if (!month) return null;
  return (m[3] ? Number(m[3]) : 2000) * 10000 + month * 100 + Number(m[1]);
}

export type SortKind = 'text' | 'number' | 'date';

/** Orders two cells of one column by what they mean. `key` is the machine value when the row has one; empty or unparsable cells go last. */
export function compareCells(kind: SortKind, a: { text: string; key?: string }, b: { text: string; key?: string }, locale = 'sv'): number {
  const pick = (c: { text: string; key?: string }) => (kind === 'number' ? parseAmount(c.key || c.text) : kind === 'date' ? parseDate(c.key || c.text) : null);
  if (kind !== 'text') {
    const x = pick(a);
    const y = pick(b);
    if (x !== null && y !== null) return x - y;
    if (x !== null) return -1;
    if (y !== null) return 1;
  }
  return new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }).compare(a.key || a.text, b.key || b.text);
}

/** 47100 -> "47 100". Deterministic (no locale), so a server and a browser print the same. */
export const groupThousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ---------- A scroll region that shows there is more ----------

/**
 * A sideways-scrolling region (focusable, named) with a fade at each edge that has more to scroll to, and a caption that
 * appears while anything is cut off. The page itself never scrolls sideways.
 */
export function ScrollRegion({ label, hint, hintText, children, className, innerClassName }: { label: string; hint: ReactNode; /** The hint's text, when the block can leave it empty: an empty hint draws nothing, not a ruled empty line. */ hintText?: string; children: ReactNode; className?: string; /** Extra classes on the scrolling element, e.g. a max height so a sticky header works inside it. */ innerClassName?: string }) {
  const editing = useEditing();
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: false, end: false });
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft > 1;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);
  useEffect(() => {
    measure();
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [measure]);
  return (
    <div className={cn('relative', className)}>
      <div ref={ref} onScroll={measure} role="region" aria-label={label} tabIndex={0} className={cn('relative overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus)', innerClassName)}>
        {children}
      </div>
      <span aria-hidden className={cn('pointer-events-none absolute inset-y-0 left-0 w-8 bg-linear-to-r from-kh-surface to-transparent', !edge.start && 'hidden')} />
      <span aria-hidden className={cn('pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-kh-surface to-transparent', !edge.end && 'hidden')} />
      {(hintText === undefined || hintText !== '' || editing) && (
        <p hidden={!edge.start && !edge.end && !editing} className="border-t border-kh-line px-4 py-2 text-kh-caption text-kh-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
