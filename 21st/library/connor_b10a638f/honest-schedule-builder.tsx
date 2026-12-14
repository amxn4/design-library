"use client";

import * as React from "react";

import { Input as InputPrimitive } from "@base-ui/react/input";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { cva, type VariantProps } from "class-variance-authority";
import { Combobox as ComboboxPrimitive, Select as SelectPrimitive } from "@base-ui/react";
import {
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  CircleAlert as CircleAlertIcon,
  Clock as ClockIcon,
} from "honestui/icons";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";

import { cn } from "@/lib/utils";

// --- schedule-builder-types (Honest UI, schedule-builder-types.ts) ---
/** A time of day on a 24-hour clock. */
export type ScheduleTime = {
  /** 0 to 23. */
  hour: number
  /** 0 to 59. */
  minute: number
}

/** 0 is Sunday and 6 is Saturday, as in cron. */
export type ScheduleWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/**
 * A schedule in the shapes the friendly controls can edit. Anything else is
 * kept as a raw cron expression.
 */
export type Schedule =
  /** Every `interval` minutes, starting on the hour. `interval` divides 60. */
  | { kind: "minutes"; interval: number }
  /** Every `interval` hours at `minute` past, starting at midnight. `interval` divides 24. */
  | { kind: "hours"; interval: number; minute: number }
  | { kind: "daily"; time: ScheduleTime }
  | { kind: "weekly"; days: readonly ScheduleWeekday[]; time: ScheduleTime }
  /** On `day` of every month. Months without that day are skipped. */
  | { kind: "monthly"; day: number; time: ScheduleTime }
  | { kind: "cron"; expression: string }

export type ScheduleKind = Schedule["kind"]

export type CronFieldName = "minute" | "hour" | "dayOfMonth" | "month" | "dayOfWeek"

/** A parsed five-field cron expression. Every set is sorted and free of duplicates. */
export type CronSchedule = {
  minutes: readonly number[]
  hours: readonly number[]
  daysOfMonth: readonly number[]
  months: readonly number[]
  /** 0 to 6, Sunday first. A 7 in the expression is read as Sunday. */
  daysOfWeek: readonly number[]
  /**
   * Whether the day-of-month field started with `*`. When either day field
   * does, a day must match both fields; when neither does, either one is enough.
   */
  dayOfMonthStar: boolean
  dayOfWeekStar: boolean
}

export type CronError =
  | { code: "fieldCount"; count: number }
  | { code: "invalidValue"; field: CronFieldName; token: string }
  | { code: "outOfRange"; field: CronFieldName; value: number; min: number; max: number }
  | { code: "invalidStep"; field: CronFieldName; token: string }

export type CronParseResult =
  | { ok: true; schedule: CronSchedule }
  | { ok: false; error: CronError }

export type ScheduleRun = {
  /** The instant the job runs. */
  date: Date
  /**
   * Set when the wall-clock time did not exist on that day because the clocks
   * moved forward, so the run happens that much later.
   */
  shifted: boolean
}

export type ScheduleBuilderLabels = {
  frequency: string
  kinds: Record<ScheduleKind, string>
  every: string
  minutesUnit: (interval: number) => string
  hoursUnit: (interval: number) => string
  atMinute: string
  minutePast: (minute: number) => string
  at: string
  on: string
  onDay: string
  dayOfMonth: (day: number) => string
  days: string
  expression: string
  expressionHint: string
  cronFieldNames: Record<CronFieldName, string>
  summary: string
  timeZone: string
  nextRuns: (count: number) => string
  noRuns: string
  /** The full reason a run is later than its wall-clock time. */
  shifted: string
  /** The short tag beside a shifted run. */
  shiftedShort: string
  skipsShortMonths: (day: number) => string
  error: (error: CronError) => string
  /* Sentences. */
  everyMinute: string
  everyMinutes: (interval: number) => string
  everyHourAt: (minute: number) => string
  everyHoursAt: (interval: number, minute: number) => string
  atTimes: (times: string) => string
  atMinutesPastHours: (minutes: string, hours: string) => string
  everyDay: string
  onWeekdays: string
  onWeekends: string
  onDaysOfWeek: (days: string) => string
  /** Leads the sentence when a list of times follows, as in "Every weekday at 9:00 AM". */
  everyWeekday: string
  everyWeekendDay: string
  everyDaysOfWeek: (days: string) => string
  onDaysOfMonth: (days: string, count: number) => string
  dayOfMonthOrWeek: (daysOfMonth: string, daysOfWeek: string) => string
  dayOfMonthAndWeek: (daysOfMonth: string, daysOfWeek: string) => string
  inMonths: (months: string) => string
}

// --- schedule-builder-utils (Honest UI, schedule-builder-utils.ts) ---
/* -------------------------------------------------------------------------- */
/* Parsing                                                                    */
/* -------------------------------------------------------------------------- */

const FIELD_ORDER: readonly CronFieldName[] = [
  "minute",
  "hour",
  "dayOfMonth",
  "month",
  "dayOfWeek",
]

const FIELD_RANGES: Record<CronFieldName, readonly [number, number]> = {
  minute: [0, 59],
  hour: [0, 23],
  dayOfMonth: [1, 31],
  month: [1, 12],
  // 7 is accepted as a second spelling of Sunday.
  dayOfWeek: [0, 7],
}

const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
const WEEKDAY_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]

const MACROS: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
}

/** The minute intervals that repeat evenly every hour, so "every N minutes" stays true across the hour. */
export const MINUTE_INTERVALS: readonly number[] = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30]
/** The hour intervals that repeat evenly every day. */
export const HOUR_INTERVALS: readonly number[] = [1, 2, 3, 4, 6, 8, 12]

type FieldResult = { ok: true; values: number[] } | { ok: false; error: CronError }

function readValue(token: string, field: CronFieldName): number | null {
  if (/^\d+$/.test(token)) return Number(token)
  const upper = token.toUpperCase()
  if (field === "month") {
    const index = MONTH_NAMES.indexOf(upper)
    return index === -1 ? null : index + 1
  }
  if (field === "dayOfWeek") {
    const index = WEEKDAY_NAMES.indexOf(upper)
    return index === -1 ? null : index
  }
  return null
}

function parseField(text: string, field: CronFieldName): FieldResult {
  const [min, max] = FIELD_RANGES[field]
  const values = new Set<number>()

  for (const item of text.split(",")) {
    if (item === "") return { ok: false, error: { code: "invalidValue", field, token: text } }

    const [base, stepText, ...extra] = item.split("/")
    if (extra.length > 0 || base === undefined || base === "") {
      return { ok: false, error: { code: "invalidValue", field, token: item } }
    }

    let step = 1
    if (stepText !== undefined) {
      if (!/^\d+$/.test(stepText) || Number(stepText) < 1) {
        return { ok: false, error: { code: "invalidStep", field, token: item } }
      }
      step = Number(stepText)
    }

    let start: number
    let end: number
    if (base === "*") {
      start = min
      end = field === "dayOfWeek" ? 6 : max
    } else {
      const [startText, endText, ...rest] = base.split("-")
      if (rest.length > 0 || startText === undefined) {
        return { ok: false, error: { code: "invalidValue", field, token: item } }
      }
      const first = readValue(startText, field)
      if (first === null) return { ok: false, error: { code: "invalidValue", field, token: item } }
      if (first < min || first > max) {
        return { ok: false, error: { code: "outOfRange", field, value: first, min, max } }
      }
      start = first

      if (endText === undefined) {
        // "5/15" runs from 5 to the end of the range; a bare "5" is one value.
        end = stepText === undefined ? first : field === "dayOfWeek" ? 6 : max
      } else {
        const last = readValue(endText, field)
        if (last === null) return { ok: false, error: { code: "invalidValue", field, token: item } }
        if (last < min || last > max) {
          return { ok: false, error: { code: "outOfRange", field, value: last, min, max } }
        }
        // Ranges do not wrap around, so "FRI-MON" is refused instead of guessed at.
        if (last < first) return { ok: false, error: { code: "invalidValue", field, token: item } }
        end = last
      }
    }

    for (let value = start; value <= end; value += step) {
      values.add(field === "dayOfWeek" && value === 7 ? 0 : value)
    }
  }

  return { ok: true, values: [...values].sort((a, b) => a - b) }
}

/**
 * Reads a five-field cron expression: minute, hour, day of month, month, and
 * day of week. Accepts `*`, numbers, ranges (`1-5`), steps (`*\/15`, `1-30/5`,
 * `5/15`), lists, month and weekday names (`JAN`, `MON`), 7 for Sunday, and
 * the macros `@hourly`, `@daily`, `@weekly`, `@monthly`, and `@yearly`.
 */
export function parseCron(expression: string): CronParseResult {
  const trimmed = expression.trim()
  const expanded = MACROS[trimmed.toLowerCase()] ?? trimmed
  const parts = expanded === "" ? [] : expanded.split(/\s+/)

  if (parts.length !== 5) return { ok: false, error: { code: "fieldCount", count: parts.length } }

  const results: number[][] = []
  for (let index = 0; index < 5; index += 1) {
    const result = parseField(parts[index], FIELD_ORDER[index])
    if (!result.ok) return result
    results.push(result.values)
  }

  return {
    ok: true,
    schedule: {
      minutes: results[0],
      hours: results[1],
      daysOfMonth: results[2],
      months: results[3],
      daysOfWeek: results[4],
      dayOfMonthStar: parts[2].startsWith("*"),
      dayOfWeekStar: parts[4].startsWith("*"),
    },
  }
}

/**
 * Whether a calendar day matches the day fields. When either day field starts
 * with `*`, the day must match both; when both are restricted, matching
 * either is enough. This is how Vixie cron and its descendants behave.
 */
export function matchesDay(
  schedule: CronSchedule,
  date: { month: number; day: number; weekday: number }
): boolean {
  if (!schedule.months.includes(date.month)) return false
  const dayOfMonth = schedule.daysOfMonth.includes(date.day)
  const dayOfWeek = schedule.daysOfWeek.includes(date.weekday)
  return schedule.dayOfMonthStar || schedule.dayOfWeekStar
    ? dayOfMonth && dayOfWeek
    : dayOfMonth || dayOfWeek
}

/* -------------------------------------------------------------------------- */
/* Time zones                                                                 */
/* -------------------------------------------------------------------------- */

const MINUTE_MS = 60_000
const DAY_MS = 86_400_000

const wallFormatters = new Map<string, Intl.DateTimeFormat>()

function wallFormatter(timeZone: string) {
  let formatter = wallFormatters.get(timeZone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
    wallFormatters.set(timeZone, formatter)
  }
  return formatter
}

type WallTime = { year: number; month: number; day: number; hour: number; minute: number; second: number }

/** The calendar date and clock time an instant shows in a time zone. */
export function getWallTime(instant: number, timeZone: string): WallTime {
  const wall: WallTime = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0 }
  for (const part of wallFormatter(timeZone).formatToParts(instant)) {
    if (part.type in wall) wall[part.type as keyof WallTime] = Number(part.value)
  }
  return wall
}

/** How far the zone's clocks are ahead of UTC at an instant, in milliseconds. */
function zoneOffset(instant: number, timeZone: string) {
  const wall = getWallTime(instant, timeZone)
  const asUtc = Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute, wall.second)
  return asUtc - Math.floor(instant / 1000) * 1000
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    wallFormatter(timeZone)
    return true
  } catch {
    return false
  }
}

/* -------------------------------------------------------------------------- */
/* Next runs                                                                  */
/* -------------------------------------------------------------------------- */

