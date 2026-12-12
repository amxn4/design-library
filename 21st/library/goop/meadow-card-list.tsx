'use client';

import { Children, type ComponentProps, type ReactNode } from 'react';
import { CardGutter } from '@/lib/goop/meadow/card-gutter';
import { cn } from '@/lib/goop/meadow/utils';

/** The words of a CardList with no rows: data, so a page rendered on the server may pass them (and an action). */
export type CardListEmpty = {
  /** The few words saying there is nothing here. */
  title: string;
  /** A line under them. */
  description?: string;
  /** The row's action at its end (the theme's quiet Button). */
  action?: ReactNode;
};

/**
 * What the list draws as one of the panel's parts, as the card's CardContent does (card.tsx): a divider above it after
 * another part; the frame's corners where it is the card's first or last part (a row's wash keeps them).
 */
const PART = ['min-w-0 border-border', 'not-first:border-t first:rounded-t-xl last:rounded-b-xl'].join(' ');

const CARD_LIST = [
  'flex flex-col',
  '*:flex *:min-w-0 *:items-start *:gap-2.5 *:px-3 *:pe-6.5 *:pt-3 *:border-border',
  '[&>*>[data-slot=card-text]]:grow [&>*>[data-slot=card-text]]:pb-3 [&>*>[data-slot=card-text]]:border-border',
  '[&>*:not(:last-child)>[data-slot=card-text]]:border-b',
  '[&>*:not(:has(>[data-slot=card-text]))]:pb-3 [&>*:not(:last-child,:has(>[data-slot=card-text]))]:border-b',
  // The empty row's words and its action centred on each other.
  '*:data-[slot=card-list-empty]:items-center',
  '*:first:rounded-t-[inherit] *:last:rounded-b-[inherit]',
  '*:not-first:rounded-t-none *:not-last:rounded-b-none',
  '[&>[data-slot=item]]:text-card-foreground',
  '[&>[data-slot=item]:not(:has(>[data-slot=item-media]))]:ps-3',
  '[&>[data-slot=item]]:pt-3',
  '*:transition-[background-color] *:motion-hover',
  '*:has-[a,button,input,textarea,select]:hover:bg-background/80',
  'dark:*:has-[a,button,input,textarea,select]:hover:bg-secondary/30',
].join(' ');

export function CardList({
  empty,
  className,
  children,
  ...props
}: ComponentProps<'ul'> & {
  /** The words shown in one row when the list holds no row. */
  empty?: CardListEmpty;
}) {
  const hasRows = Children.toArray(children).length > 0;
  if (!hasRows && empty === undefined) return null;
  return (
    // a dialog a row opens holds a table on the dialog's own inset, never the card's gutter
    <CardGutter value={undefined}>
      <ul
        // biome-ignore lint/a11y/noRedundantRoles: a list styled bare loses its list role in one browser
        role="list"
        data-slot="card-list"
        data-empty={hasRows ? undefined : ''}
        className={cn(PART, CARD_LIST, className)}
        {...props}
      >
        {hasRows ? (
          children
        ) : (
          <li data-slot="card-list-empty">
            <span className="flex min-w-0 grow flex-col gap-0.5">
              <span className="text-lg leading-4.5 font-medium">{empty?.title}</span>
              {empty?.description === undefined ? null : (
                <span className="text-sm leading-3.75 text-muted-foreground">{empty.description}</span>
              )}
            </span>
            {empty?.action === undefined ? null : <span className="flex shrink-0 items-center">{empty.action}</span>}
          </li>
        )}
      </ul>
    </CardGutter>
  );
}

/** The props `CardList` takes, by name. */
export type CardListProps = ComponentProps<typeof CardList>;
