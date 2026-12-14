"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface InkMarblingProps extends React.ComponentProps<"div"> {
  /**
   * Ink colors, any CSS color (theme tokens resolve); the first is the ground. Without it, four inks
   * chosen for the theme — read from the host's computed text color, so light text means a dark sheet.
   */
  inks?: string[]
  /** Drops in a sheet (1–60). */
  drops?: number
  /** Comb passes in a sheet (0–6): a back-and-forth pair, then a finer comb across them. */
  combs?: number
  /** Distance between the comb's tines, in CSS pixels (≥ 16). */
  spacing?: number
  /** Which sheet. Change it to lift the sheet and pull a new one — composed live, or at once under reduced motion. */
  sheet?: number
  /** Seconds between ambient drops on a finished sheet; 0 (the default) keeps the sheet still. Stops once the sheet is full. */
  cadence?: number
  /** The cursor is the stylus: moving over the sheet combs the ink, a tap on the sheet drops some. */
  interactive?: boolean
  /** Ink opacity, 0–1. */
  opacity?: number
}

/** One ink drop after any number of deformations: a closed polygon, its ink, and its bounds. */
interface Outline {
  xs: number[]
  ys: number[]
  ink: number
  x0: number
  y0: number
  x1: number
  y1: number
  /**
   * The ground is the ink the whole tray is covered with before the drops. Every later drop pushes
   * its edge outward and a comb moves it at most α, so it always covers the tray: it is painted as
   * the tray itself (a disc while it spreads), with no outline to deform or to pay for.
   */
  ground?: boolean
  radius?: number
  full?: number
}

interface Drop {
  kind: "drop"
  start: number
  duration: number
  done: number
  x: number
  y: number
  r: number
  blob: Outline
  placed: boolean
  /** How many outlines existed when the drop landed: only those are pushed by its spread. */
  scope: number
}

interface Comb {
  kind: "comb"
  start: number
  duration: number
  done: number
  bx: number
  by: number
  mx: number
  my: number
  spacing: number
  alpha: number
  lambda: number
  /** How many outlines existed when the stroke began: only those are combed by it. */
  scope: number
}

interface Lift {
  kind: "lift"
  start: number
  duration: number
  done: number
}

type Gesture = Drop | Comb | Lift

/** One stylus segment, queued by the pointer handler and applied in the frame loop. */
interface Stroke {
  qx: number
  qy: number
  mx: number
  my: number
  alpha: number
}

