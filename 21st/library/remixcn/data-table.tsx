// RemixCN Data Table: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle, MixValue, RemixNode } from 'remix/component'

import { ArrowDownIcon, ChevronDownIcon, CircleAlertIcon, EllipsisIcon, Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { visuallyHidden } from '#remixcn/lib/styles.ts'
import { Button, buttonVariants } from '#remixcn/ui/button.tsx'
import { Checkbox } from '#remixcn/ui/checkbox.tsx'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  dropdownMenuCheckedChangeType,
  dropdownMenuOpenChangeType,
} from '#remixcn/ui/dropdown-menu.tsx'
import { Input } from '#remixcn/ui/input.tsx'
import { Label } from '#remixcn/ui/label.tsx'
import { NativeSelect, NativeSelectOption } from '#remixcn/ui/native-select.tsx'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '#remixcn/ui/pagination.tsx'
import { Spinner } from '#remixcn/ui/spinner.tsx'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '#remixcn/ui/table.tsx'

// shadcn's Data Table is a guide to building a table on TanStack Table. Here
// the same table runs on plain TypeScript: pure functions sort, filter, page
// and select the rows, and DataTable renders them with Table, Checkbox,
// Input, Native Select and Pagination. Copy it and change what your table
// needs.
//
// Rows are yours: pass them with typed columns and a stable id per row. The
// table holds its state itself, or you control any part of it and update it
// from DataTableChangeEvent. For results your server sorts, filters and
// pages, pass the current page and `rowCount`. The table never fetches.
//
// DataTable runs in the browser inside your client entry, since its columns
// hold functions, which can't cross from the server into an entry. The
// server still renders the whole table: its rows, headers and page links.
// Until the script runs, the controls that need it are turned off.

// ---------------------------------------------------------------------------
// State

export type DataTableValue = string | number | boolean | null | undefined
export type DataTableSortDirection = 'ascending' | 'descending'

export interface DataTableSort {
  /** The id of the column the rows are sorted by. */
  column: string
  direction: DataTableSortDirection
}

export interface DataTableState {
  /** The sort, or null for the rows' own order. */
  sort: DataTableSort | null
  /** The text filter of each column, by column id. An empty text filters nothing. */
  filters: Readonly<Record<string, string>>
  /** The current page, from 0. */
  page: number
  /** The rows per page. */
  pageSize: number
  /** The ids of the hidden columns. */
  hiddenColumns: readonly string[]
  /** The ids of the selected rows. Selection stays with a row through sorting, filtering and paging. */
  selected: readonly string[]
}

export type DataTableChange = 'sort' | 'filters' | 'page' | 'pageSize' | 'hiddenColumns' | 'selected'

export const defaultDataTableState: DataTableState = {
  sort: null,
  filters: {},
  page: 0,
  pageSize: 10,
  hiddenColumns: [],
  selected: [],
}

export interface DataTableCellContext {
  /** The row's id. Bind a row's actions to it, never to its place on the page. */
  id: string
  /** Whether the row is selected. */
  selected: boolean
  /** Whether the table runs in the browser. Until then, turn a cell's controls off, as the table does its own. */
  ready: boolean
}

export interface DataTableColumn<Row> {
  /** A stable id, which names the column in the state. */
  id: string
  /** The header's text. It names the column's sort button too. */
  header: string
  /** Hides the header's text visually, such as on a column of row actions. Screen readers still hear it. */
  headerHidden?: boolean
  /** The value the column sorts and filters by, and shows when it has no `cell`. */
  value?: (row: Row) => DataTableValue
  /** What a cell shows. Without it, the cell shows the value as text. */
  cell?: (row: Row, context: DataTableCellContext) => RemixNode
  /** Whether the header sorts the rows. Defaults to true for a column with a value. */
  sortable?: boolean
  /** Compares two rows for the ascending order. Defaults to their values: numbers by size, text by the locale. */
  compare?: (a: Row, b: Row) => number
  /** Whether a row matches a text filter. Defaults to the value containing the text, in any case. */
  filter?: (row: Row, query: string) => boolean
  /** Whether the column may be hidden. Defaults to true. */
  hideable?: boolean
  /** Lines the header and cells up at the end of the line, such as for amounts. */
  align?: 'start' | 'end'
  /** Renders the column's cells as row headers, `<th scope="row">`, which name their rows. */
  rowHeader?: boolean
}

export type DataTablePageSelection = 'all' | 'some' | 'none'

export interface DataTableModelRow<Row> {
  id: string
  row: Row
  selected: boolean
}

export interface DataTableModel<Row> {
  /** The columns that show, in order. */
  columns: Array<DataTableColumn<Row>>
  /** The rows of the current page, in order. */
  rows: Array<DataTableModelRow<Row>>
  /** The rows that match the filters, on every page. */
  total: number
  /** The current page, kept inside the pages there are. */
  page: number
  /** The number of pages; at least 1, so an empty table still shows page 1 of 1. */
  pageCount: number
  /** The selected ids of rows that exist. With `rowCount`, every selected id, since other pages are the server's. */
  selected: string[]
  /**
   * How many selected rows match the filters. With `rowCount`, the
   * `selectedRowCount` your server gave, or undefined without it, since the
   * other pages are the server's.
   */
  selectedMatching: number | undefined
  /**
   * The selected ids whose rows match the filters, in selection order, for an
   * action on the selected rows the filters show. With `rowCount`, undefined,
   * since only your server knows which match.
   */
  selectedMatchingIds: string[] | undefined
  /** How many selected rows the filters hide, or undefined when `selectedMatching` is. */
  selectedHidden: number | undefined
  /** Whether all, some or none of the current page's rows are selected. */
  pageSelection: DataTablePageSelection
}

export interface DataTableModelOptions<Row> {
  getRowId: (row: Row) => string
  /** The locale text is sorted and matched in. Defaults to 'en-US'. */
  locale?: string
  /** For server results: the number of matching rows. `rows` is then the current page, as the server sorted it. */
  rowCount?: number
  /** For server results: how many of the selected rows match the filters, as your server counted them. */
  selectedRowCount?: number
}

const isEmpty = (value: DataTableValue) => value === null || value === undefined || value === ''

/** Compares two values for the ascending order: numbers by size, text by the collator, and empty values last. */
export function compareDataTableValues(a: DataTableValue, b: DataTableValue, collator: Intl.Collator): number {
  if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b))
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b)
  return collator.compare(String(a), String(b))
}

function collatorFor(locale: string) {
  return new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
}

/**
 * Sorts the rows by one column, and keeps the order of rows that compare
 * equal, in either direction. Empty values stay last.
 */
export function sortDataTableRows<Row>(
  rows: readonly Row[],
  columns: ReadonlyArray<DataTableColumn<Row>>,
  sort: DataTableSort | null,
  locale = 'en-US',
): Row[] {
  let column = sort && columns.find((candidate) => candidate.id === sort.column)
  if (!sort || !column || (!column.compare && !column.value)) return [...rows]

  let collator = collatorFor(locale)
  let { compare, value } = column
  let sign = sort.direction === 'descending' ? -1 : 1
  let byColumn = compare
    ? (a: Row, b: Row) => sign * compare(a, b)
    : (a: Row, b: Row) => {
        let left = value!(a)
        let right = value!(b)
        // Empty values stay last in both directions.
        if (isEmpty(left) || isEmpty(right)) return compareDataTableValues(left, right, collator)
        return sign * compareDataTableValues(left, right, collator)
      }

  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => byColumn(a.row, b.row) || a.index - b.index)
    .map(({ row }) => row)
}

