'use client'

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { motion } from 'motion/react'
import { cn } from './cn'
import { bezier, EASE_EMPHASIZED, prefersReducedMotion } from './stat-motion'
import { monotonePath, type CurvePoint } from './monotone-curve'
import { trendColorVar, type StatChartVariant, type StatTrendTone } from './stat.variants'

export interface StatSparklineProps {
  series: number[]
  /** One name per point, read out by Stat while that point is scrubbed. */
  labels?: string[]
  tone?: StatTrendTone
  variant?: StatChartVariant
  /** Fills its container edge to edge, taller, meant to sit at a Card's bottom. */
  foot?: boolean
  chartLabel?: string
  className?: string
  onScrub: (index: number | null) => void
}

const PAD_Y = 4
// Keeps a line's own points off the left/right edge, so the floating dot (r 2.75) at the first or
// last one always sits fully inside the box instead of being clipped. Bars need no such margin.
const PAD_X = 4

function targetsFor(series: number[], h: number, variant: StatChartVariant): number[] {
  const count = series.length
  if (count === 0) return []
  if (variant === 'bars') {
    const min = Math.min(...series)
    const max = Math.max(...series)
    const range = max - min
    const usable = h - 2 * PAD_Y
    return series.map((v) => {
      const frac = range === 0 ? 0.5 : (v - min) / range
      return h - PAD_Y - Math.max(2, frac * usable)
    })
  }
  if (count === 1) return [h / 2]
  const min = Math.min(...series)
  const max = Math.max(...series)
  const range = max - min
  const padding = range === 0 ? 1 : range * 0.1
  const lo = min - padding
  const span = max + padding - lo
  return series.map((v) => PAD_Y + (1 - (v - lo) / span) * (h - 2 * PAD_Y))
}

/**
 * Follows each target on a spring damped past critical (stiffness 170, damping 30, mass 1), so it
 * never overshoots and keeps its speed from one update to the next. A manual integrator: React's
 * rules of hooks rule out calling one spring hook per point for a dynamic-length series (the
 * original Vue version creates one `useSpring` per point directly, which Vue's composition API
 * allows but React's hooks do not).
 */
