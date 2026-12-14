"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ types */

export type DatePrecision = "day" | "minute"

/** Why a second reading of the same text exists. */
export type AlternateReason = "following-week" | "swapped-numeric" | "other-meridiem"

export interface TearawayParse {
  /** The resolved instant, in local time. */
  date: Date
  /** `"day"` when the text named a day but no clock time. */
  precision: DatePrecision
  /** A second reasonable reading of the same text, or `null` when there is only one. */
  alternate: { date: Date; reason: AlternateReason } | null
}

/* ---------------------------------------------------------------- calendar */

const DAY_MS = 86_400_000

/** Aliases, longest first: a regex alternation takes the first branch that matches. */
const WEEKDAY_ALIASES: [string, number][] = [
  ["monday", 1],
  ["tuesday", 2],
  ["wednesday", 3],
  ["thursday", 4],
  ["friday", 5],
  ["saturday", 6],
  ["sunday", 0],
  ["tues", 2],
  ["thurs", 4],
  ["thur", 4],
  ["weds", 3],
  ["mon", 1],
  ["tue", 2],
  ["wed", 3],
  ["thu", 4],
  ["fri", 5],
  ["sat", 6],
  ["sun", 0],
]

/**
 * Month aliases, longest first. Spelled out rather than derived from the full
 * name because `Intl` emits "Sept" for en-GB, and a `sep(?:tember)?` pattern
 * silently fails to read the platform's own short month.
 */
const MONTH_ALIASES: [string, number][] = [
  ["january", 0],
  ["february", 1],
  ["march", 2],
  ["april", 3],
  ["august", 7],
  ["september", 8],
  ["october", 9],
  ["november", 10],
  ["december", 11],
  ["sept", 8],
  ["june", 5],
  ["july", 6],
  ["jan", 0],
  ["feb", 1],
  ["mar", 2],
  ["apr", 3],
  ["may", 4],
  ["jun", 5],
  ["jul", 6],
  ["aug", 7],
  ["sep", 8],
  ["oct", 9],
  ["nov", 10],
  ["dec", 11],
]

const startOfDay = (d: Date) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

/** Local-time day arithmetic: `setDate` keeps the wall clock, so it survives DST. */
const addDays = (d: Date, n: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate()

/** Clamps the day so "31 Jan + 1 month" is 28 Feb, not 3 Mar. */
const addMonths = (d: Date, n: number) => {
  const x = new Date(d)
  const day = x.getDate()
  x.setDate(1)
  x.setMonth(x.getMonth() + n)
  x.setDate(Math.min(day, daysInMonth(x.getFullYear(), x.getMonth())))
  return x
}

const setTime = (d: Date, h: number, m: number) => {
  const x = new Date(d)
  x.setHours(h, m, 0, 0)
  return x
}

/** Whole days between two instants, measured between local midnights. */
export const dayDelta = (from: Date, to: Date) =>
  Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS)

/* ------------------------------------------------------------------ clock */

/** 1–6 reads as afternoon, 7–11 as morning, 12 as noon — how people say hours out loud. */
const biasHour = (h: number) => (h === 0 || h >= 12 ? h : h >= 7 ? h : h + 12)

interface TimeHit {
  h: number
  m: number
  /** The text with the time phrase removed. */
  rest: string
  /** True when the hour could equally have meant the other meridiem. */
  loose: boolean
}

const NAMED_TIMES: [RegExp, number][] = [
  [/\bmidnight\b/, 0],
  [/\b(noon|midday)\b/, 12],
  [/\bmorning\b/, 9],
  [/\bafternoon\b/, 14],
  [/\b(eod|end of day|cob)\b/, 17],
  [/\bevening\b/, 18],
  [/\bnight\b/, 20],
]

const RE_HH_MM = /\b(\d{1,2}):(\d{2})\s*(am|pm)?\b/
const RE_H_MERIDIEM = /\b(\d{1,2})\s*(am|pm)\b/
const RE_AT_HOUR = /\bat\s+(\d{1,2})\b(?!\s*(st|nd|rd|th))/

function extractTime(text: string): TimeHit | null {
  for (const [re, h] of NAMED_TIMES) {
    const m = re.exec(text)
    if (m) return { h, m: 0, rest: text.replace(re, " "), loose: false }
  }

  // 15:00 · 3:30 pm · 9:15
  let m = RE_HH_MM.exec(text)
  if (m) {
    const raw = Number(m[1])
    const mins = Number(m[2])
    if (raw <= 23 && mins <= 59) {
      const mer = m[3]
      const h = mer ? (raw % 12) + (mer === "pm" ? 12 : 0) : biasHour(raw)
      // 15:00 can only be one thing; 3:30 could have been either.
      return { h, m: mins, rest: text.replace(m[0], " "), loose: !mer && raw <= 12 }
    }
  }

  // 3pm · 11 am
  m = RE_H_MERIDIEM.exec(text)
  if (m) {
    const raw = Number(m[1])
    if (raw <= 12) {
      return {
        h: (raw % 12) + (m[2] === "pm" ? 12 : 0),
        m: 0,
        rest: text.replace(m[0], " "),
        loose: false,
      }
    }
  }

  // "at 9" — only after an explicit "at", so it cannot eat "sep 18" or "in 3 days".
  m = RE_AT_HOUR.exec(text)
  if (m) {
    const raw = Number(m[1])
    if (raw <= 23)
      return { h: biasHour(raw), m: 0, rest: text.replace(m[0], " "), loose: raw <= 12 }
  }

  return null
}

