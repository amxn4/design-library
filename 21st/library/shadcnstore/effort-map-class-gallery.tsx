"use client"

/**
 * Effort Map Class Gallery: the eleven class formats of Limber, a boutique fitness and wellness
 * studio network, as photo tiles you can sort three ways. Effort plots every tile on a chart of
 * effort (1 to 10, hardest at the top) against minutes (25 to 50); Time of day regroups them into
 * three columns by today's class; Grid lays them out four by three with a timetable tile. Pick a
 * sort and every tile springs to its new place, farthest first, and its name label comes back as
 * it lands. Hover, focus or tap a tile for today's class: time, studio and spots left.
 *
 * Collisions are solved in the data's own terms: every tile is centred on its exact minutes and
 * effort. Formats that share both (Spin Climb and Boxing Rounds, 45 min at effort 8) sit side by
 * side either side of a dot on the exact point. Tile size comes from the stage, not a fixed
 * scale: the largest tile that keeps that pair clear of the next column and two effort steps clear
 * of the tile below, so no tile covers another or an axis label at any width.
 *
 * Motion is transform only. Each layout is computed once per stage size; a click starts the
 * flight in the handler (motion values, no React render per frame) and React follows in a
 * transition. A second click mid-flight carries every tile on from where it is, with its
 * velocity. Autoplay (Effort, Time of day, Grid) holds the first frame 3.2 s, pauses on hover and
 * focus, has a named pause button and stops for good at the first input. Reduced motion: no
 * flight and no autoplay, tiles change place under a 0.2 s fade. When the stage would be under
 * 940 px wide (phones, tablets, narrow columns) it becomes a list in sorted order, lane by lane.
 *
 * Every colour is a shadcn token or a `color-mix()` of tokens, so themes and dark mode apply live.
 * `idPrefix` (default "sort") gives the three sort keys their ids, `sort-effort`, `sort-time`,
 * `sort-grid`: keep it unique on the page. `photos` maps each format to an image URL; with none
 * given the tiles load our CDN copies. Data is fixed: nothing reads the date, the time or
 * randomness, so the chart looks the same whenever it is viewed. Works on React 18 and 19.
 */

import {
  memo,
  startTransition,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowRight, CalendarDays, Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------ */
/* Content (fixed)                                                                            */
/* ------------------------------------------------------------------------------------------ */

export type FormatId =
  | "reformer-45"
  | "mat-flow"
  | "sunrise-flow"
  | "strength-base"
  | "hiit-circuit"
  | "spin-climb"
  | "boxing-rounds"
  | "express-abs"
  | "mobility-lab"
  | "recovery"
  | "wind-down"

type ClassFormat = {
  id: FormatId
  name: string
  minutes: number
  /** 1 (gentlest) to 10 (hardest). */
  effort: number
  coach: string
  /** Today's class with this format's lead coach, the template's demo Thursday. */
  today: { time: string; studio: string; spotsLeft: number; waiting?: number; noun: [string, string] }
  photoAlt: string
}

/* Grid order is this order. Times agree with the rest of the Limber pieces (Spin Climb at
   Southbank 18:30 with 4 bikes left, Wind Down at Northcote 20:00 with 9 mats, Strength Base at
   Richmond full with 3 waiting), and every class ends before its studio closes. */
const FORMATS: ClassFormat[] = [
  { id: "reformer-45", name: "Reformer 45", minutes: 45, effort: 6, coach: "Lila Moreau", today: { time: "06:15", studio: "Fitzroy", spotsLeft: 0, waiting: 1, noun: ["reformer", "reformers"] }, photoAlt: "A member mid-stroke on a reformer carriage in a sunlit stone studio." },
  { id: "mat-flow", name: "Mat Flow", minutes: 50, effort: 4, coach: "Ines Bauer", today: { time: "11:00", studio: "Northcote", spotsLeft: 6, noun: ["mat", "mats"] }, photoAlt: "A member holding a side plank on a mat, one arm raised." },
  { id: "sunrise-flow", name: "Sunrise Flow", minutes: 45, effort: 3, coach: "Ines Bauer", today: { time: "06:00", studio: "St Kilda", spotsLeft: 6, noun: ["mat", "mats"] }, photoAlt: "A member in a lunge with arms raised, facing tall windows and the sunrise over the bay." },
  { id: "strength-base", name: "Strength Base", minutes: 50, effort: 7, coach: "Dev Patel", today: { time: "17:45", studio: "Richmond", spotsLeft: 0, waiting: 3, noun: ["rack", "racks"] }, photoAlt: "A member in the bottom of a barbell front squat in front of a rack." },
  { id: "hiit-circuit", name: "HIIT Circuit", minutes: 40, effort: 9, coach: "Sam Okafor", today: { time: "06:30", studio: "Brunswick", spotsLeft: 8, noun: ["spot", "spots"] }, photoAlt: "A member mid-air in a box jump over a wooden plyo box." },
  { id: "spin-climb", name: "Spin Climb", minutes: 45, effort: 8, coach: "Marco Silva", today: { time: "18:30", studio: "Southbank", spotsLeft: 4, noun: ["bike", "bikes"] }, photoAlt: "Two riders standing on the pedals in a climb, the city at dusk behind the glass." },
  { id: "boxing-rounds", name: "Boxing Rounds", minutes: 45, effort: 8, coach: "Sam Okafor", today: { time: "18:00", studio: "Brunswick", spotsLeft: 6, noun: ["bag", "bags"] }, photoAlt: "A member throwing a jab into pads held by a coach." },
  { id: "express-abs", name: "Express Abs", minutes: 25, effort: 6, coach: "Dev Patel", today: { time: "12:15", studio: "Richmond", spotsLeft: 5, noun: ["spot", "spots"] }, photoAlt: "Two members holding a V-sit on mats." },
  { id: "mobility-lab", name: "Mobility Lab", minutes: 35, effort: 3, coach: "Ines Bauer", today: { time: "12:30", studio: "St Kilda", spotsLeft: 8, noun: ["mat", "mats"] }, photoAlt: "A member rolling his upper back on a foam roller." },
  { id: "recovery", name: "Recovery", minutes: 30, effort: 2, coach: "Priya Nair", today: { time: "12:15", studio: "Northcote", spotsLeft: 11, noun: ["mat", "mats"] }, photoAlt: "A member resting in child's pose over a bolster." },
  { id: "wind-down", name: "Wind Down", minutes: 40, effort: 1, coach: "Priya Nair", today: { time: "20:00", studio: "Northcote", spotsLeft: 9, noun: ["mat", "mats"] }, photoAlt: "A member lying under a blanket with a bolster under the knees, in low evening light." },
]

/** Our CDN copies (640 px WebP), used when no `photos` prop is given. */
const CDN = "https://assets.shadcnstore.com/shadcnstore.com/stock/fitness/"
const DEFAULT_PHOTOS: Record<FormatId, string> = {
  "reformer-45": `${CDN}class-reformer-45.640w.bcff3f.webp`,
  "mat-flow": `${CDN}class-mat-flow.640w.0d1128.webp`,
  "sunrise-flow": `${CDN}class-sunrise-flow.640w.29c6e1.webp`,
  "strength-base": `${CDN}class-strength-base.640w.bcd32c.webp`,
  "hiit-circuit": `${CDN}class-hiit-circuit.640w.5fa7ac.webp`,
  "spin-climb": `${CDN}class-spin-climb.640w.fbb8b2.webp`,
  "boxing-rounds": `${CDN}class-boxing-rounds.640w.ada6c3.webp`,
  "express-abs": `${CDN}class-express-abs.640w.586cc8.webp`,
  "mobility-lab": `${CDN}class-mobility-lab.640w.bea6ad.webp`,
  recovery: `${CDN}class-recovery.640w.9ff8b7.webp`,
  "wind-down": `${CDN}class-wind-down.640w.6f3645.webp`,
}

type LayoutId = "effort" | "time" | "grid"
const LAYOUTS: { id: LayoutId; label: string }[] = [
  { id: "effort", label: "Effort" },
  { id: "time", label: "Time of day" },
  { id: "grid", label: "Grid" },
]

/*
  Five effort bands, hardest first. Each wash is written out in full (a token name assembled at
  run time is dropped by Tailwind on 21st's build). The washes step in strength as well as hue
  (10% to 22%), so where a theme's chart colours are greys the bands still read as a ramp of tone.
*/
const BANDS = [
  { name: "All out", from: 9, to: 10, wash: "color-mix(in oklab, var(--color-chart-1) 22%, transparent)", tone: "color-mix(in oklab, var(--color-foreground) 7%, transparent)" },
  { name: "Hard", from: 7, to: 8, wash: "color-mix(in oklab, color-mix(in oklab, var(--color-chart-1) 75%, var(--color-chart-2)) 18%, transparent)", tone: "color-mix(in oklab, var(--color-foreground) 5%, transparent)" },
  { name: "Steady", from: 5, to: 6, wash: "color-mix(in oklab, color-mix(in oklab, var(--color-chart-1) 50%, var(--color-chart-2)) 15%, transparent)", tone: "color-mix(in oklab, var(--color-foreground) 3.5%, transparent)" },
  { name: "Easy", from: 3, to: 4, wash: "color-mix(in oklab, color-mix(in oklab, var(--color-chart-1) 25%, var(--color-chart-2)) 12%, transparent)", tone: "color-mix(in oklab, var(--color-foreground) 2%, transparent)" },
  { name: "Gentle", from: 1, to: 2, wash: "color-mix(in oklab, var(--color-chart-2) 10%, transparent)", tone: "transparent" },
]

const TIME_GROUPS = [
  { id: "morning", label: "Before 09:00", test: (m: number) => m < 9 * 60 },
  { id: "midday", label: "Midday", test: (m: number) => m >= 9 * 60 && m < 17 * 60 },
  { id: "evening", label: "After 17:00", test: (m: number) => m >= 17 * 60 },
]

const COPY = {
  switchLabel: "Sort classes by",
  pause: "Pause the sort tour",
  play: "Play the sort tour",
  timetable: "See the timetable",
  timetableNote: "Every class at six Melbourne studios today",
  listLabel: { effort: "Class formats by effort, hardest first", time: "Class formats by time of today's class", grid: "Class formats" } as Record<LayoutId, string>,
  announce: {
    effort: "Sorted by effort, hardest first.",
    time: "Grouped by time of day: 3 before 09:00, 4 at midday, 4 after 17:00.",
    grid: "Shown as a grid of 11 formats.",
  } as Record<LayoutId, string>,
}

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))