export type NextRunsOptions = {
  /** Runs strictly after this instant are returned. Defaults to now. */
  from?: Date | undefined
  /** Defaults to 5. */
  count?: number | undefined
  /** An IANA zone such as `Europe/Berlin`. Defaults to `UTC`. */
  timeZone?: string | undefined
  /** How far ahead to look before giving up, for expressions such as `0 0 30 2 *` that never run. Defaults to 8 years. */
  searchYears?: number | undefined
}

/**
 * The next times a schedule runs, read in a time zone. A time that does not
 * exist because the clocks moved forward runs that much later and is marked
 * `shifted`; a time that happens twice because the clocks moved back runs once,
 * at the first occurrence.
 */
export function getNextRuns(
  schedule: CronSchedule | string,
  { from = new Date(), count = 5, timeZone = "UTC", searchYears = 8 }: NextRunsOptions = {}
): ScheduleRun[] {
  let parsed: CronSchedule
  if (typeof schedule === "string") {
    const result = parseCron(schedule)
    if (!result.ok) return []
    parsed = result.schedule
  } else {
    parsed = schedule
  }

  const fromMs = from.getTime()
  const start = getWallTime(fromMs, timeZone)
  const runs: ScheduleRun[] = []
  const maxDays = Math.ceil(searchYears * 366)

  for (let offset = 0; offset <= maxDays && runs.length < count; offset += 1) {
    const day = new Date(Date.UTC(start.year, start.month - 1, start.day + offset))
    const year = day.getUTCFullYear()
    const month = day.getUTCMonth() + 1
    const date = day.getUTCDate()

    if (!matchesDay(parsed, { month, day: date, weekday: day.getUTCDay() })) continue

    const midnight = Date.UTC(year, month - 1, date)
    const before = zoneOffset(midnight - DAY_MS, timeZone)
    const after = zoneOffset(midnight + 2 * DAY_MS, timeZone)
    const byInstant = new Map<number, ScheduleRun>()

    for (const hour of parsed.hours) {
      for (const minute of parsed.minutes) {
        const wall = midnight + hour * 3_600_000 + minute * MINUTE_MS
        let instant: number
        let shifted = false

        if (before === after) {
          instant = wall - before
        } else {
          // The clocks change near this day: try the offsets on either side of the change.
          const early = wall - before
          const late = wall - after
          const earlyFits = early + zoneOffset(early, timeZone) === wall
          const lateFits = late + zoneOffset(late, timeZone) === wall
          if (earlyFits && lateFits) instant = Math.min(early, late)
          else if (earlyFits) instant = early
          else if (lateFits) instant = late
          else {
            // The time was skipped; the offset from before the change lands it after the gap.
            instant = early
            shifted = true
          }
        }

        if (instant <= fromMs) continue
        const existing = byInstant.get(instant)
        if (!existing || (existing.shifted && !shifted)) {
          byInstant.set(instant, { date: new Date(instant), shifted })
        }
      }
    }

    const sorted = [...byInstant.values()].sort((a, b) => a.date.getTime() - b.date.getTime())
    for (const run of sorted) {
      if (runs.length >= count) break
      if (runs.length > 0 && runs[runs.length - 1].date.getTime() >= run.date.getTime()) continue
      runs.push(run)
    }
  }

  return runs
}

/* -------------------------------------------------------------------------- */
/* Friendly schedules                                                         */
/* -------------------------------------------------------------------------- */

/** Writes a list of numbers with runs of three or more as ranges: `1-5`, `1,3,5`. */
export function formatCronList(values: readonly number[]): string {
  const sorted = [...new Set(values)].sort((a, b) => a - b)
  const parts: string[] = []
  let index = 0
  while (index < sorted.length) {
    let end = index
    while (end + 1 < sorted.length && sorted[end + 1] === sorted[end] + 1) end += 1
    if (end - index >= 2) parts.push(`${sorted[index]}-${sorted[end]}`)
    else for (let i = index; i <= end; i += 1) parts.push(String(sorted[i]))
    index = end + 1
  }
  return parts.join(",")
}

/** The cron expression for a schedule. */
export function scheduleToCron(schedule: Schedule): string {
  switch (schedule.kind) {
    case "minutes":
      return schedule.interval === 1 ? "* * * * *" : `*/${schedule.interval} * * * *`
    case "hours":
      return `${schedule.minute} ${schedule.interval === 1 ? "*" : `*/${schedule.interval}`} * * *`
    case "daily":
      return `${schedule.time.minute} ${schedule.time.hour} * * *`
    case "weekly":
      return `${schedule.time.minute} ${schedule.time.hour} * * ${
        schedule.days.length === 0 ? "*" : formatCronList(schedule.days)
      }`
    case "monthly":
      return `${schedule.time.minute} ${schedule.time.hour} ${schedule.day} * *`
    case "cron":
      return schedule.expression.trim().replace(/\s+/g, " ")
  }
}

function isEvery(values: readonly number[], step: number, size: number) {
  if (values.length !== size / step) return false
  return values.every((value, index) => value === index * step)
}

/**
 * The friendliest schedule that runs at exactly the same times as the
 * expression. Expressions no friendly shape can state, and invalid ones,
 * come back as `{ kind: "cron" }` with the expression unchanged.
 */
export function scheduleFromCron(expression: string): Schedule {
  const result = parseCron(expression)
  const asCron: Schedule = { kind: "cron", expression }
  if (!result.ok || expression.trim().startsWith("@")) return asCron

  const { minutes, hours, daysOfMonth, months, daysOfWeek, dayOfMonthStar, dayOfWeekStar } =
    result.schedule
  if (months.length !== 12) return asCron

  const everyDayOfMonth = dayOfMonthStar && daysOfMonth.length === 31
  const everyDayOfWeek = dayOfWeekStar && daysOfWeek.length === 7
  const oneTime = minutes.length === 1 && hours.length === 1
  const time = { hour: hours[0], minute: minutes[0] }

  if (everyDayOfMonth && everyDayOfWeek) {
    if (hours.length === 24) {
      const interval = MINUTE_INTERVALS.find((step) => isEvery(minutes, step, 60))
      if (interval !== undefined) return { kind: "minutes", interval }
      if (minutes.length === 1) return { kind: "hours", interval: 1, minute: minutes[0] }
      return asCron
    }
    if (oneTime) return { kind: "daily", time }
    if (minutes.length === 1) {
      const interval = HOUR_INTERVALS.find((step) => isEvery(hours, step, 24))
      if (interval !== undefined) return { kind: "hours", interval, minute: minutes[0] }
    }
    return asCron
  }

  if (!oneTime) return asCron

  if (everyDayOfMonth && !dayOfWeekStar) {
    return { kind: "weekly", days: daysOfWeek as ScheduleWeekday[], time }
  }
  if (everyDayOfWeek && !dayOfMonthStar && daysOfMonth.length === 1) {
    return { kind: "monthly", day: daysOfMonth[0], time }
  }
  return asCron
}

const DEFAULT_TIME: ScheduleTime = { hour: 9, minute: 0 }

function timeOf(schedule: Schedule): ScheduleTime {
  if ("time" in schedule) return schedule.time
  if (schedule.kind === "cron") {
    const parsed = parseCron(schedule.expression)
    if (parsed.ok && parsed.schedule.hours.length === 1 && parsed.schedule.minutes.length === 1) {
      return { hour: parsed.schedule.hours[0], minute: parsed.schedule.minutes[0] }
    }
  }
  return DEFAULT_TIME
}

/** Moves a schedule to another kind, keeping its time of day where both have one. */
export function convertSchedule(schedule: Schedule, kind: ScheduleKind): Schedule {
  if (schedule.kind === kind) return schedule
  const time = timeOf(schedule)
  switch (kind) {
    case "minutes":
      return { kind, interval: 15 }
    case "hours":
      return { kind, interval: 1, minute: schedule.kind === "minutes" ? 0 : time.minute }
    case "daily":
      return { kind, time }
    case "weekly":
      return { kind, days: [1, 2, 3, 4, 5], time }
    case "monthly":
      return { kind, day: 1, time }
    case "cron":
      return { kind, expression: scheduleToCron(schedule) }
  }
}

/* -------------------------------------------------------------------------- */
/* Describing                                                                 */
/* -------------------------------------------------------------------------- */

const pad = (value: number) => String(value).padStart(2, "0")

const FIELD_NAMES: Record<CronFieldName, string> = {
  minute: "minute",
  hour: "hour",
  dayOfMonth: "day of month",
  month: "month",
  dayOfWeek: "day of week",
}

export const defaultScheduleBuilderLabels: ScheduleBuilderLabels = {
  frequency: "Repeats",
  kinds: {
    minutes: "Every few minutes",
    hours: "Hourly",
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    cron: "Custom (cron)",
  },
  every: "Every",
  minutesUnit: (interval) => (interval === 1 ? "minute" : "minutes"),
  hoursUnit: (interval) => (interval === 1 ? "hour" : "hours"),
  atMinute: "at minute",
  minutePast: (minute) => `:${pad(minute)}`,
  at: "At",
  on: "On",
  onDay: "On day",
  dayOfMonth: (day) => String(day),
  days: "Days",
  expression: "Cron expression",
  expressionHint: "minute · hour · day of month · month · day of week",
  cronFieldNames: FIELD_NAMES,
  summary: "Runs",
  timeZone: "Time zone",
  nextRuns: (count) => `Next ${count} runs`,
  noRuns: "This schedule never runs.",
  shifted: "This time does not exist that day because the clocks move forward, so the run happens after the change.",
  shiftedShort: "Clocks change",
  skipsShortMonths: (day) => `Months with fewer than ${day} days are skipped.`,
  error: (error) => {
    switch (error.code) {
      case "fieldCount":
        return `Use five fields: minute, hour, day of month, month, and day of week. This has ${error.count}.`
      case "invalidValue":
        return `“${error.token}” is not a valid ${FIELD_NAMES[error.field]}.`
      case "outOfRange":
        return `The ${FIELD_NAMES[error.field]} must be ${error.min} to ${error.max}. This has ${error.value}.`
      case "invalidStep":
        return `“${error.token}” has a step that is not a whole number above 0.`
    }
  },
  everyMinute: "every minute",
  everyMinutes: (interval) => `every ${interval} minutes`,
  everyHourAt: (minute) => (minute === 0 ? "every hour" : `every hour at :${pad(minute)}`),
  everyHoursAt: (interval, minute) =>
    `every ${interval} hours${minute === 0 ? "" : ` at :${pad(minute)}`}`,
  atTimes: (times) => `at ${times}`,
  atMinutesPastHours: (minutes, hours) => `at ${minutes} past ${hours}`,
  everyDay: "every day",
  onWeekdays: "on weekdays",
  onWeekends: "on weekends",
  onDaysOfWeek: (days) => `on ${days}`,
  everyWeekday: "every weekday",
  everyWeekendDay: "every Saturday and Sunday",
  everyDaysOfWeek: (days) => `every ${days}`,
  onDaysOfMonth: (days, count) => `on ${count === 1 ? "day" : "days"} ${days} of the month`,
  dayOfMonthOrWeek: (daysOfMonth, daysOfWeek) => `${daysOfMonth} or ${daysOfWeek}`,
  dayOfMonthAndWeek: (daysOfMonth, daysOfWeek) => `${daysOfMonth}, only ${daysOfWeek}`,
  inMonths: (months) => `in ${months}`,
}

