'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { LAYOUT } from '@/lib/goop/meadow/layout';
import { cn } from '@/lib/goop/meadow/utils';

/**
 * The reading column's frame, a column's and a wide body's alike: the page gutter at the sides (`gutter.page`), the
 * page's top edge (`gutter.top`), a section (`rhythm.section`, 32 px) under the last block.
 */
const PAGE_BODY_READING = cn(LAYOUT.edge.sides, LAYOUT.edge.top, 'pb-8');

/**
 * The body: fills its holder from side to side and grows down it; the gutters of the width it takes. The full body
 * keeps none, its parts running to the page's foot (a calendar, a table, a board), unless asked for the page gutter.
 */
export const pageBodyVariants = cva('flex flex-col grow w-full', {
  variants: {
    variant: {
      default: 'min-h-0',
      column: PAGE_BODY_READING,
      wide: PAGE_BODY_READING,
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The content holder: its children in a column, as wide as the width taken allows; a column's held to the reading
 * measure (`pageWidth.flowMeasure`, 716 px) and centred, its first part's own top margin giving way to the top edge.
 */
const pageBodyContentVariants = cva('flex flex-col w-full', {
  variants: {
    variant: {
      default: 'grow min-h-0',
      column: cn(LAYOUT.page.flow, '*:first:mt-0'),
      wide: cn(LAYOUT.page.flow, '*:first:mt-0'),
    },
  },
  defaultVariants: { variant: 'default' },
});

/** The body's children a section apart (`rhythm.section`, 32 px): the margin under each but the last. */
const PAGE_BODY_SPACED = 'space-y-8';

/**
 * The layout's roles as class words, each Meadow's own step from its layout profile — `inset` the page gutter at a
 * page's sides (40 px), `top` the page's top edge under the top bar (56 px), `section` between sections (32 px),
 * `block` between the blocks a column stacks (12 px), `row` between one row's controls (6 px, the note's property
 * chips). They are the glue a page writes between the theme's parts (a row of its own, a stack of cards, a toolbar),
 * so a page written with them follows the theme: `inset` where a full body's own heading or words start, `top` over
 * the first part of a full body (a column and a wide body bring the top edge themselves), `section` PageBody's own
 * default, `block` for cards, a chart and its table, field groups, `row` for buttons, chips, a mark and its words. Use
 * them with `flex` or `grid`: `<div className={cn('flex flex-col', pageRoles.block)}>`.
 */
export const pageRoles = Object.freeze({
  inset: LAYOUT.edge.sides,
  top: LAYOUT.edge.top,
  section: 'gap-8',
  block: LAYOUT.columns.stack,
  row: 'gap-1.5',
} as const);

/**
 * Where a column or a wide body sits, by `align` (a prop, not a variant axis): `center` uses the auto margins above;
 * `start` keeps the column on the page gutter at the page's start, no auto margins. The full body fills its holder
 * either way.
 */
const PAGE_BODY_AT_START = 'mx-0';

/**
 * The full body's gutter, by `gutter` (a prop, as a Table's): none (the default, for a part that spans the page and
 * brings its own), or `page`, the page gutter (40 px) at the sides and a section (32 px) under the last part, round
 * parts with an edge of their own (cards, a board).
 */
const PAGE_BODY_GUTTER = { none: '', page: cn(LAYOUT.edge.sides, 'pb-8') } as const;

/**
 * A page's body: `<PageBody variant="wide">…</PageBody>` inside the frame's page. `default` (the default): the page's
 * whole width; `column` and `wide`: Meadow's one reading column, 716 px at most, centred, or at the page's start edge
 * with `align="start"`.
 * @compose
 * A note, a collection or an empty state takes `variant="wide"`, a form `variant="column"`: the body brings the 40 px
 * sides and the 56 px top edge, so the first part (a display PageHeader, the title) starts where every Meadow page's
 * does; write no padding, margin or width of your own round it. Its children stand a section apart: write no margin
 * between them; `spaced={false}` where one holder of your own spaces them. A calendar's week, a table or a board takes
 * the default body (its parts run to the page's foot); cards or a board with an edge of their own take
 * `gutter="page"`. Anything else in a full body (a heading of the page's own, words) goes in a `div` with
 * `pageRoles.inset` and, first, `pageRoles.top`. Your own glue between parts takes `pageRoles`, never a spacing step of
 * its own.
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
     * Where a column or a wide body sits: centred in the page (`center`, the default), or on the page gutter at the
     * page's start edge (`start`), the column narrowing from its end. The default body fills its holder either way.
     */
    align?: 'center' | 'start';
    /**
     * The full body's gutter: none (`none`, the default: its parts span the page and bring their own), or the page
     * gutter (`page`: 40 px at the sides and 32 px under the last part) round parts with an edge of their own, cards or
     * a board. A column or a wide body keeps its own gutter, and the same 32 px under its last block, either way.
     */
    gutter?: 'none' | 'page';
    /**
     * Whether the body's children stand a section apart (32 px, the layout's section rhythm; the default), or as they
     * come (`false`, where a holder of your own spaces them). A child's own margin under it wins either way.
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
      className={cn(pageBodyVariants({ variant: width }), PAGE_BODY_GUTTER[sides], className)}
      {...props}
    >
      <div
        data-slot="page-body-content"
        className={cn(
          pageBodyContentVariants({ variant: width }),
          spaced && PAGE_BODY_SPACED,
          atStart && PAGE_BODY_AT_START,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/** The props `PageBody` takes, by name. */
export type PageBodyProps = ComponentProps<typeof PageBody>;
