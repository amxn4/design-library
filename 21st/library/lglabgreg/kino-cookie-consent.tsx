"use client"

import { type ComponentProps, useId, useRef, useSyncExternalStore, type ReactNode, useDeferredValue, type Ref, type RefCallback, Children, cloneElement, createContext, Fragment, isValidElement, type RefObject, use, useCallback, useEffect, useLayoutEffect, useMemo, useState, type SubmitEvent, useContext, type FocusEvent, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import { numberFormatter as madeOnce } from "@ui-sdk/core/number"
import * as plain from "@ui-sdk/core/date"
import { mergeProps, type PartProps, renderElement } from "@ui-sdk/react/primitive"
import { cva, type VariantProps } from "class-variance-authority"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { ChevronRightIcon, XIcon } from "lucide-react"
import { CollapsiblePanel as CollapsiblePanelPrimitive, Collapsible as CollapsiblePrimitive, CollapsibleTrigger as CollapsibleTriggerPrimitive } from "@ui-sdk/react/collapsible"
import { Label as LabelPrimitive } from "@ui-sdk/react/label"
import { Field as FieldPrimitive, FieldDescription as FieldDescriptionPrimitive, FieldError as FieldErrorPrimitive, FieldGroup as FieldGroupPrimitive, FieldLabel as FieldLabelPrimitive, FieldLegend as FieldLegendPrimitive, FieldSet as FieldSetPrimitive } from "@ui-sdk/react/field"
import { Switch as SwitchPrimitive, SwitchThumb as SwitchThumbPrimitive } from "@ui-sdk/react/switch"
import { prepareAnnouncements, announce as say } from "@ui-sdk/core"

const noChange = () => () => {}

export function useClientValue<T>(read: () => T, onServer: T): T {
  return useSyncExternalStore(noChange, read, () => onServer)
}

const optionsOf = new WeakMap<Intl.NumberFormat, Intl.NumberFormatOptions | undefined>()

export function numberFormatter(
  locale: Intl.LocalesArgument,
  format?: Intl.NumberFormatOptions,
): Intl.NumberFormat {

  const tag =
    typeof locale === 'string' || locale === undefined
      ? locale
      : Intl.NumberFormat.supportedLocalesOf(locale)[0]
  if (format && DURATION in format) return durationFormatter(tag, format)
  const formatter = madeOnce(tag, format)
  if (!optionsOf.has(formatter)) optionsOf.set(formatter, format)
  return formatter
}

export function formatOptionsOf(
  formatter: Intl.NumberFormat,
): Intl.NumberFormatOptions | undefined {
  return optionsOf.get(formatter)
}

const DURATION = Symbol.for('kino.duration')

export function durationFormat(): Intl.NumberFormatOptions {
  return {
    style: 'unit',
    unit: 'second',
    unitDisplay: 'narrow',
    maximumFractionDigits: 0,
    [DURATION]: true,
  } as Intl.NumberFormatOptions
}

const SPANS = [
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
] as const

export function durationSpans(seconds: number): [unit: string, size: number][] {
  let left = Math.round(Math.abs(seconds))
  const spans: [string, number][] = []
  for (const [unit, size] of SPANS) {
    const count = Math.floor(left / size)
    left -= count * size
    if (count > 0) spans.push([unit, count])
  }
  return spans.length > 0 ? spans : [['second', 0]]
}

const durations = new Map<string, Intl.NumberFormat>()

function durationFormatter(
  tag: string | undefined,
  format: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${tag}|${format.signDisplay ?? 'auto'}`
  const made = durations.get(key)
  if (made) return made
  const sign = madeOnce(tag, { signDisplay: format.signDisplay })
  const unit = (name: string) =>
    madeOnce(tag, { style: 'unit', unit: name, unitDisplay: 'narrow' })
  const formatToParts = (value: number | bigint): Intl.NumberFormatPart[] => {
    const seconds = Math.round(Number(value))
    const signs = sign
      .formatToParts(Math.sign(seconds))
      .filter((part) => part.type === 'minusSign' || part.type === 'plusSign')
    const spans = durationSpans(seconds).flatMap(([name, count], at) => [
      ...(at > 0 ? [{ type: 'literal' as const, value: ' ' }] : []),
      ...unit(name).formatToParts(count),
    ])
    return [...signs, ...spans]
  }
  const formatter = {
    format: (value: number | bigint) =>
      formatToParts(value)
        .map((part) => part.value)
        .join(''),
    formatToParts,
    resolvedOptions: () => ({
      ...unit('second').resolvedOptions(),
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      signDisplay: format.signDisplay ?? 'auto',
    }),
  } as unknown as Intl.NumberFormat
  optionsOf.set(formatter, format)
  durations.set(key, formatter)
  return formatter
}

export function formatCharacterCount(length: number, limit?: number, locale?: string) {
  const numbers = numberFormatter(locale)
  if (limit !== undefined)
    return `${numbers.format(length)} of ${numbers.format(limit)} characters`
  return `${numbers.format(length)} ${length === 1 ? 'character' : 'characters'}`
}

const UNITS = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

export function formatFileSize(bytes: number, locale?: string) {
  if (bytes < 1000) {
    return numberFormatter(locale, {
      style: 'unit',
      unit: 'byte',
      unitDisplay: 'narrow',
    })
      .format(bytes)
      .replace(/(\d)B$/, '$1 B')
  }
  let size = bytes / 1000
  let unit = 0

  const digits = (value: number) => (value < 9.95 ? 1 : 0)
  const rounded = (value: number) => Number(value.toFixed(digits(value)))
  while (rounded(size) >= 1000 && unit < UNITS.length - 1) {
    size /= 1000
    unit += 1
  }
  return numberFormatter(locale, {
    style: 'unit',
    unit: UNITS[unit],
    unitDisplay: 'short',
    maximumFractionDigits: digits(size),
  }).format(size)
}

export function formatClock(seconds: number, locale?: string) {
  const whole = Math.floor(Math.abs(seconds))
  const two = numberFormatter(locale, {
    minimumIntegerDigits: 2,
    useGrouping: false,
  })
  const one = numberFormatter(locale, { useGrouping: false })
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const clock = [
    ...(hours > 0 ? [one.format(hours), two.format(minutes)] : [one.format(minutes)]),
    two.format(whole % 60),
  ].join(':')
  return seconds <= -1 ? `-${clock}` : clock
}

export function spokenTime(seconds: number, locale?: string) {
  const spans = durationSpans(Math.floor(Math.abs(seconds))).map(([unit, count]) =>
    numberFormatter(locale, {
      style: 'unit',
      unit,
      unitDisplay: 'long',
    }).format(count),
  )
  return new Intl.ListFormat(locale, { type: 'unit', style: 'long' }).format(spans)
}

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface DateFields {
  year: number | null
  month: number | null
  day: number | null
}

export const EMPTY_DATE: DateFields = { year: null, month: null, day: null }

const ISO_MONTH = /^(\d{4})-(\d{2})$/

const pad = (value: number, length: number) => String(value).padStart(length, '0')

export function daysInMonth(month: number, year: number | null): number {

  return plain.daysInMonth(year ?? 2000, month)
}

export function toISODate(fields: DateFields): string | null {
  const { year, month, day } = fields
  if (year === null || month === null || day === null) return null
  return plain.isoDate(year, month, day) ?? null
}

export function fromISODate(value: string | null | undefined): DateFields {
  return plain.dateParts(value) ?? EMPTY_DATE
}

export function isISODate(value: unknown): value is string {
  return plain.isISODate(value)
}

export function isISOMonth(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = ISO_MONTH.exec(value)
  return (
    match !== null &&
    Number(match[1]) >= 1 &&
    Number(match[2]) >= 1 &&
    Number(match[2]) <= 12
  )
}

export function addDays(value: string, count: number): string {
  return plain.addDays(value, count)
}

export function daysBetween(from: string, to: string): number {
  return plain.daysBetween(from, to)
}

export function weekday(value: string): Weekday {
  return plain.weekday(value) as Weekday
}

export function monthOf(value: string): string {
  return value.slice(0, 7)
}

export function monthParts(month: string): { year: number; month: number } {
  if (!isISOMonth(month)) throw new RangeError(`Not a yyyy-mm month: ${String(month)}`)
  return { year: Number(month.slice(0, 4)), month: Number(month.slice(5, 7)) }
}

export function shiftMonth(month: string, count: number): string {
  return monthOf(plain.addMonths(firstOfMonth(month), count))
}

export function monthsBetween(from: string, to: string): number {
  const a = monthParts(from)
  const b = monthParts(to)
  return (b.year - a.year) * 12 + (b.month - a.month)
}

export function addMonths(value: string, count: number): string {
  return plain.addMonths(value, count)
}

export function addYears(value: string, count: number): string {
  return plain.addYears(value, count)
}

export function firstOfMonth(month: string): string {
  monthParts(month)
  return `${month}-01`
}

export function lastOfMonth(month: string): string {
  return plain.endOfMonth(firstOfMonth(month))
}

export function startOfWeek(value: string, first: Weekday): string {
  return plain.startOfWeek(value, first)
}

export function endOfWeek(value: string, first: Weekday): string {
  return plain.endOfWeek(value, first)
}

export function weekOfYear(value: string, first: Weekday): number {

  const fewest = first === 1 ? 4 : 1
  const start = startOfWeek(value, first)
  const year = fromISODate(addDays(start, 7 - fewest)).year ?? 1
  const opening = startOfWeek(`${pad(year, 4)}-01-01`, first)
  const firstWeek =
    fromISODate(addDays(opening, 7 - fewest)).year === year
      ? opening
      : addDays(opening, 7)
  return daysBetween(firstWeek, start) / 7 + 1
}

export function monthGrid(
  month: string,
  first: Weekday,
  { fixedWeeks = false }: { fixedWeeks?: boolean } = {},
): string[][] {
  return plain.monthGrid(firstOfMonth(month), {
    weekStartsOn: first,
    fixedWeeks,
  })
}

export function clampDate(
  value: string,
  min?: string | null,
  max?: string | null,
): string {
  return plain.clampDate(value, min, max)
}

const zoneFormats = new Map<string, Intl.DateTimeFormat>()

function zoneFormatter(part: 'date' | 'time', timeZone: string | undefined) {
  const key = `${part}|${timeZone ?? ''}`
  let format = zoneFormats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(
      'en-US',
      part === 'date'
        ? {
            timeZone,
            calendar: 'gregory',
            numberingSystem: 'latn',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          }
        : {
            timeZone,
            numberingSystem: 'latn',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23',
          },
    )
    zoneFormats.set(key, format)
  }
  return format
}

export function today(timeZone?: string, now: number = Date.now()): string {
  const parts = zoneFormatter('date', timeZone).formatToParts(now)
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return `${pad(value('year'), 4)}-${pad(value('month'), 2)}-${pad(value('day'), 2)}`
}

export function daysAgoInline(days: number): string {
  const day = new Date()
  day.setDate(day.getDate() - days)
  return [
    String(day.getFullYear()).padStart(4, '0'),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0'),
  ].join('-')
}

export function browserLocale(): string {
  return new Intl.DateTimeFormat().resolvedOptions().locale
}

export function useToday(timeZone?: string): string | null {
  return useClientValue<string | null>(() => today(timeZone), null)
}

let minute = 0

function watchMinutes(change: () => void) {
  const tick = () => {
    minute = Date.now()
    change()
  }
  tick()
  const timer = setInterval(tick, 60_000)
  return () => clearInterval(timer)
}

export function useNow(): number | null {
  return useSyncExternalStore(
    watchMinutes,
    () => minute || null,
    () => null,
  )
}

export function parseDate(
  text: string,
  locale?: string,
  today?: string,
): string | undefined {
  return plain.parseDate(text, locale, today ? { referenceDate: today } : undefined)
}

export function datePlaceholder(locale?: string): string {
  return plain.datePattern(locale).placeholder
}

export function useLocale(locale: string | undefined): string {
  const browser = useClientValue(browserLocale, 'en-US')
  return locale ?? browser
}

const SUNDAY_REGIONS = new Set(
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'.split(
    ' ',
  ),
)
const SATURDAY_REGIONS = new Set('AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'.split(' '))
const FRIDAY_REGIONS = new Set(['MV'])

const FW_DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

type WeekInfoLocale = Intl.Locale & {
  getWeekInfo?: () => { firstDay?: number }
  weekInfo?: { firstDay?: number }
}

export function tableWeekStart(locale: string): Weekday {
  const tag = new Intl.Locale(locale)
  const named = /-u(?:-[a-z0-9]{2,8})*?-fw-([a-z]{3})(?:-|$)/i.exec(tag.toString())?.[1]
  const day = FW_DAYS.indexOf(named?.toLowerCase() ?? '')
  if (day >= 0) return day as Weekday
  const region = tag.maximize().region ?? ''
  if (SUNDAY_REGIONS.has(region)) return 0
  if (SATURDAY_REGIONS.has(region)) return 6
  if (FRIDAY_REGIONS.has(region)) return 5
  return 1
}

export function weekStart(locale?: string): Weekday {
  let tag: WeekInfoLocale
  try {
    tag = new Intl.Locale(locale ?? browserLocale())
  } catch {
    return 1
  }

  const first = (tag.getWeekInfo?.() ?? tag.weekInfo)?.firstDay
  if (first !== undefined && first >= 1 && first <= 7) return (first % 7) as Weekday
  return tableWeekStart(tag.toString())
}

const formats = new Map<string, Intl.DateTimeFormat>()

function formatter(locale: string | undefined, options: Intl.DateTimeFormatOptions) {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`
  let format = formats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      ...options,
      calendar: 'gregory',
      timeZone: 'UTC',
    })
    formats.set(key, format)
  }
  return format
}

function instant(value: string): number {
  const { date, time } = splitDateTime(value)
  if (date === null) throw new RangeError(`Not a date: ${value}`)
  const parts = time === null ? null : timeParts(time)
  const seconds = parts ? parts.hours * 3600 + parts.minutes * 60 + parts.seconds : 0
  const { year, month, day } = fromISODate(date)

  const at = new Date(0)
  at.setUTCFullYear(year ?? 1, (month ?? 1) - 1, day ?? 1)
  return at.getTime() + seconds * 1000
}

export function formatDate(
  date: string,
  locale: string | undefined,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>,
): string {
  return formatter(locale, options).format(instant(date))
}

export function formatDateRange(
  start: string,
  end: string,
  locale: string | undefined,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>,
): string {

  return formatter(locale, options)
    .formatRange(instant(start), instant(end))
    .replace(/[\u2009\u202f]/g, ' ')
}

export function formatDateToParts(
  date: string,
  locale: string | undefined,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>,
): Intl.DateTimeFormatPart[] {
  return formatter(locale, options).formatToParts(instant(date))
}

export function monthNames(locale?: string, width: 'short' | 'long' = 'short'): string[] {
  return Array.from(
    { length: 12 },
    (_, index) =>
      formatDateToParts(`2000-${pad(index + 1, 2)}-01`, locale, {
        year: 'numeric',
        month: width,
        day: '2-digit',
        numberingSystem: 'latn',
      }).find((part) => part.type === 'month')?.value ?? String(index + 1),
  )
}

export function weekdayNames(
  locale: string | undefined,
  first: Weekday,
  width: 'narrow' | 'short' | 'long' = 'short',
): string[] {

  return Array.from({ length: 7 }, (_, index) =>
    formatDate(`2023-01-0${((first + index) % 7) + 1}`, locale, {
      weekday: width,
    }),
  )
}

export function monthLabel(
  month: string,
  locale?: string,
  width: 'long' | 'short' | 'narrow' = 'long',
): string {
  return formatDate(`${month}-01`, locale, {
    month: width,
    year: 'numeric',
    numberingSystem: 'latn',
  })
}

export function dayLabel(date: string, locale?: string): string {
  return formatDate(date, locale, { day: 'numeric', numberingSystem: 'latn' })
}

export function yearLabel(year: number, locale?: string): string {
  return formatDate(`${yearMonth(year, 1)}-01`, locale, {
    year: 'numeric',
    numberingSystem: 'latn',
  })
}

export function monthName(
  month: string,
  locale?: string,
  width: 'short' | 'long' = 'short',
): string {
  return formatDate(`${month}-01`, locale, { month: width })
}

export function yearMonth(year: number, month: number): string {
  const value = `${pad(year, 4)}-${pad(month, 2)}`
  if (!isISOMonth(value)) throw new RangeError(`Not a month: ${year}, ${month}`)
  return value
}

export function yearPage(year: number, size: number): number {
  return year - ((((year - 1) % size) + size) % size)
}

export type DateMatcher =
  | string
  | { from: string; to: string }
  | { weekday: readonly Weekday[] }
  | { before: string }
  | { after: string }
  | ((date: string) => boolean)

export type DateMatchers = DateMatcher | readonly DateMatcher[]

export function matchesDate(
  date: string,
  matchers: DateMatchers | null | undefined,
): boolean {
  if (!matchers) return false
  const list: readonly DateMatcher[] = Array.isArray(matchers) ? matchers : [matchers]
  return list.some((matcher) => {
    if (typeof matcher === 'string') return date === matcher
    if (typeof matcher === 'function') return matcher(date)
    if ('from' in matcher) return date >= matcher.from && date <= matcher.to
    if ('weekday' in matcher) return matcher.weekday.includes(weekday(date))
    if ('before' in matcher) return date < matcher.before
    return date > matcher.after
  })
}

export type DateRange = readonly [start: string, end: string]

export interface RangeRules {
  minDays?: number
  maxDays?: number

  allowUnavailable?: boolean
  unavailable?: DateMatchers | null
}

export function orderRange(a: string, b: string): DateRange {
  return a <= b ? [a, b] : [b, a]
}

export function rangeLength([start, end]: DateRange): number {
  return daysBetween(start, end) + 1
}

export function isAllowedRange(range: DateRange, rules: RangeRules): boolean {
  const [start, end] = range
  if (start > end) return false
  const length = rangeLength(range)
  if (rules.minDays !== undefined && length < rules.minDays) return false
  if (rules.maxDays !== undefined && length > rules.maxDays) return false
  if (matchesDate(start, rules.unavailable) || matchesDate(end, rules.unavailable))
    return false
  if (!rules.allowUnavailable && rules.unavailable) {
    for (let day = addDays(start, 1); day < end; day = addDays(day, 1)) {
      if (matchesDate(day, rules.unavailable)) return false
    }
  }
  return true
}

export type DateGranularity = 'year' | 'month' | 'day'

export type TimeGranularity = 'hour' | 'minute' | 'second'

export type Granularity = DateGranularity | TimeGranularity

const ISO_YEAR = /^\d{4}$/

export function isISOYear(value: unknown): value is string {
  return typeof value === 'string' && ISO_YEAR.test(value) && Number(value) >= 1
}

export function dateGranularity(granularity: Granularity): DateGranularity {
  return granularity === 'year' || granularity === 'month' ? granularity : 'day'
}

export function timeGranularity(granularity: Granularity): TimeGranularity | null {
  return granularity === 'hour' || granularity === 'minute' || granularity === 'second'
    ? granularity
    : null
}

export function toDateValue(
  fields: DateFields,
  granularity: DateGranularity,
): string | null {
  if (granularity === 'day') return toISODate(fields)
  const { year, month } = fields
  if (year === null || year < 1 || year > 9999) return null
  if (granularity === 'year') return pad(year, 4)
  if (month === null || month < 1 || month > 12) return null
  return yearMonth(year, month)
}

export function fromDateValue(value: string | null | undefined): DateFields {
  if (isISOYear(value)) return { year: Number(value), month: null, day: null }
  if (isISOMonth(value)) {
    const { year, month } = monthParts(value)
    return { year, month, day: null }
  }
  return fromISODate(value)
}

export function granularityOf(value: unknown): DateGranularity | null {
  if (isISOYear(value)) return 'year'
  if (isISOMonth(value)) return 'month'
  return isISODate(value) ? 'day' : null
}

export function dateSpan(value: string): DateRange | null {
  if (isISOYear(value)) return [`${value}-01-01`, `${value}-12-31`]
  if (isISOMonth(value)) return [firstOfMonth(value), lastOfMonth(value)]
  return isISODate(value) ? [value, value] : null
}

const ISO_TIME = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/

export function timeParts(
  value: string | null | undefined,
): { hours: number; minutes: number; seconds: number } | null {
  const match = value ? ISO_TIME.exec(value) : null
  if (!match) return null
  const [hours, minutes, seconds] = [match[1], match[2], match[3] ?? '0'].map(Number)
  if (hours > 23 || minutes > 59 || seconds > 59) return null
  return { hours, minutes, seconds }
}

export function isISOTime(value: unknown): value is string {
  return typeof value === 'string' && timeParts(value) !== null
}

export function timeValue(
  hours: number,
  minutes: number,
  seconds: number,
  granularity: TimeGranularity = 'minute',
): string | null {
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  if (seconds < 0 || seconds > 59) return null
  const time = `${pad(hours, 2)}:${pad(granularity === 'hour' ? 0 : minutes, 2)}`
  return granularity === 'second' ? `${time}:${pad(seconds, 2)}` : time
}

export const DAY_MINUTES = 1440

export function minuteOfDay(value: string | null | undefined): number | null {
  const time = timeParts(value)
  return time ? time.hours * 60 + time.minutes : null
}

export function timeOfMinute(minute: number): string | null {
  return Number.isInteger(minute)
    ? timeValue(Math.floor(minute / 60), minute % 60, 0)
    : null
}

function secondsOf(value: string): number | null {
  const time = timeParts(value)
  return time ? time.hours * 3600 + time.minutes * 60 + time.seconds : null
}

export function timeOutOfRange(
  value: string | null,
  min?: string,
  max?: string,
): boolean {
  const time = value === null ? null : secondsOf(value)
  if (time === null) return false
  const from = min === undefined ? null : secondsOf(min)
  const to = max === undefined ? null : secondsOf(max)
  if (from !== null && to !== null && from > to) return time < from && time > to
  return (from !== null && time < from) || (to !== null && time > to)
}

export function currentTime(timeZone?: string, now: number = Date.now()): string {
  const parts = zoneFormatter('time', timeZone).formatToParts(now)
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return `${pad(value('hour'), 2)}:${pad(value('minute'), 2)}:${pad(value('second'), 2)}`
}

export type HourCycle = 12 | 24

export function localeHourCycle(locale?: string): HourCycle {
  const cycle = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
  }).resolvedOptions().hourCycle
  return cycle === 'h11' || cycle === 'h12' ? 12 : 24
}

