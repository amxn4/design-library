"use client"

// Effort Slider by Louis Studios.
// 200 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react"

/**
 * EffortSlider: a stepped "Effort" control on a dark card. A brain thumb slides along a
 * segmented track, a pink to violet fill grows behind it, the level word swaps with a staggered
 * blur, and the final level ignites a shimmering pixel "Galaxy" track with a starburst thumb.
 * Self-contained: React only, one canvas for the track, DOM text for the labels.
 */

export interface EffortSliderProps {
  /** Level names from lowest to highest. The last one gets the Galaxy treatment when `galaxy` is on. */
  levels?: string[]
  /** Controlled index into `levels`. Leave undefined to let the slider manage its own value. */
  value?: number
  /** Starting index when uncontrolled. */
  defaultValue?: number
  /** Called with the new index and level name whenever the user changes the value. */
  onChange?: (index: number, level: string) => void
  /** Index of the stop marked with the bar tick and the "Recommended" caption. Use -1 to hide it. */
  recommended?: number
  /** Plays the demo loop (steps up to the top level, holds, returns to the first). Uncontrolled only; stops on first user input. */
  autoplay?: boolean
  /** Length of one autoplay loop in seconds (8 to 12 reads best). */
  loopDuration?: number
  /** Turns the last level into the animated pixel Galaxy state with the flare and starburst thumb. */
  galaxy?: boolean
  /** Heading shown before the level word. */
  title?: string
  /** Caption at the left end of the track. */
  minLabel?: string
  /** Caption at the right end of the track. */
  maxLabel?: string
  /** Caption under the recommended stop. */
  recommendedLabel?: string
  /** Thumb (brain) fill colour. */
  accent?: string
  /** Thumb outline colour. */
  accentDeep?: string
  /** Fill gradient colour at the left end of the track. */
  fillFrom?: string
  /** Fill gradient colour at the right end of the track. */
  fillTo?: string
  /** Colour of the level word while the Galaxy level is active. */
  galaxyText?: string
  /** Palette for the twinkling Galaxy pixels and burst particles. */
  galaxyColors?: string[]
  /** Uniform size multiplier. 1 renders the card at 331 by 198 CSS pixels. */
  scale?: number
  /** Disables pointer and keyboard input. */
  disabled?: boolean
  /** When set, the info icon becomes a button that calls this. */
  onInfoClick?: () => void
  /** Accessible label for the slider. Defaults to `title`. */
  ariaLabel?: string
  /** Extra class on the root element. */
  className?: string
  /** Extra inline style on the root element. */
  style?: React.CSSProperties
}

/* ------------------------------------------------------------------ geometry (card units) */
const W = 331
const H = 198
const M = 64 // canvas overflow margin for the glow and starburst
const TRACK = { x: 13, y: 114.5, w: 305, h: 31, r: 7 }
const THUMB0 = 29.2
const THUMB1 = 305.6
const TICK0 = 33
const TICK1 = 300.5
const CY = 130.9
const GAL_SCALE = 1.22
const H_TOP = 21.2
const W_GAP = 12.2
const LBL_X = 17.4
const LBL_R = 13.4
const LBL_TOP = 77.1
const REC_TOP = 159.2

/* ------------------------------------------------------------------ timing */
// Thumb travel measured from the reference at 60 fps (normalised progress per frame).
const STEP = [0, 0.159, 0.326, 0.47, 0.589, 0.688, 0.766, 0.818, 0.861, 0.895, 0.919, 0.939, 0.953, 0.964, 0.973, 0.979, 0.984, 0.988, 0.991, 0.994, 0.996, 0.998, 0.999, 1]
const stepEase = (t: number) => {
  const f = t * 60
  if (f <= 0) return 0
  if (f >= STEP.length - 1) return 1
  const i = Math.floor(f)
  return STEP[i] + (STEP[i + 1] - STEP[i]) * (f - i)
}
const DEFAULT_LEVELS = ["Low", "Medium", "High", "Extra", "Max", "Galaxy"]
const DEFAULT_GALAXY = ["#9a8ae6", "#e46ec4", "#52bfe8", "#c2b6f4", "#f2eeff", "#5aa2c8"]

/* ------------------------------------------------------------------ colours (plain literals, palette friendly) */
const COLOR = {
  track: "#262626",
  tick: "#ffffff",
  white: "#ffffff",
  shadow: "#000000",
  rayDot: "#a6abbd",
  rayCyan: "#7ccbe8",
  cellMute: "#808096",
  halo: "#2a1a8c",
  bloomWarm: "#ffe2ee",
  bloomCool: "#e6e8ff",
  burstMute: "#c8c8d7",
  glint: "#5046e6",
  galFillA: "#92acff",
  galFillB: "#ba7ef6",
  galLine: "#20117a",
  flareLine: "#f0dcf0",
  sparkle: "#ffffff",
}
// Galaxy haze under the cells, from the track start (0) to the thumb (1), sampled from the reference gaps.
const HAZE_U = [0, 0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.9, 1]
const HAZE = ["#100c22", "#100c22", "#100c22", "#0e0c21", "#1d132d", "#311d41", "#382858", "#3f356f", "#4a4a9c", "#5050a8"]
const REF_TIMES = [0.3, 0.7833, 1.3, 1.8, 2.2667]