function spotsLine(today: ClassFormat["today"]) {
  if (today.spotsLeft === 0) return `Full, ${today.waiting ?? 0} waiting`
  return `${today.spotsLeft} ${today.spotsLeft === 1 ? today.noun[0] : today.noun[1]} left`
}

const bandOf = (effort: number) => BANDS.find(band => effort >= band.from && effort <= band.to) ?? BANDS[BANDS.length - 1]

/* ------------------------------------------------------------------------------------------ */
/* Geometry: every layout as plain numbers, once per stage size                               */
/* ------------------------------------------------------------------------------------------ */

type Place = { x: number; y: number; s: number }
type PillPlace = { x: number; y: number; show: boolean; small?: boolean }
type Geometry = {
  width: number
  height: number
  /** The tile's own box: the grid size. Every other layout scales it down from the top left. */
  base: { w: number; h: number }
  tiles: Record<LayoutId, Record<FormatId, Place>>
  pills: Record<LayoutId, Record<FormatId, PillPlace>>
  order: Record<LayoutId, FormatId[]>
  effort: {
    plot: { x: number; y: number; w: number; h: number }
    gutter: number
    xTicks: { minutes: number; x: number }[]
    yTicks: { effort: number; y: number }[]
    bands: { name: string; range: string; wash: string; tone: string; top: number; bottom: number }[]
    points: { x: number; y: number }[]
  }
  time: {
    columns: { label: string; note: string; x: number; w: number }[]
    meta: Record<FormatId, { x: number; y: number; w: number }>
    headerH: number
    /** The stage's height in this layout: its own, or more when a crowded day needs it. */
    height: number
  }
  grid: { timetable: { x: number; y: number; w: number; h: number } }
}

const PILL_H = 22
const PILL_SMALL_H = 20
const ASPECT = 0.8 // tile height over width (5:4), the same in every layout so photos never stretch
/** Time of day: a row's text (name pill, then time and studio, places, minutes and effort) is this tall, */
const TIME_TEXT_H = 4 + 22 + 6 + 54
/** wants this much width beside its tile when the layout has a choice, */
const TIME_TEXT_W = 150
/** sits this far from the next column of tiles in one period; an empty period is this wide. */
const TIME_SUB_GAP = 16
const TIME_SLIM_W = 112

