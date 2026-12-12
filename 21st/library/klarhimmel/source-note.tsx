import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { cn } from '../lib/utils';

/** Provenance stays beside the data; a cached copy never claims to be live. */
export function SourceNote({ source, children, className }: { source: ReactNode; children?: ReactNode; className?: string }) {
  return <div role="note" className={cn('flex items-start gap-2 rounded-kh border border-kh-line bg-kh-surface-2 px-4 py-3 text-kh-small text-kh-muted', className)}>
    <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
    <div className="min-w-0 [overflow-wrap:anywhere]"><span className="font-medium text-kh-ink">{source}</span>{children && <div className="mt-1">{children}</div>}</div>
  </div>;
}
