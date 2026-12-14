"use client"

import { Children, Fragment, createContext, createElement, startTransition, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ComponentType, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, CirclePlusIcon, Columns3Icon, LoaderCircleIcon, XIcon } from "lucide-react"
import { columnFacetingFeature, columnFilteringFeature, columnVisibilityFeature, constructFilterFn, createColumnHelper, createFacetedRowModel, createFacetedUniqueValues, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, filterFns, flexRender, globalFilteringFeature, metaHelper, rowPaginationFeature, rowSelectionFeature, rowSortingFeature, sortFns, tableFeatures, useTable, type CellData, type Column, type ColumnDef, type Header, type ReactTable, type Row, type RowData, type Table, type TableOptions } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Area, AreaChart, Bar, BarChart, Cell, LabelList, Line, LineChart, Rectangle, ReferenceLine, ResponsiveContainer, Text, Tooltip, XAxis, YAxis, useActiveTooltipDataPoints, useActiveTooltipLabel, usePlotArea, useXAxisScale, type BarProps, type BarShapeProps, type LineProps, type TooltipContentProps } from "recharts"
import { type NameType, type ValueType } from "recharts/types/component/DefaultTooltipContent"

// ---- inlined from registry/components/dashboardblocks/block-state.tsx ----
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn(
        'bg-muted animate-pulse rounded-md motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  )
}

function SkeletonText({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      aria-hidden
      className={cn(
        'bg-muted inline-block h-[0.8em] max-w-full animate-pulse rounded-sm align-middle motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  )
}

type BlockStatus = 'loading' | 'error'

type BlockState = BlockStatus | 'empty'

type BlockData = readonly unknown[] | string | number | object | null | undefined

interface BlockStateProps {
  /**
   * Shown under "Couldn’t load" while `status` is `'error'`: one sentence for people on
   * what went wrong and what to do, such as `The query took too long. Try a shorter range.`
   * Never the raw error.
   */
  errorMessage?: string
  status?: BlockStatus
}

const BlockStateContext = createContext<{ errorMessage?: string; state?: BlockState }>({})

/** `data` is empty when it's left out, `null`, `''` or `[]`. */
function getBlockState(status: BlockStatus | undefined, data: BlockData) {
  if (status) return status
  const empty =
    data === undefined ||
    data === null ||
    data === '' ||
    (Array.isArray(data) && data.length === 0)
  return empty ? ('empty' as const) : undefined
}

interface BlockStateProviderProps {
  children: ReactNode
  errorMessage?: string
  state?: BlockState
}

function BlockStateProvider({ children, errorMessage, state }: BlockStateProviderProps) {
  const outer = useContext(BlockStateContext)
  const message = errorMessage ?? outer.errorMessage
  const value = useMemo(() => ({ errorMessage: message, state }), [message, state])
  return <BlockStateContext.Provider value={value}>{children}</BlockStateContext.Provider>
}

function useBlockState() {
  return useContext(BlockStateContext).state
}

const blockStateMessages = {
  empty: 'No data',
  error: 'Couldn’t load',
}

interface BlockStateTextProps {
  className?: string
  /** Says what belongs here when there's nothing yet, in place of "No data". */
  emptyMessage?: ReactNode
  /** Shows this state instead of the block's own. */
  state?: BlockState
  /** `short` sizes the loading placeholder to fit beside a title. @default 'sentence' */
  variant?: 'sentence' | 'short'
}

function BlockStateText({
  className,
  emptyMessage,
  state: shown,
  variant = 'sentence',
}: BlockStateTextProps) {
  const { errorMessage, state: blockState } = useContext(BlockStateContext)
  const state = shown ?? blockState
  if (!state) return null

  if (state === 'loading') {
    return (
      <span data-slot='block-state-text' className={cn('block', className)}>
        <SkeletonText className={variant === 'short' ? 'w-16' : 'w-48'} />
        <span className='sr-only'>Loading</span>
      </span>
    )
  }

  return (
    <span
      data-slot='block-state-text'
      className={cn(
        'block',
        state === 'error' ? 'text-red-700 dark:text-red-400' : 'text-muted-foreground',
        className,
        'text-xl font-light tracking-normal',
      )}
    >
      {state === 'error' && errorMessage ? (
        <>
          <span className='block'>{blockStateMessages.error}</span>
          <span className='text-muted-foreground mt-1 block max-w-prose text-sm font-normal text-pretty whitespace-normal'>
            {errorMessage}
          </span>
        </>
      ) : state === 'empty' && emptyMessage ? (
        emptyMessage
      ) : (
        blockStateMessages[state]
      )}
    </span>
  )
}

interface BlockReadyProps {
  children: ReactNode
  /** Sizes the placeholder line shown while loading, such as `text-xs`. */
  className?: string
}

function BlockReady({ children, className }: BlockReadyProps) {
  const state = useBlockState()
  if (!state) return children
  if (state !== 'loading') return null
  return (
    <span className={cn('block', className)}>
      <SkeletonText className='w-2/3' />
    </span>
  )
}

interface BlockStateRowsProps {
  className?: string
  /** Says what belongs here when there's nothing yet, in place of "No data". */
  emptyMessage?: ReactNode
  /** How many rows to sketch while loading. @default 4 */
  rows?: number
  /** Drawn while loading in place of the default rows: the block's own rows and headings in outline, which lay themselves out, so the list keeps its shape when they arrive. `className` then styles only the message. */
  skeleton?: ReactNode
}

function BlockStateRows({
  className,
  emptyMessage,
  rows = 4,
  skeleton,
}: BlockStateRowsProps) {
  const state = useBlockState()
  if (!state) return null

  if (state !== 'loading') {
    return (
      <BlockStateText
        className={cn('py-2.5 text-sm', className)}
        emptyMessage={emptyMessage}
      />
    )
  }

  if (skeleton) {
    return (
      <div data-slot='block-state-rows'>
        <span className='sr-only'>Loading</span>
        <div aria-hidden>{skeleton}</div>
      </div>
    )
  }

  return (
    <div data-slot='block-state-rows' className={className}>
      <span className='sr-only'>Loading</span>
      <ul aria-hidden className='flex flex-col'>
        {Array.from({ length: rows }, (_, index) => (
          <li
            key={index}
            className='flex items-center gap-4 border-b py-2.5 text-sm last:border-b-0'
          >
            <SkeletonText className='w-1/3' />
            <SkeletonText className='ml-auto w-16' />
          </li>
        ))}
      </ul>
    </div>
  )
}

interface BlockBusyProps {
  busy: boolean
  children: ReactNode
  className?: string
  label: string
}

function BlockBusy({ busy, children, className, label }: BlockBusyProps) {
  return (
    <>
      <div
        aria-busy={busy}
        inert={busy}
        className={cn(
          'transition-opacity duration-200 motion-reduce:transition-none',
          busy && 'opacity-50',
          className,
        )}
      >
        {children}
      </div>
      {/* Outside the aria-busy element, whose changes screen readers hold back. */}
      <span role='status' className='sr-only'>
        {busy ? `${label}…` : ''}
      </span>
    </>
  )
}

function BlockBusyIndicator({
  className,
  label = 'Updating',
}: {
  className?: string
  label?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'text-muted-foreground inline-flex items-center gap-1.5 text-xs',
        className,
      )}
    >
      <LoaderCircleIcon
        className='size-3.5 animate-spin motion-reduce:animate-none'
      />
      {label}
    </span>
  )
}

interface BlockMessageProps {
  action?: ReactNode
  className?: string
  description?: ReactNode
  icon?: ReactNode
  title: string
  tone?: 'default' | 'error'
}

function BlockMessage({
  action,
  className,
  description,
  icon,
  title,
  tone = 'default',
}: BlockMessageProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-6 py-10 text-center',
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden
          className={cn(
            'flex size-10 items-center justify-center rounded-full [&_svg]:size-5',
            tone === 'error'
              ? 'bg-destructive/10 text-destructive'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {icon}
        </span>
      )}
      <div className='flex max-w-xs flex-col gap-1'>
        <p className='text-sm font-medium'>{title}</p>
        {description && (
          <p className='text-muted-foreground text-sm text-pretty'>{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}

type LoadStatus = 'idle' | 'loading' | 'refreshing' | 'success' | 'error'

function useBlockData<T>(load: () => Promise<T>, { keepData = true } = {}) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<unknown>(undefined)
  const [status, setStatus] = useState<LoadStatus>('idle')
  const hasData = useRef(false)
  const loadRef = useRef(load)

  useEffect(() => {
    loadRef.current = load
  }, [load])

  const reload = useCallback(
    async (options: { clear?: boolean } = {}) => {
      const refresh = keepData && hasData.current && !options.clear
      if (options.clear) {
        hasData.current = false
        setData(undefined)
      }
      setStatus(refresh ? 'refreshing' : 'loading')
      setError(undefined)
      try {
        const next = await loadRef.current()
        hasData.current = true
        startTransition(() => {
          setData(next)
          setStatus('success')
        })
      } catch (caught) {
        startTransition(() => {
          setError(caught)
          setStatus('error')
        })
      }
    },
    [keepData],
  )

  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    void reload()
  }, [reload])

  return { data, error, reload, status }
}

export { BlockBusy, BlockBusyIndicator, BlockMessage, BlockReady, BlockStateProvider, BlockStateRows, BlockStateText, Skeleton, SkeletonText, getBlockState, useBlockData, useBlockState };

export type { BlockBusyProps, BlockData, BlockMessageProps, BlockReadyProps, BlockState, BlockStateProps, BlockStateProviderProps, BlockStateRowsProps, BlockStateTextProps, BlockStatus, LoadStatus };

// ---- inlined from registry/components/dashboardblocks/details.tsx ----
function Details({ children, className, ...props }: ComponentProps<'span'>) {
  const parts = Children.toArray(children)

  return (
    <span data-slot='details' className={cn(className)} {...props}>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              {' '}
              <span aria-hidden>·</span>
              {' '}
            </>
          )}
          {part}
        </Fragment>
      ))}
    </span>
  )
}

export { Details };

// ---- inlined from registry/components/dashboardblocks/link.tsx ----
type LinkProps = ComponentProps<'a'> & { href: string }

/** A link that takes anchor props with a string `href`, such as Next.js's `Link`. */
type LinkComponent = ComponentType<LinkProps>

const LinkContext = createContext<LinkComponent | 'a'>('a')

const NavigateContext = createContext<((href: string) => void) | undefined>(undefined)

interface LinkProviderProps {
  children: ReactNode
  component: LinkComponent
  /** Opens an in-app href with your router, for links that must not prefetch, such as one a model wrote. Leave out for a full page load. */
  navigate?: (href: string) => void
}

function LinkProvider({ children, component, navigate }: LinkProviderProps) {
  return (
    <LinkContext.Provider value={component}>
      <NavigateContext.Provider value={navigate}>{children}</NavigateContext.Provider>
    </LinkContext.Provider>
  )
}

/** The router's `navigate` from `LinkProvider`, if it has one. */
function useLinkNavigate() {
  return useContext(NavigateContext)
}

/** A primary click with no modifier key, which opens a link in place rather than in a new tab or window. */
function isPlainClick(
  event: Pick<MouseEvent, 'altKey' | 'button' | 'ctrlKey' | 'metaKey' | 'shiftKey'>,
) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

function Link({ children, href, ...props }: Omit<LinkProps, 'href'> & { href?: string }) {
  const Component = useContext(LinkContext)
  if (href === undefined) return <a {...props}>{children}</a>
  // Not JSX: eslint-plugin-react-hooks reads a component from context as one created during render (static-components), though it's the same one on every render.
  return createElement(Component, { href, ...props }, children)
}

export { isPlainClick, Link, LinkProvider, useLinkNavigate };

export type { LinkComponent, LinkProps, LinkProviderProps };

// ---- inlined from registry/lib/dashboardblocks/format.ts ----
const LOCALE = 'en-US'
const MINUS = '−'

const cache = new Map<string, Intl.NumberFormat>()

function numberFormat(options: Intl.NumberFormatOptions) {
  const key = JSON.stringify(options)
  let format = cache.get(key)
  if (!format) {
    format = new Intl.NumberFormat(LOCALE, options)
    cache.set(key, format)
  }
  return format
}

interface FormatOptions {
  /** @default 1 */
  maximumFractionDigits?: number
  /** @default 0 */
  minimumFractionDigits?: number
}

function formatNumber(value: number, options: FormatOptions = {}) {
  return numberFormat({ maximumFractionDigits: 1, ...options }).format(value)
}

/** A whole count, such as a balance of credits, with a real minus below 0: `−1,250`. */
function formatCount(value: number) {
  const rounded = Math.round(value)
  const text = numberFormat({ maximumFractionDigits: 0 }).format(Math.abs(rounded))
  return rounded < 0 ? `${MINUS}${text}` : text
}

function formatCompact(value: number) {
  return numberFormat({ maximumFractionDigits: 1, notation: 'compact' }).format(value)
}

/**
 * How many decimals a money metric shows. It's chosen for the metric, never for the value, so a column never mixes `$49.00` with `$2,240`.
 * - `whole`: `$48,290`, for totals, MRR and KPIs.
 * - `exact`: the currency's minor units, `$49.00` (`¥4,900`), for an amount someone pays, is owed or is charged: invoices, payments, prices, line items.
 * - `fine`: `exact`, with amounts under one unit to two significant digits (`$0.42`, `$0.0042`), for per-request costs.
 */
type CurrencyPrecision = 'whole' | 'exact' | 'fine'

interface CurrencyOptions {
  /** `$48K` instead of `$48,290`. */
  compact?: boolean
  /** Rounds a compact amount to this many significant digits, `3` for `$3.58M` and `$437K`, in place of one decimal. */
  significant?: number
  /** @default 'USD' */
  currency?: string
  /** @default 'whole' */
  precision?: CurrencyPrecision
}

function getCurrencyDigits(currency = 'USD') {
  return (
    numberFormat({ currency, style: 'currency' }).resolvedOptions()
      .maximumFractionDigits ?? 2
  )
}

/** A money value in the currency's smallest unit, rounded half away from zero: $1.005 is 101 cents. */
function toMinorUnits(value: number, currency = 'USD') {
  const scale = 10 ** getCurrencyDigits(currency)
  // The epsilon keeps 1.005 from rounding down because it's stored as 1.00499…
  return Math.sign(value) * Math.round(Math.abs(value) * scale + 1e-6)
}

