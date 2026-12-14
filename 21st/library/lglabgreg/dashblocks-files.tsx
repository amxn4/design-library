"use client"

import { ChevronRightIcon, CloudUploadIcon, EllipsisIcon, FileArchiveIcon, FileCodeIcon, FileIcon, FileImageIcon, FileMusicIcon, FileSpreadsheetIcon, FileTextIcon, FileVideoCameraIcon, FolderIcon, PresentationIcon, RefreshCwIcon, Trash2Icon, XIcon } from "lucide-react"
import { Children, Fragment, useEffect, useId, useRef, useState, type ChangeEvent, type ComponentProps, type DragEvent, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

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

type FileKind =
  | 'archive'
  | 'audio'
  | 'code'
  | 'document'
  | 'folder'
  | 'image'
  | 'other'
  | 'pdf'
  | 'presentation'
  | 'spreadsheet'
  | 'video'

const EXTENSION_KINDS: Record<string, FileKind> = {
  '7z': 'archive',
  aac: 'audio',
  avi: 'video',
  avif: 'image',
  bmp: 'image',
  bz2: 'archive',
  c: 'code',
  cpp: 'code',
  css: 'code',
  csv: 'spreadsheet',
  doc: 'document',
  docx: 'document',
  flac: 'audio',
  gif: 'image',
  go: 'code',
  gz: 'archive',
  heic: 'image',
  html: 'code',
  java: 'code',
  jpeg: 'image',
  jpg: 'image',
  js: 'code',
  json: 'code',
  jsx: 'code',
  key: 'presentation',
  m4a: 'audio',
  m4v: 'video',
  md: 'document',
  mkv: 'video',
  mov: 'video',
  mp3: 'audio',
  mp4: 'video',
  numbers: 'spreadsheet',
  odp: 'presentation',
  ods: 'spreadsheet',
  odt: 'document',
  ogg: 'audio',
  pages: 'document',
  pdf: 'pdf',
  php: 'code',
  png: 'image',
  ppt: 'presentation',
  pptx: 'presentation',
  py: 'code',
  rar: 'archive',
  rb: 'code',
  rs: 'code',
  rtf: 'document',
  sh: 'code',
  sql: 'code',
  svg: 'image',
  swift: 'code',
  tar: 'archive',
  tgz: 'archive',
  tif: 'image',
  tiff: 'image',
  ts: 'code',
  tsv: 'spreadsheet',
  tsx: 'code',
  txt: 'document',
  wav: 'audio',
  webm: 'video',
  webp: 'image',
  xls: 'spreadsheet',
  xlsx: 'spreadsheet',
  xml: 'code',
  yaml: 'code',
  yml: 'code',
  zip: 'archive',
}

const MIME_KINDS: [RegExp, FileKind][] = [
  [/^image\//, 'image'],
  [/^video\//, 'video'],
  [/^audio\//, 'audio'],
  [/^application\/pdf$/, 'pdf'],
  [/spreadsheet|ms-excel|^text\/(csv|tab-separated-values)$/, 'spreadsheet'],
  [/presentation|ms-powerpoint/, 'presentation'],
  [/zip|compressed|x-tar|x-rar|gzip|x-7z/, 'archive'],
  [/json|javascript|typescript|^text\/(html|css|xml)$|^application\/xml$/, 'code'],
  [/wordprocessing|msword|opendocument\.text|^text\//, 'document'],
]

function getFileKind(name: string, type?: string): FileKind {
  if (name.endsWith('/')) return 'folder'
  const dot = name.lastIndexOf('.')
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
  if (Object.hasOwn(EXTENSION_KINDS, extension)) return EXTENSION_KINDS[extension]
  const mime = (type || name).toLowerCase()
  return MIME_KINDS.find(([pattern]) => pattern.test(mime))?.[1] ?? 'other'
}

interface FileKindConfig {
  icon: ReactNode
  label: string
}

const fileKindConfig: Record<FileKind, FileKindConfig> = {
  archive: {
    icon: (
      <FileArchiveIcon
      />
    ),
    label: 'Archive',
  },
  audio: {
    icon: (
      <FileMusicIcon
      />
    ),
    label: 'Audio',
  },
  code: {
    icon: (
      <FileCodeIcon
      />
    ),
    label: 'Code',
  },
  document: {
    icon: (
      <FileTextIcon
      />
    ),
    label: 'Document',
  },
  folder: {
    icon: (
      <FolderIcon
      />
    ),
    label: 'Folder',
  },
  image: {
    icon: (
      <FileImageIcon
      />
    ),
    label: 'Image',
  },
  other: {
    icon: (
      <FileIcon
      />
    ),
    label: 'File',
  },
  pdf: {
    icon: (
      <FileTextIcon
      />
    ),
    label: 'PDF',
  },
  presentation: {
    icon: (
      <PresentationIcon
      />
    ),
    label: 'Presentation',
  },
  spreadsheet: {
    icon: (
      <FileSpreadsheetIcon
      />
    ),
    label: 'Spreadsheet',
  },
  video: {
    icon: (
      <FileVideoCameraIcon
      />
    ),
    label: 'Video',
  },
}

const fileIconSizes = {
  lg: 'size-12 rounded-lg [&_svg]:size-6',
  md: 'size-10 rounded-md [&_svg]:size-5',
  sm: 'size-8 rounded-md [&_svg]:size-4',
}

interface FileKindIconProps {
  className?: string
  /** Leave out to work it out from `name` and `type`. */
  kind?: FileKind
  name?: string
  /** @default 'md' */
  size?: keyof typeof fileIconSizes
  type?: string
}

function FileKindIcon({
  className,
  kind,
  name = '',
  size = 'md',
  type,
}: FileKindIconProps) {
  const config = fileKindConfig[kind ?? getFileKind(name, type)]
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center',
        'bg-muted text-muted-foreground',
        fileIconSizes[size],
        className,
      )}
    >
      {config.icon}
    </span>
  )
}

const FILE_SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB']

/** "0 B", "940 KB", "2.4 MB", "1.2 GB", in steps of 1,024 as browsers and operating systems count. */
function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  let exponent = Math.min(
    FILE_SIZE_UNITS.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  )
  let value = bytes / 1024 ** exponent
  if (Math.round(value) >= 1024 && exponent < FILE_SIZE_UNITS.length - 1) {
    exponent += 1
    value /= 1024
  }
  const digits = exponent > 0 && value < 100 ? 1 : 0
  return `${formatNumber(value, { maximumFractionDigits: digits })} ${FILE_SIZE_UNITS[exponent]}`
}

type FileRejectionReason = 'count' | 'size' | 'type'

interface FileRejection {
  file: File
  message: string
  reason: FileRejectionReason
}

interface FileRules {
  /** As in an input's `accept`: extensions and MIME types, such as ".pdf,image/*". */
  accept?: string
  maxFiles?: number
  /** Largest file in bytes. */
  maxSize?: number
}

function matchesAccept(file: Pick<File, 'name' | 'type'>, accept?: string) {
  const tokens = (accept ?? '')
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
  if (tokens.length === 0) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return tokens.some((token) => {
    if (token.startsWith('.')) return name.endsWith(token)
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))
    return type === token
  })
}

