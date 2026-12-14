"use client"

import { useEffect, useRef, useState } from "react"

export interface SeismographStatProps {
  /** The live value. Every change registers as a quake sized to the change. */
  value: number
  label: string
  /** Formats the number. Defaults to the user's locale with no decimals. */
  format?: (n: number) => string
  /** Ink colour of the trace and number. Defaults to the text colour. */
  ink?: string
  /** Colour of the quake trace and change markers. */
  accent?: string
  /** How far the paper moves per second, in CSS pixels. */
  paperSpeed?: number
  /** Scales how hard a change shakes the needle. */
  sensitivity?: number
  className?: string
}

type Marker = { x: number; text: string; up: boolean }

/**
 * A KPI card wired to a seismograph. The paper keeps rolling with a resting tremor;
 * each change in value sets off a quake sized to the change and leaves a marker on the roll.
 */
export function SeismographStat({
  value,
  label,
  format = (n) => Math.round(n).toLocaleString(),
  ink,
  accent = "#ef4444",
  paperSpeed = 42,
  sensitivity = 1,
  className = "",
}: SeismographStatProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const numberRef = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(value)
  const quake = useRef({ amp: 0, t: 0, freq: 9 })
  const markers = useRef<Marker[]>([])
  const prev = useRef(value)

  // A change in value: count up to it, shake the number, and queue a quake.
  useEffect(() => {
    const from = prev.current
    prev.current = value
    if (from === value) return
    const rel = Math.abs(value - from) / Math.max(1, Math.abs(from))
    const strength = Math.min(1, Math.log10(1 + rel * 40) / 1.4) * sensitivity
    quake.current = { amp: Math.max(quake.current.amp * 0.4, strength), t: 0, freq: 7 + Math.random() * 5 }
    const pct = from === 0 ? 0 : ((value - from) / Math.abs(from)) * 100
    const marker = { x: 0, text: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`, up: value >= from }
    // If the paper hasn't rolled since the last change (a background tab, a burst of updates),
    // replace that marker instead of stacking another on the same spot.
    const last = markers.current[markers.current.length - 1]
    if (last && last.x < 24) markers.current[markers.current.length - 1] = marker
    else markers.current.push(marker)

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      setShown(value)
      return
    }
    const start = performance.now()
    const dur = 900
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / dur)
      const e = 1 - Math.pow(1 - k, 3)
      setShown(from + (value - from) * e)
      const shake = (1 - k) * strength * 6
      if (numberRef.current) numberRef.current.style.transform = `translate(${(Math.random() - 0.5) * shake}px, ${(Math.random() - 0.5) * shake * 0.6}px)`
      if (k < 1) raf = requestAnimationFrame(tick)
      else if (numberRef.current) numberRef.current.style.transform = ""
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, sensitivity])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0
    let h = 0
    let dpr = 1
    let trace = new Float32Array(0) // one sample per CSS pixel of paper, newest at the end
    let raf = 0
    let last = performance.now()
    let carry = 0
    let gridOffset = 0
    let visible = true
    let noise = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, Math.round(rect.width))
      h = Math.max(1, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = w * dpr
      canvas.height = h * dpr
      const next = new Float32Array(w)
      next.set(trace.subarray(Math.max(0, trace.length - w)), Math.max(0, w - trace.length))
      trace = next
    }

    const sampleNext = (dt: number) => {
      const q = quake.current
      q.t += dt
      // Resting tremor: smoothed noise so the pen never sits perfectly still.
      noise += ((Math.random() - 0.5) * 0.9 - noise) * 0.35
      const envelope = q.amp * Math.exp(-q.t * 1.9) * Math.min(1, q.t * 14)
      const swing = Math.sin(q.t * q.freq * Math.PI * 2) * (0.75 + 0.25 * Math.sin(q.t * 23.7))
      return noise * 0.045 + envelope * swing
    }

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const advance = reduce ? 0 : paperSpeed * dt + carry
      const steps = Math.floor(advance)
      carry = advance - steps
      for (let s = 0; s < steps; s++) {
        trace.copyWithin(0, 1)
        trace[w - 1] = sampleNext(dt / Math.max(1, steps))
      }
      if (reduce && trace[w - 1] === 0) trace[w - 1] = sampleNext(dt)
      gridOffset = (gridOffset + steps) % 16
      for (const m of markers.current) m.x += steps
      markers.current = markers.current.filter((m) => m.x < w + 60)

      const color = ink || getComputedStyle(canvas).color || "#111"
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      // Graph paper that rolls with the trace.
      ctx.strokeStyle = color
      ctx.lineWidth = 1
      for (let x = w - gridOffset; x > -16; x -= 16) {
        ctx.globalAlpha = Math.round((w - gridOffset - x) / 16) % 4 === 0 ? 0.14 : 0.06
        ctx.beginPath()
        ctx.moveTo(x + 0.5, 0)
        ctx.lineTo(x + 0.5, h)
        ctx.stroke()
      }
      for (let y = h / 2 % 16; y < h; y += 16) {
        ctx.globalAlpha = Math.abs(y - h / 2) < 1 ? 0.18 : 0.06
        ctx.beginPath()
        ctx.moveTo(0, y + 0.5)
        ctx.lineTo(w, y + 0.5)
        ctx.stroke()
      }

      const pen = w - 18
      const mid = h / 2
      const amp = h * 0.44

      // Change markers: a tick and a tag that scroll off with the paper.
      ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace"
      // Newest first, so a fresh label claims the first row and older ones step aside.
      const placed: { x: number; row: number; up: boolean }[] = []
      for (let k = markers.current.length - 1; k >= 0; k--) {
        const m = markers.current[k]
        const x = pen - m.x
        let row = 0
        while (placed.some((p) => p.up === m.up && p.row === row && Math.abs(p.x - x) < 48)) row++
        if (row > 1) continue
        placed.push({ x, row, up: m.up })
        ctx.globalAlpha = 0.9
        ctx.strokeStyle = accent
        ctx.setLineDash([2, 3])
        ctx.beginPath()
        ctx.moveTo(x + 0.5, 4)
        ctx.lineTo(x + 0.5, h - 4)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.fillStyle = accent
        ctx.fillText(m.text, x + 4, m.up ? 12 + row * 12 : h - 5 - row * 12)
      }

      // The trace: ink at rest, accent while the quake is big.
      ctx.lineJoin = "round"
      ctx.lineWidth = 1.5
      ctx.globalAlpha = 1
      let prevLoud = false
      ctx.beginPath()
      for (let i = 0; i <= pen; i++) {
        const v = trace[w - 1 - (pen - i)] ?? 0
        const y = mid - v * amp
        const loud = Math.abs(v) > 0.08
        if (i === 0) ctx.moveTo(i, y)
        else if (loud !== prevLoud) {
          ctx.lineTo(i, y)
          ctx.strokeStyle = prevLoud ? accent : color
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(i, y)
        } else ctx.lineTo(i, y)
        prevLoud = loud
      }
      ctx.strokeStyle = prevLoud ? accent : color
      ctx.stroke()

      // The stylus arm and nib.
      const nibY = mid - (trace[w - 1] ?? 0) * amp
      ctx.strokeStyle = color
      ctx.globalAlpha = 0.5
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(w, mid)
      ctx.lineTo(pen, nibY)
      ctx.stroke()
      ctx.globalAlpha = 1
      ctx.fillStyle = Math.abs(trace[w - 1] ?? 0) > 0.08 ? accent : color
      ctx.beginPath()
      ctx.arc(pen, nibY, 2.6, 0, Math.PI * 2)
      ctx.fill()

      if (visible && !document.hidden) raf = requestAnimationFrame(draw)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      if (visible && !document.hidden) raf = requestAnimationFrame(draw)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      start()
    })
    io.observe(canvas)
    document.addEventListener("visibilitychange", start)
    start()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", start)
    }
  }, [ink, accent, paperSpeed])

  return (
    <div className={`rounded-2xl border border-border bg-background p-5 text-foreground ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: accent }} />
          Live
        </span>
      </div>
      <span
        ref={numberRef}
        aria-live="polite"
        className="mt-2 block text-4xl font-semibold tabular-nums tracking-tight will-change-transform"
        style={ink ? { color: ink } : undefined}
      >
        {format(shown)}
      </span>
      <canvas ref={canvasRef} aria-hidden className="mt-4 block h-24 w-full" style={ink ? { color: ink } : undefined} />
    </div>
  )
}

export default SeismographStat