function computeGeometry(width: number, height: number): Geometry {
  /* Grid, 4 x 3, eleven tiles and the timetable tile. Its tile is the base size. */
  const gap = 12
  const cellW = (width - 3 * gap) / 4
  const cellH = (height - 2 * gap) / 3
  const baseW = Math.min(cellW, cellH / ASPECT)
  const base = { w: baseW, h: baseW * ASPECT }
  const gridPlace = (index: number) => ({
    x: (index % 4) * (cellW + gap) + (cellW - base.w) / 2,
    y: Math.floor(index / 4) * (cellH + gap) + (cellH - base.h) / 2,
  })

  const tiles = { effort: {}, time: {}, grid: {} } as Geometry["tiles"]
  const pills = { effort: {}, time: {}, grid: {} } as Geometry["pills"]

  FORMATS.forEach((format, index) => {
    const at = gridPlace(index)
    tiles.grid[format.id] = { ...at, s: 1 }
    pills.grid[format.id] = { x: at.x + 10, y: at.y + base.h - PILL_H - 10, show: true }
  })

  /* Effort by minutes. */
  const gutter = 88
  const axisH = 30
  const plot = { x: gutter, y: 8, w: width - gutter - 8, h: height - 8 - axisH }
  const edge = 6
  /* The largest tile for which (a) two formats on one point sit side by side clear of the next
     5-minute column, and (b) a tile clears the one two effort steps below it, both by 8 px. */
  const byWidth = (plot.w - 72) / 8.5
  const byHeight = (2 * plot.h - 96) / 11 / ASPECT
  const tileW = Math.max(40, Math.min(byWidth, byHeight, 150))
  const tileH = tileW * ASPECT
  const xOf = (minutes: number) => plot.x + edge + tileW / 2 + ((minutes - 25) / 25) * (plot.w - tileW - 2 * edge)
  const yOf = (effort: number) => plot.y + edge + tileH / 2 + ((10 - effort) / 9) * (plot.h - tileH - 2 * edge)
  const s = tileW / base.w
  // A 10 px label below 96 px, so every tile down to 80 px keeps its name without hover.
  const showPills = tileW >= 80
  const smallPills = tileW < 94

  const groups = new Map<string, ClassFormat[]>()
  for (const format of FORMATS) {
    const key = `${format.minutes}:${format.effort}`
    groups.set(key, [...(groups.get(key) ?? []), format])
  }
  const points: { x: number; y: number }[] = []
  for (const members of groups.values()) {
    const cx = xOf(members[0].minutes)
    const cy = yOf(members[0].effort)
    if (members.length > 1) points.push({ x: cx, y: cy })
    members.forEach((format, i) => {
      const offset = (i - (members.length - 1) / 2) * (tileW + 8)
      const x = cx + offset - tileW / 2
      const y = cy - tileH / 2
      tiles.effort[format.id] = { x, y, s }
      pills.effort[format.id] = smallPills ? { x: x + 4, y: y + tileH - PILL_SMALL_H - 4, show: showPills, small: true } : { x: x + 5, y: y + tileH - PILL_H - 5, show: showPills, small: false }
    })
  }
  const boundary = (effort: number) => yOf(effort)
  const bands = BANDS.map((band, i) => ({
    name: band.name,
    range: `${band.from} to ${band.to}`,
    wash: band.wash,
    tone: band.tone,
    top: i === 0 ? plot.y : boundary(band.to + 0.5),
    bottom: i === BANDS.length - 1 ? plot.y + plot.h : boundary(band.from - 0.5),
  }))

  /* Time of day: three periods, each a short timetable of tile and text. */
  const headerH = 46
  const colGap = 24
  const colW = (width - 2 * colGap) / 3
  const byGroup = TIME_GROUPS.map(group =>
    FORMATS.filter(format => group.test(minutesOf(format.today.time))).sort((a, b) => minutesOf(a.today.time) - minutesOf(b.today.time) || a.name.localeCompare(b.name))
  )
  const counts = byGroup.map(list => list.length)
  const rows = Math.max(1, ...counts)
  const rowGap = 10
  const rowH = (height - headerH - (rows - 1) * rowGap) / rows
  const evenW = Math.min(rowH / ASPECT, colW * 0.46)
  // The balanced layout (three equal columns, a tile per row) stays exactly as it was whenever every
  // row is as tall as its text and the text has 120 px.
  const fitsEvenly = evenW * ASPECT >= TIME_TEXT_H && colW - evenW - 14 >= 120

  /* A lopsided day (ten classes after 17:00, none at midday): an empty period shrinks to a slim
     column, a crowded one lays its tiles out in two or three columns, spare width widens the text,
     rows are as tall as their content and the stage grows to hold them. The tile is the largest that
     fits the stage's height, or the one that keeps it shortest. Squeezing ten rows into the stage
     was the rejected alternative: each row's text lay over the next row's name. */
  type Plan = { tileW: number; cols: number[]; widths: number[]; pitch: number; height: number }
  const plan = (tileW: number): Plan | null => {
    const unit = tileW + 14 + TIME_TEXT_W
    const span = (k: number) => k * unit + (k - 1) * TIME_SUB_GAP
    const room = width - 2 * colGap - TIME_SLIM_W * counts.filter(count => count === 0).length
    const cols = counts.map((count): number => (count > 0 ? 1 : 0))
    const used = () => cols.reduce((sum, k) => sum + (k ? span(k) : 0), 0)
    if (used() > room) return null
    for (;;) {
      let pick = -1
      let most = 0
      counts.forEach((count, g) => {
        if (!count || cols[g] >= Math.min(3, count)) return
        const fits = used() - span(cols[g]) + span(cols[g] + 1) <= room
        const deepest = Math.ceil(count / cols[g])
        if (fits && deepest > most) {
          most = deepest
          pick = g
        }
      })
      if (pick < 0) break
      cols[pick]++
    }
    const total = cols.reduce((sum, k) => sum + k, 0)
    const spare = room - used()
    const widths = counts.map((count, g) => (count ? span(cols[g]) + (spare * cols[g]) / total : TIME_SLIM_W))
    const pitch = Math.max(tileW * ASPECT, TIME_TEXT_H) + rowGap
    const deepest = Math.max(1, ...counts.map((count, g) => (count ? Math.ceil(count / cols[g]) : 0)))
    return { tileW, cols, widths, pitch, height: headerH + deepest * pitch - rowGap }
  }
  let chosen: Plan | null = null
  if (!fitsEvenly) {
    for (let tileW = 176; tileW >= 72; tileW -= 4) {
      const candidate = plan(tileW)
      if (!candidate) continue
      if (candidate.height <= height) {
        chosen = candidate
        break
      }
      if (!chosen || candidate.height < chosen.height) chosen = candidate
    }
  }
  const timeHeight = chosen ? Math.max(height, chosen.height) : height
  const meta = {} as Geometry["time"]["meta"]
  let left = 0
  const columns = TIME_GROUPS.map((group, g) => {
    const tileW = chosen ? chosen.tileW : evenW
    const k = chosen ? Math.max(1, chosen.cols[g]) : 1
    const w = chosen ? chosen.widths[g] : colW
    const x = chosen ? left : g * (colW + colGap)
    const sub = (w - (k - 1) * TIME_SUB_GAP) / k
    const pitch = chosen ? chosen.pitch : tileW * ASPECT + rowGap
    byGroup[g].forEach((format, i) => {
      // Across, then down: the earliest classes stay on the top row.
      const tx = x + (i % k) * (sub + TIME_SUB_GAP)
      const y = headerH + Math.floor(i / k) * pitch
      tiles.time[format.id] = { x: tx, y, s: tileW / base.w }
      pills.time[format.id] = { x: tx + tileW + 12, y: y + 4, show: true }
      meta[format.id] = { x: tx + tileW + 14, y: y + 4 + PILL_H + 6, w: sub - tileW - 14 }
    })
    left += w + colGap
    const first = byGroup[g][0]
    return {
      label: group.label,
      note: first ? `${byGroup[g].length} format${byGroup[g].length === 1 ? "" : "s"}, first at ${first.today.time}` : "Nothing on",
      x,
      w,
    }
  })

  const order: Geometry["order"] = {
    effort: [...FORMATS].sort((a, b) => b.effort - a.effort || a.minutes - b.minutes).map(f => f.id),
    time: byGroup.flat().map(f => f.id),
    grid: FORMATS.map(f => f.id),
  }

  return {
    width,
    height,
    base,
    tiles,
    pills,
    order,
    effort: {
      plot,
      gutter,
      xTicks: [25, 30, 35, 40, 45, 50].map(minutes => ({ minutes, x: xOf(minutes) })),
      yTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(effort => ({ effort, y: yOf(effort) })),
      bands,
      points,
    },
    time: { columns, meta, headerH, height: timeHeight },
    grid: { timetable: { ...gridPlace(11), w: base.w, h: base.h } },
  }
}