/** Keeps the rows that match every column's text filter. */
export function filterDataTableRows<Row>(
  rows: readonly Row[],
  columns: ReadonlyArray<DataTableColumn<Row>>,
  filters: Readonly<Record<string, string>>,
  locale = 'en-US',
): Row[] {
  let active = columns
    .map((column) => ({ column, query: (filters[column.id] ?? '').trim().toLocaleLowerCase(locale) }))
    .filter(({ column, query }) => query !== '' && (column.filter || column.value))
  if (active.length === 0) return [...rows]

  return rows.filter((row) =>
    active.every(({ column, query }) =>
      column.filter
        ? column.filter(row, query)
        : String(column.value!(row) ?? '')
            .toLocaleLowerCase(locale)
            .includes(query),
    ),
  )
}

/** The number of pages for this many rows: at least 1. */
export function dataTablePageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)))
}

/** Keeps a page inside 0 and the last page. */
export function clampDataTablePage(page: number, pageCount: number): number {
  return Math.min(Math.max(0, Math.floor(page) || 0), Math.max(0, pageCount - 1))
}

/** The sort after a press on a column's header: ascending first, then it turns around, as in shadcn's example. */
export function nextDataTableSort(sort: DataTableSort | null, column: string): DataTableSort {
  if (sort?.column === column && sort.direction === 'ascending') return { column, direction: 'descending' }
  return { column, direction: 'ascending' }
}

/** Sets a column's text filter and goes back to the first page, since the old page may no longer exist. */
export function withDataTableFilter(state: DataTableState, column: string, query: string): DataTableState {
  if ((state.filters[column] ?? '') === query) return state
  let filters = { ...state.filters }
  if (query === '') delete filters[column]
  else filters[column] = query
  return { ...state, filters, page: 0 }
}

/** Sets the rows per page and keeps the first row of the current page on the page that shows. */
export function withDataTablePageSize(state: DataTableState, pageSize: number): DataTableState {
  let size = Math.max(1, Math.floor(pageSize))
  if (size === state.pageSize) return state
  return { ...state, pageSize: size, page: Math.floor((state.page * state.pageSize) / size) }
}

/** Selects or clears one row. */
export function withDataTableRowSelected(state: DataTableState, id: string, selected: boolean): DataTableState {
  let rest = state.selected.filter((candidate) => candidate !== id)
  return { ...state, selected: selected ? [...rest, id] : rest }
}

/** Selects or clears every row of the current page, and leaves the other pages' selection as it is. */
export function withDataTablePageSelected(
  state: DataTableState,
  pageIds: readonly string[],
  selected: boolean,
): DataTableState {
  let onPage = new Set(pageIds)
  let rest = state.selected.filter((id) => !onPage.has(id))
  return { ...state, selected: selected ? [...rest, ...pageIds] : rest }
}

/** Shows or hides a column. */
export function withDataTableColumnVisible(state: DataTableState, column: string, visible: boolean): DataTableState {
  let rest = state.hiddenColumns.filter((id) => id !== column)
  return { ...state, hiddenColumns: visible ? rest : [...rest, column] }
}

/** Whether all, some or none of these rows are selected. A page without rows has none. */
export function dataTablePageSelection(
  selected: readonly string[],
  pageIds: readonly string[],
): DataTablePageSelection {
  let chosen = new Set(selected)
  let count = pageIds.filter((id) => chosen.has(id)).length
  if (count === 0) return 'none'
  return count === pageIds.length ? 'all' : 'some'
}

/**
 * Works out what the table shows: the visible columns, the current page's
 * rows and the selection. It throws when two rows share an id, since an
 * action could then reach the wrong row.
 */
export function dataTableModel<Row>(
  rows: readonly Row[],
  columns: ReadonlyArray<DataTableColumn<Row>>,
  state: DataTableState,
  options: DataTableModelOptions<Row>,
): DataTableModel<Row> {
  let { getRowId, locale = 'en-US', rowCount, selectedRowCount } = options
  let ids = new Map<Row, string>()
  let seen = new Set<string>()
  for (let row of rows) {
    let id = getRowId(row)
    if (seen.has(id)) throw new Error(`DataTable: two rows share the id "${id}". Give every row its own id.`)
    seen.add(id)
    ids.set(row, id)
  }

  let hidden = new Set(state.hiddenColumns)
  let visibleColumns = columns.filter((column) => column.hideable === false || !hidden.has(column.id))
  let server = rowCount !== undefined
  let matching = server
    ? [...rows]
    : sortDataTableRows(filterDataTableRows(rows, columns, state.filters, locale), columns, state.sort, locale)
  let total = Math.max(0, rowCount ?? matching.length)
  let pageCount = dataTablePageCount(total, state.pageSize)
  let page = clampDataTablePage(state.page, pageCount)
  let pageRows = server ? matching : matching.slice(page * state.pageSize, (page + 1) * state.pageSize)

  let selected = server ? [...new Set(state.selected)] : [...new Set(state.selected)].filter((id) => seen.has(id))
  let chosen = new Set(selected)
  let matchingIds = server ? undefined : new Set(matching.map((row) => ids.get(row)!))
  let selectedMatchingIds = matchingIds && selected.filter((id) => matchingIds.has(id))
  let selectedMatching = server
    ? selectedRowCount === undefined
      ? undefined
      : Math.min(selected.length, Math.max(0, selectedRowCount))
    : selectedMatchingIds!.length
  let modelRows = pageRows.map((row) => {
    let id = ids.get(row)!
    return { id, row, selected: chosen.has(id) }
  })

  return {
    columns: visibleColumns,
    rows: modelRows,
    total,
    page,
    pageCount,
    selected,
    selectedMatching,
    selectedMatchingIds,
    selectedHidden: selectedMatching === undefined ? undefined : selected.length - selectedMatching,
    pageSelection: dataTablePageSelection(
      selected,
      modelRows.map((row) => row.id),
    ),
  }
}

// ---------------------------------------------------------------------------
// The change event

export const dataTableChangeType = 'remixcn:data-table-change' as const

/**
 * Dispatched on the data table's root before its state changes, and bubbles.
 * `change` names what changes and `state` is the whole next state. Cancel it
 * with `preventDefault()` to keep the current state. For a part you control,
 * update your `state` prop from it.
 */
export class DataTableChangeEvent extends Event {
  readonly change: DataTableChange
  readonly state: DataTableState
  /** The event that asked for the change, if any. */
  readonly cause: Event | undefined

  constructor(change: DataTableChange, state: DataTableState, cause?: Event) {
    super(dataTableChangeType, { bubbles: true, cancelable: true })
    this.change = change
    this.state = state
    this.cause = cause
  }
}

declare global {
  interface HTMLElementEventMap {
    [dataTableChangeType]: DataTableChangeEvent
  }
}

// ---------------------------------------------------------------------------
// The component

export type DataTableStatus = 'ready' | 'loading' | 'error'