/* ------------------------------------------------------------------ galaxy tables (measured, see preview/) */
// Cells: 49 columns on a 6.14 pitch, 5 rows on 6.
const CELL_N = 49
const CELL_X0 = 19.2
const CELL_P = 6.14
const CELL_S = 4.3
const MUTE = 0.55
// Per-column profile against u = position from the track start to the thumb.
const CELL_U = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1]
const CELL_DENS = [0.34, 0.44, 0.4, 0.5, 0.68, 0.8, 0.9, 0.95, 0.97]
const CELL_ENV = [0.27, 0.36, 0.37, 0.43, 0.54, 0.66, 0.84, 1.06, 1.16]
const MIX_PINK = [0.1, 0.14, 0.2, 0.26, 0.28, 0.22, 0.12, 0.08, 0.06]
const MIX_BLUE = [0.4, 0.36, 0.32, 0.28, 0.26, 0.26, 0.24, 0.36, 0.4]
const MIX_WHITE = [0, 0, 0.02, 0.04, 0.06, 0.1, 0.12, 0.14, 0.14]
// Starburst: 14 spokes, first dot at RAY_START, RAY_STEP apart, ending at RAY_END (card units).
const RAY_START = 27
const RAY_STEP = 4.6
const RAY_END = [59, 44, 64, 41, 37, 40, 46, 46, 46, 50, 58, 52, 63, 48]
// Halo around the Galaxy thumb.
const HALO_R = 48
const HALO_U = [0, 0.4, 0.5, 0.56, 0.63, 0.69, 0.75, 0.81, 0.88, 0.94, 1]
const HALO_A = [0.48, 0.44, 0.34, 0.23, 0.2, 0.16, 0.12, 0.075, 0.04, 0.01, 0]
// Flare bloom: radius, radial alpha and the intensity over time since ignition (sampled per frame).
const BLOOM_R = 52
const BLOOM_RU = [0, 0.15, 0.31, 0.385, 0.46, 0.54, 0.615, 0.69, 0.77, 0.85, 0.92, 1]
const BLOOM_A = [0.92, 0.8, 0.52, 0.37, 0.31, 0.26, 0.22, 0.18, 0.125, 0.08, 0.04, 0]
const BLOOM_T = [0, 0.0167, 0.033, 0.05, 0.083, 0.117, 0.15, 0.183, 0.217, 0.25, 0.283, 0.317, 0.35, 0.4]
const BLOOM_I = [0, 1, 0.9, 0.74, 0.68, 0.66, 0.56, 0.5, 0.36, 0.32, 0.18, 0.12, 0.03, 0]
function table(xs: number[], ys: number[], v: number) {
  if (v <= xs[0]) return ys[0]
  for (let i = 1; i < xs.length; i++) {
    if (v <= xs[i]) {
      const f = (v - xs[i - 1]) / (xs[i] - xs[i - 1])
      return ys[i - 1] + (ys[i] - ys[i - 1]) * f
    }
  }
  return ys[ys.length - 1]
}

