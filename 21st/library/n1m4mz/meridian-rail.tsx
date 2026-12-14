"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ZoneSpec {
  /** IANA time zone, e.g. "Europe/Berlin". An unknown name falls back to UTC instead of throwing. */
  timeZone: string
  /** City or team label shown in the left column. */
  label: string
  /** Person on that row. Optional: a rail of cities alone is a valid use. */
  person?: string
  /** Two letters for the avatar. Derived from `person` or `label` when omitted. */
  initials?: string
  /** Local decimal hour this person starts work (9.5 = 09:30). Defaults to the rail's `workStart`. */
  workStart?: number
  /** Local decimal hour this person stops. Wraps past midnight when it is smaller than `workStart`. */
  workEnd?: number
  /** Local decimal hour daylight starts on this row. Defaults to the rail's `dayStart`. */
  dayStart?: number
  /** Local decimal hour daylight ends on this row. Defaults to the rail's `dayEnd`. */
  dayEnd?: number
}

export interface MeridianRailProps extends React.ComponentProps<"div"> {
  /** People (or cities) on the rail, one row each. */
  zones: ZoneSpec[]
  /** The zone the rail's own axis is drawn in. Defaults to the viewer's zone. */
  baseZone?: string
  /** Day to show, `YYYY-MM-DD` in `baseZone`. Defaults to today. Pass it when you server-render. */
  date?: string
  /** Meridian position in minutes from the left edge of the rail (controlled). */
  value?: number
  /** Initial meridian position in minutes. Defaults to the middle of the best window. */
  defaultValue?: number
  /** Fires on every snapped change with the minutes offset and the instant it points at. */
  onValueChange?: (minutes: number, at: Date) => void
  /** First hour of the base day the rail shows. */
  startHour?: number
  /** How many hours the rail covers. */
  spanHours?: number
  /** Snap and keyboard step, in minutes. */
  stepMinutes?: number
  /** Default local hour work starts, for zones that do not set their own. */
  workStart?: number
  /** Default local hour work ends. */
  workEnd?: number
  /** Default local hour daylight starts (a civil day band, not a solar calculation). */
  dayStart?: number
  /** Default local hour daylight ends. */
  dayEnd?: number
  /** 12-hour clocks with am/pm instead of 24-hour. */
  hour12?: boolean
  /** Row order. "east-west" sorts by UTC offset so daylight falls as a staircase. */
  sortZones?: "east-west" | "given"
  /** Light the column where the most people are available. */
  showOverlap?: boolean
  /** Draw a marker at the current time when it falls inside the rail. */
  showNow?: boolean
  /** Locale for the header date. Defaults to the runtime's. */
  locale?: string
  /** Left column width in px. */
  labelWidth?: number
  /** Row height in px. */
  rowHeight?: number
}

/** One row's offset profile: DST can move a zone once inside the window we draw. */
interface ZoneClock {
  off0: number
  off1: number
  shiftAt: number
}

interface Interval {
  a: number
  b: number
  openA: boolean
  openB: boolean
}

interface Band {
  left: number
  width: number
}

interface RowModel {
  key: string
  zone: ZoneSpec
  clock: ZoneClock
  initials: string
  isBase: boolean
  work: [number, number]
  day: [number, number]
  night: string
  workBands: Band[]
}

interface RowReadout {
  state: "working" | "awake" | "asleep"
  clock: string
  shift: string
  note: string
}

interface RowHandle {
  el: HTMLLIElement
  clock: HTMLElement | null
  shift: HTMLElement | null
  note: HTMLElement | null
  row: RowModel
  lastState: string
  lastClock: string
  lastShift: string
  lastNote: string
}

const MINUTES_PER_DAY = 1440
const JUMP_MS = 420

const formatters = new Map<string, Intl.DateTimeFormat>()

/** Cached parts formatter. Unknown zones resolve to UTC so bad data degrades instead of throwing. */
function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  const hit = formatters.get(timeZone)
  if (hit) return hit
  const options: Intl.DateTimeFormatOptions = {
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }
  let fmt: Intl.DateTimeFormat
  try {
    fmt = new Intl.DateTimeFormat("en-US", { ...options, timeZone })
  } catch {
    fmt = new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" })
  }
  formatters.set(timeZone, fmt)
  return fmt
}

/**
 * Minutes east of UTC for `timeZone` at instant `ms`. This is the whole time-zone engine: formatting
 * an instant into a zone's wall clock and subtracting gives the offset, DST and half-hour zones
 * included, without shipping a tz database.
 */
function zoneOffset(timeZone: string, ms: number): number {
  const parts = partsFormatter(timeZone).formatToParts(new Date(ms))
  let year = 0
  let month = 1
  let day = 1
  let hour = 0
  let minute = 0
  for (const part of parts) {
    const value = Number(part.value)
    if (part.type === "year") year = value
    else if (part.type === "month") month = value
    else if (part.type === "day") day = value
    else if (part.type === "hour") hour = value === 24 ? 0 : value
    else if (part.type === "minute") minute = value
  }
  // Compare minute to minute: the formatted wall clock has no seconds, so subtracting a raw instant
  // that carries any would round the whole offset down by one minute.
  return (Date.UTC(year, month - 1, day, hour, minute) - Math.floor(ms / 60000) * 60000) / 60000
}

