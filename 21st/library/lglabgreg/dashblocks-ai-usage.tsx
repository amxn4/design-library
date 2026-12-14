"use client"

import { cn } from "@/lib/utils"
import { LoaderCircleIcon } from "lucide-react"
import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react"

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

interface TokenCounts {
  cached?: number
  input: number
  output: number
}

interface TokenPrices {
  /** Per million cached input tokens. */
  cached?: number
  /** Per million input tokens. */
  input: number
  /** Per million output tokens. */
  output: number
}

function getTokenCost({ cached = 0, input, output }: TokenCounts, prices: TokenPrices) {
  return (
    (input * prices.input +
      output * prices.output +
      cached * (prices.cached ?? prices.input)) /
    1_000_000
  )
}

function getCacheSavings(cachedTokens: number, prices: TokenPrices) {
  return (cachedTokens * (prices.input - (prices.cached ?? prices.input))) / 1_000_000
}

/** Share of input tokens served from the cache, 0–1. */
function getCacheHitRate({ cached = 0, input }: TokenCounts) {
  const total = input + cached
  return total > 0 ? cached / total : 0
}

function formatTokens(count: number) {
  return formatCompact(count)
}

function formatUsd(value: number) {
  return formatCurrency(value, { precision: 'fine' })
}

const modelPalette = [
  'var(--color-chart-2)',
  'var(--color-chart-3)',
  'var(--color-chart-4)',
  'var(--color-chart-5)',
  'var(--color-chart-1)',
]

const tokenPartColors = {
  cached: 'var(--color-chart-3)',
  input: 'var(--color-chart-2)',
  output: 'var(--color-chart-4)',
} as const

interface TokenSplitBarProps {
  className?: string
  tokens: TokenCounts
}

function TokenSplitBar({ className, tokens }: TokenSplitBarProps) {
  const state = useBlockState()
  if (state === 'loading') {
    return (
      <div
        aria-hidden
        className={cn(
          'bg-muted h-2.5 animate-pulse rounded-full motion-reduce:animate-none',
          className,
        )}
      />
    )
  }
  if (state) return null

  const cached = tokens.cached ?? 0
  const total = tokens.input + cached + tokens.output || 1
  const parts = [
    { color: tokenPartColors.input, value: tokens.input },
    { color: tokenPartColors.cached, value: cached },
    { color: tokenPartColors.output, value: tokens.output },
  ]
  return (
    <div
      aria-hidden
      className={cn('flex h-2.5 gap-0.5 overflow-hidden rounded-full', className)}
    >
      {parts.map((part, index) =>
        part.value > 0 ? (
          <span
            key={index}
            className='h-full'
            style={{
              backgroundColor: part.color,
              width: `${(part.value / total) * 100}%`,
            }}
          />
        ) : null,
      )}
    </div>
  )
}

export { TokenSplitBar, formatTokens, formatUsd, getCacheHitRate, getCacheSavings, getTokenCost, modelPalette, tokenPartColors };

export type { TokenCounts, TokenPrices, TokenSplitBarProps };

export default BlockBusy