/** Groups runs of three or more consecutive values, then joins the pieces as a list. */
function describeSet(
  values: readonly number[],
  format: (value: number) => string,
  list: Intl.ListFormat
) {
  const pieces: string[] = []
  let index = 0
  while (index < values.length) {
    let end = index
    while (end + 1 < values.length && values[end + 1] === values[end] + 1) end += 1
    if (end - index >= 2) pieces.push(`${format(values[index])}–${format(values[end])}`)
    else for (let i = index; i <= end; i += 1) pieces.push(format(values[i]))
    index = end + 1
  }
  return list.format(pieces)
}

export type DescribeOptions = {
  locale?: Intl.LocalesArgument | undefined
  labels?: Partial<ScheduleBuilderLabels> | undefined
}

/** Formats a time of day for the locale, such as `9:00 AM` or `09:00`. */
export function formatScheduleTime(time: ScheduleTime, locale?: Intl.LocalesArgument): string {
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(Date.UTC(2000, 0, 1, time.hour, time.minute))
}

/** The weekday's name for the locale. 0 is Sunday. */
export function formatWeekday(
  weekday: number,
  locale?: Intl.LocalesArgument,
  width: "long" | "short" | "narrow" = "long"
): string {
  // 1 January 2023 was a Sunday.
  return new Intl.DateTimeFormat(locale, { weekday: width, timeZone: "UTC" }).format(
    Date.UTC(2023, 0, 1 + weekday)
  )
}

/**
 * A sentence that says when an expression runs, such as "Every weekday at
 * 9:00 AM". Returns `null` for an invalid expression.
 */
export function describeCron(
  expression: string | CronSchedule,
  { locale, labels: labelsProp }: DescribeOptions = {}
): string | null {
  let schedule: CronSchedule
  if (typeof expression === "string") {
    const result = parseCron(expression)
    if (!result.ok) return null
    schedule = result.schedule
  } else {
    schedule = expression
  }

  const labels = { ...defaultScheduleBuilderLabels, ...labelsProp }
  const list = new Intl.ListFormat(locale as string | undefined, { type: "conjunction" })
  const { minutes, hours, daysOfMonth, months, daysOfWeek } = schedule

  /* When in the day. */
  let timePhrase: string
  let needsDay = false
  const minuteInterval = MINUTE_INTERVALS.find((step) => isEvery(minutes, step, 60))
  const hourInterval = HOUR_INTERVALS.find((step) => isEvery(hours, step, 24))

  if (hours.length === 24 && minutes.length === 60) {
    timePhrase = labels.everyMinute
  } else if (hours.length === 24 && minuteInterval !== undefined) {
    timePhrase = labels.everyMinutes(minuteInterval)
  } else if (hours.length === 24 && minutes.length === 1) {
    timePhrase = labels.everyHourAt(minutes[0])
  } else if (minutes.length === 1 && hourInterval !== undefined && hourInterval > 1) {
    timePhrase = labels.everyHoursAt(hourInterval, minutes[0])
  } else if (minutes.length * hours.length <= 6) {
    const times = hours.flatMap((hour) =>
      minutes.map((minute) => formatScheduleTime({ hour, minute }, locale))
    )
    timePhrase = labels.atTimes(list.format(times))
    needsDay = true
  } else {
    const hourFormat = new Intl.DateTimeFormat(locale, { hour: "numeric", timeZone: "UTC" })
    timePhrase = labels.atMinutesPastHours(
      describeSet(minutes, (minute) => `:${pad(minute)}`, list),
      describeSet(hours, (hour) => hourFormat.format(Date.UTC(2000, 0, 1, hour)), list)
    )
    needsDay = true
  }

  /* Which days. */
  const restrictsDayOfMonth = daysOfMonth.length < 31
  const restrictsDayOfWeek = daysOfWeek.length < 7
  const weekdayList = () => describeSet(daysOfWeek, (day) => formatWeekday(day, locale), list)
  const weekdayPhrase = () => {
    if (daysOfWeek.join() === "1,2,3,4,5") return labels.onWeekdays
    if (daysOfWeek.join() === "0,6") return labels.onWeekends
    return labels.onDaysOfWeek(weekdayList())
  }
  const monthDayPhrase = () =>
    labels.onDaysOfMonth(describeSet(daysOfMonth, String, list), daysOfMonth.length)

  let leading = ""
  let dayPhrase = ""
  if (restrictsDayOfMonth && restrictsDayOfWeek) {
    dayPhrase =
      schedule.dayOfMonthStar || schedule.dayOfWeekStar
        ? labels.dayOfMonthAndWeek(monthDayPhrase(), weekdayPhrase())
        : labels.dayOfMonthOrWeek(monthDayPhrase(), weekdayPhrase())
  } else if (restrictsDayOfWeek) {
    if (needsDay) {
      // "Every weekday at 9:00 AM" reads better than "At 9:00 AM on weekdays".
      if (daysOfWeek.join() === "1,2,3,4,5") leading = labels.everyWeekday
      else if (daysOfWeek.join() === "0,6") leading = labels.everyWeekendDay
      else leading = labels.everyDaysOfWeek(weekdayList())
    } else {
      dayPhrase = weekdayPhrase()
    }
  } else if (restrictsDayOfMonth) {
    dayPhrase = monthDayPhrase()
  } else if (needsDay) {
    leading = labels.everyDay
  }

  /* Which months. */
  const monthFormat = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" })
  const monthPhrase =
    months.length === 12
      ? ""
      : labels.inMonths(describeSet(months, (month) => monthFormat.format(Date.UTC(2000, month - 1, 1)), list))

  const sentence = [leading, timePhrase, dayPhrase, monthPhrase].filter(Boolean).join(" ")
  return sentence.charAt(0).toLocaleUpperCase(locale as string | undefined) + sentence.slice(1)
}

// --- input (Honest UI, input.tsx) ---
function Input({
  className,
  size = "default",
  variant = "default",
  ...props
}: Omit<InputPrimitive.Props, "size"> & {
  size?: "sm" | "default" | "lg" | number
  variant?: "default" | "borderless"
}) {
  return (
    <span
      data-hui=""
      data-slot="input-control"
      data-disabled={props.disabled ? "" : undefined}
      data-variant={variant}
      className={cn(
        "relative flex min-h-[var(--hui-density-control-height,36px)] w-full items-center overflow-hidden rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] motion-safe:[transition:var(--hui-transition-interactive)] not-focus-within:not-has-[input:is([data-invalid],[aria-invalid=true],[data-disabled],:read-only)]:not-data-disabled:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] focus-within:border-[var(--hui-color-border-accent-emphasis)] focus-within:bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] focus-within:outline-2 focus-within:outline-solid focus-within:outline-transparent focus-within:shadow-[var(--hui-focus-ring-field)] focus-within:outline-offset-[var(--hui-focus-ring-offset-inset-border)] has-[input[data-active=true]]:border-[var(--hui-color-border-accent-emphasis)] has-[input[data-invalid]]:border-[var(--hui-color-border-danger-emphasis)] has-[input[data-invalid]]:focus-within:border-[var(--hui-color-border-danger-emphasis-hover)] has-[input[aria-invalid=true]]:border-[var(--hui-color-border-danger-emphasis)] has-[input[aria-invalid=true]]:focus-within:border-[var(--hui-color-border-danger-emphasis-hover)] has-[input:is([data-invalid],[aria-invalid=true])]:focus-within:shadow-[var(--hui-focus-ring-field-danger)] has-[input[readonly]]:bg-[var(--hui-color-background-base-secondary)] has-[input[data-disabled]]:cursor-not-allowed has-[input[data-disabled]]:border-[var(--hui-color-border-base-primary)] has-[input[data-disabled]]:bg-[var(--hui-color-background-base-secondary)] data-disabled:cursor-not-allowed data-disabled:border-[var(--hui-color-border-base-primary)] data-disabled:bg-[var(--hui-color-background-base-secondary)]",
        size === "sm" && "min-h-[var(--hui-control-height-sm,var(--hui-space-8))]",
        size === "lg" && "min-h-[var(--hui-control-height-lg,44px)]",
        variant === "borderless" &&
          "border-transparent focus-within:border-transparent focus-within:outline-none has-[input:focus-visible]:shadow-[var(--hui-focus-ring-shadow)]",
        className
      )}
    >
      <InputPrimitive
        data-slot="input"
        className={cn(
          "m-0 box-border h-[calc(var(--hui-density-control-height,36px)-2px)] w-full min-w-0 rounded-none border-0 bg-transparent pe-[var(--hui-field-padding-inline,var(--hui-space-3))] ps-[var(--hui-field-padding-inline,var(--hui-space-3))] text-[var(--hui-color-foreground-base-primary)] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] placeholder:text-[var(--hui-color-foreground-base-tertiary)] placeholder:[font-size:var(--hui-font-size-control,13px)] placeholder:[font-weight:var(--hui-font-weight-regular)] placeholder:[letter-spacing:var(--hui-letter-spacing-control,-0.003em)] placeholder:[line-height:var(--hui-line-height-control,16px)] data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-tertiary)]",
          size === "sm" &&
            "h-[calc(var(--hui-control-height-sm,var(--hui-space-8))-2px)]",
          size === "lg" && "h-[calc(var(--hui-control-height-lg,44px)-2px)]",
          props.type === "search" &&
            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
          // A file input does not center its text, so the line height is set
          // to the input height for each size.
          props.type === "file" &&
            "cursor-pointer text-[var(--hui-color-foreground-base-secondary)] [line-height:calc(var(--hui-density-control-height,36px)-2px)] file:me-3 file:h-full file:cursor-pointer file:border-0 file:bg-transparent file:p-0 file:[font-size:var(--hui-font-size-control,13px)] file:[line-height:inherit] file:font-medium file:text-[var(--hui-color-foreground-base-primary)]",
          props.type === "file" &&
            size === "sm" &&
            "[line-height:calc(var(--hui-control-height-sm,var(--hui-space-8))-2px)]",
          props.type === "file" &&
            size === "lg" &&
            "[line-height:calc(var(--hui-control-height-lg,44px)-2px)]"
        )}
        size={typeof size === "number" ? size : undefined}
        {...props}
      />
    </span>
  )
}

export { Input }

// --- checkbox (Honest UI, checkbox.tsx) ---
const checkboxVariants = cva(
  "inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[min(var(--hui-radius-1),4px)] border border-[var(--hui-color-border-choice,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] bg-[var(--hui-color-background-base-primary)] outline-none motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out),border-color_var(--hui-duration-fast)_var(--hui-ease-out),box-shadow_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-press)_var(--hui-ease-out)] not-data-disabled:not-data-checked:not-data-indeterminate:not-data-invalid:not-aria-invalid:not-data-readonly:hover:border-[var(--hui-neutral-11)] not-data-disabled:not-data-readonly:not-data-checked:not-data-indeterminate:hover:bg-[var(--hui-color-background-base-primary-hover)] not-data-disabled:not-data-readonly:active:scale-[var(--hui-scale-pressed-strong)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] data-checked:border-transparent data-checked:bg-[var(--hui-color-background-accent-emphasis)] data-checked:shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))] not-data-disabled:not-data-readonly:data-checked:hover:bg-[var(--hui-color-background-accent-emphasis-hover)] data-indeterminate:border-transparent data-indeterminate:bg-[var(--hui-color-background-accent-emphasis)] data-indeterminate:shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))] not-data-disabled:not-data-readonly:data-indeterminate:hover:bg-[var(--hui-color-background-accent-emphasis-hover)] data-readonly:cursor-default data-readonly:bg-[var(--hui-color-background-base-secondary)] data-readonly:data-checked:border-[var(--hui-color-border-base-tertiary)] data-readonly:data-checked:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:data-checked:shadow-none data-readonly:data-indeterminate:border-[var(--hui-color-border-base-tertiary)] data-readonly:data-indeterminate:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:data-indeterminate:shadow-none data-invalid:border-[var(--hui-color-border-danger-emphasis)] data-invalid:data-checked:bg-[var(--hui-color-background-danger-emphasis)] data-invalid:data-indeterminate:bg-[var(--hui-color-background-danger-emphasis)] data-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)] aria-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:data-checked:bg-[var(--hui-color-background-danger-emphasis)] aria-invalid:data-indeterminate:bg-[var(--hui-color-background-danger-emphasis)] aria-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)] data-disabled:cursor-not-allowed data-disabled:border-[var(--hui-color-border-base-secondary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:shadow-none data-disabled:data-checked:border-[var(--hui-color-border-base-secondary)] data-disabled:data-checked:bg-[var(--hui-color-background-neutral-secondary)] data-disabled:data-indeterminate:border-[var(--hui-color-border-base-secondary)] data-disabled:data-indeterminate:bg-[var(--hui-color-background-neutral-secondary)]",
  {
    variants: {
      size: {
        large:
          "size-[var(--hui-space-5)] min-h-[var(--hui-space-5)] min-w-[var(--hui-space-5)]",
        small:
          "size-[var(--hui-space-4)] min-h-[var(--hui-space-4)] min-w-[var(--hui-space-4)]",
      },
    },
    defaultVariants: {
      size: "large",
    },
  }
)

