'use client';

// CardList: the short list of rows inside an outline Card (recent items, what is due, the members), under its
// CardHeader or a CardContent. Its rows are the theme's Item rows drawn on `li`s, edge to edge, their words and their
// hairlines on the card's inset; with no row it shows the theme's Empty row (its words and its action), or nothing. The
// card draws the frame round it (card.tsx); the rows, their links and controls are the caller's.
import { Children, type ComponentProps, type ReactNode } from 'react';
import { CardGutter } from '@/lib/goop/trail/card-gutter';
import { cn } from '@/lib/goop/trail/utils';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/goop/trail/empty';
import { ItemGroup } from '@/components/ui/goop/trail/item';

/** The words of a CardList with no rows: data, so a page rendered on the server may pass them (and an action). */
export type CardListEmpty = {
  /** The few words saying there is nothing here. */
  title: string;
  /** A line under them. */
  description?: string;
  /** The row's action at its end (the theme's quiet Button), as the theme's Empty row draws it. */
  action?: ReactNode;
};

/**
 * The rows: each a frameless Item (`variant="default"`), edge to edge; a row after a part above it (a CardHeader, a
 * CardContent) takes square top corners, a row before a part under it square foot corners. Their hairlines start where
 * their words start, at the card's inset at every width (16 px; at or below 640 px 10 px, where the rows' words are):
 * on every row but the last, which draws none — a pseudo element given to the last row would stand in its flex row as
 * an item, a gap wide, and push its end 8 px in. A column whose rows share any height it is given beyond theirs: drawn
 * as tall as a taller neighbour (an overview pair's `stretch`), its rows grow alike, their words centred and their
 * hairlines evenly spaced, never an empty band under the last row; at its own height nothing moves.
 */
const CARD_LIST = [
  'flex min-w-0 flex-col *:grow',
  '[&:not(:first-child)>[data-slot=item]:first-child]:rounded-t-none',
  '[&:not(:last-child)>[data-slot=item]:last-child]:rounded-b-none',
  'max-narrow:[&>[data-slot=item][data-variant=default]:not(:last-child)]:after:inset-x-2.5',
].join(' ');

/**
 * A short list of rows inside an outline card, for what is recent, due or shared; for a long list use a page's list or
 * a Table.
 * The outline card's list of rows, a `ul`: each row the theme's Item drawn on an `li` (`Item asChild` round it; a
 * whole row as a link, `ItemOverlay asChild` round the caller's `a` inside it), edge to edge, the rows' words and
 * hairlines on the card's inset, the card adding no padding above or below them. Its rows that answer a press (a link, a
 * button or a control in them) share ONE hover wash that glides from row to row (the theme's ItemGroup, in each row's
 * own grey and corners); a row that answers none stays still. With no row and `empty`, the list
 * holds one item, the theme's Empty row (its words, and its action's box ending on the card's inset, as a header's
 * action does); with no row and no `empty` it draws
 * nothing.
 * @compose
 * Put it straight in a `Card variant="outline"`, after its CardHeader (and a CardContent, when the card has words of
 * its own), never in a CardContent or a padded `div`: it takes the card's inset by itself. Each row is an
 * `Item asChild` round an `li`, its ItemContent (ItemTitle, ItemDescription) and its ItemActions; a whole row as a
 * link, an `ItemOverlay asChild` round the caller's `a`. Give it an `aria-label` (the card's title) and its `empty`
 * words. A settings card's rows are Fields, not Items: no CardList there. Over about eight rows it is a page's list,
 * not a card's.
 */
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
      <ItemGroup {...{ asChild: true }}>
        <ul
          // biome-ignore lint/a11y/noRedundantRoles: a list styled bare loses its list role in one browser
          role="list"
          data-slot="card-list"
          data-empty={hasRows ? undefined : ''}
          className={cn(CARD_LIST, className)}
          {...props}
        >
          {hasRows ? (
            children
          ) : (
            <li data-slot="card-list-empty" className="flex min-w-0">
              {/* the Empty row without a frame of its own: the card round it is the frame */}
              <Empty variant="outline" className="bg-transparent shadow-none ring-0 dark:ring-0">
                <EmptyHeader>
                  <EmptyTitle>{empty?.title}</EmptyTitle>
                  {empty?.description === undefined ? null : <EmptyDescription>{empty.description}</EmptyDescription>}
                </EmptyHeader>
                {/* the action's box ends on the card's inset, as a CardHeader's action does (not the Empty row's 6 px reach) */}
                {empty?.action === undefined ? null : <EmptyContent className="me-0">{empty.action}</EmptyContent>}
              </Empty>
            </li>
          )}
        </ul>
      </ItemGroup>
    </CardGutter>
  );
}

/** The props `CardList` takes, by name. */
export type CardListProps = ComponentProps<typeof CardList>;