export function dayPeriodNames(locale?: string): [string, string] {
  const name = (time: string, fallback: string) =>
    formatDateToParts(`2000-01-01T${time}`, locale, {
      hour: 'numeric',
      hourCycle: 'h12',
    }).find((part) => part.type === 'dayPeriod')?.value ?? fallback
  return [name('01:00', 'AM'), name('13:00', 'PM')]
}

export function formatTime(
  value: string,
  locale: string | undefined,
  hourCycle: HourCycle,
): string {
  const time = timeParts(value)
  if (!time) return value
  return formatDate(`2000-01-01T${value}`, locale, {

    hour: hourCycle === 12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    ...(time.seconds ? { second: '2-digit' } : {}),
    hourCycle: hourCycle === 12 ? 'h12' : 'h23',
  })
}

export function formatClockLibDates(
  value: string,
  locale: string | undefined,
  hourCycle: HourCycle = localeHourCycle(locale),
): string {
  const time = timeParts(value)
  if (hourCycle === 24 || !time || time.minutes !== 0 || time.seconds !== 0) {
    return formatTime(value, locale, hourCycle)
  }
  return formatDate(`2000-01-01T${value}`, locale, {
    hour: 'numeric',
    hourCycle: 'h12',
  })
}

export function splitDateTime(value: string | null | undefined): {
  date: string | null
  time: string | null
} {
  if (!value) return { date: null, time: null }
  const at = value.indexOf('T')
  const date = at === -1 ? value : value.slice(0, at)
  const time = at === -1 ? '' : value.slice(at + 1)
  return {
    date: isISODate(date) ? date : null,
    time: isISOTime(time) ? time : null,
  }
}

export function joinDateTime(date: string | null, time: string | null): string | null {
  if (date === null && time === null) return null
  return `${date ?? ''}T${time ?? ''}`
}

export function isISODateTime(value: string | null | undefined): boolean {
  if (!value?.includes('T')) return false
  const { date, time } = splitDateTime(value)
  return date !== null && time !== null
}

export function formatValue(
  value: string,
  locale: string | undefined,
  hourCycle?: HourCycle,
): string | null {
  if (isISOYear(value)) return yearLabel(Number(value), locale)
  if (isISOMonth(value)) return monthLabel(value, locale)
  if (isISODate(value)) return formatDate(value, locale, { dateStyle: 'medium' })
  if (!isISODateTime(value)) return null
  const seconds = timeParts(splitDateTime(value).time)?.seconds
  return formatDate(value, locale, {
    dateStyle: 'medium',
    timeStyle: seconds ? 'medium' : 'short',
    ...(hourCycle ? { hourCycle: hourCycle === 12 ? 'h12' : 'h23' } : {}),
  })
}

function momentsOf(value: string): [string, string] | null {
  if (isISODateTime(value)) {
    const { date, time } = splitDateTime(value)
    const parts = timeParts(time)
    if (!parts || date === null) return null
    const at = `${date}T${timeValue(parts.hours, parts.minutes, parts.seconds, 'second')}`
    return [at, at]
  }
  const span = dateSpan(value)
  return span && [`${span[0]}T00:00:00`, `${span[1]}T23:59:59`]
}

export function outsideBounds(
  value: string | null,
  min?: string | null,
  max?: string | null,
): boolean {
  const own = value === null ? null : momentsOf(value)
  if (!own) return false
  const low = min ? momentsOf(min) : null
  const high = max ? momentsOf(max) : null
  return (low !== null && own[1] < low[0]) || (high !== null && own[0] > high[1])
}

export function boundDay(
  value: string | null | undefined,
  side: 'start' | 'end',
): string | undefined {
  if (!value) return undefined
  const day = splitDateTime(value).date
  const span = isISODateTime(value) && day ? dateSpan(day) : dateSpan(value)
  return span ? span[side === 'start' ? 0 : 1] : undefined
}

function instantTime(instant: string | number): number {
  const time = typeof instant === 'number' ? instant : Date.parse(instant)
  if (Number.isNaN(time)) throw new RangeError(`Not an instant: ${instant}`)
  return time
}

export function isoInstant(time: number): string {
  return new Date(instantTime(time)).toISOString()
}

export function compareInstants(a: string | number, b: string | number): number {
  return instantTime(a) - instantTime(b)
}

export function wallClock(instant: string | number, timeZone?: string): string {
  const time = instantTime(instant)
  return `${today(timeZone, time)}T${currentTime(timeZone, time)}`
}

export function dayOf(instant: string | number, timeZone?: string): string {
  return today(timeZone, instantTime(instant))
}

export function timeOf(instant: string | number, timeZone?: string): string {
  return wallClock(instant, timeZone).slice(11, 16)
}

export function instantAfter(instant: number, minutes: number): number {
  return instant + minutes * MINUTE_MS
}

export interface DayGroup<Item> {
  day: string
  items: Item[]
}

export function byDay<Item extends { at: string | number }>(
  items: readonly Item[],
  timeZone?: string,
): DayGroup<Item>[] {
  const groups = new Map<string, DayGroup<Item>>()
  for (const item of items) {
    const day = dayOf(item.at, timeZone)
    const group = groups.get(day)
    if (group) group.items.push(item)
    else groups.set(day, { day, items: [item] })
  }
  return [...groups.values()]
}

export function zonedInstant(dateTime: string, timeZone?: string): number {
  const wanted = instant(dateTime)
  const offset = (at: number) => instant(wallClock(at, timeZone)) - at

  const before = wanted - offset(wanted - HALF_DAY_MS)
  const after = wanted - offset(wanted + HALF_DAY_MS)
  const read = [before, after].filter((at) => at + offset(at) === wanted)
  return read.length > 0 ? Math.max(...read) : before
}

const HALF_DAY_MS = 43_200_000

export type DateTimeRange = readonly [start: string, end: string]

export type TimeMatcher =
  | string
  | { from: string; to: string }
  | { before: string }
  | { after: string }
  | ((dateTime: string) => boolean)

export type TimeMatchers = TimeMatcher | readonly TimeMatcher[]

function toMinute(dateTime: string): string {
  return dateTime.slice(0, 16)
}

function matcherList(matchers: TimeMatchers | null | undefined): readonly TimeMatcher[] {
  if (!matchers) return []
  return typeof matchers === 'object' && Array.isArray(matchers)
    ? (matchers as readonly TimeMatcher[])
    : [matchers as TimeMatcher]
}

export function addMinutes(dateTime: string, minutes: number): string {
  return toMinute(isoInstant(instant(dateTime) + minutes * MINUTE_MS))
}

function wallMinutes(from: string, to: string): number {
  return Math.round((instant(to) - instant(from)) / MINUTE_MS)
}

function matchesMoment(dateTime: string, matcher: TimeMatcher): boolean {
  const at = toMinute(dateTime)
  if (typeof matcher === 'function') return matcher(at)
  if (typeof matcher === 'string') {
    return isISOTime(matcher)
      ? at.slice(11) === matcher.slice(0, 5)
      : at === toMinute(matcher)
  }
  if ('before' in matcher) return at < toMinute(matcher.before)
  if ('after' in matcher) return at > toMinute(matcher.after)
  if (isISOTime(matcher.from)) {
    const minute = minuteOfDay(at.slice(11)) ?? 0
    const from = minuteOfDay(matcher.from) ?? 0
    const to = minuteOfDay(matcher.to) ?? 0
    return from <= to ? minute >= from && minute < to : minute >= from || minute < to
  }
  return at >= toMinute(matcher.from) && at < toMinute(matcher.to)
}

function holdsTaken(
  start: string,
  end: string,
  matchers: readonly TimeMatcher[],
): boolean {
  const from = toMinute(start)
  const to = toMinute(end)
  if (from >= to) return false
  const minutes = wallMinutes(from, to)
  return matchers.some((matcher) => {
    if (typeof matcher === 'function') {
      for (let minute = 0; minute < minutes; minute += 1) {
        if (matcher(addMinutes(from, minute))) return true
      }
      return false
    }
    if (typeof matcher === 'object' && 'before' in matcher) {
      return from < toMinute(matcher.before)
    }
    if (typeof matcher === 'object' && 'after' in matcher) {

      return to > addMinutes(toMinute(matcher.after), 1)
    }

    const daily =
      typeof matcher === 'string' ? isISOTime(matcher) : isISOTime(matcher.from)
    if (daily) {
      if (minutes >= DAY_MINUTES) return true
      const begins = typeof matcher === 'string' ? matcher : matcher.from
      const first = `${from.slice(0, 10)}T${begins.slice(0, 5)}`
      const next = addMinutes(first, DAY_MINUTES)
      return (
        matchesMoment(from, matcher) || [first, next].some((at) => at >= from && at < to)
      )
    }
    if (typeof matcher === 'string') {
      const at = toMinute(matcher)
      return at >= from && at < to
    }
    return toMinute(matcher.from) < to && from < toMinute(matcher.to)
  })
}

export function matchesTime(
  dateTime: string,
  matchers: TimeMatchers | null | undefined,
  side: 'start' | 'end' = 'start',
): boolean {
  const list = matcherList(matchers)
  if (side === 'start') return list.some((matcher) => matchesMoment(dateTime, matcher))
  return holdsTaken(addMinutes(dateTime, -1), dateTime, list)
}

export type SlotState = 'open' | 'taken' | 'outside'

export interface TimeSlot {
  time: string
  state: SlotState
}

export interface SlotRules {

  step: number

  from?: string
  to?: string

  min?: string | null
  max?: string | null

  unavailable?: TimeMatchers | null

  side?: 'start' | 'end'

  after?: string | null

  include?: readonly string[]

  timeZone?: string
}

function isSlotStep(step: number): boolean {
  if (!Number.isInteger(step) || step < 1) return false
  return step <= 60 ? 60 % step === 0 : DAY_MINUTES % step === 0
}

export function daySlots(date: string, rules: SlotRules): TimeSlot[] {
  if (!isSlotStep(rules.step)) {
    throw new RangeError(`A slot step divides the hour or the day: ${rules.step}`)
  }
  const first = minuteOfDay(rules.from) ?? 0
  const last = minuteOfDay(rules.to) ?? DAY_MINUTES - 1
  const minutes = new Set<number>()
  for (let minute = first; minute <= last; minute += rules.step) minutes.add(minute)
  for (const time of rules.include ?? []) {
    const minute = minuteOfDay(time)
    if (minute !== null) minutes.add(minute)
  }
  const unavailable = matcherList(rules.unavailable)
  const after = rules.after ? toMinute(rules.after) : null
  const side = rules.side ?? 'start'

  let reach = after
  let blocked = false
  const slots: TimeSlot[] = []
  for (const minute of [...minutes].toSorted((a, b) => a - b)) {
    const time = timeOfMinute(minute) ?? '00:00'
    const at = `${date}T${time}`
    if (
      rules.timeZone &&
      toMinute(wallClock(zonedInstant(at, rules.timeZone), rules.timeZone)) !== at
    ) {
      continue
    }
    slots.push({ time, state: slotState(at) })
  }
  return slots

  function slotState(at: string): SlotState {
    if (outsideBounds(at, rules.min, rules.max)) return 'outside'
    if (after === null || reach === null) {
      return matchesTime(at, unavailable, side) ? 'taken' : 'open'
    }
    if (at <= after || blocked) return 'outside'
    blocked = holdsTaken(reach, at, unavailable)
    reach = at
    if (!blocked) return 'open'
    return matchesTime(at, unavailable, 'end') ? 'taken' : 'outside'
  }
}

export function snapTime(
  time: string,
  step: number,
  to: 'floor' | 'ceil' | 'nearest' = 'nearest',
): string {
  const minute = minuteOfDay(time)
  if (minute === null || !isSlotStep(step)) return time
  const round = to === 'floor' ? Math.floor : to === 'ceil' ? Math.ceil : Math.round
  const snapped = Math.min(round(minute / step) * step, DAY_MINUTES - step)
  return timeOfMinute(snapped) ?? time
}

export function rangeMinutes([start, end]: DateTimeRange, timeZone?: string): number {
  if (!timeZone) return wallMinutes(start, end)
  return Math.round(
    (zonedInstant(end, timeZone) - zonedInstant(start, timeZone)) / MINUTE_MS,
  )
}

export function orderDateTimeRange(a: string, b: string): DateTimeRange {
  return toMinute(a) <= toMinute(b) ? [a, b] : [b, a]
}

export function isAllowedDateTimeRange(
  range: DateTimeRange,
  rules: {
    minMinutes?: number
    maxMinutes?: number
    min?: string | null
    max?: string | null
    unavailable?: TimeMatchers | null
    timeZone?: string
  },
): boolean {
  const [start, end] = range
  if (toMinute(end) <= toMinute(start)) return false
  if (
    outsideBounds(start, rules.min, rules.max) ||
    outsideBounds(end, rules.min, rules.max)
  )
    return false
  const length = rangeMinutes(range, rules.timeZone)
  if (rules.minMinutes !== undefined && length < rules.minMinutes) return false
  if (rules.maxMinutes !== undefined && length > rules.maxMinutes) return false
  return !holdsTaken(start, end, matcherList(rules.unavailable))
}

const relativeFormats = new Map<string, Intl.RelativeTimeFormat>()

function relativeFormatter(locale: string | undefined, style: 'long' | 'narrow') {
  const key = `${locale ?? ''}|${style}`
  let format = relativeFormats.get(key)
  if (!format) {
    format = new Intl.RelativeTimeFormat(locale, { style, numeric: 'auto' })
    relativeFormats.set(key, format)
  }
  return format
}

function capitalise(text: string, locale: string | undefined): string {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)
}

export function dayHeading(date: string, now: string, locale?: string): string {
  const ago = daysBetween(date, now)
  if (ago <= 1) {
    const words = relativeFormatter(locale, 'long')
    return capitalise(words.format(-Math.max(0, ago), 'day'), locale)
  }
  if (ago < 7) return capitalise(formatDate(date, locale, { weekday: 'long' }), locale)
  return dayAndMonth(date, now, locale)
}

export function dayAndMonth(date: string, now: string, locale?: string): string {
  return formatDate(date, locale, {
    day: 'numeric',
    month: 'short',
    ...(date.slice(0, 4) === now.slice(0, 4) ? {} : { year: 'numeric' }),
  })
}

export function nearDay(date: string, now: string, locale?: string): string | null {
  const ahead = -daysBetween(date, now)
  if (Math.abs(ahead) > 1) return null
  return relativeFormatter(locale, 'long').format(ahead, 'day')
}

export function timeAgo(
  instant: string | number,
  now: number,
  locale?: string,
): string | null {
  const seconds = Math.max(0, (now - instantTime(instant)) / 1000)
  const words = relativeFormatter(locale, 'narrow')
  if (seconds < 60) return words.format(0, 'second')
  if (seconds < 3600) return words.format(-Math.floor(seconds / 60), 'minute')
  if (seconds < 86_400) return words.format(-Math.floor(seconds / 3600), 'hour')
  return null
}

export function shortAge(
  instant: string | number,
  now: number,
  locale?: string,
  timeZone?: string,
): string {
  const seconds = Math.max(0, (now - instantTime(instant)) / 1000)
  if (seconds < 60) return relativeFormatter(locale, 'narrow').format(0, 'second')
  const unit = (value: number, of: 'minute' | 'hour') =>
    numberFormatter(locale, {
      style: 'unit',
      unit: of,
      unitDisplay: 'narrow',
    }).format(value)
  if (seconds < 3600) return unit(Math.floor(seconds / 60), 'minute')
  if (seconds < 86_400) return unit(Math.floor(seconds / 3600), 'hour')
  const day = dayOf(instant, timeZone)
  const on = today(timeZone, now)
  if (daysBetween(day, on) < 7) return formatDate(day, locale, { weekday: 'short' })
  return dayAndMonth(day, on, locale)
}

export function agoOrDate(
  instant: string | number,
  now: number,
  locale?: string,
  timeZone?: string,
): string {
  const ago = timeAgo(instant, now, locale)
  if (ago) return ago
  const day = dayOf(instant, timeZone)
  const on = today(timeZone, now)
  if (daysBetween(day, on) <= 1) return dayHeading(day, on, locale)
  return dayAndMonth(day, on, locale)
}

export function clockTime(
  instant: string | number,
  locale?: string,
  timeZone?: string,
): string {
  return formatTime(timeOf(instant, timeZone), locale, localeHourCycle(locale))
}

export function instantLabel(
  instant: string | number,
  locale?: string,
  timeZone?: string,
): string {
  return formatDate(wallClock(instant, timeZone).slice(0, 16), locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export type TimeUnit = 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'

export interface ReadTime {
  time: number
  instant: boolean
}

const ZONED = /(?:Z|[+-]\d{2}:?\d{2})$/i
const SECOND_MS = 1000
const MINUTE_MS = 60_000
const HOUR_MS = 3_600_000

export function readTime(value: unknown): ReadTime | null {
  if (typeof value === 'number')
    return Number.isFinite(value) ? { time: value, instant: true } : null
  if (value instanceof Date) {
    const time = value.getTime()
    return Number.isNaN(time) ? null : { time, instant: true }
  }
  if (typeof value !== 'string') return null
  const text: string = value
  const day = text.slice(0, 10)
  if (isISOMonth(text)) return { time: instant(firstOfMonth(text)), instant: false }
  if (isISODate(text)) return { time: instant(text), instant: false }
  if (ZONED.test(text)) {
    const time = Date.parse(text)
    return Number.isNaN(time) || !isISODate(day) ? null : { time, instant: true }
  }
  const { date, time } = splitDateTime(text)
  if (date === null || time === null) return null
  const parts = timeParts(time)
  if (!parts) return null
  return { time: instant(`${date}T${time.slice(0, 8)}`), instant: false }
}

interface WallFields {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

const wallFormats = new Map<string, Intl.DateTimeFormat>()

function wallFields(time: number, timeZone: string): WallFields {
  if (timeZone === 'UTC') {
    const at = new Date(time)
    return {
      year: at.getUTCFullYear(),
      month: at.getUTCMonth() + 1,
      day: at.getUTCDate(),
      hour: at.getUTCHours(),
      minute: at.getUTCMinutes(),
      second: at.getUTCSeconds(),
    }
  }
  let format = wallFormats.get(timeZone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      calendar: 'gregory',
      numberingSystem: 'latn',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hourCycle: 'h23',
    })
    wallFormats.set(timeZone, format)
  }
  const fields: Record<string, number> = {}
  for (const part of format.formatToParts(time)) fields[part.type] = Number(part.value)
  return {
    year: fields.year ?? 1970,
    month: fields.month ?? 1,
    day: fields.day ?? 1,

    hour: (fields.hour ?? 0) % 24,
    minute: fields.minute ?? 0,
    second: fields.second ?? 0,
  }
}

function wallTime({ year, month, day, hour, minute, second }: WallFields): number {
  const at = new Date(0)
  at.setUTCFullYear(year, month - 1, day)
  at.setUTCHours(hour, minute, second, 0)
  return at.getTime()
}

function offsetMs(time: number, timeZone: string): number {
  if (timeZone === 'UTC') return 0
  const whole = Math.floor(time / SECOND_MS) * SECOND_MS
  return wallTime(wallFields(whole, timeZone)) - whole
}

function zonedTime(fields: WallFields, timeZone: string): number {
  const wall = wallTime(fields)
  if (timeZone === 'UTC') return wall
  const first = wall - offsetMs(wall, timeZone)
  const second = wall - offsetMs(first, timeZone)
  if (first === second) return first

  const earlier = Math.min(first, second)
  return wallTime(wallFields(earlier, timeZone)) === wall
    ? earlier
    : Math.max(first, second)
}

export function browserTimeZone(): string {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC'
}

export function zoneOffset(zone: string, at: number = Date.now()): number | null {
  try {
    return Math.round(offsetMs(at, zone) / MINUTE_MS)
  } catch {
    return null
  }
}

export function offsetLabel(minutes: number): string {
  if (minutes === 0) return 'GMT'
  const whole = Math.abs(minutes)
  const hours = Math.floor(whole / 60)
  const rest = whole % 60
  return `GMT${minutes < 0 ? '−' : '+'}${hours}${rest ? `:${String(rest).padStart(2, '0')}` : ''}`
}

const nameFormats = new Map<string, Intl.DateTimeFormat>()

export function zoneName(
  zone: string,
  at: number = Date.now(),
  locale?: string,
  style: 'long' | 'generic' = 'long',
): string | null {
  const read = (timeZoneName: 'long' | 'longGeneric' | 'longOffset') => {
    const key = `${locale ?? ''}|${zone}|${timeZoneName}`
    let format = nameFormats.get(key)
    if (!format) {
      format = new Intl.DateTimeFormat(locale, {
        timeZone: zone,
        timeZoneName,
      })
      nameFormats.set(key, format)
    }
    return format.formatToParts(at).find((part) => part.type === 'timeZoneName')?.value
  }
  try {
    const name = read(style === 'long' ? 'long' : 'longGeneric')

    if (!name || name === read('longOffset') || /^(GMT|UTC)[+−-]\d/.test(name))
      return null
    return name
  } catch {
    return null
  }
}

export function zoneCity(zone: string): string {
  return (zone.split('/').at(-1) ?? zone).replaceAll('_', ' ')
}

export function useTimeZone(timeZone: string | undefined): string {
  const browser = useClientValue(browserTimeZone, 'UTC')
  return timeZone ?? browser
}

export interface TimeInterval {
  unit: TimeUnit
  step: number
}

const DAY_LENGTH = 24 * HOUR_MS
const UNIT_MS: Record<TimeUnit, number> = {
  second: SECOND_MS,
  minute: MINUTE_MS,
  hour: HOUR_MS,
  day: DAY_LENGTH,
  week: 7 * DAY_LENGTH,

  month: (365.2425 / 12) * DAY_LENGTH,
  year: 365.2425 * DAY_LENGTH,
}

const INTERVALS: readonly TimeInterval[] = [
  { unit: 'second', step: 1 },
  { unit: 'second', step: 5 },
  { unit: 'second', step: 15 },
  { unit: 'second', step: 30 },
  { unit: 'minute', step: 1 },
  { unit: 'minute', step: 5 },
  { unit: 'minute', step: 15 },
  { unit: 'minute', step: 30 },
  { unit: 'hour', step: 1 },
  { unit: 'hour', step: 3 },
  { unit: 'hour', step: 6 },
  { unit: 'hour', step: 12 },
  { unit: 'day', step: 1 },
  { unit: 'day', step: 2 },
  { unit: 'week', step: 1 },
  { unit: 'month', step: 1 },
  { unit: 'month', step: 3 },
  { unit: 'year', step: 1 },
]

const intervalLength = ({ unit, step }: TimeInterval) => UNIT_MS[unit] * step

export function timeIntervals(span: number, most = 40): TimeInterval[] {
  const years: TimeInterval[] = []
  for (let power = 1; power <= 1e4; power *= 10) {
    for (const share of [1, 2, 5]) {
      if (power * share > 1) years.push({ unit: 'year', step: power * share })
    }
  }
  return [...INTERVALS, ...years]
    .filter((interval) => {
      const count = span / intervalLength(interval)
      return count <= most && count >= 0.5
    })
    .toReversed()
}

function floorFields(fields: WallFields, unit: TimeUnit, firstDay: Weekday): WallFields {
  const { year, month, day } = fields
  switch (unit) {
    case 'second':
      return fields
    case 'minute':
      return { ...fields, second: 0 }
    case 'hour':
      return { ...fields, minute: 0, second: 0 }
    case 'day':
      return { year, month, day, hour: 0, minute: 0, second: 0 }
    case 'week': {
      const date = startOfWeek(toISODate({ year, month, day }) ?? '1970-01-01', firstDay)
      const parts = fromISODate(date)
      return {
        year: parts.year ?? year,
        month: parts.month ?? month,
        day: parts.day ?? day,
        hour: 0,
        minute: 0,
        second: 0,
      }
    }
    case 'month':
      return { year, month, day: 1, hour: 0, minute: 0, second: 0 }
    case 'year':
      return { year, month: 1, day: 1, hour: 0, minute: 0, second: 0 }
  }
}

function nextFields(fields: WallFields, unit: TimeUnit): WallFields {
  switch (unit) {
    case 'second':
    case 'minute':
    case 'hour':
      return fields
    case 'day':
    case 'week': {
      const date = addDays(toISODate(fields) ?? '1970-01-01', unit === 'day' ? 1 : 7)
      const parts = fromISODate(date)
      return {
        ...fields,
        year: parts.year ?? fields.year,
        month: parts.month ?? fields.month,
        day: parts.day ?? fields.day,
      }
    }
    case 'month':
      return fields.month === 12
        ? { ...fields, year: fields.year + 1, month: 1 }
        : { ...fields, month: fields.month + 1 }
    case 'year':
      return { ...fields, year: fields.year + 1 }
  }
}

function marks(fields: WallFields, { unit, step }: TimeInterval): boolean {
  if (step === 1) return true
  switch (unit) {
    case 'second':
      return fields.second % step === 0
    case 'minute':
      return fields.minute % step === 0
    case 'hour':
      return fields.hour % step === 0
    case 'day':
      return (fields.day - 1) % step === 0
    case 'week':
      return true
    case 'month':
      return (fields.month - 1) % step === 0
    case 'year':
      return fields.year % step === 0
  }
}

export function timeTicks(
  domain: readonly [number, number],
  interval: TimeInterval,
  timeZone: string,
  firstDay: Weekday = 1,
): number[] {
  const [low, high] = domain
  if (!(high >= low) || !Number.isFinite(low) || !Number.isFinite(high)) return []
  const { unit } = interval
  const ticks: number[] = []

  const limit = 1000
  if (unit === 'second' || unit === 'minute') {

    const length = UNIT_MS[unit] * interval.step
    const offset = offsetMs(low, timeZone)
    for (
      let time = Math.ceil((low + offset) / length) * length - offset;
      time <= high && ticks.length < limit;
      time += length
    ) {
      ticks.push(time)
    }
    return ticks
  }
  if (unit === 'hour') {

    let time = zonedTime(
      floorFields(wallFields(low, timeZone), 'hour', firstDay),
      timeZone,
    )
    if (time > low) time -= HOUR_MS
    for (; time <= high && ticks.length < limit; time += HOUR_MS) {
      if (time >= low && marks(wallFields(time, timeZone), interval)) ticks.push(time)
    }
    return ticks
  }
  let fields = floorFields(wallFields(low, timeZone), unit, firstDay)
  for (let count = 0; count < limit * interval.step * 31; count += 1) {
    const time = zonedTime(fields, timeZone)
    if (time > high || ticks.length >= limit) break
    if (time >= low && marks(fields, interval)) ticks.push(time)
    fields = nextFields(fields, unit)
  }
  return ticks
}

function boundaryOf(time: number, timeZone: string): TimeUnit {
  const { month, day, hour, minute, second } = wallFields(time, timeZone)
  if (time % SECOND_MS !== 0 || second !== 0) return 'second'
  if (minute !== 0) return 'minute'

  if (hour !== 0 && wallFields(time - 1, timeZone).day === day) return 'hour'
  if (day !== 1) return 'day'
  if (month !== 1) return 'month'
  return 'year'
}

export function timeUnitOf(
  times: readonly number[],
  timeZone: string,
): Exclude<TimeUnit, 'week'> {
  const order = ['second', 'minute', 'hour', 'day', 'month', 'year'] as const
  let finest = order.length - 1
  for (const time of times) {
    finest = Math.min(
      finest,
      order.indexOf(boundaryOf(time, timeZone) as (typeof order)[number]),
    )
    if (finest === 0) break
  }
  return order[finest]!
}

const instantFormats = new Map<string, Intl.DateTimeFormat>()

export function formatInstant(
  time: string | number,
  locale: Intl.LocalesArgument,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>,
  timeZone: string,
): string {
  const key = `${String(locale ?? '')}|${timeZone}|${JSON.stringify(options)}`
  let format = instantFormats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      ...options,
      calendar: 'gregory',
      timeZone,
    })
    instantFormats.set(key, format)
  }
  return format.format(instantTime(time))
}

