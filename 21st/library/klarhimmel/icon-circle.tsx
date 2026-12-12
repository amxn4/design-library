import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

/** A round tile behind a settings or feature icon (Felix 10-27 22:0x on Klar Agent's settings, "use blue for the icon bg … update
 *  design system"): 40 px with a 20 px icon. tone="brand" is Klarhimmel's blue whatever the theme (theme CSS .kh-icon-circle), so it
 *  stays blue under an organisation's theme, where a dark accent made the soft accent read grey; tone="accent" follows the theme.
 *  Decoration: the row's own text names it. */
export function IconCircle({ icon, tone = 'brand', className }: { icon: ReactNode; tone?: 'brand' | 'accent'; className?: string }) {
  return (
    <span aria-hidden className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-full [&>svg]:size-5', tone === 'brand' ? 'kh-icon-circle' : 'bg-kh-accent-fill text-kh-accent-fg', className)}>
      {icon}
    </span>
  );
}
