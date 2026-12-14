"use client"


// Candle Morph by Louis Studios.
// 260 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react"

/* Candle Morph: an instrument price card with range tabs, a scrubbable area chart and a chart-type
   menu whose candles grow straight out of the line. Geometry is in CSS px measured at a 393 px wide
   stage; width is fluid and extra height goes to the chart. */

export interface CandleMorphRange {
  /** Tab label, for example "1W". */
  label: string
  /** Prices across the range, oldest first (the regular session). */
  points: number[]
  /** Optional extended-hours prices after the session; drawn grey and summarised in the header. */
  after?: number[]
  /** Time of the first point, in epoch milliseconds (used by the scrub date label). */
  start: number
  /** Milliseconds between two points (used for the date label and for candle grouping). */
  step: number
  /** Optional reference price (for example the previous close) drawn as a faint dashed line. */
  baseline?: number
}

export interface CandleMorphInterval {
  /** Menu label, for example "4h". */
  label: string
  /** Candle length in milliseconds. */
  ms: number
}

export interface CandleMorphPoint {
  /** Range label the point belongs to. */
  range: string
  /** Index of the point within the range (session then extended hours). */
  index: number
  /** Price at that point (the candle close in candle mode). */
  value: number
  /** Time of the point in epoch milliseconds. */
  time: number
}

export interface CandleMorphProps {
  /** Instrument name shown beside the mark. */
  name?: string
  /** Grey line under the name (symbol, size, currency). */
  subtitle?: string
  /** Currency symbol printed before every price. */
  currency?: string
  /** The ranges, one per tab. Leave out to use the built-in sample instrument. */
  ranges?: CandleMorphRange[]
  /** Candle intervals offered in the chart-type menu after "Line". */
  intervals?: CandleMorphInterval[]
  /** Range shown first (uncontrolled). */
  defaultRange?: string
  /** Controlled range label; pair with onRangeChange. */
  range?: string
  /** Chart type shown first (uncontrolled): "line" or an interval label such as "4h". */
  defaultType?: string
  /** Controlled chart type ("line" or an interval label); pair with onTypeChange. */
  type?: string
  /** Called with the new range label when a tab is chosen. */
  onRangeChange?: (range: string) => void
  /** Called with "line" or the interval label when the chart type changes. */
  onTypeChange?: (type: string) => void
  /** Called while scrubbing with the point under the pointer, and with null when the scrub ends. */
  onScrub?: (point: CandleMorphPoint | null) => void
  /** Label of the extended-hours row. */
  afterLabel?: string
  /** Plays a looping guided tour of the piece (tabs, scrub, menu, candles); any user input stops it. */
  tour?: boolean
  /** Tour speed multiplier (1 is the reference pace). */
  tourSpeed?: number
  /** Page colour behind the card. */
  background?: string
  /** Rising colour: line, area, up candles and gains. */
  color?: string
  /** Falling colour: down candles and losses. */
  downColor?: string
  /** Main text colour. */
  textColor?: string
  /** Secondary text colour (subtitle, extended hours, idle tabs). */
  mutedColor?: string
  /** Fill of the selected tab pill and the chart-type button. */
  pillColor?: string
  /** Fill of the chart-type menu panel. */
  menuColor?: string
  /** Colour of the instrument mark inside its round badge. */
  markColor?: string
  /** Fill of the round badge behind the mark. */
  badgeColor?: string
  /** Font stack for all text. */
  font?: string
  /** Extra class name on the root. */
  className?: string
  /** Extra inline style on the root. */
  style?: React.CSSProperties
}

/* ---------- sample instrument (invented) ---------- */

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shape(keys: number[][], n: number, noise: number, seed: number, steps = false): number[] {
  const r = rng(seed)
  const out: number[] = []
  let walk = 0
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : i / (n - 1)
    let k = 0
    while (k < keys.length - 2 && keys[k + 1][0] < x) k++
    const [x0, y0] = keys[k]
    const [x1, y1] = keys[k + 1]
    let u = x1 === x0 ? 1 : Math.min(1, Math.max(0, (x - x0) / (x1 - x0)))
    if (steps) u = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2
    walk = walk * 0.82 + (r() - 0.5) * noise
    out.push(y0 + (y1 - y0) * u + walk)
  }
  return out
}

function priced(ys: number[], lo: number, hi: number, endAt: number, tail?: number[]) {
  const p = ys.map((y) => lo + y * (hi - lo))
  const d = endAt - p[p.length - 1]
  const pts = p.map((v) => Math.round((v + d) * 100) / 100)
  const after = tail ? tail.map((y) => Math.round((endAt + y * (hi - lo)) * 100) / 100) : undefined
  return { points: pts, after }
}

const NOW = 142.36

function baseAt(p: number[], f: number) {
  const lo = Math.min(...p)
  const hi = Math.max(...p)
  return Math.round((lo + (hi - lo) * f) * 100) / 100
}
const T0 = Date.UTC(2026, 2, 13, 14, 30)
const MIN = 60000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