/** Ink has soft edges; 1.5× is plenty, and a settled frame of thirty combed outlines costs area × edges. */
const MAX_DPR = 1.5
/** Raster scale (of CSS pixels) while ink is moving; the settled frame is painted at full DPR. */
const MOTION_SCALE = 0.5
const TAU = Math.PI * 2
/** Points per outline the sampling aims for; beyond it tolerances grow. MAX_POINTS is the hard stop. */
const BUDGET = 2400
const MAX_POINTS = 12000
const STYLUS_REACH = 34
const MAX_DROPS = 60
const MAX_COMBS = 6
const MIN_SPACING = 16
/** The first ink is the ground; the others are the drops. */
const DARK_INKS = ["#2c3566", "#7d3f5e", "#2f6b62", "#c2a25c"]
const LIGHT_INKS = ["#ecdcae", "#c3cdeb", "#eebfb6", "#c2d8c8"]

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)
const num = (v: number | undefined, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback

/** Small seeded generator, so a given sheet number always pulls the same sheet. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function circle(x: number, y: number, r: number, n: number, ink: number): Outline {
  const xs: number[] = []
  const ys: number[] = []
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n
    xs.push(x + r * Math.cos(a))
    ys.push(y + r * Math.sin(a))
  }
  return { xs, ys, ink, x0: x - r, y0: y - r, x1: x + r, y1: y + r }
}

function setBounds(b: Outline) {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (let i = 0; i < b.xs.length; i++) {
    const x = b.xs[i] ?? 0
    const y = b.ys[i] ?? 0
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  b.x0 = x0
  b.y0 = y0
  b.x1 = x1
  b.y1 = y1
}

/** A displacement field: where a point at (x, y) moves to, as (dx, dy). */
type Field = (x: number, y: number) => readonly [number, number]

const STILL: readonly [number, number] = [0, 0]

// Scratch buffers shared by every deform call: no per-frame allocation for the per-point arrays.
let CX: number[] = []
let CY: number[] = []
let DX: number[] = []
let DY: number[] = []

/**
 * Clip a closed polygon to a rectangle (Sutherland–Hodgman, four passes over shared buffers). The
 * result keeps the nonzero winding of the original inside the rectangle, so filling it paints the same
 * pixels there — with only the points near the rectangle, which is what makes a stylus patch cheap.
 * Returns the point count; the points are in CX/CY.
 */
function clipToRect(xs: number[], ys: number[], x0: number, y0: number, x1: number, y1: number) {
  let inX = xs
  let inY = ys
  let n = xs.length
  let outX = CX
  let outY = CY
  for (let edge = 0; edge < 4; edge++) {
    let m = 0
    const push = (x: number, y: number) => {
      if (m >= outX.length) {
        outX.length = m * 2 + 64
        outY.length = m * 2 + 64
      }
      outX[m] = x
      outY[m] = y
      m++
    }
    const inside = (x: number, y: number) =>
      edge === 0 ? x >= x0 : edge === 1 ? x <= x1 : edge === 2 ? y >= y0 : y <= y1
    const cross = (ax: number, ay: number, bx: number, by: number) => {
      // Intersection of segment a→b with the edge line.
      if (edge < 2) {
        const ex = edge === 0 ? x0 : x1
        const t = (ex - ax) / (bx - ax)
        push(ex, ay + (by - ay) * t)
      } else {
        const ey = edge === 2 ? y0 : y1
        const t = (ey - ay) / (by - ay)
        push(ax + (bx - ax) * t, ey)
      }
    }
    if (n === 0) return 0
    let px = inX[n - 1] ?? 0
    let py = inY[n - 1] ?? 0
    let pin = inside(px, py)
    for (let i = 0; i < n; i++) {
      const x = inX[i] ?? 0
      const y = inY[i] ?? 0
      const cin = inside(x, y)
      if (cin) {
        if (!pin) cross(px, py, x, y)
        push(x, y)
      } else if (pin) cross(px, py, x, y)
      px = x
      py = y
      pin = cin
    }
    // Swap: this pass's output is the next pass's input.
    if (outX === CX) {
      inX = CX
      inY = CY
      outX = DX
      outY = DY
    } else {
      inX = DX
      inY = DY
      outX = CX
      outY = CY
    }
    n = m
  }
  // The last pass wrote into the buffer that is now `inX`; make sure CX/CY hold the result.
  if (inX !== CX) {
    const tx = CX
    const ty = CY
    CX = inX
    CY = inY
    DX = tx
    DY = ty
  }
  return n
}
let AX: number[] = []
let AY: number[] = []
let QX: number[] = []
let QY: number[] = []

/**
 * Move every point of an outline by `apply`, sampling the outline finer wherever `decide` says an
 * edge would bend by more than `thr` px by the time the whole gesture is over — so the tip of an
 * arch gets its points while a straight flank stays one edge. `apply` is this frame's slice of the
 * gesture; `decide` is the rest of it (for a comb the two differ only in size, since a comb never
 * changes a point's distance to its tine). Sampling is added up front, once, and `refine` takes it
 * away again where the outline turned out straight.
 */
function deform(blob: Outline, apply: Field, decide: Field, thr0: number, maxEdge = Infinity) {
  if (blob.ground) return
  const { xs, ys } = blob
  const n = xs.length
  const same = apply === decide
  // Past the budget the tolerance grows instead of the sampling stopping: an outline is never left
  // with a chord across a tine, it just gets a little blunter at the tips.
  const thr = thr0 * Math.max(1, (n / BUDGET) * (n / BUDGET))
  if (AX.length < n) {
    AX = new Array(n)
    AY = new Array(n)
    QX = new Array(n)
    QY = new Array(n)
  }
  const ax = AX
  const ay = AY
  const qx = QX
  const qy = QY
  for (let i = 0; i < n; i++) {
    const x = xs[i] ?? 0
    const y = ys[i] ?? 0
    const [dx, dy] = apply(x, y)
    ax[i] = dx
    ay[i] = dy
    if (same) {
      qx[i] = dx
      qy[i] = dy
    } else {
      const [ex, ey] = decide(x, y)
      qx[i] = ex
      qy[i] = ey
    }
  }
  const nx: number[] = []
  const ny: number[] = []
  const thr2 = thr * thr
  const maxEdge2 = maxEdge * maxEdge
  let inserted = 0
  const split = (
    x0: number,
    y0: number,
    q0x: number,
    q0y: number,
    x1: number,
    y1: number,
    q1x: number,
    q1y: number,
    depth: number
  ) => {
    const ex = x1 - x0
    const ey = y1 - y0
    const e2 = ex * ex + ey * ey
    if (e2 < 4 || depth >= 5 || n + inserted >= MAX_POINTS) return
    const mx = (x0 + x1) / 2
    const my = (y0 + y1) / 2
    const [mqx, mqy] = decide(mx, my)
    // How far the deformed midpoint would sit from the chord between the deformed ends. A flank
    // where the field varies linearly gives zero and stays one edge; the tip of an arch splits.
    const cx = (q0x + q1x) / 2 - mqx
    const cy = (q0y + q1y) / 2 - mqy
    // An edge longer than a whole period of the field always splits: five samples along it can all
    // fall in the same phase. Between half a period and one, the quarter points are checked.
    let bends = cx * cx + cy * cy > thr2 || e2 > maxEdge2
    if (!bends && e2 > maxEdge2 * 0.25) {
      for (const t of [0.25, 0.75]) {
        const [sx, sy] = decide(x0 + ex * t, y0 + ey * t)
        const vx = q0x + (q1x - q0x) * t - sx
        const vy = q0y + (q1y - q0y) * t - sy
        if (vx * vx + vy * vy > thr2) {
          bends = true
          break
        }
      }
    }
    if (!bends) return
    split(x0, y0, q0x, q0y, mx, my, mqx, mqy, depth + 1)
    const [mdx, mdy] = same ? [mqx, mqy] : apply(mx, my)
    nx.push(mx + mdx)
    ny.push(my + mdy)
    inserted++
    split(mx, my, mqx, mqy, x1, y1, q1x, q1y, depth + 1)
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    const x0 = xs[i] ?? 0
    const y0 = ys[i] ?? 0
    nx.push(x0 + (ax[i] ?? 0))
    ny.push(y0 + (ay[i] ?? 0))
    split(x0, y0, qx[i] ?? 0, qy[i] ?? 0, xs[j] ?? 0, ys[j] ?? 0, qx[j] ?? 0, qy[j] ?? 0, 0)
  }
  blob.xs = nx
  blob.ys = ny
  setBounds(blob)
}

/**
 * A drop of radius² `r2` landing at (x, y) pushes every point away: distance d becomes √(d² + r²).
 * Two drops at the same place compose exactly (their r² add), so a spreading drop is drawn by
 * applying small increments frame by frame.
 */
const dropField =
  (x: number, y: number, r2: number): Field =>
  (px, py) => {
    const dx = px - x
    const dy = py - y
    const d2 = dx * dx + dy * dy
    if (d2 < 1e-9) return STILL
    const k = Math.sqrt(1 + r2 / d2) - 1
    return [dx * k, dy * k]
  }

/**
 * A comb dragged along (mx, my), tines `spacing` apart and perpendicular to the drag: a point `d`
 * from the nearest tine moves along the drag by α·λ/(d + λ). The move never changes `d`, so a stroke
 * of α can be applied as increments too.
 */
const combField =
  (g: Comb, dAlpha: number): Field =>
  (px, py) => {
    const t = (px - g.bx) * -g.my + (py - g.by) * g.mx
    const u = ((t % g.spacing) + g.spacing) % g.spacing
    const d = Math.min(u, g.spacing - u)
    const s = (dAlpha * g.lambda) / (d + g.lambda)
    return [g.mx * s, g.my * s]
  }

/** The stylus: a local push along its direction of travel, strongest at the tip, nothing beyond 4λ. */
const stylusField =
  (s: Stroke): Field =>
  (px, py) => {
    const l2 = STYLUS_REACH * STYLUS_REACH
    const dx = px - s.qx
    const dy = py - s.qy
    const d2 = dx * dx + dy * dy
    if (d2 > l2 * 16) return STILL
    const k = (s.alpha * l2) / (d2 + l2)
    return [s.mx * k, s.my * k]
  }

/**
 * Points far outside the tray can never be seen again (drops push outward, a comb moves at most α),
 * so they are folded onto a margin rectangle, where `refine` then finds them collinear. Keeps an
 * outline pushed off the tray from hoarding the budget.
 */
function clampFar(blob: Outline, x0: number, y0: number, x1: number, y1: number) {
  if (blob.x0 >= x0 && blob.y0 >= y0 && blob.x1 <= x1 && blob.y1 <= y1) return
  const { xs, ys } = blob
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i] ?? 0
    const y = ys[i] ?? 0
    if (x < x0) xs[i] = x0
    else if (x > x1) xs[i] = x1
    if (y < y0) ys[i] = y0
    else if (y > y1) ys[i] = y1
  }
  setBounds(blob)
}

