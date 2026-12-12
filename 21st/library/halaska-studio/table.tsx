// RemixCN Table: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { css } from 'remix/component'
import type { Handle, Props } from 'remix/component'

import { mergeStyles, transition } from '#remixcn/lib/styles.ts'

// Native table elements, styled like shadcn's. The table sits in a container
// that scrolls sideways, so a wide table never widens the page. Every part is
// a plain component: it needs no JavaScript.

export interface TableProps extends Props<'table'> {
  /**
   * Props for the container that scrolls, such as
   * `{ role: 'region', 'aria-labelledby': captionId, tabIndex: 0 }`, so
   * keyboard users can scroll a wide table and hear what it holds.
   */
  containerProps?: Omit<Props<'div'>, 'children'>
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`

const containerStyles = css({
  position: 'relative',
  width: '100%',
  overflowX: 'auto',
})

const tableStyles = css({
  width: '100%',
  borderCollapse: 'collapse',
  captionSide: 'bottom',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
})

/** A native table in a container that scrolls sideways when the table is wider than the room. */
export function Table(handle: Handle<TableProps>) {
  return () => {
    let { containerProps, mix, ...props } = handle.props
    let { mix: containerMix, ...container } = containerProps ?? {}

    return (
      <div data-slot="table-container" {...container} mix={[containerStyles, containerMix]}>
        <table data-slot="table" {...props} mix={[tableStyles, mix]} />
      </div>
    )
  }
}

/** The header rows: a native `<thead>`. */
export function TableHeader(handle: Handle<Props<'thead'>>) {
  return () => <thead data-slot="table-header" {...handle.props} />
}

/** The body rows: a native `<tbody>`. */
export function TableBody(handle: Handle<Props<'tbody'>>) {
  return () => <tbody data-slot="table-body" {...handle.props} />
}

const footerStyles = css({
  borderTop: '1px solid var(--border)',
  '@media (forced-colors: active)': { borderTopColor: 'CanvasText' },
  backgroundColor: 'color-mix(in oklch, var(--muted) 50%, transparent)',
  fontWeight: 500,
})

/** The footer rows, such as a total: a native `<tfoot>` on a muted background. */
export function TableFooter(handle: Handle<Props<'tfoot'>>) {
  return () => {
    let { mix, ...props } = handle.props
    return <tfoot data-slot="table-footer" {...props} mix={[footerStyles, mix]} />
  }
}

// Each row draws its own bottom border, and reacts to the section it is in,
// instead of the section styling its rows.
const rowStyles = css(
  mergeStyles(
    {
      borderBottom: '1px solid var(--border)',
      '&:hover': { backgroundColor: 'color-mix(in oklch, var(--muted) 50%, transparent)' },
      '&:has([aria-expanded="true"])': { backgroundColor: 'color-mix(in oklch, var(--muted) 50%, transparent)' },
      '&[data-state="selected"]': { backgroundColor: 'var(--muted)' },
      ':where(tbody) > &:last-child, :where(tfoot) > &:last-child': { borderBottomWidth: 0 },
      // Forced colors drop the backgrounds, and not every engine forces border colors.
      '@media (forced-colors: active)': { borderBottomColor: 'CanvasText' },
    },
    transition('background-color'),
  ),
)

/**
 * A native `<tr>`. Give a selected row `data-state="selected"`; it then shows
 * the muted background. Say the selection in text or with a checkbox too, since
 * a background alone isn't enough.
 */
export function TableRow(handle: Handle<Props<'tr'>>) {
  return () => {
    let { mix, ...props } = handle.props
    return <tr data-slot="table-row" {...props} mix={[rowStyles, mix]} />
  }
}

// A cell that holds only a checkbox drops its end padding, as shadcn's does.
const checkboxCell = {
  '&:has(> [data-slot="checkbox-root"], > input[type="checkbox"], > [role="checkbox"])': { paddingInlineEnd: 0 },
}

const headStyles = css(
  mergeStyles(
    {
      height: space(10),
      paddingBlock: 0,
      paddingInline: space(2),
      textAlign: 'start',
      verticalAlign: 'middle',
      fontWeight: 500,
      color: 'var(--foreground)',
      whiteSpace: 'nowrap',
      // A row header in the body or footer sits where shadcn puts a TableCell, so it takes a cell's size.
      ':where(tbody, tfoot) &': { height: 'auto', paddingBlock: space(2) },
    },
    checkboxCell,
  ),
)

/** A header cell: a native `<th>`. Give it `scope="col"` or `scope="row"` where the table needs it. */
export function TableHead(handle: Handle<Props<'th'>>) {
  return () => {
    let { mix, ...props } = handle.props
    return <th data-slot="table-head" {...props} mix={[headStyles, mix]} />
  }
}

const cellStyles = css(
  mergeStyles(
    {
      padding: space(2),
      verticalAlign: 'middle',
      whiteSpace: 'nowrap',
    },
    checkboxCell,
  ),
)

/** A data cell: a native `<td>`. */
export function TableCell(handle: Handle<Props<'td'>>) {
  return () => {
    let { mix, ...props } = handle.props
    return <td data-slot="table-cell" {...props} mix={[cellStyles, mix]} />
  }
}

const captionStyles = css({
  marginTop: space(4),
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
})

/** The table's name, below it: a native `<caption>`, which names the table for assistive technology. */
export function TableCaption(handle: Handle<Props<'caption'>>) {
  return () => {
    let { mix, ...props } = handle.props
    return <caption data-slot="table-caption" {...props} mix={[captionStyles, mix]} />
  }
}