const TICK_FORMATS: Record<Exclude<TimeUnit, 'week'>, Intl.DateTimeFormatOptions> = {
  second: { hour: 'numeric', minute: '2-digit', second: '2-digit' },
  minute: { hour: 'numeric', minute: '2-digit' },
  hour: { hour: 'numeric', minute: '2-digit' },
  day: { day: 'numeric', month: 'short' },
  month: { month: 'short' },
  year: { year: 'numeric' },
}

export function timeTickLabel(
  time: number,
  locale: Intl.LocalesArgument,
  timeZone: string,
): string {
  const unit = boundaryOf(time, timeZone)
  return formatInstant(
    time,
    locale,
    TICK_FORMATS[unit as Exclude<TimeUnit, 'week'>],
    timeZone,
  )
}

export function timeLabel(
  time: number,
  unit: Exclude<TimeUnit, 'week'>,
  locale: Intl.LocalesArgument,
  timeZone: string,
  oneDay = false,
): string {
  const date: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }
  const clock: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    ...(unit === 'second' ? { second: '2-digit' } : {}),
  }
  const options: Intl.DateTimeFormatOptions =
    unit === 'year'
      ? { year: 'numeric' }
      : unit === 'month'
        ? { month: 'short', year: 'numeric' }
        : unit === 'day'
          ? date
          : oneDay
            ? clock
            : { ...date, ...clock }
  return formatInstant(time, locale, options, timeZone)
}

export function onOneDay(times: readonly number[], timeZone: string): boolean {
  const [first] = times
  if (first === undefined) return true
  const day = (time: number) => {
    const { year, month, day } = wallFields(time, timeZone)
    return `${year}-${month}-${day}`
  }
  const firstDay = day(first)
  return times.every((time) => day(time) === firstDay)
}

export function unitLength(unit: TimeUnit): number {
  return UNIT_MS[unit]
}

type GoogleConsentType =
  | 'ad_storage'
  | 'ad_user_data'
  | 'ad_personalization'
  | 'analytics_storage'
  | 'functionality_storage'
  | 'personalization_storage'
  | 'security_storage'

interface ConsentCategory<Id extends string = string> {
  id: Id
  label: string

  description: string

  required?: boolean

  services?: readonly string[]

  google?: readonly GoogleConsentType[]

  gpc?: boolean
}

interface ConsentChoice<Id extends string = string> {

  granted: readonly Id[]

  date: string

  revision: number
}

type ConsentState<Id extends string = string> =

  | { status: 'unknown' }
  /**
   * The banner shows: nothing valid is saved, or `open` was called, which
   * asks for its settings. `choice` is what still applies meanwhile.
   */
  | { status: 'asking'; choice: ConsentChoice<Id> | null; opened: boolean }
  | { status: 'given'; choice: ConsentChoice<Id> }

interface ConsentOptions<Id extends string> {
  categories: readonly ConsentCategory<Id>[]

  revision?: number

  expiresAfterDays?: number

  storageKey?: string | null
}

interface Consent<Id extends string = string> {
  readonly categories: readonly ConsentCategory<Id>[]

  readonly config: ConsentConfig
  get: () => ConsentState<Id>

  gpc: () => boolean

  has: (id: Id) => boolean

  save: (granted: readonly Id[]) => void

  open: () => void
  subscribe: (onChange: () => void) => () => void
}

interface ConsentConfig {
  storageKey: string | null
  revision: number
  expiresAfterDays: number

  categories: {
    id: string
    required: boolean
    google: readonly string[]
    gpc: boolean
  }[]
}

function readChoice(storageKey: string | null, revision: number, since: string) {
  if (storageKey === null) return null
  let value: unknown
  try {
    value = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
  } catch {
    return null
  }
  if (typeof value !== 'object' || value === null) return null
  const { granted, date } = value as Record<string, unknown>
  if (
    !Array.isArray(granted) ||
    !granted.every((id) => typeof id === 'string') ||
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    (value as { revision?: unknown }).revision !== revision ||
    date <= since
  )
    return null
  return { granted: granted as string[], date, revision }
}

function googleConsent(
  categories: ConsentConfig['categories'],
  isOn: (category: ConsentConfig['categories'][number]) => boolean,
): Record<string, 'granted' | 'denied'> {
  const types: Record<string, 'granted' | 'denied'> = {}
  for (const category of categories) {
    for (const type of category.google) {
      if (isOn(category)) types[type] = 'granted'
      else types[type] ??= 'denied'
    }
  }
  return types
}

function isGranted(
  category: { id: string; required?: boolean; gpc?: boolean },
  choice: { granted: readonly string[] } | null,
  gpc: boolean,
): boolean {
  if (category.required) return true
  if (category.gpc && gpc) return false
  return choice?.granted.includes(category.id) ?? false
}

function applySavedConsent(
  config: ConsentConfig,
  read: typeof readChoice,
  google: typeof googleConsent,
  granted: typeof isGranted,
  daysAgo: typeof daysAgoInline,
) {
  const page = window as unknown as {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
  const dataLayer = (page.dataLayer ??= [])

  page.gtag ??= function () {

    dataLayer.push(arguments)
  }
  const gtag = page.gtag
  const denied = google(config.categories, () => false)
  gtag('consent', 'default', { ...denied, wait_for_update: 500 })
  const choice = read(
    config.storageKey,
    config.revision,
    daysAgo(config.expiresAfterDays),
  )
  const gpc =
    (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  if (choice)
    gtag(
      'consent',
      'update',
      google(config.categories, (category) => granted(category, choice, gpc)),
    )
}

function consentScript(config: ConsentConfig): string {
  return `(${applySavedConsent.toString()})(${JSON.stringify(config)},${readChoice.toString()},${googleConsent.toString()},${isGranted.toString()},${daysAgoInline.toString()})`
}

function updateGoogle(config: ConsentConfig, choice: ConsentChoice | null, gpc: boolean) {
  const types = googleConsent(config.categories, (category) =>
    isGranted(category, choice, gpc),
  )
  if (Object.keys(types).length === 0) return
  const { gtag } = window as unknown as { gtag?: (...args: unknown[]) => void }
  gtag?.('consent', 'update', types)
}

function stateOf<Id extends string>(
  choice: ConsentChoice<Id> | null,
  opened: boolean,
): ConsentState<Id> {
  return choice && !opened
    ? { status: 'given', choice }
    : { status: 'asking', choice, opened }
}

function choiceFor<Id extends string>(
  categories: readonly ConsentCategory<Id>[],
  granted: readonly Id[],
  { on, revision, gpc }: { on: string; revision: number; gpc: boolean },
): ConsentChoice<Id> {
  return {
    granted: categories
      .filter(
        (category) =>
          !category.required && !(category.gpc && gpc) && granted.includes(category.id),
      )
      .map((category) => category.id),
    date: on,
    revision,
  }
}

function createConsent<const Id extends string>({
  categories,
  revision = 1,
  expiresAfterDays = 182,
  storageKey = 'consent',
}: ConsentOptions<Id>): Consent<Id> {
  const config: ConsentConfig = {
    storageKey,
    revision,
    expiresAfterDays,
    categories: categories.map((category) => ({
      id: category.id,
      required: category.required ?? false,
      google: category.google ?? [],
      gpc: category.gpc ?? false,
    })),
  }
  const ids = new Set<string>(categories.map((category) => category.id))
  const listeners = new Set<() => void>()
  let saved: ConsentChoice<Id> | null | undefined
  let opened = false
  let state: ConsentState<Id> | null = null
  let stopListening = () => {}

  const gpc = () =>
    typeof navigator !== 'undefined' &&
    (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  const read = (): ConsentChoice<Id> | null => {
    const choice = readChoice(storageKey, revision, addDays(today(), -expiresAfterDays))
    if (!choice) return null

    return {
      ...choice,
      granted: choice.granted.filter((id): id is Id => ids.has(id)),
    }
  }
  const choice = () => (saved === undefined ? (saved = read()) : saved)
  const get = () => (state ??= stateOf(choice(), opened))
  const changed = () => {
    state = null
    for (const listener of listeners) listener()
  }

  return {
    categories,
    config,
    get,
    gpc,
    has: (id) => {
      const category = categories.find((each) => each.id === id)
      return category ? isGranted(category, choice(), gpc()) : false
    },
    save: (granted) => {
      const next = choiceFor(categories, granted, {
        on: today(),
        revision,
        gpc: gpc(),
      })
      try {
        if (storageKey !== null) localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // Blocked or full storage: the choice still holds for this visit.
      }
      saved = next
      opened = false
      updateGoogle(config, next, gpc())
      changed()
    },
    open: () => {
      if (opened) return
      opened = true
      changed()
    },
    subscribe: (onChange) => {
      if (listeners.size === 0 && storageKey !== null) {

        const onStorage = (event: StorageEvent) => {
          if (event.key !== null && event.key !== storageKey) return
          saved = read()
          updateGoogle(config, saved, gpc())
          changed()
        }
        window.addEventListener('storage', onStorage)
        stopListening = () => window.removeEventListener('storage', onStorage)
      }
      listeners.add(onChange)
      return () => {
        listeners.delete(onChange)
        if (listeners.size === 0) stopListening()
      }
    },
  }
}

const UNKNOWN: ConsentState<never> = { status: 'unknown' }
const serverState = () => UNKNOWN

function useConsent<Id extends string>(consent: Consent<Id>) {
  const state = useSyncExternalStore(consent.subscribe, consent.get, serverState)
  const has = (id: Id) => {
    if (state.status === 'unknown') return false
    const category = consent.categories.find((each) => each.id === id)
    return category ? isGranted(category, state.choice, consent.gpc()) : false
  }
  return { state, has, save: consent.save, open: consent.open }
}

function ConsentGate<Id extends string>({
  consent,
  category,
  children,
}: {
  consent: Consent<Id>
  category: Id
  children: ReactNode
}) {
  const on = useDeferredValue(useConsent(consent).has(category))
  return on ? children : null
}

function ConsentScript({
  consent,
  nonce,
}: {
  consent: Consent

  nonce?: string
}) {
  return (
    <script

      type={typeof window === 'undefined' ? undefined : 'text/plain'}
      nonce={nonce}
      suppressHydrationWarning

      dangerouslySetInnerHTML={{ __html: consentScript(consent.config) }}
    />
  )
}

export { ConsentGate, ConsentScript, createConsent, useConsent }
export { choiceFor, consentScript, googleConsent, isGranted, readChoice, stateOf }
export type { Consent, ConsentCategory, ConsentChoice, ConsentOptions, ConsentState }

export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === 'function') {
        const cleanup = ref(node)
        return typeof cleanup === 'function' ? cleanup : () => ref(null)
      }
      if (ref) {
        ref.current = node
        return () => {
          ref.current = null
        }
      }
      return undefined
    })
    return () => {
      for (const cleanup of cleanups) cleanup?.()
    }
  }
}

const marked = new WeakSet<HTMLElement>()
let hiding: ResizeObserver | undefined

export function markMounted(node: HTMLElement | null) {
  if (!node) return undefined
  hiding ??= new ResizeObserver((entries) => {
    for (const { target } of entries) {
      if (!(target instanceof HTMLElement) || !marked.has(target)) continue

      const shown = target.checkVisibility()
      if (shown === 'mounted' in target.dataset) continue
      if (shown) target.dataset.mounted = ''
      else delete target.dataset.mounted
    }
  })
  const observer = hiding
  observer.observe(node)
  const frame = requestAnimationFrame(() => {
    marked.add(node)
    if (node.checkVisibility()) node.dataset.mounted = ''
  })
  return () => {
    cancelAnimationFrame(frame)
    observer.unobserve(node)
    marked.delete(node)
  }
}

export function commitStyles(el: Element) {
  return getComputedStyle(el).transitionProperty
}

export function imageLoaded(image: HTMLImageElement) {
  return image.complete && image.naturalWidth > 0
}

const runs = new WeakMap<object, number>()

export function startRun(key: object): () => boolean {
  const run = (runs.get(key) ?? 0) + 1
  runs.set(key, run)
  return () => runs.get(key) === run
}

const sizeRuns = new WeakMap<object, Partial<Record<Size, object>>>()

export function startSizeRun(element: object, size: Size): () => boolean {
  const keys = sizeRuns.get(element) ?? {}
  sizeRuns.set(element, keys)
  keys[size] ??= {}
  const ownLatest = startRun(keys[size])
  const elementRun = runs.get(element) ?? 0
  return () => ownLatest() && (runs.get(element) ?? 0) === elementRun
}

export const FOLLOWS_TRANSITION = 'follows-transition'

export function cssTime(value: string, fallback: number) {
  const number = Number.parseFloat(value)
  if (!Number.isFinite(number)) return fallback
  return value.trim().endsWith('ms') ? number : number * 1000
}

export function roleDuration(
  element: Element,
  role: 'press' | 'enter' | 'exit' | 'layout' | 'morph' | 'draw',
  fallback = 0,
) {
  return cssTime(
    getComputedStyle(element).getPropertyValue(`--motion-${role}-duration`),
    fallback,
  )
}

function cssList(value: string): string[] {
  const items: string[] = []
  let depth = 0
  let start = 0
  for (let index = 0; index < value.length; index++) {
    const character = value[index]
    if (character === '(') depth++
    else if (character === ')') depth--
    else if (character === ',' && depth === 0) {
      items.push(value.slice(start, index).trim())
      start = index + 1
    }
  }
  items.push(value.slice(start).trim())
  return items
}

export function transitionTiming(
  style: Pick<
    CSSStyleDeclaration,
    'transitionProperty' | 'transitionDuration' | 'transitionTimingFunction'
  >,
  property: string,
): { duration: number; easing: string } | null {
  const index = cssList(style.transitionProperty).findLastIndex(
    (name) => name === property || name === 'all',
  )
  if (index < 0) return null
  const at = (list: string[]) => list[index % list.length] ?? ''
  const duration = cssTime(at(cssList(style.transitionDuration)), 0)
  if (!(duration > 0)) return null
  return { duration, easing: at(cssList(style.transitionTimingFunction)) }
}

export function runningTransitions(
  element: Element,
  {
    property,
    subtree = false,
  }: { property?: string | readonly string[]; subtree?: boolean } = {},
): CSSTransition[] {
  const properties = typeof property === 'string' ? [property] : property
  return element
    .getAnimations({ subtree })
    .filter(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition &&
        (properties === undefined || properties.includes(animation.transitionProperty)),
    )
}

export function transitionsSettled(
  element: Element,
  options?: { property?: string | readonly string[]; subtree?: boolean },
): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      void Promise.allSettled(
        runningTransitions(element, options).map((animation) => animation.finished),
      ).then(() => resolve())
    })
  })
}

export async function transitionsQuiet(
  element: Element,
  options?: { property?: string | readonly string[]; subtree?: boolean },
): Promise<void> {
  await transitionsSettled(element, options)
  while (runningTransitions(element, options).length > 0) {

    await transitionsSettled(element, options)
  }
}

type Size = 'height' | 'width'

export function sizeNow(element: HTMLElement, size: Size, rest: number): number {
  return runningTransitions(element, { property: size }).length > 0
    ? Number.parseFloat(getComputedStyle(element)[size])
    : rest
}

export function animateSize(
  element: HTMLElement,
  size: Size,
  from: number,
  to: number,
  {
    write = (value) => {
      element.style[size] = value
    },
    alongside,
  }: {
    write?: (value: string) => void
    alongside?: (start: boolean) => void
  } = {},
): Promise<boolean> {
  const latest = startSizeRun(element, size)
  withoutTransition(
    element,
    () => {
      write(`${from}px`)
      alongside?.(true)
    },
    { properties: [size] },
  )
  write(`${to}px`)
  alongside?.(false)
  return transitionsSettled(element, { property: size }).then(latest)
}

export function withoutTransition(
  element: HTMLElement | SVGElement | readonly (HTMLElement | SVGElement)[],
  change: () => void,
  {
    properties,
    subtree = false,
  }: { properties?: readonly string[]; subtree?: boolean } = {},
) {
  const elements = isList(element) ? element : [element]
  const parts = elements.flatMap((one) =>
    subtree ? [one, ...one.querySelectorAll<HTMLElement | SVGElement>('*')] : [one],
  )
  const held = parts.map((part) => {
    const before = part.style.transitionProperty
    if (!properties) {
      part.style.transitionProperty = 'none'
    } else {
      const list = getComputedStyle(part)
        .transitionProperty.split(',')
        .map((name) => name.trim())
      part.style.transitionProperty = list.includes('all')
        ? 'none'
        : transitionsWithout(list, properties).join(', ')
    }
    return () => {
      part.style.transitionProperty = before
    }
  })
  change()

  for (const one of elements) commitStyles(one)
  for (const release of held) release()
}

function isList<T>(value: T | readonly T[]): value is readonly T[] {
  return Array.isArray(value)
}

export function transitionsWithout(
  list: readonly string[],
  properties: readonly string[],
): string[] {
  return list.map((name) => (properties.includes(name) ? '--held' : name))
}

