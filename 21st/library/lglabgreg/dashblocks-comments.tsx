"use client"

import { CheckCheckIcon, CheckIcon, CircleCheckIcon, EllipsisIcon, PencilIcon, ReplyIcon, SmilePlusIcon, Trash2Icon } from "lucide-react"
import * as React from "react"
import { Fragment, startTransition, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type FormEvent, type KeyboardEvent, type ReactNode } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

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

// ---- inlined from registry/components/dashboardblocks/activity-feed.tsx ----
type ActivityTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'accent'

const activityToneClasses: Record<ActivityTone, string> = {
  accent: 'bg-chart-2/15 text-foreground',
  danger: 'bg-red-500/10 text-red-700 dark:text-red-400',
  info: 'bg-sky-500/10 text-sky-700 dark:text-sky-400',
  neutral: 'bg-muted text-foreground',
  success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  warning: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
}

const activityToneColors: Record<ActivityTone, string> = {
  accent: 'var(--color-chart-2)',
  danger: 'var(--color-red-600)',
  info: 'var(--color-sky-600)',
  neutral: 'var(--color-muted-foreground)',
  success: 'var(--color-emerald-600)',
  warning: 'var(--color-orange-500)',
}

function ActivityFeed({ className, ...props }: ComponentProps<'ol'>) {
  return (
    <ol className={cn('flex flex-col [--activity-marker:2rem]', className)} {...props} />
  )
}

interface ActivityFeedItemProps extends ComponentProps<'li'> {
  /** Draws the line to the next item. `'done'` fills it in green, for a step that's finished. */
  connector?: boolean | 'done'
}

function ActivityFeedItem({
  children,
  className,
  connector = false,
  ...props
}: ActivityFeedItemProps) {
  return (
    <li
      className={cn(
        'relative flex gap-3 [&:last-child>[data-slot=activity-connector]]:hidden',
        className,
      )}
      {...props}
    >
      {connector && (
        <span
          aria-hidden
          data-slot='activity-connector'
          className='bg-border absolute top-[calc(var(--activity-marker)+0.25rem)] bottom-1 left-[calc(var(--activity-marker)/2)] w-px -translate-x-1/2 overflow-hidden'
        >
          <span
            className={cn(
              'absolute inset-x-0 top-0 bg-emerald-600 transition-[height] duration-700 ease-out motion-reduce:transition-none dark:bg-emerald-400',
              connector === 'done' ? 'h-full' : 'h-0',
            )}
          />
        </span>
      )}
      {children}
    </li>
  )
}

function ActivityIcon({
  className,
  icon,
  tone = 'neutral',
}: {
  className?: string
  icon: ReactNode
  /** @default 'neutral' */
  tone?: ActivityTone
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'ring-card relative flex size-(--activity-marker) shrink-0 items-center justify-center rounded-full ring-4 [&_svg]:size-4',
        activityToneClasses[tone],
        className,
      )}
    >
      {icon}
    </span>
  )
}

function UnreadDot({
  className,
  label = 'Unread',
}: {
  className?: string
  /** What the dot tells a screen reader, such as `Changed since you last looked`. */
  label?: string
}) {
  return (
    <span
      className={cn(
        'size-1.5 shrink-0 rounded-full bg-sky-600 dark:bg-sky-400',
        className,
      )}
    >
      <span className='sr-only'>{label}</span>
    </span>
  )
}

function MarkAllReadButton({
  className,
  disabled,
  onClick,
  variant = 'ghost',
}: {
  className?: string
  disabled?: boolean
  onClick: () => void
  /** @default 'ghost' */
  variant?: 'ghost' | 'outline'
}) {
  return (
    <Button
      className={className}
      disabled={disabled}
      onClick={onClick}
      size='sm'
      variant={variant}
    >
      <CheckCheckIcon
        data-icon='inline-start'
      />
      Mark all as read
    </Button>
  )
}