/** The symbol written before an amount: `$` for USD, `€` for EUR, `£` for GBP. */
function getCurrencySymbol(currency = 'USD') {
  return (
    numberFormat({ currency, currencyDisplay: 'narrowSymbol', style: 'currency' })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value ?? currency
  )
}

function currencyDigits(value: number, currency: string, precision: CurrencyPrecision) {
  if (precision === 'whole') return 0
  const digits = getCurrencyDigits(currency)
  const rounded = Math.abs(Number(value.toPrecision(2)))
  if (precision === 'exact' || rounded === 0 || rounded >= 1) return digits
  return Math.max(digits, 1 - Math.floor(Math.log10(rounded)))
}

function formatCurrency(value: number, options: CurrencyOptions = {}) {
  const { compact = false, currency = 'USD', precision = 'whole', significant } = options
  if (compact) {
    return numberFormat({
      currency,
      notation: 'compact',
      style: 'currency',
      ...(significant
        ? { maximumSignificantDigits: significant }
        : { maximumFractionDigits: 1, minimumFractionDigits: 0 }),
    }).format(value)
  }
  const digits = currencyDigits(value, currency, precision)
  return numberFormat({
    currency,
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    style: 'currency',
  }).format(value)
}

const ordinalRules = new Intl.PluralRules(LOCALE, { type: 'ordinal' })
const ordinalSuffixes: Record<Intl.LDMLPluralRule, string> = {
  few: 'rd',
  many: 'th',
  one: 'st',
  other: 'th',
  two: 'nd',
  zero: 'th',
}

/** `1st`, `2nd`, `23rd`. */
function formatOrdinal(value: number) {
  return `${formatNumber(value, { maximumFractionDigits: 0 })}${ordinalSuffixes[ordinalRules.select(value)]}`
}

const listFormat = new Intl.ListFormat(LOCALE, { style: 'long', type: 'conjunction' })
const orListFormat = new Intl.ListFormat(LOCALE, { style: 'long', type: 'disjunction' })

/** `Ada`, `Ada and Lin`, `Ada, Lin, and Sam`. */
/** Joins with "and", or with "or" for choices: `formatList(['Germany', 'France'], 'or')`. */
function formatList(items: string[], joiner: 'and' | 'or' = 'and') {
  return (joiner === 'or' ? orListFormat : listFormat).format(items)
}

/** Takes a ratio: `0.125` is `12.5%`. */
function formatPercent(ratio: number, options: FormatOptions = {}) {
  return numberFormat({ maximumFractionDigits: 1, style: 'percent', ...options }).format(
    ratio,
  )
}

/** One part's share of a whole: `<0.1%` for a sliver, and a second decimal between 99% and 100%, where `99.5%` can't tell `99.46%` from `99.54%`. */
function formatShare(ratio: number) {
  if (ratio > 0 && ratio < 0.001) return `<${formatPercent(0.001)}`
  return formatPercent(ratio, {
    maximumFractionDigits: ratio > 0.99 && ratio < 1 ? 2 : 1,
  })
}

/** A difference with its sign, written with a real minus: `+12`, `−3.5`, `0`. */
function formatSigned(value: number, format: (value: number) => string = formatNumber) {
  if (value === 0) return format(0)
  return `${value > 0 ? '+' : MINUS}${format(Math.abs(value))}`
}

/** Percentage points: `1.2 pts`, `1 pt`. */
function formatPoints(value: number, options: FormatOptions = {}) {
  const text = formatNumber(value, options)
  return `${text} ${Math.abs(value) === 1 ? 'pt' : 'pts'}`
}

const dateCache = new Map<string, Intl.DateTimeFormat>()

function dateFormat(options: Intl.DateTimeFormatOptions) {
  const key = JSON.stringify(options)
  let format = dateCache.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(LOCALE, options)
    dateCache.set(key, format)
  }
  return format
}

/** An instant (a `Date`, a timestamp in milliseconds or an ISO string), or a `YYYY-MM-DD` calendar day. */
type DateInput = Date | number | string

const isCalendarDay = (date: DateInput): date is string =>
  typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)

/** A `YYYY-MM-DD` string is that calendar day, at midnight UTC; any other date string is an instant. */
function toDate(date: DateInput) {
  if (date instanceof Date) return date
  if (typeof date === 'number') return new Date(date)
  return new Date(isCalendarDay(date) ? `${date}T00:00:00Z` : date)
}

interface ZonedParts {
  day: number
  hour: number
  minute: number
  /** 1 to 12. */
  month: number
  second: number
  year: number
}

/** The wall-clock reading of an instant in `timeZone`, for date math. A `YYYY-MM-DD` string is that day in every zone. */
function zonedParts(date: DateInput, timeZone: string): ZonedParts {
  const parts = dateFormat({
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
    minute: 'numeric',
    month: 'numeric',
    second: 'numeric',
    timeZone: isCalendarDay(date) ? 'UTC' : timeZone,
    year: 'numeric',
  }).formatToParts(toDate(date))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((candidate) => candidate.type === type)?.value)
  return {
    day: part('day'),
    hour: part('hour'),
    minute: part('minute'),
    month: part('month'),
    second: part('second'),
    year: part('year'),
  }
}

const pad = (value: number) => String(value).padStart(2, '0')

/** The `YYYY-MM-DD` day an instant falls on in `timeZone`. */
function dayIn(date: DateInput, timeZone: string) {
  const { day, month, year } = zonedParts(date, timeZone)
  return `${year}-${pad(month)}-${pad(day)}`
}

/** The canonical IANA name for `timeZone` (`America/New_York`), or `null` when this runtime doesn't know it. Without one, the runtime's own zone. */
function resolveTimeZone(timeZone?: string) {
  try {
    return dateFormat(timeZone === undefined ? {} : { timeZone }).resolvedOptions()
      .timeZone
  } catch {
    return null
  }
}

type HourCycle = 'h12' | 'h23'

/**
 * The clock `locale` reads: `h23` for 15:42, `h12` for 3:42 PM. Without one, the runtime's own
 * locale, which differs between a server and a browser: read it after hydration.
 */
function resolveHourCycle(locale?: string): HourCycle {
  const cycle = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions()
    .hourCycle
  return cycle === 'h11' || cycle === 'h12' ? 'h12' : 'h23'
}

/** Whether `timeZone` is an IANA name this runtime knows, such as `Europe/London`. */
function isTimeZone(timeZone: string) {
  return resolveTimeZone(timeZone) !== null
}

/** The zone's offset from GMT at `date`: `GMT-5`, `GMT+5:30`, `GMT`. */
function formatTimeZoneOffset(date: DateInput, timeZone: string) {
  const offset = dateFormat({ timeZone, timeZoneName: 'shortOffset' })
    .formatToParts(toDate(date))
    .find((part) => part.type === 'timeZoneName')?.value
  // ICU 78 (Node 26, Chrome 153) writes a zero offset as `GMT+0`, earlier versions as `GMT`.
  return !offset || offset === 'GMT+0' ? 'GMT' : offset
}

/** `Dec 14` in `now`'s year, `Dec 14, 2026` in another or without `now`. An instant is read in `timeZone`; a `YYYY-MM-DD` string is that day. */
function formatDay(date: DateInput, now?: DateInput, timeZone = 'UTC') {
  const zone = isCalendarDay(date) ? 'UTC' : timeZone
  const year = (value: DateInput) => dayIn(toDate(value), zone).slice(0, 4)
  const sameYear = now !== undefined && year(date) === year(now)
  return formatDate(date, sameYear ? 'day' : 'date', zone)
}

const DATE_STYLES = {
  /** `15:42:07`, a 24-hour clock with seconds, for logs, traces and audit trails. */
  clock: { hour: '2-digit', hourCycle: 'h23', minute: '2-digit', second: '2-digit' },
  /** `15:42:07 UTC` */
  'clock-zone': {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  },
  /** `Dec 14, 2026` */
  date: { day: 'numeric', month: 'short', year: 'numeric' },
  /** `Dec 14, 2026, 15:42:07 UTC`, an event in a log someone may compare with another system's. */
  'date-clock-zone': {
    day: 'numeric',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: 'short',
    second: '2-digit',
    timeZoneName: 'short',
    year: 'numeric',
  },
  /** `Dec 14, 2026, 3:42 PM` */
  'date-time': {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    year: 'numeric',
  },
  /** `Dec 14` */
  day: { day: 'numeric', month: 'short' },
  /** `Dec 14, 15:42`, a log line from another day. */
  'day-clock': {
    day: 'numeric',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: 'short',
  },
  /** `Dec 14, 3:42 PM` */
  'day-time': { day: 'numeric', hour: 'numeric', minute: '2-digit', month: 'short' },
  /** `3 PM`, an hour of the day on its own, such as a bar in a chart of the day's hours. */
  hour: { hour: 'numeric' },
  /** `Oct` */
  month: { month: 'short' },
  /** `October` */
  'month-long': { month: 'long' },
  /** `October 2026` */
  'month-long-year': { month: 'long', year: 'numeric' },
  /** `Oct 2026` */
  'month-year': { month: 'short', year: 'numeric' },
  /** `3:42 PM` */
  time: { hour: 'numeric', minute: '2-digit' },
  /** `15:42`, for someone who reads a 24-hour clock. */
  'time-24': { hour: '2-digit', hourCycle: 'h23', minute: '2-digit' },
  /** `15:42 UTC`, an incident or a log line read across zones. */
  'time-24-zone': {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    timeZoneName: 'short',
  },
  /** `3:42 PM UTC` */
  'time-zone': { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' },
  /** `Mon` */
  weekday: { weekday: 'short' },
  /** `Mon, Dec 14` */
  'weekday-day': { day: 'numeric', month: 'short', weekday: 'short' },
  /** `Mon, 3:42 PM`, a time later this week. */
  'weekday-time': { hour: 'numeric', minute: '2-digit', weekday: 'short' },
  /** `Mon, Dec 14, 2026` */
  'weekday-date': { day: 'numeric', month: 'short', weekday: 'short', year: 'numeric' },
  /** `Mon, Dec 14, 3:42 PM` */
  'weekday-day-time': {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    weekday: 'short',
  },
  /** `Mon, Dec 14, 3:42 PM UTC`, a handover or a deadline people in other zones read. */
  'weekday-day-time-zone': {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    timeZoneName: 'short',
    weekday: 'short',
  },
  /** `Dec 14, 15:42 UTC` */
  'day-clock-zone': {
    day: 'numeric',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: 'short',
    timeZoneName: 'short',
  },
  /** `Monday` */
  'weekday-long': { weekday: 'long' },
  /** `Monday, Dec 14` */
  'weekday-long-day': { day: 'numeric', month: 'short', weekday: 'long' },
  /** `M` */
  'weekday-narrow': { weekday: 'narrow' },
  /** `2026` */
  year: { year: 'numeric' },
} satisfies Record<string, Intl.DateTimeFormatOptions>

type DateStyle = keyof typeof DATE_STYLES

/** Writes a date in one of the library's styles, read in `timeZone`. A `YYYY-MM-DD` string is that day in any zone. */
function formatDate(date: DateInput, style: DateStyle, timeZone = 'UTC') {
  return (
    dateFormat({
      ...DATE_STYLES[style],
      timeZone: isCalendarDay(date) ? 'UTC' : timeZone,
    })
      .format(toDate(date))
      // Some ICU versions put a narrow no-break space before AM and PM; the server's and the browser's text must match.
      .replace(/\u202f/g, ' ')
  )
}

interface DateRangeOptions {
  /** `' to '` in a sentence. @default ' – ' */
  joiner?: string
  /** @default 'UTC' */
  timeZone?: string
  /** Ends a range within one year with it too: `Mar 3 – 9, 2026`. */
  year?: boolean
}

/** `Mar 3 – 9`, `Mar 28 – Apr 3`, `Dec 28, 2025 – Jan 3, 2026`. */
function formatDateRange(
  { end, start }: { end: Date; start: Date },
  { joiner = ' – ', timeZone = 'UTC', year = false }: DateRangeOptions = {},
) {
  const from = zonedParts(start, timeZone)
  const to = zonedParts(end, timeZone)
  if (from.year !== to.year) {
    return `${formatDate(start, 'date', timeZone)}${joiner}${formatDate(end, 'date', timeZone)}`
  }
  const first = formatDate(start, 'day', timeZone)
  const range =
    from.month !== to.month
      ? `${first}${joiner}${formatDate(end, 'day', timeZone)}`
      : from.day !== to.day
        ? `${first}${joiner}${to.day}`
        : first
  return year ? `${range}, ${to.year}` : range
}

/** Two times of day joined by an en dash, such as `16:00 – 17:00`, each in `style`. */
function formatTimeRange(
  { end, start }: { end: DateInput; start: DateInput },
  style: 'time' | 'time-24',
  timeZone = 'UTC',
) {
  return `${formatDate(start, style, timeZone)} – ${formatDate(end, style, timeZone)}`
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const relativeCache = new Map<string, Intl.RelativeTimeFormat>()

function relativeFormat(style: Intl.RelativeTimeFormatStyle) {
  let format = relativeCache.get(style)
  if (!format) {
    format = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto', style })
    relativeCache.set(style, format)
  }
  return format
}

/** Calendar days from `now` to `date` in `timeZone`: `-1` is yesterday. A `YYYY-MM-DD` string is that day wherever the reader is. */
function daysBetween(now: DateInput, date: DateInput, timeZone: string) {
  return Math.round(
    (Date.parse(dayIn(date, timeZone)) - Date.parse(dayIn(now, timeZone))) / DAY,
  )
}

/** A count of calendar days from today: `today`, `tomorrow`, `in 12 days`, `3 days ago`. */
function formatRelativeDays(days: number, style: Intl.RelativeTimeFormatStyle = 'long') {
  return relativeFormat(style).format(days, 'day')
}

/** A heading for a day of a list or an agenda: `Today`, `Yesterday`, `Tomorrow`, then `Monday, Dec 14`. */
function formatDayHeading(date: DateInput, now: Date, timeZone = 'UTC') {
  const days = daysBetween(now, toDate(date), isCalendarDay(date) ? 'UTC' : timeZone)
  if (days === 0) return 'Today'
  if (days === -1) return 'Yesterday'
  if (days === 1) return 'Tomorrow'
  return formatDate(date, 'weekday-long-day', timeZone)
}

/**
 * When something starts again, to follow "resets": `at 4:00 PM` today, `Wednesday at 1:00 PM` in
 * the next six days, then `Nov 13 at 1:00 PM`, where a weekday would read as today.
 * Pass a fixed `now`, so the server and the browser write the same text.
 */
function formatResetTime(date: DateInput, now: Date, timeZone = 'UTC') {
  const time = formatDate(date, 'time', timeZone)
  const days = daysBetween(now, date, timeZone)
  if (days <= 0) return `at ${time}`
  const day = formatDate(date, days < 7 ? 'weekday-long' : 'day', timeZone)
  return `${day} at ${time}`
}

interface RelativeTimeOptions {
  /** Counts the last minute in seconds, `12 sec. ago`, for something that updates live, such as when data last arrived. `just now` stays for the first 5. */
  seconds?: boolean
  /** @default 'short' */
  style?: Intl.RelativeTimeFormatStyle
  /** @default 'UTC' */
  timeZone?: string
}

/**
 * How long ago or how soon, past or future: `just now`, `5 min. ago`, `in 3 hr.`, `3:42 PM` earlier today, `yesterday`, `in 3 days`, then the day (`Oct 6`).
 * Pass a fixed `now`, so the server and the browser write the same text.
 */
function formatRelativeTime(
  date: DateInput,
  now: Date,
  { seconds = false, style = 'short', timeZone = 'UTC' }: RelativeTimeOptions = {},
) {
  const instant = toDate(date)
  const difference = instant.getTime() - now.getTime()
  const sign = difference < 0 ? -1 : 1
  const elapsed = Math.abs(difference)
  const format = relativeFormat(style)
  if (seconds && difference <= 0 && elapsed >= 5000 && elapsed < MINUTE)
    return format.format(-Math.floor(elapsed / 1000), 'second')
  if (elapsed < MINUTE) return difference <= 0 ? 'just now' : format.format(1, 'minute')
  if (elapsed < HOUR) return format.format(sign * Math.floor(elapsed / MINUTE), 'minute')
  if (elapsed < 12 * HOUR) return format.format(sign * Math.floor(elapsed / HOUR), 'hour')
  const days = daysBetween(now, instant, timeZone)
  if (days === 0) return formatDate(instant, 'time', timeZone)
  if (Math.abs(days) < 7) return format.format(days, 'day')
  return formatDay(instant, now, timeZone)
}

interface DurationOptions {
  /** `minute` drops the seconds, for time tracked on work: `2 h 59 min`, `0 min`. @default 'millisecond' */
  smallest?: 'millisecond' | 'minute'
  /** `rough` gives one unit up to days, with one decimal under 10, for a typical wait such as a median: `6 min`, `4.5 h`, `1.8 days`. @default 'exact' */
  style?: 'exact' | 'rough'
}

function roughDuration(ms: number) {
  const units: [number, string, string][] = [
    [86_400_000, 'day', 'days'],
    [3_600_000, 'h', 'h'],
    [60_000, 'min', 'min'],
    [1000, 's', 's'],
  ]
  const [size, one, many] = units.find(([size]) => ms >= size) ?? units[units.length - 1]
  const amount = ms / size
  const value = amount < 10 ? Math.floor(amount * 10) / 10 : Math.floor(amount)
  return `${value}\u00a0${value === 1 ? one : many}`
}

/** A length of time from milliseconds, for thinking, tool calls and runs: `640 ms`, `4.2 s`, `2 min 5 s`, `1 h 20 min`; or roughly, `1.8 days`. */
function formatDuration(
  ms: number,
  { smallest = 'millisecond', style = 'exact' }: DurationOptions = {},
) {
  if (style === 'rough') return roughDuration(ms)
  const unit = (value: number, name: string) => `${value}\u00a0${name}`
  if (smallest === 'minute' && ms < 60_000) return unit(0, 'min')
  if (ms < 1000) return unit(Math.floor(ms), 'ms')
  if (ms < 10_000) return unit(Math.floor(ms / 100) / 10, 's')
  const seconds = Math.floor(ms / 1000)
  if (seconds < 60) return unit(seconds, 's')
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    const rest = smallest === 'minute' ? 0 : seconds % 60
    return rest ? `${unit(minutes, 'min')} ${unit(rest, 's')}` : unit(minutes, 'min')
  }
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${unit(hours, 'h')} ${unit(rest, 'min')}` : unit(hours, 'h')
}

/** A running timer from milliseconds, hours first: `0:04:09`, `2:59:58`, `12:00:00`. */
function formatTimer(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(seconds / 3600)
  return `${hours}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`
}

/** Time left on a countdown, rounded up to the second so it reaches `0:00` only when the time is up: `4:12`, `0:09`, `1:04:09`. */
function formatCountdown(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const rest = pad(seconds % 60)
  return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`
}

/** Joins the parts that are set with ` · `. */
function joinDetails(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' · ')
}