export function followSize(
  surface: HTMLElement,
  inner: HTMLElement,
  size: Size,
  {
    moving,
    settled,
    instant,
  }: {
    moving?: (from: number, to: number) => ((start: boolean) => void) | undefined
    settled?: () => void

    instant?: () => boolean
  } = {},
): () => void {

  const measure = () =>
    size === 'height' ? inner.offsetHeight : inner.getBoundingClientRect().width
  const sides =
    size === 'height'
      ? (['borderTopWidth', 'borderBottomWidth', 'paddingTop', 'paddingBottom'] as const)
      : (['borderLeftWidth', 'borderRightWidth', 'paddingLeft', 'paddingRight'] as const)

  const outer = (inside: number) => {
    const style = getComputedStyle(surface)
    const chrome =
      style.boxSizing === 'border-box'
        ? sides
            .map((side) => Number.parseFloat(style[side]) || 0)
            .reduce((sum, value) => sum + value, 0)
        : 0
    const limit = size === 'height' ? style.maxHeight : style.maxWidth
    const max = limit.endsWith('px') ? Number.parseFloat(limit) : Infinity
    return Math.min(inside + chrome, max)
  }
  let last = measure()

  let hidden = false
  const observer = new ResizeObserver(() => {
    if (!inner.checkVisibility()) {
      if (hidden) return
      hidden = true
      startRun(surface)
      surface.style[size] = ''
      return
    }
    const inside = measure()
    if (hidden) {
      hidden = false
      last = inside
      settled?.()
      return
    }
    if (inside === last) return
    if (instant?.()) {
      last = inside

      startRun(surface)
      surface.style[size] = ''
      settled?.()
      return
    }
    const running = runningTransitions(surface, { property: size }).length > 0
    const from = sizeNow(surface, size, outer(last))
    const to = outer(inside)
    last = inside
    if (!running && Math.abs(to - from) < 0.5) return
    void animateSize(surface, size, from, to, {
      alongside: moving?.(from, to),
    }).then((latest) => {
      if (!latest) return
      surface.style[size] = ''
      settled?.()
    })
  })
  observer.observe(inner)
  return () => observer.disconnect()
}

export function followHeight(
  surface: HTMLElement,
  inner: HTMLElement,
  options?: Parameters<typeof followSize>[3],
): () => void {
  return followSize(surface, inner, 'height', options)
}

export function inertCopy(
  element: HTMLElement,
  style?: Partial<CSSStyleDeclaration>,
): HTMLElement {
  const copy = element.cloneNode(true) as HTMLElement
  for (const node of [copy, ...copy.querySelectorAll('[id]')]) node.removeAttribute('id')
  copy.setAttribute('aria-hidden', 'true')
  copy.inert = true
  Object.assign(
    copy.style,
    { position: 'absolute', margin: '0', pointerEvents: 'none' },
    style,
  )
  return copy
}

const holds = new WeakMap<HTMLElement, { frame: number; holders: number }>()

export function holdResizing(element: HTMLElement) {
  const shared = holds.get(element) ?? { frame: 0, holders: 0 }
  holds.set(element, shared)
  shared.holders += 1
  let stopped = false
  return {
    hold() {
      element.dataset.resizing = ''
      cancelAnimationFrame(shared.frame)

      shared.frame = requestAnimationFrame(() => {
        shared.frame = requestAnimationFrame(() => delete element.dataset.resizing)
      })
    },
    stop() {
      if (stopped) return
      stopped = true
      shared.holders -= 1
      if (shared.holders > 0) return
      cancelAnimationFrame(shared.frame)
      delete element.dataset.resizing
      holds.delete(element)
    },
  }
}

export function markResizing(element: HTMLElement | null) {
  if (!element) return
  const resizing = holdResizing(element)
  const observer = new ResizeObserver(() => resizing.hold())
  observer.observe(element)
  return () => {
    observer.disconnect()
    resizing.stop()
  }
}

export const collapseClassName =
  'h-(--collapse-height) transition-[height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] *:transition-opacity *:duration-[var(--motion-enter-duration,500ms)] *:ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-ending-style:h-0 data-ending-style:*:opacity-0 data-ending-style:*:duration-[var(--motion-exit-duration,400ms)] data-ending-style:*:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-starting-style:h-0 data-starting-style:*:opacity-0 data-instant:transition-none data-instant:*:transition-none motion-reduce:transition-none'

export const collapseGapClassNames = {
  none: '',
  before: 'pt-[var(--surface-gap,1rem)]',
  after: 'pb-[var(--surface-gap,1rem)]',
} as const

export type CollapseGap = keyof typeof collapseGapClassNames

export function widthsChanged(from: readonly number[], to: readonly number[]): boolean {
  return (
    from.length !== to.length ||
    from.some((width, index) => Math.abs(width - to[index]) >= 0.5)
  )
}

export function columnCells(table: HTMLTableElement) {
  return [...((table.tHead?.rows[0] ?? table.rows[0])?.cells ?? [])]
}

export function columnWidths(table: HTMLTableElement) {
  return columnCells(table).map((cell) => cell.getBoundingClientRect().width)
}

export function spanWidths(widths: readonly number[], spans: readonly number[]) {
  let column = 0
  return spans.map((span) => {
    const width = widths.slice(column, column + span).reduce((sum, next) => sum + next, 0)
    column += span
    return width
  })
}

export function followColumns(table: HTMLTableElement): () => void {
  const widths = (row: HTMLTableCellElement[]) =>
    row.map((cell) => cell.getBoundingClientRect().width)
  const sum = (list: number[]) => list.reduce((total, next) => total + next, 0)
  const hold = (width: number | null) => {
    table.style.tableLayout = width === null ? '' : 'fixed'
    table.style.width = width === null ? '' : `${width}px`
    table.toggleAttribute('data-columns-moving', width !== null)
  }

  let last = widths(columnCells(table))
  const sizes = new ResizeObserver(() => {
    if (!table.hasAttribute('data-columns-moving')) last = widths(columnCells(table))
  })
  const watch = () => {
    sizes.disconnect()
    for (const cell of columnCells(table)) sizes.observe(cell)
  }
  const changes = new MutationObserver((records) => {

    const rows = records.some(
      (record) =>
        record.target === table || record.target instanceof HTMLTableSectionElement,
    )
    if (!rows) return
    const row = columnCells(table)
    if (row.length !== last.length) {
      last = widths(row)
      watch()
      return
    }
    const from = row.map((cell, index) => sizeNow(cell, 'width', last[index]))
    hold(null)
    for (const cell of row) cell.style.width = ''
    const to = widths(row)
    last = to
    if (!widthsChanged(from, to)) return
    const latest = startRun(table)

    hold(Math.min(sum(from), sum(to)))
    const moves = row.map((cell, index) =>
      animateSize(cell, 'width', from[index], to[index]),
    )
    void Promise.all(moves).then(() => {
      if (!latest()) return
      for (const cell of row) cell.style.width = ''
      hold(null)
    })
  })
  watch()
  changes.observe(table, { childList: true, subtree: true })
  return () => {
    changes.disconnect()
    sizes.disconnect()
  }
}

export function followPanelContent(
  panel: HTMLElement,
  content: HTMLElement,
  variable: string,
): () => void {
  const write = (value: string) => panel.style.setProperty(variable, value)

  let last: { width: number; height: number } | null = null
  const observer = new ResizeObserver(([entry]) => {
    const [{ inlineSize: width, blockSize: height }] = entry.borderBoxSize
    const previous = last
    if (!previous || Math.abs(previous.width - width) >= 0.5) {
      last = { width, height }
      return
    }
    if (Math.abs(previous.height - height) < 0.5) return
    last = { width, height }
    const open =
      panel.hasAttribute('data-open') && !panel.hasAttribute('data-starting-style')
    if (!open) return
    if (runningTransitions(content, { property: 'height', subtree: true }).length > 0) {

      startRun(panel)
      write('auto')
      return
    }

    const style = getComputedStyle(panel)
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
    const target = height + padding
    void animateSize(
      panel,
      'height',
      sizeNow(panel, 'height', previous.height + padding),
      target,
      {
        write,
      },
    ).then((latest) => {

      if (!latest || !panel.hasAttribute('data-open')) return
      if (panel.style.getPropertyValue(variable) === `${target}px`) write('auto')
    })
  })
  observer.observe(content)
  return () => observer.disconnect()
}

const componentIds = new WeakMap<object, number>()
let componentCount = 0

const LAZY = Symbol.for('react.lazy')

function typeName(type: unknown): string {
  if (typeof type === 'string') return type
  if (typeof type !== 'function' && (typeof type !== 'object' || type === null)) return ''

  if ((type as { $$typeof?: symbol }).$$typeof === LAZY) return ''

  let id = componentIds.get(type)
  if (id === undefined) {
    id = componentCount
    componentCount += 1
    componentIds.set(type, id)
  }
  return `#${id}`
}

const KEY_DEPTH = 8

function contentKey(value: unknown, depth = 0): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value === true) return 'true'
  if (typeof value !== 'object' || value === null || depth > KEY_DEPTH) return ''
  if (Array.isArray(value)) {
    return value.map((item) => contentKey(item, depth + 1)).join('')
  }
  if (isValidElement(value)) {
    const props = contentKey(value.props, depth + 1)
    return `<${typeName(value.type)} ${value.key ?? ''} ${props}>`
  }
  if (Object.getPrototypeOf(value) !== Object.prototype) return ''
  return Object.entries(value)
    .filter(([name]) => name !== 'className' && name !== 'style')
    .map(([name, item]) => `${name}=${contentKey(item, depth + 1)}`)
    .join(' ')
}

function flattenChildren(children: ReactNode, prefix = ''): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return [child]
    const key = `${prefix}${child.key ?? ''}`
    if (child.type === Fragment) {
      return flattenChildren((child.props as { children?: ReactNode }).children, key)
    }
    return prefix ? [cloneElement(child, { key })] : [child]
  })
}

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

function graphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), (part) => part.segment)
}

function seam(from: string, to: string) {
  const a = graphemes(from)
  const b = graphemes(to)
  const shortest = Math.min(a.length, b.length)
  let start = 0
  while (start < shortest && a[start] === b[start]) start += 1
  let end = 0
  while (end < shortest - start && a[a.length - 1 - end] === b[b.length - 1 - end]) {
    end += 1
  }
  return {
    prefix: b.slice(0, start).join(''),
    suffix: b.slice(b.length - end).join(''),
    was: a.slice(start, a.length - end).join(''),
    now: b.slice(start, b.length - end).join(''),
  }
}

function fullPixels(width: number): number {
  return Math.ceil(width * 64 - 1e-6) / 64
}

function layoutWidth(element: HTMLElement): number {
  return Number.parseFloat(getComputedStyle(element).width) || 0
}

function releaseWidth(element: HTMLElement) {
  element.style.width = ''
  element.style.removeProperty('--swap-width')
  element.style.removeProperty('--swap-shrink')
  delete element.dataset.resizing
}

function animateWidth(element: HTMLElement, from: number, to: number) {
  void animateSize(element, 'width', from, to, {
    alongside: (start) => {
      if (!start) return
      element.style.setProperty('--swap-width', `${fullPixels(to)}px`)
      element.style.setProperty('--swap-shrink', '0')
      element.dataset.resizing = ''
    },
  }).then((latest) => {
    if (latest) releaseWidth(element)
  })
}

function useLastWidth(ref: RefObject<HTMLElement | null>) {
  const last = useRef<number | null>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      last.current = entry.borderBoxSize[0].inlineSize
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return last
}

function useLastHeight(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const last = useRef<number | null>(null)
  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    const observer = new ResizeObserver(([entry]) => {
      last.current = entry.borderBoxSize[0].blockSize
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, enabled])
  return last
}

function useSettled(
  ref: RefObject<HTMLElement | null>,

  pending: string,
  done: () => void,
) {
  const doneRef = useRef(done)
  useEffect(() => {
    doneRef.current = done
  })
  useEffect(() => {
    const element = ref.current
    if (!pending || !element) return
    let cancelled = false

    void transitionsSettled(element, { subtree: true }).then(() => {
      if (!cancelled) doneRef.current()
    })
    return () => {
      cancelled = true
    }
  }, [ref, pending])
}

const swapItemMotion =
  'transition-[opacity,translate] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-[phase=out]:opacity-0 data-[phase=out]:duration-[var(--motion-exit-duration,400ms)] data-[phase=out]:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-fresh:starting:opacity-0 data-[phase=out]:starting:opacity-100 motion-reduce:data-[phase=out]:transition-none'

const swapWait =
  'motion-safe:data-[phase=in]:not-data-returned:delay-[calc(var(--motion-exit-duration,400ms)*0.2)]'

const swapWaitLonger =
  'motion-safe:data-[phase=in]:not-data-returned:delay-[calc(var(--motion-exit-duration,400ms)*0.6)]'

const swapZoom =
  'data-[depth=far]:data-[phase=out]:scale-(--swap-zoom,0.92) data-[depth=near]:data-[phase=out]:scale-[calc(1/var(--swap-zoom,0.92))] data-fresh:data-[depth=far]:starting:scale-(--swap-zoom,0.92) data-fresh:data-[depth=near]:starting:scale-[calc(1/var(--swap-zoom,0.92))] motion-reduce:[--swap-zoom:1]'

const swapRoll =
  'data-[phase=out]:translate-y-[calc(var(--swap-roll,var(--swap-default-roll))*-1)] data-back:data-[phase=out]:translate-y-(--swap-roll,var(--swap-default-roll)) data-fresh:starting:translate-y-(--swap-roll,var(--swap-default-roll)) motion-reduce:[--swap-roll:0px]'

const swapSlide =
  '[--swap-dir:1] rtl:[--swap-dir:-1] data-[side=start]:[--swap-side:-1] data-[side=end]:[--swap-side:1] data-[phase=out]:translate-x-[calc(var(--swap-slide,var(--swap-default-slide))*var(--swap-side)*var(--swap-dir))] data-fresh:starting:translate-x-[calc(var(--swap-slide,var(--swap-default-slide))*var(--swap-side)*var(--swap-dir))] motion-reduce:[--swap-slide:0px]'

const swapAlignment = {
  center: 'justify-center',
  start: 'justify-start',
  end: 'justify-end',
}

interface SwapItem {
  key: string
  node: ReactNode
  phase: 'in' | 'out'

  fresh: boolean

  back?: boolean

  side?: 1 | -1

  depth?: 'near' | 'far'

  returned?: boolean
}

function swapTo(
  items: readonly SwapItem[],
  key: string,
  node: ReactNode,

  trend?: 1 | -1,

  zoom?: 'in' | 'out',
): SwapItem[] {
  const returning = items.find((item) => item.key === key)
  const back = returning ? !returning.back : false
  const next = items.map((item): SwapItem => {
    if (item.key === key) return { ...item, phase: 'in', returned: true }
    const leaving = item.phase === 'in'
    const out: SwapItem = {
      ...item,
      phase: 'out',
      back: leaving ? back : item.back,
    }

    if (leaving && trend) out.side = trend === 1 ? -1 : 1
    else if (leaving) delete out.side

    if (leaving && zoom) out.depth = zoom === 'out' ? 'far' : 'near'
    else if (leaving) delete out.depth
    return out
  })
  if (!returning) {
    const fresh: SwapItem = { key, node, phase: 'in', fresh: true }
    if (trend) fresh.side = trend
    if (zoom) fresh.depth = zoom === 'out' ? 'near' : 'far'
    next.push(fresh)
  }
  return next
}

function dropLeft(items: readonly SwapItem[], left: readonly string[]): SwapItem[] {
  return items.filter((item) => item.phase === 'in' || !left.includes(item.key))
}

const SwapShowingContext = createContext(true)

function useSwapLeaving() {
  return !use(SwapShowingContext)
}

function SwapHeld({
  showing,
  wrap,
  children,
}: {
  showing: boolean
  wrap: boolean
  children: ReactNode
}) {
  const [held, setHeld] = useState(children)
  if (showing && held !== children) setHeld(children)
  return (
    <SwapShowingContext value={showing}>
      {heldParts(showing ? children : held, wrap)}
    </SwapShowingContext>
  )
}

function heldParts(children: ReactNode, wrap: boolean) {
  return flattenChildren(children).map((child, index) =>
    typeof child === 'string' || typeof child === 'number' ? (
      wrap ? (

        <span key={index} className='min-w-0'>
          {child}
        </span>
      ) : (

        <span key={index} data-cut className='min-w-0 truncate'>
          {child}
        </span>
      )
    ) : (
      child
    ),
  )
}

const swapIconClassName =
  'shrink-0 overflow-x-clip [--swap-default-roll:calc(var(--button-height,var(--control-height,2.25rem))*0.55)]'

function Swap({
  children,
  align = 'center',
  bleed = false,
  roll = false,
  slide,
  zoom,
  id: idProp,
  className,
  fill = false,
  block: blockProp = false,
  dock = false,
  wait = false,
}: {
  children?: ReactNode

  align?: keyof typeof swapAlignment

  bleed?: boolean

  roll?: boolean

  slide?: 1 | -1

  zoom?: 'in' | 'out'

  id?: string
  className?: string

  fill?: boolean

  block?: boolean

  dock?: boolean

  wait?: boolean
}) {
  const block = blockProp || dock
  const ref = useRef<HTMLSpanElement>(null)
  const refs = useMemo(() => mergeRefs(ref, markMounted), [])
  const id = idProp ?? contentKey(children)
  const [stored, setStored] = useState<{ id: string; items: SwapItem[] }>(() => ({
    id,
    items: [{ key: id, node: children, phase: 'in', fresh: false }],
  }))
  let { items } = stored
  if (stored.id !== id) {
    items = swapTo(items, id, children, slide, zoom)
    setStored({ id, items })
  }

  const leaving = items.filter((item) => item.phase === 'out').map((item) => item.key)
  useSettled(ref, leaving.length > 0 ? JSON.stringify(leaving) : '', () => {
    setStored((latest) => ({
      ...latest,
      items: dropLeft(latest.items, leaving),
    }))
  })

  const lastWidth = useLastWidth(ref)
  useLayoutEffect(() => {
    const element = ref.current
    const from = lastWidth.current
    if (!element || from === null || fill) return
    const padding = Number.parseFloat(getComputedStyle(element).paddingInlineStart) * 2
    for (const content of element.querySelectorAll<HTMLElement>(
      ':scope > [data-phase] > [data-slot=swap-content]',
    )) {
      const current = content.parentElement?.dataset.phase === 'in'

      if (current) content.style.maxWidth = ''
      else if (!content.style.maxWidth) {
        const held = Number.parseFloat(element.style.getPropertyValue('--swap-width'))
        const width = element.style.width && Number.isFinite(held) ? held : from
        content.style.maxWidth = `${Math.ceil(width - padding)}px`
      }
    }
    let to = 0
    withoutTransition(element, () => {
      releaseWidth(element)
      to = layoutWidth(element)
    })
    if (Math.abs(to - from) >= 0.5) animateWidth(element, from, to)
  }, [id, lastWidth, fill])

  const lastHeight = useLastHeight(ref, block)
  useLayoutEffect(() => {
    const element = ref.current
    const from = lastHeight.current
    if (!element || from === null || !block) return
    let to = 0

    withoutTransition(
      element,
      () => {
        element.style.height = ''
        to = element.offsetHeight
      },
      { properties: ['height'] },
    )
    if (Math.abs(to - from) < 0.5) return
    if (dock) {

      const content = element.querySelector<HTMLElement>(
        ':scope > [data-phase=in] > [data-slot=swap-content]',
      )
      if (!content) return
      withoutTransition(content, () => {
        content.style.transform = `translateY(${to - from}px)`
        content.getBoundingClientRect()
      })
      content.style.transform = ''

      const move = String(Number(element.dataset.docking ?? 0) + 1)
      element.dataset.docking = move
      void transitionsSettled(content, { property: 'transform' }).then(() => {
        if (element.dataset.docking === move) delete element.dataset.docking
      })
      return
    }

    element.dataset.resizingHeight = ''

    element.dataset.ownMove = ''
    void animateSize(element, 'height', from, to).then((latest) => {
      if (!latest) return
      element.style.height = ''
      delete element.dataset.resizingHeight
      delete element.dataset.ownMove
    })
  }, [id, lastHeight, block, dock])

  return (
    <span
      ref={refs}
      data-slot='swap'
      className={cn(

        'not-data-mounted:*:transition-none',

        '[--swap-shrink:initial] [--swap-width:initial]',
        fill ? 'flex w-full' : 'inline-flex',
        block && !dock
          ? 'transition-[width,height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] data-resizing-height:overflow-y-clip motion-reduce:transition-none'
          : 'transition-[width] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none',

        dock
          ? 'items-end data-docking:overflow-y-clip'
          : block
            ? 'items-start'
            : 'items-center',
        'relative min-w-0 [--swap-default-roll:0.75em] [--swap-default-slide:1rem]',
        bleed
          ? '-mx-(--swap-bleed) px-(--swap-bleed) [--swap-bleed:--spacing(2)] data-resizing:[mask-image:linear-gradient(to_right,transparent,black_var(--swap-bleed),black_calc(100%-var(--swap-bleed)),transparent)] data-resizing:[mask-repeat:repeat-y] data-resizing:[mask-clip:no-clip]'
          : '[--swap-bleed:0px]',
        swapAlignment[align],
        className,
      )}
    >
      {items.map((item) => {
        const current = item.key === id
        return (
          <span
            key={item.key}
            data-phase={item.phase}
            data-fresh={item.fresh ? '' : undefined}
            data-back={item.phase === 'out' && item.back ? '' : undefined}
            data-side={item.side ? (item.side === 1 ? 'end' : 'start') : undefined}
            data-depth={item.depth}
            data-returned={item.returned ? '' : undefined}
            data-own-move={item.phase === 'out' ? '' : undefined}
            aria-hidden={current ? undefined : true}

            inert={!current}
            className={cn(
              current
                ? fill
                  ? 'flex w-full min-w-0'
                  : 'inline-flex w-[calc(var(--swap-width)-var(--swap-bleed)*2)] min-w-0 shrink-[var(--swap-shrink,1)]'
                : dock
                  ? 'pointer-events-none absolute inset-x-0 bottom-0 flex items-end px-(--swap-bleed)'
                  : block
                    ? 'pointer-events-none absolute inset-x-0 top-0 flex items-start px-(--swap-bleed)'
                    : 'pointer-events-none absolute inset-0 flex items-center px-(--swap-bleed)',
              !current && swapAlignment[align],
              swapItemMotion,

              roll ? swapRoll : item.side ? swapSlide : swapWait,
              wait && swapWaitLonger,
              swapZoom,
            )}
          >
            <span
              data-slot='swap-content'
              className={cn(
                'inline-flex items-center gap-(--swap-gap)',
                fill ? 'w-full min-w-0' : current ? 'min-w-0' : 'w-max shrink-0',
                dock &&
                  'transition-transform duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none',
              )}
            >
              <SwapHeld showing={current} wrap={block}>
                {current ? children : item.node}
              </SwapHeld>
            </span>
          </span>
        )
      })}
    </span>
  )
}

