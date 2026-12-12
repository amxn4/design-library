import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { safeHref } from './button';

function pageNumber(value: number): number {
  return Number.isFinite(value) ? Math.max(1, Math.floor(value)) : 1;
}

function currentPage(page: number, total: number): number {
  return Math.min(pageNumber(page), total);
}

/** The page numbers to show: always the first and last, `siblings` either side of the current one, "…" for the gaps. */
export function pageRange(page: number, count: number, siblings = 1): (number | 'gap')[] {
  const total = pageNumber(count);
  const cur = currentPage(page, total);
  siblings = Number.isFinite(siblings) ? Math.max(0, Math.floor(siblings)) : 1;
  if (total <= siblings * 2 + 5) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = new Set([1, total]);
  for (let i = Math.max(1, cur - siblings); i <= Math.min(total, cur + siblings); i++) keep.add(i);
  // A single hidden page is shown rather than replaced by "…".
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | 'gap')[] = [];
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && n - prev === 2) out.push(prev + 1);
    else if (prev !== undefined && n - prev > 2) out.push('gap');
    out.push(n);
  });
  return out;
}

export interface PaginationProps {
  /** Rounded down and clamped to the available pages; non-finite values use page 1. */
  page: number;
  /** Rounded down with a minimum of 1; non-finite values use 1. */
  pageCount: number;
  /** Buttons mode: called with the new page. */
  onPageChange?: (page: number) => void;
  /** Links mode: the URL of a page. Use this when each page is its own address (it works without script). */
  href?: (page: number) => string;
  /** Whole, non-negative adjacent pages; non-finite values use the default of 1. */
  siblings?: number;
  label?: string;
  className?: string;
}

const cell =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-kh px-3 text-kh-small font-medium text-kh-ink-2 no-underline transition-colors duration-(--kh-dur) ' +
  'hover:bg-kh-surface-2 hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--kh-focus)';

/** Page navigation. The current page carries aria-current="page"; Previous and Next stay as disabled buttons at the ends. */
export function Pagination({ page, pageCount, onPageChange, href, siblings = 1, label = 'Pagination', className }: PaginationProps) {
  const total = pageNumber(pageCount);
  const cur = currentPage(page, total);
  const item = (n: number, content: React.ReactNode, name: string, current = false, extra?: string) => {
    const cls = cn(cell, current && 'border border-kh-ink bg-kh-surface text-kh-ink', extra);
    return href ? (
      <a href={safeHref(href(n))} aria-label={name} aria-current={current ? 'page' : undefined} className={cls}>{content}</a>
    ) : (
      <button type="button" aria-label={name} aria-current={current ? 'page' : undefined} onClick={() => onPageChange?.(n)} className={cls}>{content}</button>
    );
  };
  // An unavailable Previous or Next stays in the tree as a disabled button, so assistive tech still knows it exists.
  const edge = (text: string, icon: React.ReactNode, target: number, enabled: boolean, end: boolean) =>
    enabled ? (
      item(target, end ? <>{text}{icon}</> : <>{icon}{text}</>, text)
    ) : (
      <button type="button" disabled className={cn(cell, 'cursor-not-allowed text-kh-muted hover:bg-transparent hover:text-kh-muted')}>{end ? <>{text}{icon}</> : <>{icon}{text}</>}</button>
    );
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-1">
        <li>{edge('Previous', <ChevronLeft aria-hidden className="size-4" />, cur - 1, cur > 1, false)}</li>
        {pageRange(cur, total, siblings).map((n, i) =>
          n === 'gap' ? (
            <li key={`gap-${i}`} aria-hidden className="inline-flex min-h-11 min-w-8 items-center justify-center text-kh-muted">…</li>
          ) : (
            <li key={n}>{item(n, n, `Page ${n}`, n === cur)}</li>
          ),
        )}
        <li>{edge('Next', <ChevronRight aria-hidden className="size-4" />, cur + 1, cur < total, true)}</li>
      </ul>
    </nav>
  );
}