export { formatCount, dayIn, daysBetween, formatCompact, formatCountdown, formatCurrency, formatDate, formatDateRange, formatDay, formatDayHeading, formatDuration, formatList, formatNumber, formatOrdinal, formatPercent, formatShare, formatPoints, formatRelativeDays, formatRelativeTime, formatResetTime, formatSigned, formatTimeRange, formatTimer, formatTimeZoneOffset, getCurrencyDigits, getCurrencySymbol, isTimeZone, joinDetails, resolveHourCycle, resolveTimeZone, toMinorUnits, zonedParts };

export type { CurrencyOptions, DateRangeOptions, CurrencyPrecision, DateInput, DateStyle, DurationOptions, FormatOptions, HourCycle, RelativeTimeOptions, ZonedParts };

// ---- inlined from registry/components/dashboardblocks/table.tsx ----
/* oxlint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role -- explicit roles keep the table's semantics when a class changes its display */



type DataTableDensity = 'default' | 'compact'

interface DataTableProps extends ComponentProps<'table'> {
  /** Read by screen readers only, and names the table's scrolling region. */
  caption?: ReactNode
  /** `'compact'` fits a small table inside a headline block: rows `py-2.5`, no fixed row height. @default 'default' */
  density?: DataTableDensity
  /** `false` leaves out the scrolling wrapper, for a parent that scrolls the table itself (a virtual list). @default true */
  scroll?: boolean
}

function useOverflows() {
  const ref = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)

  useEffect(() => {
    const container = ref.current
    if (!container) return
    const observer = new ResizeObserver(() => {
      container.style.setProperty(
        '--data-table-visible-width',
        `${container.clientWidth}px`,
      )
      setOverflows(container.scrollWidth > container.clientWidth)
    })
    observer.observe(container)
    if (container.firstElementChild) observer.observe(container.firstElementChild)
    return () => observer.disconnect()
  }, [])

  return [ref, overflows] as const
}

function DataTable({
  caption,
  children,
  className,
  density = 'default',
  scroll = true,
  ...props
}: DataTableProps) {
  const captionId = useId()
  const [containerRef, overflows] = useOverflows()

  const table = (
    <table
      role='table'
      data-slot='data-table'
      className={cn(
        'w-full border-collapse text-sm',
        density === 'compact' &&
          '[--data-table-cell-height:auto] [--data-table-cell-py:0.625rem] [--data-table-head-height:2rem]',
        className,
      )}
      {...props}
    >
      {caption && (
        <caption id={captionId} className='sr-only'>
          {caption}
        </caption>
      )}
      {children}
    </table>
  )

  if (!scroll) return table

  return (
    <div
      ref={containerRef}
      data-slot='data-table-container'
      role={overflows && caption ? 'region' : undefined}
      aria-labelledby={overflows && caption ? captionId : undefined}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a table wider than its box scrolls, and keyboard users need to reach the columns that don't fit
      tabIndex={overflows ? 0 : undefined}
      className='focus-visible:ring-ring/50 relative isolate w-full overflow-x-auto outline-none [scrollbar-width:thin] focus-visible:ring-3 focus-visible:ring-inset'
    >
      {table}
    </div>
  )
}

function DataTableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead role='rowgroup' className={cn('border-b', className)} {...props} />
}

function DataTableBody(props: ComponentProps<'tbody'>) {
  return <tbody role='rowgroup' {...props} />
}

function DataTableFooter({ className, ...props }: ComponentProps<'tfoot'>) {
  return (
    <tfoot role='rowgroup' className={cn('border-t font-medium', className)} {...props} />
  )
}

interface DataTableRowProps extends ComponentProps<'tr'> {
  highlighted?: boolean
}

const OPEN_ITEM =
  'data-open:bg-muted/50 data-open:relative data-open:before:absolute data-open:before:inset-y-0 data-open:before:start-0 data-open:before:w-0.5 data-open:before:bg-foreground'

// A table row can't hold a positioned ::before, which the browser lays out as a cell.
const OPEN_ROW =
  'data-open:bg-muted/50 data-open:[&>:first-child]:shadow-[inset_2px_0_0_var(--color-foreground)] rtl:data-open:[&>:first-child]:shadow-[inset_-2px_0_0_var(--color-foreground)]'

const ROW_HOST =
  'has-data-[slot=data-table-row-trigger]:not-data-highlighted:not-data-open:hover:bg-muted/50 has-data-[slot=data-table-row-trigger]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox],[role=radiogroup]):not([data-slot=data-table-row-trigger])]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox],[role=radiogroup]):not([data-slot=data-table-row-trigger])]:z-10 transition-colors'

function DataTableRow({ className, highlighted, ...props }: DataTableRowProps) {
  return (
    <tr
      role='row'
      data-highlighted={highlighted || undefined}
      className={cn(
        'group/data-table-row data-[state=selected]:bg-muted/50 data-highlighted:bg-muted border-b last:border-b-0',
        ROW_HOST,
        OPEN_ROW,
        className,
      )}
      {...props}
    />
  )
}

/** A list row that a `DataTableRowLink` or `DataTableRowTrigger` inside it opens as a whole. A row someone ticked takes `data-state='selected'`, as a table row does. */
function DataTableListItem({ className, ...props }: ComponentProps<'li'>) {
  return (
    <li
      data-slot='data-table-list-item'
      className={cn(
        'data-[state=selected]:bg-muted/50 px-[var(--data-table-inset,0.75rem)]',
        ROW_HOST,
        OPEN_ITEM,
        className,
      )}
      {...props}
    />
  )
}

const ROW_TRIGGER =
  'focus-visible:after:ring-ring/50 block max-w-full cursor-pointer text-start font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-inset'

interface RowTriggerOptions {
  /**
   * Cuts a long name with an ellipsis. Pass `false` to let it wrap.
   * @default true
   */
  truncate?: boolean
}

/** Makes the whole row open what this button opens. Other controls in the row stay above it. */
function DataTableRowTrigger({
  className,
  truncate = true,
  ...props
}: ComponentProps<'button'> & RowTriggerOptions) {
  return (
    <button
      data-slot='data-table-row-trigger'
      type='button'
      className={cn(ROW_TRIGGER, truncate && 'truncate', className)}
      {...props}
    />
  )
}

/** Makes the whole row go where this link goes. Other controls in the row stay above it. */
function DataTableRowLink({
  className,
  truncate = true,
  ...props
}: LinkProps & RowTriggerOptions) {
  return (
    <Link
      data-slot='data-table-row-trigger'
      className={cn(ROW_TRIGGER, truncate && 'truncate', className)}
      {...props}
    />
  )
}

type Align = 'start' | 'center' | 'end'

const EDGES =
  'first:ps-[var(--data-table-inset,0.75rem)] last:pe-[var(--data-table-inset,0.75rem)]'

const STICKY =
  'sticky start-0 z-10 bg-[var(--data-table-surface,var(--color-background))] transition-colors group-data-highlighted/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))] group-data-[state=selected]/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))] group-has-data-[slot=data-table-row-trigger]/data-table-row:group-hover/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))]'

const ALIGN: Record<Align, string> = {
  center: 'text-center',
  end: 'text-end',
  start: 'text-start',
}

interface DataTableHeadProps extends Omit<ComponentProps<'th'>, 'align'> {
  /** @default 'start' */
  align?: Align
  /** Keeps the column in view while the table scrolls sideways. */
  sticky?: boolean
}

function DataTableHead({
  align = 'start',
  className,
  sticky = false,
  ...props
}: DataTableHeadProps) {
  return (
    <th
      role='columnheader'
      scope='col'
      className={cn(
        'text-muted-foreground h-[var(--data-table-head-height,2.5rem)] px-3 align-middle text-xs font-medium whitespace-nowrap',
        EDGES,
        ALIGN[align],
        sticky && STICKY,
        className,
      )}
      {...props}
    />
  )
}

interface DataTableCellProps extends Omit<ComponentProps<'td'>, 'align'> {
  /** @default 'start' */
  align?: Align
  primary?: boolean
  /** Cuts long text with an ellipsis and gives the column the room the others leave. */
  truncate?: boolean
}

function cellClassName({
  align = 'start',
  primary = false,
  truncate = false,
}: Pick<DataTableCellProps, 'align' | 'primary' | 'truncate'>) {
  return cn(
    'h-[var(--data-table-cell-height,3rem)] px-3 py-[var(--data-table-cell-py,0.5rem)] align-middle',
    EDGES,
    ALIGN[align],
    align === 'end' && 'whitespace-nowrap tabular-nums',
    truncate && 'w-full max-w-0 min-w-32 truncate',
    primary && 'font-medium',
  )
}

function DataTableCell({
  align,
  className,
  primary,
  truncate,
  ...props
}: DataTableCellProps) {
  return (
    <td
      role='cell'
      className={cn(cellClassName({ align, primary, truncate }), className)}
      {...props}
    />
  )
}

interface DataTableRowHeadProps extends Omit<ComponentProps<'th'>, 'align' | 'scope'> {
  /** @default 'start' */
  align?: Align
  primary?: boolean
  /** Keeps the column in view while the table scrolls sideways. */
  sticky?: boolean
  /** Cuts long text with an ellipsis and gives the column the room the others leave. */
  truncate?: boolean
}

function DataTableRowHead({
  align,
  className,
  primary,
  sticky = false,
  truncate,
  ...props
}: DataTableRowHeadProps) {
  return (
    <th
      role='rowheader'
      scope='row'
      className={cn(
        'font-normal',
        cellClassName({ align, primary, truncate }),
        sticky && STICKY,
        className,
      )}
      {...props}
    />
  )
}

interface DataTableGroupHeadProps extends Omit<ComponentProps<'th'>, 'scope'> {
  colSpan: number
}

/** Goes in the first row of the `DataTableBody` whose rows it names. */
function DataTableGroupHead({ children, className, ...props }: DataTableGroupHeadProps) {
  return (
    <th
      role='rowheader'
      scope='rowgroup'
      className={cn(
        'text-muted-foreground px-3 pt-4 pb-1.5 text-start text-xs font-medium',
        EDGES,
        className,
      )}
      {...props}
    >
      <span className='sticky start-[var(--data-table-inset,0.75rem)]'>{children}</span>
    </th>
  )
}

