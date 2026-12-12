import { klarhimmelMark } from '../theme/brand';
import { cn } from '../lib/utils';

/** Klarhimmel's own mark for an app shell's header (/ws, the builder, Klar Agent): the brand navy in light, the ink in dark
 *  (theme CSS .kh-klarhimmel-mark), hidden from assistive tech since the name beside it says it. Size it with className.
 *  tone="current" drops the brand colour so the mark takes its parent's text colour, as on a filled tile (Klar Portal's agent face). */
export function KlarhimmelMark({ className, tone = 'brand' }: { className?: string; tone?: 'brand' | 'current' }) {
  return (
    <svg viewBox={klarhimmelMark.viewBox} aria-hidden fill="currentColor" className={cn(tone === 'brand' && 'kh-klarhimmel-mark', 'size-6 shrink-0', className)}>
      {klarhimmelMark.paths.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
