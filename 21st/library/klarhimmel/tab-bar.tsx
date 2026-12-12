import type { ComponentType, ReactNode } from 'react';
import { cn } from '../lib/utils';

export interface TabBarItem {
  href: string;
  label: string;
  icon: ComponentType<{ 'aria-hidden'?: boolean; className?: string }>;
  current?: boolean;
}

// Class names, not an inline style: server-rendered HTML carries no style attributes (CSP style-src self).
const COLS = ['', '', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5'];

const plainLink = ({ href, className, children, current }: { href: string; className: string; children: ReactNode; current?: boolean }) => (
  <a href={href} aria-current={current ? 'page' : undefined} className={className}>{children}</a>
);

/**
 * An app's main places as a bar fixed to the foot of a phone screen (three to five), beside a Sidebar that takes over from @4xl
 * of the host's container. Icon over a word; the current place in the accent ink with aria-current. The host leaves room at the
 * foot of its main (pb-28 covers the bar and the safe area). link renders each tab, for a router's Link.
 */
export function TabBar({ items, label = 'Main', link = plainLink, className }: {
  items: TabBarItem[];
  label?: string;
  link?: (props: { href: string; className: string; children: ReactNode; current?: boolean }) => ReactNode;
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn('fixed inset-x-0 bottom-0 z-30 grid border-t border-kh-line bg-kh-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur @4xl:hidden', COLS[Math.min(Math.max(items.length, 2), 5)], className)}
    >
      {items.map(({ href, label: name, icon: Icon, current }) => (
        <span key={href} className="contents">
          {link({
            href,
            current,
            className: cn(
              'flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-kh-caption transition-colors duration-(--kh-dur) active:bg-kh-surface-2',
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus)',
              current ? 'font-medium text-kh-accent-ink' : 'text-kh-muted',
            ),
            children: <><Icon aria-hidden className="size-5" /><span className="max-w-full truncate">{name}</span></>,
          })}
        </span>
      ))}
    </nav>
  );
}
