import { cn } from '../lib/utils';

export interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  /** Purely visual by default (hidden from assistive tech). Set false when the rule marks a real change of topic. */
  decorative?: boolean;
  className?: string;
}

/** A hairline between groups. A vertical one needs a parent with a height (a flex row works). */
export function Separator({ orientation = 'horizontal', decorative = true, className }: SeparatorProps) {
  return (
    <div
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative || orientation === 'horizontal' ? undefined : 'vertical'}
      data-orientation={orientation}
      className={cn('shrink-0 bg-kh-line', orientation === 'horizontal' ? 'h-px w-full' : 'w-px self-stretch', className)}
    />
  );
}
