import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

/** open: not started (a ring). active: under way. attention: waits on the reader (a halo). done: finished, quiet. warning and
 *  danger: late, failed. The app maps its own statuses to these; the label says the status in the app's words. */
export type StatusDotTone = 'open' | 'active' | 'attention' | 'done' | 'warning' | 'danger';

const DOT: Record<StatusDotTone, string> = {
  open: 'border-[1.5px] border-kh-muted', // line-strong vanished on the dark canvas
  active: 'bg-kh-accent',
  attention: 'bg-kh-accent ring-2 ring-kh-accent/25',
  done: 'bg-kh-ink-2/40',
  warning: 'bg-kh-warning',
  danger: 'bg-kh-danger',
};
const TEXT: Record<StatusDotTone, string> = {
  open: 'text-kh-muted', active: 'text-kh-accent-ink', attention: 'text-kh-accent-ink', done: 'text-kh-muted', warning: 'text-kh-warning', danger: 'text-kh-danger',
};

/** A status as a dot and a word, for rows, cards and lists where a Badge would be too loud. hideLabel keeps the word for screen
 *  readers only (a dense table beside a column heading). */
export function StatusDot({ tone = 'open', children, hideLabel, className }: { tone?: StatusDotTone; children: ReactNode; hideLabel?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-1.5 text-kh-small', TEXT[tone], className)}>
      <span aria-hidden className={cn('size-2 shrink-0 rounded-full', DOT[tone])} />
      <span className={hideLabel ? 'sr-only' : 'min-w-0 truncate'}>{children}</span>
    </span>
  );
}