type CheckboxProps = CheckboxPrimitive.Root.Props &
  VariantProps<typeof checkboxVariants>

function Checkbox({ className, size, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(checkboxVariants({ size }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex size-full items-center justify-center text-[var(--hui-color-foreground-accent-emphasis)] data-readonly:text-[var(--hui-color-foreground-base-primary)] data-disabled:text-[var(--hui-color-foreground-base-tertiary)] motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:scale-80 data-ending-style:opacity-0 data-starting-style:scale-80 data-starting-style:opacity-0 data-unchecked:opacity-0 [&_svg]:size-full"
        render={(props, state) => (
          <span {...props}>
            {state.indeterminate ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5.252 12h13.496" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
              </svg>
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}

const checkboxGroupVariants = cva(
  "flex flex-col gap-[var(--hui-space-3)]",
  {
    variants: {
      orientation: {
        vertical: "flex-col",
        horizontal: "flex-row flex-wrap",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  }
)

type CheckboxGroupProps = Omit<CheckboxGroupPrimitive.Props, "orientation"> &
  VariantProps<typeof checkboxGroupVariants>

function CheckboxGroup({
  className,
  orientation,
  ...props
}: CheckboxGroupProps) {
  return (
    <CheckboxGroupPrimitive
      data-slot="checkbox-group"
      className={cn(checkboxGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

export { Checkbox, CheckboxGroup, checkboxVariants, checkboxGroupVariants }

// --- density (Honest UI, density.tsx) ---
type Density = "compact" | "default" | "comfortable"

const DensityContext = React.createContext<Density | undefined>(undefined)

/**
 * The density of the nearest `DensityScope` or `DensityProvider`, or
 * `undefined` outside one. A bare `data-density` attribute is CSS-only and is
 * not visible here.
 */
function useDensity(): Density | undefined {
  return React.useContext(DensityContext)
}

/**
 * Shares a density with descendants without rendering an element. Use it when
 * the element that carries `data-density` is rendered elsewhere.
 */
function DensityProvider({
  density,
  children,
}: {
  density: Density
  children: React.ReactNode
}) {
  return (
    <DensityContext.Provider value={density}>{children}</DensityContext.Provider>
  )
}

/**
 * Sets the density for a section. Popups such as menus and select lists are
 * portaled out of the section's DOM subtree, so they read the density from
 * this component rather than from CSS inheritance.
 */
function DensityScope({
  density,
  children,
  ...props
}: React.ComponentPropsWithRef<"div"> & { density: Density }) {
  return (
    <div data-slot="density-scope" data-density={density} {...props}>
      <DensityProvider density={density}>{children}</DensityProvider>
    </div>
  )
}

export { DensityProvider, DensityScope, useDensity, type Density }

// --- select (Honest UI, select.tsx) ---
type ItemType = {
  leadingIcon?: React.ReactNode
  children: React.ReactNode
  value: string
}

type ValueType = Omit<ItemType, "children"> & {
  children: React.ReactNode
}

type CommonProps = {
  autocomplete?: boolean
  autocompleteMode?: "auto" | "manual"
  searchValue?: string
  onSearch?: (value: string) => void
  defaultSearchValue?: string
}

type PrimitiveRootProps = Omit<
  SelectPrimitive.Root.Props<string, false>,
  | "children"
  | "defaultValue"
  | "items"
  | "multiple"
  | "onValueChange"
  | "value"
>

type BaseSelectProps = PrimitiveRootProps &
  CommonProps & {
    children?: React.ReactNode
    items?: unknown
  }

type SingleSelectProps = BaseSelectProps & {
  multiple?: false
  value?: string | null
  onValueChange?: (value: string | null) => void
  defaultValue?: string | null
}

type MultipleSelectProps = BaseSelectProps & {
  multiple: true
  value?: string[]
  onValueChange?: (value: string[]) => void
  defaultValue?: string[]
}

type SelectRootProps = SingleSelectProps | MultipleSelectProps

type SelectContextValue = CommonProps & {
  value?: string | string[] | null
  registerItem: (item: ItemType) => void
  unregisterItem: (value: string) => void
  multiple: boolean
  items: Record<string, ItemType>
  hasItems: boolean
}

type UseSelectContext = SelectContextValue & {
  shouldFilter: boolean
}

const SelectContext = React.createContext<SelectContextValue | undefined>(
  undefined
)

function useSelectContext(): UseSelectContext {
  const context = React.useContext(SelectContext)

  if (!context) {
    throw new Error("Select components must be used within Select")
  }

  return {
    ...context,
    shouldFilter: Boolean(
      context.autocomplete &&
        context.autocompleteMode === "auto" &&
        context.searchValue?.length
    ),
  }
}

function normalizeItems(items: unknown): Record<string, ItemType> {
  const normalized: Record<string, ItemType> = {}

  function addItems(value: unknown) {
    if (Array.isArray(value)) {
      value.forEach(addItems)
      return
    }

    if (typeof value === "string") {
      normalized[value] = { children: value, value }
      return
    }

    if (!value || typeof value !== "object" || React.isValidElement(value)) {
      return
    }

    const record = value as Record<string, unknown>

    if ("items" in record && Array.isArray(record.items)) {
      addItems(record.items)
      return
    }

    if ("value" in record) {
      const itemValue = record.value == null ? "" : String(record.value)
      normalized[itemValue] = {
        children:
          (record.label as React.ReactNode) ??
          (record.children as React.ReactNode) ??
          itemValue,
        leadingIcon: record.leadingIcon as React.ReactNode,
        value: itemValue,
      }
      return
    }

    Object.entries(record).forEach(([itemValue, label]) => {
      normalized[itemValue] = {
        children: label as React.ReactNode,
        value: itemValue,
      }
    })
  }

  addItems(items)
  return normalized
}

function SelectRoot(props: SelectRootProps) {
  const {
    children,
    value: providedValue,
    onValueChange,
    defaultValue,
    autocomplete,
    autocompleteMode = "auto",
    searchValue: providedSearchValue,
    onSearch,
    defaultSearchValue = "",
    open: providedOpen,
    defaultOpen = false,
    onOpenChange,
    multiple = false,
    items: itemsProp,
    ...rootProps
  } = props

  const [internalValue, setInternalValue] = React.useState<
    string | string[] | null | undefined
  >(defaultValue)
  const [internalSearchValue, setInternalSearchValue] =
    React.useState(defaultSearchValue)
  const [registeredItems, setRegisteredItems] = React.useState<
    Record<string, ItemType>
  >({})

  const computedValue =
    providedValue === undefined ? internalValue : providedValue
  const searchValue =
    providedSearchValue === undefined
      ? internalSearchValue
      : providedSearchValue

  const handleValueChange = React.useCallback(
    (nextValue: string | string[] | null) => {
      if (providedValue === undefined) {
        setInternalValue(nextValue)
      }

      if (multiple) {
        ;(onValueChange as MultipleSelectProps["onValueChange"])?.(
          nextValue as string[]
        )
      } else {
        ;(onValueChange as SingleSelectProps["onValueChange"])?.(
          nextValue as string | null
        )
      }
    },
    [multiple, onValueChange, providedValue]
  )

  const handleSearchValueChange = React.useCallback(
    (nextValue: string) => {
      if (providedSearchValue === undefined) {
        setInternalSearchValue(nextValue)
      }
      onSearch?.(nextValue)
    },
    [onSearch, providedSearchValue]
  )

  const registerItem = React.useCallback((item: ItemType) => {
    setRegisteredItems((currentItems) => ({
      ...currentItems,
      [item.value]: item,
    }))
  }, [])

  const unregisterItem = React.useCallback((value: string) => {
    setRegisteredItems((currentItems) => {
      const nextItems = { ...currentItems }
      delete nextItems[value]
      return nextItems
    })
  }, [])

  const normalizedItems = React.useMemo(
    () => normalizeItems(itemsProp),
    [itemsProp]
  )
  const items = React.useMemo(
    () => ({ ...normalizedItems, ...registeredItems }),
    [normalizedItems, registeredItems]
  )

  const contextValue = React.useMemo<SelectContextValue>(
    () => ({
      value: computedValue,
      registerItem,
      unregisterItem,
      autocomplete,
      autocompleteMode,
      searchValue,
      onSearch,
      defaultSearchValue,
      multiple,
      items,
      hasItems: itemsProp !== undefined,
    }),
    [
      autocomplete,
      autocompleteMode,
      computedValue,
      defaultSearchValue,
      items,
      itemsProp,
      multiple,
      onSearch,
      registerItem,
      searchValue,
      unregisterItem,
    ]
  )

  if (autocomplete) {
    const comboboxProps = {
      ...rootProps,
      value: providedValue,
      defaultValue,
      onValueChange: handleValueChange,
      inputValue: providedSearchValue,
      defaultInputValue: defaultSearchValue,
      onInputValueChange: handleSearchValueChange,
      open: providedOpen,
      defaultOpen,
      onOpenChange,
      multiple,
      modal: true,
      filter: itemsProp === undefined ? null : undefined,
      items: itemsProp,
      loopFocus: false,
      autoHighlight: true,
    } as ComboboxPrimitive.Root.Props<string, boolean>

    return (
      <SelectContext.Provider value={contextValue}>
        <ComboboxPrimitive.Root<string, boolean> {...comboboxProps}>
          {children}
        </ComboboxPrimitive.Root>
      </SelectContext.Provider>
    )
  }

  const selectProps = {
    ...rootProps,
    value: providedValue,
    defaultValue,
    onValueChange: handleValueChange,
    open: providedOpen,
    defaultOpen,
    onOpenChange,
    multiple,
    modal: true,
  } as SelectPrimitive.Root.Props<string, boolean>

  return (
    <SelectContext.Provider value={contextValue}>
      <SelectPrimitive.Root<string, boolean> {...selectProps}>
        {children}
      </SelectPrimitive.Root>
    </SelectContext.Provider>
  )
}

SelectRoot.displayName = "Select"

const selectTriggerVariants = cva(
  "flex items-center justify-between rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-primary)] outline-none select-none [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] motion-safe:[transition:var(--hui-transition-interactive)] not-data-disabled:not-data-readonly:hover:cursor-pointer data-readonly:bg-[var(--hui-color-background-base-secondary)] data-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:border-[var(--hui-color-border-danger-emphasis)] data-invalid:focus-visible:shadow-[var(--hui-focus-ring-field-danger)] aria-invalid:focus-visible:shadow-[var(--hui-focus-ring-field-danger)] data-invalid:focus-visible:border-[var(--hui-color-border-danger-emphasis-hover)] aria-invalid:focus-visible:border-[var(--hui-color-border-danger-emphasis-hover)] focus:not-focus-visible:outline-none focus-visible:border-[var(--hui-color-border-accent-emphasis)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-transparent focus-visible:shadow-[var(--hui-focus-ring-field)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset-border)] data-disabled:pointer-events-none data-disabled:bg-[var(--hui-color-background-base-secondary)] data-disabled:text-[var(--hui-color-foreground-base-tertiary)] disabled:pointer-events-none disabled:bg-[var(--hui-color-background-base-secondary)] disabled:text-[var(--hui-color-foreground-base-tertiary)] data-[multiselectable=true]:py-[var(--hui-space-2)]",
  {
    variants: {
      size: {
        small:
          "min-h-[var(--hui-control-height-sm,var(--hui-space-8))] overflow-hidden px-[var(--hui-field-padding-inline,var(--hui-space-3))] py-[var(--hui-space-1)]",
        medium:
          "min-h-[var(--hui-density-control-height,36px)] overflow-hidden px-[var(--hui-field-padding-inline,var(--hui-space-3))] py-[calc(var(--hui-density-control-padding-block,var(--hui-space-3))-1px)]",
        large: "min-h-[var(--hui-control-height-lg,44px)] overflow-hidden px-[var(--hui-space-4)] py-[var(--hui-space-3)]",
      },
      variant: {
        outline:
          "border-[0.5px] border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] not-data-disabled:not-data-readonly:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] data-disabled:border-[var(--hui-color-border-base-primary)]",
        text: "border-0 not-data-disabled:not-data-readonly:hover:bg-[var(--hui-color-background-base-primary-hover)] not-data-disabled:not-data-readonly:active:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:bg-transparent",
      },
    },
    defaultVariants: {
      size: "medium",
      variant: "outline",
    },
  }
)

type SelectTriggerProps = Omit<
  React.ComponentProps<"button">,
  "size"
> &
  Omit<VariantProps<typeof selectTriggerVariants>, "size"> & {
    size?: "sm" | "default" | "lg" | "small" | "medium"
    nativeButton?: boolean
  }

function SelectTrigger({
  ref,
  size = "medium",
  variant,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: SelectTriggerProps) {
  const { multiple, autocomplete } = useSelectContext()
  const resolvedSize = size === "sm" || size === "small" ? "small" : size === "lg" ? "large" : "medium"
  const TriggerPrimitive = autocomplete
    ? ComboboxPrimitive.Trigger
    : SelectPrimitive.Trigger

  return (
    <TriggerPrimitive
      ref={ref}
      data-multiselectable={multiple ? true : undefined}
      data-size={resolvedSize}
      data-hui=""
      data-slot="select-trigger"
      data-variant={variant ?? "outline"}
      className={cn(
        selectTriggerVariants({ size: resolvedSize, variant }),
        className
      )}
      aria-label={ariaLabel}
      {...props}
    >
      <span
        className={cn(
          "flex flex-1 items-center overflow-hidden text-ellipsis whitespace-nowrap [font-style:normal] [font-weight:var(--hui-font-weight-regular)]",
          resolvedSize === "small"
            ? "gap-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-sm,var(--hui-font-size-small))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-control)]"
            : "gap-[var(--hui-space-2)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)]"
        )}
        data-slot="select-trigger-content"
      >
        {children}
      </span>
      <ChevronDownIcon
        aria-hidden="true"
        className={cn(
          "shrink-0 text-[var(--hui-color-foreground-base-secondary)]",
          resolvedSize === "small"
            ? "ms-[var(--hui-space-2)] size-[var(--hui-space-4)]"
            : "ms-[var(--hui-space-3)] size-[var(--hui-space-5)]"
        )}
        data-slot="select-trigger-icon"
      />
    </TriggerPrimitive>
  )
}

SelectTrigger.displayName = "Select.Trigger"

type SelectValueProps = Omit<React.ComponentProps<"span">, "children"> & {
  placeholder?: string
  children?:
    | ((value?: ValueType | ValueType[]) => React.ReactNode)
    | React.ReactNode
}

function SelectValue({
  children,
  placeholder,
  className,
  ...props
}: SelectValueProps) {
  const { value, items, multiple } = useSelectContext()
  const placeholderContent = placeholder ?? items[""]?.children
  const hasValue = multiple
    ? Array.isArray(value) && value.length > 0
    : value !== undefined && value !== null && value !== ""

  const item = React.useMemo(() => {
    if (!hasValue) return undefined

    if (multiple && Array.isArray(value)) {
      return value.map(
        (itemValue) =>
          items[itemValue] ?? {
            children: itemValue,
            value: itemValue,
          }
      )
    }

    const itemValue = String(value)
    return (
      items[itemValue] ?? {
        children: itemValue,
        value: itemValue,
      }
    )
  }, [hasValue, items, multiple, value])

  if (!hasValue) {
    return (
      <span
        data-placeholder=""
        data-slot="select-value"
        className={cn(
          "text-[var(--hui-color-foreground-base-tertiary)]",
          className
        )}
        {...props}
      >
        {placeholderContent}
      </span>
    )
  }

  if (typeof children === "function") {
    return (
      <span data-slot="select-value" className={className} {...props}>
        {children(item)}
      </span>
    )
  }

  if (children) {
    return (
      <span data-slot="select-value" className={className} {...props}>
        {children}
      </span>
    )
  }

  if (Array.isArray(item)) {
    return <SelectMultipleValue data={item} />
  }

  return (
    <span data-slot="select-value" className={className} {...props}>
      <span
        className="flex h-full max-w-full flex-1 items-center gap-[var(--hui-space-3)] overflow-hidden text-ellipsis whitespace-nowrap in-data-[size=small]:gap-[var(--hui-space-2)]"
        data-slot="select-value-content"
      >
        {typeof item?.children === "string" && item.leadingIcon && (
          <span
            className="flex shrink-0 items-center justify-center [&_svg]:size-[var(--hui-space-5)] in-data-[size=small]:[&_svg]:size-[var(--hui-space-4)]"
            data-slot="select-value-icon"
          >
            {item.leadingIcon}
          </span>
        )}
        {item?.children ?? String(value)}
      </span>
    </span>
  )
}

SelectValue.displayName = "Select.Value"

function calculateTextWidth(text: string, fontSize = 11) {
  return text.length * fontSize * 0.6
}

function SelectMultipleValue({ data = [] }: { data: ItemType[] }) {
  const containerRef = React.useRef<HTMLSpanElement>(null)
  const [visibleCount, setVisibleCount] = React.useState(data.length)
  const [containerWidth, setContainerWidth] = React.useState(0)

  React.useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === "undefined") return

    const resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        setContainerWidth(Math.max(0, entry.contentRect.width - 70))
      })
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    if (!containerRef.current || data.length === 0 || containerWidth === 0) {
      return
    }

    const chipWidths = data.map((item) => {
      const text =
        typeof item.children === "string" ? item.children : item.value
      const iconWidth = item.leadingIcon ? 16 : 0
      return calculateTextWidth(text) + 8 + iconWidth
    })

    let totalWidth = chipWidths[0] ?? 0
    let count = data.length > 0 ? 1 : 0

    for (let index = 1; index < data.length; index += 1) {
      const newWidth = totalWidth + (chipWidths[index] ?? 0)
      if (newWidth > containerWidth) break
      count += 1
      totalWidth = newWidth
    }

    setVisibleCount(count)
  }, [containerWidth, data])

  return (
    <span
      ref={containerRef}
      className="flex h-full max-w-full flex-1 items-center gap-[var(--hui-space-2)] overflow-hidden whitespace-nowrap"
      data-slot="select-value"
    >
      {data.slice(0, visibleCount).map((item) => (
        <span
          key={item.value}
          className="inline-flex min-w-0 shrink-0 items-center gap-[var(--hui-space-1)] rounded-[var(--hui-radius-1)] bg-[var(--hui-color-background-neutral-secondary)] px-[var(--hui-space-2)] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-mini)] [line-height:var(--hui-line-height-mini)]"
          data-slot="select-value-chip"
        >
          {item.leadingIcon && (
            <span className="flex size-[var(--hui-space-4)] items-center justify-center [&_svg]:size-full">
              {item.leadingIcon}
            </span>
          )}
          {typeof item.children === "string" ? item.children : item.value}
        </span>
      ))}
      {data.length > visibleCount && (
        <span
          className="shrink-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)]"
          data-slot="select-value-overflow"
        >
          +{data.length - visibleCount}
        </span>
      )}
    </span>
  )
}

type SelectContentProps = SelectPrimitive.Popup.Props & {
  searchPlaceholder?: string
  sideOffset?: SelectPrimitive.Positioner.Props["sideOffset"]
  side?: SelectPrimitive.Positioner.Props["side"]
  align?: SelectPrimitive.Positioner.Props["align"]
  alignItemWithTrigger?: SelectPrimitive.Positioner.Props["alignItemWithTrigger"]
}

function SelectContent({
  className,
  children,
  searchPlaceholder = "Search...",
  sideOffset = 4,
  side = "bottom",
  align = "start",
  alignItemWithTrigger = false,
  ...props
}: SelectContentProps) {
  const { autocomplete, multiple } = useSelectContext()
  const density = useDensity()
  const contentClassName = cn(
    "relative box-border max-h-[min(320px,var(--available-height))] min-w-(--anchor-width) origin-(--transform-origin) overflow-auto rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] [--hui-select-padding:var(--hui-space-2)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-starting-style:scale-[0.97] data-[side=none]:data-starting-style:scale-100 data-[side=none]:data-starting-style:opacity-100 data-[side=none]:data-starting-style:transition-none data-[side=none]:data-ending-style:transition-none has-[[data-slot=select-list]:empty]:[&_[data-slot=select-search]]:border-b-0 has-[[data-slot=select-list]:not(:has([data-slot=select-item]:not([data-hidden=true])))]:[&_[data-slot=select-search]]:border-b-0 will-change-[opacity]",
    className
  )

  if (autocomplete) {
    return (
      <ComboboxPrimitive.Portal keepMounted>
        <ComboboxPrimitive.Positioner
          sideOffset={sideOffset}
          side={side}
          align={align}
          className="z-[var(--hui-z-index-portal)]"
          data-slot="select-positioner"
        >
          <ComboboxPrimitive.Popup
            className={contentClassName}
            data-multiselectable={multiple ? true : undefined}
            data-hui=""
          data-slot="select-content"
            data-density={density}
            {...props}
          >
            <ComboboxPrimitive.Input
              placeholder={searchPlaceholder}
              className="sticky top-0 z-2 w-full rounded-t-[var(--hui-radius-2)] border-0 border-b-[0.5px] border-b-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] px-[var(--hui-space-4)] py-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-primary)] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)]"
              size={12}
              data-slot="select-search"
            />
            <ComboboxPrimitive.List
              className="p-[var(--hui-select-padding)] empty:p-0 [&:not(:has([data-slot=select-item]:not([data-hidden=true])))]:p-0"
              data-slot="select-list"
            >
              {children}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    )
  }

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        sideOffset={sideOffset}
        side={side}
        align={align}
        alignItemWithTrigger={alignItemWithTrigger}
        className="z-[var(--hui-z-index-portal)]"
        data-slot="select-positioner"
      >
        <SelectPrimitive.Popup
          className={contentClassName}
          data-multiselectable={multiple ? true : undefined}
          data-hui=""
          data-slot="select-content"
          data-density={density}
          {...props}
        >
          <SelectPrimitive.List
            className="p-[var(--hui-select-padding)]"
            data-slot="select-list"
          >
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

SelectContent.displayName = "Select.Content"

function getTextContent(node: React.ReactNode): string {
  return React.Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child)
      }
      if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
        return getTextContent(child.props.children)
      }
      return ""
    })
    .join(" ")
}

type SelectItemProps = SelectPrimitive.Item.Props & {
  leadingIcon?: React.ReactNode
}

function SelectItem({
  className,
  children,
  value: providedValue,
  leadingIcon,
  disabled,
  ...props
}: SelectItemProps) {
  const value = providedValue == null ? "" : String(providedValue)
  const primitiveValue = providedValue == null ? null : value
  const {
    registerItem,
    unregisterItem,
    autocomplete,
    searchValue,
    value: selectValue,
    shouldFilter,
    hasItems,
    multiple,
  } = useSelectContext()

  const isSelected = multiple
    ? Array.isArray(selectValue) && selectValue.includes(value)
    : value === selectValue
  const searchableText = `${value} ${getTextContent(children)}`.toLowerCase()
  const isMatched = searchableText.includes((searchValue ?? "").toLowerCase())
  const isHidden = shouldFilter && !hasItems && isSelected && !isMatched

  React.useLayoutEffect(() => {
    registerItem({ leadingIcon, children, value })
    return () => unregisterItem(value)
  }, [children, leadingIcon, registerItem, unregisterItem, value])

  if (shouldFilter && !hasItems && !isMatched && !isSelected) {
    return null
  }

  const element =
    typeof children === "string" ? (
      <>
        {leadingIcon && (
          <span
            className="flex shrink-0 items-center justify-center [&_svg]:size-[var(--hui-space-5)]"
            data-slot="select-item-icon"
          >
            {leadingIcon}
          </span>
        )}
        <span data-slot="select-item-text">{children}</span>
      </>
    ) : (
      children
    )

  const itemClassName = cn(
    "relative flex items-center gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] rounded-[var(--hui-radius-item,var(--hui-radius-2))] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] text-[var(--hui-color-foreground-base-primary)] whitespace-normal outline-none [word-break:break-word] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-[hidden=true]:hidden",
    className
  )
  const renderItem = (
    renderProps: React.HTMLAttributes<HTMLDivElement>,
    state: { selected: boolean }
  ) => (
    <div {...renderProps}>
      {multiple && (
        <Checkbox
          checked={state.selected}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none"
        />
      )}
      {element}
      {!multiple && state.selected && (
        <CheckIcon
          aria-hidden="true"
          className="ms-auto size-4 shrink-0 text-[var(--hui-color-foreground-base-primary)]"
        />
      )}
    </div>
  )

  if (autocomplete) {
    return (
      <ComboboxPrimitive.Item
        value={primitiveValue}
        className={itemClassName}
        data-hidden={isHidden || undefined}
        data-slot="select-item"
        disabled={disabled || isHidden}
        {...props}
        render={renderItem}
      />
    )
  }

  return (
    <SelectPrimitive.Item
      value={primitiveValue}
      className={itemClassName}
      data-hidden={isHidden || undefined}
      data-slot="select-item"
      disabled={disabled || isHidden}
      {...props}
      render={renderItem}
    />
  )
}

SelectItem.displayName = "Select.Item"

type SelectGroupProps = SelectPrimitive.Group.Props

function SelectGroup({ className, children, ...props }: SelectGroupProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return <>{children}</>

  const GroupPrimitive = autocomplete
    ? ComboboxPrimitive.Group
    : SelectPrimitive.Group

  return (
    <GroupPrimitive
      className={className}
      data-slot="select-group"
      {...props}
    >
      {children}
    </GroupPrimitive>
  )
}

SelectGroup.displayName = "Select.Group"

type SelectLabelProps = SelectPrimitive.GroupLabel.Props

function SelectLabel({ className, ...props }: SelectLabelProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return null

  const LabelPrimitive = autocomplete
    ? ComboboxPrimitive.GroupLabel
    : SelectPrimitive.GroupLabel

  return (
    <LabelPrimitive
      className={cn(
        "px-[var(--hui-space-3)] py-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-secondary)]",
        className
      )}
      data-slot="select-label"
      {...props}
    />
  )
}

SelectLabel.displayName = "Select.Label"

type SelectSeparatorProps = SelectPrimitive.Separator.Props

function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return null

  const SeparatorPrimitive = autocomplete
    ? ComboboxPrimitive.Separator
    : SelectPrimitive.Separator

  return (
    <SeparatorPrimitive
      className={cn(
        "my-[var(--hui-space-2)] h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] [margin-inline:calc(var(--hui-space-2)*-1)]",
        className
      )}
      data-slot="select-separator"
      {...props}
    />
  )
}

SelectSeparator.displayName = "Select.Separator"

const Select = Object.assign(SelectRoot, {
  Group: SelectGroup,
  Value: SelectValue,
  ScrollUpArrow: SelectPrimitive.ScrollUpArrow,
  ScrollDownArrow: SelectPrimitive.ScrollDownArrow,
  List: SelectPrimitive.List,
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
  Separator: SelectSeparator,
  Label: SelectLabel,
})

const SelectPopup = SelectContent
const SelectGroupLabel = SelectLabel

export {
  Select,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectPopup,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectGroupLabel,
  SelectSeparator,
  selectTriggerVariants,
  type ItemType,
  type SelectContentProps,
  type SelectItemProps,
  type SelectRootProps,
  type SelectTriggerProps,
  type SelectValueProps,
}

// --- separator (Honest UI, separator.tsx) ---
function Separator({
  className,
  orientation = "horizontal",
  size = "full",
  variant = "primary",
  ...props
}: SeparatorPrimitive.Props & {
  size?: "small" | "half" | "full"
  variant?: "primary" | "secondary" | "tertiary"
}) {
  // A vertical line fills its row even when the row has no set height, where
  // `h-full` is zero, unless the caller sizes it.
  const sized =
    typeof className === "string" &&
    /(?:^|[\s:])(?:h|min-h|size)-/.test(className)

  return (
    <SeparatorPrimitive
      data-slot="separator"
      data-size={size}
      data-variant={variant}
      orientation={orientation}
      className={cn(
        "m-0 shrink-0 cursor-default border-0",
        variant === "primary" &&
          "bg-[var(--hui-color-border-base-primary)]",
        variant === "secondary" &&
          "bg-[var(--hui-color-border-base-secondary)]",
        variant === "tertiary" &&
          "bg-[var(--hui-color-border-base-tertiary)]",
        size === "small" &&
          "data-[orientation=horizontal]:h-[0.5px] data-[orientation=horizontal]:w-[var(--hui-space-6)] data-[orientation=vertical]:h-[var(--hui-space-6)] data-[orientation=vertical]:w-[0.5px]",
        size === "half" &&
          "data-[orientation=horizontal]:h-[0.5px] data-[orientation=horizontal]:w-1/2 data-[orientation=vertical]:h-1/2 data-[orientation=vertical]:w-[0.5px]",
        size === "full" &&
          "data-[orientation=horizontal]:h-[0.5px] data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-[0.5px]",
        size === "full" &&
          orientation === "vertical" &&
          (sized ? "h-full" : "min-h-full self-stretch"),
        className
      )}
      {...props}
    />
  )
}

export { Separator }

// --- toggle (Honest UI, toggle.tsx) ---
const toggleVariants = cva(
  "box-border inline-flex w-auto shrink-0 cursor-pointer items-center justify-center gap-[var(--hui-space-2)] rounded-[var(--hui-radius-2)] border-0 bg-transparent px-[var(--toggle-padding,var(--hui-space-3))] text-[var(--hui-color-foreground-base-secondary)] outline-none h-[var(--toggle-size)] min-w-[var(--toggle-size)] [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] motion-safe:[transition:var(--hui-transition-interactive)] motion-safe:not-data-disabled:active:scale-[var(--hui-scale-pressed)] motion-safe:active:[transition:var(--hui-transition-pressed)] hover:bg-[var(--hui-color-background-base-primary-hover)] hover:text-[var(--hui-color-foreground-base-primary)] data-pressed:bg-[var(--hui-color-background-neutral-secondary)] data-pressed:text-[var(--hui-color-foreground-base-primary)] data-pressed:hover:bg-[var(--hui-color-background-neutral-secondary-hover)] data-disabled:pointer-events-auto data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:data-pressed:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:data-pressed:hover:bg-[var(--hui-color-background-neutral-secondary)] data-disabled:not-data-pressed:hover:bg-transparent focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: null,
        outline: null,
      },
      size: {
        "1": "[--toggle-size:var(--hui-space-4)] [--toggle-padding:0px]",
        "2": "[--toggle-size:var(--hui-space-5)] [--toggle-padding:0px]",
        "3": "[--toggle-size:var(--hui-space-6)] [--toggle-padding:0px]",
        "4": "[--toggle-size:var(--hui-space-7)] [--toggle-padding:0px]",
        sm: "[--toggle-size:var(--hui-control-height-sm,var(--hui-space-8))]",
        default: "[--toggle-size:var(--hui-density-control-height,36px)]",
        lg: "[--toggle-size:var(--hui-control-height-lg,44px)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const ToggleGroupContext =
  React.createContext<VariantProps<typeof toggleVariants> | null>(null)

function Toggle({
  className,
  children,
  variant,
  size,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)

  const resolvedVariant = context?.variant ?? variant
  const resolvedSize = context?.size ?? size

  return (
    <TogglePrimitive
      data-slot="toggle"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      className={cn(
        toggleVariants({ variant: resolvedVariant, size: resolvedSize }),
        // Group items sit inside the group's padding, so the group matches the
        // height of a standalone control. Pressed items are raised like the
        // active tab rather than inset.
        context &&
          "h-[max(var(--hui-space-4),calc(var(--toggle-size)-2*var(--hui-space-1)))] min-w-[max(var(--hui-space-4),calc(var(--toggle-size)-2*var(--hui-space-1)))] rounded-[calc(var(--hui-radius-2)-var(--hui-space-1))] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset-border)] hover:bg-transparent data-pressed:bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))] data-pressed:shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))] data-pressed:hover:bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))] data-disabled:data-pressed:hover:bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))]",
        className
      )}
      {...props}
    >
      <span
        data-slot="toggle-content"
        className="flex h-full min-w-0 flex-1 items-center justify-center gap-[inherit] [&>svg]:max-h-full [&>svg]:max-w-full"
      >
        {children}
      </span>
    </TogglePrimitive>
  )
}

function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: ToggleGroupPrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      className={cn(
        "inline-flex w-fit items-center gap-[var(--hui-space-1)] overflow-clip rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-neutral-secondary)] p-[var(--hui-space-1)] shadow-[var(--hui-shadow-inset)] data-[orientation=vertical]:flex-col data-disabled:pointer-events-auto data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-tertiary)]",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: {
  className?: string
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <Separator
      orientation={orientation}
      // The fainter borders match the group's fill.
      variant="tertiary"
      className={cn(
        orientation === "vertical"
          ? "my-[var(--hui-space-2)] h-auto! self-stretch"
          : "mx-[var(--hui-space-2)] w-auto! self-stretch",
        className
      )}
      {...props}
    />
  )
}

export {
  Toggle,
  ToggleGroup,
  Toggle as ToggleGroupItem,
  ToggleGroupSeparator,
  toggleVariants,
}

// --- schedule-builder (Honest UI, schedule-builder.tsx) ---
/** 12px meta text. */
const metaText =
  "[font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"
/** 13px control and label text. */
const labelText =
  "[font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:20px]"
const bodyText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:20px]"

const KIND_ORDER: readonly ScheduleKind[] = ["minutes", "hours", "daily", "weekly", "monthly", "cron"]
const WEEK_ORDER: readonly ScheduleWeekday[] = [1, 2, 3, 4, 5, 6, 0]
const COMMON_TIME_ZONES = [
  "UTC",
  "America/Los_Angeles",
  "America/New_York",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
]

export type ScheduleBuilderChangeDetails = {
  /** The schedule as the controls see it. */
  schedule: Schedule
  /** Whether the expression parses. An invalid one is still reported, so a form can say why it cannot save. */
  valid: boolean
  error: CronError | null
  /** The sentence the summary shows, or `null` while the expression is invalid. */
  description: string | null
}

type ScheduleBuilderContextValue = {
  id: string
  schedule: Schedule
  expression: string
  error: CronError | null
  description: string | null
  timeZone: string
  timeZones: readonly string[]
  setTimeZone: (timeZone: string) => void
  update: (schedule: Schedule) => void
  locale: Intl.LocalesArgument | undefined
  now: Date | null
  runCount: number
  disabled: boolean
  labels: ScheduleBuilderLabels
}

const ScheduleBuilderContext = React.createContext<ScheduleBuilderContextValue | null>(null)

function useScheduleBuilder(part: string) {
  const context = React.useContext(ScheduleBuilderContext)
  if (!context) throw new Error(`${part} must be used within a ScheduleBuilder.`)
  return context
}

function useControllableState<T>(controlled: T | undefined, initial: T) {
  const [internal, setInternal] = React.useState(initial)
  return [controlled === undefined ? internal : controlled, setInternal] as const
}

/** The viewer's zone is unknown on the server, so it is read after mounting. */
function useViewerTimeZone() {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => null
  )
}
const noopSubscribe = () => () => {}

let clockReading: Date | null = null

/** The current time, refreshed every minute. Read after mounting, so the server and browser render the same markup. */
function useMinuteClock() {
  return React.useSyncExternalStore(subscribeToClock, readClock, () => null)
}
function readClock() {
  if (clockReading === null || Date.now() - clockReading.getTime() >= 60_000) clockReading = new Date()
  return clockReading
}
function subscribeToClock(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000)
  return () => window.clearInterval(timer)
}

const expressionOf = (schedule: Schedule) =>
  schedule.kind === "cron" ? schedule.expression : scheduleToCron(schedule)

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type ScheduleBuilderProps = Omit<React.ComponentProps<"section">, "defaultValue" | "onChange"> & {
  /** A five-field cron expression. Friendly shapes open in the friendly controls; anything else opens as cron. */
  value?: string | undefined
  defaultValue?: string | undefined
  /** Runs on every edit, including while a typed expression is invalid. Check `details.valid` before saving. */
  onValueChange?: ((expression: string, details: ScheduleBuilderChangeDetails) => void) | undefined
  /** The IANA zone the schedule runs in and the preview is shown in. */
  timeZone?: string | undefined
  /** Defaults to the viewer's zone. */
  defaultTimeZone?: string | undefined
  onTimeZoneChange?: ((timeZone: string) => void) | undefined
  /** Zones offered in the menu. Defaults to the viewer's zone, UTC, and a few large cities. */
  timeZones?: readonly string[] | undefined
  /** How many upcoming runs the preview lists. Defaults to 5. */
  runCount?: number | undefined
  /** The instant the preview counts from. Defaults to the current time, refreshed every minute. */
  now?: Date | undefined
  locale?: Intl.LocalesArgument | undefined
  disabled?: boolean | undefined
  labels?: Partial<ScheduleBuilderLabels> | undefined
}

/**
 * Edits a recurring schedule as one cron expression. Common shapes get
 * friendly controls; the summary says the schedule in a sentence, and the
 * preview lists the next runs in the chosen time zone.
 */
function ScheduleBuilder({
  value,
  defaultValue = "0 9 * * 1-5",
  onValueChange,
  timeZone: timeZoneProp,
  defaultTimeZone,
  onTimeZoneChange,
  timeZones: timeZonesProp,
  runCount = 5,
  now: nowProp,
  locale,
  disabled = false,
  labels: labelsProp,
  className,
  children,
  ...props
}: ScheduleBuilderProps) {
  const id = React.useId()
  const labels = React.useMemo(
    () => ({ ...defaultScheduleBuilderLabels, ...labelsProp }),
    [labelsProp]
  )

  const [expression, setExpression] = useControllableState(value, defaultValue)
  const [schedule, setSchedule] = React.useState<Schedule>(() => scheduleFromCron(expression))

  // A new expression from outside replaces the draft; the draft's own expression does not.
  const [syncedExpression, setSyncedExpression] = React.useState(expression)
  if (expression !== syncedExpression) {
    setSyncedExpression(expression)
    if (expression !== expressionOf(schedule)) setSchedule(scheduleFromCron(expression))
  }

  const viewerTimeZone = useViewerTimeZone()
  const [chosenTimeZone, setChosenTimeZone] = useControllableState<string | undefined>(
    timeZoneProp,
    defaultTimeZone
  )
  const timeZone = chosenTimeZone ?? viewerTimeZone ?? "UTC"
  const timeZones = React.useMemo(() => {
    const zones = timeZonesProp ?? [viewerTimeZone, ...COMMON_TIME_ZONES]
    return [...new Set([timeZone, ...zones].filter((zone): zone is string => !!zone))].filter(
      isValidTimeZone
    )
  }, [timeZonesProp, viewerTimeZone, timeZone])

  const clock = useMinuteClock()
  const now = nowProp ?? clock

  const parsed = parseCron(expression)
  const error = parsed.ok ? null : parsed.error
  const description = parsed.ok ? describeCron(parsed.schedule, { locale, labels }) : null

  const update = (next: Schedule) => {
    const nextExpression = expressionOf(next)
    const result = parseCron(nextExpression)
    setSchedule(next)
    setSyncedExpression(nextExpression)
    setExpression(nextExpression)
    onValueChange?.(nextExpression, {
      schedule: next,
      valid: result.ok,
      error: result.ok ? null : result.error,
      description: result.ok ? describeCron(result.schedule, { locale, labels }) : null,
    })
  }

  const context: ScheduleBuilderContextValue = {
    id,
    schedule,
    expression,
    error,
    description,
    timeZone,
    timeZones,
    setTimeZone: (next) => {
      setChosenTimeZone(next)
      onTimeZoneChange?.(next)
    },
    update,
    locale,
    now,
    runCount,
    disabled,
    labels,
  }

  return (
    <ScheduleBuilderContext.Provider value={context}>
      <section
        data-slot="schedule-builder"
        data-invalid={error ? "" : undefined}
        aria-labelledby={props["aria-label"] || props["aria-labelledby"] ? undefined : `${id}-summary-label`}
        className={cn(
          "@container flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)]",
          "[&>*+*]:border-t-[0.5px] [&>*+*]:border-t-[var(--hui-color-border-base-primary)]",
          className
        )}
        {...props}
      >
        {children ?? (
          <>
            <ScheduleBuilderControls />
            <ScheduleBuilderSummary />
            <ScheduleBuilderPreview />
          </>
        )}
      </section>
    </ScheduleBuilderContext.Provider>
  )
}

/* -------------------------------------------------------------------------- */
/* Controls                                                                   */
/* -------------------------------------------------------------------------- */

function Row({
  label,
  labelId,
  alignStart = false,
  children,
}: {
  label: string
  labelId: string
  alignStart?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 max-w-full flex-wrap items-center gap-x-[var(--hui-space-3)] gap-y-[var(--hui-space-2)]",
        alignStart && "flex-1 basis-80 items-start"
      )}
    >
      <span
        id={labelId}
        className={cn(
          "shrink-0 text-[var(--hui-color-foreground-base-secondary)]",
          alignStart && "pt-2",
          labelText
        )}
      >
        {label}
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-[var(--hui-space-3)]">{children}</div>
    </div>
  )
}

