"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface HourglassLoaderProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Progress 0–100. Omit it for an indeterminate wait: the glass drains, turns over, and keeps going. */
  value?: number
  /** Sand flows while true. Pause to hold a frame (the demo rests paused so the cover is deterministic). */
  running?: boolean
  /** Seconds for the top bulb to empty: one full turn when indeterminate, the slowest 0 → 100 when determinate. */
  duration?: number
  /** Rendered size in CSS pixels (the drawing is square). */
  size?: number
  /** Sand color. A physical color by default (≥ 3:1 on white); pass `"currentColor"` or a token to follow the theme. */
  sandColor?: string
  /** Glass and frame color. Defaults to the text color, so it follows the theme. */
  glassColor?: string
  /** Grain scale: 1 is fine sand, 2 is coarse. */
  grain?: number
  /** Accessible name. Determinate values are exposed through `aria-valuenow`. */
  label?: string
  /** Called each time an indeterminate glass turns over, with the turn count. */
  onTurn?: (turns: number) => void
}

const MAX_DPR = 2
const TAU = Math.PI * 2
const TURN_MS = 720
const SETTLE_MS = 900
/** The funnel and the crest form as the flow starts and relax as it stops, over this long. */
const FLOW_MS = 250

/** Half-width of a bulb at height `t` from the neck (0) to the plate (1). Narrow at the neck, round shoulders. */
const bulb = (t: number, neck: number, wide: number) =>
  neck + (wide - neck) * Math.pow(Math.sin((Math.PI / 2) * Math.min(1, Math.max(0, t))), 0.8)

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

interface Geometry {
  size: number
  cx: number
  cy: number
  plate: number
  plateWidth: number
  wide: number
  neck: number
  top: number
  bottom: number
  /** Cumulative sand area from the neck outwards, per bulb, sampled at `levels` heights. */
  levels: number[]
  areas: number[]
}

function measure(size: number): Geometry {
  const plate = size * 0.058
  const top = plate + size * 0.02
  const bottom = size - plate - size * 0.02
  const cy = size / 2
  const wide = size * 0.31
  const neck = size * 0.032
  const half = cy - top
  const steps = 160
  const levels: number[] = []
  const areas: number[] = []
  let area = 0
  for (let i = 0; i <= steps; i++) {
    const h = (half * i) / steps
    levels.push(h)
    areas.push(area)
    area += 2 * bulb((h + half / steps / 2) / half, neck, wide) * (half / steps)
  }
  return {
    size,
    cx: size / 2,
    cy,
    plate,
    plateWidth: size * 0.74,
    wide,
    neck,
    top,
    bottom,
    levels,
    areas,
  }
}

/** Height above the neck that holds `fraction` of a bulb's sand. */
function heightFor(g: Geometry, fraction: number) {
  const total = g.areas[g.areas.length - 1] ?? 1
  const want = Math.min(1, Math.max(0, fraction)) * total
  let lo = 0
  let hi = g.areas.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if ((g.areas[mid] ?? 0) < want) lo = mid + 1
    else hi = mid
  }
  const i = Math.max(1, lo)
  const a0 = g.areas[i - 1] ?? 0
  const a1 = g.areas[i] ?? a0 + 1
  const l0 = g.levels[i - 1] ?? 0
  const l1 = g.levels[i] ?? l0
  const k = a1 > a0 ? (want - a0) / (a1 - a0) : 0
  return l0 + (l1 - l0) * k
}

/** What outlives the loop (it restarts on a `size` change): the level, the turn count, a turn in progress. */
interface SandState {
  fill: number | null
  turns: number
  turnStart: number
}

/**
 * Hourglass Loader — a progress indicator that is a real hourglass. Sand drains from the top bulb
 * through a grain stream into a growing mound below; with `value` the level is the progress, without
 * it the glass empties over `duration` seconds, turns over, and keeps going until you stop it. One
 * canvas, no dependencies, `role="progressbar"`, rAF only while something moves, still under reduced
 * motion.
 */