/** The instant at which `timeZone` shows `minutes` past midnight on the given calendar day. */
function instantOfLocal(
  timeZone: string,
  year: number,
  month: number,
  day: number,
  minutes: number
): number {
  const guess = Date.UTC(year, month - 1, day) + minutes * 60000
  const first = guess - zoneOffset(timeZone, guess) * 60000
  const second = guess - zoneOffset(timeZone, first) * 60000
  return second
}

/** Offsets at both ends of the window, plus the rail minute where they change (binary search). */
function zoneClock(timeZone: string, railStart: number, total: number): ZoneClock {
  const off0 = zoneOffset(timeZone, railStart)
  const off1 = zoneOffset(timeZone, railStart + total * 60000)
  if (off0 === off1) return { off0, off1, shiftAt: Number.POSITIVE_INFINITY }
  let lo = 0
  let hi = total
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (zoneOffset(timeZone, railStart + mid * 60000) === off0) lo = mid
    else hi = mid
  }
  return { off0, off1, shiftAt: hi }
}

const offsetAt = (clock: ZoneClock, minute: number) =>
  minute < clock.shiftAt ? clock.off0 : clock.off1

/** Wall-clock minutes (since epoch, in the zone) at a rail position. */
const wallAt = (clock: ZoneClock, railStartMin: number, minute: number) =>
  railStartMin + minute + offsetAt(clock, minute)

/** Inverse of `wallAt`, resolving which side of a DST shift the answer falls on. */
function railMinuteOf(clock: ZoneClock, railStartMin: number, wall: number): number {
  const before = wall - railStartMin - clock.off0
  if (before < clock.shiftAt) return before
  return wall - railStartMin - clock.off1
}

const mod = (n: number, m: number) => ((n % m) + m) % m
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

/** Windows wrap: `[22, 6]` is a night shift, not an empty range. */
function inWindow(minuteOfDay: number, start: number, end: number): boolean {
  if (start === end) return false
  return end > start
    ? minuteOfDay >= start && minuteOfDay < end
    : minuteOfDay >= start || minuteOfDay < end
}

/** Every occurrence of a local `[from, to]` hour window inside the rail, clipped to it. */
function intervals(
  clock: ZoneClock,
  railStartMin: number,
  total: number,
  from: number,
  to: number
): Interval[] {
  const out: Interval[] = []
  // `from === to` is an empty window, not a 24-hour one — the same reading `inWindow` takes. Without
  // this, setting workStart === workEnd paints every row solid while every row reads "asleep".
  if (from === to) return out
  const startDay = Math.floor(wallAt(clock, railStartMin, 0) / MINUTES_PER_DAY)
  for (let day = startDay - 1; day <= startDay + 1; day++) {
    const a = railMinuteOf(clock, railStartMin, day * MINUTES_PER_DAY + from * 60)
    const b = railMinuteOf(
      clock,
      railStartMin,
      (to <= from ? day + 1 : day) * MINUTES_PER_DAY + to * 60
    )
    const left = Math.max(0, a)
    const right = Math.min(total, b)
    if (right - left > 0.5) out.push({ a: left, b: right, openA: left > a, openB: right < b })
  }
  return out
}

const pct = (value: number, total: number) => `${((value / total) * 100).toFixed(3)}%`

/**
 * Night, painted. Daylight is the bare track, so the picture reads as "the lights are on here", and
 * the ramps at dusk and dawn are what turn five rows into one rolling day instead of five blocks. An
 * edge cut off by the end of the rail does not ramp: that night continues past the frame.
 */
function nightGradient(night: Interval[], total: number): string {
  if (!night.length) return "none"
  const stops: string[] = []
  const add = (color: string, at: number) =>
    stops.push(`${color} ${pct(clamp(at, 0, total), total)}`)
  let cursor = 0
  for (const span of night) {
    // Dusk and dawn are the ramp; everything between them is flat. Ramping to the darkest point at the
    // middle of the span instead — which is what this did first — turns a twelve-hour night into one
    // long smear that reads as a rendering artefact at cover scale rather than as night.
    const fade = Math.min((span.b - span.a) / 4, 60)
    if (span.a > cursor) add("transparent", span.a)
    add(span.openA ? "var(--rail-deep)" : "transparent", span.a)
    if (!span.openA) {
      add("var(--rail-night)", span.a + fade * 0.4)
      add("var(--rail-deep)", span.a + fade)
    }
    if (!span.openB) {
      add("var(--rail-deep)", span.b - fade)
      add("var(--rail-night)", span.b - fade * 0.4)
    }
    add(span.openB ? "var(--rail-deep)" : "transparent", span.b)
    cursor = span.b
  }
  if (cursor < total) add("transparent", total)
  return `linear-gradient(90deg, ${stops.join(", ")})`
}

function initialsOf(zone: ZoneSpec): string {
  if (zone.initials) return zone.initials.slice(0, 2)
  const source = zone.person ?? zone.label
  const words = source.trim().split(/\s+/)
  const first = words[0]?.[0] ?? "?"
  const second = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : (words[0]?.[1] ?? "")
  return (first + second).toUpperCase()
}