/**
 * Simplify an outline: drop points that sit on the line between their neighbours (a combed sliver is
 * mostly straight) and points that have bunched up. Sampling is added by `deform` where an operation
 * needs it, so the point budget goes to curvature, not to straight runs.
 */
function refine(blob: Outline, eps = 0, near?: (x: number, y: number) => boolean) {
  const { xs, ys } = blob
  const n = xs.length
  if (n < 160) return
  // Past the budget the tolerance grows, unless the caller pins it (the stylus: a sheet must not
  // shimmer far from the pen).
  if (eps <= 0) eps = 0.25 * Math.max(1, (n / BUDGET) * (n / BUDGET))
  // Greedy chord extension: from the last kept point, extend the chord as far as every skipped point
  // stays within `eps` of it. Every point that is dropped is provably that close to the outline drawn.
  const within = (a: number, b: number) => {
    const ax = xs[a] ?? 0
    const ay = ys[a] ?? 0
    const ex = (xs[b] ?? 0) - ax
    const ey = (ys[b] ?? 0) - ay
    const len = Math.hypot(ex, ey)
    for (let k = a + 1; k < b; k++) {
      const px = (xs[k] ?? 0) - ax
      const py = (ys[k] ?? 0) - ay
      const dev = len > 0 ? Math.abs(ex * py - ey * px) / len : Math.hypot(px, py)
      if (dev > eps) return false
    }
    return true
  }
  const nx: number[] = [xs[0] ?? 0]
  const ny: number[] = [ys[0] ?? 0]
  let last = 0
  while (last < n - 1) {
    let j = last + 1
    // With `near`, only points near the pen may go: the rest of the sheet stays exactly as it is.
    while (
      j + 1 < n &&
      j - last < 8 &&
      (!near || near(xs[j] ?? 0, ys[j] ?? 0)) &&
      within(last, j + 1)
    )
      j++
    nx.push(xs[j] ?? 0)
    ny.push(ys[j] ?? 0)
    last = j
  }
  if (nx.length === n || nx.length < 3) return
  blob.xs = nx
  blob.ys = ny
  setBounds(blob)
}