function validateFiles(files: File[], { accept, maxFiles, maxSize }: FileRules = {}) {
  const accepted: File[] = []
  const rejected: FileRejection[] = []
  for (const file of files) {
    if (!matchesAccept(file, accept)) {
      rejected.push({
        file,
        message: 'File type not accepted',
        reason: 'type',
      })
    } else if (maxSize !== undefined && file.size > maxSize) {
      rejected.push({
        file,
        message: `Larger than ${formatFileSize(maxSize)}`,
        reason: 'size',
      })
    } else if (maxFiles !== undefined && accepted.length >= maxFiles) {
      rejected.push({
        file,
        message: `Over the limit of ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'}`,
        reason: 'count',
      })
    } else {
      accepted.push(file)
    }
  }
  return { accepted, rejected }
}

interface FileDropzoneProps extends FileRules {
  className?: string
  disabled?: boolean
  hint?: ReactNode
  icon?: ReactNode
  /** @default true */
  multiple?: boolean
  /** The input's name, to submit the files with a form. */
  name?: string
  onFiles: (accepted: File[], rejected: FileRejection[]) => void
  /** @default 'Drop files here or browse' */
  title?: ReactNode
}

function FileDropzone({
  accept,
  className,
  disabled = false,
  hint,
  icon,
  maxFiles,
  maxSize,
  multiple = true,
  name,
  onFiles,
  title,
}: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false)
  const depth = useRef(0)

  const receive = (list: FileList | null) => {
    const files = Array.from(list ?? [])
    if (files.length === 0) return
    const { accepted, rejected } = validateFiles(multiple ? files : files.slice(0, 1), {
      accept,
      maxFiles: multiple ? maxFiles : 1,
      maxSize,
    })
    onFiles(accepted, rejected)
  }

  const onDragEnter = (event: DragEvent<HTMLLabelElement>) => {
    if (disabled || !event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    depth.current += 1
    setDragging(true)
  }

  const onDragOver = (event: DragEvent<HTMLLabelElement>) => {
    if (disabled || !event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  const onDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1)
    if (depth.current === 0) setDragging(false)
  }

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    depth.current = 0
    setDragging(false)
    if (!disabled) receive(event.dataTransfer.files)
  }

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    receive(event.target.files)
    event.target.value = ''
  }

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- dropping is the mouse path; the input inside is the keyboard one
    <label
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        'border-input hover:bg-muted/50 has-focus-visible:border-ring has-focus-visible:ring-ring/50 data-dragging:border-primary data-dragging:bg-primary/5 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-8 text-center transition-colors has-focus-visible:ring-3 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:bg-transparent',
        className,
      )}
    >
      <input
        type='file'
        name={name}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={onChange}
        className='sr-only'
      />
      <span
        aria-hidden
        className='bg-muted text-muted-foreground in-data-dragging:bg-primary in-data-dragging:text-primary-foreground flex size-10 items-center justify-center rounded-full transition-colors [&_svg]:size-5'
      >
        {icon ?? (
          <CloudUploadIcon
          />
        )}
      </span>
      <span className='flex flex-col gap-1'>
        <span className='text-sm font-medium'>
          {title ?? (
            <>
              Drop files here or{' '}
              <span className='text-primary underline underline-offset-4'>browse</span>
            </>
          )}
        </span>
        {hint && <span className='text-muted-foreground text-xs'>{hint}</span>}
      </span>
    </label>
  )
}

