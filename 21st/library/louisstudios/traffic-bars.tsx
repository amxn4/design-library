"use client";

// Traffic Bars by Louis Studios.
// 220 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react"

/** One bar of the chart: a stack of series values over a separate bounce value. */
export interface TrafficBarsPoint {
  /** Tooltip heading for this bar, for example "Sep 23" or "Aug 3 – 9". */
  label: string
  /** One value per series, bottom of the stack first, in the same order as `seriesNames` and `colors`. */
  values: number[]
  /** The value drawn below the baseline, for example bounced visits. */
  bounced: number
}

/** One tab of the switch and the bars it shows. */
export interface TrafficBarsRange {
  /** Stable id, reported by onValueChange and accepted by value and defaultValue. */
  id: string
  /** Text on the tab, for example "Day". */
  label: string
  /** Line under the title while this range is shown, for example "Last 20 days". */
  subtitle: string
  /** Axis label under the first bar. */
  start: string
  /** Axis label under the last bar. */
  end: string
  /** The bars, oldest first. Every range should have the same number of bars. */
  points: TrafficBarsPoint[]
  /** Headline figure. Optional: defaults to the sum of every series value in the range. */
  total?: number
}

export interface TrafficBarsProps {
  /** Card heading. */
  title?: string
  /** Word after the headline figure. */
  unit?: string
  /** The ranges the switch moves between, each with its own bars, labels and subtitle. */
  ranges?: TrafficBarsRange[]
  /** Controlled id of the shown range. Pair it with onValueChange. */
  value?: string
  /** Range shown first when uncontrolled. Defaults to the last range. */
  defaultValue?: string
  /** Called with the id of the range the switch moves to. */
  onValueChange?: (id: string) => void
  /** Called when a bar is hovered or focused with the keyboard, with its index and point, and with null when it is left. */
  onHover?: (index: number | null, point: TrafficBarsPoint | null) => void
  /** Names of the stacked series, bottom first. Shown in the tooltip. */
  seriesNames?: string[]
  /** Colours of the stacked series, bottom first. */
  colors?: string[]
  /** Name of the value below the baseline. Shown in the tooltip. */
  bounceName?: string
  /** Colour of the bars below the baseline. */
  bounceColor?: string
  /** Colour of the stage around the card. */
  background?: string
  /** Colour of the card and the tooltip. */
  surface?: string
  /** Strong text colour: title, figure, active tab, tooltip values. */
  color?: string
  /** Secondary text colour: subtitle, unit, resting tab, tooltip date. */
  muted?: string
  /** Colour of the axis labels. */
  faint?: string
  /** Colour of the switch track behind the tabs. */
  track?: string
  /** Colour of the baseline and the tooltip border. */
  line?: string
  /** Colour of the outline that marks the hovered bar. */
  lens?: string
  /** Colour of the keyboard focus rings. */
  accent?: string
  /** Font stack for every label and figure. */
  font?: string
  /** Plays a calm demo on a seamless loop: switches ranges and glides across the bars. It pauses while someone uses the card. */
  autoplay?: boolean
  /** Class name for the outer element. */
  className?: string
  /** Inline styles for the outer element, for example a fixed height. */
  style?: React.CSSProperties
}

/* ------------------------------------------------------------------ data */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DIM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
function addDays(m: number, d: number, n: number): [number, number] {
  d += n
  while (d > DIM[m]) {
    d -= DIM[m]
    m = (m + 1) % 12
  }
  return [m, d]
}
function dayLabels(m: number, d: number, n: number): string[] {
  const out: string[] = []
  for (let i = 0; i < n; i++) {
    const [mm, dd] = addDays(m, d, i)
    out.push(`${MONTHS[mm]} ${dd}`)
  }
  return out
}
function weekLabels(m: number, d: number, n: number): string[] {
  const out: string[] = []
  for (let i = 0; i < n; i++) {
    const [m0, d0] = addDays(m, d, i * 7)
    const [m1, d1] = addDays(m0, d0, 6)
    out.push(m0 === m1 ? `${MONTHS[m0]} ${d0} – ${d1}` : `${MONTHS[m0]} ${d0} – ${MONTHS[m1]} ${d1}`)
  }
  return out
}