interface DataTableSpacerRowProps {
  colSpan: number
  /** The height, in pixels, of the rows a virtual list leaves out. */
  height: number
}

function DataTableSpacerRow({ colSpan, height }: DataTableSpacerRowProps) {
  return (
    <tr aria-hidden>
      {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- an empty, hidden cell that holds the height of rows not rendered */}
      <td colSpan={colSpan} style={{ height }} className='p-0' />
    </tr>
  )
}

/**
 * Holds what spans a whole row (a message, a panel opened under a row) to the table's visible
 * width, so it stays in view and wraps there while the table scrolls sideways.
 */
function DataTableInView({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='data-table-in-view'
      className={cn(
        'sticky start-[var(--data-table-inset,0.75rem)] w-[calc(var(--data-table-visible-width,100%)_-_2*var(--data-table-inset,0.75rem))]',
        className,
      )}
      {...props}
    />
  )
}

interface DataTableStateRowsProps {
  colSpan: number
  /** Sketches one cell per column while loading, aligned as listed, the first being the row's name, so the rows keep the loaded rows' columns. */
  columns?: ('start' | 'end')[]
  /** Sketches a smaller second line under the name, for rows whose name has a detail line under it. */
  detail?: boolean
  /** What the empty row says, such as `Nobody matches these conditions.` */
  emptyMessage?: string
  /** How many rows to sketch while loading. @default 5 */
  rows?: number
}

function DataTableStateRows({
  colSpan,
  columns,
  detail = false,
  emptyMessage,
  rows = 5,
}: DataTableStateRowsProps) {
  const state = useBlockState()
  if (!state) return null

  if (state !== 'loading') {
    return (
      <DataTableRow>
        <DataTableCell colSpan={colSpan}>
          <DataTableInView>
            <BlockStateText emptyMessage={emptyMessage} />
          </DataTableInView>
        </DataTableCell>
      </DataTableRow>
    )
  }

  if (columns) {
    return Array.from({ length: rows }, (_, index) => (
      <DataTableRow key={index} aria-hidden={index > 0 || undefined}>
        {columns.map((align, column) =>
          column === 0 ? (
            <DataTableCell key={column}>
              <span className='flex flex-col'>
                {index === 0 && <span className='sr-only'>Loading</span>}
                <span className='text-sm'>
                  <SkeletonText className='w-32' />
                </span>
                {detail && (
                  <span className='text-xs'>
                    <SkeletonText className='w-24' />
                  </span>
                )}
              </span>
            </DataTableCell>
          ) : (
            <DataTableCell key={column} align={align}>
              <SkeletonText className='w-14' />
            </DataTableCell>
          ),
        )}
      </DataTableRow>
    ))
  }

  return Array.from({ length: rows }, (_, index) => (
    <DataTableRow key={index} aria-hidden={index > 0 || undefined}>
      <DataTableCell colSpan={colSpan}>
        <span className='flex w-full items-center gap-4'>
          {index === 0 && <span className='sr-only'>Loading</span>}
          <SkeletonText className='w-1/4' />
          <SkeletonText className='ms-auto w-16' />
          <SkeletonText className='w-16' />
        </span>
      </DataTableCell>
    </DataTableRow>
  ))
}

interface DataTablePagerProps {
  /** Controls before Previous and Next, such as a page size menu. */
  children?: ReactNode
  className?: string
  /** A fact after the range on the same line, such as `3 selected`. */
  detail?: ReactNode
  /** The first row on the page, counted from 1. */
  from: number
  onNext: () => void
  onPrevious: () => void
  /** The last row on the page. */
  to: number
  total: number
}

function DataTablePager({
  children,
  className,
  detail,
  from,
  onNext,
  onPrevious,
  to,
  total,
}: DataTablePagerProps) {
  const state = useBlockState()
  const previousRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const pressed = useRef<HTMLButtonElement | null>(null)
  const loading = state === 'loading'
  const canPrevious = !loading && from > 1
  const canNext = !loading && to < total

  useEffect(() => {
    const button = pressed.current
    if (!button || loading) return
    pressed.current = null
    if (!button.disabled) {
      if (document.activeElement !== button) button.focus()
      return
    }
    const other = button === previousRef.current ? nextRef.current : previousRef.current
    other?.focus()
  })

  if (state === 'empty' || state === 'error') return null

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-x-4 gap-y-2',
        className,
      )}
    >
      <p
        className='text-muted-foreground text-xs whitespace-nowrap tabular-nums'
        aria-live='polite'
      >
        {loading ? (
          <SkeletonText className='w-24' />
        ) : (
          <Details>
            {`${formatNumber(total === 0 ? 0 : from)}–${formatNumber(to)} of ${formatNumber(total)}`}
            {detail}
          </Details>
        )}
      </p>
      <div className='flex flex-wrap items-center gap-2'>
        {children}
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            ref={previousRef}
            disabled={!canPrevious}
            onClick={() => {
              pressed.current = previousRef.current
              onPrevious()
            }}
          >
            <ChevronLeftIcon
              data-icon='inline-start'
            />
            Previous
          </Button>
          <Button
            variant='outline'
            size='sm'
            ref={nextRef}
            disabled={!canNext}
            onClick={() => {
              pressed.current = nextRef.current
              onNext()
            }}
          >
            Next
            <ChevronRightIcon
              data-icon='inline-end'
            />
          </Button>
        </div>
      </div>
    </div>
  )
}

interface DataTableBarProps {
  className?: string
  /** @default 'var(--color-chart-2)' */
  color?: string
  /** Colours the fill with classes, such as a status tone's, instead of `color`. */
  fillClassName?: string
  max: number
  value: number
}

function DataTableBar({
  className,
  color = 'var(--color-chart-2)',
  fillClassName,
  max,
  value,
}: DataTableBarProps) {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  return (
    <span
      aria-hidden
      className={cn(
        'bg-muted block h-1.5 w-full overflow-hidden rounded-full',
        className,
      )}
    >
      <span
        className={cn('block h-full rounded-full', fillClassName)}
        style={{
          backgroundColor: fillClassName ? undefined : color,
          width: `${share * 100}%`,
        }}
      />
    </span>
  )
}

export { DataTable, DataTableBar, DataTableBody, DataTableCell, DataTableFooter, DataTableGroupHead, DataTableHead, DataTableHeader, DataTableInView, DataTableListItem, DataTablePager, DataTableRow, DataTableRowHead, DataTableRowLink, DataTableRowTrigger, DataTableSpacerRow, DataTableStateRows };

export type { DataTableBarProps, DataTableCellProps, DataTableDensity, DataTableGroupHeadProps, DataTableHeadProps, DataTablePagerProps, DataTableProps, DataTableRowHeadProps, DataTableRowProps, DataTableSpacerRowProps, DataTableStateRowsProps };

// ---- inlined from registry/components/dashboardblocks/status-label.tsx ----
type StatusTone = 'good' | 'warning' | 'bad' | 'info' | 'neutral'

const statusToneClasses: Record<StatusTone, string> = {
  bad: 'text-red-700 dark:text-red-400',
  good: 'text-emerald-700 dark:text-emerald-400',
  info: 'text-sky-700 dark:text-sky-400',
  neutral: 'text-muted-foreground',
  warning: 'text-orange-700 dark:text-orange-400',
}

interface StatusLabelProps extends ComponentProps<'span'> {
  /** Drawn before the label in a badge, in place of the dot. */
  indicator?: ReactNode
  tone: StatusTone
  /**
   * `badge` for a status that stands on its own; `text` for one inside a
   * sentence or a `Details` line.
   * @default 'badge'
   */
  variant?: 'badge' | 'text'
}

function StatusLabel({
  children,
  className,
  indicator,
  tone,
  variant = 'badge',
  ...props
}: StatusLabelProps) {
  return (
    <span
      data-slot='status-label'
      data-tone={tone}
      data-variant={variant}
      className={cn(
        'font-medium whitespace-nowrap',
        variant === 'badge'
          ? 'inline-flex h-fit w-fit items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0'
          : 'text-sm',
        statusToneClasses[tone],
        className,
      )}
      {...props}
    >
      {variant === 'badge' &&
        (indicator ?? (
          <span aria-hidden className='size-1.5 shrink-0 rounded-full bg-current' />
        ))}
      {children}
    </span>
  )
}

export { StatusLabel, statusToneClasses };

export type { StatusLabelProps, StatusTone };

// ---- inlined from registry/components/dashboardblocks/tag.tsx ----
const tagToneClasses: Record<StatusTone, string> = {
  bad: 'bg-red-500/5 text-red-800 dark:bg-red-500/10 dark:text-red-400',
  good: 'bg-emerald-500/5 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400',
  info: 'bg-sky-500/5 text-sky-800 dark:bg-sky-500/10 dark:text-sky-400',
  neutral: 'text-foreground/70 bg-current/10',
  warning: 'bg-orange-500/5 text-orange-800 dark:bg-orange-500/10 dark:text-orange-400',
}

interface TagProps extends ComponentProps<'span'> {
  /** Drawn before the count, such as a live dot. */
  indicator?: ReactNode
  /** `neutral` for a plain count; another tone when it needs attention. @default 'neutral' */
  tone?: StatusTone
}

function Tag({ children, className, indicator, tone = 'neutral', ...props }: TagProps) {
  return (
    <span
      data-slot='tag'
      data-tone={tone}
      className={cn(
        'inline-flex h-5 min-w-5 shrink-0 items-center justify-center gap-1 rounded-md px-1.5 text-xs font-medium whitespace-nowrap tabular-nums',
        tagToneClasses[tone],
        className,
      )}
      {...props}
    >
      {indicator}
      {children}
    </span>
  )
}

/** Draws a plain number or string as a `Tag`; any other node as it is. */
function renderTag(badge: ReactNode) {
  if (typeof badge === 'number') return <Tag>{formatNumber(badge)}</Tag>
  if (typeof badge === 'string') return <Tag>{badge}</Tag>
  return badge
}

export { Tag, renderTag, tagToneClasses };

export type { TagProps };

// ---- inlined from registry/components/dashboardblocks/data-table.tsx ----
function useDataTableUnavailable() {
  const state = useBlockState()
  return state === 'loading' || state === 'error'
}

interface DataTableColumnMeta {
  /** @default 'start' */
  align?: DataTableCellProps['align']
  cellClassName?: string
  headerClassName?: string
  label?: string
  primary?: boolean
  truncate?: boolean
}

const filterFn_oneOf = constructFilterFn({
  autoRemove: (value: unknown[] | undefined) => !value?.length,
  filter: (dataValue: unknown, filterValue: unknown[]) => {
    const wanted = new Set(filterValue.map(String))
    return Array.isArray(dataValue)
      ? dataValue.some((value) => wanted.has(String(value)))
      : wanted.has(String(dataValue))
  },
})

const dataTableFeatures = tableFeatures({
  columnFacetingFeature,
  columnFilteringFeature,
  columnMeta: metaHelper<DataTableColumnMeta>(),
  columnVisibilityFeature,
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  filterFns: { ...filterFns, oneOf: filterFn_oneOf },
  filteredRowModel: createFilteredRowModel(),
  globalFilteringFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  sortedRowModel: createSortedRowModel(),
})

type DataTableFeatures = typeof dataTableFeatures

type DataTableInstance<TData extends RowData> = ReactTable<DataTableFeatures, TData>

type DataTableColumnDef<
  TData extends RowData,
  TValue extends CellData = CellData,
> = ColumnDef<DataTableFeatures, TData, TValue>

type DataTableColumn<TData extends RowData> = Column<DataTableFeatures, TData, CellData>

function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>()
}

type UseDataTableOptions<TData extends RowData> = Omit<
  TableOptions<DataTableFeatures, TData>,
  'features'
> & {
  pageSize?: number
}

function useDataTable<TData extends RowData>({
  initialState,
  pageSize,
  ...options
}: UseDataTableOptions<TData>): DataTableInstance<TData> {
  const paginated =
    pageSize !== undefined ||
    initialState?.pagination !== undefined ||
    options.state?.pagination !== undefined

  return useTable({
    enableSortingRemoval: false,
    globalFilterFn: 'includesString',
    manualPagination: !paginated,
    ...options,
    defaultColumn: { filterFn: 'oneOf', ...options.defaultColumn },
    features: dataTableFeatures,
    initialState:
      pageSize === undefined
        ? initialState
        : {
            ...initialState,
            pagination: { pageIndex: 0, ...initialState?.pagination, pageSize },
          },
  })
}

function getColumnLabel<TData extends RowData>(column: DataTableColumn<TData>) {
  const { header, meta } = column.columnDef
  return meta?.label ?? (typeof header === 'string' ? header : column.id)
}

const SORT_DIRECTION = { asc: 'ascending', desc: 'descending' } as const

interface DataTableSortButtonProps<TData extends RowData> {
  className?: string
  column: DataTableColumn<TData>
}

function DataTableSortButton<TData extends RowData>({
  className,
  column,
}: DataTableSortButtonProps<TData>) {
  'use no memo'
  const sorted = column.getIsSorted()
  const iconClassName = cn('size-3.5', !sorted && 'opacity-50')

  return (
    <button
      type='button'
      onClick={column.getToggleSortingHandler()}
      className={cn(
        'hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 -mx-2 inline-flex h-7 items-center gap-1 rounded-md px-2 font-medium outline-none focus-visible:ring-3',
        sorted && 'text-foreground',
        column.columnDef.meta?.align === 'end' && 'flex-row-reverse',
        className,
      )}
    >
      {getColumnLabel(column)}
      {!sorted ? (
        <ArrowUpDownIcon
          aria-hidden
          className={iconClassName}
        />
      ) : sorted === 'asc' ? (
        <ArrowUpIcon
          aria-hidden
          className={iconClassName}
        />
      ) : (
        <ArrowDownIcon
          aria-hidden
          className={iconClassName}
        />
      )}
    </button>
  )
}

interface DataTableColumnHeadProps<TData extends RowData> extends Omit<
  DataTableHeadProps,
  'align' | 'children'
> {
  header: Header<DataTableFeatures, TData, CellData>
}