const toTimeValue = (time: ScheduleTime) =>
  `${String(time.hour).padStart(2, "0")}:${String(time.minute).padStart(2, "0")}`

function TimeInput({
  time,
  labelledBy,
  onChange,
}: {
  time: ScheduleTime
  labelledBy: string
  onChange: (time: ScheduleTime) => void
}) {
  const { disabled } = useScheduleBuilder("ScheduleBuilderControls")
  return (
    <Input
      type="time"
      step={60}
      required
      value={toTimeValue(time)}
      disabled={disabled}
      aria-labelledby={labelledBy}
      onChange={(event) => {
        const match = /^(\d{2}):(\d{2})/.exec(event.currentTarget.value)
        if (match) onChange({ hour: Number(match[1]), minute: Number(match[2]) })
      }}
      className="w-32 tabular-nums [&_input]:[color-scheme:light_dark]"
    />
  )
}

function NumberSelect({
  value,
  options,
  format,
  labelledBy,
  onChange,
  width = "w-20",
}: {
  value: number
  options: readonly number[]
  format: (value: number) => string
  labelledBy: string
  onChange: (value: number) => void
  width?: string
}) {
  const { disabled } = useScheduleBuilder("ScheduleBuilderControls")
  const values = options.includes(value) ? options : [...options, value].sort((a, b) => a - b)
  const items = values.map((option) => ({ value: String(option), label: format(option) }))
  return (
    <Select
      items={items}
      value={String(value)}
      onValueChange={(next) => next !== null && onChange(Number(next))}
      disabled={disabled}
    >
      <SelectTrigger aria-labelledby={labelledBy} className={cn(width, "tabular-nums")}>
        <SelectValue />
      </SelectTrigger>
      <SelectPopup>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  )
}