/* -------------------------------------------------------------------- day */

interface DayHit {
  date: Date
  /** Set when the phrase itself carried a clock time ("in 2 hours"). */
  exact?: boolean
  /** Set when the phrase named a weekday with no qualifier, which may roll forward. */
  bareWeekday?: boolean
  alternate?: { date: Date; reason: AlternateReason }
}

const UNIT_MS: Record<string, number> = {
  minute: 60_000,
  min: 60_000,
  hour: 3_600_000,
  hr: 3_600_000,
}

const WEEKDAY_SRC = WEEKDAY_ALIASES.map(([a]) => a).join("|")
const MONTH_SRC = MONTH_ALIASES.map(([a]) => a).join("|")
const RE_WEEKDAY = new RegExp(`\\b(next|this|last|coming|on)?\\s*(${WEEKDAY_SRC})\\b`)
const RE_MONTH_DAY = new RegExp(`\\b(${MONTH_SRC})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`)
const RE_DAY_MONTH = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTH_SRC})\\.?\\b`)
const RE_N_FROM = new RegExp(
  `\\b(?:(\\d+|a|an)\\s+)?(day|week|month)s?\\s+from\\s+(today|tomorrow|${WEEKDAY_SRC})\\b`
)
const RE_IN_UNIT = /\bin\s+(a|an|\d+)\s*(minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?)\b/
const RE_AGO = /\b(\d+)\s*(minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?)\s+ago\b/
const RE_WEEKEND = /\b(next|this)?\s*weekend\b/
const RE_BOUNDARY = /\b(end|start|beginning)\s+of\s+(?:the\s+|next\s+)?(week|month|year)\b/
const RE_NEXT_LAST_UNIT = /\b(next|last)\s+(week|month|year)\b/
const RE_ISO = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/
const RE_NUMERIC = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/
const RE_ORDINAL = /\b(?:on\s+)?(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\b/

const weekdayOf = (token: string) => WEEKDAY_ALIASES.find(([a]) => a === token)![1]
const monthOf = (token: string) => MONTH_ALIASES.find(([a]) => a === token)![1]

/** Resolves a month/day pair to its next occurrence when the year is not written. */
function monthDay(now: Date, month: number, day: number, year?: number): Date | null {
  if (month < 0 || month > 11 || day < 1 || day > 31) return null
  if (year !== undefined) {
    return day > daysInMonth(year, month) ? null : new Date(year, month, day)
  }
  // No year written: the next time this day-month actually exists. The loop is
  // what makes "feb 29" resolve to the next leap year instead of nothing.
  for (let i = 0; i < 8; i++) {
    const y = now.getFullYear() + i
    if (day > daysInMonth(y, month)) continue
    const candidate = new Date(y, month, day)
    if (dayDelta(now, candidate) >= 0) return candidate
  }
  return null
}

/** Next occurrence of a bare day-of-month ("the 18th"). */
function nextDayOfMonth(now: Date, day: number): Date | null {
  if (day < 1 || day > 31) return null
  for (let i = 0; i < 14; i++) {
    const probe = addMonths(startOfDay(now), i)
    if (day <= daysInMonth(probe.getFullYear(), probe.getMonth())) {
      const candidate = new Date(probe.getFullYear(), probe.getMonth(), day)
      if (dayDelta(now, candidate) >= 0) return candidate
    }
  }
  return null
}

function parseDay(text: string, now: Date, weekStartsOn: 0 | 1, locale?: string): DayHit | null {
  const today = startOfDay(now)
  let m: RegExpExecArray | null

  // "a week from friday" — first, because it contains the very words the day-word
  // and weekday branches would answer with while dropping the "week from".
  m = RE_N_FROM.exec(text)
  if (m) {
    // The quantity is optional ("week from friday"), so a missing one means one.
    const n = !m[1] || m[1] === "a" || m[1] === "an" ? 1 : Number(m[1])
    const anchorToken = m[3]!
    const anchor =
      anchorToken === "today"
        ? today
        : anchorToken === "tomorrow"
          ? addDays(today, 1)
          : addDays(today, (weekdayOf(anchorToken) - today.getDay() + 7) % 7)
    const unit = m[2]!
    return {
      date:
        unit === "day"
          ? addDays(anchor, n)
          : unit === "week"
            ? addDays(anchor, n * 7)
            : addMonths(anchor, n),
    }
  }

  if (/\bday after tomorrow\b/.test(text)) return { date: addDays(today, 2) }
  if (/\bday before yesterday\b/.test(text)) return { date: addDays(today, -2) }
  if (/\btoday\b/.test(text)) return { date: today }
  if (/\btomorrow\b/.test(text)) return { date: addDays(today, 1) }
  if (/\byesterday\b/.test(text)) return { date: addDays(today, -1) }

  // "in 2 hours" and "in 45 min" answer with a clock time, not a day.
  m = RE_IN_UNIT.exec(text)
  if (m) {
    const n = m[1] === "a" || m[1] === "an" ? 1 : Number(m[1])
    const unit = m[2]!.replace(/s$/, "")
    const ms = UNIT_MS[unit]
    if (ms) return { date: new Date(now.getTime() + n * ms), exact: true }
    if (unit === "day") return { date: addDays(today, n) }
    if (unit === "week") return { date: addDays(today, n * 7) }
    if (unit === "month") return { date: addMonths(today, n) }
    if (unit === "year") return { date: addMonths(today, n * 12) }
  }

  m = RE_AGO.exec(text)
  if (m) {
    const n = Number(m[1])
    const unit = m[2]!.replace(/s$/, "")
    const ms = UNIT_MS[unit]
    if (ms) return { date: new Date(now.getTime() - n * ms), exact: true }
    if (unit === "day") return { date: addDays(today, -n) }
    if (unit === "week") return { date: addDays(today, -n * 7) }
    if (unit === "month") return { date: addMonths(today, -n) }
    if (unit === "year") return { date: addMonths(today, -n * 12) }
  }

  // Weekend before weekdays: "next weekend" must not be read as "next week".
  m = RE_WEEKEND.exec(text)
  if (m) {
    // Standing in the weekend already: Sunday means today, not next Saturday.
    const ahead = today.getDay() === 0 ? 0 : (6 - today.getDay() + 7) % 7
    return { date: addDays(today, ahead + (m[1] === "next" ? 7 : 0)) }
  }

  m = RE_BOUNDARY.exec(text)
  if (m || /\beom\b|\beow\b|\beoy\b/.test(text)) {
    const phrase = m ? m[0] : ""
    const nextOne = /\bnext\b/.test(phrase)
    const unit = m ? m[2]! : /\beow\b/.test(text) ? "week" : /\beoy\b/.test(text) ? "year" : "month"
    const end = !m || m[1] === "end"
    const base = nextOne
      ? unit === "week"
        ? addDays(today, 7)
        : unit === "month"
          ? addMonths(today, 1)
          : addMonths(today, 12)
      : today
    if (unit === "week") {
      const offset = (base.getDay() - weekStartsOn + 7) % 7
      return { date: end ? addDays(base, 6 - offset) : addDays(base, -offset) }
    }
    if (unit === "month") {
      return {
        date: end
          ? new Date(
              base.getFullYear(),
              base.getMonth(),
              daysInMonth(base.getFullYear(), base.getMonth())
            )
          : new Date(base.getFullYear(), base.getMonth(), 1),
      }
    }
    return { date: end ? new Date(base.getFullYear(), 11, 31) : new Date(base.getFullYear(), 0, 1) }
  }

  m = RE_NEXT_LAST_UNIT.exec(text)
  if (m) {
    const dir = m[1] === "next" ? 1 : -1
    if (m[2] === "week") {
      // "next week" lands on the first day of that week, not on the same weekday.
      const offset = (today.getDay() - weekStartsOn + 7) % 7
      return { date: addDays(today, -offset + dir * 7) }
    }
    const shifted = addMonths(today, dir * (m[2] === "month" ? 1 : 12))
    return { date: new Date(shifted.getFullYear(), shifted.getMonth(), 1) }
  }

  m = RE_ISO.exec(text)
  if (m) {
    const date = monthDay(now, Number(m[2]) - 1, Number(m[3]), Number(m[1]))
    if (date) return { date }
  }

  m = RE_NUMERIC.exec(text)
  if (m) {
    const a = Number(m[1])
    const b = Number(m[2])
    const year = m[3] ? Number(m[3].length === 2 ? `20${m[3]}` : m[3]) : undefined
    const dayFirst = localeDayFirst(locale)
    const primary = dayFirst ? monthDay(now, b - 1, a, year) : monthDay(now, a - 1, b, year)
    const swapped = dayFirst ? monthDay(now, a - 1, b, year) : monthDay(now, b - 1, a, year)
    if (primary) {
      return swapped && swapped.getTime() !== primary.getTime()
        ? { date: primary, alternate: { date: swapped, reason: "swapped-numeric" } }
        : { date: primary }
    }
    if (swapped) return { date: swapped }
  }

  m = RE_MONTH_DAY.exec(text) ?? RE_DAY_MONTH.exec(text)
  if (m) {
    const monthToken = /^\d/.test(m[1]!) ? m[2]! : m[1]!
    const dayToken = /^\d/.test(m[1]!) ? m[1]! : m[2]!
    const date = monthDay(now, monthOf(monthToken), Number(dayToken))
    if (date) return { date }
  }

  // An explicit calendar date outranks a weekday word: "fri 18 sep" is the 18th.
  // Only when nothing absolute is written does a weekday get to answer.
  m = RE_WEEKDAY.exec(text)
  if (m) {
    const target = weekdayOf(m[2]!)
    const qualifier = m[1]
    if (qualifier === "last") {
      const back = (today.getDay() - target + 7) % 7 || 7
      return { date: addDays(today, -back) }
    }
    const ahead = (target - today.getDay() + 7) % 7
    // "next friday" means the coming Friday; the week after is offered beside it.
    const date = addDays(today, qualifier === "next" && ahead === 0 ? 7 : ahead)
    return qualifier === "next"
      ? { date, alternate: { date: addDays(date, 7), reason: "following-week" } }
      : { date, bareWeekday: ahead === 0 && !qualifier }
  }

  m = RE_ORDINAL.exec(text)
  if (m) {
    const date = nextDayOfMonth(now, Number(m[1]))
    if (date) return { date }
  }

  return null
}

const dayFirstCache = new Map<string, boolean>()

/** Whether this locale writes the day before the month (3/9 = 3 September). */
function localeDayFirst(locale?: string): boolean {
  const key = locale ?? ""
  const cached = dayFirstCache.get(key)
  if (cached !== undefined) return cached
  let dayFirst = true
  try {
    const parts = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "numeric",
    }).formatToParts(new Date(2000, 0, 2))
    dayFirst = parts.findIndex((p) => p.type === "day") < parts.findIndex((p) => p.type === "month")
  } catch {
    dayFirst = true
  }
  dayFirstCache.set(key, dayFirst)
  return dayFirst
}

/**
 * Reads a plain-English date phrase. Returns `null` rather than guessing when
 * nothing in the text names a day or a time.
 */
export function parseWhen(
  input: string,
  options: { now?: Date; weekStartsOn?: 0 | 1; dayHour?: number; locale?: string } = {}
): TearawayParse | null {
  const now = options.now ?? new Date()
  const weekStartsOn = options.weekStartsOn ?? 1
  const dayHour = options.dayHour ?? 9

  const text = input
    .toLowerCase()
    .replace(/[,.]/g, " ")
    .replace(/@/g, " at ")
    .replace(/\btonight\b/g, "today night")
    .replace(/\btmrw?\b|\btmw\b/g, "tomorrow")
    .replace(/\s+/g, " ")
    .trim()
  if (!text) return null

  const time = extractTime(text)
  const day = parseDay(time ? time.rest : text, now, weekStartsOn, options.locale)
  if (!day && !time) return null
  // "in 999999 weeks" is not a date anyone means; refuse rather than answer with
  // the year 21192.
  if (day && (!Number.isFinite(day.date.getTime()) || Math.abs(dayDelta(now, day.date)) > 36_500))
    return null

  if (day?.exact) {
    return { date: day.date, precision: "minute", alternate: day.alternate ?? null }
  }

  // A day-level alternate is the same clock time on a different day, so it takes
  // whatever time the primary took.
  const carry = (hit: DayHit["alternate"], h: number, m: number) =>
    hit ? { date: setTime(hit.date, h, m), reason: hit.reason } : null

  const h = time ? time.h : dayHour
  const min = time ? time.m : 0
  let date = setTime(day ? day.date : startOfDay(now), h, min)

  // A bare weekday means the next one. Saying "friday" on Friday afternoon, once
  // the day's hour has gone, means the Friday coming — and today is offered back
  // as the alternate so the other reading is one tap away.
  let rolled: { date: Date; reason: AlternateReason } | null = null
  if (day?.bareWeekday && date.getTime() < now.getTime()) {
    rolled = { date, reason: "following-week" }
    date = addDays(date, 7)
  }
  // A bare time that has already passed means the next one, not one in the past.
  if (!day && date.getTime() < now.getTime()) date = addDays(date, 1)

  const alternate =
    carry(day?.alternate, h, min) ??
    rolled ??
    (time?.loose && time.h !== 12 && time.h !== 0
      ? {
          date: setTime(date, time.h >= 12 ? time.h - 12 : time.h + 12, time.m),
          reason: "other-meridiem" as const,
        }
      : null)

  return { date, precision: time ? "minute" : "day", alternate }
}

/* ------------------------------------------------------------------- view */

/**
 * How long typing has to stop before the leaf re-lands. Comfortably longer than
 * the gap between keystrokes of a 40-50 WPM typist (~240-300 ms): at 220 ms the
 * leaf settled *mid-word*, so "sep 18" landed on "sep 1" — next year — and then
 * riffled 348 days backwards to correct itself.
 */
const SETTLE_MS = 450

const REDUCED = "(prefers-reduced-motion: reduce)"
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.(REDUCED).matches === true

// Only the torn leaves animate, and they animate away from a fully painted resting
// state — so a browser that never ticks the animation clock still shows the right day.
const KEYFRAMES = `
@keyframes tearaway-up{to{transform:rotateX(-108deg) translateY(-12%);opacity:0}}
@keyframes tearaway-down{to{transform:rotateX(108deg) translateY(12%);opacity:0}}`

interface LeafFace {
  weekday: string
  day: string
  month: string
  time: string | null
}

function LeafPaper({
  face,
  tone,
  className,
  style,
}: {
  face: LeafFace | null
  tone: "paper" | "surface"
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center rounded-md border px-4 pt-5 pb-4",
        "origin-top shadow-lg",
        // A physical object keeps its real-world colour in dark mode rather than
        // inverting into dark paper, so the tokens invert instead: paper stays white
        // and the ink stays dark in both themes. Secondary ink is a real mixed colour
        // rather than opacity, which is what keeps it over 4.5:1 in both themes.
        tone === "paper"
          ? "bg-background text-foreground border-border dark:bg-foreground dark:text-background dark:border-transparent [--ink-soft:color-mix(in_oklab,var(--color-foreground)_72%,var(--color-background))] dark:[--ink-soft:color-mix(in_oklab,var(--color-background)_72%,var(--color-foreground))]"
          : "bg-card text-card-foreground border-border [--ink-soft:var(--color-muted-foreground)]",
        className
      )}
      style={style}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-7 h-px opacity-45"
        style={{
          background:
            "repeating-linear-gradient(to right, currentColor 0 3px, transparent 3px 7px)",
        }}
      />
      <span className="mt-3 text-xs font-medium tracking-[0.18em] text-[var(--ink-soft)] uppercase">
        {face ? face.weekday : " "}
      </span>
      <span className="mt-0.5 text-6xl leading-none font-semibold tracking-tight tabular-nums">
        {face ? face.day : "—"}
      </span>
      <span className="mt-1.5 text-sm font-medium text-[var(--ink-soft)]">
        {face ? face.month : " "}
      </span>
      <span className="mt-2 text-xs tabular-nums text-[var(--ink-soft)]">{face?.time ?? " "}</span>
    </div>
  )
}

/* -------------------------------------------------------------- component */

export interface TearawayDateProps extends Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "id"
> {
  /** Controlled resolved date. */
  value?: Date | null
  /** Uncontrolled initial date. */
  defaultValue?: Date | null
  /** Initial text in the field; parsed once on mount. */
  defaultText?: string
  /** Fires whenever the text resolves to a different instant — or to nothing. */
  onValueChange?: (date: Date | null, meta: { text: string; parse: TearawayParse | null }) => void
  /** Reference instant. Injectable so tests and screenshots are reproducible. */
  now?: Date
  /** 1 = Monday (default), 0 = Sunday. Decides where "this week" starts. */
  weekStartsOn?: 0 | 1
  /** Hour applied when the text names a day but no clock time. Default 9. */
  dayHour?: number
  /** Display only; both 12h and 24h input are always accepted. */
  hourCycle?: 12 | 24
  /**
   * `Intl` locale for the leaf and the readout, and the tie-breaker for numeric
   * dates: `3/9` is 3 September under `en-GB` and 9 March under `en-US`, and the
   * other reading is offered as the alternate either way. Pass one explicitly if
   * you server-render a value.
   */
  locale?: string
  /**
   * Quick-fill chips. Pass `[]` to hide the row. `slot` overrides the chip's
   * `data-slot`, which is how a demo marks one as the recorded interaction.
   */
  presets?: { label: string; text: string; slot?: string }[]
  /** Show the tear-off calendar. */
  showLeaf?: boolean
  /** White paper in both themes, or the theme's own card surface. */
  paperTone?: "paper" | "surface"
  /** Cap on how many leaves are animated for one change. Default 6. */
  maxTear?: number
  /** Forwarded to the input. */
  id?: string
  name?: string
  placeholder?: string
  disabled?: boolean
  inputClassName?: string
}

const DEFAULT_PRESETS = [
  { label: "Tomorrow", text: "tomorrow at 9am" },
  { label: "Next Monday", text: "next monday 9am" },
  { label: "In 2 weeks", text: "in 2 weeks at 9am" },
  { label: "End of month", text: "end of month" },
]

/**
 * A date field you type at in plain words, answered by a tear-off desk calendar
 * that riffles one leaf per day it moved.
 */
export function TearawayDate({
  value,
  defaultValue = null,
  defaultText = "",
  onValueChange,
  now: nowProp,
  weekStartsOn = 1,
  dayHour = 9,
  hourCycle = 12,
  locale,
  presets = DEFAULT_PRESETS,
  showLeaf = true,
  paperTone = "paper",
  maxTear = 6,
  id,
  name,
  placeholder = "next fri 3pm",
  disabled,
  className,
  inputClassName,
  style,
  ref,
  ...rest
}: TearawayDateProps) {
  const reactId = React.useId()
  const inputId = id ?? `${reactId}-input`
  const readoutId = `${reactId}-readout`

  const [text, setText] = React.useState(defaultText)
  const [parse, setParse] = React.useState<TearawayParse | null>(null)
  const [uncontrolled, setUncontrolled] = React.useState<Date | null>(defaultValue)
  const [touched, setTouched] = React.useState(false)
  const [announced, setAnnounced] = React.useState("")

  const controlled = value !== undefined
  const resolved = controlled ? value : uncontrolled

  /**
   * What the leaf is showing. It lags the parse on purpose: half-typed phrases
   * resolve to nothing ("sep" is not a date) and briefly to the wrong thing
   * ("sep 1" is next year), so a leaf driven straight off every keystroke would
   * flicker to an em dash and riffle a year into the future and back. The leaf
   * holds the last day it understood and re-lands once, when typing stops.
   */
  const [settled, setSettled] = React.useState<{
    date: Date
    precision: DatePrecision
    text: string
  } | null>(() =>
    defaultValue
      ? {
          text: "",
          date: defaultValue,
          // A `defaultValue` sitting exactly on the day hour is a day; anything
          // else was given a time on purpose, so the leaf shows it.
          precision:
            defaultValue.getHours() === dayHour && defaultValue.getMinutes() === 0
              ? "day"
              : "minute",
        }
      : null
  )
  /** Set when a chip supplied the value, so the leaf lands at once for the video beat. */
  const atOnce = React.useRef(false)
  /** The instant the current text was read against, for the relative phrase. */
  const readAt = React.useRef<Date | null>(null)
  /**
   * Mount time, as the last resort for the relative phrase. A consumer who passes
   * `value` and never types leaves `readAt` empty, and measuring a date against
   * itself renders "Friday, September 18 · today" for a date nine days out.
   */
  const mountedAt = React.useRef<Date | null>(null)

  const onValueChangeRef = React.useRef(onValueChange)
  React.useEffect(() => {
    onValueChangeRef.current = onValueChange
  })

  const read = React.useCallback(
    (next: string) => {
      const now = nowProp ?? new Date()
      readAt.current = now
      const result = parseWhen(next, { now, weekStartsOn, dayHour, locale })
      setParse(result)
      if (!controlled) setUncontrolled(result ? result.date : null)
      onValueChangeRef.current?.(result ? result.date : null, { text: next, parse: result })
    },
    [controlled, dayHour, locale, nowProp, weekStartsOn]
  )

  // Resolve `defaultText` once, after mount: "next friday" depends on what today
  // is, which is a client fact, so resolving it during render would make the
  // server and the browser disagree. Deliberately mount-only; every later read
  // comes from typing.
  const readRef = React.useRef(read)
  readRef.current = read
  React.useEffect(() => {
    mountedAt.current = nowProp ?? new Date()
    if (!defaultText) return
    // Land the first answer at once. Waiting out SETTLE_MS would show an em dash
    // for half a second and then pop — with no motion under reduced motion, and
    // on every cover capture.
    atOnce.current = true
    readRef.current(defaultText)
  }, [defaultText, nowProp])

  React.useEffect(() => {
    if (!resolved) {
      // A half-typed phrase leaves the last understood day standing — but once the
      // field has said "no date in that", the leaf must stop asserting one. It is
      // aria-hidden precisely because it duplicates the readout, so the two are not
      // allowed to disagree.
      if (!text.trim() || touched) setSettled(null)
      // Clearing disarms the land-at-once flag. Left armed, the first resolved
      // keystroke after an Escape would land instantly — and the first resolved
      // keystroke of "sep 18" is "sep 1", which is next year.
      atOnce.current = false
      return
    }
    const next = { date: resolved, precision: parse?.precision ?? "day", text }
    if (atOnce.current) {
      atOnce.current = false
      setSettled(next)
      return
    }
    const id = window.setTimeout(() => setSettled(next), SETTLE_MS)
    return () => window.clearTimeout(id)
  }, [parse?.precision, resolved, text, touched])

  const fmt = React.useMemo(() => {
    const time: Intl.DateTimeFormatOptions = {
      hour: "numeric",
      minute: "2-digit",
      hour12: hourCycle === 12,
    }
    return {
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      full: new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }),
      chip: new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }),
      time: new Intl.DateTimeFormat(locale, time),
      relative: new Intl.RelativeTimeFormat(locale, { numeric: "auto" }),
    }
  }, [hourCycle, locale])

  const face: LeafFace | null = React.useMemo(
    () =>
      settled
        ? dayFace(
            settled.date,
            fmt,
            settled.precision === "minute" ? fmt.time.format(settled.date) : null
          )
        : null,
    [fmt, settled]
  )

  /* The riffle: one torn leaf per day of distance, capped, timers owning teardown. */
  const [tears, setTears] = React.useState<
    { key: number; face: LeafFace; back: boolean; delay: number }[]
  >([])
  const previous = React.useRef<number | null>(null)
  const previousText = React.useRef<string>("")
  const tearSeq = React.useRef(0)

  React.useEffect(() => {
    const before = previous.current
    // A cleared field resets the baseline; an unresolved keystroke does not reach
    // here at all, which is what lets typing riffle once instead of never.
    if (!settled) {
      previous.current = null
      previousText.current = ""
      return
    }
    const key = startOfDay(settled.date).getTime()
    const beforeText = previousText.current
    previous.current = key
    previousText.current = settled.text
    if (before === null || before === key) return
    // Still extending the phrase that produced the last answer: land, do not
    // riffle. Half-typed absolute dates resolve to real but wrong days ("sep 1"
    // is next year), and riffling to one and back is noise, not information.
    if (beforeText && settled.text.startsWith(beforeText)) return
    if (prefersReducedMotion()) return

    const delta = Math.round((key - before) / DAY_MS)
    const back = delta < 0
    const count = Math.min(Math.abs(delta), Math.max(0, maxTear))
    if (count === 0) return
    // Tighten the stagger as the stack grows so six leaves are no slower than two.
    const step = count > 4 ? 18 : count > 2 ? 32 : 46
    const list = Array.from({ length: count }, (_, i) => ({
      key: tearSeq.current++,
      // The leaves that fly off are the days in between, torn from the old day forward.
      face: dayFace(addDays(new Date(before), back ? -i : i), fmt, null),
      back,
      delay: i * step,
    }))
    setTears(list)
  }, [fmt, maxTear, settled])

  // Teardown lives in its own effect, keyed on the leaves themselves. Sharing the
  // effect above would strand them: changing only the time re-runs it, which
  // cancels the pending timer and then returns early because the day never moved.
  React.useEffect(() => {
    if (tears.length === 0) return
    const last = tears[tears.length - 1]!
    const done = window.setTimeout(() => setTears([]), 420 + last.delay)
    return () => window.clearTimeout(done)
  }, [tears])

  // One polite announcement after typing settles, instead of one per keystroke.
  React.useEffect(() => {
    const id = window.setTimeout(() => {
      setAnnounced(
        resolved
          ? `${fmt.full.format(resolved)}${parse?.precision === "minute" ? `, ${fmt.time.format(resolved)}` : ""}`
          : ""
      )
    }, 600)
    return () => window.clearTimeout(id)
  }, [fmt, parse?.precision, resolved])

  const relative = React.useMemo(() => {
    if (!resolved) return null
    const days = dayDelta(nowProp ?? readAt.current ?? mountedAt.current ?? resolved, resolved)
    if (Math.abs(days) < 1) return fmt.relative.format(0, "day")
    if (Math.abs(days) < 7) return fmt.relative.format(days, "day")
    if (Math.abs(days) < 28) return fmt.relative.format(Math.round(days / 7), "week")
    return fmt.relative.format(Math.round(days / 30), "month")
  }, [fmt, nowProp, resolved])

  /**
   * `exact` commits a date the component already holds. The alternate chip must
   * never round-trip its own label through the parser: "Fri, Sep 18" reads back
   * as the coming Friday, so the chip would set a day seven days from the one it
   * is offering — and in German or French it reads back as nothing at all.
   */
  const fill = (next: string, exact?: TearawayParse | null) => {
    setText(next)
    setTouched(false)
    atOnce.current = true
    if (exact === undefined) {
      read(next)
      return
    }
    setParse(exact)
    if (!controlled) setUncontrolled(exact ? exact.date : null)
    onValueChangeRef.current?.(exact ? exact.date : null, { text: next, parse: exact })
  }

  const empty = text.trim().length === 0
  const unread = !empty && !parse

  return (
    <div
      ref={ref}
      data-slot="tearaway-date"
      // A container query, not a viewport one: this has to lay out for the width it
      // is given, which in a sidebar or a dialog is not the width of the screen.
      className={cn("@container w-full max-w-xl", className)}
      style={style}
      {...rest}
    >
      <style>{KEYFRAMES}</style>
      <div className="flex flex-col-reverse gap-5 @lg:flex-row @lg:items-start">
        <div className="min-w-0 flex-1">
          <div className="relative">
            <input
              id={inputId}
              name={name}
              data-slot="tearaway-input"
              type="text"
              autoComplete="off"
              spellCheck={false}
              disabled={disabled}
              value={text}
              placeholder={placeholder}
              aria-describedby={readoutId}
              aria-invalid={unread && touched ? true : undefined}
              onChange={(e) => {
                setText(e.target.value)
                setTouched(false)
                read(e.target.value)
              }}
              onBlur={() => setTouched(true)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && text) {
                  // Clearing the field is the whole gesture; a dialog wrapping this
                  // must not also close on the same key press.
                  e.preventDefault()
                  e.stopPropagation()
                  fill("")
                }
              }}
              className={cn(
                "border-input bg-background text-foreground placeholder:text-muted-foreground h-11 w-full rounded-md border px-3 text-sm",
                "focus-visible:ring-ring/50 focus-visible:border-ring outline-none focus-visible:ring-[3px]",
                "disabled:cursor-not-allowed disabled:opacity-50",
                inputClassName
              )}
            />
          </div>

          <p
            id={readoutId}
            className={cn(
              "mt-2 min-h-5 text-sm",
              resolved
                ? "text-foreground"
                : unread && touched
                  ? "text-destructive"
                  : "text-muted-foreground"
            )}
          >
            {resolved ? (
              <span>
                <span className="font-medium">{fmt.full.format(resolved)}</span>
                {parse?.precision === "minute" && (
                  <span className="tabular-nums"> · {fmt.time.format(resolved)}</span>
                )}
                {relative && <span className="text-muted-foreground"> · {relative}</span>}
              </span>
            ) : unread && touched ? (
              "No date in that. Try “next friday”, “in 3 days” or “18 sep”."
            ) : (
              "Type it the way you would say it."
            )}
          </p>

          <output aria-live="polite" className="sr-only">
            {announced}
          </output>

          {(presets.length > 0 || parse?.alternate) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {parse?.alternate && resolved && (
                <button
                  type="button"
                  data-slot="alternate"
                  disabled={disabled}
                  onClick={() => {
                    const alt = parse.alternate!
                    const label =
                      parse.precision === "minute"
                        ? `${fmt.chip.format(alt.date)} ${fmt.time.format(alt.date)}`
                        : fmt.chip.format(alt.date)
                    fill(label, {
                      date: alt.date,
                      precision: parse.precision,
                      // Hand the reading it replaced back, so the two are one tap apart.
                      alternate: { date: parse.date, reason: alt.reason },
                    })
                  }}
                  className={cn(
                    "border-border bg-muted/40 text-foreground inline-flex h-11 items-center rounded-full border px-3.5 text-sm whitespace-nowrap",
                    "hover:bg-muted focus-visible:ring-ring/50 transition-colors outline-none focus-visible:ring-[3px]",
                    "disabled:pointer-events-none disabled:opacity-50"
                  )}
                >
                  or {fmt.chip.format(parse.alternate.date)}
                  {parse.alternate.reason === "other-meridiem" &&
                    ` ${fmt.time.format(parse.alternate.date)}`}
                </button>
              )}
              {presets.map((preset, i) => (
                <button
                  key={preset.label}
                  type="button"
                  data-slot={preset.slot ?? "preset"}
                  data-index={i}
                  disabled={disabled}
                  onClick={() => fill(preset.text)}
                  className={cn(
                    "border-border text-foreground inline-flex h-11 items-center rounded-full border px-3.5 text-sm whitespace-nowrap",
                    "hover:bg-muted/60 focus-visible:ring-ring/50 transition-colors outline-none focus-visible:ring-[3px]",
                    "disabled:pointer-events-none disabled:opacity-50"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {showLeaf && (
          <div
            aria-hidden
            data-slot="leaf"
            className="relative h-[186px] w-[168px] shrink-0 self-center @lg:self-start"
            style={{ perspective: "1000px" }}
          >
            {/* The days still to come, stacked under the top leaf. The block is what
                makes the still read as a day-a-page calendar rather than a white card:
                the signature is a motion, so the resting state has to carry the idea. */}
            <div className="border-border/70 bg-muted absolute inset-x-3 top-3 bottom-[-9px] rounded-md border" />
            <div className="border-border/70 bg-muted/60 absolute inset-x-2 top-2 bottom-[-6px] rounded-md border" />
            <div className="border-border/70 bg-background absolute inset-x-1 top-1 bottom-[-3px] rounded-md border dark:bg-foreground" />

            {/* The next page of a desk calendar is already underneath the current one:
              the face never animates in, so it is correct even in an engine that
              never runs an animation frame. Only the torn leaves move. */}
            <LeafPaper face={face} tone={paperTone} />

            {tears.map((tear, i) => (
              <LeafPaper
                key={tear.key}
                face={tear.face}
                tone={paperTone}
                style={{
                  // The first leaf to tear has to be the one you can see. At equal
                  // z-index the LAST sibling paints on top, so the stack peeled from
                  // underneath and the whole riffle read as one flip.
                  zIndex: 10 + (tears.length - i),
                  animation: `${tear.back ? "tearaway-down" : "tearaway-up"} 420ms cubic-bezier(0.22,1,0.36,1) ${tear.delay}ms both`,
                }}
              />
            ))}

            {/* The wire the leaves tear from. */}
            <div className="pointer-events-none absolute inset-x-9 top-2 z-20 flex justify-between">
              <span className="border-muted-foreground/50 bg-background size-2.5 rounded-full border-2" />
              <span className="border-muted-foreground/50 bg-background size-2.5 rounded-full border-2" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function dayFace(
  date: Date,
  fmt: { weekday: Intl.DateTimeFormat; month: Intl.DateTimeFormat },
  time: string | null
): LeafFace {
  return {
    weekday: fmt.weekday.format(date),
    day: String(date.getDate()),
    month: fmt.month.format(date),
    time,
  }
}

export default TearawayDate