function targetsFor(g: Geometry, layout: LayoutId) {
  const out: Record<string, { x: number; y: number; s: number; px: number; py: number; show: boolean }> = {}
  for (const format of FORMATS) {
    const t = g.tiles[layout][format.id]
    const p = g.pills[layout][format.id]
    out[format.id] = { x: t.x, y: t.y, s: t.s, px: p.x, py: p.y, show: p.show }
  }
  return out
}

/* ------------------------------------------------------------------------------------------ */
/* Small hooks                                                                                */
/* ------------------------------------------------------------------------------------------ */

const WIDE = "(min-width: 1024px)"
/** The stage's own width below which tiles get too small to carry a name: lanes instead. */
const STAGE_MIN = 940
function subscribeWide(callback: () => void) {
  const list = window.matchMedia(WIDE)
  list.addEventListener("change", callback)
  return () => list.removeEventListener("change", callback)
}
/** Read synchronously on the first client render, so a phone never paints the stage first. */
function useWide() {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true)
}

function isFinePointer(event: PointerEvent) {
  return event.pointerType === "mouse" && window.matchMedia("(hover: hover) and (pointer: fine)").matches
}

const EXPO = [0.16, 1, 0.3, 1] as const

/* ------------------------------------------------------------------------------------------ */
/* Sort switch: an inline radio group (APG), Arrow keys move and select                       */
/* ------------------------------------------------------------------------------------------ */