// direct, search, referral, email, bounced
const DAY_DATA = [
  [348, 386, 135, 232, 8], [526, 389, 131, 329, 8], [508, 270, 257, 178, 6], [686, 423, 262, 305, 6], [561, 324, 149, 406, 5],
  [195, 178, 116, 130, 6], [703, 321, 236, 187, 9], [376, 273, 251, 331, 4], [584, 502, 154, 209, 11], [573, 277, 195, 326, 7],
  [321, 268, 190, 337, 8], [340, 187, 113, 186, 6], [211, 140, 146, 149, 4], [647, 455, 127, 161, 6], [462, 384, 258, 310, 8],
  [710, 320, 252, 335, 12], [416, 316, 168, 167, 11], [726, 386, 270, 292, 11], [267, 187, 152, 196, 3], [235, 239, 124, 110, 5],
]
const WEEK_DATA = [
  [3057, 1845, 1043, 1096, 60], [2213, 1677, 949, 1693, 51], [2657, 1629, 1039, 1130, 50], [2222, 1930, 1071, 1383, 63], [3362, 1754, 977, 1450, 55],
  [3191, 1941, 1265, 1538, 46], [2480, 1950, 1070, 1228, 65], [2344, 1784, 1392, 1592, 71], [3461, 2085, 1417, 1373, 51], [3004, 2471, 1084, 1302, 65],
  [3137, 1748, 1433, 1647, 53], [2608, 1935, 1062, 1137, 69], [3205, 2234, 876, 1481, 73], [3359, 1851, 1086, 1151, 31], [2514, 2268, 1044, 1362, 67],
  [3491, 1592, 1093, 1718, 59], [2920, 1729, 1200, 1321, 38], [2658, 2359, 968, 1783, 32], [2449, 1700, 1532, 1804, 40], [2253, 2128, 1119, 1102, 71],
]
function toPoints(rows: number[][], labels: string[]): TrafficBarsPoint[] {
  return rows.map((r, i) => ({ label: labels[i], values: r.slice(0, 4), bounced: r[4] }))
}
const DEFAULT_RANGES: TrafficBarsRange[] = [
  { id: "day", label: "Day", subtitle: "Last 20 days", start: "Sep 22", end: "Oct 11", points: toPoints(DAY_DATA, dayLabels(8, 22, 20)) },
  { id: "week", label: "Week", subtitle: "Last 20 weeks", start: "May 25", end: "Oct 5", points: toPoints(WEEK_DATA, weekLabels(4, 25, 20)) },
]

/* ---------------------------------------------------------------- layout */

// Everything is laid out on a 338 x 308 card and scaled to fit.
const CW = 338
const CH = 308
const PAD_X = 18
const BAR_W = 8.65
const BAR_R = 2.6
const SEG_GAP = 2.4
const UP_BASE = 238.3 // bottom of the stacks
const UP_H = 112.5 // tallest stack, gaps included
const LINE_Y = 240.95 // top of the 1 px baseline
const DOWN_TOP = 244.1 // top of the bounce bars
const DOWN_H = 20.15 // tallest bounce bar
const LENS_PAD = 2.55 // left and right
const LENS_PAD_T = 2.9
const LENS_PAD_B = 2.25
const LENS_R = 6.6
const LENS_STROKE = 1.4
const TIP_W = 146.5
const TIP_H = 106.75
const TIP_TOP = 123.75
const TIP_RIGHT = 14.5 // tooltip left edge, measured from the lens centre, when it sits right of the bar
const TIP_LEFT = -161 // the same when it sits left of the bar
const DIM_ALPHA = 0.42

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect
const fmt = (n: number) => Math.round(n).toLocaleString("en-US")
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