function DataTableColumnHead<TData extends RowData>({
  className,
  header,
  ...props
}: DataTableColumnHeadProps<TData>) {
  'use no memo'
  const { column } = header
  const { meta } = column.columnDef
  const canSort = column.getCanSort()
  const sorted = column.getIsSorted()
  const custom = typeof column.columnDef.header === 'function'

  return (
    <DataTableHead
      align={meta?.align}
      aria-sort={canSort ? (sorted ? SORT_DIRECTION[sorted] : 'none') : undefined}
      colSpan={header.colSpan}
      className={cn(meta?.headerClassName, className)}
      {...props}
    >
      {header.isPlaceholder ? null : canSort && !custom ? (
        <DataTableSortButton column={column} />
      ) : (
        flexRender(column.columnDef.header, header.getContext())
      )}
    </DataTableHead>
  )
}

const SELECT_COLUMN_ID = 'select'

interface DataTableContentProps<TData extends RowData> extends Omit<
  ComponentProps<'table'>,
  'children'
> {
  /** Read by screen readers only. */
  caption?: ReactNode
  /** Shown when there are no rows, in the block's empty state too. */
  empty?: ReactNode
  /** The id of a row to highlight, such as the one hovered in a chart beside the table. */
  highlightedRowId?: string | null
  /** How many rows to sketch while loading. @default 5 */
  loadingRows?: number
  /** The id of the row whose record is open beside the table, such as in a panel. */
  openRowId?: string | null
  table: DataTableInstance<TData>
}

function DataTableContent<TData extends RowData>({
  caption,
  empty,
  highlightedRowId,
  loadingRows,
  openRowId,
  table,
  ...props
}: DataTableContentProps<TData>) {
  'use no memo'
  const blockState = useBlockState()
  const state = blockState === 'empty' && empty !== undefined ? undefined : blockState
  const rows = table.getRowModel().rows
  const columns = table.getVisibleLeafColumns()

  return (
    <DataTable
      {...props}
      caption={caption}
      className={cn(
        'focus-visible:ring-ring/50 outline-none focus-visible:ring-3 focus-visible:ring-inset',
        props.className,
      )}
    >
      <DataTableHeader>
        {table.getHeaderGroups().map((group) => (
          <DataTableRow key={group.id}>
            {group.headers.map((header) => (
              <DataTableColumnHead key={header.id} header={header} />
            ))}
          </DataTableRow>
        ))}
      </DataTableHeader>
      <DataTableBody>
        {state ? (
          <DataTableStateRows colSpan={columns.length} rows={loadingRows} />
        ) : rows.length > 0 ? (
          rows.map((row) => (
            <DataTableRow
              key={row.id}
              data-open={row.id === openRowId || undefined}
              data-row-id={row.id}
              data-state={row.getIsSelected() ? 'selected' : undefined}
              highlighted={row.id === highlightedRowId}
            >
              {row.getVisibleCells().map((cell) => {
                const { meta } = cell.column.columnDef
                return (
                  <DataTableCell
                    key={cell.id}
                    align={meta?.align}
                    primary={meta?.primary}
                    truncate={meta?.truncate}
                    className={meta?.cellClassName}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </DataTableCell>
                )
              })}
            </DataTableRow>
          ))
        ) : (
          <DataTableRow>
            <DataTableCell
              colSpan={columns.length}
              className='text-muted-foreground h-24 text-center'
            >
              {empty ?? <DataTableEmpty table={table} />}
            </DataTableCell>
          </DataTableRow>
        )}
      </DataTableBody>
    </DataTable>
  )
}

function getIsFiltered<TData extends RowData>(table: DataTableInstance<TData>) {
  return Boolean(table.state.globalFilter) || table.state.columnFilters.length > 0
}

function resetFilters<TData extends RowData>(table: DataTableInstance<TData>) {
  table.resetGlobalFilter(true)
  table.resetColumnFilters(true)
}

function focusTableNear(control: Element) {
  const block = control.closest("[data-slot='card'], section")
  for (let parent = control.parentElement; parent; parent = parent.parentElement) {
    const table = parent.querySelector<HTMLElement>("[data-slot='data-table']")
    if (table) {
      table.tabIndex = -1
      table.addEventListener('blur', () => table.removeAttribute('tabindex'), {
        once: true,
      })
      table.focus()
      return
    }
    if (parent === block) return
  }
}

function DataTableEmpty<TData extends RowData>({
  table,
}: {
  table: DataTableInstance<TData>
}) {
  'use no memo'
  if (!getIsFiltered(table)) return <BlockStateText state='empty' />
  return (
    <span className='inline-flex flex-col items-center gap-2'>
      No rows match your filters.
      <Button
        variant='outline'
        size='sm'
        // Not the primitive's colour: undoes the muted text the empty cell passes down
        className='text-foreground'
        onClick={(event) => {
          focusTableNear(event.currentTarget)
          resetFilters(table)
        }}
      >
        Clear filters
      </Button>
    </span>
  )
}

interface DataTableSearchProps<TData extends RowData> extends Omit<
  ComponentProps<typeof Input>,
  'onChange' | 'value'
> {
  table: DataTableInstance<TData>
}

function DataTableSearch<TData extends RowData>({
  className,
  placeholder = 'Search',
  table,
  ...props
}: DataTableSearchProps<TData>) {
  'use no memo'
  const unavailable = useDataTableUnavailable()
  return (
    <Input
      type='search'
      aria-label={placeholder}
      placeholder={placeholder}
      value={String(table.state.globalFilter ?? '')}
      onChange={(event) => table.setGlobalFilter(event.target.value)}
      className={cn('w-full @2xl/data-table:w-56', className)}
      {...props}
      disabled={props.disabled || unavailable}
    />
  )
}

interface DataTableFacetOption {
  count?: number
  icon?: ReactNode
  label: string
  value: string
}

interface DataTableFacetFilterProps<TData extends RowData> {
  className?: string
  columnId: string
  /** Defaults to the column's distinct values, A to Z. */
  options?: DataTableFacetOption[]
  table: DataTableInstance<TData>
  /** Defaults to the column's label. */
  title?: string
}