/**
 * Lightness 0–1 of a computed color. Chrome serialises oklch/lab tokens as such (shadcn themes are
 * oklch), sRGB ones as rgb(); both are read. Light text means a dark sheet.
 */
function lightness(color: string) {
  const body = color.replace(
    /^[a-z-]+\(\s*(display-p3|srgb|rec2020|a98-rgb|prophoto-rgb|xyz[a-z0-9-]*)?/i,
    ""
  )
  const nums = (body.match(/-?\d+(?:\.\d+)?%?/g) ?? []).map((n) =>
    n.endsWith("%") ? Number(n.slice(0, -1)) / 100 : Number(n)
  )
  if (nums.length < 3) return 0
  const l = nums[0] ?? 0
  if (/^(oklch|oklab)/.test(color)) return l
  if (/^(lab|lch)/.test(color)) return l / 100
  if (/^hsl/.test(color)) return (nums[2] ?? 0) / (color.includes("%") ? 1 : 100)
  const [r, g, b] = [nums[0] ?? 0, nums[1] ?? 0, nums[2] ?? 0]
  const scale = /^color\(/.test(color) ? 1 : 255
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / scale
}

/**
 * InkMarbling — a background that is a marbled sheet. Ink drops float on water and push each other
 * aside as they land; a comb dragged across them draws the pattern; the cursor is the stylus. The
 * maths is the classic closed-form marbling model (every operation is a displacement of the ink
 * outlines, so the sheet is only polygons), on one canvas with no dependencies. rAF only while ink
 * moves; asleep off-screen and in hidden tabs; a finished sheet, never a moving one, under reduced
 * motion. Children render on top of the sheet.
 */
export function InkMarbling({
  inks,
  drops = 24,
  combs = 3,
  spacing = 56,
  sheet = 1,
  cadence = 0,
  interactive = true,
  opacity = 1,
  className,
  children,
  ref,
  ...rest
}: InkMarblingProps) {
  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const refreshRef = React.useRef(() => {})
  const recomposeRef = React.useRef(() => {})
  const pullRef = React.useRef((_sheet: number) => {})

  // The loop reads props through this ref so knob changes apply live without restarting it. Every
  // number is guarded: a NaN cadence would otherwise schedule a timer at 0 ms for ever.
  const safe = React.useMemo(
    () => ({
      drops: Math.min(MAX_DROPS, Math.max(1, Math.round(num(drops, 24)))),
      combs: Math.min(MAX_COMBS, Math.max(0, Math.round(num(combs, 3)))),
      spacing: Math.max(MIN_SPACING, num(spacing, 56)),
      cadence: Math.max(0, num(cadence, 0)),
      opacity: Math.min(1, Math.max(0, num(opacity, 1))),
      sheet: Math.round(num(sheet, 1)),
    }),
    [drops, combs, spacing, cadence, opacity, sheet]
  )
  const opts = React.useRef({ inks, interactive, ...safe })
  React.useLayoutEffect(() => {
    opts.current = { inks, interactive, ...safe }
  })

  const setHost = React.useCallback(
    (node: HTMLDivElement | null) => {
      hostRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  React.useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let width = 0
    let height = 0
    let raf = 0
    let idle = 0
    let onScreen = true
    let pageVisible = !document.hidden
    let visible = true
    let dirty = false
    let frame = 0
    let composed = false
    let blobs: Outline[] = []
    let gestures: Gesture[] = []
    let colors: string[] = []
    let inkKey = ""
    let fade = 1
    /** The finished sheet as pixels while it is being lifted: fading a bitmap is one drawImage. */
    let snap: HTMLCanvasElement | null = null
    let nextAmbient = Infinity
    let currentSheet = opts.current.sheet
    let rect = { left: 0, top: 0 }
    let rectStale = true
    let pen: { x: number; y: number } | null = null
    const strokes: Stroke[] = []
    let strokeFrames = 0
    /** The rectangle the stylus has touched since the last frame; only it is repainted. */
    let patch: { x: number; y: number; w: number; h: number } | null = null
    const scratch = document.createElement("canvas")
    const sctx = scratch.getContext("2d")
    const ambient = mulberry32(Date.now() & 0xffff)

    /** Tray size, fair to tall and wide trays alike. */
    const trayScale = () => Math.sqrt(width * height)

    const resolveInks = () => {
      const list = opts.current.inks?.length ? opts.current.inks : null
      // One computed-style read tells whether anything moved: the theme (through the host's text
      // color) or the ink list. Only then are the inks resolved, one forced style each.
      const hostColor = getComputedStyle(host).color
      const key = `${hostColor}|${list ? list.join("|") : ""}`
      if (key === inkKey) return
      inkKey = key
      const resolved = list ?? (lightness(hostColor) > 0.5 ? DARK_INKS : LIGHT_INKS)
      colors = resolved.map((c) => {
        canvas.style.color = c
        return getComputedStyle(canvas).color
      })
      canvas.style.color = ""
    }

    const resize = () => {
      const r = host.getBoundingClientRect()
      rect = { left: r.left, top: r.top }
      rectStale = false
      const w = Math.max(1, Math.round(r.width))
      const h = Math.max(1, Math.round(r.height))
      const degenerate = width <= 1 || height <= 1
      if (composed && !degenerate && (w !== width || h !== height)) {
        // The tray changed shape: stretch the sheet with it rather than losing it — the gestures in
        // flight included, so a drop that has not landed yet still lands where it was aimed.
        const sx = w / width
        const sy = h / height
        const sr = Math.sqrt(sx * sy)
        const scaleOutline = (b: Outline) => {
          for (let i = 0; i < b.xs.length; i++) {
            b.xs[i] = (b.xs[i] ?? 0) * sx
            b.ys[i] = (b.ys[i] ?? 0) * sy
          }
          setBounds(b)
          if (b.ground) {
            b.radius = (b.radius ?? 0) * sr
            b.full = (b.full ?? 0) * sr
          }
        }
        for (const b of blobs) scaleOutline(b)
        for (const g of gestures) {
          if (g.kind === "drop") {
            g.x *= sx
            g.y *= sy
            g.r *= sr
            if (!g.placed) scaleOutline(g.blob)
          } else if (g.kind === "comb") {
            g.bx *= sx
            g.by *= sy
            g.spacing *= sr
            g.lambda *= sr
            g.alpha *= sr
          }
        }
      }
      width = w
      height = h
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      scratch.width = Math.max(1, Math.round(w * MOTION_SCALE))
      scratch.height = Math.max(1, Math.round(h * MOTION_SCALE))
      // Mounted at 0×0 (a closed panel): compose when there is a tray to compose on.
      if (w > 1 && h > 1 && (!composed || degenerate))
        compose(currentSheet, performance.now(), false)
      patch = null
      dirty = true
    }

    /**
     * `step` > 1 draws every step-th point: the motion frames need far fewer edges than the sharp one.
     * With a `region`, only that rectangle is repainted, and only the outlines whose bounds touch it
     * are drawn into it (in order, so overlaps stay right) — the stylus costs a patch, not a sheet.
     */
    const paint = (
      c: CanvasRenderingContext2D,
      scale: number,
      step = 1,
      region?: { x: number; y: number; w: number; h: number }
    ) => {
      c.setTransform(scale, 0, 0, scale, 0, 0)
      if (region) {
        c.save()
        c.beginPath()
        c.rect(region.x, region.y, region.w, region.h)
        c.clip()
        c.clearRect(region.x, region.y, region.w, region.h)
      } else c.clearRect(0, 0, width, height)
      for (const b of blobs) {
        if (
          region &&
          !b.ground &&
          (b.x1 < region.x ||
            b.x0 > region.x + region.w ||
            b.y1 < region.y ||
            b.y0 > region.y + region.h)
        )
          continue
        c.fillStyle = colors[b.ink % colors.length] ?? colors[0] ?? "currentColor"
        if (b.ground) {
          if ((b.radius ?? 0) >= (b.full ?? 0)) c.fillRect(0, 0, width, height)
          else {
            c.beginPath()
            c.arc(width / 2, height / 2, b.radius ?? 0, 0, TAU)
            c.fill()
          }
          continue
        }
        if (region) {
          const m = clipToRect(
            b.xs,
            b.ys,
            region.x - 1,
            region.y - 1,
            region.x + region.w + 1,
            region.y + region.h + 1
          )
          if (m < 3) continue
          c.beginPath()
          c.moveTo(CX[0] ?? 0, CY[0] ?? 0)
          for (let i = 1; i < m; i++) c.lineTo(CX[i] ?? 0, CY[i] ?? 0)
          c.closePath()
          c.fill()
          continue
        }
        const n = b.xs.length
        if (n < 3) continue
        c.beginPath()
        c.moveTo(b.xs[0] ?? 0, b.ys[0] ?? 0)
        for (let i = step; i < n; i += step) c.lineTo(b.xs[i] ?? 0, b.ys[i] ?? 0)
        c.closePath()
        c.fill()
      }
      if (region) c.restore()
    }

    /**
     * Combed outlines are long and thin, and rasterising thirty of them at full size costs more than
     * the geometry does. So while ink moves (`low`) the sheet is painted at half size and scaled up,
     * and the frame after the motion is painted sharp. A lifted sheet fades as a bitmap on top of the
     * next one composing beneath it.
     */
    const draw = (low = false) => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const alpha = opts.current.opacity
      if (patch && !low && !snap) {
        ctx.globalAlpha = alpha
        paint(ctx, dpr, 1, patch)
        patch = null
        ctx.globalAlpha = 1
        dirty = false
        return
      }
      patch = null
      if (low && sctx) {
        paint(sctx, MOTION_SCALE, 2)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, width, height)
        ctx.globalAlpha = alpha
        ctx.drawImage(scratch, 0, 0, width, height)
      } else {
        ctx.globalAlpha = alpha
        paint(ctx, dpr)
      }
      if (snap) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.globalAlpha = alpha * fade
        ctx.drawImage(snap, 0, 0, width, height)
      }
      ctx.globalAlpha = 1
      dirty = false
    }

    /**
     * Apply the eased slice of a gesture that has not been applied yet. A big slice (an instant sheet,
     * a long frame) goes in sub-steps with the outlines refined between them.
     */
    const advance = (g: Gesture, e: number) => {
      const inc = e - g.done
      if (inc <= 0) return
      g.done = e
      if (g.kind === "drop" && g.blob.ground) g.blob.radius = Math.sqrt(1 + g.r * g.r * e)
      if (g.kind === "lift") {
        fade = 1 - e
        return
      }
      const steps = Math.max(1, Math.ceil(inc * (g.kind === "comb" ? 6 : 3)))
      const slice = inc / steps
      const rest = 1 - (e - inc)
      const maxEdge = g.kind === "comb" ? g.spacing : g.r
      // A gesture moves only the ink that was there when it began: a drop landing on a sheet is
      // not blown away by the spread of the one before it.
      const scope = Math.min(g.scope, blobs.length)
      for (let k = 0; k < steps; k++) {
        const apply =
          g.kind === "drop" ? dropField(g.x, g.y, g.r * g.r * slice) : combField(g, g.alpha * slice)
        const decide =
          g.kind === "drop" ? dropField(g.x, g.y, g.r * g.r * rest) : combField(g, g.alpha * rest)
        for (let i = 0; i < scope; i++) {
          const b = blobs[i]
          if (!b) continue
          deform(b, apply, decide, 2.5, maxEdge)
          // Sub-steps of one frame (an instant sheet) simplify between slices; live frames leave that
          // to the settle cadence, since simplifying every outline every frame costs more than it saves.
          if (steps > 1) refine(b)
        }
      }
    }

    const planSheet = (seed: number, at: number, live: boolean) => {
      const o = opts.current
      const rnd = mulberry32(seed)
      const min = trayScale()
      const list: Gesture[] = []
      // The ground: the first ink covers the whole tray, as a marbler lays a ground before the drops.
      list.push({
        kind: "drop",
        start: at,
        duration: live ? 350 : 0,
        done: 0,
        x: width / 2,
        y: height / 2,
        r: Math.hypot(width, height) * 0.56,
        blob: {
          xs: [],
          ys: [],
          ink: 0,
          x0: 0,
          y0: 0,
          x1: width,
          y1: height,
          ground: true,
          radius: 0,
          full: Math.hypot(width, height) * 0.56,
        },
        placed: false,
        scope: 0,
      })
      let lastInk = 0
      for (let i = 0; i < o.drops; i++) {
        let ink = Math.floor(rnd() * Math.max(1, colors.length))
        if (ink === lastInk) ink = (ink + 1) % Math.max(1, colors.length)
        lastInk = ink
        const x = width * (0.06 + rnd() * 0.88)
        const y = height * (0.08 + rnd() * 0.84)
        const r = min * (0.08 + rnd() * 0.11)
        list.push({
          kind: "drop",
          start: at + (live ? 180 + i * 55 : 0),
          duration: live ? 320 : 0,
          done: 0,
          x,
          y,
          r,
          blob: circle(x, y, 1, 48, ink),
          placed: false,
          scope: 0,
        })
      }
      const dropsEnd = live ? at + 180 + (o.drops - 1) * 55 + 320 + 80 : at
      const s = o.spacing
      for (let j = 0; j < o.combs; j++) {
        const fine = j >= 2
        const vertical = fine ? j % 2 === 0 : false
        const back = j === 1
        const mx = vertical ? 0 : back ? -1 : 1
        const my = vertical ? (j % 4 === 2 ? 1 : -1) : 0
        const sp = fine ? s * 0.6 : s
        list.push({
          kind: "comb",
          start: dropsEnd + (live ? j * 600 : 0),
          duration: live ? 550 : 0,
          done: 0,
          bx: width * rnd(),
          by: height * rnd(),
          mx,
          my,
          spacing: sp,
          alpha: min * (fine ? 0.16 : 0.28) * (0.85 + rnd() * 0.3),
          lambda: sp / 4.5,
          scope: 0,
        })
      }
      return list
    }

    /** Start a sheet from nothing: at once, or live over a few seconds. */
    const compose = (which: number, at: number, live: boolean) => {
      composed = true
      blobs = []
      gestures = [
        ...gestures.filter((g) => g.kind === "lift"),
        ...planSheet(7919 * which + 7, at, live),
      ]
      settle(at)
    }

    /** Lift the sheet (fade it out) and pull a fresh one beneath it. */
    const pull = (next: number) => {
      currentSheet = next
      strokes.length = 0
      patch = null
      const now = performance.now()
      if (reduce.matches || blobs.length === 0 || !sctx) {
        snap = null
        fade = 1
        gestures = []
        compose(next, now, !reduce.matches)
      } else {
        // Photograph the sheet as it is; it fades over the next sheet composing under it, so the
        // tray is never empty and the fade costs one drawImage a frame. Whatever the old sheet still
        // had in flight is dropped with it.
        const shot =
          snap && snap.width === canvas.width && snap.height === canvas.height
            ? snap
            : document.createElement("canvas")
        shot.width = canvas.width
        shot.height = canvas.height
        const c = shot.getContext("2d")
        if (c) {
          if (dirty) {
            const keep = snap
            snap = null
            draw()
            snap = keep
          }
          c.clearRect(0, 0, shot.width, shot.height)
          c.drawImage(canvas, 0, 0)
        }
        snap = shot
        fade = 1
        gestures = [{ kind: "lift", start: now, duration: 700, done: 0 }]
        compose(next, now + 250, true)
      }
      wake()
    }

    /** Run every gesture whose time has come; finished ones leave the list. */
    const settle = (now: number) => {
      const o = opts.current
      let moving = false
      const keep: Gesture[] = []
      for (const g of gestures) {
        if (now < g.start) {
          keep.push(g)
          moving = true
          continue
        }
        if (g.kind === "drop" && !g.placed) {
          g.placed = true
          blobs.push(g.blob)
          g.scope = blobs.length
        } else if (g.kind === "comb" && g.scope === 0) {
          g.scope = blobs.length
        }
        const t = g.duration > 0 ? (now - g.start) / g.duration : 1
        advance(g, easeOut(t))
        if (t < 1) {
          keep.push(g)
          moving = true
        } else if (g.kind === "lift") {
          snap = null
          fade = 1
        }
      }
      gestures = keep
      patch = null
      // Simplify now and then, and once more when the last gesture has landed.
      frame++
      if (frame % 6 === 0 || !moving) {
        const m = trayScale() * 0.4 + 60
        for (const b of blobs) {
          if (b.ground) continue
          clampFar(b, -m, -m, width + m, height + m)
          refine(b)
        }
      }
      dirty = true
      // Ambient life: a drop every `cadence` seconds from the last landing, until the sheet is full.
      if (!moving) {
        const full = blobs.length >= Math.max(4, Math.round(o.drops * 1.7))
        nextAmbient = o.cadence > 0 && !full ? now + Math.max(0.5, o.cadence) * 1000 : Infinity
      }
      return moving
    }

    const ambientDrop = (now: number) => {
      const min = trayScale()
      const x = width * (0.06 + ambient() * 0.88)
      const y = height * (0.08 + ambient() * 0.84)
      const r = min * (0.045 + ambient() * 0.05)
      const ink = Math.floor(ambient() * Math.max(1, colors.length))
      gestures.push({
        kind: "drop",
        start: now,
        duration: 650,
        done: 0,
        x,
        y,
        r,
        blob: circle(x, y, 1, 48, ink),
        placed: false,
        scope: 0,
      })
    }

    /** The queued stylus segments, applied to the outlines within reach of the pen. */
    const applyStrokes = () => {
      const reach = STYLUS_REACH * 4
      let lastX = 0
      let lastY = 0
      // Points within reach move at most α (≤ 24 px); the patch covers where they were and where they go.
      let px0 = Infinity
      let py0 = Infinity
      let px1 = -Infinity
      let py1 = -Infinity
      for (const s of strokes) {
        const field = stylusField(s)
        px0 = Math.min(px0, s.qx - reach - 30)
        py0 = Math.min(py0, s.qy - reach - 30)
        px1 = Math.max(px1, s.qx + reach + 30)
        py1 = Math.max(py1, s.qy + reach + 30)
        for (const b of blobs) {
          if (b.ground) continue
          if (
            b.x1 < s.qx - reach ||
            b.x0 > s.qx + reach ||
            b.y1 < s.qy - reach ||
            b.y0 > s.qy + reach
          )
            continue
          deform(b, field, field, 1.5)
        }
        lastX = s.qx
        lastY = s.qy
      }
      strokes.length = 0
      strokeFrames++
      if (strokeFrames % 4 === 0) {
        const reach2 = reach * reach
        const near = (x: number, y: number) =>
          (x - lastX) * (x - lastX) + (y - lastY) * (y - lastY) < reach2
        // One outline per pass, round-robin: simplifying every near outline in one frame costs
        // more than the strokes themselves.
        for (let k = 0; k < blobs.length; k++) {
          const b = blobs[(k + strokeFrames) % blobs.length]
          if (!b || b.ground || b.xs.length <= BUDGET) continue
          if (
            b.x1 < lastX - reach ||
            b.x0 > lastX + reach ||
            b.y1 < lastY - reach ||
            b.y0 > lastY + reach
          )
            continue
          refine(b, 0.25, near)
          break
        }
      }
      const x = Math.max(0, Math.floor(px0))
      const y = Math.max(0, Math.floor(py0))
      const w = Math.min(width, Math.ceil(px1)) - x
      const h = Math.min(height, Math.ceil(py1)) - y
      if (w > 0 && h > 0) {
        if (patch) {
          const ax = Math.min(patch.x, x)
          const ay = Math.min(patch.y, y)
          patch = {
            x: ax,
            y: ay,
            w: Math.max(patch.x + patch.w, x + w) - ax,
            h: Math.max(patch.y + patch.h, y + h) - ay,
          }
        } else patch = { x, y, w, h }
      }
      dirty = true
    }

    const tick = (now: number) => {
      raf = 0
      if (!reduce.matches && gestures.length === 0 && now >= nextAmbient) {
        nextAmbient = Infinity
        ambientDrop(now)
      }
      if (strokes.length > 0) applyStrokes()
      const moving = gestures.length > 0 ? settle(now) : false
      if (dirty) draw(moving)
      if (moving && visible) raf = requestAnimationFrame(tick)
      else if (visible && !reduce.matches && Number.isFinite(nextAmbient)) {
        window.clearTimeout(idle)
        idle = window.setTimeout(wake, Math.max(0, nextAmbient - performance.now()))
      }
    }

    const wake = () => {
      if (raf || !visible) return
      window.clearTimeout(idle)
      raf = requestAnimationFrame(tick)
    }

    const update = () => {
      visible = onScreen && pageVisible
      if (visible) wake()
      else {
        window.clearTimeout(idle)
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    /** Pointer position in tray coordinates, from a rect cached on resize and refreshed after a scroll. */
    const local = (e: PointerEvent) => {
      if (rectStale) {
        const r = host.getBoundingClientRect()
        rect = { left: r.left, top: r.top }
        rectStale = false
      }
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const onMove = (e: PointerEvent) => {
      if (!opts.current.interactive) return
      const events = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : []
      for (const ev of events.length > 0 ? events : [e]) {
        const p = local(ev)
        if (pen) {
          const dx = p.x - pen.x
          const dy = p.y - pen.y
          const len = Math.hypot(dx, dy)
          if (len >= 0.5) {
            strokes.push({
              qx: (p.x + pen.x) / 2,
              qy: (p.y + pen.y) / 2,
              mx: dx / len,
              my: dy / len,
              alpha: Math.min(len, 28) * 0.85,
            })
          }
        }
        pen = p
      }
      if (strokes.length > 0) wake()
    }
    const onLeave = () => {
      pen = null
    }
    const onDown = (e: PointerEvent) => {
      // Only the sheet itself takes a drop; children (a button, a label) keep their clicks.
      if (!opts.current.interactive || (e.target !== host && e.target !== canvas)) return
      const p = local(e)
      const min = trayScale()
      const ink = Math.floor(Math.random() * Math.max(1, colors.length))
      gestures.push({
        kind: "drop",
        start: performance.now(),
        duration: reduce.matches ? 0 : 520,
        done: 0,
        x: p.x,
        y: p.y,
        r: min * 0.055,
        blob: circle(p.x, p.y, 1, 48, ink),
        placed: false,
        scope: 0,
      })
      wake()
    }
    const onScroll = () => {
      rectStale = true
    }
    const onVisibility = () => {
      pageVisible = !document.hidden
      update()
    }
    const onMotion = () => {
      // Turning reduced motion on finishes whatever is in flight at once.
      if (reduce.matches) for (const g of gestures) g.duration = 0
      wake()
    }

    refreshRef.current = () => {
      resolveInks()
      patch = null
      dirty = true
      wake()
    }
    recomposeRef.current = () => {
      // A knob that shapes the sheet (drops, combs, spacing) re-pulls the current one at once.
      if (!composed || width <= 1) return
      snap = null
      patch = null
      fade = 1
      gestures = []
      compose(currentSheet, performance.now(), false)
      wake()
    }
    // Same number again (React Strict Mode re-runs effects) is not a new sheet.
    pullRef.current = (next) => {
      if (next !== currentSheet) pull(next)
    }

    resolveInks()
    // The first frame is a finished sheet, so covers and reduced motion see the idea at once.
    resize()
    draw()

    const ro = new ResizeObserver(() => {
      resize()
      wake()
    })
    ro.observe(host)
    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting)
        rectStale = true
        update()
      },
      { threshold: 0 }
    )
    io.observe(host)
    const mo = new MutationObserver(() => refreshRef.current())
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })
    host.addEventListener("pointermove", onMove, { passive: true })
    host.addEventListener("pointerdown", onDown, { passive: true })
    host.addEventListener("pointerleave", onLeave)
    host.addEventListener("pointercancel", onLeave)
    window.addEventListener("scroll", onScroll, { passive: true, capture: true })
    document.addEventListener("visibilitychange", onVisibility)
    reduce.addEventListener("change", onMotion)
    wake()

    return () => {
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerdown", onDown)
      host.removeEventListener("pointerleave", onLeave)
      host.removeEventListener("pointercancel", onLeave)
      window.removeEventListener("scroll", onScroll, { capture: true })
      document.removeEventListener("visibilitychange", onVisibility)
      reduce.removeEventListener("change", onMotion)
      cancelAnimationFrame(raf)
      window.clearTimeout(idle)
      refreshRef.current = () => {}
      recomposeRef.current = () => {}
      pullRef.current = () => {}
    }
    // The sheet number is read once here; later changes go through pullRef below.
  }, [])

  // A new sheet number lifts the sheet and pulls the next one.
  React.useEffect(() => {
    pullRef.current(safe.sheet)
  }, [safe.sheet])

  // Knobs that shape the sheet re-pull it at once (not on mount: the first frame stays deterministic).
  const shaped = React.useRef(false)
  React.useEffect(() => {
    if (!shaped.current) {
      shaped.current = true
      return
    }
    recomposeRef.current()
  }, [safe.drops, safe.combs, safe.spacing])

  // Prop changes while the loop is asleep still repaint at once.
  const inkKey = inks?.join("|") ?? ""
  React.useEffect(() => {
    refreshRef.current()
  }, [inkKey, safe.cadence, interactive, safe.opacity])

  return (
    <div
      ref={setHost}
      data-slot="ink-marbling"
      className={cn(
        "relative isolate overflow-hidden",
        interactive && "cursor-crosshair",
        className
      )}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      />
      {children}
    </div>
  )
}

export default InkMarbling