export interface DataTableLabels {
  /** The filter's name for assistive technology. */
  filter: string
  /** The filter's placeholder. */
  filterPlaceholder: string
  noResults: string
  loading: string
  /** What the error state says, unless you pass `error`. */
  error: string
  /** The name of the checkbox that selects the current page. */
  selectPage: string
  /** The name of a row's checkbox, from the row's label. */
  selectRow: (row: string) => string
  /** The selection summary, such as "2 of 5 row(s) selected." */
  selected: (count: number, total: number) => string
  /** Says how many selected rows the filter hides. */
  selectedHidden: (count: number) => string
  /** The selection summary when the server didn't count the selected rows that match, such as "2 row(s) selected." */
  selectedCount: (count: number) => string
  /** The name of the menu that shows and hides columns, and its button's text. */
  columns: string
  rowsPerPage: string
  /** Such as "Page 1 of 3". */
  page: (page: number, pageCount: number) => string
  /** The name of the page links' navigation. */
  pagination: string
  previous: string
  next: string
  /** Says the controls start once the script runs, shown without JavaScript or when the script is late. */
  pending: string
}

export const defaultDataTableLabels: DataTableLabels = {
  filter: 'Filter rows',
  filterPlaceholder: 'Filter…',
  noResults: 'No results.',
  loading: 'Loading…',
  error: 'The rows couldn’t be loaded.',
  selectPage: 'Select all rows on this page',
  selectRow: (row) => `Select ${row}`,
  selected: (count, total) => `${count} of ${total} row(s) selected.`,
  selectedHidden: (count) => `${count} selected row(s) hidden by the filter.`,
  selectedCount: (count) => `${count} row(s) selected.`,
  columns: 'Columns',
  rowsPerPage: 'Rows per page',
  page: (page, pageCount) => `Page ${page} of ${pageCount}`,
  pagination: 'Table pages',
  previous: 'Previous',
  next: 'Next',
  pending: 'Sorting, filtering and selecting start once the page’s script runs.',
}

export interface DataTableProps<Row> {
  /** Your rows. With `rowCount`, the current page as your server sent it. */
  rows: readonly Row[]
  columns: ReadonlyArray<DataTableColumn<Row>>
  /** A stable id for each row, such as its database id. Two rows may not share one. */
  getRowId: (row: Row) => string
  /** The table's name. It's the table's caption, visually hidden, and names the region that scrolls. */
  caption: string
  /** A label for a row's checkbox, such as an email. Defaults to the row header's value, else the id. */
  getRowLabel?: (row: Row) => string
  /** The parts of the state you control. Update each from DataTableChangeEvent. */
  state?: Partial<DataTableState>
  /** Where the parts you don't control start. */
  defaultState?: Partial<DataTableState>
  /** For server results: the number of matching rows. `rows` is then the current page, and the table only asks for changes. */
  rowCount?: number
  /**
   * For server results: how many of the selected rows match the filters, as
   * your server counted them. Without it, the summary says only how many rows
   * are selected, since the table sees one page.
   */
  selectedRowCount?: number
  /** 'loading' marks the table busy; 'error' shows `error` in place of the rows. Defaults to 'ready'. */
  status?: DataTableStatus
  /** What the error state says. */
  error?: string
  /** Adds a first column of checkboxes and a checkbox that selects the current page. */
  selectable?: boolean
  /** The column the toolbar's text field filters, such as 'email'. Without it, the toolbar has no filter. */
  filterColumn?: string
  /** The choices of rows per page. */
  pageSizes?: readonly number[]
  /** The URL of a page, from 0, for the Previous and Next links before the script runs, asked only for a page that exists. Defaults to `?page=<n + 1>`. */
  pageHref?: (page: number) => string
  /** The locale text is sorted and matched in. Defaults to 'en-US'. */
  locale?: string
  labels?: Partial<DataTableLabels>
  /** Adds a Columns menu to the toolbar that shows and hides each column you didn't mark `hideable: false`. */
  columnsMenu?: boolean
  /** The Columns menu's least width. Defaults to `'11rem'`, as shadcn's demo. */
  columnsMenuWidth?: '8rem' | '10rem' | '11rem'
  /** Controls of your own for the toolbar, after the filter and the Columns menu. */
  toolbar?: RemixNode
  /** Mixins for the root, such as `on(dataTableChangeType, …)`. */
  mix?: MixValue<HTMLDivElement>
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const smallText = { fontSize: 'var(--text-sm)', lineHeight: 'var(--text-sm--line-height)' }

const styles = {
  root: css({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: space(4), width: '100%' }),
  toolbar: css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space(2) }),
  filter: css({ flex: '1 1 12rem', maxWidth: '24rem' }),
  // The Columns menu's button sits at the end of the toolbar, as in shadcn.
  columnsTrigger: css({ marginInlineStart: 'auto' }),
  container: css({
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    '@media (forced-colors: active)': { borderColor: 'CanvasText' },
  }),
  caption: css(visuallyHidden),
  endAligned: css({ textAlign: 'end' }),
  sortButton: css({ marginInline: `calc(var(--spacing) * -2)` }),
  hiddenHeader: css(visuallyHidden),
  stateCell: css({
    height: space(24),
    textAlign: 'center',
    whiteSpace: 'normal',
    color: 'var(--muted-foreground)',
    '& > span': { display: 'inline-flex', alignItems: 'center', gap: space(2) },
    '& svg': { width: '1rem', height: '1rem', flexShrink: 0 },
  }),
  errorText: css({ color: 'var(--destructive)' }),
  footer: css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: space(4) }),
  summary: css({
    ...smallText,
    flex: '1 1 12rem',
    margin: 0,
    color: 'var(--muted-foreground)',
    '& > span': { display: 'block' },
  }),
  pageSize: css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space(2), ...smallText }),
  // The select keeps room for its value; the label wraps first.
  pageSizeSelect: css({ flexShrink: 0 }),
  busy: css({
    ...smallText,
    display: 'inline-flex',
    alignItems: 'center',
    gap: space(2),
    color: 'var(--muted-foreground)',
    '& svg': { width: '1rem', height: '1rem', flexShrink: 0 },
  }),
  pageText: css({ ...smallText, margin: 0, fontWeight: 500, whiteSpace: 'nowrap' }),
  pagination: css({ width: 'auto', marginInline: 0 }),
  pending: css({
    '@keyframes remixcn-data-table-pending': {
      to: { position: 'static', visibility: 'visible', height: 'auto', overflow: 'visible' },
    },
    ...smallText,
    margin: 0,
    color: 'var(--muted-foreground)',
    position: 'absolute',
    visibility: 'hidden',
    height: 0,
    overflow: 'hidden',
    animation: 'remixcn-data-table-pending 0s 2s forwards',
    '@media (scripting: none)': { position: 'static', visibility: 'visible', height: 'auto', overflow: 'visible' },
  }),
}

// shadcn's demo gives both menus `w-44`, its right-to-left example the row menu `w-40` and the Columns menu
// the menu's own `min-w-32`. A minimum keeps longer labels whole, and never more than the window has.
const menuWidthOf = (width: string) => css({ minWidth: `min(${width}, var(--available-width, calc(100% - 10px)))` })
const menuWidths = { '8rem': menuWidthOf('8rem'), '10rem': menuWidthOf('10rem'), '11rem': menuWidthOf('11rem') }

function ArrowUpIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon label={handle.props.label} data-icon={handle.props['data-icon']}>
      <path d="M12 19.5v-15M5.5 11 12 4.5l6.5 6.5" />
    </Icon>
  )
}

