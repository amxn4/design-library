import { cn } from '../lib/utils';

/** A pulsing placeholder. Size it with width and height classes. It is hidden from assistive tech; announce loading once, around the group. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('block animate-pulse rounded-kh bg-kh-line motion-reduce:animate-none', className)} />;
}

/** A paragraph of skeleton lines; the last is shorter, like real text. Announces `label` once. */
export function SkeletonText({ lines = 3, label = 'Loading', className }: { lines?: number; label?: string; className?: string }) {
  return (
    <span role="status" aria-label={label} className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn('h-3.5 rounded-kh-pill', i === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </span>
  );
}
