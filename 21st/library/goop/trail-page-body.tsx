'use client';

// PageBody, a page template: what a page puts inside the frame's panel, and the one thing that decides how wide the
// page's content is. Three widths, the `variant` axis:
//   default  the panel's whole width, no gutter of its own — a table or a board (a Table takes the page gutter as tracks
//            of its grid, `gutter="page"`); the content is handed the height that is left, so a table can scroll its own
//            rows;
//   column   a column at most 640 px wide — a form's sections;
//   wide     a column at most 712 px wide — a reading page, an empty state.
// Where a column sits, the `align` axis: CENTRED (the default), its side space half of what is left, never closer than 22 px (column) or 24 px (wide) to the panel's sides; or at the
// page's START edge (`align="start"`), the page gutter (24 px) from the panel's start, where the list and record pages
// start, the column narrowing from its end. A column keeps its width however wide the window grows; a column and a wide body are as tall as their content.
// The body spaces what it holds: its children stand a section apart (32 px, the layout's section rhythm) by default, or
// as they come with `spaced={false}`; a page header keeps its own space under it (24 px under the picture and display
// looks, none under the divided bar in a full body, whose hairline heads the table under it). A full body asked for the
// page gutter (`gutter="page"`) keeps 24 px at its sides and 32 px under its last part, for parts with an edge of their
// own (a board, cards): the divided bar over them keeps a section (32 px) under its hairline, which still runs the
// panel's width. A column and a wide body keep the same 32 px under their last block; the full body with no gutter
// keeps none, as its parts run to the panel's foot (a column whose last part does, `className="pb-0"`).
// A conversation page is the full body with the page gutter and no section gap (`gutter="page" spaced={false}`): its
// content holder takes the height the panel leaves, so a thread that scrolls by itself (a MessageList, `grow`) fills
// what the reply box under it leaves, and the box stands at the body's foot, 32 px above the panel's, however long the
// thread; the frame keeps its panel the scroller below `wide` (`AppFrame scroll="panel"`), so a phone holds it there too.
// The body keeps no room at its top in any width: a page's first part brings the page's top edge (12 px under the top
// bar: a page header's own, `pageRoles.top` on anything else), so the thread, the first part, takes `pageRoles.top`.
// The gutters are the body's: a page writes no padding, margin or width round its content. The body is no scroller (the
// panel's body is the frame's one) and no landmark, paints nothing, and holds the same words at every window width. It
// does not need the frame: it is as right inside a dialog's body or a split view's pane. The root takes `className`,
// last.
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { LAYOUT } from '@/lib/goop/trail/layout';
import { cn } from '@/lib/goop/trail/utils';

/**
 * The body: fills its holder from side to side and grows down it; the gutters of the width it takes. A column and a
 * wide body end with a section (32 px) under their last block, the room the page gutter keeps at a page's foot, so on a
 * page that scrolls whole (a phone) the last block never stands on the window's foot; the full body is the one whose
 * parts run to the panel's foot (a table, a list, a board), and keeps none unless asked for the page gutter.
 */