function formatClock(minuteOfDay: number, hour12: boolean): string {
  const hour = Math.floor(minuteOfDay / 60) % 24
  const minute = Math.floor(mod(minuteOfDay, 60))
  if (!hour12) return `${pad(hour)}:${pad(minute)}`
  const suffix = hour < 12 ? "am" : "pm"
  return `${hour % 12 === 0 ? 12 : hour % 12}:${pad(minute)} ${suffix}`
}

function formatTick(minuteOfDay: number, hour12: boolean): string {
  const hour = Math.floor(minuteOfDay / 60) % 24
  if (!hour12) return pad(hour)
  return `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? "a" : "p"}`
}

/**
 * Everything one row says at one position of the meridian. Render calls it for the committed value so
 * the server sends a finished rail; `paint()` calls it per frame during a jump. One source, so the two
 * can never disagree.
 */
function readRow(
  row: RowModel,
  railStartMin: number,
  minute: number,
  baseDay: number,
  hour12: boolean
): RowReadout {
  const wall = wallAt(row.clock, railStartMin, minute)
  const local = mod(wall, MINUTES_PER_DAY)
  const state = inWindow(local, row.work[0] * 60, row.work[1] * 60)
    ? "working"
    : inWindow(local, row.day[0] * 60, row.day[1] * 60)
      ? "awake"
      : "asleep"
  const clock = formatClock(local, hour12)
  const dayShift = Math.floor(wall / MINUTES_PER_DAY) - baseDay
  const where = dayShift === 0 ? "" : dayShift > 0 ? ", next day" : ", previous day"
  return {
    state,
    clock,
    shift: dayShift === 0 ? "" : dayShift > 0 ? `+${dayShift}` : `−${-dayShift}`,
    note: `${row.zone.person ?? row.zone.label}, ${row.zone.label}${row.isBase ? ", your zone" : ""}, ${clock}${where}, ${state}`,
  }
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/**
 * MeridianRail — a meeting-time picker where every row is the same day seen from another time zone.
 * Daylight staircases down the list, one draggable meridian reads every local clock at once, and the
 * column where the most people are working stays lit. No date library: offsets come from `Intl`, so
 * DST and half-hour zones are correct. Nothing animates except the meridian.
 */
export function MeridianRail({
  zones,
  baseZone,
  date,
  value,
  defaultValue,
  onValueChange,
  startHour = 0,
  spanHours = 24,
  stepMinutes = 30,
  workStart = 9,
  workEnd = 17,
  dayStart = 6,
  dayEnd = 18,
  hour12 = false,
  sortZones = "east-west",
  showOverlap = true,
  showNow = true,
  locale,
  labelWidth = 168,
  rowHeight = 48,
  className,
  style,
  ref,
  ...rest
}: MeridianRailProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const meridianRef = React.useRef<HTMLDivElement | null>(null)
  const handleRef = React.useRef<HTMLDivElement | null>(null)
  const readoutRef = React.useRef<HTMLSpanElement | null>(null)
  const summaryRef = React.useRef<HTMLParagraphElement | null>(null)
  const overlapRef = React.useRef<HTMLDivElement | null>(null)
  const rowsRef = React.useRef<(RowHandle | null)[]>([])
  const rafRef = React.useRef(0)
  const fallbackRef = React.useRef(0)
  const dragRectRef = React.useRef<DOMRect | null>(null)
  const dragPointerRef = React.useRef<number | null>(null)
  const grabOffsetRef = React.useRef(0)
  const tweeningRef = React.useRef(false)

  // Resolved on the client after mount when the consumer did not pass them. The lazy initializer keeps
  // the first paint stable for SSR; pass `date`/`baseZone` explicitly if the server must match exactly.
  const [auto, setAuto] = React.useState(() => ({
    zone: baseZone ?? resolveZone(),
    day: date ?? todayIn(baseZone ?? resolveZone()),
  }))
  React.useEffect(() => {
    const zone = baseZone ?? resolveZone()
    const day = date ?? todayIn(zone)
    setAuto((prev) => (prev.zone === zone && prev.day === day ? prev : { zone, day }))
  }, [baseZone, date])

  const base = baseZone ?? auto.zone
  const day = date ?? auto.day
  const total = Math.max(60, Math.round(spanHours * 60))
  const step = Math.max(1, Math.round(stepMinutes))

  // Consumers pass `zones` as an inline literal more often than not, so the memo keys off the content
  // rather than the array identity: without it every render would redo an `Intl` pass per row.
  const zonesKey = zones
    .map((z) =>
      [
        z.timeZone,
        z.label,
        z.person,
        z.initials,
        z.workStart,
        z.workEnd,
        z.dayStart,
        z.dayEnd,
      ].join("|")
    )
    .join(";")

  const geometry = React.useMemo(() => {
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : todayIn(base)
    const [year = 2026, month = 1, dayOfMonth = 1] = parsed.split("-").map(Number)
    const railStart = instantOfLocal(base, year, month, dayOfMonth, Math.round(startHour * 60))
    const railStartMin = railStart / 60000
    const baseClock = zoneClock(base, railStart, total)

    const rows: RowModel[] = zones.map((zone, index) => {
      const clock = zoneClock(zone.timeZone, railStart, total)
      const work: [number, number] = [zone.workStart ?? workStart, zone.workEnd ?? workEnd]
      const light: [number, number] = [zone.dayStart ?? dayStart, zone.dayEnd ?? dayEnd]
      return {
        key: `${zone.timeZone}-${index}`,
        zone,
        clock,
        initials: initialsOf(zone),
        isBase: zone.timeZone === base,
        work,
        day: light,
        night: nightGradient(intervals(clock, railStartMin, total, light[1], light[0]), total),
        workBands: intervals(clock, railStartMin, total, work[0], work[1]).map((span) => ({
          left: (span.a / total) * 100,
          width: ((span.b - span.a) / total) * 100,
        })),
      }
    })
    if (sortZones === "east-west") rows.sort((a, b) => offsetAt(b.clock, 0) - offsetAt(a.clock, 0))

    // Walk the rail and count who is working. The longest run at the highest count is the answer, and
    // it degrades honestly: with no hour that suits everyone it still points at the best one.
    let bestCount = 0
    let bestFrom = 0
    let bestTo = 0
    let runCount = -1
    let runFrom = 0
    for (let minute = 0; minute <= total; minute += step) {
      let count = 0
      for (const row of rows) {
        const local = mod(wallAt(row.clock, railStartMin, minute), MINUTES_PER_DAY)
        if (inWindow(local, row.work[0] * 60, row.work[1] * 60)) count++
      }
      if (count !== runCount) {
        runCount = count
        runFrom = minute
      }
      const runTo = Math.min(total, minute + step)
      if (count > bestCount || (count === bestCount && runTo - runFrom > bestTo - bestFrom)) {
        bestCount = count
        bestFrom = runFrom
        bestTo = runTo
      }
    }

    const ticks: { minute: number; label: string }[] = []
    const tickStep = spanHours <= 8 ? 60 : spanHours <= 16 ? 120 : 180
    for (let minute = 0; minute < total; minute += tickStep) {
      ticks.push({
        minute,
        label: formatTick(mod(wallAt(baseClock, railStartMin, minute), MINUTES_PER_DAY), hour12),
      })
    }

    return {
      railStart,
      railStartMin,
      baseClock,
      rows,
      ticks,
      best: { count: bestCount, from: bestFrom, to: bestTo },
    }
    // `zonesKey` stands in for `zones`: equal keys mean equal content, so reusing the previous array
    // inside this closure is safe and an inline literal stops re-running the Intl work every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    zonesKey,
    base,
    day,
    startHour,
    total,
    step,
    workStart,
    workEnd,
    dayStart,
    dayEnd,
    hour12,
    sortZones,
    spanHours,
  ])

  const snap = React.useCallback(
    (minute: number) => clamp(Math.round(minute / step) * step, 0, total),
    [step, total]
  )
  const [uncontrolled, setUncontrolled] = React.useState(() =>
    clamp(
      Math.round((defaultValue ?? (geometry.best.from + geometry.best.to) / 2) / step) * step,
      0,
      total
    )
  )
  const current = snap(value ?? uncontrolled)
  const valueRef = React.useRef(current)
  valueRef.current = current

  const opts = React.useRef({ geometry, hour12, total, base, onValueChange })
  useIsomorphicLayoutEffect(() => {
    opts.current = { geometry, hour12, total, base, onValueChange }
  })

  // What the rail says at the committed value, computed during render so server-rendered HTML is a
  // finished rail rather than a row of blank clocks waiting for an effect.
  const settled = React.useMemo(() => {
    const geo = geometry
    const wall = wallAt(geo.baseClock, geo.railStartMin, current)
    const baseLocal = mod(wall, MINUTES_PER_DAY)
    const rows = geo.rows.map((row) =>
      readRow(row, geo.railStartMin, current, Math.floor(wall / MINUTES_PER_DAY), hour12)
    )
    const available = rows.filter((r) => r.state === "working").length
    return {
      rows,
      available,
      clock: formatClock(baseLocal, hour12),
      summary: geo.rows.length
        ? `${available} of ${geo.rows.length} working at ${formatClock(baseLocal, hour12)}`
        : "",
      valueText: `${formatClock(baseLocal, hour12)}, ${available} of ${geo.rows.length} available`,
      inside: current >= geo.best.from && current <= geo.best.to && geo.best.count > 0,
    }
  }, [geometry, current, hour12])

  /** The single renderer. Everything that moves is written here, never through React state. */
  const paint = React.useCallback((minute: number) => {
    const { geometry: geo, hour12: twelve, total: span } = opts.current
    const meridian = meridianRef.current
    if (meridian) meridian.style.transform = `translateX(${(minute / span) * 100}%)`

    const baseLocal = mod(wallAt(geo.baseClock, geo.railStartMin, minute), MINUTES_PER_DAY)
    const baseDay = Math.floor(wallAt(geo.baseClock, geo.railStartMin, minute) / MINUTES_PER_DAY)
    if (readoutRef.current) readoutRef.current.textContent = formatClock(baseLocal, twelve)

    let available = 0
    for (const handle of rowsRef.current) {
      if (!handle) continue
      const read = readRow(handle.row, geo.railStartMin, minute, baseDay, twelve)
      if (read.state === "working") available++
      if (read.state !== handle.lastState) {
        handle.el.dataset.state = read.state
        handle.lastState = read.state
      }
      if (read.clock !== handle.lastClock && handle.clock) {
        handle.clock.textContent = read.clock
        handle.lastClock = read.clock
      }
      if (read.shift !== handle.lastShift && handle.shift) {
        handle.shift.textContent = read.shift
        handle.lastShift = read.shift
      }
      if (read.note !== handle.lastNote && handle.note) {
        handle.note.textContent = read.note
        handle.lastNote = read.note
      }
    }

    const people = geo.rows.length
    if (summaryRef.current)
      summaryRef.current.textContent = people
        ? `${available} of ${people} working at ${formatClock(baseLocal, twelve)}`
        : ""
    const handle = handleRef.current
    if (handle) {
      handle.setAttribute("aria-valuenow", String(Math.round(minute)))
      handle.setAttribute(
        "aria-valuetext",
        `${formatClock(baseLocal, twelve)}, ${available} of ${people} available`
      )
    }
    const overlap = overlapRef.current
    if (overlap) {
      const inside = minute >= geo.best.from && minute <= geo.best.to
      if (inside) overlap.dataset.inside = "true"
      else delete overlap.dataset.inside
    }
    const root = rootRef.current
    if (root) root.dataset.available = String(available)
  }, [])

  const registerRow = React.useCallback((index: number, handle: RowHandle | null) => {
    rowsRef.current[index] = handle
  }, [])

  const commit = React.useCallback(
    (minute: number) => {
      const next = snap(minute)
      const changed = next !== valueRef.current
      if (value === undefined) setUncontrolled(next)
      valueRef.current = next
      // Paint first so the rail answers the input in the same frame, whether or not a controlled
      // parent accepts the change; its next render repaints the same value.
      paint(next)
      if (changed)
        opts.current.onValueChange?.(next, new Date(opts.current.geometry.railStart + next * 60000))
    },
    [paint, snap, value]
  )

  // Repaint whenever the model or the committed value changes, but never while a jump is in flight.
  useIsomorphicLayoutEffect(() => {
    if (!tweeningRef.current) paint(current)
  }, [paint, current, geometry, hour12])

  React.useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current)
      clearTimeout(fallbackRef.current)
    },
    []
  )

  const jumpTo = React.useCallback(
    (target: number) => {
      const from = valueRef.current
      const to = snap(target)
      // Read at click time, not once at mount: a preference flipped mid-session is honoured, and there
      // is no listener to leak.
      if (prefersReducedMotion() || Math.abs(to - from) < 1) {
        commit(to)
        return
      }
      cancelAnimationFrame(rafRef.current)
      clearTimeout(fallbackRef.current)
      tweeningRef.current = true
      const finish = () => {
        cancelAnimationFrame(rafRef.current)
        clearTimeout(fallbackRef.current)
        rafRef.current = 0
        tweeningRef.current = false
        commit(to)
      }
      const started = performance.now()
      const frame = (now: number) => {
        const p = Math.min(1, (now - started) / JUMP_MS)
        // Expo-out: fast departure, long settle — the same shape as the CSS curve the rest of the kit uses.
        const eased = 1 - Math.pow(2, -10 * p)
        if (p < 1) {
          paint(from + (to - from) * eased)
          rafRef.current = requestAnimationFrame(frame)
        } else finish()
      }
      rafRef.current = requestAnimationFrame(frame)
      // Some environments never run rAF (a hidden tab, a capture harness). The value still has to land,
      // so a timer finishes the jump if the loop never does; the animation is the bonus, not the result.
      fallbackRef.current = window.setTimeout(finish, JUMP_MS + 250)
    },
    [commit, paint, snap]
  )

  const seekToClientX = React.useCallback(
    (clientX: number) => {
      const rect = dragRectRef.current ?? trackRef.current?.getBoundingClientRect()
      if (!rect || rect.width === 0) return
      commit(((clientX - grabOffsetRef.current - rect.left) / rect.width) * opts.current.total)
    },
    [commit]
  )

  /**
   * One press handler for two targets. On the rail the meridian jumps to the pointer (`grab: false`);
   * on the pill it is picked up where you took hold of it, so a drag by the handle does not snap the
   * time by half a pill's width.
   */
  const startDrag = (event: React.PointerEvent<HTMLDivElement>, grab: boolean) => {
    if (event.pointerType === "mouse" && event.button !== 0) return
    // Without this the browser's own mousedown handling blurs the handle right after we focus it, so
    // a drag would leave the keyboard with nothing to steer. It also stops text selection mid-drag.
    event.preventDefault()
    cancelAnimationFrame(rafRef.current)
    clearTimeout(fallbackRef.current)
    tweeningRef.current = false
    const rect = trackRef.current?.getBoundingClientRect() ?? null
    dragRectRef.current = rect
    dragPointerRef.current = event.pointerId
    grabOffsetRef.current =
      grab && rect && rect.width > 0
        ? event.clientX - (rect.left + (valueRef.current / opts.current.total) * rect.width)
        : 0
    // Capture is the nicety (the drag keeps working past the edge of the rail); the ref above is what
    // the move handler trusts. It throws when the pointer is already gone, and a drag must not die on
    // the way to its first seek, so it is guarded rather than depended on.
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* no capture available; the pointer id still drives the drag */
    }
    rootRef.current?.setAttribute("data-dragging", "true")
    handleRef.current?.focus({ preventScroll: true })
    seekToClientX(event.clientX)
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => startDrag(event, false)
  const onHandlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => startDrag(event, true)

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerRef.current !== event.pointerId) return
    event.preventDefault()
    seekToClientX(event.clientX)
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerRef.current !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture?.(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
    dragPointerRef.current = null
    dragRectRef.current = null
    grabOffsetRef.current = 0
    rootRef.current?.removeAttribute("data-dragging")
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: 60,
      PageDown: -60,
    }
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault()
      commit(event.key === "Home" ? 0 : total)
      return
    }
    const delta = keys[event.key]
    if (delta === undefined) return
    event.preventDefault()
    commit(valueRef.current + delta)
  }

  const { best, rows, ticks } = geometry
  const headerDate = React.useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: base,
        // Half the rail (`total` minutes × 60000 ÷ 2) past the start: the date is read from the
        // middle of the day shown, so a rail that opens at midnight is not named by its edge.
      }).format(new Date(geometry.railStart + total * 30000))
    } catch {
      return day
    }
  }, [locale, base, geometry.railStart, total, day])

  // "Now" is the one thing the server cannot know: reading `Date.now()` during render would hand every
  // SSR consumer a hydration mismatch on this element's `left`. It is computed after mount instead, so
  // the marker simply does not exist in the server frame, and re-computed once a minute after that.
  const [nowLeft, setNowLeft] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (!showNow) {
      setNowLeft(null)
      return
    }
    const place = () => {
      const minute = (Date.now() - geometry.railStart) / 60000
      setNowLeft(minute > 0 && minute < total ? Number(((minute / total) * 100).toFixed(3)) : null)
    }
    place()
    const timer = setInterval(place, 60000)
    return () => clearInterval(timer)
  }, [showNow, geometry.railStart, total])

  // The window is half-open: it ends where the first person clocks off, so a meridian parked exactly
  // on the closing edge reads one short. Same convention as any calendar — a 14:00–16:30 meeting
  // does not include 16:30 — and the band drawn on the rail is that same interval.
  const bestLabel = `${formatClock(mod(wallAt(geometry.baseClock, geometry.railStartMin, best.from), MINUTES_PER_DAY), hour12)} – ${formatClock(mod(wallAt(geometry.baseClock, geometry.railStartMin, best.to), MINUTES_PER_DAY), hour12)}`
  const everyone = rows.length > 0 && best.count === rows.length

  return (
    <div
      data-slot="meridian-rail"
      ref={(node) => {
        rootRef.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      className={cn(
        "@container/rail bg-card text-card-foreground border-border w-full rounded-xl border shadow-sm",
        // Night is the painted band, and it has to be *darker* than daylight in both themes. Token
        // pairs cannot do that on their own: shadcn's dark palette stacks surfaces lighter as they
        // rise, so `muted` is above `card` in dark and below it in light. Hence one dark: swap.
        "[--rail-night:color-mix(in_oklab,var(--color-foreground)_15%,transparent)]",
        "[--rail-deep:color-mix(in_oklab,var(--color-foreground)_24%,transparent)]",
        "dark:[--rail-night:color-mix(in_oklab,var(--color-background)_60%,transparent)]",
        "dark:[--rail-deep:color-mix(in_oklab,var(--color-background)_80%,transparent)]",
        className
      )}
      style={
        {
          "--rail-label-wide": `${labelWidth}px`,
          "--rail-row": `${rowHeight}px`,
          ...style,
        } as React.CSSProperties
      }
      {...rest}
    >
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <div className="min-w-0">
          <p className="text-foreground text-sm font-medium" suppressHydrationWarning>
            {headerDate}
            <span className="text-muted-foreground font-normal">
              {" "}
              · {base.split("/").pop()?.replace(/_/g, " ")}
            </span>
          </p>
          <p ref={summaryRef} className="text-muted-foreground mt-0.5 text-xs tabular-nums">
            {settled.summary}
          </p>
        </div>
        {rows.length > 0 && (
          <button
            type="button"
            data-slot="cta-primary"
            onClick={() => jumpTo((best.from + best.to) / 2)}
            disabled={best.count === 0}
            aria-label={
              best.count === 0
                ? "No hour on this day is inside anyone's working hours"
                : `Move the meridian to the best window, ${bestLabel}, ${best.count} of ${rows.length} available`
            }
            className={cn(
              "border-border bg-background text-foreground inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5",
              "text-xs font-medium transition-colors",
              "hover:bg-accent hover:text-accent-foreground active:scale-[0.98]",
              "focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]",
              "disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
            )}
          >
            <span aria-hidden="true" className="bg-primary size-1.5 rounded-full" />
            <span className="tabular-nums">
              {best.count === 0
                ? "No shared hours"
                : `${everyone ? `All ${rows.length}` : `${best.count} of ${rows.length}`} · ${bestLabel}`}
            </span>
          </button>
        )}
      </div>

      {/* `overflow-x: clip` (not hidden — that would force a scroll container on the other axis) fences
          in the meridian's full-width wrapper, whose translate is what carries it across the rail. */}
      {/* The column widths live here, one level inside the container, because a container query
          cannot style its own container: declared on the card itself they would never narrow, and a
          390px rail would spend 168px on names it has already hidden. "12:30 am" also needs more room
          than "00:30", so each mode carries its own literal for Tailwind to find. */}
      <div
        className={cn(
          "relative overflow-x-clip px-4 pt-2 pb-6",
          "[--rail-label:var(--rail-label-wide)] @max-[560px]/rail:[--rail-label:2.75rem]",
          hour12
            ? "[--rail-clock:7rem] @max-[560px]/rail:[--rail-clock:6.5rem]"
            : "[--rail-clock:5.5rem] @max-[560px]/rail:[--rail-clock:5rem]"
        )}
      >
        {/* Ruler. Hours are the base zone's, so every row is read against one familiar clock. The strip
            is two decks: the meridian's pill floats in the upper one, tick labels sit in the lower. */}
        <div className="text-muted-foreground relative h-10 text-[11px]" aria-hidden="true">
          <div className="absolute inset-y-0 right-[var(--rail-clock)] left-[var(--rail-label)]">
            {ticks.map((tick, index) => (
              <span
                key={tick.minute}
                className={cn(
                  "absolute bottom-0 -translate-x-1/2 tabular-nums",
                  index === 0 && "translate-x-0",
                  index % 2 === 1 && "@max-[560px]/rail:hidden"
                )}
                style={{ left: pct(tick.minute, total) }}
              >
                {tick.label}
              </span>
            ))}
          </div>
        </div>

        <div className="relative">
          <ol aria-label="Team by time zone" className="relative">
            {rows.map((row, index) => (
              <Row
                key={row.key}
                index={index}
                row={row}
                settled={settled.rows[index]}
                register={registerRow}
                lastRow={index === rows.length - 1}
              />
            ))}
          </ol>
          {rows.length === 0 && (
            <p className="text-muted-foreground py-6 text-center text-sm">No zones yet.</p>
          )}

          {/* Overlay: everything that spans all rows lives here, aligned to the track columns. */}
          <div
            ref={trackRef}
            className="pointer-events-none absolute inset-y-0 right-[var(--rail-clock)] left-[var(--rail-label)]"
          >
            {showOverlap && best.count > 0 && (
              <div
                ref={overlapRef}
                data-slot="overlap"
                data-inside={settled.inside ? "true" : undefined}
                aria-hidden="true"
                className={cn(
                  "border-primary/45 bg-primary/10 absolute -inset-y-1.5 rounded-sm border-x",
                  "transition-colors duration-200 data-[inside=true]:bg-primary/20",
                  "data-[inside=true]:border-primary/70 motion-reduce:transition-none"
                )}
                style={{ left: pct(best.from, total), width: pct(best.to - best.from, total) }}
              />
            )}
            {nowLeft !== null && (
              <div
                aria-hidden="true"
                className="border-foreground/20 absolute inset-y-0 border-l border-dashed"
                style={{ left: `${nowLeft}%` }}
              >
                {/* Under the rail: the deck above belongs to the meridian and the hour labels. */}
                <span className="text-muted-foreground absolute -bottom-[18px] left-1 text-[11px]">
                  now
                </span>
              </div>
            )}
            <div
              ref={meridianRef}
              data-slot="meridian"
              className="absolute inset-y-0 left-0 w-full"
            >
              <div className="bg-foreground/70 absolute inset-y-0 left-0 w-px -translate-x-1/2" />
              <div
                ref={handleRef}
                role="slider"
                tabIndex={0}
                aria-label="Meeting time"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={current}
                aria-valuetext={settled.valueText}
                aria-orientation="horizontal"
                onKeyDown={onKeyDown}
                onPointerDown={onHandlePointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className={cn(
                  "bg-foreground text-background pointer-events-auto absolute -top-11 left-0 -translate-x-1/2",
                  "cursor-grab touch-none rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums select-none",
                  "focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]",
                  "after:absolute after:-inset-3 after:content-['']"
                )}
              >
                <span ref={readoutRef}>{settled.clock}</span>
              </div>
            </div>
          </div>

          {/* Drag surface. Separate from the overlay so the pointer target is not also the paint target. */}
          <div
            // -top-11 so the ruler deck the pill floats in is part of the target, not a dead strip.
            className="absolute -top-11 right-[var(--rail-clock)] bottom-0 left-[var(--rail-label)] cursor-col-resize touch-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          />
        </div>
      </div>
    </div>
  )
}

interface RowProps {
  index: number
  row: RowModel
  /** The row's text at the committed value; `paint()` takes over from here during a jump. */
  settled: RowReadout | undefined
  lastRow: boolean
  register: (index: number, handle: RowHandle | null) => void
}

function Row({ index, row, settled, lastRow, register }: RowProps) {
  const read = settled ?? { state: "asleep" as const, clock: "", shift: "", note: "" }
  const elRef = React.useRef<HTMLLIElement | null>(null)
  const clockRef = React.useRef<HTMLSpanElement | null>(null)
  const shiftRef = React.useRef<HTMLSpanElement | null>(null)
  const noteRef = React.useRef<HTMLSpanElement | null>(null)

  const handleRef = React.useRef<RowHandle | null>(null)

  useIsomorphicLayoutEffect(() => {
    const el = elRef.current
    if (!el) return
    const handle: RowHandle = {
      el,
      clock: clockRef.current,
      shift: shiftRef.current,
      note: noteRef.current,
      row,
      // Seeded from what React just rendered, so the first paint only writes what actually changed.
      lastState: read.state,
      lastClock: read.clock,
      lastShift: read.shift,
      lastNote: read.note,
    }
    handleRef.current = handle
    register(index, handle)
    return () => {
      handleRef.current = null
      register(index, null)
    }
    // `read` is deliberately not a dependency: re-registering on every value change would throw away
    // the handle for no reason. The effect below keeps its cache honest instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, register, row])

  // React and `paint()` write the same three nodes. Whenever React wins a render — a theme flip, the
  // "now" tick, a controlled parent — the cache has to follow, or the next frame of a jump would look
  // at a stale "already wrote that" and leave the clock frozen while the meridian keeps moving. Child
  // layout effects run before the parent's, so this lands before the next paint.
  useIsomorphicLayoutEffect(() => {
    const handle = handleRef.current
    if (!handle) return
    handle.lastState = read.state
    handle.lastClock = read.clock
    handle.lastShift = read.shift
    handle.lastNote = read.note
  })

  return (
    <li
      ref={elRef}
      data-slot="zone-row"
      data-state={read.state}
      className={cn(
        "group/row relative flex h-[var(--rail-row)] items-center",
        !lastRow && "border-border/60 border-b"
      )}
    >
      <div className="flex w-[var(--rail-label)] min-w-0 items-center gap-2 pr-3">
        <span
          aria-hidden="true"
          className={cn(
            // Not muted-foreground: 10px initials on bg-muted measure 4.35:1 in light, under the 4.5 bar.
            "bg-muted text-foreground grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-medium",
            "group-data-[state=working]/row:bg-primary group-data-[state=working]/row:text-primary-foreground"
          )}
        >
          {row.initials}
        </span>
        <span aria-hidden="true" className="min-w-0 @max-[560px]/rail:hidden">
          <span className="text-foreground block truncate text-sm leading-tight">
            {row.zone.person ?? row.zone.label}
          </span>
          <span className="text-muted-foreground block truncate text-xs leading-tight">
            {row.zone.person ? row.zone.label : null}
            {row.zone.person && row.isBase ? " · " : null}
            {row.isBase ? "your zone" : null}
          </span>
        </span>
      </div>

      <div className="relative h-[calc(var(--rail-row)-0.75rem)] flex-1">
        <div className="bg-muted absolute inset-0 rounded-sm" />
        <div className="absolute inset-0 rounded-sm" style={{ backgroundImage: row.night }} />
        {row.workBands.map((band) => (
          <div
            key={band.left}
            className="bg-primary/55 absolute inset-y-0 rounded-sm"
            style={{ left: `${band.left}%`, width: `${band.width}%` }}
          />
        ))}
      </div>

      <div className="flex w-[var(--rail-clock)] shrink-0 items-center justify-end gap-1.5 pl-2">
        <span
          aria-hidden="true"
          className={cn(
            "text-muted-foreground shrink-0",
            "group-data-[state=working]/row:text-primary group-data-[state=awake]/row:text-foreground/70"
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <g className="group-data-[state=asleep]/row:hidden">
              <circle cx="8" cy="8" r="3" />
              <path
                strokeLinecap="round"
                d="M8 1.5v1.2M8 13.3v1.2M14.5 8h-1.2M2.7 8H1.5M12.6 3.4l-.85.85M4.25 11.75l-.85.85M12.6 12.6l-.85-.85M4.25 4.25l-.85-.85"
              />
            </g>
            <path
              className="hidden group-data-[state=asleep]/row:block"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 9.7A5.6 5.6 0 0 1 6.3 3a5.6 5.6 0 1 0 6.7 6.7Z"
            />
          </svg>
        </span>
        <span
          ref={clockRef}
          aria-hidden="true"
          className={cn(
            "text-foreground text-xs whitespace-nowrap tabular-nums",
            "group-data-[state=asleep]/row:text-muted-foreground"
          )}
        >
          {read.clock}
        </span>
        <span
          ref={shiftRef}
          aria-hidden="true"
          className="text-muted-foreground w-3.5 text-[11px] tabular-nums"
        >
          {read.shift}
        </span>
      </div>

      <span ref={noteRef} className="sr-only">
        {read.note}
      </span>
    </li>
  )
}

function resolveZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
  } catch {
    return "UTC"
  }
}

function todayIn(timeZone: string): string {
  const parts = partsFormatter(timeZone).formatToParts(new Date())
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "01"
  return `${get("year")}-${get("month")}-${get("day")}`
}

export default MeridianRail