// An arrow up beside an arrow down: the column isn't sorted yet.
function ArrowUpDownIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon label={handle.props.label} data-icon={handle.props['data-icon']}>
      <path d="M7.5 19.5v-15M3.5 8.5l4-4 4 4M16.5 4.5v15M12.5 15.5l4 4 4-4" />
    </Icon>
  )
}

function definedState(state: Partial<DataTableState> | undefined): Partial<DataTableState> {
  let defined: Partial<DataTableState> = {}
  if (!state) return defined
  for (let key of Object.keys(state) as Array<keyof DataTableState>) {
    if (state[key] !== undefined) Object.assign(defined, { [key]: state[key] })
  }
  return defined
}

const plainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/**
 * A data table: a toolbar with a text filter, a Table with sortable headers
 * and selectable rows, and a footer with the selection, the rows per page and
 * the page links. It runs inside your client entry.
 */
export function DataTable<Row>(handle: Handle<DataTableProps<Row>>) {
  let local: DataTableState = { ...defaultDataTableState, ...definedState(handle.props.defaultState) }
  let root: HTMLElement | undefined
  let running = false
  let notifiedPage = ''

  handle.queueTask(() => {
    running = true
    void handle.update()
  })

  function current(): DataTableState {
    return { ...local, ...definedState(handle.props.state) }
  }

  // The state a control changes from, read when the event comes: the page
  // kept inside the pages, and only rows that exist selected.
  function latest() {
    let { rows, columns, getRowId, locale = 'en-US', rowCount, selectedRowCount } = handle.props
    let state = current()
    let model = dataTableModel(rows, columns, state, { getRowId, locale, rowCount, selectedRowCount })
    return { state: { ...state, page: model.page, selected: model.selected }, model }
  }

  // The browser has already flipped a checkbox it was pressed on. Once the
  // owner took or declined the change, every box shows the selection again.
  function showSelection() {
    let { model } = latest()
    let chosen = new Set(model.selected)
    for (let box of root?.querySelectorAll<HTMLInputElement>('tr[data-row-id] input[data-select-row]') ?? []) {
      box.checked = chosen.has(box.closest('tr')!.getAttribute('data-row-id')!)
    }
    let page = root?.querySelector<HTMLInputElement>('input[data-select-page]')
    if (page) {
      page.checked = model.pageSelection === 'all'
      page.indeterminate = model.pageSelection === 'some'
    }
  }

  async function change(kind: DataTableChange, next: DataTableState, cause?: Event) {
    let event = new DataTableChangeEvent(kind, next, cause)
    root?.dispatchEvent(event)
    if (!event.defaultPrevented) {
      let controlled = definedState(handle.props.state)
      for (let key of Object.keys(next) as Array<keyof DataTableState>) {
        if (!(key in controlled)) Object.assign(local, { [key]: next[key] })
      }
    }
    await handle.update()
    if (kind === 'selected') showSelection()
  }

  return () => {
    let {
      rows,
      columns,
      getRowId,
      caption,
      getRowLabel,
      rowCount,
      selectedRowCount,
      status = 'ready',
      error,
      selectable = false,
      filterColumn,
      pageSizes = [10, 20, 30, 40, 50],
      pageHref = (page: number) => `?page=${page + 1}`,
      locale = 'en-US',
      columnsMenu = false,
      columnsMenuWidth = '11rem',
      toolbar,
      mix,
    } = handle.props
    let labels = { ...defaultDataTableLabels, ...handle.props.labels }
    let state = current()
    let model = dataTableModel(rows, columns, state, { getRowId, locale, rowCount, selectedRowCount })
    let controlled = definedState(handle.props.state)

    if (!('page' in controlled)) local.page = model.page
    if (!('selected' in controlled)) local.selected = model.selected
    // A page you control that runs past the pages is reported once, and again
    // after it was back in range, so a second removal asks again.
    if ('page' in controlled && running) {
      if (controlled.page === model.page) notifiedPage = ''
      else {
        let key = `${controlled.page}>${model.page}`
        if (notifiedPage !== key) {
          notifiedPage = key
          handle.queueTask(() => void change('page', latest().state))
        }
      }
    }
    let hiddenColumns = new Set(state.hiddenColumns)

    let rowHeader = columns.find((column) => column.rowHeader)
    let labelOf = (row: Row, id: string) =>
      getRowLabel?.(row) ?? (rowHeader?.value ? String(rowHeader.value(row) ?? id) : id)
    let captionId = `${handle.id}-caption`
    let pageSizeId = `${handle.id}-page-size`
    let columnCount = model.columns.length + (selectable ? 1 : 0)
    let pageIds = model.rows.map((row) => row.id)
    let filterValue = filterColumn ? (state.filters[filterColumn] ?? '') : ''
    let canPrevious = model.page > 0
    let canNext = model.page < model.pageCount - 1
    let choices = pageSizes.includes(state.pageSize) ? pageSizes : [...pageSizes, state.pageSize].sort((a, b) => a - b)

    async function goTo(event: MouseEvent, direction: 'previous' | 'next') {
      if (!running || !plainClick(event)) return
      event.preventDefault()
      let now = latest()
      let page = clampDataTablePage(now.model.page + (direction === 'next' ? 1 : -1), now.model.pageCount)
      await change('page', { ...now.state, page }, event)
      let link = root?.querySelector<HTMLElement>(`[data-page-link="${direction}"]`)
      let other = root?.querySelector<HTMLElement>(`[data-page-link="${direction === 'next' ? 'previous' : 'next'}"]`)
      // A link turned off has no href and can't keep focus, so focus moves to the other one.
      if (
        link &&
        !link.hasAttribute('href') &&
        (document.activeElement === link || document.activeElement === document.body)
      ) {
        other?.focus()
      }
    }

    let body: RemixNode
    if (status === 'error') {
      body = (
        <TableRow data-slot="data-table-error">
          <TableCell colSpan={columnCount} mix={styles.stateCell}>
            <span role="alert" mix={styles.errorText}>
              <CircleAlertIcon />
              {error ?? labels.error}
            </span>
          </TableCell>
        </TableRow>
      )
    } else if (model.rows.length === 0) {
      body = (
        <TableRow data-slot={status === 'loading' ? 'data-table-loading' : 'data-table-empty'}>
          <TableCell colSpan={columnCount} mix={styles.stateCell}>
            {status === 'loading' ? (
              <span>
                <Spinner decorative />
                {labels.loading}
              </span>
            ) : (
              labels.noResults
            )}
          </TableCell>
        </TableRow>
      )
    } else {
      body = model.rows.map(({ id, row, selected }) => (
        <TableRow key={id} data-row-id={id} data-state={selected ? 'selected' : undefined}>
          {selectable ? (
            <TableCell>
              <Checkbox
                data-select-row=""
                aria-label={labels.selectRow(labelOf(row, id))}
                checked={selected}
                disabled={!running}
                mix={on('change', (event) => {
                  void change(
                    'selected',
                    withDataTableRowSelected(latest().state, id, event.currentTarget.checked),
                    event,
                  )
                })}
              />
            </TableCell>
          ) : null}
          {model.columns.map((column) => {
            let content = column.cell
              ? column.cell(row, { id, selected, ready: running })
              : String(column.value?.(row) ?? '')
            let align = column.align === 'end' ? styles.endAligned : undefined
            return column.rowHeader ? (
              <TableHead key={column.id} scope="row" mix={align}>
                {content}
              </TableHead>
            ) : (
              <TableCell key={column.id} mix={align}>
                {content}
              </TableCell>
            )
          })}
        </TableRow>
      ))
    }

    return (
      <div
        data-slot="data-table"
        data-status={status}
        data-running={running ? '' : undefined}
        mix={[mix, styles.root, ref((element) => (root = element as HTMLElement))]}
      >
        {filterColumn || columnsMenu || toolbar ? (
          <div data-slot="data-table-toolbar" mix={styles.toolbar}>
            {filterColumn ? (
              <Input
                type="search"
                aria-label={labels.filter}
                placeholder={labels.filterPlaceholder}
                aria-controls={`${handle.id}-table`}
                value={filterValue}
                disabled={!running}
                mix={[
                  styles.filter,
                  on('input', (event) => {
                    let query = event.currentTarget.value
                    void change('filters', withDataTableFilter(latest().state, filterColumn, query), event)
                  }),
                ]}
              />
            ) : null}
            {columnsMenu ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  data-columns-menu=""
                  disabled={!running}
                  mix={[buttonVariants({ variant: 'outline', size: 'sm' }), styles.columnsTrigger]}
                >
                  {labels.columns}
                  <ChevronDownIcon data-icon="inline-end" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" aria-label={labels.columns} mix={menuWidths[columnsMenuWidth]}>
                  {columns
                    .filter((column) => column.hideable !== false)
                    .map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        data-column={column.id}
                        checked={!hiddenColumns.has(column.id)}
                        mix={on(dropdownMenuCheckedChangeType, (event) => {
                          let next = withDataTableColumnVisible(latest().state, column.id, event.checked)
                          void change('hiddenColumns', next, event)
                        })}
                      >
                        {column.header}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            {toolbar}
          </div>
        ) : null}
        {running ? null : (
          <p data-slot="data-table-pending" mix={styles.pending}>
            {labels.pending}
          </p>
        )}
        <Table
          id={`${handle.id}-table`}
          aria-busy={status === 'loading' ? 'true' : undefined}
          containerProps={{ role: 'region', 'aria-labelledby': captionId, tabIndex: 0, mix: [styles.container] }}
        >
          <TableCaption id={captionId} mix={styles.caption}>
            {caption}
          </TableCaption>
          <TableHeader>
            <TableRow>
              {selectable ? (
                <TableHead scope="col">
                  <Checkbox
                    data-select-page=""
                    aria-label={labels.selectPage}
                    checked={model.pageSelection === 'all'}
                    indeterminate={model.pageSelection === 'some'}
                    disabled={!running || pageIds.length === 0 || status === 'error'}
                    mix={on('change', (event) => {
                      let now = latest()
                      let ids = now.model.rows.map((row) => row.id)
                      void change(
                        'selected',
                        withDataTablePageSelected(now.state, ids, event.currentTarget.checked),
                        event,
                      )
                    })}
                  />
                </TableHead>
              ) : null}
              {model.columns.map((column) => {
                let sortable = column.sortable ?? Boolean(column.value || column.compare)
                let sorted = state.sort?.column === column.id ? state.sort.direction : undefined
                let align = column.align === 'end' ? styles.endAligned : undefined
                return (
                  <TableHead
                    key={column.id}
                    scope="col"
                    aria-sort={sortable && sorted ? sorted : undefined}
                    data-column={column.id}
                    mix={align}
                  >
                    {sortable ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={!running}
                        data-sort={column.id}
                        mix={[
                          styles.sortButton,
                          on('click', (event) => {
                            let now = latest().state
                            void change('sort', { ...now, sort: nextDataTableSort(now.sort, column.id) }, event)
                          }),
                        ]}
                      >
                        {column.header}
                        {sorted === 'ascending' ? (
                          <ArrowUpIcon data-icon="inline-end" />
                        ) : sorted === 'descending' ? (
                          <ArrowDownIcon data-icon="inline-end" />
                        ) : (
                          <ArrowUpDownIcon data-icon="inline-end" />
                        )}
                      </Button>
                    ) : column.headerHidden ? (
                      <span mix={styles.hiddenHeader}>{column.header}</span>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>{body}</TableBody>
        </Table>
        <div data-slot="data-table-footer" mix={styles.footer}>
          <p data-slot="data-table-selection" role="status" mix={styles.summary}>
            {selectable ? (
              <span>
                {model.selectedMatching === undefined
                  ? labels.selectedCount(model.selected.length)
                  : labels.selected(model.selectedMatching, model.total)}
              </span>
            ) : null}
            {selectable && model.selectedHidden ? <span>{labels.selectedHidden(model.selectedHidden)}</span> : null}
          </p>
          <div data-slot="data-table-page-size" mix={styles.pageSize}>
            <Label for={pageSizeId}>{labels.rowsPerPage}</Label>
            <NativeSelect
              id={pageSizeId}
              size="sm"
              value={String(state.pageSize)}
              disabled={!running}
              mix={[
                styles.pageSizeSelect,
                on('change', (event) => {
                  let size = Number((event.target as HTMLSelectElement).value)
                  void change('pageSize', withDataTablePageSize(latest().state, size), event)
                }),
              ]}
            >
              {choices.map((size) => (
                <NativeSelectOption key={size} value={String(size)}>
                  {size}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          {status === 'loading' && model.rows.length > 0 ? (
            <span data-slot="data-table-busy" mix={styles.busy}>
              <Spinner decorative />
              {labels.loading}
            </span>
          ) : null}
          <p data-slot="data-table-page" role="status" mix={styles.pageText}>
            {labels.page(model.page + 1, model.pageCount)}
          </p>
          <Pagination aria-label={labels.pagination} mix={styles.pagination}>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  data-page-link="previous"
                  text={labels.previous}
                  href={canPrevious ? pageHref(model.page - 1) : undefined}
                  disabled={!canPrevious}
                  mix={on('click', (event) => void goTo(event, 'previous'))}
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  data-page-link="next"
                  text={labels.next}
                  href={canNext ? pageHref(model.page + 1) : undefined}
                  disabled={!canNext}
                  mix={on('click', (event) => void goTo(event, 'next'))}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    )
  }
}

// ---------------------------------------------------------------------------
// Examples

export interface Payment {
  id: string
  amount: number
  status: 'pending' | 'processing' | 'success' | 'failed'
  email: string
}

/** shadcn's five payments, with invented example.com addresses. */
export const payments: Payment[] = [
  { id: 'm5gr84i9', amount: 316, status: 'success', email: 'ken99@example.com' },
  { id: '3u1reuv4', amount: 242, status: 'success', email: 'Abe45@example.com' },
  { id: 'derv1ws0', amount: 837, status: 'processing', email: 'Monserrat44@example.com' },
  { id: '5kma53ae', amount: 874, status: 'success', email: 'Silas22@example.com' },
  { id: 'bhqecj4p', amount: 721, status: 'failed', email: 'carmella@example.com' },
]

const statusLabels: Record<Payment['status'], string> = {
  pending: 'Pending',
  processing: 'Processing',
  success: 'Success',
  failed: 'Failed',
}

const amountText = css({ fontWeight: 500, fontVariantNumeric: 'tabular-nums' })
const lowercase = css({ textTransform: 'lowercase' })

function usd(amount: number, locale = 'en-US') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(amount)
}

/** The payment columns of shadcn's example: status, a sortable email that names the row, and an amount at the end. */
export function paymentColumns(locale = 'en-US'): Array<DataTableColumn<Payment>> {
  return [
    {
      id: 'status',
      header: 'Status',
      value: (payment) => statusLabels[payment.status],
      sortable: false,
    },
    {
      id: 'email',
      header: 'Email',
      value: (payment) => payment.email,
      rowHeader: true,
      cell: (payment) => <span mix={lowercase}>{payment.email}</span>,
    },
    {
      id: 'amount',
      header: 'Amount',
      align: 'end',
      value: (payment) => payment.amount,
      cell: (payment) => <span mix={amountText}>{usd(payment.amount, locale)}</span>,
    },
  ]
}

export interface DataTableExampleProps {
  /** The rows. Defaults to shadcn's five payments. */
  rows?: Payment[]
  /** Where the table starts, such as the page the server read from `?page=`. */
  defaultState?: Partial<DataTableState>
}

/** What a payment's row actions do. */
export type PaymentAction = 'copy' | 'customer' | 'details' | 'remove'

/** How an action ended: `'denied'` when the browser refused to copy. */
export type PaymentActionResult = 'done' | 'denied'

/** The words of a payment's row actions, so the menu can speak the table's language. */
export interface PaymentActionLabels {
  /** The menu button's name, which names its payment, such as `Actions for ken99@example.com`. */
  trigger: (payment: Payment) => string
  actions: string
  copy: string
  customer: string
  details: string
  remove: string
  /** What the menu says when the browser refuses to copy. */
  copyDenied: (id: string) => string
}

export const defaultPaymentActionLabels: PaymentActionLabels = {
  trigger: (payment) => `Actions for ${payment.email}`,
  actions: 'Actions',
  copy: 'Copy payment ID',
  customer: 'View customer',
  details: 'View payment details',
  remove: 'Remove payment',
  copyDenied: (id) => `Couldn’t copy payment ID ${id}: the browser didn’t allow it.`,
}

export interface PaymentActionsProps {
  payment: Payment
  /** Whether the table runs, from the cell's context. Until then the menu's button is off. */
  ready: boolean
  /** Runs an action for the payment with this id. Copy payment ID calls it once the clipboard answered. */
  onAction: (action: PaymentAction, id: string, result: PaymentActionResult) => void
  /** Adds an action that removes the payment. */
  removable?: boolean
  /** Replaces some or all of the menu's words. */
  labels?: Partial<PaymentActionLabels>
  /** The menu's least width: shadcn's demo menus are 11rem wide, its right-to-left one 10rem. */
  width?: '8rem' | '10rem' | '11rem'
}

const menuLabelStyles = css({
  ...smallText,
  paddingInline: space(2),
  paddingBlock: space(1.5),
  color: 'var(--muted-foreground)',
  fontWeight: 500,
})
const menuSeparatorStyles = css({
  flexShrink: 0,
  marginBlock: space(1),
  marginInline: `calc(var(--spacing) * -1)`,
  border: 0,
  borderTop: '1px solid var(--border)',
  '@media (forced-colors: active)': { borderTopColor: 'CanvasText' },
})
const menuErrorStyles = css({
  ...smallText,
  display: 'flex',
  alignItems: 'flex-start',
  gap: space(2),
  boxSizing: 'border-box',
  maxWidth: '16rem',
  margin: 0,
  paddingInline: space(2),
  paddingBlock: space(1.5),
  color: 'var(--destructive)',
  overflowWrap: 'anywhere',
  '& svg': { flexShrink: 0, width: '1rem', height: '1rem' },
})

/**
 * A payment's actions, as in shadcn's demo: a menu behind a button with an
 * ellipsis. Each action names the payment by its id, never by its place on
 * the page, so sorting, filtering or a removed row can't point it at another
 * payment. Copy payment ID writes the id to the clipboard and closes the menu
 * only once the browser confirms; when it refuses, the menu stays open with
 * focus on the item and an error beside it that says so, since the page
 * outside the open menu can't be reached. The error describes the item, and
 * its group announces it as a live region, since a menu owns only its
 * choices. The group label and the separator are native markup.
 */
export function PaymentActions(handle: Handle<PaymentActionsProps>) {
  let open = false
  let copyError = ''

  async function copy(id: string) {
    if (copyError) {
      copyError = ''
      void handle.update()
    }
    let written = await (navigator.clipboard?.writeText(id) ?? Promise.reject(new Error('No clipboard'))).then(
      () => true,
      () => false,
    )
    if (handle.signal.aborted) return
    if (written) open = false
    else copyError = { ...defaultPaymentActionLabels, ...handle.props.labels }.copyDenied(id)
    await handle.update()
    handle.props.onAction('copy', id, written ? 'done' : 'denied')
  }

  return () => {
    let { payment, ready, onAction, removable = false, width = '11rem' } = handle.props
    let labels = { ...defaultPaymentActionLabels, ...handle.props.labels }
    let labelId = `${handle.id}-label`
    let errorId = `${handle.id}-copy-error`
    let run = (action: PaymentAction) =>
      on<HTMLButtonElement, 'click'>('click', () => onAction(action, payment.id, 'done'))

    return (
      <DropdownMenu open={open}>
        <DropdownMenuTrigger
          aria-label={labels.trigger(payment)}
          disabled={!ready}
          mix={buttonVariants({ variant: 'ghost', size: 'icon-xs' })}
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          mix={[
            menuWidths[width],
            on(dropdownMenuOpenChangeType, (event) => {
              open = event.open
              if (!open) copyError = ''
              void handle.update()
            }),
          ]}
        >
          {/* A menu owns only its choices, so the error inside takes no role, and the group announces it. */}
          <div role="group" aria-labelledby={labelId} aria-live="assertive">
            <div id={labelId} mix={menuLabelStyles}>
              {labels.actions}
            </div>
            <DropdownMenuItem
              aria-describedby={copyError ? errorId : undefined}
              mix={on('click', (event) => {
                // The menu closes once the clipboard confirms, not on the press.
                event.preventDefault()
                void copy(payment.id)
              })}
            >
              {labels.copy}
            </DropdownMenuItem>
            {copyError ? (
              <div
                id={errorId}
                // A menu too tall for the window scrolls, and keys move focus, not the scroll, so the error comes into view itself.
                mix={[menuErrorStyles, ref((element) => element.scrollIntoView({ block: 'nearest' }))]}
              >
                <CircleAlertIcon />
                {copyError}
              </div>
            ) : null}
          </div>
          <hr mix={menuSeparatorStyles} />
          <DropdownMenuItem mix={run('customer')}>{labels.customer}</DropdownMenuItem>
          <DropdownMenuItem mix={run('details')}>{labels.details}</DropdownMenuItem>
          {removable ? (
            <DropdownMenuItem variant="destructive" mix={run('remove')}>
              {labels.remove}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }
}

/** A last column of row actions: not sortable, not hideable, and its header only for screen readers. */
export function paymentActionsColumn(
  onAction: PaymentActionsProps['onAction'],
  options: Pick<PaymentActionsProps, 'removable' | 'labels' | 'width'> = {},
): DataTableColumn<Payment> {
  // Only the menu's own options pass on, so a wider object can't replace the row, its readiness or the handler.
  let { removable, labels, width } = options
  return {
    id: 'actions',
    header: 'Actions',
    headerHidden: true,
    hideable: false,
    sortable: false,
    align: 'end',
    cell: (payment, { ready }) => (
      <PaymentActions
        payment={payment}
        ready={ready}
        onAction={onAction}
        removable={removable}
        labels={labels}
        width={width}
      />
    ),
  }
}

/** What an action did, for the status line under the examples. */
function describeAction(action: PaymentAction, payment: Payment | undefined, id: string, result: PaymentActionResult) {
  if (result === 'denied') return `Couldn’t copy payment ID ${id}: the browser didn’t allow it.`
  let who = payment?.email ?? id
  if (action === 'customer') return `Showing the customer ${who}.`
  if (action === 'details') return `Showing payment ${id}.`
  if (action === 'remove') return `Removed payment ${id}.`
  return `Copied payment ID ${id}.`
}

const stackStyles = css({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: space(3) })
const statusLine = css({ ...smallText, margin: 0, color: 'var(--muted-foreground)', overflowWrap: 'anywhere' })
const actionsRow = css({ display: 'flex', flexWrap: 'wrap', gap: space(2) })

/**
 * shadcn's payments demo: an email filter, a Columns menu, a sortable email
 * column, a checkbox per row and for the page, row actions, the selected
 * count, and pages of rows. Its state is the table's own. Copy payment ID
 * writes the id to the clipboard; the other actions only say what they would
 * show, since the example has no pages to open.
 */
export const DataTableDemo = clientEntry(
  import.meta.url,
  function DataTableDemo(handle: Handle<DataTableExampleProps>) {
    let message = ''
    let columns = [
      ...paymentColumns(),
      paymentActionsColumn((action, id, result) => {
        let payment = (handle.props.rows ?? payments).find((row) => row.id === id)
        message = describeAction(action, payment, id, result)
        void handle.update()
      }),
    ]

    return () => (
      <div mix={stackStyles}>
        <DataTable
          caption="Payments"
          rows={handle.props.rows ?? payments}
          columns={columns}
          getRowId={(payment) => payment.id}
          selectable
          filterColumn="email"
          columnsMenu
          defaultState={{ pageSize: 10, ...handle.props.defaultState }}
          labels={{ filter: 'Filter emails', filterPlaceholder: 'Filter emails…' }}
        />
        <p data-slot="data-table-action" role="status" mix={statusLine}>
          {message}
        </p>
      </div>
    )
  },
)

/**
 * The same payments with the state in the caller's hands: the example keeps
 * every part of it, shows it, and removes the selected rows that match the
 * filter. The page stays inside the pages that are left, and the selection
 * keeps only rows that exist.
 */
export const DataTableControlled = clientEntry(
  import.meta.url,
  function DataTableControlled(handle: Handle<DataTableExampleProps>) {
    let rows = [...(handle.props.rows ?? payments)]
    let state: DataTableState = { ...defaultDataTableState, pageSize: 2, ...handle.props.defaultState }
    let removed: string[] = []
    let message = ''
    let root: HTMLElement | undefined
    let removeButton: HTMLButtonElement | undefined
    let restoreButton: HTMLButtonElement | undefined

    function remove(ids: readonly string[]) {
      let gone = new Set(ids)
      removed = [...removed, ...ids]
      rows = rows.filter((payment) => !gone.has(payment.id))
      state = { ...state, selected: state.selected.filter((id) => !gone.has(id)) }
    }

    // An action that turns its own button off would drop focus to the page,
    // so focus moves on to the next control that still works.
    async function updateKeepingFocus(from: HTMLButtonElement | undefined, next: () => Array<HTMLElement | undefined>) {
      let held = from?.ownerDocument.activeElement === from
      await handle.update()
      if (!held || !from?.disabled) return
      let active = from.ownerDocument.activeElement
      if (active && active !== from && active !== from.ownerDocument.body) return
      next()
        .find((element) => element && !element.matches(':disabled'))
        ?.focus()
    }
    let filterInput = () => root?.querySelector<HTMLInputElement>('input[type="search"]') ?? undefined

    let columns = [
      ...paymentColumns(),
      paymentActionsColumn(
        (action, id, result) => {
          message = describeAction(
            action,
            rows.find((payment) => payment.id === id),
            id,
            result,
          )
          if (action === 'remove') remove([id])
          void handle.update()
        },
        { removable: true },
      ),
    ]

    return () => {
      let model = dataTableModel(rows, columns, state, { getRowId: (payment) => payment.id })
      let matchingSelected = model.selectedMatchingIds ?? []

      return (
        <div mix={[stackStyles, ref((element) => (root = element as HTMLElement))]}>
          <DataTable
            caption="Payments, controlled"
            rows={rows}
            columns={columns}
            getRowId={(payment) => payment.id}
            selectable
            filterColumn="email"
            pageSizes={[2, 5, 10]}
            state={state}
            labels={{ filter: 'Filter emails', filterPlaceholder: 'Filter emails…' }}
            mix={on(dataTableChangeType, (event) => {
              state = event.state
              void handle.update()
            })}
          />
          <div mix={actionsRow}>
            <Button
              variant="outline"
              size="sm"
              disabled={matchingSelected.length === 0}
              mix={[
                ref((element) => (removeButton = element as HTMLButtonElement)),
                on('click', () => {
                  // Only rows the filter shows go: a hidden selected row never takes an action by surprise.
                  message = `Removed ${matchingSelected.length} selected payment(s).`
                  remove(matchingSelected)
                  void updateKeepingFocus(removeButton, () => [restoreButton, filterInput()])
                }),
              ]}
            >
              Remove {matchingSelected.length} selected
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={removed.length === 0}
              mix={[
                ref((element) => (restoreButton = element as HTMLButtonElement)),
                on('click', () => {
                  rows = [...(handle.props.rows ?? payments)]
                  removed = []
                  message = 'Restored every payment.'
                  void updateKeepingFocus(restoreButton, () => [removeButton, filterInput()])
                }),
              ]}
            >
              Restore rows
            </Button>
          </div>
          <p data-slot="data-table-state" mix={statusLine}>
            Sort: {state.sort ? `${state.sort.column}, ${state.sort.direction}` : 'none'} · Page {model.page + 1} of{' '}
            {model.pageCount} · Selected: {model.selected.length ? model.selected.join(', ') : 'none'}
          </p>
          <p data-slot="data-table-action" role="status" mix={statusLine}>
            {message}
          </p>
        </div>
      )
    }
  },
)

/**
 * Answers a query the way a server would: it filters, sorts and pages the
 * rows, and counts the matches and the selected rows among them.
 */
export function queryPayments(
  source: readonly Payment[],
  state: DataTableState,
): { rows: Payment[]; rowCount: number; selectedRowCount: number } {
  let columns = paymentColumns()
  let matching = sortDataTableRows(filterDataTableRows(source, columns, state.filters), columns, state.sort)
  let page = clampDataTablePage(state.page, dataTablePageCount(matching.length, state.pageSize))
  let selected = new Set(state.selected)
  return {
    rows: matching.slice(page * state.pageSize, (page + 1) * state.pageSize),
    rowCount: matching.length,
    selectedRowCount: matching.filter((payment) => selected.has(payment.id)).length,
  }
}

export interface DataTableServerProps extends DataTableExampleProps {
  /** How long the made-up server takes to answer, in milliseconds. */
  delay?: number
  /** Makes the made-up server fail when the filter is this text. */
  failOn?: string
}

/**
 * Server results: the table shows the page an answer holds and asks for the
 * next with DataTableChangeEvent. The answer here comes from queryPayments()
 * after a short wait, as a fetch would, and an older answer that comes late
 * is dropped. The table marks itself busy while it waits, and shows an error
 * when the answer fails: filter for "fail" to see it.
 */
export const DataTableServer = clientEntry(
  import.meta.url,
  function DataTableServer(handle: Handle<DataTableServerProps>) {
    let source = handle.props.rows ?? payments
    let state: DataTableState = { ...defaultDataTableState, pageSize: 2, ...handle.props.defaultState }
    let answer = queryPayments(source, state)
    let status: DataTableStatus = 'ready'
    let request = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let columns = paymentColumns()
    handle.signal.addEventListener('abort', () => clearTimeout(timer))

    function ask(next: DataTableState) {
      state = next
      status = 'loading'
      let id = ++request
      let failOn = handle.props.failOn ?? 'fail'
      void handle.update()
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (id !== request) return
        if ((next.filters.email ?? '').trim() === failOn) {
          status = 'error'
          answer = { rows: [], rowCount: 0, selectedRowCount: 0 }
        } else {
          status = 'ready'
          // The rows answer this query; the count, the selection made while it waited.
          answer = queryPayments(source, state)
        }
        void handle.update()
      }, handle.props.delay ?? 400)
    }

    return () => (
      <DataTable
        caption="Payments from the server"
        rows={answer.rows}
        rowCount={answer.rowCount}
        selectedRowCount={answer.selectedRowCount}
        columns={columns}
        getRowId={(payment) => payment.id}
        selectable
        filterColumn="email"
        pageSizes={[2, 5, 10]}
        state={state}
        status={status}
        error="The made-up server failed. Change the filter to try again."
        labels={{ filter: 'Filter emails', filterPlaceholder: 'Filter emails…' }}
        mix={on(dataTableChangeType, (event) => {
          // Selection needs no new page. The made-up server counts the
          // selected rows that match at once; a real one would count them
          // with its next answer, or leave selectedRowCount out.
          if (event.change === 'selected') {
            state = event.state
            if (status === 'ready')
              answer = { ...answer, selectedRowCount: queryPayments(source, state).selectedRowCount }
            void handle.update()
          } else {
            ask(event.state)
          }
        })}
      />
    )
  },
)

export interface DataTableStatesProps {
  status: DataTableStatus
}

/** The loading, error and empty states. */
export const DataTableStates = clientEntry(
  import.meta.url,
  function DataTableStates(handle: Handle<DataTableStatesProps>) {
    let columns = paymentColumns()

    return () => {
      let { status } = handle.props
      return (
        <DataTable
          caption={`Payments, ${status === 'ready' ? 'empty' : status}`}
          rows={[]}
          columns={columns}
          getRowId={(payment) => payment.id}
          selectable
          status={status}
        />
      )
    }
  },
)

const arabicLabels: Partial<DataTableLabels> = {
  filter: 'تصفية البريد الإلكتروني',
  filterPlaceholder: 'تصفية البريد الإلكتروني…',
  noResults: 'لا توجد نتائج.',
  loading: 'جارٍ التحميل…',
  error: 'تعذّر تحميل الصفوف.',
  selectPage: 'تحديد كل صفوف هذه الصفحة',
  selectRow: (row) => `تحديد ${row}`,
  selected: (count, total) => `${count} من ${total} صف(وف) محدد.`,
  selectedHidden: (count) => `${count} صف(وف) محدد يخفيها الفلتر.`,
  selectedCount: (count) => `${count} صف(وف) محدد.`,
  columns: 'الأعمدة',
  rowsPerPage: 'صفوف في الصفحة',
  page: (page, pageCount) => `الصفحة ${page} من ${pageCount}`,
  pagination: 'صفحات الجدول',
  previous: 'السابق',
  next: 'التالي',
  pending: 'يبدأ الفرز والتصفية والتحديد عند تشغيل البرنامج النصي للصفحة.',
}

const arabicStatus: Record<Payment['status'], string> = {
  pending: 'قيد الانتظار',
  processing: 'قيد المعالجة',
  success: 'ناجح',
  failed: 'فشل',
}

// Engines' ICU data disagree on the digits Arabic uses by default: Node writes
// Latin digits and WebKit Arabic-Indic ones, so the server HTML and the
// browser would differ. Naming the numbering system makes them agree.
const arabic = 'ar-u-nu-latn'

// shadcn's RTL example's words, with the payment in the button's name as in the demo.
const arabicActionLabels: PaymentActionLabels = {
  trigger: (payment) => `إجراءات ${payment.email}`,
  actions: 'الإجراءات',
  copy: 'نسخ معرف الدفع',
  customer: 'عرض العميل',
  details: 'عرض تفاصيل الدفع',
  remove: 'إزالة الدفعة',
  copyDenied: (id) => `تعذّر نسخ معرف الدفع ${id}: لم يسمح المتصفح بذلك.`,
}

/** What an action did, in Arabic, for the status line under the example. */
function describeActionInArabic(
  action: PaymentAction,
  payment: Payment | undefined,
  id: string,
  result: PaymentActionResult,
) {
  if (result === 'denied') return arabicActionLabels.copyDenied(id)
  if (action === 'customer') return `عرض العميل ${payment?.email ?? id}.`
  if (action === 'details') return `عرض الدفعة ${id}.`
  if (action === 'remove') return `أُزيلت الدفعة ${id}.`
  return `نُسخ معرف الدفع ${id}.`
}

/** The demo in Arabic, right to left, as shadcn's RTL example, with the same row actions in Arabic. */
export const DataTableRtl = clientEntry(import.meta.url, function DataTableRtl(handle: Handle<DataTableExampleProps>) {
  let message = ''
  let columns: Array<DataTableColumn<Payment>> = [
    ...paymentColumns(arabic).map((column) => {
      if (column.id === 'status') {
        return {
          ...column,
          header: 'الحالة',
          value: (payment: Payment) => arabicStatus[payment.status],
        }
      }
      return { ...column, header: column.id === 'email' ? 'البريد الإلكتروني' : 'المبلغ' }
    }),
    {
      ...paymentActionsColumn(
        (action, id, result) => {
          let payment = (handle.props.rows ?? payments).find((row) => row.id === id)
          message = describeActionInArabic(action, payment, id, result)
          void handle.update()
        },
        { labels: arabicActionLabels, width: '10rem' },
      ),
      header: 'الإجراءات',
    },
  ]

  return () => (
    <div dir="rtl" lang="ar" mix={stackStyles}>
      <DataTable
        caption="المدفوعات"
        rows={handle.props.rows ?? payments}
        columns={columns}
        getRowId={(payment) => payment.id}
        selectable
        filterColumn="email"
        columnsMenu
        columnsMenuWidth="8rem"
        locale={arabic}
        defaultState={handle.props.defaultState}
        labels={arabicLabels}
      />
      <p data-slot="data-table-action" role="status" mix={statusLine}>
        {message}
      </p>
    </div>
  )
})