const MINUTES_OF_HOUR = Array.from({ length: 12 }, (_, index) => index * 5)
const DAYS_OF_MONTH = Array.from({ length: 31 }, (_, index) => index + 1)

/** The kind menu and the controls for the chosen kind. */
function ScheduleBuilderControls({ className, ...props }: React.ComponentProps<"div">) {
  const { id, schedule, update, disabled, labels, locale, error } =
    useScheduleBuilder("ScheduleBuilderControls")
  const kindItems = KIND_ORDER.map((kind) => ({ value: kind, label: labels.kinds[kind] }))

  return (
    <div
      data-slot="schedule-builder-controls"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-[var(--hui-space-6)] gap-y-[var(--hui-space-4)] px-[var(--hui-space-5)] py-[var(--hui-space-5)]",
        className
      )}
      {...props}
    >
      <Row label={labels.frequency} labelId={`${id}-kind`}>
        <Select
          items={kindItems}
          value={schedule.kind}
          onValueChange={(kind) => kind && update(convertSchedule(schedule, kind as ScheduleKind))}
          disabled={disabled}
        >
          <SelectTrigger aria-labelledby={`${id}-kind`} className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            {kindItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </Row>

      {schedule.kind === "minutes" && (
        <Row label={labels.every} labelId={`${id}-every`}>
          <NumberSelect
            value={schedule.interval}
            options={MINUTE_INTERVALS}
            format={String}
            labelledBy={`${id}-every ${id}-unit`}
            onChange={(interval) => update({ kind: "minutes", interval })}
          />
          <span id={`${id}-unit`} className={cn("text-[var(--hui-color-foreground-base-secondary)]", labelText)}>
            {labels.minutesUnit(schedule.interval)}
          </span>
        </Row>
      )}

      {schedule.kind === "hours" && (
        <>
          <Row label={labels.every} labelId={`${id}-every`}>
            <NumberSelect
              value={schedule.interval}
              options={HOUR_INTERVALS}
              format={String}
              labelledBy={`${id}-every ${id}-unit`}
              onChange={(interval) => update({ ...schedule, interval })}
            />
            <span id={`${id}-unit`} className={cn("text-[var(--hui-color-foreground-base-secondary)]", labelText)}>
              {labels.hoursUnit(schedule.interval)}
            </span>
          </Row>
          <Row label={labels.atMinute} labelId={`${id}-minute`}>
            <NumberSelect
              value={schedule.minute}
              options={MINUTES_OF_HOUR}
              format={labels.minutePast}
              labelledBy={`${id}-minute`}
              onChange={(minute) => update({ ...schedule, minute })}
            />
          </Row>
        </>
      )}

      {schedule.kind === "weekly" && (
        <Row label={labels.on} labelId={`${id}-days`}>
          <ToggleGroup
            multiple
            aria-labelledby={`${id}-days`}
            value={schedule.days.map(String)}
            disabled={disabled}
            onValueChange={(next: unknown[]) => {
              const days = (next as string[]).map(Number) as ScheduleWeekday[]
              // A weekly schedule needs at least one day; the last one stays pressed.
              if (days.length > 0) update({ ...schedule, days: [...days].sort((a, b) => a - b) })
            }}
            className="max-w-full flex-wrap"
          >
            {WEEK_ORDER.map((day) => (
              <Toggle
                key={day}
                value={String(day)}
                aria-label={formatWeekday(day, locale)}
                className="min-w-8 px-[var(--hui-space-2)] @sm:min-w-10"
              >
                <span aria-hidden="true" className="@max-sm:hidden">{formatWeekday(day, locale, "short")}</span>
                <span aria-hidden="true" className="@sm:hidden">{formatWeekday(day, locale, "narrow")}</span>
              </Toggle>
            ))}
          </ToggleGroup>
        </Row>
      )}

      {schedule.kind === "monthly" && (
        <Row label={labels.onDay} labelId={`${id}-day`}>
          <NumberSelect
            value={schedule.day}
            options={DAYS_OF_MONTH}
            format={labels.dayOfMonth}
            labelledBy={`${id}-day`}
            onChange={(day) => update({ ...schedule, day })}
          />
        </Row>
      )}

      {(schedule.kind === "daily" || schedule.kind === "weekly" || schedule.kind === "monthly") && (
        <Row label={labels.at} labelId={`${id}-time`}>
          <TimeInput
            time={schedule.time}
            labelledBy={`${id}-time`}
            onChange={(time) => update({ ...schedule, time })}
          />
        </Row>
      )}

      {schedule.kind === "cron" && (
        <Row label={labels.expression} labelId={`${id}-expression`} alignStart>
          <div className="flex w-full min-w-0 flex-col gap-[var(--hui-space-2)]">
            <Input
              value={schedule.expression}
              disabled={disabled}
              spellCheck={false}
              autoComplete="off"
              aria-labelledby={`${id}-expression`}
              aria-describedby={`${id}-hint ${id}-error`}
              aria-invalid={error ? true : undefined}
              onChange={(event) => update({ kind: "cron", expression: event.currentTarget.value })}
              className="w-full max-w-72 [&_input]:font-mono [&_input]:tabular-nums"
            />
            <p
              id={`${id}-hint`}
              className={cn("m-0 font-mono text-[var(--hui-color-foreground-base-secondary)]", metaText)}
            >
              {labels.expressionHint}
            </p>
          </div>
        </Row>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Summary                                                                    */
/* -------------------------------------------------------------------------- */

/** The schedule in a sentence and as cron, or why the expression cannot be read. */
function ScheduleBuilderSummary({ className, ...props }: React.ComponentProps<"div">) {
  const { id, expression, description, error, schedule, labels } =
    useScheduleBuilder("ScheduleBuilderSummary")
  const note =
    schedule.kind === "monthly" && schedule.day > 28 ? labels.skipsShortMonths(schedule.day) : null

  return (
    <div
      data-slot="schedule-builder-summary"
      data-state={error ? "error" : "valid"}
      className={cn(
        "flex min-w-0 flex-col gap-[var(--hui-space-1)] bg-[var(--hui-color-background-base-secondary)] px-[var(--hui-space-5)] py-[var(--hui-space-3)]",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-[var(--hui-space-3)] gap-y-[var(--hui-space-1)]">
        <span
          id={`${id}-summary-label`}
          className={cn("shrink-0 text-[var(--hui-color-foreground-base-secondary)]", metaText)}
        >
          {labels.summary}
        </span>
        {/* Announced as the schedule changes. Kept mounted so the first change is read. */}
        <p
          id={`${id}-error`}
          role="status"
          className={cn(
            "m-0 flex min-w-0 flex-1 basis-48 items-start gap-[var(--hui-space-2)] [font-weight:var(--hui-font-weight-medium)]",
            bodyText
          )}
        >
          {error ? (
            <>
              <CircleAlertIcon
                aria-hidden="true"
                className="mt-[3px] size-3.5 shrink-0 text-[var(--hui-color-foreground-danger-primary)]"
              />
              <span className="min-w-0 break-words [font-weight:var(--hui-font-weight-regular)]">
                {labels.error(error)}
              </span>
            </>
          ) : (
            <span className="min-w-0 break-words">{description}</span>
          )}
        </p>
        <code
          data-slot="schedule-builder-expression"
          className={cn(
            "min-w-0 break-all font-mono text-[var(--hui-color-foreground-base-secondary)] tabular-nums",
            metaText
          )}
        >
          {expression.trim() || "—"}
        </code>
      </div>
      {note && (
        <p className={cn("m-0 text-[var(--hui-color-foreground-base-secondary)]", metaText)}>{note}</p>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Preview                                                                    */
/* -------------------------------------------------------------------------- */

function zoneLabel(timeZone: string, locale: Intl.LocalesArgument | undefined, at: Date) {
  const offset =
    new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "shortOffset" })
      .formatToParts(at)
      .find((part) => part.type === "timeZoneName")?.value ?? ""
  const name = timeZone === "UTC" ? "UTC" : (timeZone.split("/").pop() ?? timeZone).replaceAll("_", " ")
  return offset && offset !== "GMT" && name !== "UTC" ? `${name} (${offset})` : name
}

function relativeTime(target: Date, now: Date, locale: Intl.LocalesArgument | undefined) {
  const format = new Intl.RelativeTimeFormat(locale as string | undefined, { numeric: "auto" })
  const minutes = Math.round((target.getTime() - now.getTime()) / 60_000)
  if (Math.abs(minutes) < 60) return format.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 48) return format.format(hours, "hour")
  const days = Math.round(hours / 24)
  if (Math.abs(days) < 60) return format.format(days, "day")
  return format.format(Math.round(days / 30), "month")
}

/** The time zone menu and the next runs, read in that zone. */
function ScheduleBuilderPreview({ className, ...props }: React.ComponentProps<"div">) {
  const { id, expression, error, timeZone, timeZones, setTimeZone, locale, now, runCount, disabled, labels } =
    useScheduleBuilder("ScheduleBuilderPreview")

  const runs: ScheduleRun[] = React.useMemo(
    () => (now && !error ? getNextRuns(expression, { from: now, count: runCount, timeZone }) : []),
    [expression, error, now, runCount, timeZone]
  )
  const zoneItems = timeZones.map((zone) => ({
    value: zone,
    label: zoneLabel(zone, locale, now ?? new Date(0)),
  }))
  const dateFormat = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone,
  })
  const yearFormat = new Intl.DateTimeFormat(locale, { year: "numeric", timeZone })
  const timeFormat = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone })
  const thisYear = now ? yearFormat.format(now) : null

  return (
    <div
      data-slot="schedule-builder-preview"
      className={cn("flex min-w-0 flex-col", className)}
      {...props}
    >
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-[var(--hui-space-4)] gap-y-[var(--hui-space-2)] px-[var(--hui-space-5)] py-[var(--hui-space-3)]">
        <span
          id={`${id}-runs`}
          className={cn("[font-weight:var(--hui-font-weight-medium)]", labelText)}
        >
          {labels.nextRuns(runCount)}
        </span>
        <div className="flex items-center gap-[var(--hui-space-3)]">
          <span id={`${id}-zone`} className="sr-only">
            {labels.timeZone}
          </span>
          <Select
            items={zoneItems}
            value={timeZone}
            onValueChange={(zone) => zone && setTimeZone(zone)}
            disabled={disabled}
          >
            <SelectTrigger size="sm" aria-labelledby={`${id}-zone`} className="min-w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {zoneItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
      </div>

      {now !== null && !error && runs.length === 0 ? (
        <p className={cn("m-0 px-[var(--hui-space-5)] pb-[var(--hui-space-5)] text-[var(--hui-color-foreground-base-secondary)]", labelText)}>
          {labels.noRuns}
        </p>
      ) : (
        <ol
          aria-labelledby={`${id}-runs`}
          aria-busy={now === null || undefined}
          className="m-0 flex list-none flex-col p-0 pb-[var(--hui-space-2)]"
        >
          {(now === null || error ? Array.from({ length: runCount }, () => null) : runs).map((run, index) => (
            <li
              key={run ? run.date.getTime() : index}
              data-slot="schedule-builder-run"
              className={cn(
                "grid min-h-10 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-[var(--hui-space-4)] px-[var(--hui-space-5)] tabular-nums @sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]",
                labelText
              )}
            >
              {run && now ? (
                <>
                  <span className="min-w-0 truncate text-[var(--hui-color-foreground-base-primary)]">
                    {dateFormat.format(run.date)}
                    {yearFormat.format(run.date) !== thisYear && `, ${yearFormat.format(run.date)}`}
                  </span>
                  <span className="flex min-w-0 items-center gap-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] [font-weight:var(--hui-font-weight-medium)] @max-sm:hidden">
                    {timeFormat.format(run.date)}
                    {run.shifted && (
                      <span
                        data-slot="schedule-builder-shifted"
                        title={labels.shifted}
                        className={cn(
                          "inline-flex items-center gap-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-secondary)] [font-weight:var(--hui-font-weight-regular)]",
                          metaText
                        )}
                      >
                        <ClockIcon
                          aria-hidden="true"
                          className="size-3.5 text-[var(--hui-color-foreground-attention-primary)]"
                        />
                        <span className="sr-only">. </span>
                        {labels.shiftedShort}
                      </span>
                    )}
                  </span>
                  <span className={cn("text-end text-[var(--hui-color-foreground-base-secondary)]", metaText)}>
                    <span className="@sm:hidden">{timeFormat.format(run.date)} · </span>
                    {relativeTime(run.date, now, locale)}
                  </span>
                </>
              ) : (
                <>
                  <span aria-hidden="true" className="h-2.5 w-24 rounded-full bg-[var(--hui-color-background-neutral-secondary)]" />
                  <span aria-hidden="true" className="h-2.5 w-14 rounded-full bg-[var(--hui-color-background-neutral-secondary)] @max-sm:hidden" />
                  <span aria-hidden="true" className="h-2.5 w-16 justify-self-end rounded-full bg-[var(--hui-color-background-neutral-secondary)]" />
                </>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export { ScheduleBuilder, ScheduleBuilderControls, ScheduleBuilderPreview, ScheduleBuilderSummary }

export default ScheduleBuilder;