function parseColor(c: string): [number, number, number] {
  const s = c.trim()
  if (s[0] === "#") {
    let h = s.slice(1)
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("")
    const n = parseInt(h.slice(0, 6), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const m = s.match(/[\d.]+/g)
  if (m && m.length >= 3) return [+m[0], +m[1], +m[2]]
  return [0, 0, 0]
}
function mix(a: [number, number, number], b: [number, number, number], t: number): string {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)}, ${Math.round(a[1] + (b[1] - a[1]) * t)}, ${Math.round(a[2] + (b[2] - a[2]) * t)})`
}
function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}
// Bar heights of a range as fractions: each series of the tallest stack, and the bounce of the deepest one.
function normalise(points: TrafficBarsPoint[]): number[][] {
  let maxUp = 1
  let maxDown = 1
  for (const p of points) {
    maxUp = Math.max(maxUp, p.values.reduce((a, b) => a + b, 0))
    maxDown = Math.max(maxDown, p.bounced)
  }
  return points.map((p) => [...p.values.map((v) => v / maxUp), p.bounced / maxDown])
}
// Fast start, long soft settle; reaches exactly 1 at `dur` seconds.
function settle(t: number, dur: number): number {
  if (t <= 0) return 0
  if (t >= dur) return 1
  const k = 9
  const f = (x: number) => 1 - 1 / ((1 + k * x) * (1 + k * x))
  return f(t) / f(dur)
}
const follow = (cur: number, target: number, dt: number, tau: number) => target + (cur - target) * Math.exp(-dt / tau)
// Damped spring with natural frequency w (1/s) and damping ratio z, stepped in small slices. Returns [position, velocity].
function spring(x: number, v: number, target: number, dt: number, w: number, z: number): [number, number] {
  const n = Math.max(1, Math.ceil(dt / 0.004))
  const h = dt / n
  for (let i = 0; i < n; i++) {
    v += (-w * w * (x - target) - 2 * z * w * v) * h
    x += v * h
  }
  return [x, v]
}
const LENS_W = 16
const LENS_Z = 0.9
const THUMB_W = 50

/* ------------------------------------------------------------- component */

export function TrafficBars({
  title = "Traffic",
  unit = "visits",
  ranges = DEFAULT_RANGES,
  value,
  defaultValue,
  onValueChange,
  onHover,
  seriesNames = ["Direct", "Search", "Referral", "Email"],
  colors = ["#8f63ef", "#5580e8", "#93b0d3", "#eabe66"],
  bounceName = "Bounced",
  bounceColor = "#d42e46",
  background = "#ebebed",
  surface = "#ffffff",
  color = "#050505",
  muted = "#606060",
  faint = "#989898",
  track = "#efefef",
  line = "#e5e6ea",
  lens = "#727272",
  accent = "#8f63ef",
  font = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", Roboto, system-ui, sans-serif',
  autoplay = false,
  className,
  style,
}: TrafficBarsProps) {
  const uid = React.useId().replace(/:/g, "")
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const cardRef = React.useRef(null as HTMLDivElement | null)
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)
  const thumbRef = React.useRef(null as HTMLDivElement | null)
  const tabRefs = React.useRef([] as (HTMLButtonElement | null)[])
  const tabTextRefs = React.useRef([] as (HTMLSpanElement | null)[])
  const numRef = React.useRef(null as HTMLSpanElement | null)
  const tipRef = React.useRef(null as HTMLDivElement | null)
  const tipBodyRef = React.useRef(null as HTMLDivElement | null)
  const chartRef = React.useRef(null as HTMLDivElement | null)

  const fallback = defaultValue ?? ranges[ranges.length - 1]?.id
  const [inner, setInner] = React.useState(fallback)
  const activeId = value ?? inner
  let activeIdx = ranges.findIndex((r) => r.id === activeId)
  if (activeIdx < 0) activeIdx = 0
  const range = ranges[activeIdx]
  const total = range.total ?? range.points.reduce((s, p) => s + p.values.reduce((a, b) => a + b, 0), 0)
  const totalText = fmt(total)

  const [hover, setHover] = React.useState(null as number | null | null)
  const [fit, setFit] = React.useState(1)

  // Everything the frame loop needs, kept in one mutable object.
  const S = React.useRef({
    raf: 0,
    last: -1,
    visible: true,
    reduced: false,
    activeIdx,
    switchAt: -1e9,
    prevLen: totalText.length,
    numLen: totalText.length,
    thumb: activeIdx,
    thumbV: 0,
    tabMix: ranges.map((_, i) => (i === activeIdx ? 1 : 0)) as number[],
    cols: [] as { from: number[]; to: number[]; cur: number[]; at: number }[],
    hover: null as number | null,
    lensX: 0,
    lensTop: 0,
    lensBot: 0,
    lensV: [0, 0, 0],
    lensA: 0,
    dim: 0,
    tipA: 0,
    bodyA: 0,
    tipX: 0,
    leftAt: -1e9,
    tipV: 0,
    fit: 1,
    dpr: 1,
    clock: 0,
    busyUntil: 0,
    wake: () => {},
  })

  const setActive = React.useCallback(
    (i: number) => {
      const r = ranges[i]
      if (!r) return
      if (value === undefined) setInner(r.id)
      onValueChange?.(r.id)
    },
    [ranges, value, onValueChange],
  )

  const n = range.points.length
  const pitch = n > 1 ? (CW - 2 * PAD_X - BAR_W) / (n - 1) : 0
  const cx = (i: number) => PAD_X + BAR_W / 2 + i * pitch

  // Column extents for the bars as they are drawn right now.
  const stackOf = React.useCallback((fr: number[]) => {
    const k = fr.length - 1
    let up = 0
    for (let j = 0; j < k; j++) up += fr[j]
    const segH = UP_H - SEG_GAP * Math.max(0, k - 1)
    return { top: UP_BASE - up * segH - SEG_GAP * Math.max(0, k - 1), bot: DOWN_TOP + fr[k] * DOWN_H }
  }, [])

  // -------------------------------------------------------------- engine
  React.useEffect(() => {
    const s = S.current
    const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null
    s.reduced = !!mq?.matches
    const onMq = () => {
      s.reduced = !!mq?.matches
      s.wake()
    }
    mq?.addEventListener?.("change", onMq)

    const frame = (now: number) => {
      s.raf = 0
      const dtMs = s.last < 0 ? 16.7 : Math.min(100, now - s.last)
      s.last = now
      s.clock = now
      const moving = step(now, dtMs / 1000)
      draw()
      if ((moving || now < s.busyUntil) && s.visible) s.raf = requestAnimationFrame(frame)
      else s.last = -1
    }
    s.wake = () => {
      if (!s.raf && s.visible) {
        // time the first frame from now, not from a default step
        if (s.last < 0) s.last = performance.now()
        s.raf = requestAnimationFrame(frame)
      }
    }
    let inView = true
    const sync = () => {
      s.visible = inView && document.visibilityState !== "hidden"
      if (!s.visible) {
        if (s.raf) cancelAnimationFrame(s.raf)
        s.raf = 0
        s.last = -1
      } else s.wake()
    }
    const onVis = () => sync()
    document.addEventListener("visibilitychange", onVis)
    let io: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== "undefined" && rootRef.current) {
      io = new IntersectionObserver((es) => {
        inView = es[es.length - 1]?.isIntersecting ?? true
        sync()
      })
      io.observe(rootRef.current)
    }
    s.wake()
    return () => {
      mq?.removeEventListener?.("change", onMq)
      document.removeEventListener("visibilitychange", onVis)
      io?.disconnect()
      if (s.raf) cancelAnimationFrame(s.raf)
      s.raf = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const propsRef = React.useRef({ ranges, colors, bounceColor, line, lens, surface, color, muted, cx, pitch, n, stackOf, activeIdx })
  propsRef.current = { ranges, colors, bounceColor, line, lens, surface, color, muted, cx, pitch, n, stackOf, activeIdx }

  // Advances every animated value; returns true while anything still moves.
  function step(now: number, dt: number): boolean {
    const s = S.current
    const P = propsRef.current
    const R = P.ranges[s.activeIdx]
    if (!R) return false
    const red = s.reduced
    let moving = false
    const since = (now - s.switchAt) / 1000

    // bars
    const nn = R.points.length
    if (s.cols.length !== nn) {
      s.cols = normalise(R.points).map((v) => ({ from: v.slice(), to: v.slice(), cur: v.slice(), at: 0 }))
    }
    for (let i = 0; i < nn; i++) {
      const c = s.cols[i]
      const t = red ? 1 : settle(since - 0.105 - i * 0.0133, 1.2)
      for (let j = 0; j < c.to.length; j++) c.cur[j] = c.from[j] + (c.to[j] - c.from[j]) * t
      if (t < 1) moving = true
    }

    // switch thumb and tab text
    if (red) s.thumb = s.activeIdx
    else [s.thumb, s.thumbV] = spring(s.thumb, s.thumbV, s.activeIdx, dt, THUMB_W, 1)
    if (Math.abs(s.thumb - s.activeIdx) > 0.0005 || Math.abs(s.thumbV) > 0.01) moving = true
    else {
      s.thumb = s.activeIdx
      s.thumbV = 0
    }
    for (let i = 0; i < s.tabMix.length; i++) {
      const target = i === s.activeIdx ? (since < 0.1 && !red ? 0 : 1) : since < 0.1 && !red ? 1 : 0
      const was = s.tabMix[i]
      s.tabMix[i] = red ? target : follow(was, target, dt, 0.035)
      if (Math.abs(s.tabMix[i] - target) > 0.002) moving = true
      else s.tabMix[i] = target
    }

    // headline digits
    if (!red && since < 1.5) moving = true

    // hover lens and tooltip
    const h = s.hover
    if (h !== null && s.cols[h]) {
      const ext = P.stackOf(s.cols[h].cur)
      const tx = P.cx(h)
      const tt = ext.top - LENS_PAD_T
      const tb = ext.bot + LENS_PAD_B
      if (s.lensA < 0.02 || red) {
        s.lensX = tx
        s.lensTop = tt
        s.lensBot = tb
        s.lensV = [0, 0, 0]
      } else {
        ;[s.lensX, s.lensV[0]] = spring(s.lensX, s.lensV[0], tx, dt, LENS_W, LENS_Z)
        ;[s.lensTop, s.lensV[1]] = spring(s.lensTop, s.lensV[1], tt, dt, LENS_W, LENS_Z)
        ;[s.lensBot, s.lensV[2]] = spring(s.lensBot, s.lensV[2], tb, dt, LENS_W, LENS_Z)
      }
      const fits = tx + TIP_RIGHT + TIP_W <= CW + 2
      const sideT = fits ? TIP_RIGHT : TIP_LEFT
      // the tooltip glides on its own spring, so it trails the lens and swings across when it changes side
      if (s.tipA < 0.02 || red) {
        s.tipX = tx + sideT
        s.tipV = 0
      } else [s.tipX, s.tipV] = spring(s.tipX, s.tipV, tx + sideT, dt, LENS_W, LENS_Z)
      s.lensA = red ? 1 : follow(s.lensA, 1, dt, 0.04)
      s.dim = red ? 1 : follow(s.dim, 1, dt, 0.045)
      s.tipA = red ? 1 : follow(s.tipA, 1, dt, 0.04)
      s.bodyA = s.tipA
      if (Math.abs(s.lensV[0]) + Math.abs(s.lensV[1]) + Math.abs(s.lensV[2]) > 0.05 || Math.abs(s.lensX - tx) > 0.02 || Math.abs(s.tipX - tx - sideT) > 0.05 || Math.abs(s.tipV) > 0.05 || Math.abs(s.lensTop - tt) > 0.02 || Math.abs(s.lensBot - tb) > 0.02 || s.lensA < 0.998 || s.dim < 0.998) moving = true
    } else {
      const held = !red && now - s.leftAt < 50
      if (!held) {
        s.lensA = red ? 0 : follow(s.lensA, 0, dt, 0.045)
        s.dim = red ? 0 : follow(s.dim, 0, dt, 0.05)
      }
      s.tipA = red ? 0 : follow(s.tipA, 0, dt, 0.05)
      s.bodyA = red ? 0 : follow(s.bodyA, 0, dt, 0.016)
      if (held || s.lensA > 0.002 || s.dim > 0.002 || s.tipA > 0.002) moving = true
      else {
        s.lensA = 0
        s.dim = 0
        s.tipA = 0
        s.bodyA = 0
      }
    }
    applyDom(since)
    return moving
  }

  function applyDom(since: number) {
    const s = S.current
    const P = propsRef.current
    const red = s.reduced
    // thumb
    const th = thumbRef.current
    if (th) th.style.transform = `translateX(${(s.thumb * ((121 - 5) / Math.max(1, P.ranges.length))).toFixed(3)}px)`
    const ca = parseColor(mix(parseColor(P.muted), parseColor(P.surface), 0.12))
    const cb = parseColor(P.color)
    tabTextRefs.current.forEach((el, i) => {
      if (el) el.style.color = mix(ca, cb, s.tabMix[i] ?? 0)
    })
    // digits
    const num = numRef.current
    if (num) {
      const kids = num.children
      for (let i = 0; i < kids.length; i++) {
        const el = kids[i] as HTMLElement
        let o = 1
        let b = 0
        if (!red && since < 2) {
          if (since < 0.06) o = i < s.prevLen ? 1 : 0
          else {
            const p = clamp01((since - 0.12 - i * 0.066) / 0.15)
            const e = 1 - (1 - p) * (1 - p)
            o = e
            b = (1 - e) * 2.2
          }
        }
        el.style.opacity = o >= 0.999 ? "" : o.toFixed(3)
        el.style.filter = b > 0.01 ? `blur(${b.toFixed(2)}px)` : ""
      }
    }
    // tooltip
    const tip = tipRef.current
    if (tip) {
      tip.style.opacity = s.tipA < 0.002 ? "0" : s.tipA.toFixed(3)
      tip.style.visibility = s.tipA < 0.002 ? "hidden" : "visible"
      tip.style.transform = `translateX(${s.tipX.toFixed(3)}px)`
    }
    const body = tipBodyRef.current
    if (body) body.style.opacity = s.hover === null ? s.bodyA.toFixed(3) : "1"
  }

  function draw() {
    const s = S.current
    const P = propsRef.current
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext("2d")
    if (!ctx) return
    const k = s.fit * s.dpr
    const W = Math.round(CW * k)
    const H = Math.round(CH * k)
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, W, H)
    ctx.setTransform(k, 0, 0, k, 0, 0)
    const nn = s.cols.length
    if (!nn) return
    // baseline
    ctx.fillStyle = P.line
    ctx.fillRect(P.cx(0) - BAR_W / 2, LINE_Y, P.cx(nn - 1) - P.cx(0) + BAR_W, 1)

    const bars = () => {
      for (let i = 0; i < nn; i++) {
        const c = s.cols[i].cur
        const kk = c.length - 1
        const x = P.cx(i) - BAR_W / 2
        const segH = UP_H - SEG_GAP * Math.max(0, kk - 1)
        let y = UP_BASE
        for (let j = 0; j < kk; j++) {
          const h = c[j] * segH
          ctx.fillStyle = P.colors[j % P.colors.length]
          ctx.beginPath()
          rrect(ctx, x, y - h, BAR_W, h, BAR_R)
          ctx.fill()
          y -= h + SEG_GAP
        }
        const dh = c[kk] * DOWN_H
        ctx.fillStyle = P.bounceColor
        ctx.beginPath()
        rrect(ctx, x, DOWN_TOP, BAR_W, dh, BAR_R)
        ctx.fill()
      }
    }
    const lw = BAR_W + LENS_PAD * 2
    const lx = s.lensX - lw / 2
    const lensPath = () => {
      ctx.beginPath()
      rrect(ctx, lx, s.lensTop, lw, s.lensBot - s.lensTop, LENS_R)
    }
    if (s.dim > 0.001) {
      // dimmed bars outside the lens, full colour inside it
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, CW, CH)
      if (s.lensA > 0.001) rrect(ctx, lx, s.lensTop, lw, s.lensBot - s.lensTop, LENS_R)
      ctx.clip("evenodd")
      ctx.globalAlpha = 1 - (1 - DIM_ALPHA) * s.dim
      bars()
      ctx.restore()
      if (s.lensA > 0.001) {
        ctx.save()
        lensPath()
        ctx.clip()
        bars()
        ctx.restore()
        ctx.save()
        ctx.globalAlpha = s.lensA
        ctx.strokeStyle = P.lens
        ctx.lineWidth = LENS_STROKE
        lensPath()
        ctx.stroke()
        ctx.restore()
      }
    } else bars()
  }

  // react to range changes
  const firstRun = React.useRef(true)
  React.useEffect(() => {
    const s = S.current
    if (firstRun.current) {
      firstRun.current = false
      s.activeIdx = activeIdx
      s.thumb = activeIdx
      return
    }
    if (s.activeIdx === activeIdx) return
    const R = ranges[activeIdx]
    s.prevLen = s.numLen
    s.numLen = totalText.length
    s.activeIdx = activeIdx
    s.switchAt = performance.now()
    const target = normalise(R.points)
    s.cols = target.map((to, i) => {
      const cur = s.cols[i]?.cur ?? to
      return { from: cur.slice(), to, cur: cur.slice(), at: s.switchAt }
    })
    s.wake()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx])

  React.useEffect(() => {
    if (hover === null && S.current.hover !== null) S.current.leftAt = performance.now()
    S.current.hover = hover
    S.current.wake()
  }, [hover])

  // redraw on colour or data changes
  React.useEffect(() => {
    const s = S.current
    if (s.cols.length === range.points.length && since0() > 2) {
      s.cols = normalise(range.points).map((v) => ({ from: v.slice(), to: v.slice(), cur: v.slice(), at: 0 }))
    }
    s.wake()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ranges, colors, bounceColor, line, lens])
  const since0 = () => (performance.now() - S.current.switchAt) / 1000

  // fit the card into its container
  useIsoLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const f = Math.min(1, (r.width - 16) / CW, (r.height - 16) / CH)
      const v = Math.max(0.3, f)
      S.current.fit = v
      S.current.dpr = Math.min(3, window.devicePixelRatio || 1)
      setFit(v)
      S.current.wake()
    }
    measure()
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null
    ro?.observe(el)
    window.addEventListener("resize", measure)
    return () => {
      ro?.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [])

  // ------------------------------------------------------------ pointer
  const hoverRef = React.useRef(null as number | null | null)
  const setHoverIdx = React.useCallback(
    (i: number | null) => {
      if (hoverRef.current === i) return
      hoverRef.current = i
      setHover(i)
      const R = propsRef.current.ranges[propsRef.current.activeIdx]
      onHover?.(i, i === null ? null : R?.points[i] ?? null)
    },
    [onHover],
  )
  const userAt = React.useRef(-1e9)
  const touchUser = () => {
    userAt.current = performance.now()
  }
  const pick = (clientX: number) => {
    const card = cardRef.current
    if (!card) return null
    const r = card.getBoundingClientRect()
    const x = ((clientX - r.left) / r.width) * CW
    const i = Math.round((x - cx(0)) / (pitch || 1))
    return Math.max(0, Math.min(n - 1, i))
  }
  const onMove = (e: React.PointerEvent) => {
    touchUser()
    setHoverIdx(pick(e.clientX))
  }
  const onLeave = () => setHoverIdx(null)
  const onKey = (e: React.KeyboardEvent) => {
    touchUser()
    const cur = hoverRef.current
    let next: number | null = cur
    if (e.key === "ArrowRight") next = cur === null ? 0 : Math.min(n - 1, cur + 1)
    else if (e.key === "ArrowLeft") next = cur === null ? n - 1 : Math.max(0, cur - 1)
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = n - 1
    else if (e.key === "Escape") next = null
    else return
    e.preventDefault()
    setHoverIdx(next)
  }
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    touchUser()
    let j = i
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % ranges.length
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + ranges.length) % ranges.length
    else if (e.key === "Home") j = 0
    else if (e.key === "End") j = ranges.length - 1
    else return
    e.preventDefault()
    setActive(j)
    tabRefs.current[j]?.focus()
  }

  // ------------------------------------------------------------ autoplay
  React.useEffect(() => {
    if (!autoplay) return
    const s = S.current
    if (s.reduced) return
    // a 10 s loop that ends where it starts: Week shown, nothing hovered
    const dayI = 0
    const weekI = ranges.length - 1
    const plan: [number, () => void][] = [
      [0.7, () => setActive(dayI)],
      [2.2, () => setHoverIdx(4)],
      [2.65, () => setHoverIdx(3)],
      [2.95, () => setHoverIdx(2)],
      [3.2, () => setHoverIdx(1)],
      [3.9, () => setHoverIdx(2)],
      [4.05, () => setHoverIdx(3)],
      [4.2, () => setHoverIdx(4)],
      [4.35, () => setHoverIdx(5)],
      [4.5, () => setHoverIdx(6)],
      [5.2, () => setHoverIdx(null)],
      [5.8, () => setActive(weekI)],
      [7.2, () => setHoverIdx(17)],
      [7.6, () => setHoverIdx(16)],
      [7.75, () => setHoverIdx(15)],
      [7.9, () => setHoverIdx(14)],
      [8.05, () => setHoverIdx(13)],
      [8.2, () => setHoverIdx(12)],
      [9.1, () => setHoverIdx(null)],
    ]
    const LOOP = 10
    let raf = 0
    let t = 0
    let last = -1
    let k = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = last < 0 ? 0 : Math.min(0.1, (now - last) / 1000)
      last = now
      if (!S.current.visible) return
      if (now - userAt.current < 5000) return
      t += dt
      while (k < plan.length && t >= plan[k][0]) {
        plan[k][1]()
        k++
      }
      if (t >= LOOP) {
        t -= LOOP
        k = 0
      }
      S.current.busyUntil = now + 100
      S.current.wake()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, ranges.length])

  // ------------------------------------------------------------ render
  const hp = hover !== null ? range.points[hover] : null
  const tipRows = hp
    ? [
        ...hp.values
          .map((v, j) => ({ v, j }))
          .sort((a, b) => b.v - a.v)
          .slice(0, 2)
          .map(({ v, j }) => ({ name: seriesNames[j] ?? `Series ${j + 1}`, color: colors[j % colors.length], v })),
        { name: bounceName, color: bounceColor, v: hp.bounced },
      ]
    : []
  const hpTotal = hp ? hp.values.reduce((a, b) => a + b, 0) : 0
  const ring = `0 0 0 2px ${accent}`
  const labelInk = mix(parseColor(color), parseColor(muted), 0.55)

  const txt = (size: number, weight: number, col: string): React.CSSProperties => ({
    position: "absolute",
    margin: 0,
    fontFamily: font,
    fontSize: size,
    fontWeight: weight,
    lineHeight: 1,
    color: col,
    whiteSpace: "nowrap",
    letterSpacing: 0,
  })

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 360,
        background,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        boxSizing: "border-box",
        WebkitFontSmoothing: "antialiased",
        ...style,
      }}
      onPointerEnter={touchUser}
    >
      <style>{`.ls-tb-${uid} button:focus-visible{outline:none;box-shadow:${ring}}.ls-tb-${uid} .ls-tb-chart:focus-visible{outline:none;box-shadow:${ring}}`}</style>
      <div style={{ width: CW * fit, height: CH * fit, position: "relative", flex: "none" }}>
        <div
          ref={cardRef}
          className={`ls-tb-${uid}`}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: CW,
            height: CH,
            transform: `scale(${fit})`,
            transformOrigin: "0 0",
            background: surface,
            borderRadius: 21,
            fontFamily: font,
          }}
        >
          <h3 style={{ ...txt(16, 500, color), left: 18, top: 19.9 }}>{title}</h3>
          <p style={{ ...txt(14, 400, muted), left: 17.6, top: 40.2 }}>{range.subtitle}</p>

          <div
            role="radiogroup"
            aria-label={`${title} range`}
            style={{ position: "absolute", left: 198.5, top: 19, width: 121, height: 36, borderRadius: 12, background: track }}
          >
            <div
              ref={thumbRef}
              aria-hidden
              style={{
                position: "absolute",
                left: 2.5,
                top: 2.5,
                width: (121 - 5) / Math.max(1, ranges.length),
                height: 31,
                borderRadius: 10,
                background: surface,
                boxShadow: "0 1px 2px rgba(0, 0, 0, 0.06), 0 1px 1px rgba(0, 0, 0, 0.03)",
                // the frame loop owns this; a re-render keeps wherever the thumb is right now
                transform: `translateX(${S.current.thumb * ((121 - 5) / Math.max(1, ranges.length))}px)`,
              }}
            />
            {ranges.map((r, i) => (
              <button
                key={r.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                type="button"
                role="radio"
                aria-checked={i === activeIdx}
                tabIndex={i === activeIdx ? 0 : -1}
                onClick={() => {
                  touchUser()
                  if (i !== activeIdx) setActive(i)
                }}
                onKeyDown={(e) => onTabKey(e, i)}
                style={{
                  position: "absolute",
                  left: 2.5 + i * ((121 - 5) / Math.max(1, ranges.length)),
                  top: 2.5,
                  width: (121 - 5) / Math.max(1, ranges.length),
                  height: 31,
                  padding: 0,
                  margin: 0,
                  border: 0,
                  borderRadius: 10,
                  background: "transparent",
                  cursor: "pointer",
                  font: "inherit",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                <span
                  ref={(el) => {
                    tabTextRefs.current[i] = el
                  }}
                  style={{ ...txt(14, 500, mix(parseColor(mix(parseColor(muted), parseColor(surface), 0.12)), parseColor(color), S.current.tabMix[i] ?? (i === activeIdx ? 1 : 0))), position: "static", display: "block", textAlign: "center", marginTop: -1.5 }}
                >
                  {r.label}
                </span>
              </button>
            ))}
          </div>

          <div aria-live="polite" style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
            {`${totalText} ${unit}, ${range.subtitle.toLowerCase()}`}
          </div>
          <div aria-hidden style={{ position: "absolute", left: 21.4, top: 74.1, display: "flex", alignItems: "baseline", whiteSpace: "nowrap" }}>
            <span ref={numRef} style={{ fontFamily: font, fontSize: 37, fontWeight: 500, lineHeight: 1, color, letterSpacing: -1.35 }}>
              {totalText.split("").map((ch, i) => (
                <span key={i} style={{ display: "inline-block" }}>
                  {ch}
                </span>
              ))}
            </span>
            <span style={{ fontFamily: font, fontSize: 14.9, fontWeight: 400, lineHeight: 1, color: muted, marginLeft: 9.6, position: "relative", top: -1 }}>{unit}</span>
          </div>

          <canvas ref={canvasRef} aria-hidden style={{ position: "absolute", left: 0, top: 0, width: CW, height: CH, pointerEvents: "none" }} />

          <div
            ref={chartRef}
            className="ls-tb-chart"
            tabIndex={0}
            role="group"
            aria-label={`${title} by ${range.label.toLowerCase()}, ${range.start} to ${range.end}. Use the arrow keys to read each bar.`}
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={onLeave}
            onKeyDown={onKey}
            onBlur={onLeave}
            style={{ position: "absolute", left: PAD_X - pitch / 2 + 2, top: 116, width: CW - 2 * PAD_X + pitch - 4, height: 158, borderRadius: 10, cursor: "crosshair", touchAction: "pan-y" }}
          />

          <div
            ref={tipRef}
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              top: TIP_TOP,
              width: TIP_W,
              height: TIP_H,
              boxSizing: "border-box",
              borderRadius: 12,
              background: surface,
              border: `1px solid ${line}`,
              boxShadow: "0 6px 18px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.04)",
              opacity: 0,
              visibility: "hidden",
              pointerEvents: "none",
            }}
          >
            <div ref={tipBodyRef}>
              {hp && (
                <>
                  <div style={{ position: "absolute", left: 11.5, right: 10, top: 11.85, display: "flex", justifyContent: "space-between", gap: 7.5 }}>
                    <span style={{ ...txt(13.5, 400, muted), position: "static" }}>{hp.label}</span>
                    <span style={{ ...txt(13.5, 500, color), position: "static" }}>{fmt(hpTotal)}</span>
                  </div>
                  {tipRows.map((row, i) => (
                    <React.Fragment key={i}>
                      <span style={{ position: "absolute", left: 11.5, top: 37.75 + i * 22.5, width: 9, height: 9, borderRadius: 2.5, background: row.color }} />
                      <span style={{ ...txt(13.5, 400, labelInk), left: 27.25, top: 36.6 + i * 22.5 }}>{row.name}</span>
                      <span style={{ ...txt(13.5, 500, color), right: 10, top: 36.6 + i * 22.5 }}>{fmt(row.v)}</span>
                    </React.Fragment>
                  ))}
                </>
              )}
            </div>
          </div>
          <div aria-live="polite" style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
            {hp ? `${hp.label}: ${fmt(hpTotal)} ${unit}. ${tipRows.map((r) => `${r.name} ${fmt(r.v)}`).join(", ")}` : ""}
          </div>

          <span aria-hidden style={{ ...txt(12.6, 400, faint), left: 18, top: 278.8 }}>
            {range.start}
          </span>
          <span aria-hidden style={{ ...txt(12.6, 400, faint), right: 18.5, top: 278.8 }}>
            {range.end}
          </span>
        </div>
      </div>
    </div>
  )
}

export default TrafficBars