interface SwapTextPart {
  key: number
  text: string
  phase: 'in' | 'out'

  fresh: boolean

  seeded: boolean
}

interface SwapTextView {
  text: string
  prefix: string
  suffix: string
  parts: SwapTextPart[]
  next: number
}

function nextView(view: SwapTextView, text: string): SwapTextView {
  const { prefix, suffix, was, now } = seam(view.text, text)

  if (prefix === view.prefix && suffix === view.suffix && view.parts.length > 0) {
    const parts = view.parts.map((part): SwapTextPart => ({
      ...part,
      phase: part.text === now ? 'in' : 'out',
    }))
    if (parts.some((part) => part.phase === 'in')) return { ...view, text, parts }
    parts.push({
      key: view.next,
      text: now,
      phase: 'in',
      fresh: true,
      seeded: false,
    })
    return { ...view, text, parts, next: view.next + 1 }
  }
  return {
    text,
    prefix,
    suffix,
    parts: [
      { key: view.next, text: was, phase: 'out', fresh: false, seeded: true },
      {
        key: view.next + 1,
        text: now,
        phase: 'in',
        fresh: true,
        seeded: false,
      },
    ],
    next: view.next + 2,
  }
}

const SwapTextTitleContext = createContext(true)

type SwapTextMove = { text: string; from: number; to: number }

function swapTextStack() {
  let lead: string | null = null
  let last: SwapTextMove | null = null
  return {

    join: (id: string) => {
      lead ??= id
    },
    leave: (id: string) => {
      if (lead === id) lead = null
    },

    move: (id: string, own: SwapTextMove): SwapTextMove => {
      if (lead === id) last = own
      return last?.text === own.text ? last : own
    },
  }
}

const SwapTextStackContext = createContext<ReturnType<typeof swapTextStack> | null>(null)

function SwapTextStack({ children }: { children: ReactNode }) {
  const [stack] = useState(swapTextStack)
  return <SwapTextStackContext value={stack}>{children}</SwapTextStackContext>
}

function currentPart(middle: Element | null): Element | null {
  return middle?.querySelector(':scope > [data-phase=in]') ?? null
}

function isTruncated(...elements: (Element | null | undefined)[]): boolean {
  return elements.some((element) => element && element.scrollWidth > element.clientWidth)
}

function SwapText({ text, className }: { text: string; className?: string }) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const prefixRef = useRef<HTMLSpanElement>(null)
  const middleRef = useRef<HTMLSpanElement>(null)
  const suffixRef = useRef<HTMLSpanElement>(null)
  const [stored, setStored] = useState<SwapTextView>(() => ({
    text,
    prefix: text,
    suffix: '',
    parts: [],
    next: 0,
  }))
  let view = stored
  if (stored.text !== text) {
    view = nextView(stored, text)
    setStored(view)
  }
  const split = view.parts.length > 0

  useSettled(middleRef, split ? text : '', () => {
    const truncated = isTruncated(prefixRef.current, currentPart(middleRef.current))
    setStored((latest) => {
      if (latest.text !== text) return latest
      return truncated
        ? { ...latest, prefix: text, suffix: '', parts: [] }
        : {
            ...latest,
            parts: latest.parts.filter((part) => part.phase === 'in'),
          }
    })
  })

  const [truncated, setTruncated] = useState(false)
  const titled = use(SwapTextTitleContext)
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new ResizeObserver(() => {
      setTruncated(isTruncated(prefixRef.current, currentPart(middleRef.current)))
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [view])

  const self = useId()
  const stack = use(SwapTextStackContext)
  useLayoutEffect(() => {
    if (!stack) return
    stack.join(self)
    return () => stack.leave(self)
  }, [stack, self])

  const lastWidth = useLastWidth(rootRef)
  useLayoutEffect(() => {
    const middle = middleRef.current
    const total = lastWidth.current
    if (!middle || !prefixRef.current || !suffixRef.current || total === null) return
    const [prefix, suffix] = [prefixRef.current, suffixRef.current]
    let to = 0
    let from = 0
    withoutTransition(middle, () => {
      releaseWidth(middle)
      to = layoutWidth(middle)
      from = Math.max(0, total - layoutWidth(prefix) - layoutWidth(suffix))
    })
    if (stack) ({ from, to } = stack.move(self, { text, from, to }))
    if (Math.abs(to - from) >= 0.5) animateWidth(middle, from, to)
  }, [text, lastWidth, stack, self])

  return (
    <span
      ref={rootRef}

      dir='auto'
      data-slot='swap-text'
      title={truncated && titled ? text : undefined}
      data-cut={truncated ? 'cut' : 'whole'}
      className={cn('inline-flex min-w-0 items-center whitespace-pre', className)}
    >
      {/* Read as one piece of text: the pieces below would be read with a space at each seam. */}
      {split ? <span className='sr-only'>{text}</span> : null}
      <span
        ref={prefixRef}
        aria-hidden={split || undefined}
        className={cn('overflow-hidden text-ellipsis', split ? 'shrink-0' : 'min-w-0')}
      >
        {view.prefix}
      </span>
      <span
        ref={middleRef}
        aria-hidden={split || undefined}
        className='relative inline-flex min-w-0 self-stretch overflow-x-clip transition-[width] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none'
      >
        {view.parts.map((part) => (
          <span
            key={part.key}
            data-phase={part.phase}
            data-fresh={part.fresh ? '' : undefined}
            data-seeded={part.seeded ? '' : undefined}
            className={cn(
              part.phase === 'in'
                ? 'w-[var(--swap-width,auto)] min-w-0 shrink-[var(--swap-shrink,1)] overflow-hidden text-ellipsis'
                : 'pointer-events-none absolute inset-y-0 start-0 flex items-center',
              swapItemMotion,
              swapWait,
              'data-seeded:starting:opacity-100',
            )}
          >
            {part.text}
          </span>
        ))}
      </span>
      <span ref={suffixRef} aria-hidden={split || undefined} className='shrink-0'>
        {view.suffix}
      </span>
    </span>
  )
}

function SwapIcon({
  on,
  onIcon,
  slot,
  clip = false,
  children,
}: {
  on: boolean
  onIcon: ReactNode

  slot?: string

  clip?: boolean
  children: ReactNode
}) {
  return (
    <Swap roll className={cn(swapIconClassName, clip && 'overflow-y-clip')}>
      <span key={on ? 'on' : 'off'} data-slot={slot} className='flex'>
        {on ? onIcon : children}
      </span>
    </Swap>
  )
}

function useSwapFocus(root: RefObject<HTMLElement | null>, key: unknown) {

  const moving = useRef<boolean | null>(null)
  useLayoutEffect(() => {
    const asked = moving.current
    moving.current = null
    const active = document.activeElement
    const leaving =
      active !== null &&
      (root.current?.contains(active) ?? false) &&
      active.closest('[inert]') !== null
    if (!(asked ?? leaving)) return
    const targets = root.current?.querySelectorAll<HTMLElement>('[data-focus-target]')
    Array.from(targets ?? [])
      .find((target) => !target.closest('[inert]'))

      ?.focus({ preventScroll: true })
  }, [key, root])
  return useCallback(
    (follow?: boolean) => {
      moving.current = follow ?? root.current?.contains(document.activeElement) ?? false
    },
    [root],
  )
}

export { SwapTextStack, swapTextStack, SwapTextTitleContext, contentKey, fullPixels, dropLeft, flattenChildren, graphemes, nextView, seam, Swap, SwapIcon, swapIconClassName, swapTo, SwapText, useSwapFocus, useSwapLeaving }
export type { SwapItem, SwapTextView }

const badgeVariants = cva(

  "inline-flex h-5 max-w-full min-w-5 shrink-0 items-center justify-center gap-1 overflow-hidden rounded-[var(--control-radius-xs,min(var(--radius-md),_8px))] border px-[calc(var(--control-padding,0.625rem)*0.6)] text-xs leading-none font-medium whitespace-nowrap tabular-nums transition-[color,background-color,border-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
  {
    variants: {

      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground [a]:hover:bg-primary/80',

        secondary: 'border-transparent bg-current/8 [a]:hover:bg-current/14',
        outline: 'border-current/20 [a]:hover:bg-current/8',

        destructive:
          'border-transparent bg-destructive/10 text-[color-mix(in_oklch,var(--destructive),var(--foreground)_20%)] focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20 dark:[a]:hover:bg-destructive/30',

        success:
          'border-transparent bg-[oklch(0.58_0.14_152)]/10 dark:bg-[oklch(0.72_0.16_152)]/10 text-[oklch(0.46_0.11_152)] dark:text-[oklch(0.8_0.13_152)] focus-visible:ring-[oklch(0.58_0.14_152)]/20 dark:focus-visible:ring-[oklch(0.72_0.16_152)]/20 dark:bg-[oklch(0.58_0.14_152)]/20 dark:dark:bg-[oklch(0.72_0.16_152)]/20 dark:focus-visible:ring-[oklch(0.58_0.14_152)]/40 dark:dark:focus-visible:ring-[oklch(0.72_0.16_152)]/40 [a]:hover:bg-success/20 dark:[a]:hover:bg-success/30',
        warning:
          'border-transparent bg-[oklch(0.8_0.15_75)]/10 dark:bg-[oklch(0.8_0.15_75)]/10 text-[oklch(0.54_0.155_45)] dark:text-[oklch(0.86_0.12_80)] focus-visible:ring-[oklch(0.8_0.15_75)]/20 dark:focus-visible:ring-[oklch(0.8_0.15_75)]/20 dark:bg-[oklch(0.8_0.15_75)]/20 dark:dark:bg-[oklch(0.8_0.15_75)]/20 dark:focus-visible:ring-[oklch(0.8_0.15_75)]/40 dark:dark:focus-visible:ring-[oklch(0.8_0.15_75)]/40 [a]:hover:bg-warning/20 dark:[a]:hover:bg-warning/30',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Badge({
  className,
  variant,
  render,
  children,
  ...props
}: Omit<PartProps<'span'>, 'className' | 'children'> & {
  className?: string
  children?: ReactNode
} & VariantProps<typeof badgeVariants>) {
  return renderElement(
    'span',
    mergeProps(
      {
        'data-slot': 'badge',
        'data-variant': variant ?? 'default',
        className: cn(badgeVariants({ variant }), className),
        children: <Label>{children}</Label>,
      },
      props,
    ),
    render,
  )
}

function Label({ children }: { children: ReactNode }) {
  const parts = flattenChildren(children)
  if (parts.length === 0) return children
  if (parts.every((part) => typeof part === 'string' || typeof part === 'number'))
    return <SwapText text={parts.join('')} />
  return <Swap className='[--swap-gap:--spacing(1)]'>{parts}</Swap>
}

export { Badge, badgeVariants }

function Spinner({ className, ...props }: ComponentProps<'svg'>) {
  return (
    <svg
      data-slot='spinner'
      role='img'
      aria-label='Loading'
      viewBox='0 0 16 16'
      fill='none'

      className={cn('h-4 w-4 animate-spin motion-reduce:animate-pulse', className)}
      {...props}
    >
      <circle
        cx='8'
        cy='8'
        r='6'
        stroke='currentColor'
        strokeOpacity='0.25'
        strokeWidth='2'
      />
      <path
        d='M14 8a6 6 0 0 0-6-6'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
      />
    </svg>
  )
}

const SPINNER_DELAY_MS = 200
const SPINNER_MIN_MS = 300

type SpinnerState = { phase: 'hidden' } | { phase: 'shown'; since: number }

function spinnerWait(state: SpinnerState, loading: boolean, now: number): number | null {
  if (state.phase === 'hidden') return loading ? SPINNER_DELAY_MS : null
  return loading ? null : Math.max(0, SPINNER_MIN_MS - (now - state.since))
}

function useSpinner(loading: boolean): boolean {
  const [state, setState] = useState<SpinnerState>(() =>
    loading ? { phase: 'shown', since: performance.now() } : { phase: 'hidden' },
  )
  useEffect(() => {
    const wait = spinnerWait(state, loading, performance.now())
    if (wait === null) return
    const timeout = setTimeout(() => {
      setState(
        loading ? { phase: 'shown', since: performance.now() } : { phase: 'hidden' },
      )
    }, wait)
    return () => clearTimeout(timeout)
  }, [loading, state])
  return state.phase === 'shown'
}

export { Spinner, spinnerWait, useSpinner }

const buttonVariants = cva(

  "group/button relative inline-flex max-w-full shrink-0 touch-manipulation items-center justify-center gap-(--button-gap) overflow-clip rounded-[var(--control-radius,var(--radius-md))] border bg-clip-padding text-sm font-medium whitespace-nowrap select-none transition-[color,background-color,border-color,box-shadow,opacity,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden active:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:active:not-data-disabled:not-aria-[haspopup]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_var(--button-press-depth,1))] data-disabled:not-aria-disabled:pointer-events-none data-disabled:not-data-pending:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-offset-1 forced-colors:aria-invalid:outline-dashed dark:aria-invalid:border-destructive/70 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {

      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground not-data-disabled:hover:bg-primary/80',
        outline:
          'border-border bg-background shadow-xs not-data-disabled:hover:bg-muted not-data-disabled:hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:not-data-disabled:hover:bg-input/50',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground not-data-disabled:hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',

        ghost:
          'border-transparent not-data-disabled:hover:bg-foreground/5 not-data-disabled:hover:text-foreground aria-expanded:bg-foreground/5 aria-expanded:text-foreground dark:not-data-disabled:hover:bg-foreground/8 dark:aria-expanded:bg-foreground/8',

        destructive:
          'border-transparent bg-destructive/10 text-[color-mix(in_oklch,var(--destructive),var(--foreground)_20%)] not-data-disabled:hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:not-data-disabled:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
        link: 'border-transparent text-primary underline-offset-4 not-data-disabled:hover:underline',

        quiet:
          'border-transparent font-normal text-muted-foreground underline-offset-4 not-data-disabled:hover:text-foreground not-data-disabled:hover:underline',
      },

      size: {
        default:
          'h-(--button-height) [--button-height:var(--control-height,2.25rem)] px-[var(--control-padding,0.625rem)] [--button-gap:--spacing(1.5)]',

        xs: "h-(--button-height) [--button-height:var(--control-height-xs,1.5rem)] rounded-[var(--control-radius-xs,min(var(--radius-md),_8px))] px-[calc(var(--control-padding,0.625rem)*0.8)] text-xs [--button-gap:--spacing(1)] [&_svg:not([class*='size-'])]:size-3.5",
        sm: 'h-(--button-height) [--button-height:var(--control-height-sm,2rem)] rounded-[var(--control-radius-sm,min(var(--radius-md),_10px))] px-[var(--control-padding,0.625rem)] [--button-gap:--spacing(1)]',
        lg: 'h-(--button-height) [--button-height:var(--control-height-lg,2.5rem)] px-[var(--control-padding,0.625rem)] [--button-gap:--spacing(1.5)]',
        icon: 'size-(--button-height) [--button-height:var(--control-height,2.25rem)] [--button-press-depth:2.5]',
        'icon-xs':
          "size-(--button-height) [--button-height:var(--control-height-xs,1.5rem)] rounded-[var(--control-radius-xs,min(var(--radius-md),_8px))] [--button-press-depth:2.5] [&_svg:not([class*='size-'])]:size-3.5",
        'icon-sm':
          'size-(--button-height) [--button-height:var(--control-height-sm,2rem)] rounded-[var(--control-radius-sm,min(var(--radius-md),_10px))] [--button-press-depth:2.5]',
        'icon-lg':
          'size-(--button-height) [--button-height:var(--control-height-lg,2.5rem)] [--button-press-depth:2.5]',
      },

      floating: { true: 'shadow-md', false: '' },
    },

    compoundVariants: [
      { variant: 'quiet', className: '-mx-1 h-auto min-h-6 px-1' },

      { variant: 'outline', floating: true, className: 'dark:bg-background' },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
      floating: false,
    },
  },
)

function ButtonSlot({ side, children }: { side: 'start' | 'end'; children: ReactNode }) {
  return (
    <Swap align={side} roll className={swapIconClassName}>
      {children ? (
        <span
          className={cn(
            'flex',
            side === 'start' ? 'pe-(--button-gap)' : 'ps-(--button-gap)',
          )}
        >
          {children}
        </span>
      ) : null}
    </Swap>
  )
}

function isIcon(node: ReactNode, place: 'inline-start' | 'inline-end'): boolean {
  return (
    isValidElement(node) && (node.props as Record<string, unknown>)['data-icon'] === place
  )
}

function ButtonContent({
  iconOnly,
  busy,
  children,
}: {
  iconOnly: boolean
  busy: boolean
  children: ReactNode
}) {
  const spinning = useSpinner(busy)

  if (iconOnly) {
    return (
      <Swap roll className={swapIconClassName}>
        {spinning ? <Spinner /> : children}
      </Swap>
    )
  }
  const parts = flattenChildren(children)
  const last = parts.length - 1
  const start = isIcon(parts[0], 'inline-start') ? parts[0] : null
  const end = last > 0 && isIcon(parts[last], 'inline-end') ? parts[last] : null
  const label = parts.slice(start ? 1 : 0, end ? last : undefined)
  return (
    <>
      <ButtonSlot side='start'>{spinning ? <Spinner /> : start}</ButtonSlot>
      {label.every((part) => typeof part === 'string' || typeof part === 'number') ? (
        <SwapText text={label.join('')} />
      ) : (
        <Swap bleed className='[--swap-gap:var(--button-gap)]'>
          {label}
        </Swap>
      )}
      <ButtonSlot side='end'>{end}</ButtonSlot>
    </>
  )
}

function Button({
  className,
  variant = 'default',
  size = 'default',
  floating = false,
  loading = false,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: Omit<ComponentProps<typeof ButtonPrimitive>, 'className' | 'children'> & {
  className?: string
  children?: ReactNode
} & VariantProps<typeof buttonVariants> & {

    loading?: boolean
  }) {
  return (
    <ButtonPrimitive
      data-variant={variant}

      data-pending={loading ? '' : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled || loading}

      className={cn(buttonVariants({ variant, size, floating }), 'gap-0', className)}
      {...props}
    >
      {(state) => (
        <ButtonContent
          iconOnly={size?.startsWith('icon') ?? false}
          busy={loading || state.pending}
        >
          {children}
        </ButtonContent>
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }

export const placeholderFillClassName =
  'bg-foreground/8 dark:bg-foreground/12 forced-colors:bg-[GrayText]!'

export const placeholderInkClassName =
  'text-foreground/8 dark:text-foreground/12 forced-colors:text-[GrayText]!'

export const placeholderFrameClassName =
  'bg-foreground/4 dark:bg-foreground/6 forced-colors:outline forced-colors:-outline-offset-1 forced-colors:outline-[GrayText]'

export const placeholderBreatheClassName =
  'animate-[pulse_calc(var(--motion-layout-duration,650ms)*6)_ease-in-out_infinite]'

const shapeClassName = cn(
  'rounded-[var(--control-radius-capped,var(--radius-md))]',
  placeholderFillClassName,
  placeholderBreatheClassName,
)

function Skeleton({
  className,
  render,
  ...props
}: Omit<PartProps<'div'>, 'className'> & { className?: string }) {
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'skeleton',
        'aria-hidden': true,
        className: cn(shapeClassName, className),
      },
      props,
    ),
    render,
  )
}

function SkeletonText({
  className,
  lines = 1,
  render,
  ...props
}: Omit<PartProps<'span'>, 'className'> & {
  className?: string

  lines?: number
}) {
  return renderElement(
    'span',
    mergeProps(
      {
        'data-slot': 'skeleton-text',
        'aria-hidden': true,
        className: cn('flex max-w-full flex-col', className),
        children: Array.from({ length: lines }, (_, line) => (
          <span key={line} className='flex h-lh items-center'>
            {/* About as tall as the letters, so lines stand apart as text does. */}
            <span
              className={cn(
                'h-[0.8em] w-full',
                lines > 1 && line === lines - 1 && 'w-3/5',
                shapeClassName,
              )}
            />
          </span>
        )),
      },
      props,
    ),
    render,
  )
}

function SkeletonContent({
  loading,
  placeholder,
  children,
  ...props
}: Omit<PartProps<'div'>, 'className'> & {
  className?: string

  loading: boolean

  placeholder: ReactNode
}) {

  const empty = children == null || children === false
  const shown = useSpinner(loading) || (loading && empty)
  const [side, setSide] = useState(shown)

  const [leaving, setLeaving] = useState<boolean | null>(null)

  const [swapped, setSwapped] = useState(false)
  if (side !== shown) {
    setSide(shown)
    setLeaving(side)
    setSwapped(true)
  }
  const leavingRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = leavingRef.current
    if (leaving === null || element === null) return
    let current = true
    void transitionsSettled(element, { property: 'opacity' }).then(() => {
      if (current) setLeaving(null)
    })
    return () => {
      current = false
    }
  }, [leaving])
  const sides = leaving === null ? [shown] : [leaving, shown]
  return (

    <div data-slot='skeleton-content-stack' className='grid *:[grid-area:1/1] *:min-w-0'>
      {sides.map((isPlaceholder) => (
        <SkeletonContentSide

          key={isPlaceholder ? 'placeholder' : 'content'}
          sideRef={isPlaceholder === leaving ? leavingRef : undefined}
          placeholder={isPlaceholder}
          leaving={isPlaceholder === leaving}
          busy={loading || shown}
          fades={swapped}
          {...props}
        >
          {isPlaceholder ? placeholder : children}
        </SkeletonContentSide>
      ))}
    </div>
  )
}

