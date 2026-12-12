import { Fragment } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { safeHref } from './button';

export interface BreadcrumbItem {
  label: string;
  /** Omit on the last item: it is the current page. */
  href?: string;
}

/** The path to the current page. The last item is the page itself (aria-current) and is not a link. */
export function Breadcrumb({ items, label = 'Breadcrumb', className }: { items: BreadcrumbItem[]; label?: string; className?: string }) {
  return (
    <nav aria-label={label} className={className}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-kh-small text-kh-muted">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={`${i}-${it.label}`}>
              <li className="inline-flex min-w-0 items-center">
                {last || !it.href ? (
                  <span aria-current={last ? 'page' : undefined} className={cn('truncate', last && 'font-medium text-kh-ink')}>{it.label}</span>
                ) : (
                  <a
                    href={safeHref(it.href)}
                    className="inline-flex min-h-6 items-center truncate rounded-kh-sm px-0.5 underline-offset-4 hover:text-kh-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--kh-focus)"
                  >
                    {it.label}
                  </a>
                )}
              </li>
              {!last && (
                <li aria-hidden role="presentation" className="inline-flex text-kh-line-strong">
                  <ChevronRight className="size-3.5" />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
