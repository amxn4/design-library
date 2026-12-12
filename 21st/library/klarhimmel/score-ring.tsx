import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

/** A bounded score, not progress. null means unassessed; zero is a real score. */
export function ScoreRing({ value, label, unavailable = 'Not assessed', className }: {
  value: number | null; label: ReactNode; unavailable?: ReactNode; className?: string;
}) {
  const score = value === null || !Number.isFinite(value) ? null : Math.round(Math.max(0, Math.min(100, value)));
  return (
    <figure className={cn('m-0 inline-flex flex-col items-center gap-3 text-kh-ink', className)}>
      <div className="relative size-32 shrink-0" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" fill="none">
          <circle cx="60" cy="60" r="50" strokeWidth="8" className="stroke-kh-line" />
          {score !== null && <circle cx="60" cy="60" r="50" strokeWidth="8" pathLength="100" strokeDasharray={`${score} 100`} strokeLinecap={score === 0 ? 'butt' : 'round'} className="stroke-kh-accent" />}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-kh-mono text-kh-title font-semibold tabular-nums">{score ?? '—'}</span>
      </div>
      <figcaption className="text-center text-kh-small">
        <span className="block font-medium">{label}</span>
        <span className="block text-kh-muted">{score === null ? unavailable : `${score} / 100`}</span>
      </figcaption>
    </figure>
  );
}