/* ------------------------------------------------------------------ helpers */
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const easeOutBack = (t: number) => {
  const c = 1.9
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)
}
function hash(a: number, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2246822519) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}
type RGB = [number, number, number]
function hex(c: string): RGB {
  let s = c.trim().replace("#", "")
  if (s.length === 3) s = s.split("").map((x) => x + x).join("")
  const n = parseInt(s.slice(0, 6), 16)
  if (Number.isNaN(n)) return [255, 255, 255]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const rgba = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`

/* ------------------------------------------------------------------ brain glyph */
// Each hemisphere is a union of lobes (fitted to the reference glyph); stroking every part first and
// filling after gives one clean outline around the union.
const LOBES: [number, number, number][] = [
  [-4.536, -10.496, 3.1],
  [-8.161, -4.326, 3.951],
  [-9.746, 3.32, 4.137],
  [-5.966, 10.356, 3.582],
]
const GAP = 1.194
const BRANCH = [-1.106, 4.306, 1.417, 3.387]
let PARTS: Path2D[] | null = null
function brainParts() {
  if (PARTS) return PARTS
  const out: Path2D[] = []
  for (const sx of [-1, 1]) {
    for (const [x, y, r] of LOBES) {
      const p = new Path2D()
      p.arc(sx * x, y, r, 0, Math.PI * 2)
      out.push(p)
    }
    const b = new Path2D()
    b.moveTo(sx * GAP, LOBES[0][1] - LOBES[0][2] * 0.4)
    for (const [x, y] of LOBES) b.lineTo(sx * x, y)
    b.lineTo(sx * GAP, LOBES[3][1] + LOBES[3][2] * 0.7)
    b.closePath()
    out.push(b)
  }
  PARTS = out
  return out
}
function drawBrain(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string | CanvasGradient, line: string, shadow = 0) {
  const parts = brainParts()
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.lineJoin = "round"
  ctx.lineCap = "round"
  ctx.strokeStyle = line
  ctx.lineWidth = 6.44
  if (shadow > 0) {
    ctx.save()
    ctx.shadowColor = rgba(hex(COLOR.shadow), shadow)
    ctx.shadowBlur = 4 * s * (ctx.getTransform().a / s)
    for (const p of parts) ctx.stroke(p)
    ctx.restore()
  }
  for (const p of parts) ctx.stroke(p)
  ctx.fillStyle = fill
  for (const p of parts) ctx.fill(p)
  // centre fissure and the inner branches
  ctx.beginPath()
  ctx.moveTo(0, LOBES[0][1] - 1)
  ctx.lineTo(0, LOBES[3][1] + 1.5)
  ctx.lineWidth = 3.13
  ctx.stroke()
  ctx.beginPath()
  for (const sx of [-1, 1]) {
    ctx.moveTo(0, BRANCH[0])
    ctx.lineTo(sx * BRANCH[1], BRANCH[2])
  }
  ctx.lineWidth = BRANCH[3]
  ctx.stroke()
  ctx.restore()
}

/* ------------------------------------------------------------------ word swap DOM */
type CharAnim = { el: HTMLSpanElement; i: number }
function buildWord(host: HTMLElement, word: string, color: string) {
  const layer = document.createElement("span")
  layer.style.cssText = "position:absolute;left:0;top:0;white-space:pre;display:block;line-height:inherit"
  const chars: CharAnim[] = []
  Array.from(word).forEach((ch, i) => {
    const el = document.createElement("span")
    el.textContent = ch
    el.style.cssText = `display:inline-block;color:${color}`
    layer.appendChild(el)
    chars.push({ el, i })
  })
  host.appendChild(layer)
  return { layer, chars }
}

/* ------------------------------------------------------------------ component */
export function EffortSlider({
  levels = DEFAULT_LEVELS,
  value,
  defaultValue = 0,
  onChange,
  recommended = 1,
  autoplay = true,
  loopDuration = 9,
  galaxy = true,
  title = "Effort",
  minLabel = "Faster",
  maxLabel = "Smarter",
  recommendedLabel = "Recommended",
  accent = "#fd92ba",
  accentDeep = "#621335",
  fillFrom = "#fa82bd",
  fillTo = "#6c65cb",
  galaxyText = "#a2c8ea",
  galaxyColors = DEFAULT_GALAXY,
  scale = 1,
  disabled = false,
  onInfoClick,
  ariaLabel,
  className,
  style,
}: EffortSliderProps) {
  const n = Math.max(2, levels.length)
  const controlled = value !== undefined
  const clampIdx = (i: number) => Math.max(0, Math.min(n - 1, Math.round(i)))
  const [inner, setInner] = React.useState(() => clampIdx(defaultValue))
  const current = controlled ? clampIdx(value as number) : inner
  const [userTook, setUserTook] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)

  const rootRef = React.useRef<HTMLDivElement>(null)
  const shakeRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const wordRef = React.useRef<HTMLSpanElement>(null)
  const sliderRef = React.useRef<HTMLDivElement>(null)

  const props = { levels, n, galaxy, accent, accentDeep, fillFrom, fillTo, galaxyText, galaxyColors, recommended, scale, loopDuration }
  const P = React.useRef(props)
  P.current = props

  // Animation state, all driven by one clock so renders are deterministic.
  const S = React.useRef({
    target: current,
    from: current,
    t0: -1e9,
    speed: 1,
    shown: current, // index whose word is on screen
    wordT0: -1e9,
    galOn: galaxy && current === n - 1,
    galT0: -1e9,
    galOffT0: -1e9,
    demoStart: 0,
    demoIdx: current,
    lastT: 0,
  })

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const f = () => setReduced(mq.matches)
    f()
    mq.addEventListener?.("change", f)
    return () => mq.removeEventListener?.("change", f)
  }, [])

  const now = () => performance.now() / 1000

  // Move the visual state to a new index at clock time t.
  const go = React.useCallback((idx: number, t: number) => {
    const s = S.current
    const p = P.current
    if (idx === s.target) return
    // where the thumb is right now
    const prog = stepEase((t - s.t0) * s.speed)
    const pos = s.from + (s.target - s.from) * prog
    const toGal = p.galaxy && idx === p.n - 1
    s.from = pos
    s.target = idx
    s.t0 = t
    s.speed = toGal ? 1.6 : 1
    s.wordT0 = t + 0.045
    s.shown = idx
    if (toGal && !s.galOn) {
      s.galOn = true
      s.galT0 = t
    } else if (!toGal && s.galOn) {
      s.galOn = false
      s.galOffT0 = t
    }
  }, [])

  // External / internal value changes.
  React.useEffect(() => {
    go(current, S.current.lastT || now())
  }, [current, go])

  const commit = React.useCallback(
    (idx: number) => {
      const i = clampIdx(idx)
      setUserTook(true)
      demoRef.current = false
      go(i, S.current.lastT || now())
      kickRef.current()
      if (!controlled) setInner(i)
      if (i !== current) onChange?.(i, levels[i])
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [controlled, current, onChange, levels, n, go]
  )

  const demo = autoplay && !controlled && !userTook && !reduced
  const demoRef = React.useRef(demo)
  demoRef.current = demo
  const reducedRef = React.useRef(reduced)
  reducedRef.current = reduced
  const kickRef = React.useRef<() => void>(() => {})

  // ------------------------------------------------------------ main loop
  React.useEffect(() => {
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    let raf = 0
    let visible = true
    let pageVisible = typeof document === "undefined" ? true : !document.hidden
    let pausedAt = 0
    const s = S.current
    s.demoStart = now()
    let built = { word: "", color: "", layer: null as HTMLSpanElement | null, chars: [] as CharAnim[] }
    let oldBuilt = { word: "", color: "", layer: null as HTMLSpanElement | null, chars: [] as CharAnim[] }

    const sizeCanvas = () => {
      const p = P.current
      const dpr = Math.min(3, window.devicePixelRatio || 1)
      const cw = Math.round((W + 2 * M) * p.scale * dpr)
      const ch = Math.round((H + 2 * M) * p.scale * dpr)
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw
        canvas.height = ch
      }
      return dpr
    }

    const demoTimes = () => {
      const p = P.current
      if (p.n === 6) return REF_TIMES
      const span = 1.967
      return Array.from({ length: p.n - 1 }, (_, k) => 0.3 + (k * span) / Math.max(1, p.n - 2))
    }

    const frame = () => {
      raf = 0
      if (!visible || !pageVisible) return
      const t = now()
      s.lastT = t
      const p = P.current
      // ---------------- autoplay timeline
      if (demoRef.current) {
        const loop = Math.max(4, p.loopDuration)
        const times = demoTimes()
        const back = Math.min(loop - 1.6, times[times.length - 1] + 4.13)
        const el = t - s.demoStart
        const k = Math.floor(el / loop)
        const L = el - k * loop
        let idx = 0
        let at = s.demoStart + k * loop
        for (let i = 0; i < times.length; i++) if (L >= times[i]) { idx = i + 1; at = s.demoStart + k * loop + times[i] }
        if (L >= back) { idx = 0; at = s.demoStart + k * loop + back }
        if (idx !== s.target) go(idx, at)
      }
      draw(t)
      raf = requestAnimationFrame(frame)
    }

    const draw = (t: number) => {
      const p = P.current
      const red = reducedRef.current
      const dpr = sizeCanvas()
      const sc = p.scale
      const nL = p.n
      // ---------------- thumb position
      const prog = red ? 1 : stepEase((t - s.t0) * s.speed)
      const pos = s.from + (s.target - s.from) * prog
      const tx = THUMB0 + (pos / (nL - 1)) * (THUMB1 - THUMB0)
      // ---------------- galaxy envelope
      const gt = t - s.galT0
      let g: number
      if (s.galOn) g = red ? 1 : smooth(0, 0.035, gt)
      else g = red ? 0 : 1 - smooth(0, 0.28, t - s.galOffT0)
      if (!p.galaxy) g = 0
      const fresh = s.galOn && !red ? gt : 99 // time since ignition
      // ---------------- shake
      let dx = 0, dy = 0
      if (fresh < 0.15) {
        const SH = [[0, 0], [1.5, 1.5], [-1, 0.5], [2, -2], [1, 0.5], [0.8, 0], [0.6, 0.2], [0.4, 0.4], [0.2, 0], [0, 0]]
        const f = fresh * 60
        const i = Math.min(SH.length - 2, Math.floor(f))
        const u = f - i
        dx = SH[i][0] + (SH[i + 1][0] - SH[i][0]) * u
        dy = SH[i][1] + (SH[i + 1][1] - SH[i][1]) * u
      }
      if (shakeRef.current) shakeRef.current.style.transform = dx || dy ? `translate(${dx * sc}px,${dy * sc}px)` : ""

      // ---------------- canvas
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const k = dpr * sc
      ctx.setTransform(k, 0, 0, k, M * k, M * k)
      const cols = p.galaxyColors.length ? p.galaxyColors.map(hex) : DEFAULT_GALAXY.map(hex)
      const thumbS = 1 + (GAL_SCALE - 1) * (s.galOn ? (red ? 1 : clamp(easeOutBack(clamp(gt / 0.11)), 0, 1.15)) : g)

      // rays (behind the track): 14 dotted spokes measured from the reference
      if (g > 0.001) {
        const rayIn = s.galOn ? (red ? 1 : smooth(0.03, 0.16, gt)) : g
        const a0 = rayIn * (s.galOn ? 1 : g)
        if (a0 > 0.01) {
          const grow = thumbS / GAL_SCALE
          for (let r = 0; r < RAY_END.length; r++) {
            const ang = ((4 + r * (360 / RAY_END.length)) * Math.PI) / 180
            const end = RAY_END[r] * grow
            const base = hex(r === 3 || r === 10 ? COLOR.rayCyan : COLOR.rayDot)
            const ca = Math.cos(ang), sa = Math.sin(ang)
            const r0 = RAY_START * grow
            for (let d = 0; r0 + d * RAY_STEP <= end + 0.1; d++) {
              const rr = r0 + d * RAY_STEP
              const q = (rr - r0) / Math.max(1, end - r0)
              const tw = red ? 1 : 0.82 + 0.18 * Math.sin(t * 2.6 + d * 1.1 + r * 2.3)
              const sz = 2.1 - 0.7 * q
              ctx.fillStyle = rgba(base, a0 * tw * (0.95 - 0.62 * q))
              ctx.fillRect(tx + ca * rr - sz / 2, CY + sa * rr - sz / 2, sz, sz)
            }
          }
        }
      }

      // flare envelope, used by the bloom and the cell wash
      const flareI = fresh < 0.45 ? table(BLOOM_T, BLOOM_I, fresh) : 0

      // track base
      ctx.save()
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(TRACK.x, TRACK.y, TRACK.w, TRACK.h, TRACK.r) : ctx.rect(TRACK.x, TRACK.y, TRACK.w, TRACK.h)
      ctx.fillStyle = COLOR.track
      ctx.fill()
      ctx.clip()

      // pink to violet fill
      const fw = tx - TRACK.x
      if (fw > 0.5 && g < 0.999) {
        const c0 = hex(p.fillFrom), c1 = hex(p.fillTo)
        const AK = [0.046, 0.165, 0.31, 0.475, 0.645, 0.86]
        const gr = ctx.createLinearGradient(TRACK.x, 0, tx, 0)
        for (let i = 0; i <= 10; i++) {
          const xr = i / 10
          const xa = (TRACK.x + xr * fw - TRACK.x) / TRACK.w
          const f = xr * 5
          const j = Math.min(4, Math.floor(f))
          const al = AK[j] + (AK[j + 1] - AK[j]) * (f - j)
          gr.addColorStop(xr, rgba(mix(c0, c1, clamp(xa)), al * (1 - g) * smooth(15, 26, fw)))
        }
        ctx.fillStyle = gr
        ctx.fillRect(TRACK.x, TRACK.y, fw, TRACK.h)
      }

      // galaxy pixels over a continuous haze
      if (g > 0.001) {
        const span = Math.max(20, tx - TRACK.x)
        const hz = ctx.createLinearGradient(TRACK.x, 0, TRACK.x + span, 0)
        HAZE_U.forEach((u, i) => hz.addColorStop(u, rgba(hex(HAZE[i]), g)))
        ctx.fillStyle = hz
        ctx.fillRect(TRACK.x, TRACK.y, Math.min(TRACK.w, span + 6), TRACK.h)
        const hazeRGB = HAZE.map(hex)
        const hazeAt = (u: number): RGB => [0, 1, 2].map((ch) => table(HAZE_U, hazeRGB.map((h) => h[ch]), u)) as RGB
        const mute = hex(COLOR.cellMute)
        const wht = hex(COLOR.white)
        const tt = red ? 0 : t
        const def = cols.length === 6
        for (let c = 0; c < CELL_N; c++) {
          const ccx = CELL_X0 + c * CELL_P
          if (ccx > tx + 4) break
          const u = clamp((ccx - TRACK.x) / span)
          const dens = table(CELL_U, CELL_DENS, u)
          const env = table(CELL_U, CELL_ENV, u)
          const wP = table(CELL_U, MIX_PINK, u), wB = table(CELL_U, MIX_BLUE, u), wW = table(CELL_U, MIX_WHITE, u)
          for (let r = 0; r < 5; r++) {
            const id = c * 5 + r
            const per = 0.8 + 2.8 * hash(id, 1)
            const ph = hash(id, 2) * per
            const e = (tt + ph) / per
            const ep = Math.floor(e)
            const into = (e - ep) * per
            const st = (q: number) => {
              const on = hash(id, q, 3) < dens ? 1 : 0
              const hv = hash(id, q, 4)
              let ci: number
              if (def) {
                // default palette: 0/3 violet-lavender, 1 pink, 2/5 blue, 4 white
                const k2 = hash(id, q, 6)
                ci = hv < wP ? 1 : hv < wP + wB ? (k2 < 0.55 ? 2 : 5) : hv < wP + wB + wW ? 4 : k2 < 0.5 ? 0 : 3
              } else ci = Math.min(cols.length - 1, Math.floor(hv * cols.length))
              const br = 0.4 + 0.78 * hash(id, q, 5)
              return { on, col: cols[ci], br }
            }
            const A = st(ep)
            const B = st(ep - 1)
            const m = red ? 1 : smooth(0, 0.06, into)
            const onv = B.on + (A.on - B.on) * m
            if (onv < 0.02) continue
            const col = mix(B.col, A.col, m)
            const br = (B.br + (A.br - B.br) * m) * env * onv
            const muted = mix(col, mute, MUTE * (1 - smooth(0.25, 0.65, u)))
            let rgb = mix(hazeAt(u), muted, clamp(br))
            const y = TRACK.y + 1.5 + r * 6
            let w = CELL_S, x0 = ccx - CELL_S / 2, al = g
            if (flareI > 0.01) {
              // the bloom washes and smears the cells under it
              // early frames also carry a horizontal smear across the right half (the jump's motion blur)
              const dd = Math.hypot((ccx - tx) / 1.6, y + 2 - CY) / BLOOM_R
              const early = 1 - smooth(0.02, 0.075, fresh)
              const bw = clamp(flareI * table(BLOOM_RU, BLOOM_A, dd) * 1.4)
              const sm = early * smooth(-150, -20, ccx - tx) * (1 - smooth(-20, 10, ccx - tx))
              rgb = mix(rgb, wht, clamp(bw * 0.7 + sm * 0.25))
              w = CELL_S + 3.2 * sm + 1.6 * bw
              x0 = ccx - w / 2 - sm
              al = g * (1 - 0.4 * clamp(bw + sm * 0.5))
            }
            ctx.fillStyle = rgba(rgb, al)
            if (ctx.roundRect) {
              ctx.beginPath()
              ctx.roundRect(x0, y - 0.2, w, CELL_S, 1)
              ctx.fill()
            } else ctx.fillRect(x0, y - 0.2, w, CELL_S)
          }
        }
      }

      // ticks and the recommended bar
      for (let i = 0; i < nL; i++) {
        const x = TICK0 + (i / (nL - 1)) * (TICK1 - TICK0)
        if (i === p.recommended) {
          ctx.fillStyle = rgba(hex(COLOR.tick), 0.26 * (1 - g) + 0.2 * g)
          ctx.beginPath()
          ctx.roundRect ? ctx.roundRect(x - 2, CY - 7.9, 4, 15.2, 2) : ctx.rect(x - 2, CY - 7.9, 4, 15.2)
          ctx.fill()
        } else if (g < 0.999) {
          ctx.fillStyle = rgba(hex(COLOR.tick), 0.2 * (1 - g))
          ctx.beginPath()
          ctx.arc(x, CY - 0.4, 2.05, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()

      // galaxy halo
      if (g > 0.001) {
        const halo = hex(COLOR.halo)
        const hg = ctx.createRadialGradient(tx, CY, 0, tx, CY, HALO_R)
        HALO_U.forEach((u, i) => hg.addColorStop(u, rgba(halo, HALO_A[i] * g)))
        ctx.fillStyle = hg
        ctx.beginPath()
        ctx.arc(tx, CY, HALO_R, 0, Math.PI * 2)
        ctx.fill()
      }
      // the white bloom and the pixel burst
      if (fresh < 0.9) {
        if (flareI > 0.002) {
          const bc = mix(hex(COLOR.bloomWarm), hex(COLOR.bloomCool), smooth(0.01, 0.06, fresh))
          const fg = ctx.createRadialGradient(tx, CY, 0, tx, CY, BLOOM_R)
          BLOOM_RU.forEach((u, i) => fg.addColorStop(u, rgba(bc, BLOOM_A[i] * flareI)))
          ctx.fillStyle = fg
          ctx.beginPath()
          ctx.arc(tx, CY, BLOOM_R, 0, Math.PI * 2)
          ctx.fill()
        }
        const bm = hex(COLOR.burstMute), wh = hex(COLOR.white)
        for (let i = 0; i < 72; i++) {
          const life = 0.36 + hash(i, 21) * 0.22
          const lt = fresh - hash(i, 22) * 0.05
          if (lt < 0 || lt > life) continue
          const ang = hash(i, 23) * Math.PI * 2
          const r0 = 15 + hash(i, 24) * 4
          const r1 = 24 + hash(i, 25) * 26
          const q = 1 - Math.pow(1 - lt / life, 2.4)
          const rr = r0 + (r1 - r0) * q
          const a = smooth(0, 0.03, lt) * (1 - smooth(life * 0.45, life, lt)) * (0.6 + 0.4 * Math.sin(lt * 50 + i))
          const col = mix(i % 5 === 0 ? wh : cols[i % cols.length], bm, 0.45)
          const sz = 1.8 + hash(i, 26) * 1.4
          ctx.fillStyle = rgba(col, clamp(a))
          ctx.fillRect(tx + Math.cos(ang) * rr * 1.08 - sz / 2, CY + Math.sin(ang) * rr - sz / 2, sz, sz)
        }
      }

      // thumb
      const pink = hex(p.accent), deep = hex(p.accentDeep)
      const gm = s.galOn ? (red ? 1 : smooth(0.015, 0.06, gt)) : g
      const wm = 0.8 * Math.pow(flareI, 2.5)
      const gA = hex(COLOR.galFillA), gB = hex(COLOR.galFillB), gLine = hex(COLOR.galLine), wh2 = hex(COLOR.white)
      const lineC = mix(mix(deep, gLine, gm), hex(COLOR.flareLine), wm * 0.75)
      let fill: string | CanvasGradient
      if (gm < 0.001 && wm < 0.001) fill = rgba(pink)
      else {
        const gg = ctx.createLinearGradient(-11, -9, 10, 7) // brain-local space
        gg.addColorStop(0, rgba(mix(mix(pink, gA, gm), wh2, wm)))
        gg.addColorStop(1, rgba(mix(mix(pink, gB, gm), wh2, wm)))
        fill = gg
      }
      drawBrain(ctx, tx, CY, thumbS, fill, rgba(lineC), 0.45 * (1 - gm))

      // sparkles inside the galaxy brain, plus the edge glints during the flare
      if (gm > 0.3) {
        const tt = red ? 0 : t
        for (let i = 0; i < 5; i++) {
          const per = 0.11 + hash(i, 31) * 0.16
          const e = (tt + hash(i, 32) * per) / per
          const ep = Math.floor(e)
          const ph = e - ep
          const lobe = LOBES[Math.floor(hash(i, ep, 33) * 4)]
          const sx = hash(i, ep, 34) > 0.5 ? 1 : -1
          const ox = (hash(i, ep, 35) - 0.5) * lobe[2] * 1.1
          const oy = (hash(i, ep, 36) - 0.5) * lobe[2] * 1.1
          const a = Math.sin(Math.PI * ph) * gm
          ctx.fillStyle = rgba(hex(COLOR.sparkle), +a.toFixed(3))
          const x = tx + (sx * lobe[0] + ox) * thumbS
          const y = CY + (lobe[1] + oy) * thumbS
          ctx.fillRect(x - 1, y - 1, 2, 2)
        }
      }
      if (fresh < 0.12) {
        const a = 1 - smooth(0.04, 0.12, fresh)
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + hash(i, 41) * 0.3
          const rr = 13.5 * thumbS
          ctx.fillStyle = rgba(i % 3 === 0 ? hex(COLOR.glint) : cols[(i * 3) % cols.length], a)
          ctx.fillRect(tx + Math.cos(ang) * rr - 1.2, CY + Math.sin(ang) * rr * 1.05 - 1.2, 2.4, 2.4)
        }
      }

      // ---------------- word swap
      const host = wordRef.current
      if (host) {
        const word = p.levels[s.shown] ?? ""
        const isGal = p.galaxy && s.shown === p.n - 1
        const color = isGal ? p.galaxyText : "#fafafa"
        if (built.word !== word || built.color !== color) {
          if (oldBuilt.layer) oldBuilt.layer.remove()
          oldBuilt = built
          const b = buildWord(host, word, color)
          built = { word, color, layer: b.layer, chars: b.chars }
          host.setAttribute("data-w", word)
        }
        const wt = red ? 99 : t - s.wordT0
        for (const c of oldBuilt.chars) {
          const q = clamp((wt - c.i * 0.008) / 0.09)
          const e = q * q
          c.el.style.opacity = String(1 - q)
          c.el.style.transform = `translateY(${(-3 * e * sc).toFixed(2)}px)`
          c.el.style.filter = q > 0 ? `blur(${(3.2 * q * sc).toFixed(2)}px)` : ""
        }
        if (oldBuilt.layer && wt > 0.09 + oldBuilt.chars.length * 0.008 + 0.05) {
          oldBuilt.layer.remove()
          oldBuilt = { word: "", color: "", layer: null, chars: [] }
        }
        for (const c of built.chars) {
          const q = clamp((wt - c.i * 0.011) / 0.135)
          const e = 1 - Math.pow(1 - q, 1.6)
          c.el.style.opacity = String(clamp(q * 2.4) * (0.6 + 0.4 * e))
          c.el.style.transform = q < 1 ? `translateY(${(4.5 * (1 - e) * sc).toFixed(2)}px)` : ""
          c.el.style.filter = q < 1 ? `blur(${(3.8 * Math.pow(1 - q, 1.3) * sc).toFixed(2)}px)` : ""
          c.el.style.willChange = q < 1 ? "transform, filter, opacity" : ""
        }
      }
    }

    const kick = () => {
      if (!raf && visible && pageVisible) raf = requestAnimationFrame(frame)
    }
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((es) => {
            const v = es.some((e) => e.isIntersecting)
            if (v === visible) return
            visible = v
            if (!v) pausedAt = now()
            else {
              if (pausedAt) s.demoStart += now() - pausedAt
              pausedAt = 0
              kick()
            }
          })
        : null
    io?.observe(root)
    const onVis = () => {
      const v = !document.hidden
      if (v === pageVisible) return
      pageVisible = v
      if (!v) pausedAt = now()
      else {
        if (pausedAt) s.demoStart += now() - pausedAt
        pausedAt = 0
        kick()
      }
    }
    document.addEventListener("visibilitychange", onVis)
    kickRef.current = kick
    kick()
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      kickRef.current = () => {}
      built.layer?.remove()
      oldBuilt.layer?.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    if (demo) S.current.demoStart = now()
    kickRef.current()
  }, [demo])
  React.useEffect(() => kickRef.current(), [scale, reduced])

  // ------------------------------------------------------------ input
  const idxFromX = (clientX: number) => {
    const el = sliderRef.current
    if (!el) return current
    const r = el.getBoundingClientRect()
    const u = (clientX - r.left) / r.width // slider box spans the track
    const x = u * TRACK.w + TRACK.x
    return clampIdx(((x - THUMB0) / (THUMB1 - THUMB0)) * (n - 1))
  }
  const dragging = React.useRef(false)
  const viaPointer = React.useRef(false)
  const [focusVis, setFocusVis] = React.useState(false)
  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled) return
    dragging.current = true
    viaPointer.current = true
    setFocusVis(false)
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
    sliderRef.current?.focus({ preventScroll: true })
    commit(idxFromX(e.clientX))
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current || disabled) return
    const i = idxFromX(e.clientX)
    if (i !== current) commit(i)
  }
  const onPointerUp = () => {
    dragging.current = false
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    let i = current
    if (e.key === "ArrowRight" || e.key === "ArrowUp") i++
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") i--
    else if (e.key === "Home") i = 0
    else if (e.key === "End") i = n - 1
    else if (e.key === "PageUp") i += 2
    else if (e.key === "PageDown") i -= 2
    else return
    e.preventDefault()
    setFocusVis(true)
    commit(i)
  }

  const u = (v: number) => v * scale
  const font = '"SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, Roboto, "Helvetica Neue", Arial, sans-serif'
  const recX = recommended >= 0 && recommended < n ? TICK0 + (recommended / (n - 1)) * (TICK1 - TICK0) + 14 : -1
  const InfoTag: any = onInfoClick ? "button" : "span"

  return (
    <div
      ref={rootRef}
      className={className}
      style={{ position: "relative", width: u(W), height: u(H), fontFamily: font, userSelect: "none", WebkitUserSelect: "none", WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale", opacity: disabled ? 0.55 : 1, ...style }}
    >
      <div ref={shakeRef} style={{ position: "absolute", inset: 0 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: u(11),
            background: "#171717",
            boxShadow: `0 0 0 ${u(1)}px #272727 inset, 0 ${u(6)}px ${u(20)}px rgba(0,0,0,0.3), 0 ${u(1)}px ${u(3)}px rgba(0,0,0,0.25)`,
          }}
        />
        <canvas
          ref={canvasRef}
          aria-hidden
          style={{ position: "absolute", left: u(-M), top: u(-M), width: u(W + 2 * M), height: u(H + 2 * M), pointerEvents: "none" }}
        />
        {/* header */}
        <div aria-hidden style={{ position: "absolute", left: u(17.2), top: u(H_TOP), height: u(24), display: "flex", alignItems: "flex-start", fontSize: u(20), lineHeight: `${u(24)}px`, letterSpacing: 0, whiteSpace: "pre" }}>
          <span style={{ color: "#818181", display: "block", height: u(24) }}>{title}</span>
          <span ref={wordRef} style={{ position: "relative", display: "block", marginLeft: u(W_GAP), height: u(24), minWidth: u(80) }} />
        </div>
        <InfoTag
          {...(onInfoClick ? { type: "button", onClick: onInfoClick, "aria-label": "About " + title } : { "aria-hidden": true })}
          style={{ position: "absolute", left: u(306 - 11), top: u(32 - 11), width: u(22), height: u(22), padding: 0, margin: 0, border: 0, background: "none", cursor: onInfoClick ? "pointer" : "default", display: "block" }}
        >
          <svg width={u(22)} height={u(22)} viewBox="0 0 22 22" style={{ display: "block" }}>
            <circle cx="11" cy="11" r="8.3" fill="none" stroke="#7d7d7d" strokeWidth="1.5" />
            <path d="M8.75 9.1a2.3 2.3 0 0 1 4.47.6c0 1.5-2.2 1.9-2.2 3.2" fill="none" stroke="#7d7d7d" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="11.02" cy="15.25" r="0.95" fill="#7d7d7d" />
          </svg>
        </InfoTag>
        {/* end labels */}
        <div aria-hidden style={{ position: "absolute", left: u(LBL_X), right: u(LBL_R), top: u(LBL_TOP), display: "flex", justifyContent: "space-between", fontSize: u(17.5), letterSpacing: u(0.45), lineHeight: `${u(20)}px`, color: "#787878", whiteSpace: "pre" }}>
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
        {/* slider hit area */}
        <div
          ref={sliderRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel ?? title}
          aria-valuemin={0}
          aria-valuemax={n - 1}
          aria-valuenow={current}
          aria-valuetext={levels[current]}
          aria-orientation="horizontal"
          aria-disabled={disabled || undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          onFocus={(e) => {
            if (!viaPointer.current) setFocusVis((e.target as HTMLElement).matches?.(":focus-visible") ?? true)
          }}
          onBlur={() => {
            viaPointer.current = false
            setFocusVis(false)
          }}
          style={{
            position: "absolute",
            left: u(TRACK.x),
            top: u(TRACK.y - 8),
            width: u(TRACK.w),
            height: u(TRACK.h + 16),
            cursor: disabled ? "default" : "pointer",
            touchAction: "none",
            outline: "none",
            borderRadius: u(TRACK.r + 3),
            boxShadow: focusVis ? `0 0 0 ${u(2)}px rgba(140,112,216,0.85)` : "none",
          }}
        />
        {recX >= 0 && (
          <div aria-hidden style={{ position: "absolute", left: u(recX), top: u(REC_TOP), transform: "translateX(-50%)", fontSize: u(17.5), letterSpacing: u(0.45), lineHeight: `${u(20)}px`, color: "#838383", whiteSpace: "pre" }}>
            {recommendedLabel}
          </div>
        )}
      </div>
    </div>
  )
}

export default EffortSlider