type UploadStatus = 'canceled' | 'done' | 'error' | 'queued' | 'uploading'

interface FileUpload {
  error?: string
  file?: File
  id: string
  name: string
  /** From 0 to 1. */
  progress: number
  rejected?: boolean
  /** In bytes. */
  size: number
  status: UploadStatus
  type: string
  url?: string
}

interface UploadOptions {
  /** Report progress from 0 to 1. */
  onProgress: (progress: number) => void
  /** Aborts when the upload is canceled or removed. */
  signal: AbortSignal
}

type UploadFn = (file: File, options: UploadOptions) => Promise<void | { url?: string }>

interface UseFileUploadsOptions {
  concurrency?: number
  initialUploads?: FileUpload[]
  upload: UploadFn
}

function patchUpload(uploads: FileUpload[], id: string, changes: Partial<FileUpload>) {
  return uploads.map((item) => (item.id === id ? { ...item, ...changes } : item))
}

function useFileUploads({
  concurrency = 3,
  initialUploads = [],
  upload,
}: UseFileUploadsOptions) {
  const prefix = useId()
  const nextId = useRef(0)
  const [uploads, setUploads] = useState<FileUpload[]>(initialUploads)
  const controllers = useRef(new Map<string, AbortController>())
  const uploadRef = useRef(upload)

  useEffect(() => {
    uploadRef.current = upload
  }, [upload])

  useEffect(() => {
    const running = controllers.current
    return () => {
      if (running.size === 0) return
      const aborted = new Set(running.keys())
      for (const controller of running.values()) controller.abort()
      running.clear()
      setUploads((current) =>
        current.map((item) =>
          aborted.has(item.id) && item.status === 'uploading'
            ? { ...item, progress: 0, status: 'queued' }
            : item,
        ),
      )
    }
  }, [])

  useEffect(() => {
    const running = controllers.current
    const room = concurrency - running.size
    const next = uploads
      .filter((item) => item.status === 'queued' && item.file && !running.has(item.id))
      .slice(0, Math.max(0, room))
    for (const item of next) {
      const controller = new AbortController()
      const { signal } = controller
      running.set(item.id, controller)
      const update = (changes: Partial<FileUpload>) => {
        if (!signal.aborted)
          setUploads((current) => patchUpload(current, item.id, changes))
      }
      const finish = (changes: Partial<FileUpload>) => {
        if (running.get(item.id) === controller) running.delete(item.id)
        update(changes)
      }
      update({ error: undefined, progress: 0, status: 'uploading' })
      uploadRef
        .current(item.file as File, {
          onProgress: (progress) =>
            update({ progress: Math.min(1, Math.max(0, progress)) }),
          signal,
        })
        .then((result) => finish({ progress: 1, status: 'done', url: result?.url }))
        .catch((error: unknown) =>
          finish({
            error: error instanceof Error ? error.message : 'Upload failed',
            status: 'error',
          }),
        )
    }
  }, [concurrency, uploads])

  const stop = (id: string) => {
    controllers.current.get(id)?.abort()
    controllers.current.delete(id)
  }

  const add = (files: File[], rejected: FileRejection[] = []) => {
    const created = (file: File): Omit<FileUpload, 'progress' | 'status'> => ({
      file,
      id: `${prefix}${nextId.current++}`,
      name: file.name,
      size: file.size,
      type: file.type,
    })
    setUploads((current) => [
      ...current,
      ...files.map((file) => ({
        ...created(file),
        progress: 0,
        status: 'queued' as const,
      })),
      ...rejected.map(({ file, message }) => ({
        ...created(file),
        error: message,
        progress: 0,
        rejected: true,
        status: 'error' as const,
      })),
    ])
  }

  const cancel = (id: string) => {
    stop(id)
    setUploads((current) =>
      current.map((item) =>
        item.id === id && (item.status === 'queued' || item.status === 'uploading')
          ? { ...item, status: 'canceled' }
          : item,
      ),
    )
  }

  const retry = (id: string) => {
    setUploads((current) =>
      current.map((item) =>
        item.id === id && item.file && !item.rejected
          ? { ...item, error: undefined, progress: 0, status: 'queued' }
          : item,
      ),
    )
  }

  const remove = (id: string) => {
    stop(id)
    setUploads((current) => current.filter((item) => item.id !== id))
  }

  const clear = (statuses: UploadStatus[] = ['done']) => {
    setUploads((current) => current.filter((item) => !statuses.includes(item.status)))
  }

  return { add, cancel, clear, remove, retry, uploads }
}