export function HourglassLoader({
  value,
  running = true,
  duration = 6,
  size = 96,
  sandColor = "oklch(0.66 0.11 75)",
  glassColor,
  grain = 1,
  label = "Loading",
  onTurn,
  className,
  style,
  ref,
  ...rest
}: HourglassLoaderProps) {
  const hostRef = React.useRef(null as HTMLDivElement | null)
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)
  const wakeRef = React.useRef(() => {})
  const sand = React.useRef({ fill: null, turns: 0, turnStart: 0 } as SandState)
  const determinate = typeof value === "number" && Number.isFinite(value)
  const percent = determinate ? Math.min(100, Math.max(0, value)) : 0
  const target = determinate ? 1 - percent / 100 : 0

  // The loop reads props through this ref so knob changes apply live without restarting it.
  const opts = React.useRef({ running, duration, determinate, target, sandColor, grain, onTurn })
  React.useLayoutEffect(() => {
    opts.current = { running, duration, determinate, target, sandColor, grain, onTurn }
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
    const g = measure(size)
    const st = sand.current
    let dpr = 1
    let raf = 0
    let onScreen = true
    let pageVisible = !document.hidden
    let visible = true
    let last = performance.now()
    /** Fraction of the sand still in the top bulb. */
    let fill = st.fill ?? (opts.current.determinate ? opts.current.target : 1)
    let flowing = false
    /** 0 = surface at rest, 1 = funnel and crest fully formed. Eased over FLOW_MS, never snapped. */
    let flow = 0
    let settle = 0 // ms into the mound settling after a turn
    let streamPhase = 0
    let glass = ""
    let turnTimer = 0
    let turnTimerEvery = 0
    let dprQuery = null as MediaQueryList | null

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = Math.round(size * dpr)
      canvas.height = Math.round(size * dpr)
      canvas.style.width = `${size}px`
      canvas.style.height = `${size}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      glass = getComputedStyle(canvas).color
    }

    /** Outline of one bulb as a path, from the plate on one side round the neck to the plate on the other. */
    const bulbPath = (upper: boolean) => {
      const sign = upper ? -1 : 1
      const half = g.cy - g.top
      ctx.beginPath()
      const n = 40
      for (let i = 0; i <= n; i++) {
        const t = 1 - i / n
        const x = g.cx - bulb(t, g.neck, g.wide)
        ctx.lineTo(x, g.cy + sign * t * half)
      }
      for (let i = 0; i <= n; i++) {
        const t = i / n
        const x = g.cx + bulb(t, g.neck, g.wide)
        ctx.lineTo(x, g.cy + sign * t * half)
      }
      ctx.closePath()
    }

    const drawTopSand = (fraction: number, dip: number) => {
      if (fraction <= 0.002) return
      const half = g.cy - g.top
      const h = heightFor(g, fraction)
      const level = g.cy - h
      const w = bulb(h / half, g.neck, g.wide)
      ctx.beginPath()
      // The surface, with a funnel over the neck while sand is flowing.
      const n = 24
      for (let i = 0; i <= n; i++) {
        const x = -w + (2 * w * i) / n
        const u = Math.abs(x) / Math.max(1, w)
        const y = level + dip * Math.pow(1 - u, 2) * Math.min(1, h / (g.wide * 0.6))
        ctx.lineTo(g.cx + x, y)
      }
      // Down the right wall to the neck, across, and up the left wall.
      const steps = 20
      for (let i = steps; i >= 0; i--) {
        const t = (h / half) * (i / steps)
        ctx.lineTo(g.cx + bulb(t, g.neck, g.wide), g.cy - t * half)
      }
      for (let i = 0; i <= steps; i++) {
        const t = (h / half) * (i / steps)
        ctx.lineTo(g.cx - bulb(t, g.neck, g.wide), g.cy - t * half)
      }
      ctx.closePath()
      ctx.fill()
    }

    const drawBottomSand = (fraction: number, peak: number) => {
      if (fraction <= 0.002) return g.bottom - g.size * 0.02
      const half = g.bottom - g.cy
      // The heap fills from the plate up; what is empty is the part nearest the neck.
      const empty = heightFor(g, 1 - fraction)
      const ts = empty / half
      const level = g.cy + empty
      const w = bulb(ts, g.neck, g.wide)
      const cap = Math.max(0, level - g.cy - g.size * 0.02)
      const rise = Math.min(peak, cap)
      ctx.beginPath()
      const steps = 20
      // Left wall from the plate up to the surface.
      for (let i = 0; i <= steps; i++) {
        const t = 1 - (1 - ts) * (i / steps)
        ctx.lineTo(g.cx - bulb(t, g.neck, g.wide), g.cy + t * half)
      }
      // The heap: a crest under the stream with the angle of repose.
      const n = 28
      for (let i = 0; i <= n; i++) {
        const x = -w + (2 * w * i) / n
        const u = x / Math.max(1, w * 0.5)
        ctx.lineTo(g.cx + x, level - rise * Math.exp(-u * u))
      }
      // Right wall from the surface back down to the plate.
      for (let i = 0; i <= steps; i++) {
        const t = ts + (1 - ts) * (i / steps)
        ctx.lineTo(g.cx + bulb(t, g.neck, g.wide), g.cy + t * half)
      }
      ctx.closePath()
      ctx.fill()
      return level - rise
    }

    const drawStream = (toY: number, phase: number, moving: boolean) => {
      const gr = Math.max(0.6, opts.current.grain) * (g.size / 96)
      const x = g.cx
      const y0 = g.cy - g.size * 0.005
      if (toY <= y0 + 2) return
      ctx.strokeStyle = opts.current.sandColor
      ctx.globalAlpha = 0.55
      ctx.lineWidth = Math.max(1, gr * 1.1)
      ctx.beginPath()
      ctx.moveTo(x, y0)
      ctx.lineTo(x, toY)
      ctx.stroke()
      ctx.globalAlpha = 1
      ctx.fillStyle = opts.current.sandColor
      const spacing = gr * 4.2
      const offset = moving ? phase % spacing : 0
      for (let y = y0 + offset; y < toY; y += spacing) {
        const wobble = Math.sin(y * 0.9 + phase * 0.05) * gr * 0.35
        ctx.beginPath()
        ctx.arc(x + wobble, y, gr * 0.9, 0, TAU)
        ctx.fill()
      }
      // A couple of grains bouncing off the heap.
      if (moving) {
        for (let k = 0; k < 3; k++) {
          const p = (phase * 0.02 + k * 0.37) % 1
          const dx = (k - 1) * gr * 4 * p
          const dy = -gr * 6 * Math.sin(Math.PI * p)
          ctx.globalAlpha = 1 - p
          ctx.beginPath()
          ctx.arc(x + dx, toY + dy, gr * 0.8, 0, TAU)
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }
    }

    const draw = () => {
      const o = opts.current
      ctx.clearRect(0, 0, g.size, g.size)

      // Glass: a side-lit body — thicker-looking at the walls, clear in the middle — plus a
      // hairline and a highlight down the left of each bulb (drawn after the sand).
      ctx.save()
      ctx.fillStyle = glass
      // A canvas gradient cannot vary the alpha of an arbitrary color string, so the wall shading is
      // two washes: a faint fill everywhere, and a stronger band clipped along each wall.
      ctx.globalAlpha = 0.03
      bulbPath(true)
      ctx.fill()
      bulbPath(false)
      ctx.fill()
      ctx.globalAlpha = 0.07
      for (const upper of [true, false]) {
        ctx.save()
        bulbPath(upper)
        ctx.clip()
        const wall = Math.max(2, g.size * 0.045)
        ctx.beginPath()
        ctx.rect(g.cx - g.wide - 1, 0, wall, g.size)
        ctx.rect(g.cx + g.wide - wall + 1, 0, wall, g.size)
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()

      // Sand. The funnel and the crest deepen with the flow and relax when it stops.
      const f = easeInOut(flow)
      const dip = g.size * (0.015 + 0.045 * f)
      const peak = g.size * (0.028 + 0.027 * f)
      const settling = settle > 0 ? 1 - easeInOut(Math.min(1, settle / SETTLE_MS)) : 0
      ctx.fillStyle = o.sandColor
      drawTopSand(fill, dip * (1 - settling) + g.size * 0.05 * settling)
      const heapTop = drawBottomSand(1 - fill, peak)
      // The stream is drawn whenever there is sand on both sides of the neck; its grains move only
      // while the level moves. So a paused or parked glass keeps its column of sand, a full or an
      // empty one has none.
      if (st.turnStart === 0 && fill > 0.002 && fill < 0.998) {
        drawStream(heapTop, streamPhase, flowing && !reduce.matches)
      }
      // Depth on the sand: darker toward the walls and the bottom of each mound, painted only where
      // sand already is.
      ctx.save()
      ctx.globalCompositeOperation = "source-atop"
      const shade = ctx.createLinearGradient(g.cx - g.wide, 0, g.cx + g.wide, 0)
      shade.addColorStop(0, "rgba(0,0,0,0.16)")
      shade.addColorStop(0.3, "rgba(0,0,0,0)")
      shade.addColorStop(0.7, "rgba(0,0,0,0.02)")
      shade.addColorStop(1, "rgba(0,0,0,0.2)")
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, g.size, g.size)
      const bottomShade = ctx.createLinearGradient(0, g.cy, 0, g.bottom)
      bottomShade.addColorStop(0, "rgba(0,0,0,0)")
      bottomShade.addColorStop(1, "rgba(0,0,0,0.12)")
      ctx.fillStyle = bottomShade
      ctx.fillRect(0, g.cy, g.size, g.bottom - g.cy)
      ctx.restore()

      // Glass outline and highlights.
      ctx.save()
      ctx.strokeStyle = glass
      ctx.lineWidth = Math.max(1, g.size / 90)
      ctx.globalAlpha = 0.5
      bulbPath(true)
      ctx.stroke()
      bulbPath(false)
      ctx.stroke()
      ctx.globalAlpha = 0.28
      ctx.lineWidth = Math.max(1, g.size / 120)
      const half = g.cy - g.top
      ctx.beginPath()
      for (let i = 2; i <= 14; i++) {
        const t = i / 16
        ctx.lineTo(g.cx - bulb(t, g.neck, g.wide) * 0.78, g.cy - t * half)
      }
      ctx.stroke()
      ctx.beginPath()
      for (let i = 2; i <= 14; i++) {
        const t = i / 16
        ctx.lineTo(g.cx - bulb(t, g.neck, g.wide) * 0.78, g.cy + t * half)
      }
      ctx.stroke()
      ctx.restore()

      // Frame: two plates and two slim posts, with a lit edge so they read as turned wood or brass.
      ctx.save()
      ctx.fillStyle = glass
      const r = g.plate * 0.35
      const px = g.cx - g.plateWidth / 2
      const post = Math.max(2, g.size * 0.022)
      ctx.globalAlpha = 0.55
      ctx.beginPath()
      ctx.roundRect(px + post * 0.6, g.plate * 0.6, post, g.size - g.plate * 1.2, post / 2)
      ctx.roundRect(
        px + g.plateWidth - post * 1.6,
        g.plate * 0.6,
        post,
        g.size - g.plate * 1.2,
        post / 2
      )
      ctx.fill()
      ctx.globalAlpha = 0.9
      ctx.beginPath()
      ctx.roundRect(px, 0, g.plateWidth, g.plate, r)
      ctx.roundRect(px, g.size - g.plate, g.plateWidth, g.plate, r)
      ctx.fill()
      // The lit edge: a thin lighter line along the top of each plate and the left of each post.
      ctx.globalCompositeOperation = "source-atop"
      ctx.fillStyle = "rgba(255,255,255,0.28)"
      ctx.fillRect(px, 0, g.plateWidth, Math.max(1, g.plate * 0.22))
      ctx.fillRect(px, g.size - g.plate, g.plateWidth, Math.max(1, g.plate * 0.22))
      ctx.fillRect(px + post * 0.6, g.plate * 0.6, Math.max(1, post * 0.35), g.size - g.plate * 1.2)
      ctx.fillRect(
        px + g.plateWidth - post * 1.6,
        g.plate * 0.6,
        Math.max(1, post * 0.35),
        g.size - g.plate * 1.2
      )
      ctx.fillStyle = "rgba(0,0,0,0.22)"
      ctx.fillRect(
        px,
        g.plate - Math.max(1, g.plate * 0.22),
        g.plateWidth,
        Math.max(1, g.plate * 0.22)
      )
      ctx.fillRect(
        px,
        g.size - Math.max(1, g.plate * 0.22),
        g.plateWidth,
        Math.max(1, g.plate * 0.22)
      )
      ctx.restore()
    }

    const setTurn = (deg: number, animate: boolean) => {
      host.style.transition = animate ? `transform ${TURN_MS}ms cubic-bezier(.65,0,.35,1)` : "none"
      host.style.transform = deg ? `rotate(${deg}deg)` : ""
    }

    /** The glass is upside down: what was the heap is now the top bulb. Reset the drawing to match. */
    const finishTurn = () => {
      if (st.turnStart === 0) return
      st.turnStart = 0
      fill = 1
      st.fill = fill
      settle = 1
      setTurn(0, false)
    }

    /** Under reduced motion an indeterminate glass holds still; the turn count still advances, on a timer. */
    const syncTurnTimer = () => {
      const o = opts.current
      const want = reduce.matches && !o.determinate && o.running && visible
      const every = Math.max(0.3, o.duration) * 1000
      if (want && turnTimer && turnTimerEvery === every) return
      window.clearInterval(turnTimer)
      turnTimer = 0
      if (!want) return
      turnTimerEvery = every
      turnTimer = window.setInterval(() => {
        st.turns += 1
        opts.current.onTurn?.(st.turns)
      }, every)
    }

    const tick = (now: number) => {
      raf = 0
      const o = opts.current
      const dt = Math.min(64, now - last)
      last = now
      const reduced = reduce.matches
      const rate = 1 / Math.max(0.3, o.duration) / 1000
      let busy = false

      if (st.turnStart > 0) {
        // Timed on the clock, not the capped frame delta, so one slow frame cannot leave the glass
        // parked upside down after the CSS transition has finished.
        if (now - st.turnStart >= TURN_MS + 60) finishTurn()
        busy = true
      } else if (!o.running) {
        // Paused holds the motion, not the value: a determinate glass still shows what `value` says.
        if (o.determinate) fill = o.target
        flowing = false
      } else if (o.determinate) {
        if (reduced || o.target > fill + 0.0005) {
          // No interpolated motion under reduced motion. And progress going backwards (a restart)
          // is a reset: sand does not flow upwards.
          fill = o.target
          flowing = false
        } else if (fill - o.target > 0.0005) {
          fill = Math.max(o.target, fill - rate * dt)
          flowing = true
          busy = true
        } else {
          fill = o.target
          flowing = false
        }
      } else if (reduced) {
        // One still frame, half drained. The count advances on the timer instead.
        fill = 0.5
        flowing = false
      } else {
        fill = Math.max(0, fill - rate * dt)
        flowing = fill > 0
        busy = true
        if (fill <= 0) {
          flowing = false
          st.turns += 1
          o.onTurn?.(st.turns)
          st.turnStart = now
          setTurn(180, true)
        }
      }

      if (settle > 0) {
        settle += dt
        if (settle >= SETTLE_MS || reduced) settle = 0
        else busy = true
      }
      const goal = flowing && !reduced ? 1 : 0
      if (flow !== goal) {
        if (reduced) flow = goal
        else {
          const step = dt / FLOW_MS
          flow = flow < goal ? Math.min(goal, flow + step) : Math.max(goal, flow - step)
          busy = true
        }
      }
      if (flowing && !reduced) streamPhase += dt * 0.35 * Math.max(0.6, o.grain)

      st.fill = fill
      draw()
      syncTurnTimer()
      if (busy && visible && !raf) raf = requestAnimationFrame(tick)
    }

    /** One frame now (with the glass color re-read); the loop goes on only if something moves. */
    const wake = () => {
      glass = getComputedStyle(canvas).color
      if (raf || !visible) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const update = () => {
      visible = onScreen && pageVisible
      syncTurnTimer()
      if (visible) wake()
    }

    resize()
    // Re-mounted in the middle of a turn (the size changed): stay upside down until the turn is done.
    if (st.turnStart > 0) setTurn(180, false)
    draw()
    wake()
    wakeRef.current = wake

    // The canvas has a fixed CSS size, so only the device pixel ratio can change what it needs.
    function onDpr() {
      resize()
      draw()
      watchDpr()
    }
    const watchDpr = () => {
      dprQuery?.removeEventListener("change", onDpr)
      dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
      dprQuery.addEventListener("change", onDpr)
    }
    watchDpr()

    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting)
        update()
      },
      { threshold: 0 }
    )
    io.observe(host)
    const onVisibility = () => {
      pageVisible = !document.hidden
      update()
    }
    document.addEventListener("visibilitychange", onVisibility)
    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target !== host || e.propertyName !== "transform") return
      finishTurn()
      wake()
    }
    host.addEventListener("transitionend", onTransitionEnd)
    const onMotion = () => {
      if (reduce.matches) finishTurn()
      wake()
    }
    reduce.addEventListener("change", onMotion)
    // Theme changes repaint the glass; the loop itself sleeps when nothing moves.
    const mo = new MutationObserver(wake)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })

    return () => {
      io.disconnect()
      mo.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      host.removeEventListener("transitionend", onTransitionEnd)
      reduce.removeEventListener("change", onMotion)
      dprQuery?.removeEventListener("change", onDpr)
      window.clearInterval(turnTimer)
      cancelAnimationFrame(raf)
      wakeRef.current = () => {}
      host.style.transform = ""
      host.style.transition = ""
    }
  }, [size])

  // Prop changes that should move the sand or repaint it wake the sleeping loop for one frame.
  React.useEffect(() => {
    wakeRef.current()
  }, [value, running, duration, sandColor, grain, glassColor])

  return (
    <div
      ref={setHost}
      role="progressbar"
      aria-label={label}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? 100 : undefined}
      aria-valuenow={determinate ? Math.round(percent) : undefined}
      aria-busy={!determinate && running ? true : undefined}
      data-slot="hourglass-loader"
      data-state={determinate ? (percent >= 100 ? "complete" : "determinate") : "indeterminate"}
      className={cn("relative inline-block shrink-0 text-foreground", className)}
      style={{ width: size, height: size, color: glassColor, ...style }}
      {...rest}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block" />
    </div>
  )
}

export default HourglassLoader