function SkeletonContentSide({
  sideRef,
  placeholder,
  leaving,
  busy,
  fades,
  className,
  render,
  ...props
}: Omit<PartProps<'div'>, 'className'> & {
  className?: string
  sideRef: RefObject<HTMLDivElement | null> | undefined
  placeholder: boolean
  leaving: boolean
  busy: boolean
  fades: boolean
}) {
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'skeleton-content',
        ref: sideRef,
        'data-loading': placeholder ? '' : undefined,

        'aria-hidden': placeholder || leaving || undefined,
        'aria-busy': (busy && !leaving) || undefined,
        inert: leaving || undefined,
        className: cn(
          fades &&
            'transition-opacity duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] starting:opacity-0',
          leaving &&
            'pointer-events-none opacity-0 duration-[var(--motion-exit-duration,400ms)] ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
          className,
        ),
      },
      props,
    ),
    render,
  )
}

export { Skeleton, SkeletonContent, SkeletonText }

function Collapsible({
  className,
  ...props
}: Omit<ComponentProps<typeof CollapsiblePrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <CollapsiblePrimitive className={cn('flex min-w-0 flex-col', className)} {...props} />
  )
}

const collapsibleRowClassName =
  "flex w-full min-w-0 items-start gap-2 rounded-[var(--control-radius-capped,var(--radius-md))] px-[var(--control-padding,0.625rem)] py-[calc((var(--control-height,2.25rem)-1lh)/2)] text-start text-sm wrap-anywhere [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>svg]:mt-0.5"

const collapsibleNestedClassName =
  'before:bg-border forced-colors:before:bg-[CanvasText] relative flex min-w-0 flex-col gap-px pt-px ps-6 before:pointer-events-none before:absolute before:inset-y-0 before:w-px'

function CollapsibleIndicator({
  className,
  open,
}: {
  className?: string

  open?: boolean
}) {
  return (
    <ChevronRightIcon
      data-slot='collapsible-indicator'
      data-open={open ? '' : undefined}
      aria-hidden
      className={cn(
        'text-muted-foreground group-hover/collapsible-trigger:text-foreground group-data-disabled/collapsible-trigger:text-foreground/30 transition-[color,rotate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-fade-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1)),var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] group-data-open/collapsible-trigger:rotate-90 motion-reduce:transition-[color] motion-reduce:ease-[var(--motion-layout-fade-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] rtl:-scale-x-100 rtl:group-data-open/collapsible-trigger:-rotate-90 data-open:rotate-90 rtl:data-open:-rotate-90',
        className,
      )}
    />
  )
}

const collapsibleTriggerVariants = cva(
  cn(
    collapsibleRowClassName,
    'group/collapsible-trigger text-foreground focus-visible:ring-ring/50 data-disabled:text-foreground/40 transition-[color,background-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] focus-visible:ring-3 focus-visible:outline-hidden data-disabled:hover:bg-transparent',
  ),
  {
    variants: {
      variant: {
        default: 'hover:bg-muted font-medium',

        bar: 'hover:bg-muted/60 rounded-none font-medium focus-visible:ring-inset [&>[data-slot=collapsible-indicator]]:order-1',

        title: '-mx-1 w-fit max-w-full gap-1 px-1 py-0',
      },
      tone: {
        default: '',

        quiet:
          'text-muted-foreground hover:text-foreground font-normal focus-visible:ring-inset',
      },
    },
    defaultVariants: { variant: 'default', tone: 'default' },
  },
)

function CollapsibleTrigger({
  className,
  variant,
  tone,
  children,
  ...props
}: Omit<ComponentProps<typeof CollapsibleTriggerPrimitive>, 'className' | 'children'> & {
  className?: string
  children?: ComponentProps<'button'>['children']
} & VariantProps<typeof collapsibleTriggerVariants>) {
  return (
    <CollapsibleTriggerPrimitive
      className={cn(collapsibleTriggerVariants({ variant, tone }), className)}
      {...props}
    >
      <CollapsibleIndicator />
      {children}
    </CollapsibleTriggerPrimitive>
  )
}

function CollapsiblePanelContent(props: ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const inner = ref.current
    const panel = inner?.parentElement
    if (!inner || !panel) return
    return followPanelContent(panel, inner, '--collapsible-panel-height')
  }, [])

  return <div ref={ref} data-slot='collapsible-panel-content' {...props} />
}

const collapsiblePanelVariants = cva('min-w-0 wrap-break-word', {
  variants: {
    inset: {
      trigger:
        'pt-1 pe-(--collapsible-panel-end,var(--control-padding,0.625rem)) pb-[var(--row-padding,1rem)] ps-[var(--collapsible-panel-start,calc(var(--control-padding,0.625rem)+--spacing(6)))]',
      none: '',
    },
    gap: collapseGapClassNames,
  },
  defaultVariants: { inset: 'trigger', gap: 'none' },
})

function CollapsiblePanel({
  className,
  children,
  inset,
  gap,
  ...props
}: Omit<ComponentProps<typeof CollapsiblePanelPrimitive>, 'className' | 'children'> &
  VariantProps<typeof collapsiblePanelVariants> & {
    className?: string
    children?: ComponentProps<'div'>['children']
  }) {
  return (
    <CollapsiblePanelPrimitive

      className={cn(
        collapseClassName,
        'overflow-y-clip text-sm [--collapse-height:var(--collapsible-panel-height)]',
      )}
      {...props}
    >
      <CollapsiblePanelContent
        className={cn(collapsiblePanelVariants({ inset, gap }), className)}
      >
        {children}
      </CollapsiblePanelContent>
    </CollapsiblePanelPrimitive>
  )
}

export { Collapsible, CollapsibleTrigger, CollapsiblePanel, CollapsibleIndicator, collapsibleNestedClassName, collapsibleRowClassName }

const labelClassName =
  'flex items-center gap-2 text-sm leading-5 font-medium select-none group-data-disabled/field:opacity-50 peer-disabled:opacity-50 has-disabled:opacity-50'

function LabelKinoLabel({
  className,
  ...props
}: Omit<ComponentProps<typeof LabelPrimitive>, 'className'> & { className?: string }) {
  return <LabelPrimitive className={cn(labelClassName, className)} {...props} />
}

export { LabelKinoLabel, labelClassName }

export function settle<Value>(
  action: (() => Value | Promise<Value>) | undefined,
  finish: (ok: boolean, waited: boolean, reason?: unknown, value?: Value) => void,
) {
  let result: Value | Promise<Value> | undefined
  try {
    result = action?.()
  } catch (error) {
    finish(false, false, error)
    return
  }
  if (result instanceof Promise) {
    result.then(
      (value) => finish(true, true, undefined, value),
      (error: unknown) => finish(false, true, error),
    )
  } else finish(true, false, undefined, result)
}

export function useLatestRequest() {
  const run = useRef(0)
  return useMemo(
    () => ({
      request: <Value extends unknown>(action: () => Value | Promise<Value>) => {
        run.current += 1
        const mine = run.current
        return new Promise<{ ok: boolean; value?: Value } | null>((resolve) => {
          settle(action, (ok, _waited, _reason, value) =>
            resolve(run.current === mine ? { ok, value } : null),
          )
        })
      },

      drop: () => {
        run.current += 1
      },
    }),
    [],
  )
}

type FormValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>

type FormStatus = 'idle' | 'saving' | 'saved' | 'failed'

interface FormSubmission {
  status: FormStatus

  saved: { values: FormValues; count: number } | null

  revision: number

  problem: string | null

  formId: string

  formRef: RefObject<HTMLFormElement | null>

  reset: () => void
}

const FormSubmissionContext = createContext<FormSubmission | null>(null)

function useFormSubmission() {
  return useContext(FormSubmissionContext)
}

type FormErrors = Record<string, string | string[]>

function isFormErrors(value: unknown): value is FormErrors {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0 &&
    Object.values(value).every(
      (message) =>
        typeof message === 'string' ||
        (Array.isArray(message) && message.every((line) => typeof line === 'string')),
    )
  )
}

const FormErrorsContext = createContext<{
  errors: FormErrors | undefined
  clear: (name: string) => void
} | null>(null)

function messageOf(message: FormErrors[string] | undefined): string | null {
  const text = Array.isArray(message) ? message.join(' ') : message
  return text ? text : null
}

function firstProblem(
  errors: FormErrors,
  names: readonly string[],
  cleared: ReadonlySet<string>,
): string | null {
  for (const name of names)
    if (!cleared.has(name) && Object.hasOwn(errors, name)) {
      const message = messageOf(errors[name])
      if (message) return message
    }
  return null
}

function takesMany(form: HTMLFormElement, name: string) {
  const controls = [...form.elements].filter(
    (control) => control.getAttribute('name') === name,
  )
  if (
    controls.some((control) =>
      control.matches('select[multiple], input[multiple], [data-many]'),
    )
  )
    return true
  return controls.filter((control) => !control.matches('input[type=radio]')).length > 1
}

function formValues(form: HTMLFormElement, data = new FormData(form)): FormValues {
  const values: FormValues = {}
  for (const name of new Set(data.keys())) {
    const all = data.getAll(name)
    values[name] = all.length === 1 && !takesMany(form, name) ? all[0] : all
  }
  return values
}

function Form({
  onFormSubmit,
  onSubmit,
  errors,
  id: idProp,
  ref,
  children,
  ...props
}: ComponentProps<'form'> & {

  onFormSubmit?: (values: FormValues, event: SubmitEvent<HTMLFormElement>) => unknown

  errors?: FormErrors
}) {
  const [refused, setRefused] = useState<FormErrors | null>(null)

  const [order, setOrder] = useState<readonly string[]>([])
  const [cleared, setCleared] = useState<ReadonlySet<string>>(() => new Set())
  const [status, setStatus] = useState<FormStatus>('idle')
  const [saved, setSaved] = useState<FormSubmission['saved']>(null)
  const [revision, setRevision] = useState(0)
  const saving = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const ownId = useId()
  const formId = idProp ?? ownId
  const problem = refused ? firstProblem(refused, order, cleared) : null
  const submission = useMemo<FormSubmission>(
    () => ({
      status,
      problem,
      saved,
      revision,
      formId,
      formRef,
      reset: () => {
        setRefused(null)
        setRevision((last) => last + 1)
        setStatus('idle')
      },
    }),
    [status, problem, saved, revision, formId],
  )

  const [given, setGiven] = useState(errors)
  if (errors !== given) {
    setGiven(errors)
    setCleared(new Set())
  }
  const shown = refused ?? errors
  const fieldErrors = useMemo(
    () => ({
      errors: shown
        ? Object.fromEntries(Object.entries(shown).filter(([name]) => !cleared.has(name)))
        : undefined,
      clear: (name: string) =>
        setCleared((last) => (last.has(name) ? last : new Set(last).add(name))),
    }),
    [shown, cleared],
  )

  useEffect(() => {
    if (!refused) return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()
  }, [refused])

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    onSubmit?.(event)
    if (!onFormSubmit || event.defaultPrevented) return
    event.preventDefault()
    if (saving.current) return
    const values = formValues(event.currentTarget)
    saving.current = true
    setRefused(null)
    setCleared(new Set())
    setStatus('saving')
    settle(
      () => onFormSubmit(values, event),
      (ok, _waited, reason, result) => {
        saving.current = false
        if (ok && isFormErrors(result)) {

          setRefused({ ...result })
          setOrder(
            [...(formRef.current?.elements ?? [])].flatMap(
              (control) => control.getAttribute('name') ?? [],
            ),
          )
          setStatus('idle')
          return
        }
        setStatus(ok ? 'saved' : 'failed')
        if (ok) setSaved((last) => ({ values, count: (last?.count ?? 0) + 1 }))
        // The form shows that it failed; the reason still reaches the console and error tracking.
        else reportError(reason)
      },
    )
  }
  const refs = useMemo(() => mergeRefs(formRef, ref), [ref])

  return (
    <form data-slot='form' id={formId} ref={refs} onSubmit={submit} {...props}>
      <FormSubmissionContext value={submission}>
        <FormErrorsContext value={fieldErrors}>{children}</FormErrorsContext>
      </FormSubmissionContext>
    </form>
  )
}

const RefusedContext = createContext<string | null>(null)

function checkedControl(field: HTMLElement) {
  const own = (control: Element) => control.closest('[data-slot=field]') === field
  return (
    [
      ...field.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        '[data-field-check]',
      ),
    ].find(own) ??
    [
      ...field.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >('input:not([type=hidden]), select, textarea'),
    ].find(own)
  )
}

function sentValues(field: HTMLElement) {
  const own = (control: Element) => control.closest('[data-slot=field]') === field
  const check = [...field.querySelectorAll<HTMLInputElement>('[data-field-check]')].find(
    own,
  )
  if (check) return check.value === '' ? [] : [check.value]
  return [
    ...field.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([type=hidden]), select, textarea',
    ),
  ]
    .filter(own)
    .filter(
      (control) =>
        !(control instanceof HTMLInputElement) ||
        (control.type !== 'checkbox' && control.type !== 'radio') ||
        control.checked,
    )
    .map((control) => control.value)
}

function runCheck(
  field: HTMLElement,
  validate: (value: string, values: string[]) => string | null | undefined,
) {
  const control = checkedControl(field)
  if (!control) return
  const values = sentValues(field)
  control.setCustomValidity(
    control.dataset.fieldCheck || (validate(values[0] ?? '', values) ?? ''),
  )

  if (control.getAttribute('aria-invalid') !== 'true')
    control.setAttribute('aria-invalid', 'false')
}

function Field({
  className,
  name,
  invalid,
  validate,
  ref,
  ...props
}: Omit<ComponentProps<typeof FieldPrimitive>, 'className'> & {
  className?: string

  validate?: (value: string, values: string[]) => string | null | undefined
}) {
  const revision = useContext(FormSubmissionContext)?.revision ?? 0
  const formErrors = useContext(FormErrorsContext)
  const given = name ? formErrors?.errors?.[name] : undefined
  const refused = messageOf(given)

  const root = useRef<HTMLDivElement>(null)
  const check = useRef(validate)
  const clear = useRef(() => {})
  useLayoutEffect(() => {
    check.current = validate
    clear.current = () => {
      if (name && refused) formErrors?.clear(name)
    }
    if (root.current && validate) runCheck(root.current, validate)
  })

  useEffect(() => {
    const field = root.current
    if (!field) return undefined
    const onEdit = () => {
      clear.current()
      if (check.current) runCheck(field, check.current)
    }
    field.addEventListener('input', onEdit, true)
    field.addEventListener('change', onEdit, true)
    return () => {
      field.removeEventListener('input', onEdit, true)
      field.removeEventListener('change', onEdit, true)
    }
  }, [revision])
  const refs = useMemo(() => mergeRefs(root, ref), [ref])

  return (
    <RefusedContext value={refused}>
      <FieldPrimitive

        key={revision}
        ref={refs}
        name={name}
        invalid={refused ? true : invalid}
        className={cn(
          "group/field grid min-w-0 grid-cols-1 content-start [grid-template-areas:'label'_'control'_'detail'_'message']",
          className,
        )}
        {...props}
      />
    </RefusedContext>
  )
}

function FieldLabel({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldLabelPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldLabelPrimitive
      className={cn(labelClassName, 'w-fit pb-2 [grid-area:label]', className)}
      {...props}
    />
  )
}

function FieldDescription({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldDescriptionPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldDescriptionPrimitive
      className={cn(

        'text-muted-foreground self-start pt-1.5 text-xs leading-5 transition-[opacity,translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] [grid-area:message] group-[:not(:has([data-slot=field-error]:not([data-ending-style])))]/field:delay-[calc(var(--motion-exit-duration,400ms)*0.35)] group-has-[[data-slot=field-error]:not([data-ending-style])]/field:pointer-events-none group-has-[[data-slot=field-error]:not([data-ending-style])]/field:opacity-0 group-has-[[data-slot=field-error]:not([data-ending-style])]/field:duration-[calc(var(--motion-exit-duration,400ms)*0.5)] group-has-[[data-slot=field-message][data-measured]]/field:h-0 motion-safe:group-has-[[data-slot=field-error]:not([data-ending-style])]/field:-translate-y-(--field-message-roll,0.5rem)',
        className,
      )}
      {...props}
    />
  )
}

function trackMessageHeight(message: HTMLElement) {
  const field = message.parentElement
  if (!field) return undefined
  const measure = () => {
    const shown =
      message.querySelector<HTMLElement>(
        '[data-slot=field-error]:not([data-ending-style])',
      ) ?? field.querySelector<HTMLElement>(':scope > [data-slot=field-description]')
    message.style.height = `${shown?.scrollHeight ?? 0}px`
  }

  withoutTransition(message, () => {
    measure()
    message.dataset.measured = ''
  })

  const texts = {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['data-ending-style'],
  }
  const watch = () => {
    mutations.disconnect()
    mutations.observe(field, { childList: true })
    mutations.observe(message, texts)
    const description = field.querySelector(':scope > [data-slot=field-description]')
    if (description) mutations.observe(description, texts)
  }
  const mutations = new MutationObserver(() => {
    watch()
    measure()
  })
  watch()
  let width = field.offsetWidth
  const sizes = new ResizeObserver(() => {
    if (field.offsetWidth === width) return
    const laidOut = width > 0
    width = field.offsetWidth

    if (laidOut) measure()
    else withoutTransition(message, measure)
  })
  sizes.observe(field)
  return () => {
    mutations.disconnect()
    sizes.disconnect()
    delete message.dataset.measured
  }
}

const fieldErrorExitClassName =
  'text-destructive pt-1.5 transition-[opacity,translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] not-data-ending-style:delay-[calc(var(--motion-exit-duration,400ms)*0.35)] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--motion-exit-duration,400ms)*0.5)] motion-safe:data-ending-style:translate-y-(--field-message-roll,0.5rem)'

const fieldErrorClassName = cn(
  fieldErrorExitClassName,
  'group-data-mounted/field-message:starting:opacity-0 motion-safe:group-data-mounted/field-message:starting:translate-y-(--field-message-roll,0.5rem)',
)

function playExit(copy: HTMLElement, done: () => void) {
  const shown = [
    ...(copy.parentElement?.querySelectorAll('[data-slot=field-error]') ?? []),
  ].some(
    (error) =>
      error !== copy &&
      !error.hasAttribute('data-ending-style') &&
      error.textContent === copy.textContent,
  )
  if (shown) return done()

  commitStyles(copy)
  copy.style.removeProperty('opacity')
  copy.style.removeProperty('translate')
  copy.setAttribute('data-ending-style', '')
  if (copy.getAnimations().length === 0) done()
}

type ErrorLook = { text: string; opacity: string; translate: string }

function ShownError({
  ref,
  onLeave,
  ...props
}: ComponentProps<'div'> & { onLeave: (look: ErrorLook) => void }) {
  const own = useRef<HTMLDivElement>(null)
  const leave = useRef(onLeave)
  useLayoutEffect(() => {
    leave.current = onLeave
  })
  useLayoutEffect(() => {
    const element = own.current
    return () => {

      const style = element?.isConnected ? getComputedStyle(element) : null
      leave.current({
        text: element?.textContent ?? '',
        opacity: style?.opacity ?? '1',
        translate: style?.translate ?? 'none',
      })
    }
  }, [])
  const refs = useMemo(() => mergeRefs(own, ref), [ref])
  return <div ref={refs} {...props} />
}

function FieldError({
  className,
  children,
  match,
  ...props
}: Omit<ComponentProps<typeof FieldErrorPrimitive>, 'className'> & {

  className?: string
}) {
  const refused = useContext(RefusedContext)
  const text = refused ?? children

  const given = text != null && text !== false && text !== ''

  const [leaving, setLeaving] = useState<(ErrorLook & { key: number }) | null>(null)
  const leaves = useRef(0)

  const messageRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(
    () => (messageRef.current ? trackMessageHeight(messageRef.current) : undefined),
    [],
  )
  const lineRef = useMemo(() => mergeRefs(messageRef, markMounted), [])
  const leaveRef = useCallback((copy: HTMLDivElement | null) => {
    if (copy) playExit(copy, () => setLeaving(null))
  }, [])

  return (
    <div
      ref={lineRef}
      data-slot='field-message'

      aria-live='polite'
      className={cn(
        'group/field-message grid items-start overflow-hidden text-xs leading-5 transition-[height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] [grid-area:message] *:[grid-area:1/1] motion-reduce:transition-none',
        className,
      )}
    >
      {leaving ? (
        <div
          key={leaving.key}
          ref={leaveRef}
          aria-hidden
          data-slot='field-error'
          className={cn(fieldErrorExitClassName, 'pointer-events-none')}
          style={{ opacity: leaving.opacity, translate: leaving.translate }}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget) setLeaving(null)
          }}
        >
          {leaving.text}
        </div>
      ) : null}
      <FieldErrorPrimitive
        match={match ?? (given ? true : undefined)}
        className={fieldErrorClassName}
        render={(errorProps) => (
          <ShownError
            {...errorProps}
            onLeave={(look) => {

              if (!look.text || Number(look.opacity) < 0.05) return
              if (!messageRef.current?.isConnected) return
              leaves.current += 1
              setLeaving({ ...look, key: leaves.current })
            }}
          />
        )}
        {...props}

        {...(given ? { children: text } : {})}
      />
    </div>
  )
}