export const pageBodyVariants = cva('flex flex-col grow w-full', {
  variants: {
    variant: {
      default: 'min-h-0',
      column: 'px-5.5 pb-8',
      wide: 'px-6 pb-8',
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The content holder: its children in a column, as wide as the width taken allows; a column's centred. Its children
 * stand a section apart (`spaced`): the margin under each but the last, given way to a child's own (a page header's).
 */
const pageBodyContentVariants = cva('flex flex-col w-full', {
  variants: {
    variant: {
      default: 'grow min-h-0',
      column: 'max-w-page-column mx-auto',
      wide: 'max-w-page-wide mx-auto',
    },
  },
  defaultVariants: { variant: 'default' },
});

/** The body's children a section apart (`rhythm.section`, 32 px): the margin under each but the last. */
const PAGE_BODY_SPACED = 'space-y-8';

/**
 * The layout's roles as class words — `inset` the page gutter at a panel's sides (24 px), `top` the top edge under the
 * top bar (12 px), `section` between sections (32 px), `block` between a column's blocks (16 px), `row` between a row's
 * controls (8 px). They are the glue a page
 * writes between the theme's parts (a row of its own, a stack of cards, a toolbar), so a page written with them follows
 * the theme: `inset` where every page's heading and first block start, `top` over a heading of the page's own,
 * `section` PageBody's own default, `block` for cards, a chart and its table, fields groups, `row` for buttons,
 * filters, a mark and its words. Use them with `flex` or `grid`: `<div className={cn('flex flex-col', pageRoles.block)}>`.
 */
export const pageRoles = Object.freeze({
  inset: LAYOUT.edge.sides,
  top: LAYOUT.edge.top,
  section: 'gap-8',
  block: LAYOUT.columns.stack,
  row: 'gap-2',
} as const);

/**
 * Where a column or a wide body sits, by `align` (a prop, not a variant axis): `center` uses the auto margins above; `start`
 * puts the body's sides on the page gutter (24 px, the list pages' edge) and the column at that edge, no auto margins.
 * The default body fills the panel either way.
 */
const PAGE_BODY_AT_START = { body: LAYOUT.edge.sides, content: 'mx-0' } as const;

/**
 * The full body's gutter, by `gutter` (a prop, as a Table's): none (the default, for a part that spans the panel and
 * brings its own, a Table's gutter tracks), or `page`, the page gutter (24 px) at the panel's sides and a section
 * (32 px) under the last part, round parts with an edge of their own (a board, a card). A divided header over it keeps
 * a section under its hairline, and its hairline still runs the panel's width.
 */
const PAGE_BODY_GUTTER = { none: '', page: cn(LAYOUT.edge.sides, 'pb-8') } as const;

/**
 * A page's body: `<PageBody variant="column">…</PageBody>` inside the frame's panel. `default` (the default): the
 * panel's whole width; `column`: 640 px; `wide`: 712 px — centred, or at the page's start edge with `align="start"`.
 * @compose
 * The default body has no gutter: its parts bring their own (a Table `gutter="page"`, a `divided` PageHeader its
 * sides). Under a divided header, a part with an edge of its own (a WeekBoard, a Card, a grid of cards) takes the body's
 * `gutter="page"`, never a padded `div`; a Table there takes no gutter of its own. The default body keeps no room at
 * its foot; a column and a wide body end with a section under their last block (`className="pb-0"` where that block
 * runs to the foot). Anything else in a body with no gutter (a default PageHeader, words) goes in a `div` with
 * `className="px-6"`, or the page takes `column` or `wide`. A form or a reading page sits centred; `align="start"` only
 * where it must start on the list pages' edge. Write no margin between its children (`spaced={false}` where a holder of
 * your own spaces them); your own glue takes `pageRoles`, never a spacing step of its own. A conversation:
 * `<PageBody gutter="page" spaced={false}>`, a MessageList with `inset={false}` and the classes `grow` and
 * `pageRoles.top`, then the Composer, in `<AppFrame scroll="panel">`. The thread fills what the box leaves and scrolls
 * by itself; never a column or a wide body round it, nor a height of your own.
 */
export function PageBody({
  variant,
  align = 'center',
  gutter = 'none',
  spaced = true,
  className,
  children,
  ...props
}: ComponentProps<'div'> &
  VariantProps<typeof pageBodyVariants> & {
    /**
     * Where a column or a wide body sits: centred (`center`), or on the list pages' start edge, 24 px in (`start`).
     * The default body fills its holder either way.
     */
    align?: 'center' | 'start';
    /**
     * The full body's gutter: none (`none`, the default: a Table brings its own, `gutter="page"`, and its rows run to
     * the panel's foot), or the page gutter (`page`: 24 px at the panel's sides and 32 px under the last part) round
     * parts with an edge of their own, a board or cards, which then keep a section's space under a divided header's
     * hairline. A column or a wide body keeps its own gutter, and the same 32 px under its last block, either way.
     */
    gutter?: 'none' | 'page';
    /**
     * Whether the body's children stand a section (32 px) apart, or as they come (`false`, where a holder of your own
     * spaces them). A page header keeps its own space under it either way.
     */
    spaced?: boolean;
  }) {
  const width = variant ?? 'default';
  const atStart = align === 'start' && width !== 'default';
  const sides = width === 'default' ? gutter : 'none';
  return (
    <div
      data-slot="page-body"
      data-variant={width}
      data-gutter={sides}
      className={cn(
        pageBodyVariants({ variant: width }),
        atStart && PAGE_BODY_AT_START.body,
        PAGE_BODY_GUTTER[sides],
        className,
      )}
      {...props}
    >
      <div
        data-slot="page-body-content"
        className={cn(
          pageBodyContentVariants({ variant: width }),
          spaced && PAGE_BODY_SPACED,
          atStart && PAGE_BODY_AT_START.content,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/** The props `PageBody` takes, by name. */
export type PageBodyProps = ComponentProps<typeof PageBody>;
