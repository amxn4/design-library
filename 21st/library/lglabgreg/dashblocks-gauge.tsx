"use client"

import { createContext, startTransition, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode, type ReactNode as ReactNodeBlockState, type ReactNode as ReactNodeChart, type ReactNode as ReactNodeStatusLabel, type RefObject } from "react"
import { cn, cn as cnBlockState, cn as cnChart, cn as cnStatusLabel } from "@/lib/utils"
import { LoaderCircleIcon } from "lucide-react"
import { Area, AreaChart, Bar, BarChart, Cell, LabelList, Line, LineChart, Rectangle, ReferenceLine, ResponsiveContainer, Text, Tooltip, XAxis, YAxis, useActiveTooltipDataPoints, useActiveTooltipLabel, usePlotArea, useXAxisScale, type BarProps, type BarShapeProps, type LineProps, type TooltipContentProps } from "recharts"
import { type NameType, type ValueType } from "recharts/types/component/DefaultTooltipContent"

// ---- inlined from registry/components/dashboardblocks/block-state.tsx ----
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cnBlockState(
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
      className={cnBlockState(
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
  children: ReactNodeBlockState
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
  emptyMessage?: ReactNodeBlockState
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
      <span data-slot='block-state-text' className={cnBlockState('block', className)}>
        <SkeletonText className={variant === 'short' ? 'w-16' : 'w-48'} />
        <span className='sr-only'>Loading</span>
      </span>
    )
  }

  return (
    <span
      data-slot='block-state-text'
      className={cnBlockState(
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
  children: ReactNodeBlockState
  /** Sizes the placeholder line shown while loading, such as `text-xs`. */
  className?: string
}

function BlockReady({ children, className }: BlockReadyProps) {
  const state = useBlockState()
  if (!state) return children
  if (state !== 'loading') return null
  return (
    <span className={cnBlockState('block', className)}>
      <SkeletonText className='w-2/3' />
    </span>
  )
}

interface BlockStateRowsProps {
  className?: string
  /** Says what belongs here when there's nothing yet, in place of "No data". */
  emptyMessage?: ReactNodeBlockState
  /** How many rows to sketch while loading. @default 4 */
  rows?: number
  /** Drawn while loading in place of the default rows: the block's own rows and headings in outline, which lay themselves out, so the list keeps its shape when they arrive. `className` then styles only the message. */
  skeleton?: ReactNodeBlockState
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
        className={cnBlockState('py-2.5 text-sm', className)}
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
  children: ReactNodeBlockState
  className?: string
  label: string
}

function BlockBusy({ busy, children, className, label }: BlockBusyProps) {
  return (
    <>
      <div
        aria-busy={busy}
        inert={busy}
        className={cnBlockState(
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
      className={cnBlockState(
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
  action?: ReactNodeBlockState
  className?: string
  description?: ReactNodeBlockState
  icon?: ReactNodeBlockState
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
      className={cnBlockState(
        'flex flex-col items-center justify-center gap-3 px-6 py-10 text-center',
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden
          className={cnBlockState(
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

function ChartTooltipFrame({ children }: { children: ReactNodeChart }) {
  return (
    <div className='bg-popover text-popover-foreground grid min-w-32 items-start gap-1.5 rounded-md px-2.5 py-1.5 text-xs shadow-md ring-1 ring-foreground/10'>
      {children}
    </div>
  )
}

interface ChartTooltipItemProps {
  /** Draws a swatch before the name; leave it out for a plain label and value. */
  color?: string
  name?: ReactNodeChart
  value: ReactNodeChart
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
function ChartTooltipNote({ children }: { children: ReactNodeChart }) {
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
  children: ReactNodeChart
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
      className={cnChart(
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
    <div className={cnChart('w-full', className)} style={{ height }}>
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
    <div className={cnChart('w-full', className)} style={{ height }}>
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
    <div className={cnChart('w-full', className)} style={{ height }}>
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
      className={cnChart('flex flex-wrap gap-x-4 gap-y-1.5 text-xs', className)}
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
  indicator?: ReactNodeStatusLabel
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
      className={cnStatusLabel(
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

// ---- inlined from registry/hooks/use-in-view.tsx ----
interface UseInViewOptions {
  /** From 0 to 1, 1 by default. */
  threshold?: number
  /** @default '0px' */
  rootMargin?: string
}

export function useInView(options: UseInViewOptions = {}) {
  const { rootMargin = '0px', threshold = 1.0 } = options

  const ref = useRef<HTMLElement | null>(null)
  const [isInView, setIsInView] = useState(false)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries.at(-1)
        if (latest) setIsInView(latest.isIntersecting)
      },
      { threshold, rootMargin },
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [rootMargin, threshold])

  return {
    isInView,
    ref,
  }
}

// ---- inlined from registry/hooks/use-reveal.tsx ----
/** `revealed` turns true the frame after the element scrolls into view, so a bar can animate from zero; it starts true when `animated` is off. */
function useReveal<T extends HTMLElement = HTMLDivElement>(animated: boolean) {
  const { isInView, ref } = useInView({ threshold: 0.3 })
  const [revealed, setRevealed] = useState(!animated)

  useEffect(() => {
    if (!animated || !isInView) return
    const frame = requestAnimationFrame(() => setRevealed(true))
    return () => cancelAnimationFrame(frame)
  }, [animated, isInView])

  return { ref: ref as RefObject<T>, revealed }
}

export { useReveal };

type GaugeTone = 'positive' | 'caution' | 'critical' | 'neutral'

interface GaugeToneConfig {
  color: string
  stroke: string
  swatch: string
  text: string
  tone: StatusTone
}

const gaugeToneConfig: Record<GaugeTone, GaugeToneConfig> = {
  caution: {
    color: 'var(--color-orange-500)',
    stroke: 'stroke-orange-500',
    swatch: 'bg-orange-500',
    text: statusToneClasses.warning,
    tone: 'warning',
  },
  critical: {
    color: 'var(--color-red-600)',
    stroke: 'stroke-red-600',
    swatch: 'bg-red-600',
    text: statusToneClasses.bad,
    tone: 'bad',
  },
  neutral: {
    color: 'var(--color-muted-foreground)',
    stroke: 'stroke-muted-foreground',
    swatch: 'bg-muted-foreground',
    text: statusToneClasses.neutral,
    tone: 'neutral',
  },
  positive: {
    color: 'var(--color-emerald-600)',
    stroke: 'stroke-emerald-600',
    swatch: 'bg-emerald-600',
    text: statusToneClasses.good,
    tone: 'good',
  },
}

interface GaugeBand {
  from: number
  label: string
  to: number
  tone: GaugeTone
}

/** Where `value` sits between `min` and `max`, clamped to 0–1. */
function getGaugeShare(value: number, min: number, max: number) {
  const range = max - min
  if (range <= 0) return 0
  return Math.min(1, Math.max(0, (value - min) / range))
}

function getGaugeBand(value: number, bands: GaugeBand[]) {
  if (bands.length === 0) return undefined
  const found = bands.find(
    (band, index) =>
      value >= band.from &&
      (value < band.to || (index === bands.length - 1 && value <= band.to)),
  )
  if (found) return found
  return value < bands[0].from ? bands[0] : bands[bands.length - 1]
}

function getWeightedScore(items: { score: number; weight: number }[]) {
  const total = items.reduce((sum, item) => sum + item.weight, 0)
  if (total <= 0) return 0
  return items.reduce((sum, item) => sum + item.score * item.weight, 0) / total
}

interface NpsResponses {
  /** Scores 0–6. */
  detractors: number
  /** Scores 7–8. */
  passives: number
  /** Scores 9–10. */
  promoters: number
}

/** Net Promoter Score: the share of promoters minus the share of detractors, −100 to 100. */
function getNps({ detractors, passives, promoters }: NpsResponses) {
  const total = detractors + passives + promoters
  if (total === 0) {
    return { detractors: 0, passives: 0, promoters: 0, score: 0, total }
  }
  const shares = {
    detractors: detractors / total,
    passives: passives / total,
    promoters: promoters / total,
  }
  return {
    ...shares,
    score: Math.round((shares.promoters - shares.detractors) * 100),
    total,
  }
}

const CENTER = 50
const TARGET_MARKER_OVERHANG = 4
const BAND_GAP = 1.5
const SCALE_WIDTH = 3
const HALO = 1.5
const SURFACE = 'var(--gauge-surface, var(--color-card))'
const LABEL_GAP = 14

const round = (value: number) => Math.round(value * 100) / 100

function polar(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180
  return {
    x: round(CENTER + radius * Math.sin(radians)),
    y: round(CENTER - radius * Math.cos(radians)),
  }
}

function arcPath(startAngle: number, endAngle: number, radius: number) {
  const start = polar(startAngle, radius)
  const end = polar(endAngle, radius)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

interface GaugeRange {
  from: number
  to: number
}

/** A labelled tick across the scale, such as a peak or an average. */
interface GaugeMark {
  /** Drawn in the gauge's colour; the rest are muted. */
  emphasis?: boolean
  /** Written outside the arc, beside the tick. */
  label?: string
  value: number
}

interface GaugeProps {
  animated?: boolean
  /** Labelled ranges on the scale, in order from `min` to `max`. */
  bands?: GaugeBand[]
  children?: ReactNode
  className?: string
  /** Ignored when `colorByBand` is set, `var(--color-chart-2)` by default. */
  color?: string
  colorByBand?: boolean
  formatScale?: (value: number) => string
  /** `needle` points at the value from a hub, for a reading that moves. @default 'fill' */
  indicator?: 'fill' | 'marker' | 'needle'
  label: string
  /** @default 100 */
  max?: number
  /** @default 0 */
  min?: number
  origin?: number
  /** Labelled ticks across the scale, such as a peak and an average. When two labels would meet, the emphasised one is written. */
  marks?: GaugeMark[]
  /** An earlier value, drawn as a faint tick across the scale. */
  previous?: number
  /** A span of recent values, such as the last hour's low to high, drawn as a soft band on the track of a `needle` gauge. */
  range?: GaugeRange
  /** The value is out of date, such as while a live feed is down: a `needle` gauge's needle, range and marks turn grey where they are. */
  stale?: boolean
  /** @default 180 */
  sweep?: 180 | 270
  /** One value, drawn as a tick, or a zone, drawn as a thin arc outside the track. */
  target?: number | GaugeRange
  /** In hundredths of the gauge's width, 10 by default. */
  thickness?: number
  value: number
  valueText?: string
}

const NEEDLE_HUB = 4
const NEEDLE_TIP = 1.4

const needlePath = (length: number) => {
  const lean = Math.asin((NEEDLE_HUB - NEEDLE_TIP) / length)
  const cos = Math.cos(lean)
  const sin = Math.sin(lean)
  const hubX = round(NEEDLE_HUB * cos)
  const hubY = round(CENTER - NEEDLE_HUB * sin)
  const tipX = round(NEEDLE_TIP * cos)
  const tipY = round(CENTER - length - NEEDLE_TIP * sin)
  return [
    `M ${round(CENTER + hubX)} ${hubY}`,
    `A ${NEEDLE_HUB} ${NEEDLE_HUB} 0 1 1 ${round(CENTER - hubX)} ${hubY}`,
    `L ${round(CENTER - tipX)} ${tipY}`,
    `A ${NEEDLE_TIP} ${NEEDLE_TIP} 0 0 1 ${round(CENTER + tipX)} ${tipY}`,
    'Z',
  ].join(' ')
}

function Gauge({
  animated = true,
  bands = [],
  children,
  className,
  color = 'var(--color-chart-2)',
  colorByBand = false,
  formatScale,
  indicator = 'fill',
  label,
  max = 100,
  min = 0,
  marks = [],
  origin = min,
  previous,
  range,
  stale = false,
  sweep = 180,
  target,
  thickness = 10,
  value,
  valueText,
}: GaugeProps) {
  const { ref, revealed } = useReveal(animated)
  const state = useBlockState()

  const radius = CENTER - TARGET_MARKER_OVERHANG - thickness / 2
  const startAngle = -sweep / 2
  const endAngle = sweep / 2
  const angleOf = (at: number) => startAngle + getGaugeShare(at, min, max) * sweep
  const end = polar(endAngle, radius)
  const height = round(Math.max(end.y, CENTER) + thickness / 2 + TARGET_MARKER_OVERHANG)
  const track = arcPath(startAngle, endAngle, radius)

  const band = getGaugeBand(value, bands)
  const tint = colorByBand && band ? gaugeToneConfig[band.tone].color : color
  const knobColor =
    indicator === 'marker' && band ? gaugeToneConfig[band.tone].color : tint
  const gradientId = useChartId()
  const gradientFrom = polar(angleOf(origin), radius)
  const gradientTo = polar(angleOf(value), radius)
  const gradient =
    indicator === 'fill' &&
    Math.hypot(gradientTo.x - gradientFrom.x, gradientTo.y - gradientFrom.y) > 4
  const valueShare = getGaugeShare(value, min, max)
  const originShare = getGaugeShare(origin, min, max)
  const shown = revealed ? valueShare : originShare
  const fillStart = Math.min(originShare, shown) * 100
  const fillLength = Math.abs(shown - originShare) * 100
  const cap = (thickness / 2 / ((radius * sweep * Math.PI) / 180)) * 100
  const startInset = fillStart > 0 ? cap : 0
  const endInset = fillStart + fillLength < 100 ? cap : 0
  const dashStart = fillStart + startInset
  const dashLength = Math.max(0, fillLength - startInset - endInset)

  const bandRadius =
    indicator === 'marker' ? radius : radius - thickness / 2 - 2.5 - SCALE_WIDTH / 2
  const bandWidth = indicator === 'marker' ? thickness : SCALE_WIDTH
  const gapAngle = (BAND_GAP / bandRadius) * (180 / Math.PI)

  const previousTick =
    previous !== undefined &&
    previous >= min &&
    previous <= max &&
    !(indicator === 'marker' && Math.abs(previous - value) < (max - min) * 0.04)
      ? {
          inner: polar(angleOf(previous), radius - thickness / 2 - 2.5),
          outer: polar(angleOf(previous), radius + thickness / 2 + 2.5),
        }
      : undefined

  const targetZone = typeof target === 'object' ? target : undefined
  const targetValue = typeof target === 'number' ? target : undefined
  const outerEdge = radius + thickness / 2 + 2.5
  const needleColor = stale
    ? 'var(--color-muted-foreground)'
    : `color-mix(in oklab, ${tint} 78%, var(--color-foreground))`
  const shownMarks = marks.filter((mark) => mark.value >= min && mark.value <= max)
  const labels = [...shownMarks]
    .filter((mark) => mark.label)
    .sort((a, b) => Number(Boolean(b.emphasis)) - Number(Boolean(a.emphasis)))
    .reduce<GaugeMark[]>(
      (kept, mark) =>
        kept.some(
          (other) => Math.abs(angleOf(other.value) - angleOf(mark.value)) < LABEL_GAP,
        )
          ? kept
          : [...kept, mark],
      [],
    )
  const labelSides = new Set(
    labels.map((mark) => {
      const angle = angleOf(mark.value)
      return Math.abs(angle) < 18 ? 'top' : angle > 0 ? 'end' : 'start'
    }),
  )
  const markLabel = (at: number) => {
    const angle = angleOf(at)
    const point = polar(angle, outerEdge + 3)
    const side = Math.abs(angle) < 18 ? 'top' : angle > 0 ? 'end' : 'start'
    const steep = Math.abs(angle) > 55
    return {
      left: `${point.x}%`,
      top: `${(point.y / height) * 100}%`,
      transform:
        side === 'top'
          ? 'translate(-50%, -100%)'
          : side === 'end'
            ? steep
              ? 'translate(-50%, -110%)'
              : 'translate(0, -85%)'
            : steep
              ? 'translate(-50%, -110%)'
              : 'translate(-100%, -85%)',
    }
  }

  const motion =
    'duration-1000 ease-[cubic-bezier(0.33,1,0.68,1)] motion-reduce:transition-none'
  const scaleEnd = polar(startAngle, radius)
  const scaleInset = `${scaleEnd.x}%`

  return (
    <div
      ref={ref}
      role={state ? undefined : 'meter'}
      aria-label={state ? undefined : label}
      aria-valuemax={state ? undefined : max}
      aria-valuemin={state ? undefined : min}
      aria-valuenow={state ? undefined : value}
      aria-valuetext={state ? undefined : valueText}
      className={cn(
        'relative shrink-0',
        labels.length > 0 && 'pt-6',
        labelSides.has('start') && 'pl-12',
        labelSides.has('end') && 'pr-12',
        className,
      )}
    >
      <div className='relative'>
        <svg
          aria-hidden
          viewBox={`0 0 100 ${height}`}
          className={cn(
            'block h-auto w-full overflow-visible',
            state === 'loading' && 'animate-pulse motion-reduce:animate-none',
          )}
          fill='none'
        >
          {gradient && (
            <defs>
              <linearGradient
                id={gradientId}
                gradientUnits='userSpaceOnUse'
                x1={gradientFrom.x}
                x2={gradientTo.x}
                y1={gradientFrom.y}
                y2={gradientTo.y}
              >
                <stop
                  offset='0'
                  stopColor={`color-mix(in oklab, ${tint} 40%, ${SURFACE})`}
                />
                <stop offset='1' stopColor={tint} />
              </linearGradient>
            </defs>
          )}
          {(state || indicator !== 'marker' || bands.length === 0) && (
            <path
              d={track}
              className={state ? 'stroke-muted' : undefined}
              style={
                state
                  ? undefined
                  : {
                      stroke:
                        indicator === 'needle'
                          ? 'color-mix(in oklab, var(--color-foreground) 8%, transparent)'
                          : `color-mix(in oklab, ${tint} 14%, transparent)`,
                    }
              }
              strokeLinecap='round'
              strokeWidth={
                state || indicator === 'needle' ? thickness : thickness + HALO * 2
              }
            />
          )}
          {!state &&
            bands.map((item, index) => {
              const first = index === 0
              const last = index === bands.length - 1
              const from = angleOf(item.from) + (first ? 0 : gapAngle / 2)
              const to = angleOf(item.to) - (last ? 0 : gapAngle / 2)
              if (to <= from) return null
              const toneColor = gaugeToneConfig[item.tone].color
              const stroke =
                indicator === 'marker' && item !== band
                  ? `color-mix(in oklab, ${toneColor} 30%, ${SURFACE})`
                  : toneColor
              const ends = [
                first && polar(from, bandRadius),
                last && polar(to, bandRadius),
              ]
              return (
                <g key={item.label}>
                  <path
                    d={arcPath(from, to, bandRadius)}
                    stroke={stroke}
                    strokeWidth={bandWidth}
                  />
                  {ends.map(
                    (point, end) =>
                      point && (
                        <circle
                          key={end}
                          cx={point.x}
                          cy={point.y}
                          fill={stroke}
                          r={bandWidth / 2}
                        />
                      ),
                  )}
                </g>
              )
            })}
          {!state && range && range.to > range.from && (
            <path
              d={arcPath(
                angleOf(Math.max(min, range.from)),
                angleOf(Math.min(max, range.to)),
                radius,
              )}
              className='transition-[stroke] duration-300'
              stroke={
                stale
                  ? 'color-mix(in oklab, var(--color-muted-foreground) 22%, transparent)'
                  : `color-mix(in oklab, ${tint} 32%, transparent)`
              }
              strokeLinecap='round'
              strokeWidth={thickness}
            />
          )}
          {!state && targetZone && targetZone.to > targetZone.from && (
            <path
              d={arcPath(
                angleOf(Math.max(min, targetZone.from)),
                angleOf(Math.min(max, targetZone.to)),
                outerEdge,
              )}
              stroke='var(--color-foreground)'
              strokeLinecap='round'
              strokeOpacity={0.5}
              strokeWidth={0.8}
            />
          )}
          {!state && indicator === 'fill' && (
            <path
              d={track}
              pathLength={100}
              className={cn('transition-[stroke-dasharray,stroke-dashoffset]', motion)}
              style={{ stroke: gradient ? `url(#${gradientId})` : tint }}
              strokeDasharray={`${round(dashLength)} ${round(200 - dashLength)}`}
              strokeDashoffset={round(200 - dashStart)}
              strokeLinecap='round'
              strokeOpacity={fillLength > 0 ? 1 : 0}
              strokeWidth={thickness}
            />
          )}
          {!state &&
            shownMarks.map((mark) => {
              const inner = polar(angleOf(mark.value), radius - thickness / 2 - 1.5)
              const outer = polar(angleOf(mark.value), radius + thickness / 2)
              return (
                <line
                  key={`${mark.label ?? ''}-${mark.value}`}
                  className={mark.emphasis ? undefined : 'stroke-muted-foreground'}
                  stroke={mark.emphasis ? (stale ? needleColor : tint) : undefined}
                  strokeLinecap='round'
                  strokeWidth={mark.emphasis ? 1.2 : 0.9}
                  x1={inner.x}
                  x2={outer.x}
                  y1={inner.y}
                  y2={outer.y}
                />
              )
            })}
          {!state &&
            targetValue !== undefined &&
            targetValue >= min &&
            targetValue <= max && (
              <g strokeLinecap='round'>
                {[
                  { stroke: SURFACE, width: 5 },
                  { stroke: 'var(--color-foreground)', width: 2 },
                ].map((line) => {
                  const angle = angleOf(targetValue)
                  const inner = polar(angle, radius - thickness / 2 - 2.5)
                  const outer = polar(angle, radius + thickness / 2 + 2.5)
                  return (
                    <line
                      key={line.width}
                      stroke={line.stroke}
                      strokeWidth={line.width}
                      x1={inner.x}
                      x2={outer.x}
                      y1={inner.y}
                      y2={outer.y}
                    />
                  )
                })}
              </g>
            )}
          {!state && previousTick && (
            <line
              className='stroke-muted-foreground'
              strokeLinecap='round'
              strokeOpacity={0.6}
              strokeWidth={1.5}
              x1={previousTick.inner.x}
              x2={previousTick.outer.x}
              y1={previousTick.inner.y}
              y2={previousTick.outer.y}
            />
          )}
          {!state && indicator === 'needle' && (
            <g
              className='transition-transform duration-700 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'
              style={{
                transform: `rotate(${round(startAngle + shown * sweep)}deg)`,
                transformOrigin: `${CENTER}px ${CENTER}px`,
              }}
            >
              <path
                d={needlePath(radius - thickness / 2 - 4)}
                className='transition-[fill] duration-300'
                fill={needleColor}
                stroke={SURFACE}
                strokeLinejoin='round'
                strokeWidth={0.8}
              />
            </g>
          )}
          {!state &&
            indicator !== 'needle' &&
            (indicator === 'marker' || valueShare !== originShare) && (
              <g
                className={cn('drop-shadow-sm transition-transform', motion)}
                style={{
                  transform: `rotate(${round(startAngle + shown * sweep)}deg)`,
                  transformOrigin: `${CENTER}px ${CENTER}px`,
                }}
              >
                <circle
                  cx={CENTER}
                  cy={CENTER - radius}
                  fill={`color-mix(in oklab, ${knobColor} 80%, var(--color-foreground))`}
                  r={thickness / 2 + 1}
                  stroke={SURFACE}
                  strokeWidth={2}
                />
              </g>
            )}
        </svg>
        {!state && labels.length > 0 && (
          <div
            aria-hidden
            className='text-muted-foreground pointer-events-none absolute inset-0 text-xs whitespace-nowrap tabular-nums'
          >
            {labels.map((mark) => (
              <span
                key={`${mark.label}-${mark.value}`}
                className={cn(
                  'absolute',
                  mark.emphasis && 'font-medium',
                  mark.emphasis && !stale && 'text-foreground',
                )}
                style={markLabel(mark.value)}
              >
                {mark.label}
              </span>
            ))}
          </div>
        )}
        {children && (
          <div
            aria-hidden={state ? undefined : true}
            className={cn(
              'absolute inset-x-0 flex flex-col items-center text-center',
              sweep === 180 ? 'bottom-0 justify-end' : '-translate-y-1/2',
            )}
            style={sweep === 180 ? undefined : { top: `${(CENTER / height) * 100}%` }}
          >
            {children}
          </div>
        )}
      </div>
      {formatScale && (
        <div
          aria-hidden
          className='text-muted-foreground mt-1 flex justify-between text-xs tabular-nums'
          style={{ paddingInline: sweep === 180 ? 0 : scaleInset }}
        >
          <span>{formatScale(min)}</span>
          <span>{formatScale(max)}</span>
        </div>
      )}
    </div>
  )
}

interface GaugeValueProps {
  children: ReactNode
  className?: string
}

function GaugeValue({ children, className }: GaugeValueProps) {
  const state = useBlockState()

  return (
    <span
      data-slot='gauge-value'
      className={cn('font-light tracking-tight tabular-nums', className)}
    >
      {state === 'loading' ? (
        <SkeletonText className='w-[2.5em]' />
      ) : state ? (
        <BlockStateText className='text-xl' variant='short' />
      ) : (
        children
      )}
    </span>
  )
}

function GaugeToneLabel({
  className,
  label,
  tone,
}: {
  className?: string
  label: string
  tone: GaugeTone
}) {
  return (
    <StatusLabel className={className} tone={gaugeToneConfig[tone].tone}>
      {label}
    </StatusLabel>
  )
}

function GaugeLegend({
  bands,
  className,
  format = (value) => formatNumber(value),
}: {
  bands: GaugeBand[]
  className?: string
  format?: (value: number) => string
}) {
  const state = useBlockState()
  if (state === 'empty' || state === 'error') return null

  return (
    <ul
      className={cn(
        'text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs',
        className,
      )}
    >
      {bands.map((band) => (
        <li key={band.label} className='flex items-center gap-1.5'>
          <span
            aria-hidden
            className={cn('size-2.5 rounded-full', gaugeToneConfig[band.tone].swatch)}
          />
          <span className='text-foreground font-medium'>{band.label}</span>
          <span className='tabular-nums'>
            {format(band.from)}–{format(band.to)}
          </span>
        </li>
      ))}
    </ul>
  )
}

function GaugeTargetKey({
  className,
  label = 'Target',
}: {
  className?: string
  label?: string
}) {
  const state = useBlockState()
  if (state === 'empty' || state === 'error') return null

  return (
    <span
      className={cn(
        'text-muted-foreground inline-flex items-center gap-1.5 text-xs',
        className,
      )}
    >
      <span aria-hidden className='bg-foreground h-3 w-0.5 rounded-full' />
      {label}
    </span>
  )
}

function GaugePreviousKey({
  className,
  label,
}: {
  className?: string
  label: ReactNode
}) {
  const state = useBlockState()
  if (state === 'empty' || state === 'error') return null

  return (
    <span
      className={cn(
        'text-muted-foreground inline-flex items-center gap-1.5 text-xs',
        className,
      )}
    >
      <span aria-hidden className='bg-muted-foreground/60 h-3 w-0.5 rounded-full' />
      {label}
    </span>
  )
}

export { Gauge, GaugeLegend, GaugePreviousKey, GaugeTargetKey, GaugeToneLabel, GaugeValue, gaugeToneConfig, getGaugeBand, getGaugeShare, getNps, getWeightedScore };

export type { GaugeBand, GaugeMark, GaugeProps, GaugeRange, GaugeTone, GaugeToneConfig, GaugeValueProps, NpsResponses };

export default Gauge