function FieldSet({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldSetPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldSetPrimitive
      className={cn(
        'm-0 flex min-w-0 flex-col gap-[var(--surface-gap,1rem)] border-0 p-0',
        className,
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldLegendPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldLegendPrimitive
      className={cn(
        'mb-1 text-base leading-6 font-medium data-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

function FieldGroup({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldGroupPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldGroupPrimitive
      className={cn('flex min-w-0 flex-col gap-[var(--surface-gap,1rem)]', className)}
      {...props}
    />
  )
}

export { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, Form, useFormSubmission }
export { firstProblem, formValues, isFormErrors }
export type { FormErrors, FormStatus, FormSubmission, FormValues }

export const choiceClassName =
  'relative inline-flex shrink-0 items-center outline-offset-2 after:absolute after:-inset-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden aria-invalid:ring-3 aria-invalid:ring-destructive/20 forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-dashed dark:aria-invalid:ring-destructive/40 data-disabled:pointer-events-none data-disabled:opacity-50'

const choiceBoxLookClassName =
  'size-4 shrink-0 justify-center border border-muted-foreground/80 bg-background shadow-xs dark:bg-input/30'

const choiceBoxBaseClassName = `${choiceBoxLookClassName} transition-[background-color,border-color,box-shadow,opacity,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] not-data-checked:not-data-indeterminate:not-data-disabled:not-data-readonly:not-aria-invalid:hover:border-muted-foreground not-data-checked:not-data-indeterminate:not-data-disabled:not-data-readonly:[[data-choice-card]:hover:not(:has([aria-invalid=true]))_&]:border-muted-foreground aria-invalid:border-destructive active:duration-[calc(var(--motion-press-duration,400ms)*0.4)] data-pressing:duration-[calc(var(--motion-press-duration,400ms)*0.4)] [label:active_&]:duration-[calc(var(--motion-press-duration,400ms)*0.4)] [[data-slot=field]:has(>[data-slot=field-label]:active)_&]:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:not-data-readonly:active:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:not-data-readonly:data-pressing:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:[label:active:not(:has([data-disabled],[data-readonly]))_&]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:[[data-slot=field]:has(>[data-slot=field-label]:active):not(:has([data-disabled],[data-readonly]))_&]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)]`

export const choiceBoxClassName = `${choiceBoxBaseClassName} focus-visible:border-ring`

export const choiceCardBoxClassName = `${choiceBoxBaseClassName} focus-visible:outline-hidden forced-colors:aria-invalid:outline-0`

const choiceFilledClassName =
  'text-primary-foreground forced-colors:text-[HighlightText] data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary dark:data-checked:bg-primary dark:data-indeterminate:bg-primary forced-colors:data-checked:bg-[Highlight]! forced-colors:data-indeterminate:bg-[Highlight]!'

export const choiceCheckboxCornerClassName =
  'rounded-[min(calc(var(--control-radius-xs,min(var(--radius-md),_8px))/2),6px)]'

const choiceReadOnlyClassName =
  'data-readonly:bg-muted data-readonly:data-checked:border-muted-foreground/30 data-readonly:data-checked:bg-muted data-readonly:data-indeterminate:border-muted-foreground/30 data-readonly:data-indeterminate:bg-muted not-forced-colors:data-readonly:data-checked:text-foreground not-forced-colors:data-readonly:data-indeterminate:text-foreground'

export const choiceCheckboxClassName = `${choiceCheckboxCornerClassName} ${choiceFilledClassName} ${choiceReadOnlyClassName}`

export const choiceMarkBoxClassName = `inline-flex shrink-0 items-center rounded-full ${choiceBoxLookClassName} ${choiceFilledClassName} transition-[background-color,border-color] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]`

type PressHandlers<K, F> = {
  onKeyDown?: (event: K) => void
  onKeyUp?: (event: K) => void
  onBlur?: (event: F) => void
}

export function choicePressHandlers<
  K extends KeyboardEvent<Element>,
  F extends FocusEvent<Element>,
>({ onKeyDown, onKeyUp, onBlur }: PressHandlers<K, F>): Required<PressHandlers<K, F>> {
  return {
    onKeyDown: (event) => {
      if (event.key === ' ') event.currentTarget.setAttribute('data-pressing', '')
      onKeyDown?.(event)
    },
    onKeyUp: (event) => {
      event.currentTarget.removeAttribute('data-pressing')
      onKeyUp?.(event)
    },
    onBlur: (event) => {
      event.currentTarget.removeAttribute('data-pressing')
      onBlur?.(event)
    },
  }
}

export const choiceWipeClassName =
  'transition-[clip-path] duration-[var(--motion-draw-duration,600ms)] ease-[var(--motion-draw-easing,linear(0,_0.1061,_0.3018,_0.4922,_0.6466,_0.7613,_0.8422,_0.8975,_0.9342,_0.9582,_0.9737,_0.9836,_0.9898,_0.9937,_0.9961,_0.9976,_0.9985,_0.9991,_1,_1))] [clip-path:inset(0_100%_0_0)] motion-reduce:transition-none rtl:[clip-path:inset(0_0_0_100%)]'

export const choicePressingClassName =
  'transition-[scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-pressing:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:data-pressing:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)]'

export const choiceCardClassName =
  'relative flex min-w-0 flex-col gap-1 rounded-[var(--surface-radius,var(--radius-xl))] border bg-card p-[var(--surface-padding,1rem)] text-start text-sm shadow-xs outline-offset-2 transition-[background-color,border-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] select-none not-has-data-checked:not-has-data-disabled:not-has-data-readonly:not-has-aria-invalid:hover:border-muted-foreground/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:outline-hidden has-data-checked:border-transparent has-data-checked:bg-muted has-data-checked:shadow-none has-data-checked:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))] forced-colors:has-data-checked:border-[Highlight] has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 forced-colors:has-aria-invalid:outline-2 forced-colors:has-aria-invalid:outline-dashed dark:has-aria-invalid:ring-destructive/40 has-data-disabled:cursor-not-allowed has-data-disabled:shadow-none has-data-disabled:*:opacity-50 has-data-readonly:cursor-default'

export const choiceCardCheckedClassName =
  'text-foreground forced-colors:text-[CanvasText] data-checked:border-transparent data-checked:bg-transparent data-checked:shadow-none dark:data-checked:bg-transparent data-indeterminate:border-transparent data-indeterminate:bg-transparent data-indeterminate:shadow-none dark:data-indeterminate:bg-transparent'

export const choiceCardMarkClassName = 'absolute inset-0 m-auto'

export const choiceCardTitleClassName = 'font-medium text-pretty'

export const choiceCardDescriptionClassName = 'text-muted-foreground text-pretty'

type ChoiceCard = {
  title: string

  description: string | undefined
  descriptionId: string
  describe: (described: boolean) => void
  control: Record<string, unknown>
}

export const ChoiceCardContext = createContext<ChoiceCard>({
  title: '',
  description: undefined,
  descriptionId: '',
  describe: () => {},
  control: {},
})

export function useChoiceCard(control: Record<string, unknown>): ChoiceCard {
  const id = useId()
  const [described, describe] = useState(false)
  return {
    title: `${id}-title`,
    description: described ? `${id}-description` : undefined,
    descriptionId: `${id}-description`,
    describe,
    control,
  }
}

export function useChoiceCardDescription() {
  const { descriptionId, describe } = use(ChoiceCardContext)
  useLayoutEffect(() => {
    describe(true)
    return () => describe(false)
  }, [describe])
  return descriptionId
}

const switchVariants = cva(
  [
    choiceClassName,
    'group/switch p-0.5',
    '[--switch-thumb:calc(var(--switch-height)-4px)] [--switch-travel:calc(var(--switch-width)-var(--switch-height))] [--switch-stretch:calc(var(--switch-thumb)*0.3)] [--switch-radius:min(var(--control-radius-xs,min(var(--radius-md),_8px)),calc(var(--switch-height)/2))]',
    'h-(--switch-height) w-(--switch-width) rounded-(--switch-radius)',
    'bg-muted-foreground/80 dark:bg-muted-foreground/60 data-checked:bg-primary dark:data-checked:bg-primary',
    'transition-[background-color,box-shadow,opacity] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
    'not-data-checked:not-data-disabled:not-data-readonly:hover:bg-muted-foreground dark:not-data-checked:not-data-disabled:not-data-readonly:hover:bg-muted-foreground/75',
    'forced-colors:border forced-colors:border-[CanvasText] forced-colors:data-checked:bg-[Highlight]! forced-colors:[--switch-travel:calc(var(--switch-width)-var(--switch-height)-2px)]',
  ],
  {
    variants: {
      size: {
        default: '[--switch-height:1.25rem] [--switch-width:2.25rem]',
        sm: '[--switch-height:1rem] [--switch-width:1.75rem]',
      },
    },
    defaultVariants: { size: 'default' },
  },
)

function Switch({
  className,
  size = 'default',
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: Omit<ComponentProps<typeof SwitchPrimitive>, 'className' | 'children'> &
  VariantProps<typeof switchVariants> & {
    className?: string
  }) {
  return (
    <SwitchPrimitive
      data-size={size}
      className={cn(switchVariants({ size }), className)}
      {...choicePressHandlers({ onKeyDown, onKeyUp, onBlur })}
      {...props}
    >
      {/*
       * The thumb is as wide as it gets when stretched, and a clip shows one
       * round thumb of it, on the side it sits on. A press opens the clip
       * toward the other side. The drop shadow is on the outer element, so it
       * follows what the clip leaves.
       */}
      <SwitchThumbPrimitive
        className={cn(
          'pointer-events-none flex h-(--switch-thumb) w-[calc(var(--switch-thumb)+var(--switch-stretch))] drop-shadow-sm',
          'transition-[translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none',
          'data-checked:translate-x-[calc(var(--switch-travel)-var(--switch-stretch))] rtl:data-checked:-translate-x-[calc(var(--switch-travel)-var(--switch-stretch))]',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'bg-background dark:bg-foreground dark:group-data-checked/switch:bg-primary-foreground size-full rounded-[max(0px,calc(var(--switch-radius)-2px))] forced-colors:bg-[CanvasText]! forced-colors:group-data-checked/switch:bg-[HighlightText]!',
            '[--switch-clip-round:round_max(0px,calc(var(--switch-radius)-2px))]',
            '[transition:clip-path_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:[transition:background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
            '[clip-path:inset(0_var(--switch-stretch)_0_0_var(--switch-clip-round))] rtl:[clip-path:inset(0_0_0_var(--switch-stretch)_var(--switch-clip-round))]',
            'group-data-checked/switch:[clip-path:inset(0_0_0_var(--switch-stretch)_var(--switch-clip-round))]! rtl:group-data-checked/switch:[clip-path:inset(0_var(--switch-stretch)_0_0_var(--switch-clip-round))]!',

            '[[data-slot=switch]:active:not([data-disabled],[data-readonly])_&]:[clip-path:inset(0_0_0_0_var(--switch-clip-round))]! [label:active:not(:has([data-disabled],[data-readonly]))_&]:[clip-path:inset(0_0_0_0_var(--switch-clip-round))]! [[data-slot=switch][data-pressing]:not([data-disabled],[data-readonly])_&]:[clip-path:inset(0_0_0_0_var(--switch-clip-round))]! [[data-slot=field]:has(>[data-slot=field-label]:active):not(:has([data-disabled],[data-readonly]))_&]:[clip-path:inset(0_0_0_0_var(--switch-clip-round))]!',
            '[[data-slot=switch]:active_&]:duration-[var(--motion-press-duration,400ms)] [[data-slot=switch]:active_&]:ease-[var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] [label:active_&]:duration-[var(--motion-press-duration,400ms)] [label:active_&]:ease-[var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] [[data-slot=switch][data-pressing]_&]:duration-[var(--motion-press-duration,400ms)] [[data-slot=switch][data-pressing]_&]:ease-[var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] [[data-slot=field]:has(>[data-slot=field-label]:active)_&]:duration-[var(--motion-press-duration,400ms)] [[data-slot=field]:has(>[data-slot=field-label]:active)_&]:ease-[var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
          )}
        />
      </SwitchThumbPrimitive>
    </SwitchPrimitive>
  )
}

export { Switch, switchVariants }

if (typeof document !== 'undefined') prepareAnnouncements(document)

let waiting: string[] | null = null

function announce(text: string) {
  if (!text) return
  if (waiting) {
    waiting.push(text)
    return
  }
  const said = (waiting = [text])
  queueMicrotask(() => {
    waiting = null
    say(joinSaid(said))
  })
}

function joinSaid(said: readonly string[]) {
  return [...new Set(said)].reduce((message, next) =>
    /[.!?…]$/.test(message) ? `${message} ${next}` : `${message}. ${next}`,
  )
}

export { announce, joinSaid }

export const gripClassName =
  'bg-muted-foreground/30 group-hover/grip:bg-muted-foreground/50 block shrink-0 rounded-full transition-[background-color,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:transition-[background-color] motion-reduce:ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] forced-colors:bg-[CanvasText]!'

export function reducesMotion(element?: Element | null) {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (element ?? document.documentElement).closest("[data-motion='reduce']") != null
  )
}

export function watchReducedMotion(onChange: () => void, attributes: string[] = []) {
  const device = window.matchMedia('(prefers-reduced-motion: reduce)')
  device.addEventListener('change', onChange)
  const page = new MutationObserver(onChange)
  page.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion', ...attributes],
    subtree: true,
  })
  return () => {
    device.removeEventListener('change', onChange)
    page.disconnect()
  }
}

export function scrollerOf(element: Element): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight)
      return node
  }
  return null
}

const REVEAL_PEEK_PX = 32

export function hiddenSides(scrollLeft: number, max: number, rtl: boolean) {
  const left = rtl ? max + scrollLeft : scrollLeft

  return { left: left > 1, right: max - left > 1 }
}

export function followEdges(
  scroller: HTMLElement,
  content: Element | null = scroller.firstElementChild,
): () => void {

  const written = new Map<string, string>()
  const write = (property: string, value: string) => {
    if (written.get(property) === value) return
    written.set(property, value)
    scroller.style.setProperty(property, value)
  }

  let rtl = getComputedStyle(scroller).direction === 'rtl'

  let frame = 0
  const later = () => {
    if (frame === 0)
      frame = requestAnimationFrame(() => {
        frame = 0
        update()
      })
  }
  const reread = () => {
    rtl = getComputedStyle(scroller).direction === 'rtl'
    later()
  }
  const update = () => {

    const width = scroller.clientWidth
    const scrollTop = scroller.scrollTop
    const { left, right } = hiddenSides(
      scroller.scrollLeft,
      scroller.scrollWidth - width,
      rtl,
    )
    write('--scroller-width', `${width}px`)
    scroller.toggleAttribute('data-scrolled', scrollTop > 0)
    scroller.toggleAttribute('data-edge-start', rtl ? right : left)
    scroller.toggleAttribute('data-edge-end', rtl ? left : right)
  }
  update()
  scroller.addEventListener('scroll', later, { passive: true })
  const resized = new ResizeObserver(reread)
  resized.observe(scroller)
  if (content) resized.observe(content)
  const turned = new MutationObserver(reread)
  turned.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
  return () => {
    scroller.removeEventListener('scroll', later)
    cancelAnimationFrame(frame)
    resized.disconnect()
    turned.disconnect()
  }
}

export const scrollRegionRingClassName =
  'relative after:pointer-events-none after:absolute after:inset-0 after:z-40 after:rounded-[inherit] has-[>[role=region]:focus-visible]:after:ring-3 has-[>[role=region]:focus-visible]:after:ring-ring/50 has-[>[role=region]:focus-visible]:after:ring-inset forced-colors:has-[>[role=region]:focus-visible]:after:outline-2 forced-colors:has-[>[role=region]:focus-visible]:after:-outline-offset-2'

export function overflows(box: {
  scrollWidth: number
  clientWidth: number
  scrollHeight: number
  clientHeight: number
}) {
  return box.scrollWidth - box.clientWidth > 1 || box.scrollHeight - box.clientHeight > 1
}

export function useScrollRegion(
  scrollerRef: RefObject<HTMLElement | null>,
  {
    contentRef,
    axis = 'y',
    labelledBy,
    refocus,
  }: {
    contentRef?: RefObject<HTMLElement | null>
    axis?: 'x' | 'y' | 'both'
    labelledBy: (scroller: HTMLElement) => string | null | undefined
    refocus?: (scroller: HTMLElement) => HTMLElement | null | undefined
  },
) {
  const [scrolls, setScrolls] = useState(false)
  const [labelId, setLabelId] = useState<string>()

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const measure = () => {
      const scrolls = overflows({
        scrollWidth: axis === 'y' ? scroller.clientWidth : scroller.scrollWidth,
        clientWidth: scroller.clientWidth,
        scrollHeight: axis === 'x' ? scroller.clientHeight : scroller.scrollHeight,
        clientHeight: scroller.clientHeight,
      })

      if (!scrolls && document.activeElement === scroller) {
        refocus?.(scroller)?.focus({ preventScroll: true })
      }
      setScrolls(scrolls)
      setLabelId(labelledBy(scroller) ?? undefined)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(scroller)
    const content = contentRef?.current ?? scroller.firstElementChild
    if (content) observer.observe(content)
    return () => observer.disconnect()
  }, [scrollerRef, contentRef, axis, labelledBy, refocus])

  return scrolls
    ? ({ role: 'region', 'aria-labelledby': labelId, tabIndex: 0 } as const)
    : undefined
}

const SETTLE_FRAMES = 4

export function topEdge(element: Element, gap = 0): number {
  const scroller = scrollerOf(element)
  return (
    (scroller ? scroller.getBoundingClientRect().top : 0) +
    topInset(element, scroller) +
    gap
  )
}

export function topInset(element: Element, scroller: Element | null): number {
  return (
    (Number.parseFloat(
      getComputedStyle(scroller ?? document.documentElement).scrollPaddingTop,
    ) || 0) + (Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0)
  )
}

export function holdAtEdge(element: Element, watch: Element, line: number) {
  const scroller = scrollerOf(element)
  whileHeightsMove(watch, scroller, () => {
    if (!element.isConnected) return false
    const over = element.getBoundingClientRect().top - line
    if (over < -0.5) (scroller ?? window).scrollBy({ top: over, behavior: 'instant' })
    return true
  })
}

function heightsMoving(watch: Element) {
  return runningTransitions(watch, { property: 'height', subtree: true }).length > 0
}

function whileHeightsMove(
  watch: Element,
  scroller: Element | null,
  step: () => boolean,
): { stop: () => void; stopped: Promise<void> } {
  const position = () => (scroller ? scroller.scrollTop : window.scrollY)
  let last = position()
  let quiet = 0
  let frame = 0
  let end = () => {}
  const stopped = new Promise<void>((resolve) => {
    end = resolve
  })
  const tick = () => {
    if (!step()) return end()
    const now = position()
    const moving = now !== last || heightsMoving(watch)
    last = now
    quiet = moving ? 0 : quiet + 1
    if (quiet < SETTLE_FRAMES) frame = requestAnimationFrame(tick)
    else end()
  }
  frame = requestAnimationFrame(tick)
  return {
    stop: () => {
      cancelAnimationFrame(frame)
      end()
    },
    stopped,
  }
}

export function revealBy(
  row: { left: number; right: number },
  item: { left: number; right: number },
) {
  const before = item.left - row.left - REVEAL_PEEK_PX
  const after = item.right - row.right + REVEAL_PEEK_PX
  const by = before < 0 ? before : after > 0 ? Math.min(after, before) : 0
  return Math.abs(by) < 1 ? 0 : by
}

export function bringIntoSightBy(
  list: { top: number; bottom: number },
  item: { top: number; bottom: number },
) {
  if (item.bottom <= list.top || item.top >= list.bottom)
    return (item.top + item.bottom) / 2 - (list.top + list.bottom) / 2
  return revealBy(
    { left: list.top, right: list.bottom },
    { left: item.top, right: item.bottom },
  )
}

export function revealBehavior(scroller: HTMLElement): ScrollBehavior {
  const reduced =
    reducesMotion(scroller) || roleDuration(scroller, 'morph', Number.NaN) === 0
  return reduced ? 'instant' : 'smooth'
}

export async function revealOnceStill(element: HTMLElement): Promise<void> {
  const boxes: Element[] = []
  for (let box: Element | null = element; box; box = box.parentElement) boxes.push(box)
  await Promise.all(boxes.map((box) => transitionsQuiet(box)))
  if (!element.isConnected) return
  element.scrollIntoView({
    block: 'nearest',
    inline: 'nearest',
    behavior: revealBehavior(element),
  })
}

function reveal(scroller: HTMLElement, item: Element | null, behavior: ScrollBehavior) {
  if (!item || scroller.scrollWidth <= scroller.clientWidth) return
  const left = revealBy(scroller.getBoundingClientRect(), item.getBoundingClientRect())
  if (left !== 0) scroller.scrollBy({ left, behavior })
}

export function revealInRow(
  scroller: HTMLElement,
  { item, picked }: { item: string; picked?: string },
): () => void {
  const pickedNow = new MutationObserver((records) => {
    for (const { target } of records) {
      if (
        target instanceof Element &&
        picked &&
        target.matches(item) &&
        target.hasAttribute(picked)
      ) {
        reveal(scroller, target, revealBehavior(scroller))
      }
    }
  })
  if (picked)
    pickedNow.observe(scroller, {
      attributes: true,
      attributeFilter: [picked],
      subtree: true,
    })
  const focused = (event: FocusEvent) => {
    if (event.target instanceof Element) {
      reveal(scroller, event.target.closest(item), revealBehavior(scroller))
    }
  }
  scroller.addEventListener('focusin', focused)
  if (picked) reveal(scroller, scroller.querySelector(`${item}[${picked}]`), 'instant')
  return () => {
    pickedNow.disconnect()
    scroller.removeEventListener('focusin', focused)
  }
}

export function scrollLinkedRange({
  top,
  view,
  max,
  from,
  to,
}: {

  top: number

  view: number

  max: number
  from: number
  to: number
}): { start: number; end: number } | null {
  if (max <= 0 || view <= 0) return null
  const start = Math.round(Math.min(max, Math.max(0, top - from * view)))
  const end = Math.round(Math.min(max, Math.max(0, top - to * view)))

  if (end - start < view * 0.1) return null
  return { start, end }
}

export function pixelSteps(
  from: { x: number; y: number },
  to: { x: number; y: number },
  ratio: number,
): {
  from: { x: number; y: number }
  to: { x: number; y: number }
  steps: number
} | null {
  const snap = (value: number) => Math.round(value * ratio) / ratio
  const start = { x: snap(from.x), y: snap(from.y) }
  const end = { x: snap(to.x), y: snap(to.y) }
  const steps = Math.round(
    Math.max(Math.abs(end.x - start.x), Math.abs(end.y - start.y)) * ratio,
  )
  return steps > 0 ? { from: start, to: end, steps } : null
}

function translationOf(element: HTMLElement, frame: Keyframe) {
  const probe = element.animate([frame], { fill: 'forwards' })
  const transform = getComputedStyle(element).transform
  probe.cancel()
  const matrix = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform)
  const slides =
    matrix.is2D && matrix.a === 1 && matrix.b === 0 && matrix.c === 0 && matrix.d === 1
  return slides ? { x: matrix.e, y: matrix.f } : null
}

function keyframesOf(
  element: HTMLElement,
  start: Keyframe,
  end: Keyframe,
  easing: string,
  ratio: number,
): Keyframe[] {
  const from = easing === 'linear' ? translationOf(element, start) : null
  const to = from ? translationOf(element, end) : null
  const stepped = from && to ? pixelSteps(from, to, ratio) : null
  if (!stepped) return [{ ...start, easing }, { ...end }]
  const at = ({ x, y }: { x: number; y: number }) => `translate(${x}px, ${y}px)`
  return [
    {
      ...start,
      transform: at(stepped.from),

      easing: `steps(${stepped.steps + 1}, jump-none)`,
    },
    { ...end, transform: at(stepped.to) },
  ]
}