function SortSwitch({ value, onChange, idPrefix }: { value: LayoutId; onChange: (value: LayoutId) => void; idPrefix: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = LAYOUTS.findIndex(entry => entry.id === value)
    let next = -1
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % LAYOUTS.length
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + LAYOUTS.length) % LAYOUTS.length
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = LAYOUTS.length - 1
    if (next < 0) return
    event.preventDefault()
    onChange(LAYOUTS[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div role="radiogroup" aria-label={COPY.switchLabel} onKeyDown={move} className="flex gap-1 rounded-full bg-muted p-1 ring-1 ring-foreground/10">
      {LAYOUTS.map((layout, index) => {
        const checked = layout.id === value
        return (
          <button
            key={layout.id}
            ref={element => {
              refs.current[index] = element
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            id={`${idPrefix}-${layout.id}`}
            data-slot="sort-key"
            onClick={() => onChange(layout.id)}
            // The chosen key fills in place (200 ms); a sliding pill would measure the page in the
            // click's frame, the same frame the flight starts in.
            className={cn(
              "h-11 whitespace-nowrap rounded-full px-4 text-sm font-medium outline-none transition-colors duration-200 ease-out focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] sm:px-5",
              checked ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {layout.label}
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Effort meter: tone only, so it reads without colour                                        */
/* ------------------------------------------------------------------------------------------ */

function EffortMeter({ effort, className }: { effort: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex items-end gap-0.5", className)}>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={cn("w-1 rounded-full", i < effort ? "bg-foreground/75" : "bg-foreground/15")} style={{ height: 4 + i * 0.7 }} />
      ))}
    </span>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Stage decorations, one layer per layout                                                    */
/* ------------------------------------------------------------------------------------------ */

function line(active: boolean, reduced: boolean, index = 0) {
  if (reduced) return { pathLength: 1, opacity: active ? 1 : 0, transition: { duration: 0.2 } }
  return active
    ? { pathLength: 1, opacity: 1, transition: { pathLength: { duration: 0.8, ease: EXPO, delay: 0.08 + index * 0.03 }, opacity: { duration: 0.15, delay: 0.08 } } }
    : { pathLength: 0, opacity: 0, transition: { opacity: { duration: 0.3 }, pathLength: { duration: 0, delay: 0.3 } } }
}
function fade(active: boolean, reduced: boolean, delay = 0.12) {
  if (reduced) return { opacity: active ? 1 : 0, transition: { duration: 0.2 } }
  return active ? { opacity: 1, transition: { duration: 0.5, ease: EXPO, delay } } : { opacity: 0, transition: { duration: 0.25 } }
}

const EffortDecor = memo(function EffortDecor({ geometry, active, reduced, showAxes, showBands }: { geometry: Geometry; active: boolean; reduced: boolean; showAxes: boolean; showBands: boolean }) {
  const { plot, xTicks, yTicks, bands, points } = geometry.effort
  const bottom = plot.y + plot.h
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg width={geometry.width} height={geometry.height} className="absolute inset-0 overflow-visible">
        {showBands
          ? bands.map(band => (
              <motion.g key={band.name} initial={false} animate={fade(active, reduced, 0)}><rect x={plot.x} y={band.top} width={plot.w} height={band.bottom - band.top} style={{ fill: band.wash }} /><rect x={plot.x} y={band.top} width={plot.w} height={band.bottom - band.top} style={{ fill: band.tone }} /></motion.g>
            ))
          : null}
        {showAxes ? (
          <g className="text-border" stroke="currentColor">
            {xTicks.map((tick, i) => (
              <motion.line key={tick.minutes} initial={false} animate={line(active, reduced, i)} x1={tick.x} x2={tick.x} y1={bottom} y2={plot.y} strokeWidth={1} />
            ))}
          </g>
        ) : null}
        {showAxes ? (
          <g className="text-foreground/45" stroke="currentColor">
            <motion.line initial={false} animate={line(active, reduced)} x1={plot.x} x2={plot.x} y1={bottom} y2={plot.y} strokeWidth={1.25} />
            <motion.line initial={false} animate={line(active, reduced)} x1={plot.x} x2={plot.x + plot.w} y1={bottom} y2={bottom} strokeWidth={1.25} />
            {yTicks.map(tick => (
              <motion.line key={tick.effort} initial={false} animate={fade(active, reduced, 0.3)} x1={plot.x - 4} x2={plot.x} y1={tick.y} y2={tick.y} strokeWidth={1.25} />
            ))}
          </g>
        ) : null}
        {points.map(point => (
          <motion.circle key={`${point.x}:${point.y}`} initial={false} animate={fade(active, reduced, 0.5)} cx={point.x} cy={point.y} r={3} className="fill-foreground/70" />
        ))}
      </svg>
      <motion.div initial={false} animate={fade(active, reduced, 0.2)} className="absolute inset-0">
        {bands.map(band => (
          <div key={band.name} className="absolute left-0 flex -translate-y-1/2 flex-col" style={{ top: (band.top + band.bottom) / 2 }}>
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-foreground/80">{band.name}</span>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{band.range}</span>
          </div>
        ))}
        {showAxes
          ? xTicks.map(tick => (
              <span key={tick.minutes} className="absolute -translate-x-1/2 font-mono text-[11px] tabular-nums text-muted-foreground" style={{ left: tick.x, top: bottom + 8 }}>
                {tick.minutes === 50 ? "50 min" : tick.minutes}
              </span>
            ))
          : null}
        {showAxes
          ? yTicks.map(tick => (
                <span key={tick.effort} className="absolute -translate-x-full -translate-y-1/2 pr-2 font-mono text-[10px] tabular-nums text-muted-foreground" style={{ left: plot.x, top: tick.y }}>
                  {tick.effort}
                </span>
              ))
          : null}
      </motion.div>
    </div>
  )
})

const TimeDecor = memo(function TimeDecor({ geometry, active, reduced }: { geometry: Geometry; active: boolean; reduced: boolean }) {
  const { columns, meta, headerH } = geometry.time
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg width={geometry.width} height={geometry.time.height} className="absolute inset-0 overflow-visible text-border" stroke="currentColor">
        {columns.map((column, i) => (
          <motion.line key={column.label} initial={false} animate={line(active, reduced, i)} x1={column.x} x2={column.x + column.w} y1={headerH - 10} y2={headerH - 10} strokeWidth={1} />
        ))}
      </svg>
      <motion.div initial={false} animate={fade(active, reduced, 0.15)} className="absolute inset-0">
        {columns.map(column => (
          <div key={column.label} className="absolute top-0 flex flex-col" style={{ left: column.x, width: column.w }}>
            <span className="text-sm font-semibold tracking-tight">{column.label}</span>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{column.note}</span>
          </div>
        ))}
      </motion.div>
      <motion.div initial={false} animate={fade(active, reduced, 0.35)} className="absolute inset-0">
        {FORMATS.map(format => {
          const at = meta[format.id]
          if (!at) return null
          return (
            <div key={format.id} className="absolute flex flex-col gap-0.5 text-xs leading-snug" style={{ left: at.x, top: at.y, width: at.w }}>
              <span className="truncate font-medium tabular-nums">
                {format.today.time} · {format.today.studio}
              </span>
              <span className="truncate">{spotsLine(format.today)}</span>
              <span className="truncate text-muted-foreground">
                {format.minutes} min · effort {format.effort}
              </span>
            </div>
          )
        })}
      </motion.div>
    </div>
  )
})

/* ------------------------------------------------------------------------------------------ */
/* One tile: photo button, trailing name label, and today's detail when active                */
/* ------------------------------------------------------------------------------------------ */

/* ------------------------------------------------------------------------------------------ */
/* Flight engine: one rAF loop of springs that writes transforms through refs                 */
/* ------------------------------------------------------------------------------------------ */

/*
  One requestAnimationFrame loop integrates every tile's spring (x, y, scale; damping 30, mass 1)
  and writes `transform` and `opacity` straight to the elements: no React render and no
  animation objects per frame. A first build drove 44 motion animations per click; building them
  cost the click's frame about 50 ms at a 4x CPU throttle, this loop costs under a millisecond.
  Retargeting keeps each tile's position and velocity, so a second click mid-flight carries on.
*/
type FlightTarget = { x: number; y: number; s: number; px: number; py: number; show: boolean }
type FlightBody = {
  x: number
  y: number
  s: number
  vx: number
  vy: number
  vs: number
  tx: number
  ty: number
  ts: number
  startAt: number
  ox: number
  oy: number
  nextOx: number
  nextOy: number
  swapAt: number
  poFrom: number
  poOutAt: number
  poInAt: number
  poTo: number
  fadeAt: number
  tile: HTMLElement | null
  pill: HTMLElement | null
}

const easeOutCubic = (u: number) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3

/* Labels dip out at the click (80 ms) and come back (200 ms) once their tile has landed, riding
   on it. A label trailing on its own softer spring (110/16) was left adrift over other photos
   mid-flight, so the lag shows as a late second beat instead. */
function labelOpacity(b: FlightBody, t: number) {
  if (t < b.poOutAt + 0.08) return b.poFrom * (1 - Math.max(0, t - b.poOutAt) / 0.08)
  if (t < b.poInAt) return 0
  if (t < b.poInAt + 0.2) return b.poTo * easeOutCubic((t - b.poInAt) / 0.2)
  return b.poTo
}

function paintBody(b: FlightBody, t: number) {
  if (b.tile) {
    b.tile.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) scale(${b.s})`
    b.tile.style.opacity = t < b.fadeAt + 0.2 ? String(0.4 + 0.6 * easeOutCubic((t - b.fadeAt) / 0.2)) : ""
  }
  if (b.pill) {
    b.pill.style.transform = `translate3d(${b.x + b.ox}px, ${b.y + b.oy}px, 0)`
    b.pill.style.opacity = String(labelOpacity(b, t))
  }
}

function createFlightEngine(getStage: () => HTMLElement | null) {
  const bodies = new Map<string, FlightBody>()
  let clock = 0
  let last = 0
  let frame = 0
  let stiffness = 280
  const body = (id: string) => {
    let b = bodies.get(id)
    if (!b) {
      b = { x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0, tx: 0, ty: 0, ts: 1, startAt: 0, ox: 0, oy: 0, nextOx: 0, nextOy: 0, swapAt: Infinity, poFrom: 1, poOutAt: -Infinity, poInAt: -Infinity, poTo: 1, fadeAt: -Infinity, tile: null, pill: null }
      bodies.set(id, b)
    }
    return b
  }
  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    clock += dt
    let busy = false
    for (const b of bodies.values()) {
      if (clock >= b.swapAt) {
        b.ox = b.nextOx
        b.oy = b.nextOy
        b.swapAt = Infinity
      }
      if (clock >= b.startAt) {
        const h = dt / 4
        for (let i = 0; i < 4; i++) {
          b.vx += (-stiffness * (b.x - b.tx) - 30 * b.vx) * h
          b.x += b.vx * h
          b.vy += (-stiffness * (b.y - b.ty) - 30 * b.vy) * h
          b.y += b.vy * h
          b.vs += (-stiffness * (b.s - b.ts) - 30 * b.vs) * h
          b.s += b.vs * h
        }
        const resting = Math.abs(b.x - b.tx) + Math.abs(b.y - b.ty) < 0.2 && Math.abs(b.vx) + Math.abs(b.vy) < 2 && Math.abs(b.s - b.ts) < 0.0005 && Math.abs(b.vs) < 0.005
        if (resting) {
          b.x = b.tx
          b.y = b.ty
          b.s = b.ts
          b.vx = b.vy = b.vs = 0
        } else busy = true
      } else busy = true
      if (clock < b.poInAt + 0.2 || clock < b.fadeAt + 0.2 || b.swapAt !== Infinity) busy = true
      paintBody(b, clock)
    }
    if (busy) frame = requestAnimationFrame(tick)
    else {
      frame = 0
      const stage = getStage()
      if (stage) delete stage.dataset.flying
    }
  }
  const run = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  return {
    tile(id: string, element: HTMLElement | null) {
      const b = body(id)
      b.tile = element
      if (element) paintBody(b, clock)
    },
    pill(id: string, element: HTMLElement | null) {
      const b = body(id)
      b.pill = element
      if (element) paintBody(b, clock)
    },
    /** Place every tile at once (first frame, resize). */
    jump(targets: Record<string, FlightTarget>) {
      for (const [id, t] of Object.entries(targets)) {
        const b = body(id)
        b.x = b.tx = t.x
        b.y = b.ty = t.y
        b.s = b.ts = t.s
        b.vx = b.vy = b.vs = 0
        b.ox = b.nextOx = t.px - t.x
        b.oy = b.nextOy = t.py - t.y
        b.swapAt = Infinity
        b.poOutAt = b.poInAt = -Infinity
        b.poTo = t.show ? 1 : 0
        paintBody(b, clock)
      }
    },
    /** Fly to a layout: farthest first, `stagger` ms apart; a tile already moving goes at once. */
    fly(targets: Record<string, FlightTarget>, options: { stiffness: number; stagger: number; reduced: boolean }) {
      stiffness = options.stiffness
      const entries = Object.entries(targets)
      if (options.reduced) {
        for (const [id, t] of entries) {
          const b = body(id)
          if (Math.abs(b.x - t.x) + Math.abs(b.y - t.y) > 1) b.fadeAt = clock
          b.x = b.tx = t.x
          b.y = b.ty = t.y
          b.s = b.ts = t.s
          b.vx = b.vy = b.vs = 0
          b.ox = b.nextOx = t.px - t.x
          b.oy = b.nextOy = t.py - t.y
          b.poOutAt = b.poInAt = -Infinity
          b.poTo = t.show ? 1 : 0
          paintBody(b, clock)
        }
        run()
        return
      }
      const stage = getStage()
      if (stage) stage.dataset.flying = ""
      entries
        .map(([id, t]) => ({ id, t, b: body(id) }))
        .sort((a, b) => Math.hypot(b.t.x - b.b.x, b.t.y - b.b.y) - Math.hypot(a.t.x - a.b.x, a.t.y - a.b.y))
        .forEach(({ t, b }, rank) => {
          // A tile already in the air keeps going at once: a fresh delay would park it mid-flight.
          const moving = Math.abs(b.vx) + Math.abs(b.vy) > 30
          const wait = moving ? 0 : (rank * options.stagger) / 1000
          b.tx = t.x
          b.ty = t.y
          b.ts = t.s
          b.startAt = clock + wait
          b.poFrom = labelOpacity(b, clock)
          b.poOutAt = clock
          b.poInAt = clock + wait + 0.42
          b.poTo = t.show ? 1 : 0
          b.nextOx = t.px - t.x
          b.nextOy = t.py - t.y
          b.swapAt = clock + 0.09
          b.fadeAt = -Infinity
        })
      run()
    },
    stop() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    },
  }
}

type FlightEngine = ReturnType<typeof createFlightEngine>

const Tile = memo(function Tile({
  format,
  photo,
  engine,
  base,
  detail,
  pillSmall,
  active,
  descriptionId,
  onHover,
  onFocusTile,
  onPress,
}: {
  format: ClassFormat
  photo: string
  engine: FlightEngine
  base: { w: number; h: number }
  /** Where today's card goes when this tile is active (stage coordinates), or null. */
  detail: { x: number; y: number } | null
  /** A 10 px label, for tiles under 96 px wide. */
  pillSmall: boolean
  active: boolean
  descriptionId: string
  onHover: (id: FormatId | null) => void
  onFocusTile: (id: FormatId | null) => void
  onPress: (id: FormatId) => void
}) {
  const [failed, setFailed] = useState(false)
  return (
    <li className="contents">
      <button
        ref={element => engine.tile(format.id, element)}
        type="button"
        data-slot="class-tile"
        data-format={format.id}
        aria-label={`${format.name}, ${format.minutes} minutes, effort ${format.effort} of 10`}
        aria-describedby={descriptionId}
        onPointerEnter={event => isFinePointer(event) && onHover(format.id)}
        onPointerLeave={event => isFinePointer(event) && onHover(null)}
        onFocus={event => event.currentTarget.matches(":focus-visible") && onFocusTile(format.id)}
        onBlur={() => onFocusTile(null)}
        onClick={() => onPress(format.id)}
        style={{ transformOrigin: "0 0", width: base.w, height: base.h, zIndex: active ? 3 : 1 }}
        className="group/tile absolute left-0 top-0 overflow-hidden rounded-xl bg-muted shadow-[0_10px_24px_-12px_color-mix(in_oklab,var(--color-foreground)_45%,transparent)] outline-none ring-1 ring-foreground/10 focus-visible:ring-[5px] focus-visible:ring-ring [[data-flying]_&]:will-change-transform"
      >
        {failed ? null : (
          <img
            src={photo}
            alt={format.photoAlt}
            draggable={false}
            decoding="async"
            onError={() => setFailed(true)}
            className={cn("size-full object-cover transition-transform duration-300 ease-out", active && "scale-[1.05]")}
          />
        )}
      </button>
      <span ref={element => engine.pill(format.id, element)} aria-hidden="true" style={{ zIndex: active ? 4 : 2 }} className={cn("pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-full bg-background/90 py-0.5 font-medium text-foreground shadow-sm ring-1 ring-foreground/10 [[data-flying]_&]:will-change-transform", pillSmall ? "px-1 text-[10px] leading-4" : "px-1.5 text-[11px] leading-[18px]")}>
        {format.name}
      </span>
      <span id={descriptionId} className="sr-only">
        Today {format.today.time} at {format.today.studio}, {spotsLine(format.today)}. Coach {format.coach}.
      </span>
      <AnimatePresence>
        {detail ? (
          <motion.span
            key="detail"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.28, ease: EXPO } }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
            style={{ left: detail.x, top: detail.y, zIndex: 5 }}
            className="pointer-events-none absolute flex w-64 flex-col gap-1.5 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-lg"
          >
            <span className="text-sm font-semibold tracking-tight">{format.name}</span>
            <span className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <span className="tabular-nums">
                {format.minutes} min · effort {format.effort} of 10
              </span>
              <EffortMeter effort={format.effort} />
            </span>
            <span className="text-xs text-muted-foreground">Coach {format.coach}</span>
            <span className="mt-0.5 border-t border-border pt-2 text-xs tabular-nums">
              Today {format.today.time} · {format.today.studio} · <span className="font-semibold">{spotsLine(format.today)}</span>
            </span>
          </motion.span>
        ) : null}
      </AnimatePresence>
    </li>
  )
})

/* ------------------------------------------------------------------------------------------ */
/* Phones: lanes in sorted order (DOM order is reading order)                                 */
/* ------------------------------------------------------------------------------------------ */

function Lanes({ layout, photos, onTimetable }: { layout: LayoutId; photos: Record<FormatId, string>; onTimetable: () => void }) {
  const reduced = useReducedMotion() ?? false
  const lanes = useMemo(() => {
    if (layout === "effort")
      return BANDS.map(band => ({
        title: band.name,
        note: `Effort ${band.from} to ${band.to}`,
        wash: band.wash,
        items: FORMATS.filter(f => f.effort >= band.from && f.effort <= band.to).sort((a, b) => b.effort - a.effort || a.minutes - b.minutes),
      }))
    if (layout === "time")
      return TIME_GROUPS.map(group => ({
        title: group.label,
        note: "By today's class",
        wash: undefined,
        items: FORMATS.filter(f => group.test(minutesOf(f.today.time))).sort((a, b) => minutesOf(a.today.time) - minutesOf(b.today.time) || a.name.localeCompare(b.name)),
      })).filter(lane => lane.items.length > 0) // an empty period leaves no bare heading behind
    return null
  }, [layout])

  return (
    <motion.div key={layout} initial={reduced ? { opacity: 0.4 } : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" } }}>
      {lanes ? (
        <ol className="flex flex-col gap-6">
          {lanes.map(lane => (
            <li key={lane.title} className="flex flex-col gap-2">
              <h3 className="flex items-baseline justify-between gap-3 border-b border-border pb-1.5">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  {lane.wash ? <span aria-hidden="true" className="size-3 rounded-sm ring-1 ring-foreground/15" style={{ background: lane.wash }} /> : null}
                  {lane.title}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{lane.note}</span>
              </h3>
              <ul className="flex flex-col gap-2">
                {lane.items.map(format => (
                  <li key={format.id} className="flex items-center gap-3 rounded-xl p-1">
                    <span className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img src={photos[format.id]} alt={format.photoAlt} width={64} height={64} loading="lazy" decoding="async" className="size-full object-cover" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-medium">{format.name}</span>
                      <span className="flex items-center gap-2 text-xs tabular-nums text-muted-foreground">
                        {format.minutes} min · effort {format.effort} of 10 <EffortMeter effort={format.effort} />
                      </span>
                      <span className="text-xs tabular-nums">
                        Today {format.today.time} · {format.today.studio} · {spotsLine(format.today)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {FORMATS.map(format => (
            <li key={format.id} className="relative aspect-[5/4] overflow-hidden rounded-xl bg-muted">
              <img src={photos[format.id]} alt={format.photoAlt} width={320} height={256} loading="lazy" decoding="async" className="size-full object-cover" />
              <span className="absolute bottom-2 left-2 flex flex-col rounded-lg bg-background/90 px-2 py-0.5 text-xs ring-1 ring-foreground/10">
                <span className="font-medium">{format.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  Today {format.today.time}
                </span>
              </span>
            </li>
          ))}
          <li className="aspect-[5/4]">
            <button type="button" onClick={onTimetable} className="flex size-full flex-col items-start justify-between rounded-xl border border-dashed border-foreground/25 bg-muted/50 p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              <CalendarDays aria-hidden="true" className="size-5" />
              <span className="flex items-center gap-1 text-sm font-semibold">
                {COPY.timetable} <ArrowRight aria-hidden="true" className="size-4" />
              </span>
            </button>
          </li>
        </ul>
      )}
    </motion.div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* The section                                                                                */
/* ------------------------------------------------------------------------------------------ */

export type EffortMapClassGalleryProps = {
  /** Tour the three sorts on its own until the first input. */
  autoPlay?: boolean
  /** Seconds between tour steps. The first step waits at least 3.2 s, so the chart is seen first. */
  interval?: number
  /** First layout: 1 Effort, 2 Time of day, 3 Grid. */
  startLayout?: number
  /** Spring stiffness of the tiles (damping 30). */
  stiffness?: number
  /** Milliseconds between tiles, farthest first. */
  stagger?: number
  showAxes?: boolean
  showBands?: boolean
  eyebrow?: string
  headline?: string
  /** Image URL per format; data URIs work. Defaults to our CDN. */
  photos?: Record<FormatId, string>
  /** Ids of the sort keys are `${idPrefix}-effort`, `-time`, `-grid`. Unique per page. */
  idPrefix?: string
  className?: string
}

export default function EffortMapClassGallery({
  autoPlay = true,
  interval = 3.4,
  startLayout = 1,
  stiffness = 280,
  stagger = 28,
  showAxes = true,
  showBands = true,
  eyebrow = "Limber · 11 class formats",
  headline = "11 formats. Pick by how hard, how long, or when.",
  photos = DEFAULT_PHOTOS,
  idPrefix = "sort",
  className,
}: EffortMapClassGalleryProps) {
  const reduced = useReducedMotion() ?? false
  const wideScreen = useWide()
  // Then refined by the container's own width, measured before paint, so a narrow column on a
  // wide screen gets the lanes too.
  const boxRef = useRef<HTMLDivElement>(null)
  const [boxWide, setBoxWide] = useState<boolean | null>(null)
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    const measure = () => setBoxWide(box.clientWidth >= STAGE_MIN)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])
  const wide = boxWide ?? wideScreen
  const uid = useId()
  const headingId = `${uid}-heading`

  const initial = LAYOUTS[Math.min(LAYOUTS.length, Math.max(1, Math.round(startLayout))) - 1].id
  const [layout, setLayout] = useState<LayoutId>(initial)
  const [announcement, setAnnouncement] = useState("")
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [hovered, setHovered] = useState<FormatId | null>(null)
  const [focused, setFocused] = useState<FormatId | null>(null)
  const [pinned, setPinned] = useState<FormatId | null>(null)

  /* Autoplay state: stopped for good after the first input; paused by the button, hover, focus. */
  const [stopped, setStopped] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [pointerInside, setPointerInside] = useState(false)
  const [focusInside, setFocusInside] = useState(false)
  const touring = autoPlay && !reduced && !stopped

  const stageRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const layoutRef = useRef<LayoutId>(initial)
  const live = useRef({ stiffness, stagger, reduced })
  live.current = { stiffness, stagger, reduced }

  const [engine] = useState(() => createFlightEngine(() => stageRef.current))
  useEffect(() => () => engine.stop(), [engine])

  const geometry = useMemo(() => (size ? computeGeometry(size.w, size.h) : null), [size])
  const geometryRef = useRef(geometry)
  geometryRef.current = geometry

  /* Measure the stage before the first paint, then on every resize. */
  useLayoutEffect(() => {
    const area = areaRef.current
    if (!area) return
    const measure = () => {
      const w = Math.round(area.clientWidth)
      const h = Math.round(area.clientHeight)
      setSize(prev => (prev && prev.w === w && prev.h === h ? prev : w > 0 && h > 0 ? { w, h } : prev))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(area)
    return () => observer.disconnect()
  }, [wide])

  /* A new size places every tile at once, with no flight. */
  useLayoutEffect(() => {
    if (geometry) engine.jump(targetsFor(geometry, layoutRef.current))
  }, [geometry, engine])

  /** The flight: started in the click, before React renders anything. */
  const fly = useCallback(
    (next: LayoutId) => {
      const g = geometryRef.current
      layoutRef.current = next
      if (!g) return
      const { stiffness: k, stagger: step, reduced: still } = live.current
      engine.fly(targetsFor(g, next), { stiffness: k, stagger: step, reduced: still })
    },
    [engine]
  )

  const choose = useCallback(
    (next: LayoutId, source: "user" | "tour") => {
      if (next !== layoutRef.current) fly(next)
      // Every state change rides in the transition, so the click's own frame only starts springs.
      startTransition(() => {
        if (source === "user") setStopped(true)
        setLayout(next)
        setPinned(null)
        if (source === "user") setAnnouncement(COPY.announce[next])
      })
    },
    [fly]
  )

  /* The tour waits while the section is off screen or the tab is hidden (M-16). */
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(true)
  const [tabVisible, setTabVisible] = useState(true)
  useEffect(() => {
    const section = sectionRef.current
    if (!section || !touring) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(section)
    const onVisibility = () => setTabVisible(document.visibilityState === "visible")
    onVisibility()
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [touring])
  const onScreen = inView && tabVisible

  /* The tour. */
  const beats = useRef(0)
  useEffect(() => {
    if (!touring || userPaused || pointerInside || focusInside || !onScreen) return
    const wait = beats.current === 0 ? Math.max(3.2, interval) : Math.max(1, interval)
    const timer = window.setTimeout(() => {
      beats.current += 1
      const index = LAYOUTS.findIndex(entry => entry.id === layoutRef.current)
      choose(LAYOUTS[(index + 1) % LAYOUTS.length].id, "tour")
    }, wait * 1000)
    return () => window.clearTimeout(timer)
  }, [touring, userPaused, pointerInside, focusInside, onScreen, interval, layout, choose])

  /* A new start layout from the settings panel flies there. */
  const lastStart = useRef(initial)
  useEffect(() => {
    if (initial !== lastStart.current) {
      lastStart.current = initial
      choose(initial, "tour")
    }
  }, [initial, choose])

  // Whichever came last, the pointer or the keyboard, shows its card.
  const hoverTile = useCallback((id: FormatId | null) => {
    setHovered(id)
    if (id) setFocused(null)
  }, [])
  const focusTile = useCallback((id: FormatId | null) => {
    setFocused(id)
    if (id) setHovered(null)
  }, [])
  /** "See the timetable" leaves with the Grid, so keyboard focus moves to the Time of day key it chose. */
  const toTimetable = useCallback(() => {
    choose("time", "user")
    window.requestAnimationFrame(() => document.getElementById(`${idPrefix}-time`)?.focus())
  }, [choose, idPrefix])

  const press = useCallback((id: FormatId) => {
    setStopped(true)
    setPinned(current => (current === id ? null : id))
  }, [])

  const activeId = focused ?? hovered ?? pinned
  const detailFor = (id: FormatId) => {
    if (!geometry || id !== activeId) return null
    const t = geometry.tiles[layout][id]
    const w = geometry.base.w * t.s
    const cardW = 256
    const cardH = 124
    const right = t.x + w + 12
    const x = right + cardW <= geometry.width ? right : Math.max(0, t.x - 12 - cardW)
    const stageH = layout === "time" ? geometry.time.height : geometry.height
    const y = Math.min(Math.max(0, t.y), Math.max(0, stageH - cardH))
    return { x, y }
  }

  const formatById = useMemo(() => new Map(FORMATS.map(format => [format.id, format])), [])

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      className={cn("w-full py-24 md:py-32", className)}
      // Hover and focus only matter while the tour runs; afterwards they set no state, so a
      // pointer arriving for a click never re-renders the section in the click's frame.
      onPointerEnter={event => touring && event.pointerType === "mouse" && setPointerInside(true)}
      onPointerLeave={event => {
        if (event.pointerType === "mouse" && pointerInside) setPointerInside(false)
        if (hovered) setHovered(null)
      }}
      onFocus={() => touring && !focusInside && setFocusInside(true)}
      onBlur={event => {
        if (focusInside && !event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusInside(false)
      }}
      onKeyDown={event => {
        if (event.key === "Escape") setPinned(null)
      }}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-4 sm:px-6 xl:px-0">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{eyebrow}</p>
          <h2 id={headingId} className="max-w-3xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {headline}
          </h2>
        </div>

        <div className="flex items-center justify-center gap-2">
          <SortSwitch value={layout} onChange={next => choose(next, "user")} idPrefix={idPrefix} />
          {touring ? (
            <button
              type="button"
              onClick={() => setUserPaused(value => !value)}
              aria-label={userPaused ? COPY.play : COPY.pause}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground outline-none ring-1 ring-foreground/10 transition-colors duration-200 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {userPaused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
            </button>
          ) : null}
        </div>

        <div ref={boxRef} className="w-full">
        {wide ? (
          <div ref={stageRef} className="relative w-full overflow-hidden rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:p-5">
            {/* The stage keeps its own shape (the sizer, measured for every layout); Time of day can
                grow it for a crowded day instead of letting rows overlap or clip. */}
            <div
              className="relative w-full transition-[height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
              style={geometry ? { height: layout === "time" ? geometry.time.height : geometry.height } : undefined}
            >
              <div ref={areaRef} aria-hidden="true" className="pointer-events-none aspect-[4/3] w-full lg:aspect-[16/9]" />
              {geometry ? (
                <>
                  <EffortDecor geometry={geometry} active={layout === "effort"} reduced={reduced} showAxes={showAxes} showBands={showBands} />
                  <TimeDecor geometry={geometry} active={layout === "time"} reduced={reduced} />
                  <ul aria-label={COPY.listLabel[layout]} className="absolute inset-0">
                    {geometry.order[layout].map(id => {
                      const format = formatById.get(id)!
                      return (
                        <Tile
                          key={id}
                          format={format}
                          photo={photos[id]}
                          engine={engine}
                          base={geometry.base}
                          detail={detailFor(id)}
                          pillSmall={!!geometry.pills[layout][id].small}
                          active={id === activeId}
                          descriptionId={`${uid}-${id}`}
                          onHover={hoverTile}
                          onFocusTile={focusTile}
                          onPress={press}
                        />
                      )
                    })}
                  </ul>
                  <AnimatePresence>
                    {layout === "grid" ? (
                      <motion.button
                        key="timetable"
                        type="button"
                        onClick={toTimetable}
                        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1, transition: { duration: reduced ? 0.2 : 0.45, ease: EXPO, delay: reduced ? 0 : 0.35 } }}
                        exit={{ opacity: 0, transition: { duration: 0.15 } }}
                        style={{ left: geometry.grid.timetable.x, top: geometry.grid.timetable.y, width: geometry.grid.timetable.w, height: geometry.grid.timetable.h }}
                        className="absolute flex flex-col items-start justify-between rounded-xl border border-dashed border-foreground/25 bg-muted/60 p-4 text-left outline-none transition-colors duration-200 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <CalendarDays aria-hidden="true" className="size-5" />
                        <span className="flex flex-col gap-1">
                          <span className="flex items-center gap-1.5 text-base font-semibold tracking-tight">
                            {COPY.timetable} <ArrowRight aria-hidden="true" className="size-4" />
                          </span>
                          <span className="text-xs text-muted-foreground">{COPY.timetableNote}</span>
                        </span>
                      </motion.button>
                    ) : null}
                  </AnimatePresence>
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="w-full">
            <Lanes layout={layout} photos={photos} onTimetable={toTimetable} />
          </div>
        )}
        </div>

        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </section>
  )
}