function useFollowSprings(targets: number[], reduced: boolean): number[] {
  const [shown, setShown] = useState<number[]>(() => targets.slice())
  const posRef = useRef<number[]>(targets.slice())
  const velRef = useRef<number[]>(targets.map(() => 0))
  const targetRef = useRef<number[]>(targets.slice())
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const run = useCallback(() => {
    if (rafRef.current !== null) return
    lastTimeRef.current = null
    const step = (time: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = time
      const dt = Math.min(0.064, Math.max(0, (time - lastTimeRef.current) / 1000))
      lastTimeRef.current = time
      const pos = posRef.current
      const vel = velRef.current
      const tgt = targetRef.current
      let settled = true
      const stiffness = 170
      const damping = 30
      for (let i = 0; i < pos.length; i++) {
        const diff = pos[i] - tgt[i]
        const acceleration = -stiffness * diff - damping * vel[i]
        vel[i] += acceleration * dt
        pos[i] += vel[i] * dt
        if (Math.abs(diff) > 0.01 || Math.abs(vel[i]) > 0.01) settled = false
      }
      setShown(pos.slice())
      if (settled) rafRef.current = null
      else rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
  }, [])

  useEffect(() => {
    const prevLength = posRef.current.length
    if (targets.length !== prevLength) {
      stop()
      posRef.current = targets.slice()
      velRef.current = targets.map(() => 0)
      targetRef.current = targets.slice()
      setShown(targets.slice())
      return
    }
    targetRef.current = targets.slice()
    if (reduced) {
      stop()
      posRef.current = targets.slice()
      velRef.current = velRef.current.map(() => 0)
      setShown(targets.slice())
      return
    }
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targets.join(','), reduced, run, stop])

  useEffect(() => stop, [stop])

  return shown
}

/**
 * The trend as a shape, not only a number: a soft area fading down from a smooth monotone curve
 * (`variant: 'line'`, Fritsch-Carlson's monotone cubic, the curve behind d3's `curveMonotoneX`),
 * or rounded bars on a baseline for a value that comes one period at a time (`variant: 'bars'`),
 * its last bar in the trend's tone and the rest a tone quieter. Scaled to the series itself, so a
 * flat run reads as flat and a single value as a dot or a lone bar. Hovering, dragging (pointer)
 * or the arrow keys (keyboard) move a mark to the nearest point and emit `onScrub` with its index,
 * `null` on leaving; Stat morphs its value and description from that. Internal to Stat: it never
 * appears on its own.
 */
export default function StatSparkline({
  series,
  tone = 'neutral',
  variant = 'line',
  foot = false,
  chartLabel = 'Trend, use the arrow keys to read each point',
  className,
  onScrub,
}: StatSparklineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [measuredWidth, setMeasuredWidth] = useState(100)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    setMeasuredWidth(el.getBoundingClientRect().width)
    const observer = new ResizeObserver((entries) => setMeasuredWidth(entries[0].contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const W = measuredWidth
  const H = foot ? 64 : 32
  const baseline = H - PAD_Y
  const n = series.length

  const xPositions = useMemo(() => {
    const count = n
    if (count === 0) return [] as number[]
    if (variant === 'bars') {
      const step = W / count
      return series.map((_, i) => (i + 0.5) * step)
    }
    if (count === 1) return [W / 2]
    const usable = Math.max(0, W - 2 * PAD_X)
    const step = usable / (count - 1)
    return series.map((_, i) => PAD_X + i * step)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series.join(','), variant, W, n])

  const barWidth = useMemo(() => {
    const count = n
    if (count === 0) return 0
    const step = W / count
    return Math.max(2, step - Math.min(6, step * 0.3))
  }, [n, W])

  const target = useMemo(() => targetsFor(series, H, variant), [series.join(','), H, variant])
  const [reduced] = useState(() => prefersReducedMotion())
  const shown = useFollowSprings(target, reduced)

  const points = useMemo<CurvePoint[]>(
    () => xPositions.map((x, i) => ({ x, y: shown[i] ?? target[i] })),
    [xPositions, shown, target],
  )
  const bars = useMemo(
    () =>
      xPositions.map((cx, i) => {
        const top = shown[i] ?? target[i]
        return { cx, x: cx - barWidth / 2, y: top, width: barWidth, height: Math.max(0, baseline - top) }
      }),
    [xPositions, shown, target, barWidth, baseline],
  )

  const hasLine = variant === 'line' && points.length >= 2
  const lineD = useMemo(() => monotonePath(points), [points])
  const areaD = useMemo(() => {
    if (!hasLine) return ''
    const first = points[0]
    const last = points[points.length - 1]
    return `${lineD} L${last.x.toFixed(2)},${H} L${first.x.toFixed(2)},${H} Z`
  }, [hasLine, lineD, points, H])

  const [scrubIndex, setScrubIndexState] = useState<number | null>(null)
  const setScrub = useCallback(
    (index: number | null) => {
      setScrubIndexState(index)
      onScrub(index)
    },
    [onScrub],
  )
  const activeIndex = scrubIndex ?? points.length - 1
  const activePoint = points[activeIndex]
  const scrubX = scrubIndex !== null ? xPositions[scrubIndex] : undefined

  const nearestIndex = useCallback(
    (clientX: number): number => {
      const el = containerRef.current
      const count = n
      if (!el || count === 0) return 0
      const rect = el.getBoundingClientRect()
      const ratio = rect.width === 0 ? 0 : Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
      if (variant === 'bars') return Math.min(count - 1, Math.floor(ratio * count))
      return count === 1 ? 0 : Math.round(ratio * (count - 1))
    },
    [n, variant],
  )

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' && e.buttons === 0) return
    setScrub(nearestIndex(e.clientX))
  }
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
    setScrub(nearestIndex(e.clientX))
  }
  const endScrub = () => setScrub(null)
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const count = n
    if (count === 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const current = scrubIndex ?? count - 1
    const next =
      e.key === 'ArrowLeft'
        ? Math.max(0, current - 1)
        : e.key === 'ArrowRight'
          ? Math.min(count - 1, current + 1)
          : e.key === 'Home'
            ? 0
            : count - 1
    setScrub(next)
  }

  const color = trendColorVar(tone)
  const reactId = useId().replace(/:/g, '')
  const gradientId = `stat-sparkline-${reactId}`

  const lineInitial = reduced ? false : { pathLength: 0 }
  const lineTransition = reduced ? { duration: 0 } : { duration: 0.6, ease: [...EASE_EMPHASIZED] as [number, number, number, number] }

  const [revealed, setRevealed] = useState(reduced)
  useEffect(() => {
    if (reduced) return
    const timer = setTimeout(() => setRevealed(true), 620)
    return () => clearTimeout(timer)
  }, [reduced])
  const revealStyle = {
    opacity: revealed ? 1 : 0,
    transition: reduced ? 'none' : `opacity 300ms ${bezier(EASE_EMPHASIZED)}`,
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full outline-none focus-ring rounded-sm',
        foot ? 'h-16' : 'h-8',
        color ? '' : 'text-fg-muted',
        className,
      )}
      style={color ? { color } : undefined}
      tabIndex={0}
      aria-label={chartLabel}
      onPointerMove={onPointerMove}
      onPointerEnter={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={endScrub}
      onPointerCancel={endScrub}
      onPointerLeave={endScrub}
      onKeyDown={onKeyDown}
      onBlur={endScrub}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-full w-full overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>

        {variant === 'line' ? (
          <>
            {hasLine && <path d={areaD} fill={`url(#${gradientId})`} stroke="none" style={revealStyle} />}
            {hasLine && (
              <motion.path
                d={lineD}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={lineInitial}
                animate={{ pathLength: 1 }}
                transition={lineTransition}
              />
            )}
            {activePoint && (
              <circle cx={activePoint.x} cy={activePoint.y} r="2.75" fill="currentColor" style={revealStyle} />
            )}
          </>
        ) : (
          <g>
            {bars.map((bar, i) => (
              <rect
                key={i}
                x={bar.x}
                y={bar.y}
                width={bar.width}
                height={bar.height}
                rx={Math.min(bar.width / 2, 2.5)}
                fill="currentColor"
                fillOpacity={i === bars.length - 1 || i === scrubIndex ? 1 : 0.35}
              />
            ))}
          </g>
        )}

        {scrubX !== undefined && (
          <line x1={scrubX} x2={scrubX} y1={0} y2={H} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
        )}
      </svg>
    </div>
  )
}