function groupActivityByDay<T extends { at: Date }>(
  items: T[],
  now: Date,
  timeZone = 'UTC',
) {
  const groups: { items: T[]; key: string; label: string }[] = []
  for (const item of items) {
    const key = dayIn(item.at, timeZone)
    const group = groups.find((existing) => existing.key === key)
    if (group) group.items.push(item)
    else
      groups.push({
        items: [item],
        key,
        label: formatDayHeading(item.at, now, timeZone),
      })
  }
  return groups
}

interface ActivityTimeProps {
  className?: string
  date: Date
  /** Pass a fixed date, so it renders the same on the server and in the browser. */
  now: Date
  /** @default 'UTC' */
  timeZone?: string
}

function ActivityTime({ className, date, now, timeZone = 'UTC' }: ActivityTimeProps) {
  return (
    <time
      dateTime={date.toISOString()}
      title={formatDate(date, 'date-time', timeZone)}
      className={cn('text-muted-foreground text-xs whitespace-nowrap', className)}
    >
      {formatRelativeTime(date, now, { timeZone })}
    </time>
  )
}

export { ActivityFeed, ActivityFeedItem, ActivityIcon, ActivityTime, MarkAllReadButton, UnreadDot, activityToneClasses, activityToneColors, groupActivityByDay };

export type { ActivityFeedItemProps, ActivityTimeProps, ActivityTone };

// ---- inlined from components/ui/input-group.tsx ----
function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "group/input-group relative flex w-full items-center rounded-md border border-input shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30",
        "h-9 min-w-0 has-[>textarea]:h-auto",

        // Variants based on alignment.
        "has-[>[data-align=inline-start]]:[&>input]:pl-2",
        "has-[>[data-align=inline-end]]:[&>input]:pr-2",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",

        // Focus state.
        "has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-[3px] has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50",

        // Error state.
        "has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40",

        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end":
          "order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",
        "block-start":
          "order-first w-full justify-start px-3 pt-3 group-has-[>input]/input-group:pt-2.5 [.border-b]:pb-3",
        "block-end":
          "order-last w-full justify-start px-3 pb-3 group-has-[>input]/input-group:pb-2.5 [.border-t]:pt-3",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-sm shadow-none",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 rounded-[calc(var(--radius)-5px)] px-2 has-[>svg]:px-2 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5",
        "icon-xs":
          "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none focus-visible:ring-0 dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea };

interface CommentAuthor {
  avatar?: string
  name: string
}

interface CommentReaction {
  count: number
  emoji: string
  reacted: boolean
}

interface ThreadComment {
  at: Date
  author: CommentAuthor
  body: string
  edited?: boolean
  id: string
  reactions?: CommentReaction[]
  replies?: ThreadComment[]
  resolved?: boolean
}

interface ReactionChoice {
  emoji: string
  label: string
}

const defaultReactions: ReactionChoice[] = [
  { emoji: '👍', label: 'Thumbs up' },
  { emoji: '❤️', label: 'Heart' },
  { emoji: '🎉', label: 'Hooray' },
  { emoji: '😄', label: 'Laugh' },
  { emoji: '👀', label: 'Eyes' },
  { emoji: '🚀', label: 'Rocket' },
]

function toggleReaction(reactions: CommentReaction[] = [], emoji: string) {
  if (!reactions.some((reaction) => reaction.emoji === emoji)) {
    return [...reactions, { count: 1, emoji, reacted: true }]
  }
  return reactions
    .map((reaction) =>
      reaction.emoji === emoji
        ? {
            ...reaction,
            count: reaction.count + (reaction.reacted ? -1 : 1),
            reacted: !reaction.reacted,
          }
        : reaction,
    )
    .filter((reaction) => reaction.count > 0)
}

function updateComment<T extends ThreadComment>(
  comments: T[],
  id: string,
  update: (comment: ThreadComment) => ThreadComment | null,
): T[] {
  return comments.flatMap((comment) => {
    if (comment.id === id) {
      const next = update(comment)
      return next ? [next as T] : []
    }
    if (!comment.replies) return [comment]
    return [{ ...comment, replies: updateComment(comment.replies, id, update) }]
  })
}

