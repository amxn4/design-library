"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"

export interface TideCompareProps {
  /** Shown on the left of the waterline. */
  before: ReactNode
  /** Shown on the right of the waterline. */
  after: ReactNode
  beforeLabel?: string
  afterLabel?: string
  /** Starting position of the waterline, 0 to 100. */
  initial?: number
  /** How much the waterline sloshes when dragged. 0 turns the liquid off. */
  slosh?: number
  /** Colour of the foam line. Defaults to white. */
  foam?: string
  className?: string
  onChange?: (percent: number) => void
}

const POINTS = 48

/**
 * A before/after comparison whose divider is a waterline.
 * Drag it and the liquid lags, bulges and settles like a wave in a tank.
 */
export function TideCompare({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  initial = 50,
  slosh = 1,
  foam = "#ffffff",
  className = "",
  onChange,
}: TideCompareProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const afterRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<SVGPathElement>(null)
  const glowRef = useRef<SVGPathElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const [percent, setPercent] = useState(initial)

  const sim = useRef({
    x: 0,
    targetX: 0,
    lastX: 0,
    grabY: 0.5,
    disp: new Float32Array(POINTS),
    vel: new Float32Array(POINTS),
    width: 0,
    height: 0,
    dragging: false,
    raf: 0,
    reduce: false,
  })

  const render = useCallback(() => {
    const s = sim.current
    const { width: w, height: h } = s
    if (!w || !h) return
    const pts: [number, number][] = []
    for (let i = 0; i < POINTS; i++) {
      const y = (i / (POINTS - 1)) * h
      pts.push([Math.max(0, Math.min(w, s.x + s.disp[i])), y])
    }
    // The "after" layer is clipped to everything right of the waterline.
    const poly = pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")
    if (afterRef.current) afterRef.current.style.clipPath = `polygon(${poly},${w}px ${h}px,${w}px 0px)`
    // Smooth the line through midpoints so it reads as liquid, not a polyline.
    let d = `M${pts[0][0].toFixed(1)},0`
    for (let i = 1; i < POINTS; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      d += ` Q${x0.toFixed(1)},${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)},${((y0 + y1) / 2).toFixed(1)}`
    }
    d += ` L${pts[POINTS - 1][0].toFixed(1)},${h}`
    lineRef.current?.setAttribute("d", d)
    glowRef.current?.setAttribute("d", d)
    if (knobRef.current) {
      const gi = Math.round(s.grabY * (POINTS - 1))
      knobRef.current.style.transform = `translate(${(s.x + s.disp[gi]).toFixed(1)}px, ${(s.grabY * h).toFixed(1)}px) translate(-50%, -50%)`
    }
  }, [])

  const step = useCallback(() => {
    const s = sim.current
    const follow = s.reduce ? 1 : s.dragging ? 0.35 : 0.14
    s.x += (s.targetX - s.x) * follow
    const dx = s.x - s.lastX
    s.lastX = s.x

    let energy = Math.abs(s.targetX - s.x)
    if (!s.reduce && slosh > 0) {
      const gi = s.grabY * (POINTS - 1)
      for (let i = 0; i < POINTS; i++) {
        // Movement pushes the water near the grab point backwards, so it lags and bulges.
        const fall = Math.exp(-((i - gi) ** 2) / 90)
        s.vel[i] -= dx * fall * 0.55 * slosh
      }
      const tension = 0.32
      const damping = 0.035
      const restore = 0.012
      for (let i = 0; i < POINTS; i++) {
        const l = i > 0 ? s.disp[i - 1] : s.disp[i]
        const r = i < POINTS - 1 ? s.disp[i + 1] : s.disp[i]
        s.vel[i] += tension * (l + r - 2 * s.disp[i]) - restore * s.disp[i] - damping * s.vel[i]
      }
      for (let i = 0; i < POINTS; i++) {
        s.disp[i] = Math.max(-140, Math.min(140, s.disp[i] + s.vel[i]))
        energy += Math.abs(s.vel[i]) + Math.abs(s.disp[i]) * 0.05
      }
    } else {
      s.disp.fill(0)
      s.vel.fill(0)
    }
    render()
    if (s.dragging || energy > 0.05) s.raf = requestAnimationFrame(step)
    else s.raf = 0
  }, [render, slosh])

  const kick = useCallback(() => {
    const s = sim.current
    if (!s.raf) s.raf = requestAnimationFrame(step)
  }, [step])

  const setFromPercent = useCallback(
    (p: number) => {
      const s = sim.current
      const clamped = Math.max(0, Math.min(100, p))
      s.targetX = (clamped / 100) * s.width
      setPercent(clamped)
      onChange?.(clamped)
      kick()
    },
    [kick, onChange],
  )

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const s = sim.current
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const measure = () => {
      const rect = wrap.getBoundingClientRect()
      const p = s.width ? s.targetX / s.width : initial / 100
      s.width = rect.width
      s.height = rect.height
      s.targetX = s.x = s.lastX = p * rect.width
      render()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
    // initial only seeds the first position
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [render])

  const fromEvent = (e: React.PointerEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect()
    sim.current.grabY = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height))
    setFromPercent(((e.clientX - rect.left) / rect.width) * 100)
  }

  return (
    <div
      ref={wrapRef}
      role="slider"
      tabIndex={0}
      aria-label={`${beforeLabel} and ${afterLabel} comparison`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-valuetext={`${Math.round(percent)}% ${beforeLabel}`}
      className={`relative isolate cursor-ew-resize touch-none select-none overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
      onPointerDown={(e) => {
        sim.current.dragging = true
        e.currentTarget.setPointerCapture(e.pointerId)
        fromEvent(e)
      }}
      onPointerMove={(e) => {
        if (sim.current.dragging) fromEvent(e)
      }}
      onPointerUp={() => {
        sim.current.dragging = false
      }}
      onPointerCancel={() => {
        sim.current.dragging = false
      }}
      onKeyDown={(e) => {
        const by = e.shiftKey ? 10 : 2
        if (e.key === "ArrowLeft") setFromPercent(percent - by)
        else if (e.key === "ArrowRight") setFromPercent(percent + by)
        else if (e.key === "Home") setFromPercent(0)
        else if (e.key === "End") setFromPercent(100)
        else return
        e.preventDefault()
      }}
    >
      <div className="absolute inset-0">{before}</div>
      <div ref={afterRef} className="absolute inset-0 will-change-[clip-path]">
        {after}
      </div>

      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        <path ref={glowRef} fill="none" stroke={foam} strokeOpacity={0.35} strokeWidth={8} style={{ filter: "blur(4px)" }} />
        <path ref={lineRef} fill="none" stroke={foam} strokeWidth={2} strokeLinecap="round" />
      </svg>

      <div
        ref={knobRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/20 text-white shadow-lg backdrop-blur-md"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
        </svg>
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur">{beforeLabel}</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur">{afterLabel}</span>
    </div>
  )
}

export default TideCompare