function summarizeUploads(uploads: FileUpload[]) {
  let active = 0
  let done = 0
  let failed = 0
  let sent = 0
  let total = 0
  for (const item of uploads) {
    if (item.status === 'queued' || item.status === 'uploading') active += 1
    if (item.status === 'done') done += 1
    if (item.status === 'error') failed += 1
    if (item.status === 'error' || item.status === 'canceled') continue
    sent += item.size * item.progress
    total += item.size
  }
  return { active, done, failed, progress: total > 0 ? sent / total : 0 }
}

function FileUploadProgress({
  className,
  label,
  value,
}: {
  className?: string
  label: string
  /** From 0 to 1. */
  value: number
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div
      role='progressbar'
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn('bg-muted h-1.5 w-full overflow-hidden rounded-full', className)}
    >
      <div
        className='bg-primary h-full rounded-full transition-[width] duration-200 ease-out motion-reduce:transition-none'
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

function FileUploadList({
  children,
  className,
  label = 'Uploads',
}: {
  children: ReactNode
  className?: string
  /** @default 'Uploads' */
  label?: string
}) {
  return (
    <ul aria-label={label} className={cn('flex flex-col border-t', className)}>
      {children}
    </ul>
  )
}

interface FileUploadItemProps {
  className?: string
  onCancel?: (id: string) => void
  onRemove?: (id: string) => void
  onRetry?: (id: string) => void
  upload: FileUpload
}

function FileUploadItem({
  className,
  onCancel,
  onRemove,
  onRetry,
  upload,
}: FileUploadItemProps) {
  const { error, name, progress, size, status } = upload
  const running = status === 'queued' || status === 'uploading'
  const canRetry =
    (status === 'error' || status === 'canceled') && !!upload.file && !upload.rejected
  const actionsRef = useRef<HTMLDivElement>(null)
  const canceling = useRef(false)

  useEffect(() => {
    if (!canceling.current || running) return
    canceling.current = false
    actionsRef.current?.querySelector('button')?.focus()
  }, [running])

  return (
    <li
      data-status={status}
      className={cn(
        'flex items-center gap-3 border-b py-2.5 last:border-b-0 [&_svg]:shrink-0',
        className,
      )}
    >
      <FileKindIcon name={name} type={upload.type} />
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <div className='flex items-baseline justify-between gap-3'>
          <p className='truncate text-sm font-medium' title={name}>
            {name}
          </p>
          {status === 'uploading' && (
            <span className='text-muted-foreground text-sm tabular-nums'>
              {formatPercent(progress, { maximumFractionDigits: 0 })}
            </span>
          )}
        </div>
        {running && (
          <FileUploadProgress
            label={`Uploading ${name}`}
            value={status === 'queued' ? 0 : progress}
          />
        )}
        <p className='text-muted-foreground flex min-w-0 items-baseline gap-1 text-sm tabular-nums'>
          {status === 'queued' && (
            <Details>
              {formatFileSize(size)}
              Waiting…
            </Details>
          )}
          {status === 'uploading' && (
            <>
              {formatFileSize(size * progress)} of {formatFileSize(size)}
            </>
          )}
          {status === 'done' && (
            <Details>
              {formatFileSize(size)}
              <StatusLabel variant='text' tone='good'>
                Uploaded
              </StatusLabel>
            </Details>
          )}
          {status === 'error' && (
            <StatusLabel variant='text' tone='bad' className='min-w-0 whitespace-normal'>
              {error ?? 'Upload failed'}
            </StatusLabel>
          )}
          {status === 'canceled' && (
            <Details>
              {formatFileSize(size)}
              Canceled
            </Details>
          )}
        </p>
      </div>
      <div ref={actionsRef} className='flex shrink-0 items-center'>
        {running && onCancel && (
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label={`Cancel upload of ${name}`}
            onClick={() => {
              canceling.current = true
              onCancel(upload.id)
            }}
          >
            <XIcon
            />
          </Button>
        )}
        {canRetry && onRetry && (
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label={`Retry ${name}`}
            onClick={() => onRetry(upload.id)}
          >
            <RefreshCwIcon
            />
          </Button>
        )}
        {!running && onRemove && (
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label={`Remove ${name}`}
            onClick={() => onRemove(upload.id)}
          >
            <Trash2Icon
            />
          </Button>
        )}
      </div>
    </li>
  )
}

interface FileAction {
  icon?: ReactNode
  label: string
  onSelect: () => void
  variant?: 'default' | 'destructive'
}

function FileActionsMenu({
  actions,
  className,
  label,
}: {
  actions: FileAction[]
  className?: string
  label: string
}) {
  const firstDestructive = actions.findIndex((action) => action.variant === 'destructive')
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' size='icon-sm' aria-label={label} className={className}>
          <EllipsisIcon
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-auto min-w-40'>
        {actions.map((action, index) => (
          <Fragment key={action.label}>
            {index === firstDestructive && index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem variant={action.variant} onClick={action.onSelect}>
              {action.icon}
              {action.label}
            </DropdownMenuItem>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface FileBreadcrumb {
  id: string
  label: string
}

function FileBreadcrumbs({
  className,
  items,
  label = 'Folder path',
  onNavigate,
}: {
  className?: string
  items: FileBreadcrumb[]
  /** @default 'Folder path' */
  label?: string
  onNavigate: (id: string) => void
}) {
  return (
    <nav aria-label={label} className={cn('min-w-0', className)}>
      <ol className='text-muted-foreground flex flex-wrap items-center gap-1 text-sm'>
        {items.map((item, index) => {
          const current = index === items.length - 1
          return (
            <li key={item.id} className='flex min-w-0 items-center gap-1'>
              {current ? (
                <span
                  aria-current='page'
                  className='text-foreground truncate px-1 font-medium'
                >
                  {item.label}
                </span>
              ) : (
                <>
                  <button
                    type='button'
                    onClick={() => onNavigate(item.id)}
                    className='hover:text-foreground focus-visible:ring-ring/50 truncate rounded-sm px-1 transition-colors outline-none focus-visible:ring-3'
                  >
                    {item.label}
                  </button>
                  <ChevronRightIcon
                    aria-hidden
                    className='size-3.5 shrink-0'
                  />
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export { FileActionsMenu, FileBreadcrumbs, FileDropzone, FileKindIcon, FileUploadItem, FileUploadList, FileUploadProgress, fileKindConfig, formatFileSize, getFileKind, matchesAccept, summarizeUploads, useFileUploads, validateFiles };

export type { FileAction, FileBreadcrumb, FileDropzoneProps, FileKindIconProps, FileKind, FileKindConfig, FileRejection, FileRejectionReason, FileRules, FileUpload, FileUploadItemProps, UploadFn, UploadOptions, UploadStatus, UseFileUploadsOptions };

export default Details