interface MentionSegment {
  mention?: string
  text: string
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function parseMentions(text: string, names?: string[]) {
  const name = names?.length
    ? [...names]
        .sort((a, b) => b.length - a.length)
        .map(escapeRegExp)
        .join('|')
    : '[\\p{L}\\p{N}_]+'
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}_@.])@(${name})(?![\\p{L}\\p{N}_])`, 'gu')
  const segments: MentionSegment[] = []
  let last = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) segments.push({ text: text.slice(last, match.index) })
    segments.push({ mention: match[1], text: match[0] })
    last = match.index + match[0].length
  }
  if (last < text.length) segments.push({ text: text.slice(last) })
  return segments
}

function getMentions(text: string, names?: string[]) {
  return [
    ...new Set(
      parseMentions(text, names).flatMap((segment) =>
        segment.mention ? [segment.mention] : [],
      ),
    ),
  ]
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

function CommentAvatar({
  author,
  className,
  size = 'default',
}: {
  author: CommentAuthor
  className?: string
  size?: 'default' | 'sm'
}) {
  return (
    <Avatar aria-hidden size={size} className={className}>
      {author.avatar && <AvatarImage src={author.avatar} alt='' />}
      <AvatarFallback>{initials(author.name)}</AvatarFallback>
    </Avatar>
  )
}

function CommentBody({
  body,
  className,
  people,
}: {
  body: string
  className?: string
  people?: CommentAuthor[]
}) {
  return (
    <p className={cn('text-sm break-words whitespace-pre-wrap', className)}>
      {parseMentions(
        body,
        people?.map((person) => person.name),
      ).map((segment, index) =>
        segment.mention ? (
          <span
            key={index}
            className={cn('rounded-sm px-0.5 font-medium', activityToneClasses.info)}
          >
            {segment.text}
          </span>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        ),
      )}
    </p>
  )
}

interface ReactionBarProps {
  choices?: ReactionChoice[]
  className?: string
  onToggle?: (emoji: string) => void
  reactions: CommentReaction[]
}

function ReactionBar({
  choices = defaultReactions,
  className,
  onToggle,
  reactions,
}: ReactionBarProps) {
  const id = useId()
  const [picking, setPicking] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
  const labelOf = (emoji: string) =>
    choices.find((choice) => choice.emoji === emoji)?.label ?? emoji

  useEffect(() => {
    if (picking) pickerRef.current?.querySelector('button')?.focus()
  }, [picking])

  function close() {
    setPicking(false)
    triggerRef.current?.focus()
  }

  function onPickerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = [...(pickerRef.current?.querySelectorAll('button') ?? [])]
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      const step = event.key === 'ArrowRight' ? 1 : -1
      buttons[(index + step + buttons.length) % buttons.length]?.focus()
    }
  }

  if (!onToggle && reactions.length === 0) return null

  return (
    <div className={cn('flex flex-wrap items-center gap-1', className)}>
      {reactions.map((reaction) =>
        onToggle ? (
          <Button
            key={reaction.emoji}
            type='button'
            variant='outline'
            size='xs'
            aria-pressed={reaction.reacted}
            aria-label={`${labelOf(reaction.emoji)}: ${reaction.count}`}
            className='tabular-nums aria-pressed:border-sky-500/40 aria-pressed:bg-sky-500/10'
            onClick={() => onToggle(reaction.emoji)}
          >
            <span aria-hidden>{reaction.emoji}</span>
            <span aria-hidden>{reaction.count}</span>
          </Button>
        ) : (
          <span
            key={reaction.emoji}
            role='img'
            aria-label={`${labelOf(reaction.emoji)}: ${reaction.count}`}
            className='bg-muted flex h-6 items-center gap-1 rounded-full px-2 text-xs tabular-nums'
          >
            <span aria-hidden>{reaction.emoji}</span>
            <span aria-hidden>{reaction.count}</span>
          </span>
        ),
      )}
      {onToggle && (
        <div
          className='flex items-center gap-1'
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null))
              setPicking(false)
          }}
        >
          <Button
            ref={triggerRef}
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label='Add reaction'
            aria-expanded={picking}
            aria-controls={picking ? `${id}-picker` : undefined}
            onClick={() => setPicking(!picking)}
          >
            <SmilePlusIcon
            />
          </Button>
          {picking && (
            <div
              ref={pickerRef}
              id={`${id}-picker`}
              role='toolbar'
              tabIndex={-1}
              aria-label='Reactions'
              className='bg-popover text-popover-foreground ring-foreground/10 flex items-center gap-0.5 rounded-md p-0.5 shadow-xs ring-1'
              onKeyDown={onPickerKeyDown}
              // Safari doesn't focus a button on click, so pressing one would blur the picker and close it before the click lands.
              onMouseDown={(event) => event.preventDefault()}
            >
              {choices.map((choice) => (
                <Button
                  key={choice.emoji}
                  type='button'
                  variant='ghost'
                  size='icon-xs'
                  aria-label={choice.label}
                  aria-pressed={
                    reactions.find((reaction) => reaction.emoji === choice.emoji)
                      ?.reacted ?? false
                  }
                  className='text-sm aria-pressed:bg-sky-500/10'
                  onClick={() => {
                    onToggle(choice.emoji)
                    close()
                  }}
                >
                  {choice.emoji}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

interface CommentMenuItem {
  icon?: ReactNode
  label: string
  onSelect: () => void
  variant?: 'default' | 'destructive'
}

function CommentMenu({
  items,
  label = 'More actions',
}: {
  items: CommentMenuItem[]
  label?: string
}) {
  const firstDestructive = items.findIndex((item) => item.variant === 'destructive')
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' size='icon-xs' aria-label={label}>
          <EllipsisIcon
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-auto min-w-36'>
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index === firstDestructive && index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem variant={item.variant} onClick={item.onSelect}>
              {item.icon}
              {item.label}
            </DropdownMenuItem>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface CommentItemProps {
  actions?: ReactNode
  badge?: ReactNode
  className?: string
  comment: ThreadComment
  editor?: ReactNode
  menu?: ReactNode
  /** Pass a fixed date, so times render the same on the server and in the browser. */
  now: Date
  onReact?: (emoji: string) => void
  people?: CommentAuthor[]
  size?: 'default' | 'sm'
  /** @default 'UTC' */
  timeZone?: string
}

function CommentItem({
  actions,
  badge,
  className,
  comment,
  editor,
  menu,
  now,
  onReact,
  people,
  size = 'default',
  timeZone = 'UTC',
}: CommentItemProps) {
  const id = useId()
  const reactions = comment.reactions ?? []
  return (
    <article
      aria-labelledby={`${id}-author ${id}-time`}
      data-comment-id={comment.id}
      className={cn('flex gap-3', className)}
    >
      <CommentAvatar author={comment.author} size={size} />
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <div
          className={cn('flex items-center gap-2', size === 'sm' ? 'min-h-6' : 'min-h-8')}
        >
          <div className='flex min-w-0 flex-1 flex-wrap items-center gap-x-2'>
            <span
              id={`${id}-author`}
              title={comment.author.name}
              className='truncate text-sm font-medium'
            >
              {comment.author.name}
            </span>
            {badge}
            <span id={`${id}-time`} className='flex items-center gap-1'>
              <ActivityTime date={comment.at} now={now} timeZone={timeZone} />
              {comment.edited && (
                <span className='text-muted-foreground text-xs'>(edited)</span>
              )}
            </span>
          </div>
          {menu}
        </div>
        {editor || (
          <>
            <CommentBody body={comment.body} people={people} />
            {(reactions.length > 0 || onReact || actions) && (
              <div className='mt-1 flex flex-wrap items-center gap-1'>
                <ReactionBar reactions={reactions} onToggle={onReact} />
                {actions}
              </div>
            )}
          </>
        )}
      </div>
    </article>
  )
}

function findMentionQuery(text: string, caret: number) {
  const match = /(?:^|[\s(])@([\p{L}\p{M}'’.-]*(?: [\p{L}\p{M}'’.-]*)?)$/u.exec(
    text.slice(0, caret),
  )
  if (!match) return null
  return { query: match[1], start: caret - match[1].length - 1 }
}

interface CommentComposerProps {
  focusOnMount?: boolean
  className?: string
  defaultValue?: string
  disabled?: boolean
  /** Shown when someone submits nothing. @default 'Write something first.' */
  emptyMessage?: string
  footer?: ReactNode
  label?: string
  /** Shows a Cancel button, and Escape cancels too. */
  onCancel?: () => void
  /** Resolve to a message to show it as an error and keep what was typed. */
  onSubmit: (body: string) => void | string | Promise<void | string>
  onValueChange?: (value: string) => void
  pendingLabel?: string
  people?: CommentAuthor[]
  /** @default 'Leave a comment' */
  placeholder?: string
  /** @default 'Comment' */
  submitLabel?: string
  value?: string
}

function CommentComposer({
  className,
  defaultValue = '',
  disabled = false,
  emptyMessage = 'Write something first.',
  focusOnMount = false,
  footer,
  label = 'Comment',
  onCancel,
  onSubmit,
  onValueChange,
  pendingLabel = 'Posting',
  people = [],
  placeholder = 'Leave a comment',
  submitLabel = 'Comment',
  value,
}: CommentComposerProps) {
  const id = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const pendingCaret = useRef<number | null>(null)
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const [caret, setCaret] = useState(0)
  const [active, setActive] = useState(0)
  const [dismissed, setDismissed] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string>()
  const text = value ?? uncontrolled

  const match = findMentionQuery(text, caret)
  const query = match?.query.toLowerCase() ?? ''
  const suggestions =
    match && match.start !== dismissed
      ? people
          .filter((person) => {
            const name = person.name.toLowerCase()
            return (
              name.startsWith(query) ||
              name.split(/\s+/).some((part) => part.startsWith(query))
            )
          })
          .slice(0, 6)
      : []
  const open = suggestions.length > 0
  const activeIndex = Math.min(active, suggestions.length - 1)

  useEffect(() => {
    const textarea = textareaRef.current
    if (!focusOnMount || !textarea) return
    textarea.focus()
    textarea.setSelectionRange(textarea.value.length, textarea.value.length)
    setCaret(textarea.value.length)
  }, [focusOnMount])

  useLayoutEffect(() => {
    if (pendingCaret.current === null) return
    textareaRef.current?.setSelectionRange(pendingCaret.current, pendingCaret.current)
    pendingCaret.current = null
  }, [text])

  function change(next: string) {
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
    setError(undefined)
  }

  function insert(person: CommentAuthor) {
    if (!match) return
    const mention = `@${person.name} `
    const end = match.start + mention.length
    change(text.slice(0, match.start) + mention + text.slice(caret).replace(/^ /, ''))
    pendingCaret.current = end
    setCaret(end)
  }

  async function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    const body = text.trim()
    if (isSubmitting || disabled) return
    if (!body) {
      setError(emptyMessage)
      return textareaRef.current?.focus()
    }
    setIsSubmitting(true)
    try {
      const refused = await onSubmit(body)
      startTransition(() => {
        if (typeof refused === 'string') return setError(refused)
        change('')
        setCaret(0)
      })
    } catch {
      startTransition(() => setError('Something went wrong. Try again.'))
    } finally {
      startTransition(() => setIsSubmitting(false))
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      void submit()
    } else if (open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((activeIndex + step + suggestions.length) % suggestions.length)
    } else if (open && (event.key === 'Enter' || event.key === 'Tab')) {
      event.preventDefault()
      insert(suggestions[activeIndex])
    } else if (open && event.key === 'Escape') {
      event.preventDefault()
      setDismissed(match?.start ?? null)
    } else if (event.key === 'Escape' && onCancel) {
      event.preventDefault()
      onCancel()
    }
  }

  return (
    <form
      method='post'
      onSubmit={(event) => void submit(event)}
      className={cn('flex flex-col gap-1.5', className)}
    >
      <InputGroup>
        <InputGroupTextarea
          ref={textareaRef}
          aria-label={label}
          aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
          aria-autocomplete={people.length > 0 ? 'list' : undefined}
          aria-controls={open ? `${id}-people` : undefined}
          aria-activedescendant={open ? `${id}-person-${activeIndex}` : undefined}
          aria-invalid={error ? true : undefined}
          placeholder={placeholder}
          value={text}
          disabled={disabled}
          readOnly={isSubmitting}
          onChange={(event) => {
            change(event.target.value)
            setCaret(event.target.selectionStart)
            setActive(0)
          }}
          onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
          onKeyDown={onKeyDown}
        />
        {open && (
          <div
            id={`${id}-people`}
            role='listbox'
            aria-label='People'
            className='w-full border-t p-1'
          >
            {suggestions.map((person, index) => (
              // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- the textarea's keydown handler picks options, as the APG combobox pattern does
              <div
                key={person.name}
                id={`${id}-person-${index}`}
                role='option'
                tabIndex={-1}
                aria-selected={index === activeIndex}
                className='aria-selected:bg-accent aria-selected:text-accent-foreground flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm'
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => setActive(index)}
                onClick={() => insert(person)}
              >
                <CommentAvatar author={person} size='sm' />
                <span className='truncate'>{person.name}</span>
              </div>
            ))}
          </div>
        )}
        <InputGroupAddon align='block-end'>
          <div className='min-w-0 flex-1 text-xs font-normal'>{footer}</div>
          {onCancel && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              disabled={isSubmitting}
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
          <Button type='submit' size='sm' disabled={disabled || isSubmitting}>
            {isSubmitting ? pendingLabel : submitLabel}
          </Button>
        </InputGroupAddon>
      </InputGroup>
      <p id={`${id}-hint`} className='sr-only'>
        {people.length > 0 && 'Type @ to mention someone. '}
        Press Command or Control and Enter to submit.
      </p>
      <p aria-live='polite' className='sr-only'>
        {open &&
          `${suggestions.length} ${suggestions.length === 1 ? 'person' : 'people'} found`}
      </p>
      {error && (
        <p id={`${id}-error`} role='alert' className='text-destructive text-sm'>
          {error}
        </p>
      )}
    </form>
  )
}

interface CommentThreadProps {
  className?: string
  comment: ThreadComment
  currentUser: CommentAuthor
  header?: ReactNode
  /** Pass a fixed date, so times render the same on the server and in the browser. */
  now: Date
  onDelete?: (commentId: string) => void
  onEdit?: (commentId: string, body: string) => Promise<void> | void
  onReact?: (commentId: string, emoji: string) => void
  onReply?: (body: string) => Promise<void> | void
  onResolve?: (resolved: boolean) => void
  people?: CommentAuthor[]
  renderBadge?: (comment: ThreadComment) => ReactNode
  /** @default 'UTC' */
  timeZone?: string
}

function CommentThread({
  className,
  comment,
  currentUser,
  header,
  now,
  onDelete,
  onEdit,
  onReact,
  onReply,
  onResolve,
  people,
  renderBadge,
  timeZone = 'UTC',
}: CommentThreadProps) {
  const id = useId()
  const [replying, setReplying] = useState(false)
  const [draft, setDraft] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [status, setStatus] = useState('')
  const pendingFocus = useRef<'reopen' | 'resolve' | null>(null)
  const [focusTarget, setFocusTarget] = useState<{ selector: string } | null>(null)
  const focusedTarget = useRef<typeof focusTarget>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const replies = comment.replies ?? []
  const resolved = Boolean(comment.resolved)
  const canReply = Boolean(onReply) && !resolved

  useEffect(() => {
    const target = pendingFocus.current
    if (target && resolved === (target === 'reopen')) {
      document.getElementById(`${id}-${target}`)?.focus()
      pendingFocus.current = null
    }
  }, [id, resolved])

  useEffect(() => {
    if (!focusTarget || focusTarget === focusedTarget.current) return
    focusedTarget.current = focusTarget
    rootRef.current?.querySelector<HTMLElement>(focusTarget.selector)?.focus()
  }, [focusTarget])

  function focusReply() {
    requestAnimationFrame(() => document.getElementById(`${id}-reply`)?.focus())
  }

  function startReply(to?: CommentAuthor) {
    const mention = to && to.name !== currentUser.name ? `@${to.name} ` : ''
    setDraft((current) =>
      mention && !current.includes(mention.trim())
        ? `${current}${current && !/\s$/.test(current) ? ' ' : ''}${mention}`
        : current,
    )
    if (!replying) return setReplying(true)
    requestAnimationFrame(() => {
      const textarea = document
        .getElementById(`${id}-composer`)
        ?.querySelector('textarea')
      textarea?.focus()
      textarea?.setSelectionRange(textarea.value.length, textarea.value.length)
    })
  }

  function stopReply() {
    setReplying(false)
    setDraft('')
    setFocusTarget({ selector: `#${CSS.escape(`${id}-reply`)}` })
  }

  function stopEditing(commentId: string) {
    setEditingId(null)
    setFocusTarget({
      selector: `[data-comment-id="${CSS.escape(commentId)}"] [aria-label^="More actions"]`,
    })
  }

  function resolve(next: boolean) {
    pendingFocus.current = next ? 'reopen' : 'resolve'
    setStatus(next ? 'Thread resolved' : 'Thread reopened')
    setExpanded(false)
    onResolve?.(next)
  }

  function renderComment(item: ThreadComment, isReply: boolean) {
    const own = item.author.name === currentUser.name
    const editing = editingId === item.id
    const menuItems: CommentMenuItem[] = []
    if (own && onEdit) {
      menuItems.push({
        icon: (
          <PencilIcon
          />
        ),
        label: 'Edit',
        onSelect: () => setEditingId(item.id),
      })
    }
    if (own && onDelete) {
      menuItems.push({
        icon: (
          <Trash2Icon
          />
        ),
        label: 'Delete',
        onSelect: () => {
          onDelete(item.id)
          setStatus('Comment deleted')
          if (isReply) focusReply()
        },
        variant: 'destructive',
      })
    }
    return (
      <CommentItem
        comment={item}
        now={now}
        timeZone={timeZone}
        people={people}
        size={isReply ? 'sm' : 'default'}
        badge={renderBadge?.(item)}
        menu={
          menuItems.length > 0 &&
          !editing && (
            <CommentMenu
              items={menuItems}
              label={`More actions for comment by ${item.author.name}`}
            />
          )
        }
        onReact={onReact && ((emoji) => onReact(item.id, emoji))}
        editor={
          editing &&
          onEdit && (
            <CommentComposer
              focusOnMount
              className='mt-1'
              defaultValue={item.body}
              label='Edit comment'
              people={people}
              submitLabel='Save'
              pendingLabel='Saving'
              onCancel={() => stopEditing(item.id)}
              onSubmit={async (body) => {
                await onEdit(item.id, body)
                startTransition(() => {
                  stopEditing(item.id)
                  setStatus('Comment saved')
                })
              }}
            />
          )
        }
        actions={
          <>
            {canReply && (
              <Button
                id={isReply ? undefined : `${id}-reply`}
                type='button'
                variant='ghost'
                size='xs'
                aria-label={isReply ? `Reply to ${item.author.name}` : undefined}
                onClick={() => startReply(isReply ? item.author : undefined)}
              >
                <ReplyIcon
                />
                Reply
              </Button>
            )}
            {!isReply && !resolved && onResolve && (
              <Button
                id={`${id}-resolve`}
                type='button'
                variant='ghost'
                size='xs'
                onClick={() => resolve(true)}
              >
                <CircleCheckIcon
                />
                Resolve
              </Button>
            )}
          </>
        }
      />
    )
  }

  const showComposer = replying && canReply
  const connected = replies.length > 0 || showComposer

  function connector(isLast: boolean) {
    return (
      <>
        <span
          aria-hidden
          className='border-border absolute top-0 left-[calc(1rem-0.5px)] h-7 w-6 rounded-bl-[0.625rem] border-b border-l'
        />
        {!isLast && (
          <span
            aria-hidden
            className='bg-border absolute top-[1.125rem] bottom-0 left-[calc(1rem-0.5px)] w-px'
          />
        )}
      </>
    )
  }

  return (
    <div ref={rootRef} className={cn('flex flex-col gap-3', className)}>
      {resolved && (
        <div className='bg-muted/50 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg px-3 py-2'>
          <p className='flex min-w-0 flex-1 basis-48 items-center gap-2 text-sm'>
            <ActivityIcon
              tone='success'
              className='ring-0 [--activity-marker:1.25rem] [&_svg]:size-3'
              icon={
                <CheckIcon
                />
              }
            />
            <span className='font-medium'>Resolved</span>
            <span className='text-muted-foreground min-w-0 truncate'>
              {comment.author.name}: {comment.body}
            </span>
          </p>
          <div className='ml-auto flex items-center gap-1'>
            <Button
              type='button'
              variant='ghost'
              size='xs'
              aria-expanded={expanded}
              aria-controls={expanded ? `${id}-thread` : undefined}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded
                ? 'Hide'
                : replies.length > 0
                  ? `Show ${replies.length + 1} comments`
                  : 'Show'}
            </Button>
            {onResolve && (
              <Button
                id={`${id}-reopen`}
                type='button'
                variant='outline'
                size='xs'
                onClick={() => resolve(false)}
              >
                Reopen
              </Button>
            )}
          </div>
        </div>
      )}
      {(!resolved || expanded) && (
        <div id={`${id}-thread`} className='flex flex-col gap-3'>
          {header}
          <div>
            <div className='relative'>
              {connected && (
                <span
                  aria-hidden
                  className='bg-border absolute top-10 bottom-0 left-[calc(1rem-0.5px)] w-px'
                />
              )}
              {renderComment(comment, false)}
            </div>
            {replies.length > 0 && (
              <ul aria-label={`Replies to ${comment.author.name}`}>
                {replies.map((reply, index) => (
                  <li key={reply.id} className='relative pt-4 pl-11'>
                    {connector(index === replies.length - 1 && !showComposer)}
                    {renderComment(reply, true)}
                  </li>
                ))}
              </ul>
            )}
            {showComposer && (
              <div id={`${id}-composer`} className='relative flex gap-3 pt-4 pl-11'>
                {connector(true)}
                <CommentAvatar author={currentUser} size='sm' />
                <CommentComposer
                  focusOnMount
                  className='min-w-0 flex-1'
                  label={`Reply to ${comment.author.name}`}
                  placeholder='Reply'
                  submitLabel='Reply'
                  people={people}
                  value={draft}
                  onValueChange={setDraft}
                  onCancel={stopReply}
                  onSubmit={async (body) => {
                    await onReply?.(body)
                    startTransition(() => {
                      setStatus('Reply posted')
                      stopReply()
                    })
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}
      <p aria-live='polite' className='sr-only'>
        {status}
      </p>
    </div>
  )
}

export { CommentAvatar, CommentBody, CommentComposer, CommentItem, CommentMenu, CommentThread, ReactionBar, defaultReactions, getMentions, parseMentions, toggleReaction, updateComment };

export type { CommentAuthor, CommentComposerProps, CommentItemProps, CommentMenuItem, CommentReaction, CommentThreadProps, MentionSegment, ReactionBarProps, ReactionChoice, ThreadComment };

export default formatCount