function DataTableFacetFilter<TData extends RowData>({
  className,
  columnId,
  options,
  table,
  title,
}: DataTableFacetFilterProps<TData>) {
  'use no memo'
  const unavailable = useDataTableUnavailable()
  const column = table.getColumn(columnId)
  if (!column) return null
  const label = title ?? getColumnLabel(column)
  const counts = new Map<string, number>()
  for (const [value, count] of column.getFacetedUniqueValues()) {
    counts.set(String(value), count)
  }
  const items: DataTableFacetOption[] =
    options ??
    [...counts.keys()]
      .sort((a, b) => a.localeCompare(b))
      .map((value) => ({ label: value, value }))
  const selected = (column.getFilterValue() as string[] | undefined) ?? []

  const toggle = (value: string, checked: boolean) => {
    const next = checked
      ? [...selected, value]
      : selected.filter((item) => item !== value)
    column.setFilterValue(next.length > 0 ? next : undefined)
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger disabled={unavailable} asChild>
        <Button variant='outline' size='sm' className={className}>
          <CirclePlusIcon
            className='text-muted-foreground'
          />
          {label}
          {selected.length > 0 && <Tag>{formatNumber(selected.length)}</Tag>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-auto min-w-48'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          {items.map((item) => (
            <DropdownMenuCheckboxItem
              key={item.value}
              checked={selected.includes(item.value)}
              onCheckedChange={(checked) => toggle(item.value, checked)}
              onSelect={(event) => event.preventDefault()}
            >
              {item.icon}
              {item.label}
              <span className='text-muted-foreground ml-auto pl-4 text-xs tabular-nums'>
                {formatNumber(item.count ?? counts.get(item.value) ?? 0)}
              </span>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
        {selected.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => column.setFilterValue(undefined)}>
              Clear filter
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface DataTableResetProps<TData extends RowData> {
  className?: string
  table: DataTableInstance<TData>
}

function DataTableReset<TData extends RowData>({
  className,
  table,
}: DataTableResetProps<TData>) {
  'use no memo'
  if (!getIsFiltered(table)) return null
  return (
    <Button
      variant='ghost'
      size='sm'
      className={className}
      onClick={(event) => {
        focusTableNear(event.currentTarget)
        resetFilters(table)
      }}
    >
      Reset
      <XIcon
      />
    </Button>
  )
}

interface DataTableViewOptionsProps<TData extends RowData> {
  className?: string
  table: DataTableInstance<TData>
}

function DataTableViewOptions<TData extends RowData>({
  className,
  table,
}: DataTableViewOptionsProps<TData>) {
  'use no memo'
  const unavailable = useDataTableUnavailable()
  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.accessorFn !== undefined && column.getCanHide())

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger disabled={unavailable} asChild>
        <Button variant='outline' size='sm' className={className}>
          <Columns3Icon
            className='text-muted-foreground'
          />
          Columns
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-auto min-w-44'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Show columns</DropdownMenuLabel>
          {columns.map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={column.getIsVisible()}
              onCheckedChange={(checked) => column.toggleVisibility(checked)}
              onSelect={(event) => event.preventDefault()}
            >
              {getColumnLabel(column)}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface DataTablePaginationProps<TData extends RowData> {
  className?: string
  pageSizeOptions?: number[]
  selectedCount?: number
  table: DataTableInstance<TData>
}

function DataTablePagination<TData extends RowData>({
  className,
  pageSizeOptions,
  selectedCount,
  table,
}: DataTablePaginationProps<TData>) {
  'use no memo'
  const { pageIndex, pageSize } = table.state.pagination
  const total = table.getRowCount()
  const selected = selectedCount ?? table.getSelectedRowModel().rows.length

  return (
    <DataTablePager
      className={className}
      detail={selected > 0 && `${formatNumber(selected)} selected`}
      from={pageIndex * pageSize + 1}
      to={Math.min(total, (pageIndex + 1) * pageSize)}
      total={total}
      onNext={() => table.nextPage()}
      onPrevious={() => table.previousPage()}
    >
      {pageSizeOptions && (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='sm'>
              {pageSize} per page
              <ChevronDownIcon
                className='text-muted-foreground'
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-auto min-w-32'>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Rows per page</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={String(pageSize)}
                onValueChange={(value: string) => table.setPageSize(Number(value))}
              >
                {pageSizeOptions.map((option) => (
                  <DropdownMenuRadioItem key={option} value={String(option)}>
                    {option}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </DataTablePager>
  )
}

interface DataTableSelectionBarProps<TData extends RowData> {
  children?: ReactNode
  className?: string
  table: DataTableInstance<TData>
}

function DataTableSelectionBar<TData extends RowData>({
  children,
  className,
  table,
}: DataTableSelectionBarProps<TData>) {
  'use no memo'
  const selected = table.getSelectedRowModel().rows.length
  if (selected === 0) return null
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <p className='text-sm font-medium tabular-nums' aria-live='polite'>
        {selected} selected
      </p>
      <Button
        variant='ghost'
        size='sm'
        onClick={(event) => {
          focusTableNear(event.currentTarget)
          table.resetRowSelection(true)
        }}
      >
        Clear
      </Button>
      <div className='ml-auto flex flex-wrap items-center gap-2'>{children}</div>
    </div>
  )
}

function DataTableSelectAll<TData extends RowData>({
  table,
}: {
  table: Table<DataTableFeatures, TData>
}) {
  'use no memo'
  const unavailable = useBlockState() !== undefined
  return (
    <Checkbox
      aria-label='Select all rows on this page'
      checked={
        table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
          ? 'indeterminate'
          : table.getIsAllPageRowsSelected()
      }
      disabled={unavailable}
      onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
    />
  )
}

function DataTableSelectRow<TData extends RowData>({
  getRowLabel,
  row,
}: {
  getRowLabel?: (row: TData) => string
  row: Row<DataTableFeatures, TData>
}) {
  'use no memo'
  const label = getRowLabel?.(row.original)
  return (
    <Checkbox
      aria-label={label ? `Select ${label}` : 'Select row'}
      checked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onCheckedChange={(checked) => row.toggleSelected(checked === true)}
    />
  )
}

function createDataTableSelectColumn<TData extends RowData>({
  getRowLabel,
}: {
  getRowLabel?: (row: TData) => string
} = {}): DataTableColumnDef<TData> {
  return {
    cell: ({ row }) => <DataTableSelectRow getRowLabel={getRowLabel} row={row} />,
    enableColumnFilter: false,
    enableGlobalFilter: false,
    enableHiding: false,
    enableSorting: false,
    header: ({ table }) => <DataTableSelectAll table={table} />,
    id: SELECT_COLUMN_ID,
    meta: {
      cellClassName: 'w-px pe-0',
      headerClassName: 'w-px pe-0',
      label: 'Select',
    },
  }
}

export { createDataTableColumnHelper, createDataTableSelectColumn, DataTableColumnHead, DataTableContent, DataTableFacetFilter, dataTableFeatures, DataTablePagination, DataTableReset, DataTableSearch, DataTableSelectionBar, DataTableSortButton, DataTableViewOptions, getColumnLabel, useDataTable };

export type { DataTableColumn, DataTableColumnDef, DataTableColumnMeta, DataTableContentProps, DataTableFacetFilterProps, DataTableFacetOption, DataTableFeatures, DataTableInstance, DataTablePaginationProps, DataTableSearchProps, DataTableSelectionBarProps, DataTableViewOptionsProps, UseDataTableOptions };

// ---- inlined from registry/components/dashboardblocks/chart.tsx ----
type AreaProps = ComponentProps<typeof Area>

type ChartValueFormatter = (value: number) => string

const chartAxisProps = {
  axisLine: false,
  tickLine: false,
  tickMargin: 8,
  tick: { fill: 'var(--color-muted-foreground)', fontSize: 12 },
} as const

const chartGridProps = {
  stroke: 'var(--color-border)',
  strokeDasharray: '3 3',
  vertical: false,
} as const

const chartTimeGridProps = {
  horizontal: false,
  stroke: 'var(--color-border)',
  strokeOpacity: 0.5,
} as const

const chartValueAxisWidth = 48

type ChartEdgeTickProps = Omit<ComponentProps<typeof Text>, 'children'> & {
  index?: number
  payload?: { coordinate: number; value: unknown }
  tickFormatter?: (value: never, index: number) => string
  visibleTicksCount?: number
}

/**
 * An x axis label that keeps the first and last labels inside the chart: the first starts at its
 * point and the last ends at its point. Pass it as `tick={<ChartEdgeTick />}` with
 * `interval='preserveStartEnd'`.
 */
function ChartEdgeTick({
  index = 0,
  payload,
  tickFormatter,
  visibleTicksCount = 0,
  ...props
}: ChartEdgeTickProps) {
  if (!payload) return null
  const first = index === 0
  const last = visibleTicksCount > 1 && index === visibleTicksCount - 1
  const label = tickFormatter
    ? tickFormatter(payload.value as never, index)
    : String(payload.value)
  return (
    <Text
      {...props}
      {...chartAxisProps.tick}
      textAnchor={first ? 'start' : last ? 'end' : props.textAnchor}
      x={first || last ? payload.coordinate : props.x}
    >
      {label}
    </Text>
  )
}

const chartBarCursor = {
  fill: 'var(--color-muted)',
  fillOpacity: 0.5,
} as const

const chartLineCursor = { stroke: 'var(--color-border)' } as const

const chartActiveDot = {
  r: 4,
  stroke: 'var(--color-background)',
  strokeWidth: 2,
} as const

const chartReferenceColor =
  'color-mix(in oklab, var(--color-foreground) 40%, transparent)'

const chartReferenceProps = {
  stroke: chartReferenceColor,
  strokeDasharray: '3 3',
} as const

const chartReferenceLabel = {
  fill: 'var(--color-muted-foreground)',
  fontSize: 11,
} as const

/**
 * The rest of a series beside a highlighted mark, at 30% of `color`. A main series that sits
 * beside a louder one (calls above their failures) passes a stronger `percent`, such as 70.
 */
function chartFadedColor(color: string, percent = 30) {
  return `color-mix(in oklab, ${color} ${percent}%, transparent)`
}

/**
 * Diagonal hatching over a light fill of `color`, for a part that is left over or estimated.
 * Put it in the chart's `<defs>` and fill with `url(#id)`; take `id` from `useChartId()`.
 */
function ChartHatch({ color, id }: { color: string; id: string }) {
  return (
    <pattern
      id={id}
      width={6}
      height={6}
      patternTransform='rotate(45)'
      patternUnits='userSpaceOnUse'
    >
      <rect width={6} height={6} fill={chartFadedColor(color)} />
      <line
        x1={0}
        x2={0}
        y1={0}
        y2={6}
        stroke={color}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
    </pattern>
  )
}

/**
 * Diagonal stripes of `color` as a CSS `background-image`, for an HTML bar or cell that is
 * estimated, projected or still filling. `ChartHatch` is the same for an SVG chart.
 */
function chartHatchFill(color: string) {
  return `repeating-linear-gradient(-45deg, color-mix(in oklab, ${color} 55%, transparent) 0 2px, color-mix(in oklab, ${color} 18%, transparent) 2px 5px)`
}

interface ChartPlot {
  width: number
  x: number
}

/**
 * Reports the plot area's left edge and width, in px from the chart's left, so HTML beside the
 * chart (labels above a band, a picker over the bars) can line up with it. Render it inside the chart.
 */
function ChartPlotProbe({ onPlot }: { onPlot: (plot: ChartPlot) => void }) {
  const plot = usePlotArea()
  const x = plot?.x ?? 0
  const width = plot?.width ?? 0
  useEffect(() => {
    if (width > 0) onPlot({ width, x })
  }, [onPlot, width, x])
  return null
}

/** A gradient or pattern id that is safe inside `url(#…)`. */
function useChartId() {
  return useId().replace(/:/g, '')
}

interface ChartDotProps {
  cx?: number
  cy?: number
  index?: number
}

/** A `dot` for a line or area that marks only its last point. */
function chartLastDot(count: number, color: string) {
  return function LastDot({ cx, cy, index }: ChartDotProps) {
    return index === count - 1 ? (
      <circle
        key={index}
        cx={cx}
        cy={cy}
        r={4}
        fill={color}
        stroke='var(--color-background)'
        strokeWidth={2}
      />
    ) : (
      <g key={index} />
    )
  }
}

/** A `dot` for a line or area that marks its last point as still filling: the dot pulses until the period ends and the line takes `chartLastDot` instead. */
function chartLiveDot(count: number, color: string) {
  return function LiveDot({ cx, cy, index }: ChartDotProps) {
    return index === count - 1 ? (
      <g key={index}>
        <circle
          cx={cx}
          cy={cy}
          r={4}
          fill={color}
          opacity={0.5}
          className='origin-center animate-ping [transform-box:fill-box] motion-reduce:hidden'
        />
        <circle
          cx={cx}
          cy={cy}
          r={4}
          fill={color}
          stroke='var(--color-background)'
          strokeWidth={2}
        />
      </g>
    ) : (
      <g key={index} />
    )
  }
}

interface ChartBarLabelProps {
  index?: number
  value?: unknown
  width?: number | string
  x?: number | string
  y?: number | string
}

/** A `LabelList` `content` that writes the value above the bar at `highlightIndex`. */
const NICE_STEPS = [1, 2, 2.5, 5]

/** Round ticks from 0 that leave a little room above `max`, at most `intervals` steps. */
function chartNiceTicks(max: number, intervals = 5) {
  const target = Math.max(max, 0) * 1.05 || 1
  const scale = 10 ** Math.floor(Math.log10(target / intervals))
  const step =
    [...NICE_STEPS, 10]
      .map((nice) => nice * scale)
      .find((candidate) => target / candidate <= intervals) ?? 10 * scale
  return Array.from({ length: Math.ceil(target / step) + 1 }, (_, index) =>
    Number((index * step).toPrecision(12)),
  )
}

/** Whether the tooltip is on this point: `true` or `false`, or `null` while it's on none. */
function useChartHovered(point: unknown): boolean | null {
  const points = useActiveTooltipDataPoints()
  if (!points || points.length === 0) return null
  return points.includes(point)
}

interface ChartHoverBarLook {
  className?: string
  color?: string
  fill: string
  fillOpacity?: number
}

interface ChartHoverBarProps extends Omit<BarShapeProps, 'radius'> {
  /** The bar's look from whether the tooltip is on its point, `null` while it's on none. */
  look: (hovered: boolean | null) => ChartHoverBarLook
  radius?: number | [number, number, number, number]
}

/**
 * A `Bar` `shape` that recolours itself as the tooltip moves, so a hover never draws the chart
 * again and the tooltip glides. Keep hover state out of the block: a `Cell` per bar that reads it
 * draws every bar again on each move.
 */
function ChartHoverBar({
  height,
  look,
  payload,
  radius = 0,
  width,
  x,
  y,
}: ChartHoverBarProps) {
  const { className, color, fill, fillOpacity } = look(useChartHovered(payload))
  return (
    <Rectangle
      className={className}
      color={color}
      fill={fill}
      fillOpacity={fillOpacity}
      height={height}
      radius={radius}
      width={width}
      x={x}
      y={y}
    />
  )
}

interface ChartRisingBarProps {
  height?: number
  index?: number
  width?: number
  x?: number
  y?: number
}

/**
 * A `Bar` `shape` that grows from its base once `revealed`, each bar `stagger` milliseconds after
 * the one before, so a row of days fills from left to right. Turn the `Bar`'s own animation off.
 */
function chartRisingBar({
  fill,
  revealed,
  stagger = 20,
}: {
  fill: (index: number) => string
  revealed: boolean
  stagger?: number
}) {
  return function RisingBar({
    height = 0,
    index = 0,
    width = 0,
    x = 0,
    y = 0,
  }: ChartRisingBarProps) {
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={2}
        fill={fill(index)}
        className='origin-bottom transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] [transform-box:fill-box] motion-reduce:transition-none'
        style={{
          transform: revealed ? undefined : 'scaleY(0)',
          transitionDelay: `${index * stagger}ms`,
        }}
      />
    )
  }
}

function chartBarValueLabel(
  highlightIndex: number | undefined,
  formatter: ChartValueFormatter = formatNumber,
) {
  return function BarValueLabel({ index, value, width, x, y }: ChartBarLabelProps) {
    if (index !== highlightIndex) return null
    return (
      <text
        x={Number(x) + Number(width) / 2}
        y={Number(y) - 6}
        textAnchor='middle'
        fontSize={11}
        fontWeight={500}
        fill='var(--color-foreground)'
      >
        {formatter(Number(value))}
      </text>
    )
  }
}

function ChartTooltipFrame({ children }: { children: ReactNode }) {
  return (
    <div className='bg-popover text-popover-foreground grid min-w-32 items-start gap-1.5 rounded-md px-2.5 py-1.5 text-xs shadow-md ring-1 ring-foreground/10'>
      {children}
    </div>
  )
}

interface ChartTooltipItemProps {
  /** Draws a swatch before the name; leave it out for a plain label and value. */
  color?: string
  name?: ReactNode
  value: ReactNode
}

function ChartTooltipItem({ color, name, value }: ChartTooltipItemProps) {
  return (
    <div className='flex items-center gap-1.5'>
      {color !== undefined && (
        <div
          className='size-2.5 shrink-0 rounded-[2px]'
          style={{ backgroundColor: color }}
        />
      )}
      {name !== undefined && <span className='text-muted-foreground'>{name}</span>}
      <span className='ml-auto pl-3 font-medium tabular-nums'>{value}</span>
    </div>
  )
}

/** A line under a tooltip's values about the hovered point, such as the release that shipped that day. */
function ChartTooltipNote({ children }: { children: ReactNode }) {
  return <div className='border-t pt-1.5'>{children}</div>
}

type ChartTooltipContentProps = Partial<
  Pick<TooltipContentProps<ValueType, NameType>, 'active' | 'label' | 'payload'>
> & {
  formatLabel?: (label: string) => string
  valueFormatter?: ChartValueFormatter
}

function ChartTooltipContent({
  active,
  formatLabel,
  label,
  payload,
  valueFormatter = formatNumber,
}: ChartTooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null

  const heading = label !== undefined && label !== '' ? String(label) : undefined

  return (
    <ChartTooltipFrame>
      {heading && (
        <span className='font-medium'>
          {formatLabel ? formatLabel(heading) : heading}
        </span>
      )}
      {payload.map((item, index) => (
        <ChartTooltipItem
          key={`${String(item.dataKey ?? item.name)}-${index}`}
          color={
            (item.color as string | undefined) ??
            (item.payload as { fill?: string } | undefined)?.fill ??
            'var(--color-foreground)'
          }
          name={payload.length > 1 ? item.name : undefined}
          value={valueFormatter(Number(item.value))}
        />
      ))}
    </ChartTooltipFrame>
  )
}

function pointLabel(payload: ChartTooltipContentProps['payload']) {
  const label = (payload?.[0]?.payload as { label?: string | number } | undefined)?.label
  return label === undefined ? undefined : String(label)
}

interface ChartFloatingTooltipProps {
  active: boolean
  children: ReactNode
  /** Opens to the left of the point instead of the right, such as past the middle of the chart. */
  flip?: boolean
  /** The hovered point, in px from the top left of the nearest positioned parent. */
  x: number
  y: number
}

const TOOLTIP_OFFSET = 10

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max))
}

/** The box of the nearest ancestor that clips what overflows it, such as a Card. */
function clippingBox(node: HTMLElement) {
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(parent)
    if (overflowX !== 'visible' || overflowY !== 'visible') {
      return parent.getBoundingClientRect()
    }
  }
  return new DOMRect(0, 0, window.innerWidth, window.innerHeight)
}

function ChartFloatingTooltip({
  active,
  children,
  flip,
  x,
  y,
}: ChartFloatingTooltipProps) {
  const ref = useRef<HTMLDivElement>(null)
  const shown = useRef(false)

  useLayoutEffect(() => {
    const node = ref.current
    const parent = node?.offsetParent
    const appearing = active && !shown.current
    shown.current = active
    if (!node || !parent || !active) return
    const origin = parent.getBoundingClientRect()
    const bounds = clippingBox(node)
    const width = node.offsetWidth
    const height = node.offsetHeight
    const right = origin.left + x + TOOLTIP_OFFSET
    const left = origin.left + x - TOOLTIP_OFFSET - width
    const fitsRight = right + width <= bounds.right
    const fitsLeft = left >= bounds.left
    const across = flip
      ? fitsLeft || !fitsRight
        ? left
        : right
      : fitsRight || !fitsLeft
        ? right
        : left
    const below = origin.top + y + TOOLTIP_OFFSET
    const down =
      below + height <= bounds.bottom ? below : origin.top + y - TOOLTIP_OFFSET - height
    const toX = clamp(across, bounds.left, bounds.right - width) - origin.left
    const toY = clamp(down, bounds.top, bounds.bottom - height) - origin.top
    node.style.transform = `translate(${toX}px, ${toY}px)`
    if (appearing) {
      node.style.transition = 'none'
      node.getBoundingClientRect()
      node.style.transition = ''
    }
  })

  return (
    <div
      ref={ref}
      aria-hidden
      className='pointer-events-none absolute top-0 left-0 z-10 transition-transform duration-400 ease-out motion-reduce:transition-none'
      style={{ visibility: active ? 'visible' : 'hidden' }}
    >
      <ChartTooltipFrame>{children}</ChartTooltipFrame>
    </div>
  )
}

interface ChartPlaceholderProps {
  className?: string
  height?: number | string
}

function ChartPlaceholder({ className, height = 180 }: ChartPlaceholderProps) {
  const state = useBlockState()

  return (
    <div
      aria-hidden
      data-slot='chart-placeholder'
      className={cn(
        'w-full',
        state === 'loading'
          ? 'bg-muted animate-pulse rounded-md motion-reduce:animate-none'
          : 'border-b border-dashed',
        className,
      )}
      style={{ height }}
    />
  )
}

interface TinyBarChartProps {
  /** Turn off inside a `role='img'` wrapper, such as `KPIChart`: its children are hidden from assistive tech, so the chart's keyboard layer would be a tab stop that a screen reader announces as nothing. */
  accessibilityLayer?: boolean
  bars: BarProps[]
  className?: string
  /** Names the chart for keyboard and screen reader users while its keyboard layer is on. */
  label?: string
  data: unknown[]
  /** Draws the bars before this index faded, such as last month's days before this month's. */
  fadedBefore?: number
  formatter?: ChartValueFormatter
  height?: number | string
  /** Draws this bar in full colour and the others faded, with its value above it. */
  highlightIndex?: number
  /** Writes the highlighted bar's value above it. @default true */
  highlightLabel?: boolean
  /** A dashed line across the bars, such as an average or a target. */
  reference?: { label: string; value: number }
  /** Shows the first letter of this key under each bar. */
  xAxisKey?: string
}

function TinyBarChart({
  accessibilityLayer = true,
  bars,
  className,
  label,
  data,
  fadedBefore,
  formatter,
  height = 180,
  highlightIndex,
  highlightLabel = true,
  reference,
  xAxisKey,
}: TinyBarChartProps) {
  const state = useBlockState()
  if (state) return <ChartPlaceholder className={className} height={height} />

  const safeData = Array.isArray(data) ? data : []
  const resolvedBars = Array.isArray(bars) && bars.length > 0 ? bars : []
  const highlighted = highlightIndex !== undefined && highlightIndex >= 0
  const labelled = highlighted && highlightLabel

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width='100%' height='100%'>
        <BarChart
          accessibilityLayer={accessibilityLayer}
          aria-label={label}
          data={safeData}
          margin={
            labelled
              ? { top: 18, right: 0, bottom: 0, left: 0 }
              : highlighted
                ? { top: 0, right: 0, bottom: 0, left: 0 }
                : undefined
          }
        >
          {xAxisKey && (
            <XAxis
              {...chartAxisProps}
              dataKey={xAxisKey}
              interval={0}
              tickFormatter={(value: string) => String(value).charAt(0)}
            />
          )}
          {reference && (
            <ReferenceLine
              {...chartReferenceProps}
              y={reference.value}
              label={{
                ...chartReferenceLabel,
                value: reference.label,
                position: 'insideBottomLeft',
                dy: -4,
              }}
            />
          )}
          <Tooltip
            content={({ active, payload }) => (
              <ChartTooltipContent
                active={active}
                label={pointLabel(payload)}
                payload={payload}
                valueFormatter={formatter}
              />
            )}
            cursor={chartBarCursor}
          />
          {resolvedBars.map((barProps, index) => {
            const dataKey =
              typeof barProps.dataKey === 'string' || typeof barProps.dataKey === 'number'
                ? barProps.dataKey
                : index
            const color =
              typeof barProps.fill === 'object' ? barProps.fill.color : barProps.fill

            return (
              <Bar
                key={String(dataKey)}
                radius={barProps.radius ?? [4, 4, 0, 0]}
                {...barProps}
              >
                {(highlighted || fadedBefore !== undefined) &&
                  index === 0 &&
                  safeData.map((_, cell) => (
                    <Cell
                      key={cell}
                      fill={
                        (highlighted ? cell === highlightIndex : true) &&
                        cell >= (fadedBefore ?? 0)
                          ? color
                          : color && chartFadedColor(color)
                      }
                    />
                  ))}
                {labelled && index === 0 && (
                  <LabelList
                    dataKey={dataKey}
                    content={chartBarValueLabel(highlightIndex, formatter)}
                  />
                )}
              </Bar>
            )
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

interface TinyLineChartProps {
  /** Turn off inside a `role='img'` wrapper, such as `KPIChart`: its children are hidden from assistive tech, so the chart's keyboard layer would be a tab stop that a screen reader announces as nothing. */
  accessibilityLayer?: boolean
  className?: string
  /** Names the chart for keyboard and screen reader users while its keyboard layer is on. */
  label?: string
  data: unknown[]
  formatter?: ChartValueFormatter
  height?: number | string
  lines: LineProps[]
  /** A dashed line across the chart, such as a limit or a target. The chart's scale stretches to show it. */
  reference?: { label: string; value: number }
}

function TinyLineChart({
  accessibilityLayer = true,
  className,
  label,
  data,
  formatter,
  height = 180,
  lines,
  reference,
}: TinyLineChartProps) {
  const state = useBlockState()
  if (state) return <ChartPlaceholder className={className} height={height} />

  const safeData = Array.isArray(data) ? data : []
  const resolvedLines = Array.isArray(lines) && lines.length > 0 ? lines : []

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width='100%' height='100%'>
        <LineChart
          accessibilityLayer={accessibilityLayer}
          aria-label={label}
          data={safeData}
        >
          {reference && (
            <ReferenceLine
              {...chartReferenceProps}
              ifOverflow='extendDomain'
              y={reference.value}
              label={{
                ...chartReferenceLabel,
                value: reference.label,
                position: 'insideBottomLeft',
                dy: -4,
              }}
            />
          )}
          <Tooltip
            content={({ active, payload }) => (
              <ChartTooltipContent
                active={active}
                label={pointLabel(payload)}
                payload={payload}
                valueFormatter={formatter}
              />
            )}
            cursor={chartLineCursor}
          />
          {resolvedLines.map((lineProps, index) => {
            const dataKey =
              typeof lineProps.dataKey === 'string' ||
              typeof lineProps.dataKey === 'number'
                ? lineProps.dataKey
                : index

            return (
              <Line
                key={String(dataKey)}
                type={lineProps.type ?? 'monotone'}
                strokeWidth={lineProps.strokeWidth ?? 2}
                dot={lineProps.dot ?? { r: 4 }}
                {...lineProps}
              />
            )
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

interface TinyAreaChartProps {
  /** Turn off inside a `role='img'` wrapper, such as `KPIChart`: its children are hidden from assistive tech, so the chart's keyboard layer would be a tab stop that a screen reader announces as nothing. */
  accessibilityLayer?: boolean
  /** An area's `fill` fades from its `fillOpacity` at the top to nothing at the bottom. Set `fill='none'` for a line. */
  areas: AreaProps[]
  className?: string
  /** Names the chart for keyboard and screen reader users while its keyboard layer is on. */
  label?: string
  data: unknown[]
  formatter?: ChartValueFormatter
  height?: number | string
  /** Marks the last point of the area with this `dataKey`. */
  markLast?: string
  /** `data` starts the scale near the lowest value, so small changes show. @default 'zero' */
  scale?: 'zero' | 'data'
  /** Shows the first letter of this key under each point. */
  xAxisKey?: string
}

function TinyAreaChart({
  accessibilityLayer = true,
  areas,
  className,
  label,
  data,
  formatter,
  height = 180,
  markLast,
  scale = 'zero',
  xAxisKey,
}: TinyAreaChartProps) {
  const id = useChartId()
  const state = useBlockState()
  const safeData = Array.isArray(data) ? data : []
  const resolvedAreas = Array.isArray(areas) && areas.length > 0 ? areas : []

  if (state) return <ChartPlaceholder className={className} height={height} />

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width='100%' height='100%'>
        <AreaChart
          accessibilityLayer={accessibilityLayer}
          aria-label={label}
          data={safeData}
          margin={{ top: 6, right: 6, bottom: 0, left: 6 }}
        >
          <defs>
            {resolvedAreas.map((areaProps, index) =>
              typeof areaProps.fill === 'string' && areaProps.fill !== 'none' ? (
                <linearGradient
                  key={index}
                  id={`${id}-${index}`}
                  x1='0'
                  y1='0'
                  x2='0'
                  y2='1'
                >
                  <stop
                    offset='0%'
                    stopColor={areaProps.fill}
                    stopOpacity={Number(areaProps.fillOpacity ?? 0.3)}
                  />
                  <stop offset='100%' stopColor={areaProps.fill} stopOpacity={0} />
                </linearGradient>
              ) : null,
            )}
          </defs>
          {xAxisKey && (
            <XAxis
              {...chartAxisProps}
              dataKey={xAxisKey}
              interval={0}
              tickFormatter={(value: string) => String(value).charAt(0)}
            />
          )}
          <YAxis
            hide
            domain={
              scale === 'data'
                ? [(min: number) => min - (Math.abs(min) || 1) * 0.15, 'dataMax']
                : [0, 'auto']
            }
          />
          <Tooltip
            content={({ active, payload }) => (
              <ChartTooltipContent
                active={active}
                label={pointLabel(payload)}
                payload={payload}
                valueFormatter={formatter}
              />
            )}
            cursor={chartLineCursor}
          />
          {resolvedAreas.map((areaProps, index) => {
            const dataKey =
              typeof areaProps.dataKey === 'string' ||
              typeof areaProps.dataKey === 'number'
                ? areaProps.dataKey
                : index
            const gradient =
              typeof areaProps.fill === 'string' && areaProps.fill !== 'none'
            const stroke = String(areaProps.stroke ?? 'var(--color-chart-2)')

            return (
              <Area
                key={String(dataKey)}
                type={areaProps.type ?? 'monotone'}
                strokeWidth={areaProps.strokeWidth ?? 2}
                activeDot={chartActiveDot}
                dot={markLast === dataKey ? chartLastDot(safeData.length, stroke) : false}
                {...areaProps}
                fill={gradient ? `url(#${id}-${index})` : 'none'}
                fillOpacity={1}
              />
            )
          })}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

interface ChartMarker {
  /** The x axis value the marker stands on, such as the day in the axis's `dataKey`. */
  x: string | number
  label: string
}

type ChartMarkerAnchor = 'start' | 'end'

const MARKER_CHAR_WIDTH = 6.6
const MARKER_GAP = 9
const MARKER_SPACE = 12

/**
 * Where each marker's name goes: left of its line (`end`), or right of it (`start`) when the left
 * side runs off the plot. `null` when two names can't both fit, so every marker is drawn as a
 * numbered pin instead. `xs` are the markers' positions in px, left to right.
 */
function layoutChartMarkers(
  xs: number[],
  labels: string[],
  plot: { left: number; right: number },
): ChartMarkerAnchor[] | null {
  const anchors: ChartMarkerAnchor[] = []
  let taken = plot.left - MARKER_SPACE
  for (const [index, x] of xs.entries()) {
    const width = labels[index].length * MARKER_CHAR_WIDTH
    const before = x - MARKER_GAP - width
    if (before >= plot.left && before >= taken + MARKER_SPACE) {
      anchors.push('end')
      taken = x
      continue
    }
    const after = x + MARKER_GAP + width
    if (after > plot.right || x < taken + MARKER_SPACE) return null
    anchors.push('start')
    taken = after
  }
  return anchors
}

interface ChartMarkersProps {
  /** Milliseconds before the first marker drops in, such as the time the chart's line takes to draw. @default 0 */
  delay?: number
  markers: ChartMarker[]
  /** Called with the markers in their pins' order when the names don't fit and they show as numbered pins, and with `null` when they show their names. Draw `ChartMarkerKey` from it under the chart. */
  onPinsChange?: (pins: ChartMarker[] | null) => void
}

/**
 * Named dashed lines across a cartesian chart, such as releases: put it inside the chart, and leave
 * about 24px of top margin for the names. A marker's line turns the chart's colour while the
 * tooltip is on its point. Names that don't fit become numbered pins.
 */
function ChartMarkers({ delay = 0, markers, onPinsChange }: ChartMarkersProps) {
  const scale = useXAxisScale()
  const plot = usePlotArea()
  const activeLabel = useActiveTooltipLabel()

  const placed =
    scale && plot
      ? markers
          .map((marker) => ({ ...marker, at: scale(marker.x, { position: 'middle' }) }))
          .filter(
            (marker): marker is ChartMarker & { at: number } => marker.at !== undefined,
          )
          .sort((a, b) => a.at - b.at)
      : []
  const anchors = plot
    ? layoutChartMarkers(
        placed.map((marker) => marker.at),
        placed.map((marker) => marker.label),
        { left: plot.x, right: plot.x + plot.width },
      )
    : []
  const pins =
    anchors === null ? JSON.stringify(placed.map(({ label, x }) => ({ label, x }))) : null

  useEffect(() => {
    onPinsChange?.(pins === null ? null : (JSON.parse(pins) as ChartMarker[]))
  }, [onPinsChange, pins])

  if (!plot) return null
  const top = plot.y

  return (
    <g aria-hidden data-slot='chart-markers'>
      {placed.map((marker, index) => {
        const active =
          activeLabel !== undefined && String(activeLabel) === String(marker.x)
        const color = active ? 'var(--color-chart-2)' : 'var(--color-foreground)'
        const anchor = anchors?.[index]
        return (
          <g
            key={`${marker.x}-${marker.label}`}
            className='animate-in fade-in slide-in-from-top-2 fill-mode-both duration-500 ease-out motion-reduce:animate-none'
            style={{ animationDelay: `${delay + index * 180}ms` }}
          >
            <line
              x1={marker.at}
              x2={marker.at}
              y1={top}
              y2={top + plot.height}
              stroke={active ? 'var(--color-chart-2)' : chartReferenceColor}
              strokeDasharray='3 3'
              className='transition-[stroke] duration-200'
            />
            {anchor ? (
              <>
                <circle
                  cx={marker.at}
                  cy={top - 7}
                  r={3}
                  fill={color}
                  className='transition-[fill] duration-200'
                />
                <text
                  x={anchor === 'end' ? marker.at - MARKER_GAP : marker.at + MARKER_GAP}
                  y={top - 3}
                  textAnchor={anchor}
                  fontSize={12}
                  fontWeight={500}
                  fill={color}
                  className='transition-[fill] duration-200'
                >
                  {marker.label}
                </text>
              </>
            ) : (
              <>
                <circle
                  cx={marker.at}
                  cy={top - 10}
                  r={8}
                  fill={color}
                  className='transition-[fill] duration-200'
                />
                <text
                  x={marker.at}
                  y={top - 6}
                  textAnchor='middle'
                  fontSize={11}
                  fontWeight={600}
                  fill='var(--color-background)'
                >
                  {index + 1}
                </text>
              </>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The names of `ChartMarkers` shown as numbered pins, in the pins' order: put it under the chart. */
function ChartMarkerKey({
  className,
  markers,
}: {
  className?: string
  markers: ChartMarker[]
}) {
  return (
    <ol
      aria-hidden
      data-slot='chart-marker-key'
      className={cn('flex flex-wrap gap-x-4 gap-y-1.5 text-xs', className)}
    >
      {markers.map((marker, index) => (
        <li
          key={`${marker.x}-${marker.label}`}
          className='flex min-w-0 items-center gap-1.5'
        >
          {/* Not a step: an annotation's key, matching its marker on the chart */}
          <span className='bg-foreground text-background grid size-4 shrink-0 place-items-center rounded-full font-semibold tabular-nums'>
            {index + 1}
          </span>
          <span className='truncate'>{marker.label}</span>
        </li>
      ))}
    </ol>
  )
}

export { ChartPlotProbe, ChartFloatingTooltip, ChartHatch, ChartHoverBar, ChartMarkerKey, ChartEdgeTick, ChartMarkers, ChartPlaceholder, ChartTooltipContent, ChartTooltipFrame, ChartTooltipItem, ChartTooltipNote, TinyAreaChart, TinyBarChart, TinyLineChart, chartActiveDot, chartAxisProps, chartBarCursor, chartBarValueLabel, chartFadedColor, chartHatchFill, chartGridProps, chartLastDot, chartLineCursor, chartLiveDot, chartNiceTicks, chartReferenceColor, chartReferenceLabel, chartReferenceProps, chartRisingBar, chartTimeGridProps, chartValueAxisWidth, layoutChartMarkers, useChartHovered, useChartId };

export type { ChartPlot, ChartEdgeTickProps, ChartHoverBarLook, ChartHoverBarProps, ChartMarker, ChartMarkerAnchor, ChartMarkersProps, ChartPlaceholderProps, ChartFloatingTooltipProps, ChartTooltipContentProps, ChartTooltipItemProps, ChartValueFormatter, TinyAreaChartProps, TinyBarChartProps, TinyLineChartProps };

// ---- inlined from registry/components/dashboardblocks/status.tsx ----
type StatusLevel =
  | 'operational'
  | 'degraded'
  | 'partial'
  | 'major'
  | 'maintenance'
  | 'unknown'

interface StatusConfig {
  /** A CSS colour for marks drawn with `style`, such as a tooltip swatch. */
  color: string
  fill: string
  label: string
  /** The label where room is short, such as after a service's name on one line. */
  shortLabel: string
  /** Follows a service's name in a sentence, such as `is running slowly`. */
  phrase: string
  tone: StatusTone
}

const statusConfig: Record<StatusLevel, StatusConfig> = {
  operational: {
    color: 'var(--color-emerald-500)',
    fill: 'bg-emerald-500',
    label: 'Operational',
    shortLabel: 'Operational',
    phrase: 'is operational',
    tone: 'good',
  },
  degraded: {
    color: 'var(--color-amber-400)',
    fill: 'bg-amber-400',
    label: 'Degraded performance',
    shortLabel: 'Degraded',
    phrase: 'is running slowly',
    tone: 'warning',
  },
  partial: {
    color: 'var(--color-orange-500)',
    fill: 'bg-orange-500',
    label: 'Partial outage',
    shortLabel: 'Partial outage',
    phrase: 'has a partial outage',
    tone: 'bad',
  },
  major: {
    color: 'var(--color-red-500)',
    fill: 'bg-red-500',
    label: 'Major outage',
    shortLabel: 'Major outage',
    phrase: 'is down',
    tone: 'bad',
  },
  maintenance: {
    color: 'var(--color-sky-500)',
    fill: 'bg-sky-500',
    label: 'Maintenance',
    shortLabel: 'Maintenance',
    phrase: 'is in maintenance',
    tone: 'info',
  },
  unknown: {
    color: 'color-mix(in oklab, var(--color-muted-foreground) 25%, transparent)',
    fill: 'bg-muted-foreground/25',
    label: 'No data',
    shortLabel: 'No data',
    phrase: 'isn’t reporting',
    tone: 'neutral',
  },
}

/** How a day draws in an uptime history: an operational day is light, so the days with an incident stand out. */
function getDayFill(status: StatusLevel): Pick<StatusConfig, 'color' | 'fill'> {
  if (status !== 'operational') return statusConfig[status]
  return {
    color: 'color-mix(in oklab, var(--color-emerald-500) 35%, transparent)',
    fill: 'bg-emerald-500/35',
  }
}

const severityOrder: StatusLevel[] = [
  'unknown',
  'operational',
  'maintenance',
  'degraded',
  'partial',
  'major',
]

function getWorstStatus(statuses: StatusLevel[]): StatusLevel {
  return statuses.reduce<StatusLevel>(
    (worst, status) =>
      severityOrder.indexOf(status) > severityOrder.indexOf(worst) ? status : worst,
    'unknown',
  )
}

interface StatusIndicatorProps {
  className?: string
  hideLabel?: boolean
  label?: string
  status: StatusLevel
}

function StatusIndicator({
  className,
  hideLabel = false,
  label,
  status,
}: StatusIndicatorProps) {
  const config = statusConfig[status]
  return (
    <span
      data-slot='status-indicator'
      data-status={status}
      className={cn('inline-flex items-center gap-2', className)}
    >
      {hideLabel ? (
        <>
          <span aria-hidden className={cn('size-2 shrink-0 rounded-full', config.fill)} />
          <StatusLabel tone={config.tone} className='sr-only' variant='text'>
            {label ?? config.label}
          </StatusLabel>
        </>
      ) : (
        <StatusLabel
          tone={config.tone}
          indicator={
            <span
              aria-hidden
              className={cn('size-1.5 shrink-0 rounded-full', config.fill)}
            />
          }
        >
          {label ?? config.label}
        </StatusLabel>
      )}
    </span>
  )
}

interface StatusLegendProps {
  className?: string
  statuses: StatusLevel[]
}

function StatusLegend({ className, statuses }: StatusLegendProps) {
  return (
    <ul
      className={cn(
        'text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs',
        className,
      )}
    >
      {statuses.map((status) => (
        <li key={status} className='flex items-center gap-1.5'>
          <span
            aria-hidden
            className={cn('h-2.5 w-1 rounded-[1px]', getDayFill(status).fill)}
          />
          {statusConfig[status].label}
        </li>
      ))}
    </ul>
  )
}

interface UptimeDay {
  label: string
  note?: string
  status: StatusLevel
  /** Share of the day the service was up, 0–100. */
  uptime?: number
}

function getUptime(days: UptimeDay[]) {
  const measured = days.filter((day) => day.status !== 'unknown')
  if (measured.length === 0) return 0
  const total = measured.reduce(
    (sum, day) => sum + (day.uptime ?? (day.status === 'major' ? 0 : 100)),
    0,
  )
  return total / measured.length
}

/** Truncates rather than rounds, so any downtime never displays as 100%. */
function formatUptime(value: number) {
  if (value >= 100) return '100%'
  return `${(Math.floor(value * 100) / 100).toFixed(2)}%`
}

function describeDay(day: UptimeDay | undefined) {
  if (!day) return ''
  const parts = [day.label, statusConfig[day.status].label]
  if (day.uptime !== undefined && day.status !== 'unknown') {
    parts.push(`${formatUptime(day.uptime)} uptime`)
  }
  if (day.note) parts.push(day.note)
  return parts.join(', ')
}

const UPTIME_BAR_HEIGHT = 32

interface UptimeBarProps {
  className?: string
  days: UptimeDay[]
  label: string
}

function UptimeBar({ className, days, label }: UptimeBarProps) {
  const [active, setActive] = useState<number | null>(null)
  const [shown, setShown] = useState({ index: 0, x: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const state = useBlockState()
  const last = days.length - 1
  const shownDay = days[shown.index]

  if (state) {
    return <ChartPlaceholder className={className} height={UPTIME_BAR_HEIGHT} />
  }

  const show = (index: number) => {
    const width = ref.current?.offsetWidth ?? 0
    setActive(index)
    setShown({ index, x: ((index + 0.5) / days.length) * width })
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect || days.length === 0) return
    const ratio = (event.clientX - rect.left) / rect.width
    show(Math.min(last, Math.max(0, Math.floor(ratio * days.length))))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = active ?? last
    const next =
      event.key === 'ArrowLeft'
        ? current - 1
        : event.key === 'ArrowRight'
          ? current + 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (next === null) return
    event.preventDefault()
    show(Math.min(last, Math.max(0, next)))
  }

  return (
    <div className={cn('@container relative', className)}>
      <div
        ref={ref}
        role='slider'
        tabIndex={0}
        aria-label={`${label}, daily status`}
        aria-orientation='horizontal'
        aria-valuemax={days.length}
        aria-valuemin={1}
        aria-valuenow={(active ?? last) + 1}
        aria-valuetext={describeDay(days[active ?? last])}
        style={{ height: UPTIME_BAR_HEIGHT }}
        className='focus-visible:ring-ring/50 flex cursor-default gap-px rounded-[3px] outline-none focus-visible:ring-[3px] @md:gap-[2px]'
        onBlur={() => setActive(null)}
        onFocus={() => show(active ?? last)}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setActive(null)}
        onPointerMove={onPointerMove}
      >
        {days.map((day, index) => (
          <span
            key={`${day.label}-${index}`}
            aria-hidden
            className={cn(
              'h-full min-w-0 flex-1 rounded-[2px] transition-opacity duration-150',
              getDayFill(day.status).fill,
              active !== null && active !== index && 'opacity-50',
            )}
          />
        ))}
      </div>
      {shownDay && (
        <ChartFloatingTooltip
          active={active !== null}
          flip={shown.index > days.length / 2}
          x={shown.x}
          y={UPTIME_BAR_HEIGHT}
        >
          <span className='font-medium'>{shownDay.label}</span>
          <ChartTooltipItem
            color={getDayFill(shownDay.status).color}
            name={statusConfig[shownDay.status].label}
            value={
              shownDay.uptime !== undefined && shownDay.status !== 'unknown'
                ? formatUptime(shownDay.uptime)
                : ''
            }
          />
          {shownDay.note && (
            <span className='text-muted-foreground max-w-48'>{shownDay.note}</span>
          )}
        </ChartFloatingTooltip>
      )}
    </div>
  )
}

export { StatusIndicator, StatusLegend, UptimeBar, formatUptime, getUptime, getWorstStatus, statusConfig };

export type { StatusConfig, StatusLevel, UptimeBarProps, UptimeDay };

interface ServiceRow {
  errorRate: number
  /** p95 latency in milliseconds. */
  latency: number
  name: string
  region: string
  status: StatusLevel
}

interface DataTable4Props extends BlockStateProps {
  /** Defaults to a sentence naming the services with issues. */
  description?: string
  /** An error rate above this, in percent, shows in red. @default 1 */
  errorRateLimit?: number
  /** A p95 latency above this, in milliseconds, shows in red. @default 500 */
  latencyLimit?: number
  /** Leave out, or pass none, to show the empty state. */
  rows?: ServiceRow[]
  title: string
}

const exampleProps: DataTable4Props = {
  rows: [
    {
      errorRate: 0.02,
      latency: 118,
      name: 'API gateway',
      region: 'us-east-1',
      status: 'operational',
    },
    {
      errorRate: 1.84,
      latency: 642,
      name: 'Search',
      region: 'eu-west-1',
      status: 'degraded',
    },
    {
      errorRate: 0.05,
      latency: 96,
      name: 'Auth',
      region: 'us-east-1',
      status: 'operational',
    },
    {
      errorRate: 12.6,
      latency: 2_310,
      name: 'Webhooks',
      region: 'ap-southeast-2',
      status: 'partial',
    },
    {
      errorRate: 0,
      latency: 0,
      name: 'Billing',
      region: 'us-west-2',
      status: 'maintenance',
    },
    {
      errorRate: 0.11,
      latency: 184,
      name: 'Media uploads',
      region: 'eu-central-1',
      status: 'operational',
    },
  ],
  title: 'Services',
}

const STATUS: Record<StatusLevel, { label: string; tone: StatusTone }> = {
  degraded: { label: 'Degraded', tone: 'warning' },
  maintenance: { label: 'Maintenance', tone: 'info' },
  major: { label: 'Major outage', tone: 'bad' },
  operational: { label: 'Operational', tone: 'good' },
  partial: { label: 'Partial outage', tone: 'bad' },
  unknown: { label: 'No data', tone: 'neutral' },
}

const STATUS_RANK: Record<StatusLevel, number> = {
  major: 5,
  partial: 4,
  degraded: 3,
  maintenance: 2,
  operational: 1,
  unknown: 0,
}

const AFFECTED: StatusLevel[] = ['degraded', 'partial', 'major']

const summarize = (rows: ServiceRow[]) => {
  const affected = rows
    .filter((row) => AFFECTED.includes(row.status))
    .sort((a, b) => STATUS_RANK[b.status] - STATUS_RANK[a.status])
  const worst = affected[0]
  if (!worst) return `All ${rows.length} services are running normally.`
  return `${affected.length} of ${rows.length} services with issues; ${worst.name} is failing ${formatPercent(worst.errorRate / 100)} of requests.`
}

const overLimit = 'font-medium text-red-700 dark:text-red-400'

const noRows: ServiceRow[] = []

const columnHelper = createDataTableColumnHelper<ServiceRow>()

const getColumns = (latencyLimit: number, errorRateLimit: number) =>
  columnHelper.columns([
    columnHelper.accessor('name', {
      cell: ({ row }) => (
        <>
          <span className='block truncate'>{row.original.name}</span>
          <span className='text-muted-foreground block text-xs font-normal'>
            {row.original.region}
          </span>
        </>
      ),
      header: 'Service',
      meta: { primary: true, truncate: true },
    }),
    columnHelper.accessor((row) => STATUS_RANK[row.status], {
      cell: ({ row }) => {
        const status = STATUS[row.original.status]
        return <StatusLabel tone={status.tone}>{status.label}</StatusLabel>
      },
      header: 'Status',
      id: 'status',
    }),
    columnHelper.accessor('latency', {
      cell: ({ getValue, row }) =>
        row.original.status === 'maintenance' ? (
          '—'
        ) : (
          <span className={cn(getValue() > latencyLimit && overLimit)}>
            {formatNumber(getValue())} ms
          </span>
        ),
      header: 'p95 latency',
      meta: { align: 'end' },
    }),
    columnHelper.accessor('errorRate', {
      cell: ({ getValue, row }) =>
        row.original.status === 'maintenance' ? (
          '—'
        ) : (
          <span className={cn(getValue() > errorRateLimit && overLimit)}>
            {formatPercent(getValue() / 100, { maximumFractionDigits: 2 })}
          </span>
        ),
      header: 'Error rate',
      meta: { align: 'end' },
    }),
  ])

const DataTable4 = (props: DataTable4Props) => {
  const {
    errorRateLimit = 1,
    latencyLimit = 500,
    rows = noRows,
    errorMessage,
    status,
    title,
  } = props
  const { description = summarize(rows) } = props
  const columns = useMemo(
    () => getColumns(latencyLimit, errorRateLimit),
    [latencyLimit, errorRateLimit],
  )
  const table = useDataTable({
    columns,
    data: rows,
    initialState: { sorting: [{ desc: true, id: 'status' }] },
  })

  return (
    <BlockStateProvider errorMessage={errorMessage} state={getBlockState(status, rows)}>
      <section className='@container/data-table flex flex-col gap-3'>
        <header className='flex items-start justify-between gap-3'>
          <div className='flex min-w-0 flex-col gap-0.5'>
            <h2 className='font-semibold tracking-tight'>{title}</h2>
            <BlockReady className='text-sm'>
              <p className='text-muted-foreground text-sm'>{description}</p>
            </BlockReady>
          </div>
        </header>
        <DataTableContent
          caption={`${title}: ${description}`}
          loadingRows={6}
          table={table}
        />
      </section>
    </BlockStateProvider>
  )
}

export { DataTable4, exampleProps as dataTable4ExampleProps, type DataTable4Props };

export default DataTable4