function sampleRanges(): CandleMorphRange[] {
  const d1 = priced(
    shape([[0, 0.6], [0.02, 0.42], [0.05, 0.62], [0.12, 0.74], [0.2, 0.86], [0.28, 0.9], [0.33, 1], [0.38, 0.9], [0.44, 0.88], [0.5, 0.42], [0.54, 0.24], [0.6, 0.36], [0.66, 0.16], [0.7, 0.04], [0.74, 0.2], [0.8, 0.3], [0.9, 0.5], [0.96, 0.62], [1, 0.8]], 80, 0.07, 3),
    139.6, 143.3, NOW,
    shape([[0, 0], [0.06, -0.13], [0.15, -0.2], [0.25, -0.12], [0.5, -0.1], [0.7, -0.08], [0.85, -0.04], [1, -0.02]], 50, 0.03, 5),
  )
  const w1 = priced(
    shape([[0, 0.03], [0.07, 0.12], [0.18, 0.12], [0.2, 0.33], [0.44, 0.33], [0.46, 0.56], [0.6, 0.6], [0.64, 0.72], [0.71, 0.76], [0.73, 0.96], [0.77, 0.98], [0.79, 0.82], [0.83, 0.78], [0.87, 0.92], [1, 0.9]], 260, 0.022, 7, true),
    128.6, 143.8, NOW,
    shape([[0, 0], [0.3, -0.01], [0.6, 0.004], [1, -0.006]], 20, 0.012, 9),
  )
  const m1 = priced(
    shape([[0, 0.48], [0.08, 0.44], [0.16, 0.5], [0.24, 0.34], [0.32, 0.28], [0.4, 0.16], [0.45, 0], [0.48, 0.22], [0.6, 0.3], [0.7, 0.36], [0.8, 0.52], [0.9, 0.66], [0.96, 0.86], [1, 0.96]], 150, 0.06, 11),
    124.9, 143.7, NOW,
  )
  const y1 = priced(
    shape([[0, 0], [0.04, 0.16], [0.12, 0.34], [0.24, 0.6], [0.35, 0.72], [0.46, 0.84], [0.52, 0.98], [0.6, 0.86], [0.72, 0.84], [0.84, 0.9], [0.94, 0.82], [1, 0.95]], 250, 0.1, 13),
    72.6, 146.2, NOW,
  )
  const ally = shape([[0, 0], [1, 1]], 300, 0.004, 17).map((y, i, a) => {
    const x = i / (a.length - 1)
    const j = Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.63) * 0.4
    return Math.pow(x, 7.5) + y * 0.004 + (x > 0.8 ? j * 0.075 * Math.pow((x - 0.8) / 0.2, 1.4) : 0)
  })
  const all = priced(ally, 0.9, 141.5, NOW)
  return [
    { label: "1D", points: d1.points, after: d1.after, start: T0, step: 5 * MIN, baseline: baseAt(d1.points, 0.1) },
    { label: "1W", points: w1.points, after: w1.after, start: T0 - 4 * DAY, step: 10 * MIN },
    { label: "1M", points: m1.points, start: T0 - 30 * DAY, step: 5 * HOUR },
    { label: "1Y", points: y1.points, start: T0 - 365 * DAY, step: 35 * HOUR },
    { label: "ALL", points: all.points, start: T0 - 12 * 365 * DAY, step: 14 * DAY },
  ]
}

const DEFAULT_INTERVALS: CandleMorphInterval[] = [
  { label: "30m", ms: 30 * MIN },
  { label: "1h", ms: HOUR },
  { label: "4h", ms: 4 * HOUR },
]

/* ---------- geometry (px at the 393 px stage) ---------- */

const STAGE_W = 393
const STAGE_H = 367
const PLOT_L = 6.7
const PLOT_R = 7
const PLOT_TOP = 124
const PLOT_BOT_FROM_END = 64 // plot bottom = height - 64
const FILL_BOT_FROM_END = 54
const HAIR_TOP = 121
const TAB_CY_FROM_END = 24.3
const N = 220 // resample count for the line morph

/* ---------- colour helpers ---------- */

function parseColor(c: string): [number, number, number] {
  const s = c.trim()
  if (s[0] === "#") {
    const h = s.length === 4 ? s.slice(1).split("").map((x) => x + x).join("") : s.slice(1, 7)
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
  }
  const m = s.match(/[\d.]+/g)
  if (m && m.length >= 3) return [+m[0], +m[1], +m[2]]
  return [47, 196, 124] // ls:keep
}
function rgba(c: [number, number, number], a: number) {
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
}
function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/* ---------- series maths ---------- */

interface Candle {
  o: number
  h: number
  l: number
  c: number
  i: number // index of the last point
}

function fullSeries(r: CandleMorphRange) {
  return r.after && r.after.length ? r.points.concat(r.after) : r.points
}

function bounds(r: CandleMorphRange) {
  const all = fullSeries(r)
  let lo = Infinity
  let hi = -Infinity
  for (const v of all) {
    if (v < lo) lo = v
    if (v > hi) hi = v
  }
  if (hi - lo < 1e-9) {
    hi += 1
    lo -= 1
  }
  return { lo, hi }
}

/** Line shape resampled to N normalised heights (0 bottom, 1 top) plus the session split. */
function lineShape(r: CandleMorphRange) {
  const all = fullSeries(r)
  const { lo, hi } = bounds(r)
  const ys = new Float32Array(N)
  for (let k = 0; k < N; k++) {
    const f = (k / (N - 1)) * (all.length - 1)
    const i = Math.floor(f)
    const u = f - i
    const v = all[i] + ((all[Math.min(i + 1, all.length - 1)] ?? all[i]) - all[i]) * u
    ys[k] = (v - lo) / (hi - lo)
  }
  const split = all.length > 1 ? (r.points.length - 1) / (all.length - 1) : 1
  const base = r.baseline == null ? -1 : (r.baseline - lo) / (hi - lo)
  return { ys, split, base }
}

