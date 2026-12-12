import { cn } from '../lib/utils';

export interface ProgressProps {
  /** Required: what is progressing ("Upload", "Profile completeness"). */
  label: string;
  /** 0 to `max`. Omit for an indeterminate bar: work is happening and the end is unknown. */
  value?: number;
  max?: number;
  /** Show the label and the percentage above the bar. */
  showValue?: boolean;
  className?: string;
}

/** A bar for a task with a known share done, on the native <progress> element, so the value is announced with no script. */
export function Progress({ label, value, max = 100, showValue, className }: ProgressProps) {
  const known = value !== undefined;
  const pct = known ? Math.round((Math.min(Math.max(value, 0), max) / max) * 100) : undefined;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {showValue && (
        <div className="flex items-baseline justify-between gap-3 text-kh-small">
          <span className="font-medium text-kh-ink" aria-hidden>{label}</span>
          <span className="text-kh-muted" aria-hidden>{known ? `${pct}%` : 'Working…'}</span>
        </div>
      )}
      <progress
        aria-label={label}
        value={known ? Math.min(Math.max(value, 0), max) : undefined}
        max={max}
        className={cn(
          'block h-2 w-full appearance-none overflow-hidden rounded-kh-pill border-0 bg-kh-surface-3 [color:var(--kh-accent)]',
          '[&::-webkit-progress-bar]:bg-kh-surface-3 [&::-webkit-progress-value]:rounded-kh-pill [&::-webkit-progress-value]:bg-kh-accent [&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-(--kh-dur)',
          '[&::-moz-progress-bar]:rounded-kh-pill [&::-moz-progress-bar]:bg-kh-accent',
          !known && 'animate-pulse bg-kh-accent/40 [&::-webkit-progress-bar]:bg-kh-accent/40',
        )}
      />
    </div>
  );
}