function pageTop(element: HTMLElement) {
  let top = 0
  for (
    let at: HTMLElement | null = element;
    at;
    at = at.offsetParent as HTMLElement | null
  ) {
    top += at.offsetTop
  }
  return top
}

export function contentTop(element: HTMLElement, scroller: HTMLElement) {
  return pageTop(element) - pageTop(scroller) - scroller.clientTop
}

export function useScrollLinked(
  ref: RefObject<HTMLElement | null>,
  {
    from,
    to,
    range,
    pace = 'settle',
  }: {
    from: Keyframe
    to: Keyframe

    range: readonly [number, number]

    pace?: 'settle' | 'even'
  },
) {
  const [rangeFrom, rangeTo] = range
  const fromKey = JSON.stringify(from)
  const toKey = JSON.stringify(to)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof ScrollTimeline === 'undefined') return
    const start = JSON.parse(fromKey) as Keyframe
    const end = JSON.parse(toKey) as Keyframe
    let animation: Animation | undefined
    let placed = ''
    let frame = 0
    let watched = 0
    let resolution: MediaQueryList | undefined

    const place = () => {

      const own = scrollerOf(element)
      const scroller = own ?? document.scrollingElement ?? document.documentElement
      const reduced = reducesMotion(element)
      const offsets = reduced
        ? null
        : scrollLinkedRange({
            top: own ? contentTop(element, own) : pageTop(element),
            view: scroller.clientHeight,
            max: scroller.scrollHeight - scroller.clientHeight,
            from: rangeFrom,
            to: rangeTo,
          })
      const easing =
        pace === 'even'
          ? 'linear'
          : getComputedStyle(element)
              .getPropertyValue('--motion-layout-fade-easing')
              .trim()

      const ratio = window.devicePixelRatio || 1
      if (ratio !== watched) {
        watched = ratio
        resolution?.removeEventListener('change', schedule)
        resolution = window.matchMedia(`(resolution: ${ratio}dppx)`)
        resolution.addEventListener('change', schedule)
      }

      const keyframes = reduced
        ? []
        : keyframesOf(element, start, end, easing || 'linear', ratio)
      const key = reduced
        ? 'reduced'
        : `${offsets && easing ? `${offsets.start} ${offsets.end}` : 'rest'} ${JSON.stringify(keyframes)}`
      const timeline = timelines.get(scroller)
      if (key === placed && (!offsets || animation?.timeline === timeline)) return
      placed = key
      animation?.cancel()
      animation = undefined
      if (reduced) return
      if (!offsets || !easing) {

        animation = element.animate([keyframes.at(-1) ?? end], {
          fill: 'forwards',
        })
        return
      }

      const rangeStart = `${offsets.start}px`
      const rangeEnd = `${offsets.end}px`
      animation = element.animate(keyframes, {
        timeline: timelineOf(scroller),
        rangeStart,
        rangeEnd,
        fill: 'both',
      })
    }

    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(place)
    }

    place()

    const resizes = new ResizeObserver(schedule)
    resizes.observe(element)
    resizes.observe(document.body)

    window.addEventListener('resize', schedule)

    const preferences = new MutationObserver(schedule)
    preferences.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-feel', 'data-motion'],
      subtree: true,
    })

    const variables = new MutationObserver(schedule)
    for (let above = element.parentElement; above; above = above.parentElement) {
      variables.observe(above, {
        attributes: true,
        attributeFilter: ['style', 'class'],
      })
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    motion.addEventListener('change', schedule)
    return () => {
      resizes.disconnect()
      window.removeEventListener('resize', schedule)
      preferences.disconnect()
      variables.disconnect()
      motion.removeEventListener('change', schedule)
      resolution?.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
      animation?.cancel()
    }
  }, [ref, fromKey, toKey, rangeFrom, rangeTo, pace])
}

const timelines = new WeakMap<Element, ScrollTimeline>()

function timelineOf(scroller: Element) {
  let timeline = timelines.get(scroller)
  if (!timeline) {
    timeline = new ScrollTimeline({ source: scroller, axis: 'block' })
    timelines.set(scroller, timeline)
  }
  return timeline
}

export const panelDimClassName =
  'fixed inset-0 isolate z-50 bg-black/15 supports-backdrop-filter:backdrop-blur-xs supports-[-webkit-touch-callout:none]:absolute supports-[-webkit-touch-callout:none]:min-h-dvh dark:bg-black/45'

export const panelOverlayClassName = cn(
  panelDimClassName,
  'transition-opacity duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-ending-style:opacity-0 data-ending-style:duration-[var(--motion-exit-duration,400ms)] data-ending-style:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-starting-style:opacity-0',
)

export const panelSheetBackdropClassName =
  '[--sheet-backdrop:--alpha(var(--color-black)/15%)] dark:[--sheet-backdrop:--alpha(var(--color-black)/45%)] supports-backdrop-filter:[*:has(>&[data-presentation=sheet])::backdrop]:backdrop-blur-xs'

export const panelSheetClearBackdropClassName = '[--sheet-backdrop:transparent]'

export const panelStackDimClassName =
  'before:pointer-events-none before:absolute before:inset-0 before:z-20 before:rounded-[inherit] before:bg-black/0 before:transition-colors before:duration-[var(--motion-enter-duration,500ms)] before:ease-[var(--motion-enter-fade-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] [[data-nested-open]>&]:before:bg-black/10 dark:[[data-nested-open]>&]:before:bg-black/40'

export const panelDialogClassName =
  'group/panel fixed inset-0 z-51 m-auto flex h-fit w-[calc(100%-(--spacing(8)))] max-w-md min-w-0 flex-col transition-[translate,scale,opacity] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] focus-visible:outline-hidden data-ending-style:translate-y-[calc(var(--dialog-rise,1rem)/2)] data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-[var(--motion-exit-duration,400ms)] data-ending-style:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-nested-open:scale-(--dialog-recede-scale,0.95) data-starting-style:translate-y-[var(--dialog-rise,1rem)] data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-[opacity] motion-reduce:data-ending-style:translate-y-0! motion-reduce:data-ending-style:scale-100! motion-reduce:data-ending-style:opacity-0! motion-reduce:data-starting-style:translate-y-0! motion-reduce:data-starting-style:scale-100! motion-reduce:data-starting-style:opacity-0! max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:origin-bottom max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:top-full max-sm:after:h-24 max-sm:after:bg-background max-sm:has-data-[panel=footer]:after:bg-(--panel-footer) max-sm:data-ending-style:translate-y-full max-sm:data-ending-style:scale-100 max-sm:data-ending-style:opacity-100 max-sm:data-starting-style:translate-y-full max-sm:data-starting-style:scale-100 max-sm:data-starting-style:opacity-100'

export const panelSheetClassName =
  'bg-background text-foreground relative flex w-full flex-col rounded-t-[var(--surface-radius-lg,var(--radius-2xl))] border-t text-sm shadow-xl after:absolute after:inset-x-0 after:top-full after:h-12 after:bg-inherit forced-colors:outline'

export const popupSheetClassName =
  'data-[presentation=sheet]:max-h-[calc(100dvh-(--spacing(12)))] data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-160 data-[presentation=sheet]:self-center'

export const popupSheetPanelClassName = cn(
  panelSheetClassName,
  'pb-[env(safe-area-inset-bottom)]',
)

export function PanelHandle({ className }: { className?: string }) {
  return (
    <div
      data-panel='handle'
      aria-hidden
      className={cn('flex h-5 shrink-0 items-end justify-center', className)}
    >
      <span className={cn(gripClassName, 'h-1 w-10')} />
    </div>
  )
}

export const panelCloseClassName =
  'in-data-grow-covered:opacity-0 in-data-grow-covered:transition-none text-muted-foreground absolute end-[calc(var(--surface-padding-lg,1.25rem)_-_10px)] top-[calc(var(--surface-padding-lg,1.25rem)_-_10px)] group-has-data-[panel=handle]/panel-surface:top-[calc(var(--surface-padding-lg,1.25rem)_-_10px_+_--spacing(3))]'

export function PanelCloseIcon() {
  return (
    <XIcon
      aria-hidden
    />
  )
}

export function PanelSurface({
  closeButton,
  children,
}: {
  closeButton?: ReactNode
  children: ReactNode
}) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const scrollRegion = useScrollRegionLibPanel(innerRef)
  useFollowHeight(surfaceRef, innerRef)

  return (
    <div
      ref={surfaceRef}
      data-slot='panel-surface'
      data-close-button={closeButton ? '' : undefined}
      className={cn(
        'group/panel-surface bg-background text-foreground ring-foreground/10 @container relative overflow-clip rounded-[var(--surface-radius,var(--radius-xl))] text-sm shadow-xl ring-1 transition-[height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none forced-colors:outline max-sm:rounded-b-none',
        panelStackDimClassName,
        panelCloseRoomClassName,
      )}
    >
      {/*
       * As tall as the screen less a margin: past that, the body scrolls
       * between the header and the footer. On a screen under 28rem tall that
       * would leave the body a slit, so the whole dialog scrolls instead, as
       * it does when there is no body. The screen is the window, or for a
       * dialog laid out `inline`, the size container it sits in, such as a
       * preview's frame. A form around the parts takes no box, so they still
       * lay out here.
       */}
      <div
        ref={innerRef}
        {...scrollRegion}
        className='focus-visible:ring-ring/50 relative flex max-h-[calc(100cqh-(--spacing(8)))] scrollbar-thin flex-col overscroll-contain rounded-[inherit] focus-visible:ring-3 focus-visible:outline-hidden focus-visible:-outline-offset-2 focus-visible:ring-inset max-sm:max-h-[calc(100cqh-(--spacing(12)))] max-sm:pb-[env(safe-area-inset-bottom)] not-has-data-[panel=body]:overflow-y-auto *:[form]:contents [@media(height<28rem)]:overflow-y-auto [@container_(height<28rem)]:overflow-y-auto'
      >
        {children}
        {closeButton}
      </div>
    </div>
  )
}

export const panelCloseRoomClassName =
  '[--panel-close-room:0px] data-close-button:[--panel-close-room:calc(var(--control-height-sm,2rem)-4px)]'

export const panelHeaderClassName =
  'flex shrink-0 flex-col gap-1.5 p-[var(--surface-padding-lg,1.25rem)] pe-[calc(var(--surface-padding-lg,1.25rem)+var(--panel-close-room,0px))] [[data-panel=handle]+&]:pt-2 [&:has(+[data-panel=body])]:pb-[calc(var(--surface-padding-lg,1.25rem)_-_--spacing(0.75))]'

export const panelTitleVariants = cva(
  'leading-snug font-medium text-balance wrap-anywhere',
  {
    variants: {
      size: {
        default: 'text-base',
        sm: 'text-sm',
      },
    },
    defaultVariants: { size: 'default' },
  },
)

export const panelTitleClassName = panelTitleVariants()

export const panelDescriptionClassName =
  'text-muted-foreground *:[a]:hover:text-foreground text-sm text-pretty *:[a]:underline *:[a]:underline-offset-3'

export const panelBodyFrameClassName = cn(
  'flex min-h-0 flex-1 flex-col',
  scrollRegionRingClassName,
)

export const panelBodyClassName = cn(
  'scrollbar-thin pt-0.75 min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-hidden',
)

export const panelBodyContentClassName =
  'flex flex-col gap-[var(--surface-gap,1rem)] px-[var(--surface-padding-lg,1.25rem)] pb-[var(--surface-padding-lg,1.25rem)]'

export const panelFooterClassName =
  'relative flex shrink-0 flex-col-reverse gap-2 border-t bg-(--panel-footer) px-[var(--surface-padding-lg,1.25rem)] py-[var(--surface-padding,1rem)] transition-[translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] after:absolute after:inset-x-0 after:top-full after:h-[env(safe-area-inset-bottom)] after:bg-inherit motion-reduce:transition-none @xs:flex-row @xs:flex-wrap-reverse @xs:justify-end'

export const panelFooterTint =
  '[--panel-footer:color-mix(in_oklab,var(--muted)_50%,var(--background))]'

const panelOf = (scroller: HTMLElement) =>
  scroller.closest<HTMLElement>('[role=dialog], [role=alertdialog]')

const panelTitleOf = (scroller: HTMLElement) =>
  panelOf(scroller)?.getAttribute('aria-labelledby')

export function useScrollRegionLibPanel(
  scrollerRef: RefObject<HTMLElement | null>,
  contentRef?: RefObject<HTMLElement | null>,
) {
  return useScrollRegion(scrollerRef, {
    contentRef,
    labelledBy: panelTitleOf,
    refocus: panelOf,
  })
}

export function useFollowHeight(
  surfaceRef: RefObject<HTMLElement | null>,
  innerRef: RefObject<HTMLElement | null>,
  follows = true,
) {
  useEffect(() => {
    const surface = surfaceRef.current
    const inner = innerRef.current
    if (!follows || !surface || !inner) return

    return followHeight(surface, inner, {
      moving: (from, to) => {
        inner.style.overflow = ''
        const footer =
          inner.scrollHeight > inner.clientHeight
            ? null
            : inner.querySelector<HTMLElement>(
                ':scope > [data-panel=footer], :scope > :is(form, [data-panel=parts]) > [data-panel=footer]',
              )
        if (!footer) return undefined
        return (start) => {

          if (start) inner.style.overflow = 'visible'
          footer.style.transition = start ? 'none' : ''
          footer.style.translate = start ? `0 ${from - to}px` : ''
        }
      },
      settled: () => {
        inner.style.overflow = ''
      },
    })
  }, [surfaceRef, innerRef, follows])
}

interface CookieConsentText {

  title?: ReactNode

  description?: ReactNode

  policyHref?: string
}

const defaultText = {
  title: 'Cookies',
  description:
    'We use them to keep the site working and, with your OK, to learn how it’s used and to show ads that fit.',
} satisfies CookieConsentText

function useCookieConsent<Id extends string>(
  consent: Consent<Id>,
  surfaceRef: RefObject<HTMLElement | null>,
) {
  const { state, save } = useConsent(consent)

  const returnTo = useRef<HTMLElement | null>(null)

  const ready = state.status !== 'unknown'
  const shown = state.status === 'asking'
  const opened = state.status === 'asking' && state.opened
  const gpc = consent.gpc()

  const [granted, setGranted] = useState<readonly Id[]>([])
  const [customising, setCustomising] = useState(false)
  const [asked, setAsked] = useState(state)
  if (state !== asked) {
    setAsked(state)

    if (state.status === 'asking' && asked.status !== 'asking') {
      setGranted(state.choice?.granted ?? [])
      setCustomising(state.opened)
    } else if (opened) setCustomising(true)
  }

  useLayoutEffect(() => {
    if (!opened) return
    const active = document.activeElement
    const surface = surfaceRef.current
    if (!surface || surface.contains(active)) return
    returnTo.current = active instanceof HTMLElement ? active : null
    surface.focus({ preventScroll: true })

    surface.scrollIntoView({
      block: 'nearest',
      behavior: revealBehavior(surface),
    })
  }, [opened, surfaceRef])

  const focusSwitch = useRef(false)
  useLayoutEffect(() => {
    const surface = surfaceRef.current
    if (!surface) return
    const first = focusSwitch.current
      ? surface.querySelector<HTMLElement>('[role="switch"]:not([data-disabled])')
      : null
    focusSwitch.current = false
    if (first) return first.focus()
    const active = document.activeElement
    if (active === document.body || active?.closest('[inert]'))
      surface.focus({ preventScroll: true })
  }, [customising, surfaceRef])

  useEffect(() => {
    const surface = surfaceRef.current
    if (!surface || !customising) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      setCustomising(false)
      surface.focus({ preventScroll: true })
    }
    surface.addEventListener('keydown', onKeyDown)
    return () => surface.removeEventListener('keydown', onKeyDown)
  }, [customising, surfaceRef])

  const answer = (next: readonly Id[], said: string) => {
    const surface = surfaceRef.current

    if (surface?.contains(document.activeElement)) {
      const back = returnTo.current
      if (back?.isConnected) back.focus({ preventScroll: true })
      else if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur()
    }
    returnTo.current = null
    save(next)
    announce(said)
  }

  return {
    ready,
    shown,
    customising,
    categories: consent.categories,
    isOn: (category: ConsentCategory<Id>) => isGranted(category, { granted }, gpc),

    locked: (category: ConsentCategory<Id>) => Boolean(category.gpc && gpc),
    toggle: (id: Id, on: boolean) =>
      setGranted((last) =>
        on
          ? [...last.filter((each) => each !== id), id]
          : last.filter((each) => each !== id),
      ),

    customiseOrSave: (event: { detail: number }) => {
      if (customising) {
        if (event.detail <= 1) answer(granted, 'Cookie choices saved.')
        return
      }
      focusSwitch.current = true
      setCustomising(true)
      announce('Cookie settings shown.')
    },

    acceptAll: () => {
      const kept = consent.categories.filter((category) => category.gpc && gpc)
      answer(
        consent.categories.map((category) => category.id),
        kept.length
          ? `Cookies accepted, except ${kept.map((category) => category.label).join(', ')}: your browser asks sites not to share your data.`
          : 'All cookies accepted.',
      )
    },
    rejectAll: () => answer([], 'Only necessary cookies kept.'),
  }
}

type CookieConsentModel<Id extends string> = ReturnType<typeof useCookieConsent<Id>>

const cookieConsentStatesClassName =
  'starting:opacity-0 motion-safe:starting:translate-y-(--cookie-consent-rise,0.75rem) data-closed:invisible data-closed:opacity-0 motion-safe:data-closed:translate-y-(--cookie-consent-rise,0.75rem)'

const cookieConsentPresenceClassName = cn(
  cookieConsentStatesClassName,
  '[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),translate_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),visibility_0s] data-closed:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),translate_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),visibility_0s_var(--motion-exit-duration,400ms)] motion-reduce:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),visibility_0s] motion-reduce:data-closed:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),visibility_0s_var(--motion-exit-duration,400ms)]',
)

const cookieConsentFocusClassName =
  'focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-hidden'

function CookieConsentDescription({
  description,
  policyHref,
  className,
}: {
  description: ReactNode
  policyHref?: string
  className?: string
}) {
  return (
    <p className={cn(panelDescriptionClassName, className)}>
      {description}
      {policyHref ? (
        <>
          {' '}
          <a href={policyHref}>Cookie policy</a>
        </>
      ) : null}
    </p>
  )
}

function CookieConsentCategory<Id extends string>({
  category,
  model,
  className,
}: {
  category: ConsentCategory<Id>
  model: CookieConsentModel<Id>
  className?: string
}) {
  const locked = model.locked(category)
  return (
    <Field
      disabled={locked}
      className={cn(
        "grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 [grid-template-areas:'label_control'_'message_control']",
        className,
      )}
    >
      <FieldLabel className='self-end pb-0.5'>{category.label}</FieldLabel>
      <FieldDescription className='self-start pt-0.5'>
        {category.description}
        {category.services?.length ? (
          <span className='text-foreground/70 block'>{category.services.join(', ')}</span>
        ) : null}
        {locked ? (
          <span className='block'>
            Off: your browser asks sites not to share your data.
          </span>
        ) : null}
      </FieldDescription>
      {category.required ? (
        <span className='text-muted-foreground text-xs font-medium [grid-area:control]'>
          Always on
        </span>
      ) : (
        <Switch
          checked={model.isOn(category)}
          onCheckedChange={(on) => model.toggle(category.id, on)}
          className='[grid-area:control]'
        />
      )}
    </Field>
  )
}

export { CookieConsentCategory, CookieConsentDescription, cookieConsentFocusClassName, cookieConsentPresenceClassName, cookieConsentStatesClassName, defaultText, useCookieConsent }
export type { CookieConsentModel, CookieConsentText }

interface CookieConsentProps<Id extends string>
  extends Omit<ComponentProps<'div'>, 'title'>, CookieConsentText {
  consent: Consent<Id>
}

function CookieConsent<Id extends string>({
  consent,
  title = defaultText.title,
  description = defaultText.description,
  policyHref,
  className,
  ...props
}: CookieConsentProps<Id>) {
  const surfaceRef = useRef<HTMLElement>(null)
  const model = useCookieConsent(consent, surfaceRef)
  const titleId = useId()

  const answerVariant = model.customising ? 'outline' : 'default'
  if (!model.ready) return null
  return (
    <div
      data-slot='cookie-consent'
      className={cn(
        '@container/cookie-consent pointer-events-none w-full max-w-sm',
        className,
      )}
      {...props}
    >
      <section
        ref={surfaceRef}
        aria-labelledby={titleId}
        tabIndex={-1}
        data-closed={model.shown ? undefined : ''}
        inert={!model.shown}
        className={cn(
          cookieConsentPresenceClassName,
          cookieConsentFocusClassName,
          'bg-popover text-popover-foreground pointer-events-auto flex flex-col rounded-[var(--surface-radius,var(--radius-xl))] border p-[var(--surface-padding,1rem)] shadow-lg',
        )}
      >
        <h2 id={titleId} className={panelTitleClassName}>
          {title}
        </h2>
        <CookieConsentDescription
          className='mt-1'
          description={description}
          policyHref={policyHref}
        />
        {/* The Customise button opens it, so an agent presses that, as a person does. */}
        <Collapsible
          open={model.customising}
          disabled
          role='group'
          aria-label='Cookie categories'
        >
          <CollapsiblePanel inset='none'>
            <div className='scrollbar-thin -mx-[var(--surface-padding,1rem)] mt-[var(--surface-gap,1rem)] max-h-72 overflow-y-auto border-t px-[var(--surface-padding,1rem)] pt-[var(--surface-gap,1rem)]'>
              <div className='flex flex-col gap-4 pb-1'>
                {model.categories.map((category) => (
                  <CookieConsentCategory
                    key={category.id}
                    category={category}
                    model={model}
                  />
                ))}
              </div>
            </div>
          </CollapsiblePanel>
        </Collapsible>
        <div className='mt-[var(--surface-gap,1rem)] flex flex-col gap-2 @xs/cookie-consent:flex-row'>
          <Button
            variant={model.customising ? 'default' : 'ghost'}
            className='@xs/cookie-consent:me-auto'
            onClick={model.customiseOrSave}
          >
            {model.customising ? 'Save choices' : 'Customise'}
          </Button>
          <Button variant={answerVariant} onClick={model.rejectAll}>
            Reject all
          </Button>
          <Button variant={answerVariant} onClick={model.acceptAll}>
            Accept all
          </Button>
        </div>
      </section>
    </div>
  )
}

export { CookieConsent }
export type { CookieConsentProps }

export default CookieConsent