function candlesFor(r: CandleMorphRange, ms: number): Candle[] {
  const all = fullSeries(r)
  const b = Math.max(1, Math.round(ms / r.step))
  const out: Candle[] = []
  let prev = all[0]
  for (let a = 0; a < all.length; a += b) {
    const seg = all.slice(a, Math.min(all.length, a + b))
    const o = prev
    const c = seg[seg.length - 1]
    let h = Math.max(o, c)
    let l = Math.min(o, c)
    for (const v of seg) {
      if (v > h) h = v
      if (v < l) l = v
    }
    out.push({ o, h, l, c, i: a + seg.length - 1 })
    prev = c
  }
  return out
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
function formatTime(t: number, step: number) {
  const d = new Date(t)
  const mo = MONTHS[d.getUTCMonth()]
  if (step >= DAY) return `${mo} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
  let h = d.getUTCHours()
  const ap = h >= 12 ? "PM" : "AM"
  h = h % 12 || 12
  return `${mo} ${d.getUTCDate()} at ${h}:${String(d.getUTCMinutes()).padStart(2, "0")} ${ap}`
}
function money(v: number, cur: string) {
  return `${cur}${Math.abs(v).toFixed(2)}`
}

/* ---------- tour (the reference sequence, seconds at speed 1) ---------- */

const SCRUB_TRACK: [number, number][] = [
  [5.2, 0.252], [5.33, 0.296], [5.4, 0.333], [5.47, 0.364], [5.53, 0.378], [5.6, 0.391], [5.67, 0.405], [5.73, 0.42], [5.8, 0.431],
  [5.87, 0.453], [5.93, 0.47], [6.0, 0.491], [6.07, 0.508], [6.13, 0.519], [6.2, 0.536], [6.27, 0.562], [6.33, 0.593], [6.4, 0.617],
  [6.47, 0.634], [6.53, 0.655], [6.6, 0.685], [6.67, 0.726], [6.73, 0.757], [6.8, 0.78], [6.87, 0.804], [6.93, 0.808], [7.0, 0.808],
  [7.07, 0.786], [7.13, 0.746], [7.2, 0.727], [7.27, 0.715], [7.33, 0.699], [7.4, 0.662], [7.47, 0.624], [7.53, 0.582], [7.6, 0.533],
  [7.67, 0.484], [7.73, 0.439], [7.8, 0.402], [7.87, 0.375], [7.93, 0.347], [8.0, 0.319], [8.07, 0.296], [8.13, 0.28], [8.2, 0.263],
  [8.27, 0.246], [8.33, 0.234], [8.4, 0.224], [8.47, 0.217], [8.53, 0.215], [8.6, 0.215],
]
type TourStep = [number, string, string?]
const TOUR: TourStep[] = [
  [0.27, "range", "1W"],
  [1.27, "range", "1M"],
  [2.1, "range", "1Y"],
  [2.97, "range", "ALL"],
  [4.4, "range", "1W"],
  [5.2, "scrub-on"],
  [8.55, "scrub-off"],
  [9.52, "menu-open"],
  [11.08, "menu-pick", "1"],
  [12.36, "menu-open"],
  [12.98, "menu-pick", "3"],
  [14.08, "menu-open"],
  [14.9, "menu-pick", "0"],
  [16.2, "range", "1D"],
]
const TOUR_LEN = 17.2

/* ---------- small drawn icons ---------- */

function LineIcon({ c }: { c: string }) {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
      <path d="M1.5 12.2 5.6 7.6 8.6 10.2 15.4 3.6" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
function CandleIcon({ c }: { c: string }) {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
      <path d="M5 1.6v13.8M12 1.6v13.8" stroke={c} strokeWidth="1.5" strokeLinecap="round" />
      <rect x="2.9" y="4.6" width="4.2" height="6.2" rx="1.2" fill="#000000" stroke={c} strokeWidth="1.5" />
      <rect x="9.9" y="6.6" width="4.2" height="5.6" rx="1.2" fill="#000000" stroke={c} strokeWidth="1.5" />
    </svg>
  )
}
function Chevrons({ c }: { c: string }) {
  return (
    <svg width="10" height="15" viewBox="0 0 10 15" fill="none" aria-hidden="true">
      <path d="M2 5.2 5 2.2 8 5.2M2 9.8 5 12.8 8 9.8" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ---------- component ---------- */

export function CandleMorph({
  name = "Aster Mills",
  subtitle = "ASTR · $3.1B MC · USD",
  currency = "$",
  ranges,
  intervals = DEFAULT_INTERVALS,
  defaultRange = "1D",
  range,
  defaultType = "line",
  type,
  onRangeChange,
  onTypeChange,
  onScrub,
  afterLabel = "After hours",
  tour = false,
  tourSpeed = 1,
  background = "#000000",
  color = "#2fc47c",
  downColor = "#dc0526",
  textColor = "#e4e4e4",
  mutedColor = "#6a6c6b",
  pillColor = "#1d1d1d",
  menuColor = "#1b211f",
  markColor = "#3cc985",
  badgeColor = "#1a1a1e",
  font = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif',
  className,
  style,
}: CandleMorphProps) {
  const data = React.useMemo(() => (ranges && ranges.length ? ranges : sampleRanges()), [ranges])
  const uid = React.useId().replace(/:/g, "")

  const [rangeU, setRangeU] = React.useState(defaultRange)
  const [typeU, setTypeU] = React.useState(defaultType)
  const rangeLabel = range ?? rangeU
  const typeLabel = type ?? typeU
  const rIdx = Math.max(0, data.findIndex((r) => r.label === rangeLabel))
  const cur = data[rIdx]
  const interval = intervals.find((iv) => iv.label === typeLabel) || null
  const isCandle = !!interval

  const [scrub, setScrub] = React.useState<number | null>(null) // fraction 0..1 across the plot
  const [menu, setMenu] = React.useState(false)
  const [menuHot, setMenuHot] = React.useState(-1)
  const [menuPress, setMenuPress] = React.useState(-1)
  const [reduced, setReduced] = React.useState(false)
  const [size, setSize] = React.useState({ w: STAGE_W, h: STAGE_H })
  const [touring, setTouring] = React.useState(tour)

  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const btnRef = React.useRef<HTMLButtonElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const plotRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => setTouring(tour), [tour])

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const f = () => setReduced(mq.matches)
    f()
    mq.addEventListener?.("change", f)
    return () => mq.removeEventListener?.("change", f)
  }, [])

  React.useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect()
      setSize({ w: Math.max(240, r.width), h: Math.max(STAGE_H, r.height) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const chooseRange = React.useCallback(
    (label: string) => {
      if (range === undefined) setRangeU(label)
      onRangeChange?.(label)
    },
    [range, onRangeChange],
  )
  const chooseType = React.useCallback(
    (label: string) => {
      if (type === undefined) setTypeU(label)
      onTypeChange?.(label)
    },
    [type, onTypeChange],
  )

  /* scrubbed point */
  const all = fullSeries(cur)
  const scrubIndex = scrub == null ? -1 : Math.round(scrub * (all.length - 1))
  let scrubValue = scrubIndex >= 0 ? all[scrubIndex] : null
  if (scrubIndex >= 0 && isCandle && interval) {
    const cs = candlesFor(cur, interval.ms)
    const k = Math.min(cs.length - 1, Math.floor((scrub as number) * cs.length))
    scrubValue = cs[k].c
  }

  const onScrubRef = React.useRef(onScrub)
  onScrubRef.current = onScrub
  React.useEffect(() => {
    const cb = onScrubRef.current
    if (!cb) return
    if (scrubIndex < 0 || scrubValue == null) cb(null)
    else cb({ range: cur.label, index: scrubIndex, value: scrubValue, time: cur.start + scrubIndex * cur.step })
  }, [scrubIndex, scrubValue, cur])

  /* header numbers */
  const sessionLast = cur.points[cur.points.length - 1]
  const first = cur.baseline ?? cur.points[0]
  const shown = scrubValue ?? sessionLast
  const chg = shown - first
  const pct = (chg / first) * 100
  const up = chg >= 0
  const hasAfter = !!(cur.after && cur.after.length)
  const afterLast = hasAfter ? (cur.after as number[])[(cur.after as number[]).length - 1] : 0
  const afterPct = hasAfter ? ((afterLast - sessionLast) / sessionLast) * 100 : 0

  /* ---------- canvas animation state ---------- */
  const st = React.useRef({
    from: null as null | { ys: Float32Array; split: number; base: number },
    to: null as null | { ys: Float32Array; split: number; base: number },
    lineT: 1,
    lineVis: isCandle ? 0 : 1,
    sets: [] as { cs: Candle[]; lo: number; hi: number; g: number; target: number; delay: number; key: string }[],
    scrubX: -1,
    scrubA: 0,
    dirty: true,
  })

  const shapeNow = React.useMemo(() => lineShape(cur), [cur])
  const candleKey = isCandle && interval ? `${cur.label}|${interval.label}` : ""
  const candleSet = React.useMemo(() => {
    if (!interval) return null
    const { lo, hi } = bounds(cur)
    return { cs: candlesFor(cur, interval.ms), lo, hi }
  }, [cur, interval])

  React.useEffect(() => {
    const s = st.current
    if (!s.to) {
      s.from = shapeNow
      s.to = shapeNow
      s.lineT = 1
    } else if (s.to !== shapeNow) {
      // start from wherever the line is now
      const t = easeInOut(Math.min(1, s.lineT))
      const ys = new Float32Array(N)
      for (let k = 0; k < N; k++) ys[k] = (s.from as any).ys[k] + ((s.to as any).ys[k] - (s.from as any).ys[k]) * t
      const split = (s.from as any).split + ((s.to as any).split - (s.from as any).split) * t
      s.from = { ys, split, base: t > 0.5 ? (s.to as any).base : (s.from as any).base }
      s.to = shapeNow
      s.lineT = reduced ? 1 : 0
    }
    s.dirty = true
  }, [shapeNow, reduced])

  React.useEffect(() => {
    const s = st.current
    let hadOld = false
    for (const set of s.sets) {
      if (set.key !== candleKey && set.target === 1) {
        set.target = 0
        hadOld = true
      }
    }
    if (candleKey && candleSet && !s.sets.some((x) => x.key === candleKey && x.target === 1)) {
      const fromLine = s.lineVis > 0.5
      s.sets.push({ ...candleSet, g: reduced ? 1 : 0, target: 1, delay: hadOld && !reduced ? 0.12 : 0, key: candleKey })
      if (fromLine) s.dirty = true
    }
    if (reduced) s.sets = s.sets.filter((x) => x.target === 1)
    s.dirty = true
  }, [candleKey, candleSet, reduced])

  /* draw */
  const lineRGB = parseColor(color)
  const downRGB = parseColor(downColor)
  const bgRGB = parseColor(background)
  const greyRGB = mix(parseColor(textColor), bgRGB, 0.42)
  const colors = React.useRef({ lineRGB, downRGB, bgRGB, greyRGB })
  colors.current = { lineRGB, downRGB, bgRGB, greyRGB }
  const scrubRef = React.useRef(scrub)
  scrubRef.current = scrub
  const modeRef = React.useRef({ isCandle, reduced, size })
  modeRef.current = { isCandle, reduced, size }

  React.useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext("2d")
    if (!ctx) return
    let raf = 0
    let last = performance.now()
    let visible = true
    let pageVisible = !document.hidden
    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true
      if (visible) kick()
    })
    io.observe(cv)
    const onVis = () => {
      pageVisible = !document.hidden
      if (pageVisible) kick()
    }
    document.addEventListener("visibilitychange", onVis)

    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const s = st.current
      const { isCandle: cand, reduced: red, size: sz } = modeRef.current
      const { lineRGB: L, downRGB: D, greyRGB: G } = colors.current
      let moving = false

      // advance
      if (s.lineT < 1) {
        s.lineT = red ? 1 : Math.min(1, s.lineT + dt / 0.3)
        moving = true
      }
      const lineTarget = cand ? 0 : 1
      if (s.lineVis !== lineTarget) {
        const sp = dt / 0.26
        s.lineVis = red ? lineTarget : s.lineVis < lineTarget ? Math.min(lineTarget, s.lineVis + sp) : Math.max(lineTarget, s.lineVis - sp)
        moving = true
      }
      for (const set of s.sets) {
        if (set.delay > 0) {
          set.delay -= dt
          moving = true
          continue
        }
        if (set.g !== set.target) {
          const sp = dt / (set.target ? 0.28 : 0.16)
          set.g = red ? set.target : set.g < set.target ? Math.min(1, set.g + sp) : Math.max(0, set.g - sp)
          moving = true
        }
      }
      s.sets = s.sets.filter((x) => !(x.target === 0 && x.g <= 0))
      const sc = scrubRef.current
      const scA = sc == null ? 0 : 1
      if (s.scrubA !== scA) {
        s.scrubA = scA
      }
      if (sc != null) s.scrubX = sc

      // draw
      const dpr = Math.min(3, window.devicePixelRatio || 1)
      const W = sz.w
      const H = sz.h
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr)
        cv.height = Math.round(H * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const x0 = PLOT_L
      const x1 = W - PLOT_R
      const pw = x1 - x0
      const top = PLOT_TOP
      const bot = H - PLOT_BOT_FROM_END
      const fillBot = H - FILL_BOT_FROM_END
      const ph = bot - top
      const scrubbing = sc != null
      const sx = scrubbing ? x0 + (sc as number) * pw : -1

      // line
      const lv = easeInOut(s.lineVis)
      if (lv > 0.001 && s.to && s.from) {
        const t = easeInOut(s.lineT)
        const ys = new Float32Array(N)
        for (let k = 0; k < N; k++) ys[k] = s.from.ys[k] + (s.to.ys[k] - s.from.ys[k]) * t
        const split = s.from.split + (s.to.split - s.from.split) * t
        const px = (k: number) => x0 + (k / (N - 1)) * pw
        const py = (k: number) => bot - ys[k] * ph
        const splitX = x0 + split * pw
        const kSplit = split * (N - 1)

        const path = (k0: number, k1: number) => {
          // from fractional index k0 to k1
          const pts: [number, number][] = []
          const at = (f: number): [number, number] => {
            const i = Math.min(N - 2, Math.max(0, Math.floor(f)))
            const u = f - i
            return [px(i) + (px(i + 1) - px(i)) * u, py(i) + (py(i + 1) - py(i)) * u]
          }
          pts.push(at(k0))
          for (let k = Math.ceil(k0); k < k1; k++) if (k > k0) pts.push([px(k), py(k)])
          pts.push(at(k1))
          return pts
        }
        const session = path(0, kSplit)

        // dashed reference line (previous close)
        for (const [b, a] of [[s.from.base, 1 - t], [s.to.base, t]] as [number, number][]) {
          if (b < 0 || a <= 0.01 || s.from.base === s.to.base && a !== t) continue
          const y = Math.round((bot - b * ph) * dpr) / dpr
          ctx.globalAlpha = lv * a * (scrubbing ? 0.5 : 1)
          ctx.strokeStyle = rgba(mix(L, [0, 0, 0], 0.82), 1)
          ctx.lineWidth = 1
          ctx.setLineDash([3.2, 2.4])
          ctx.beginPath()
          ctx.moveTo(x0, y)
          ctx.lineTo(x1, y)
          ctx.stroke()
          ctx.setLineDash([])
        }

        // area fill, clipped to the session
        const gr = ctx.createLinearGradient(0, top - 4, 0, fillBot)
        gr.addColorStop(0, rgba(mix(L, [0, 0, 0], 0.62), 1))
        gr.addColorStop(0.59, rgba(mix(L, [0, 0, 0], 0.84), 1))
        gr.addColorStop(1, rgba(mix(L, [0, 0, 0], 1), 0))
        const fillArea = (pts: [number, number][], alpha: number) => {
          if (pts.length < 2) return
          ctx.beginPath()
          ctx.moveTo(pts[0][0], fillBot)
          for (const p of pts) ctx.lineTo(p[0], p[1])
          ctx.lineTo(pts[pts.length - 1][0], fillBot)
          ctx.closePath()
          ctx.globalAlpha = alpha
          ctx.fillStyle = gr
          ctx.fill()
        }
        const stroke = (pts: [number, number][], c: string, alpha: number) => {
          if (pts.length < 2) return
          ctx.beginPath()
          ctx.moveTo(pts[0][0], pts[0][1])
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
          ctx.globalAlpha = alpha
          ctx.strokeStyle = c
          ctx.lineWidth = 1.9
          ctx.lineJoin = "round"
          ctx.lineCap = "round"
          ctx.stroke()
        }
        const kScrub = scrubbing ? Math.min(kSplit, (sc as number) * (N - 1)) : kSplit
        if (scrubbing && kScrub < kSplit) {
          fillArea(path(0, kScrub), lv)
          fillArea(path(kScrub, kSplit), lv * 0.42)
          stroke(path(0, kScrub), rgba(L, 1), lv)
          stroke(path(kScrub, kSplit), rgba(L, 1), lv * 0.3)
        } else {
          fillArea(session, lv)
          stroke(session, rgba(L, 1), lv)
        }
        if (kSplit < N - 1.001) {
          const tail = path(kSplit, N - 1)
          stroke(tail, rgba(G, 1), lv * (scrubbing ? 0.3 : 1))
          if (!scrubbing) {
            const e = tail[tail.length - 1]
            ctx.globalAlpha = lv
            ctx.fillStyle = rgba(G, 1)
            ctx.beginPath()
            ctx.arc(e[0], e[1], 3.1, 0, Math.PI * 2)
            ctx.fill()
          }
        }
        void splitX
        // scrub dot
        if (scrubbing) {
          const f = (sc as number) * (N - 1)
          const i = Math.min(N - 2, Math.floor(f))
          const u = f - i
          const dy = py(i) + (py(i + 1) - py(i)) * u
          ctx.globalAlpha = lv
          ctx.fillStyle = rgba(f <= kSplit + 0.01 ? L : G, 1)
          ctx.beginPath()
          ctx.arc(sx, dy, 4.2, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }

      // candles
      for (const set of s.sets) {
        const g = easeOut(Math.max(0, Math.min(1, set.g)))
        if (g <= 0.001) continue
        const n = set.cs.length
        const slot = pw / n
        const bw = Math.max(1.3, slot * 0.69)
        const vy = (v: number) => bot - ((v - set.lo) / (set.hi - set.lo)) * ph
        ctx.globalAlpha = Math.min(1, g * 1.6) * (set.target === 0 ? Math.max(0, set.g) : 1)
        for (let i = 0; i < n; i++) {
          const c = set.cs[i]
          const cx = x0 + (i + 0.5) * slot
          const mid = vy(c.c)
          const yo = mid + (vy(c.o) - mid) * g
          const yh = mid + (vy(c.h) - mid) * g
          const yl = mid + (vy(c.l) - mid) * g
          const yc = mid
          const rise = c.c >= c.o
          const col = rise ? L : D
          const dim = scrubbing && cx > sx + slot * 0.5 ? 0.3 : 1
          ctx.fillStyle = rgba(col, dim)
          const wick = Math.max(1, Math.min(1.25, slot * 0.18))
          ctx.fillRect(cx - wick / 2, Math.min(yh, yl), wick, Math.max(0.8, Math.abs(yl - yh)))
          const bt = Math.min(yo, yc)
          const bh = Math.max(1.5, Math.abs(yo - yc))
          ctx.fillRect(cx - bw / 2, bt - (bh === 1.5 ? 0.75 : 0), bw, bh)
        }
        ctx.globalAlpha = 1
      }

      // hairline
      if (scrubbing) {
        ctx.fillStyle = rgba(G, 0.38)
        ctx.fillRect(Math.round(sx * dpr) / dpr - 0.5, HAIR_TOP, 1, fillBot - 2 - HAIR_TOP)
      }

      s.dirty = false
      if (moving && visible && pageVisible) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    ;(st.current as any).kick = kick
    kick()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [])

  // redraw on any visual change
  React.useEffect(() => {
    ;(st.current as any).kick?.()
  })

  /* ---------- pointer scrub ---------- */
  const stopTour = () => setTouring(false)
  const fracAt = (clientX: number) => {
    const el = plotRef.current
    if (!el) return 0
    const r = el.getBoundingClientRect()
    return Math.max(0, Math.min(1, (clientX - r.left - PLOT_L) / (r.width - PLOT_L - PLOT_R)))
  }
  const onPointerDown = (e: React.PointerEvent) => {
    stopTour()
    setMenu(false)
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
    setScrub(fracAt(e.clientX))
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.buttons === 0) {
      if (!menu) setScrub(fracAt(e.clientX))
      return
    }
    if (scrub != null) setScrub(fracAt(e.clientX))
  }
  const endScrub = () => setScrub(null)
  const onPlotKey = (e: React.KeyboardEvent) => {
    const n = all.length - 1
    const stepK = 1 / Math.max(1, n)
    const curF = scrub ?? 1
    let next: number | null | undefined
    if (e.key === "ArrowLeft") next = Math.max(0, curF - stepK * (e.shiftKey ? 10 : 1))
    else if (e.key === "ArrowRight") next = Math.min(1, curF + stepK * (e.shiftKey ? 10 : 1))
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = 1
    else if (e.key === "Escape") next = null
    if (next !== undefined) {
      e.preventDefault()
      stopTour()
      setScrub(next)
    }
  }

  /* ---------- tabs ---------- */
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    let j = -1
    if (e.key === "ArrowRight") j = (i + 1) % data.length
    else if (e.key === "ArrowLeft") j = (i - 1 + data.length) % data.length
    else if (e.key === "Home") j = 0
    else if (e.key === "End") j = data.length - 1
    if (j >= 0) {
      e.preventDefault()
      stopTour()
      chooseRange(data[j].label)
      tabRefs.current[j]?.focus()
    }
  }

  /* ---------- menu ---------- */
  const items = React.useMemo(() => [{ label: "Line", value: "line" }].concat(intervals.map((iv) => ({ label: iv.label, value: iv.label }))), [intervals])
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const selIdx = Math.max(0, items.findIndex((it) => it.value === (isCandle ? typeLabel : "line")))
  const pressTimer = React.useRef<number>(0)
  const pick = React.useCallback(
    (i: number, viaKeyboard = false) => {
      setMenuPress(i)
      window.clearTimeout(pressTimer.current)
      pressTimer.current = window.setTimeout(() => {
        setMenuPress(-1)
        setMenu(false)
        chooseType(items[i].value)
        if (viaKeyboard) btnRef.current?.focus()
      }, reduced ? 0 : 110)
    },
    [items, chooseType, reduced],
  )
  React.useEffect(() => () => window.clearTimeout(pressTimer.current), [])
  React.useEffect(() => {
    if (!menu) return
    const onDoc = (e: PointerEvent) => {
      const t = e.target as Node
      if (menuRef.current?.contains(t) || btnRef.current?.contains(t)) return
      setMenu(false)
    }
    document.addEventListener("pointerdown", onDoc)
    return () => document.removeEventListener("pointerdown", onDoc)
  }, [menu])
  const openMenu = (focusFirst: boolean) => {
    setScrub(null)
    setMenu(true)
    setMenuHot(focusFirst ? selIdx : -1)
    if (focusFirst) requestAnimationFrame(() => itemRefs.current[selIdx]?.focus())
  }
  const onMenuKey = (e: React.KeyboardEvent) => {
    const n = items.length
    const curI = Math.max(0, itemRefs.current.findIndex((el) => el === document.activeElement))
    let j = -1
    if (e.key === "ArrowDown") j = (curI + 1) % n
    else if (e.key === "ArrowUp") j = (curI - 1 + n) % n
    else if (e.key === "Home") j = 0
    else if (e.key === "End") j = n - 1
    else if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault()
      setMenu(false)
      btnRef.current?.focus()
      return
    }
    if (j >= 0) {
      e.preventDefault()
      setMenuHot(j)
      itemRefs.current[j]?.focus()
    }
  }

  /* ---------- tour ---------- */
  const tourFns = React.useRef({ chooseRange, chooseType, setScrub, setMenu, setMenuPress, items })
  tourFns.current = { chooseRange, chooseType, setScrub, setMenu, setMenuPress, items }
  React.useEffect(() => {
    if (!touring || reduced) return
    let raf = 0
    let t0 = performance.now()
    let lastT = -1
    const run = (now: number) => {
      const sp = Math.max(0.1, tourSpeed)
      let t = ((now - t0) / 1000) * sp
      if (t >= TOUR_LEN) {
        t0 = now - ((t - TOUR_LEN) / sp) * 1000
        t = t - TOUR_LEN
        lastT = -1
      }
      const f = tourFns.current
      if (t >= SCRUB_TRACK[0][0] && t < 8.55) {
        let k = 0
        while (k < SCRUB_TRACK.length - 2 && SCRUB_TRACK[k + 1][0] < t) k++
        const [ta, xa] = SCRUB_TRACK[k]
        const [tb, xb] = SCRUB_TRACK[k + 1]
        const u = Math.max(0, Math.min(1, (t - ta) / (tb - ta)))
        // track is in stage px fractions; convert to plot fraction
        const px = (xa + (xb - xa) * u) * STAGE_W
        f.setScrub(Math.max(0, Math.min(1, (px - PLOT_L) / (STAGE_W - PLOT_L - PLOT_R))))
      }
      for (const [at, kind, arg] of TOUR) {
        if (at > lastT && at <= t) {
          if (kind === "range") f.chooseRange(arg as string)
          else if (kind === "scrub-off") f.setScrub(null)
          else if (kind === "menu-open") f.setMenu(true)
          else if (kind === "menu-pick") {
            const i = +(arg as string)
            f.setMenuPress(i)
            window.setTimeout(() => {
              f.setMenuPress(-1)
              f.setMenu(false)
              f.chooseType(f.items[i].value)
            }, 110 / sp)
          }
        }
      }
      lastT = t
      raf = requestAnimationFrame(run)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  }, [touring, reduced, tourSpeed])

  /* ---------- render ---------- */
  const textRGB = parseColor(textColor)
  const greenTxt = rgba(mix(lineRGB, textRGB, 0.16), 1)
  const downTxt = rgba(mix(downRGB, textRGB, 0.16), 1)
  const H = size.h
  const scrubbing = scrub != null
  const plotW = size.w - PLOT_L - PLOT_R
  const scrubPx = scrubbing ? PLOT_L + (scrub as number) * plotW : 0
  const dateText = scrubbing ? formatTime(cur.start + scrubIndex * cur.step, cur.step) : ""
  const btnW = isCandle ? 77 : 49
  const dur = reduced ? "0ms" : "260ms"
  const ring = `0 0 0 2px ${background}, 0 0 0 3.5px ${color}`

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: STAGE_H,
        background,
        color: textColor,
        fontFamily: font,
        overflow: "hidden",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
    >
      <style>{`
        .cm-${uid} button{font:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;color:inherit;-webkit-tap-highlight-color:transparent}
        .cm-${uid} button:focus{outline:none}
        .cm-${uid} button:focus-visible,.cm-${uid} .cm-plot:focus-visible{box-shadow:${ring}}
        .cm-${uid} .cm-item:focus-visible{box-shadow:inset 0 0 0 1.5px ${color}}
        .cm-${uid} .cm-tab:hover{color:${textColor}}
      `}</style>
      <div className={`cm-${uid}`} style={{ position: "absolute", inset: 0 }}>
        {/* header */}
        <div
          aria-hidden="true"
          style={{ position: "absolute", left: 21.4, top: 4.9, width: 30.6, height: 30.6, borderRadius: "50%", background: badgeColor, display: "grid", placeItems: "center" }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 1.8 15.6 13.4H2.4Z" fill="none" stroke={markColor} strokeWidth="1.9" strokeLinejoin="round" />
            <circle cx="9" cy="10" r="2.3" fill={markColor} />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 60.4, top: 4.3, fontSize: 15, lineHeight: "18px", fontWeight: 500, color: textColor, whiteSpace: "nowrap", letterSpacing: -0.1 }}>{name}</div>
        <div style={{ position: "absolute", left: 60.4, top: 20.3, fontSize: 13, lineHeight: "17px", color: mutedColor, whiteSpace: "nowrap" }}>{subtitle}</div>
        <div
          aria-live="polite"
          style={{ position: "absolute", left: 22.6, top: 39.2, fontSize: 24.5, lineHeight: "30px", fontWeight: 600, color: textColor, letterSpacing: -0.1, whiteSpace: "nowrap" }}
        >
          {money(shown, currency)}
        </div>
        <div style={{ position: "absolute", left: 22.6, top: 70.5, fontSize: 12.2, lineHeight: "16px", fontWeight: 500, color: up ? greenTxt : downTxt, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 3.5 }}>
          <svg width="9" height="11" viewBox="0 0 10 12" fill="none" aria-hidden="true" style={{ transform: up ? "none" : "rotate(180deg)" }}>
            <path d="M5 11V1.6M1.2 5.2 5 1.4l3.8 3.8" stroke={up ? greenTxt : downTxt} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>
            {money(chg, currency)} ({up ? "+" : "-"}
            {Math.abs(pct).toFixed(2)}%)
          </span>
        </div>
        <div
          style={{
            position: "absolute",
            left: 22.6,
            top: 87,
            fontSize: 12.2,
            lineHeight: "16px",
            color: mutedColor,
            whiteSpace: "nowrap",
            display: "flex",
            alignItems: "center",
            gap: 4,
            opacity: hasAfter && !scrubbing ? 1 : 0,
            transition: `opacity ${reduced ? "0ms" : scrubbing ? "60ms" : "220ms"}`,
          }}
        >
          <svg width="11.5" height="11.5" viewBox="0 0 13 13" fill="none" aria-hidden="true">
            <circle cx="6.5" cy="6.5" r="5.6" stroke={mutedColor} strokeWidth="1.3" />
            <path d="M6.5 3.4v3.3l2 1.4" stroke={mutedColor} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>
            {afterLabel} {money(hasAfter ? afterLast : sessionLast, currency)} ({afterPct >= 0 ? "+" : "-"}
            {Math.abs(afterPct).toFixed(2)}%)
          </span>
        </div>

        <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: size.w, height: size.h, pointerEvents: "none" }} />

        {/* scrub surface */}
        <div
          ref={plotRef}
          className="cm-plot"
          role="slider"
          tabIndex={0}
          aria-label={`${name} price chart, ${cur.label}`}
          aria-valuemin={0}
          aria-valuemax={all.length - 1}
          aria-valuenow={scrubIndex >= 0 ? scrubIndex : all.length - 1}
          aria-valuetext={scrubbing ? `${money(shown, currency)}, ${dateText}` : `${money(shown, currency)}, latest`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endScrub}
          onPointerCancel={endScrub}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") endScrub()
          }}
          onKeyDown={onPlotKey}
          onBlur={endScrub}
          style={{ position: "absolute", left: 0, right: 0, top: 108, bottom: 48, touchAction: "pan-y", cursor: "crosshair", borderRadius: 10, outline: "none" }}
        />

        {/* date label while scrubbing */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: H - TAB_CY_FROM_END - 9,
            left: Math.max(70, Math.min(size.w - 70, scrubPx)),
            transform: "translateX(-50%)",
            fontSize: 14,
            lineHeight: "18px",
            color: mutedColor,
            whiteSpace: "nowrap",
            opacity: scrubbing ? 1 : 0,
            transition: `opacity ${reduced ? "0ms" : scrubbing ? "90ms" : "160ms"}`,
            pointerEvents: "none",
          }}
        >
          {dateText}
        </div>

        {/* tabs + chart type */}
        <div
          style={{
            position: "absolute",
            left: 16,
            right: 17.5,
            top: H - TAB_CY_FROM_END - 14.5,
            height: 29,
            display: "flex",
            alignItems: "center",
            gap: 5,
            opacity: scrubbing ? 0 : 1,
            pointerEvents: scrubbing ? "none" : "auto",
            transition: `opacity ${reduced ? "0ms" : scrubbing ? "90ms" : "200ms"}`,
          }}
        >
          <div role="radiogroup" aria-label="Range" style={{ position: "relative", flex: 1, display: "flex", height: 26 }}>
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 0,
                height: 26,
                width: 56,
                borderRadius: 13,
                background: pillColor,
                left: `calc(${((rIdx + 0.5) / data.length) * 100}% - 28px)`,
                transition: `left ${dur} cubic-bezier(.3,.7,.2,1)`,
              }}
            />
            {data.map((r, i) => {
              const on = i === rIdx
              return (
                <button
                  key={r.label}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  className="cm-tab"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on ? 0 : -1}
                  onClick={() => {
                    stopTour()
                    chooseRange(r.label)
                  }}
                  onKeyDown={(e) => onTabKey(e, i)}
                  style={{
                    position: "relative",
                    flex: 1,
                    height: 26,
                    borderRadius: 13,
                    fontSize: 13,
                    fontWeight: 500,
                    color: on ? textColor : mutedColor,
                    transition: `color ${dur}`,
                  }}
                >
                  {r.label}
                </button>
              )
            })}
          </div>
          <button
            ref={btnRef}
            aria-haspopup="menu"
            aria-expanded={menu}
            aria-label={`Chart type: ${isCandle ? `candles, ${typeLabel}` : "line"}`}
            onClick={() => {
              stopTour()
              if (menu) setMenu(false)
              else openMenu(false)
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                stopTour()
                openMenu(true)
              }
            }}
            style={{
              width: btnW,
              height: 29,
              borderRadius: 7,
              background: pillColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: isCandle ? 6 : 6,
              transition: `width ${dur} cubic-bezier(.3,.7,.2,1)`,
              flex: "none",
              overflow: "hidden",
            }}
          >
            {isCandle ? <CandleIcon c={textColor} /> : <LineIcon c={textColor} />}
            {isCandle && <span style={{ fontSize: 14, fontWeight: 500, color: textColor, minWidth: 22 }}>{typeLabel}</span>}
            <Chevrons c={textColor} />
          </button>
        </div>

        {/* chart type menu */}
        <div
          ref={menuRef}
          role="menu"
          aria-label="Chart type"
          onKeyDown={onMenuKey}
          style={{
            position: "absolute",
            right: 17.2,
            bottom: 45,
            width: Math.min(220, size.w - 34),
            borderRadius: 13,
            background: rgba(parseColor(menuColor), 0.88),
            backdropFilter: "blur(18px) saturate(140%)",
            WebkitBackdropFilter: "blur(18px) saturate(140%)",
            boxShadow: "0 10px 40px rgba(0,0,0,0.55)",
            overflow: "hidden",
            transformOrigin: "100% 100%",
            transform: menu ? "scale(1)" : "scale(0.28)",
            opacity: menu ? 1 : 0,
            pointerEvents: menu ? "auto" : "none",
            visibility: menu ? "visible" : "hidden",
            transition: reduced
              ? "none"
              : menu
                ? "transform 300ms cubic-bezier(.25,1.25,.35,1), opacity 140ms ease-out, visibility 0ms"
                : "transform 220ms cubic-bezier(.5,0,.6,1), opacity 200ms ease-in, visibility 0ms 220ms",
          }}
        >
          {items.map((it, i) => {
            const checked = i === selIdx
            const lit = menuPress === i || menuHot === i
            return (
              <React.Fragment key={it.value}>
                {i === 1 && <div aria-hidden="true" style={{ height: 6, background: "rgba(0,0,0,0.28)" }} />}
                {i > 1 && <div aria-hidden="true" style={{ height: 1, marginLeft: 0, background: "rgba(255,255,255,0.07)" }} />}
                <button
                  ref={(el) => {
                    itemRefs.current[i] = el
                  }}
                  className="cm-item"
                  role="menuitemradio"
                  aria-checked={checked}
                  tabIndex={menu ? (i === (menuHot < 0 ? selIdx : menuHot) ? 0 : -1) : -1}
                  onPointerEnter={() => setMenuHot(i)}
                  onPointerLeave={() => setMenuHot(-1)}
                  onClick={(e) => pick(i, e.detail === 0)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    width: "100%",
                    height: 36.6,
                    padding: "0 16px 0 13px",
                    background: lit ? "rgba(255,255,255,0.09)" : "transparent",
                    color: textColor,
                    fontSize: 14.2,
                    textAlign: "left",
                  }}
                >
                  <span style={{ width: 15, display: "inline-flex", color: textColor }}>
                    {checked && (
                      <svg width="13" height="11" viewBox="0 0 13 11" fill="none" aria-hidden="true">
                        <path d="M1.2 5.8 4.8 9.4 11.8 1.4" stroke={textColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <span style={{ flex: 1, paddingLeft: 0 }}>{it.label}</span>
                  {i === 0 ? <LineIcon c={textColor} /> : <CandleIcon c={textColor} />}
                </button>
              </React.Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default CandleMorph
