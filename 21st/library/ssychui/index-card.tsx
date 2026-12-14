"use client"

import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

/** Index Card — a markets sidebar card: one big price, a range switch, a full-bleed
 *  line you can scrub, an index switcher whose underline walks between tabs, and the
 *  one-paragraph read below. The line is measured against its baseline (the previous
 *  close for a day, the close before the range for longer ones): a dashed rule marks
 *  it on the plot, the header names it, the line and its fill are green above it and red below it, and the headline
 *  change is computed from it, never typed in. Scrubbing snaps a crosshair to the
 *  nearest real sample, floats its time above it, recomputes the headline under the
 *  cursor and dims everything to the right of it. Light and dark via shadcn theme
 *  tokens; respects reduced motion. */

const EASE = [0.16, 1, 0.3, 1] as const

/** A hue as TEXT: 60% hue, 40% foreground, so small coloured words clear 4.5:1 on any shadcn
 *  theme. The line and its fill keep the pure hue. */
const ink = (c: string) => `color-mix(in oklab, ${c} 60%, var(--foreground))`
const GREEN = 'var(--chart-up, #34c28a)'
const RED = 'var(--chart-down, #e06a6a)'
const CARD = 'var(--card)'
const HAIRLINE = 'var(--border)'
/** the one quiet rule on the plot: the crosshair and the dashed baseline share it */
const RULE = 'color-mix(in srgb, var(--foreground) 18%, transparent)'
/** the one dotted ground — follows the theme via --foreground */
const DOT_GRID =
  'radial-gradient(color-mix(in srgb, var(--foreground) 5%, transparent) 1px, transparent 1px) 0 0 / 14px 14px'

export type IndexSeries = {
  /** prices in time order; the last one is the price the card shows */
  values: number[]
  /** one label per value, shown above the crosshair ("10:45 AM", "Aug 12") */
  labels: string[]
  /** the price the change is measured from */
  baseline: number
  /** what the baseline is, e.g. "Prev close" or "5 days ago" */
  baselineLabel?: string
}

export type IndexQuote = {
  label: string
  /** the one-paragraph read under the tabs */
  note: string
  /** one series per range key, e.g. { "1D": …, "5D": …, "1M": … } */
  series: Record<string, IndexSeries>
}

export type IndexCardProps = {
  indices: IndexQuote[]
  /** range keys in switch order; defaults to the first index's series keys */
  ranges?: string[]
  defaultIndex?: number
  defaultRange?: string
  /** printed before every price */
  prefix?: string
  className?: string
}

const H = 110
const STROKE = 1.3
const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const signed = (n: number, s: string) => `${n < 0 ? '−' : '+'}${s}`

export default function IndexCard({
  indices,
  ranges,
  defaultIndex = 0,
  defaultRange,
  prefix = '$',
  className = '',
}: IndexCardProps) {
  const reduced = useReducedMotion()
  const keys = ranges ?? Object.keys(indices[0]?.series ?? {})
  const [active, setActive] = useState(Math.max(0, Math.min(defaultIndex, indices.length - 1)))
  const [range, setRange] = useState(defaultRange && keys.includes(defaultRange) ? defaultRange : keys[0])
  /* per-instance ids: two cards on one page must not share gradients, clips or pills */
  const uid = useId().replace(/:/g, '')

  // the line runs flush edge to edge, so the plot is drawn at the card's real width
  const boxRef = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(298)
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(160, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // crosshair: map the pointer to the NEAREST sample (magnet — never a raw pixel),
  // and drive the readout synchronously off it; lag reads as broken on a quote card
  const svgRef = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)

  const idx = indices[active]
  const s = idx?.series[range]
  if (!idx || !s || s.values.length < 2) return null

  const data = s.values
  const n = data.length
  const min = Math.min(s.baseline, ...data)
  const max = Math.max(s.baseline, ...data)
  const px = (i: number) => (i / (n - 1)) * W
  const py = (v: number) => 6 + (1 - (v - min) / (max - min || 1)) * (H - 12)
  const line = `M${data.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' L')}`
  const by = py(s.baseline)
  /* the band between the line and the baseline; clipped above and below it, it
     becomes the green gain fill and the red loss fill */
  const band = `${line} L ${W},${by.toFixed(1)} L 0,${by.toFixed(1)} Z`

  const onMove = (e: React.PointerEvent) => {
    const el = svgRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))))
  }
  const onLeave = () => setHover(null)

  const at = hover ?? n - 1
  const price = data[at]
  const change = price - s.baseline
  const pct = (change / s.baseline) * 100
  const up = change >= 0
  const hue = up ? GREEN : RED
  const formula = `${fmt(price)} − ${fmt(s.baseline)} = ${signed(change, fmt(Math.abs(change)))}; ÷ ${fmt(s.baseline)} = ${signed(pct, Math.abs(pct).toFixed(2))}%`
  const crossX = hover == null ? 0 : px(hover)

  const plot = (draw: boolean) => (
    <>
      {[
        { clip: 'up', fill: 'gu', stroke: GREEN },
        { clip: 'dn', fill: 'gd', stroke: RED },
      ].map((p) => (
        <g key={p.clip} clipPath={`url(#${uid}-${p.clip})`}>
          <path d={band} fill={`url(#${uid}-${p.fill})`} />
          <motion.path
            d={line}
            fill="none"
            stroke={p.stroke}
            strokeWidth={STROKE}
            strokeLinejoin="round"
            initial={{ pathLength: draw && !reduced ? 0 : 1 }}
            animate={{ pathLength: 1 }}
            transition={draw && !reduced ? { duration: 0.8, ease: EASE } : { duration: 0 }}
          />
        </g>
      ))}
    </>
  )

  const pick = (i: number) => {
    setActive(i)
    onLeave()
  }

  return (
    <div
      className={`w-full max-w-[300px] overflow-hidden rounded-[8px] border border-border antialiased ${className}`}
      style={{ background: CARD }}
    >
      {/* the header names the dashed rule on the plot — what the change is measured
          from, per range — quiet, muted, with the range switch on the same row */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[9px] tabular-nums text-muted-foreground">
          <svg width="12" height="2" aria-hidden className="shrink-0">
            <line x1="0" y1="1" x2="12" y2="1" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
          </svg>
          <span className="truncate">
            {s.baselineLabel ?? 'Baseline'} {prefix}
            {fmt(s.baseline)}
          </span>
        </span>
        <div className="-mr-1.5 flex" role="group" aria-label="Range">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={range === k}
              onClick={() => {
                setRange(k)
                onLeave()
              }}
              className={`relative h-6 rounded-[6px] px-1.5 text-[10px] tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                range === k ? 'text-foreground/85' : 'text-muted-foreground hover:text-foreground/70'
              }`}
            >
              {range === k && (
                <motion.span
                  layoutId={`${uid}-range`}
                  className="absolute inset-0 rounded-[6px]"
                  style={{ background: 'color-mix(in srgb, var(--foreground) 5.5%, transparent)' }}
                  transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE }}
                />
              )}
              <span className="relative">{k}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-3.5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={idx.label}
            initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.1 } }}
            transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE }}
          >
            <span className="text-[19px] font-semibold tabular-nums text-foreground/90">
              {prefix}
              {fmt(price)}
            </span>
            <span className="ml-2 text-[11px] tabular-nums" style={{ color: ink(hue) }} title={formula}>
              {signed(change, fmt(Math.abs(change)))} ({signed(pct, Math.abs(pct).toFixed(2))}%)
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* full-bleed scrubbable line — no side padding; right of the cursor dims. It takes
          focus: left and right walk the samples (shift for ten), Escape lets go. */}
      <div
        ref={boxRef}
        className="relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        tabIndex={0}
        role="group"
        aria-label={`${idx.label}, ${range}. Use the left and right arrow keys to read values.`}
        onFocus={() => setHover((h) => h ?? n - 1)}
        onBlur={onLeave}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 1
          const next =
            e.key === 'ArrowLeft' ? at - step : e.key === 'ArrowRight' ? at + step : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null
          if (e.key === 'Escape') setHover(null)
          if (next === null) return
          e.preventDefault()
          setHover(Math.max(0, Math.min(n - 1, next)))
        }}
      >
        {/* dotted graph paper BEHIND the line */}
        <div className="pointer-events-none absolute inset-0" style={{ background: DOT_GRID }} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.svg
            ref={svgRef}
            key={`${idx.label}-${range}`}
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            className="relative mt-2 block cursor-crosshair touch-pan-y"
            onPointerDown={onMove}
            onPointerMove={onMove}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') onLeave()
            }}
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.1 } }}
          >
            <defs>
              <linearGradient id={`${uid}-gu`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={by}>
                <stop offset="0%" stopColor={GREEN} stopOpacity="0.14" />
                <stop offset="100%" stopColor={GREEN} stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${uid}-gd`} gradientUnits="userSpaceOnUse" x1="0" y1={by} x2="0" y2={H}>
                <stop offset="0%" stopColor={RED} stopOpacity="0" />
                <stop offset="100%" stopColor={RED} stopOpacity="0.14" />
              </linearGradient>
              <clipPath id={`${uid}-up`}>
                <rect x={0} y={0} width={W} height={by} />
              </clipPath>
              <clipPath id={`${uid}-dn`}>
                <rect x={0} y={by} width={W} height={H - by} />
              </clipPath>
              <clipPath id={`${uid}-left`}>
                <rect x={0} y={0} width={crossX} height={H} />
              </clipPath>
            </defs>

            {/* the baseline the change is measured from */}
            <line
              x1={0}
              x2={W}
              y1={by}
              y2={by}
              stroke={RULE}
              strokeWidth={1}
              strokeDasharray="2 3"
            />

            {/* base chart — drops opacity while scrubbing (the "right side" read) */}
            <g opacity={hover == null ? 1 : 0.3} style={{ transition: reduced ? 'none' : 'opacity 0.2s' }}>
              {plot(true)}
            </g>

            {/* full-strength copy clipped to the LEFT of the cursor */}
            {hover != null && (
              <g clipPath={`url(#${uid}-left)`} pointerEvents="none">
                {plot(false)}
              </g>
            )}

            {/* crosshair — synchronous, snapped to the real datum */}
            {hover != null && (
              <g pointerEvents="none">
                <line
                  x1={crossX}
                  x2={crossX}
                  y1={4}
                  y2={H}
                  stroke={RULE}
                  strokeWidth={1}
                />
                <circle cx={crossX} cy={py(data[hover])} r={3} fill={hue} stroke={CARD} strokeWidth={1.5} />
              </g>
            )}
          </motion.svg>
        </AnimatePresence>

        {/* sample time riding the cursor */}
        {hover != null && (
          <div
            className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-[6px] border px-1.5 py-0.5 text-[9px] tabular-nums text-muted-foreground"
            style={{
              left: `${((crossX / W) * 100).toFixed(1)}%`,
              transform: `translateX(${crossX < 40 ? '0%' : crossX > W - 40 ? '-100%' : '-50%'})`,
              background: CARD,
              borderColor: HAIRLINE,
            }}
            role="status"
          >
            {s.labels[hover]}
          </div>
        )}
      </div>

      {/* index tabs — the underline walks to the new slot; left and right move between them */}
      <div
        className="flex border-b border-border px-4"
        role="group"
        aria-label="Index"
        onKeyDown={(e) => {
          const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (!d) return
          e.preventDefault()
          const next = (active + d + indices.length) % indices.length
          pick(next)
          ;(e.currentTarget.children[next] as HTMLElement | undefined)?.focus()
        }}
      >
        {indices.map((ix, i) => (
          <button
            key={ix.label}
            type="button"
            aria-pressed={active === i}
            onClick={() => pick(i)}
            className={`relative min-w-0 flex-1 rounded-[4px] pb-2.5 pt-1 text-center text-[10px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
              active === i ? 'text-foreground/85' : 'text-muted-foreground hover:text-foreground/70'
            }`}
            title={ix.label}
          >
            <span className="block truncate">{ix.label}</span>
            {active === i && (
              <motion.span
                layoutId={`${uid}-underline`}
                className="absolute inset-x-2 -bottom-px h-px bg-foreground/70"
                transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE }}
              />
            )}
          </button>
        ))}
      </div>

      {/* three lines reserved, so switching index never moves the card's edge */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={idx.label}
          className="line-clamp-3 min-h-[calc(3*1.6*11.5px+28px)] px-4 py-3.5 text-[11.5px] leading-[1.6] text-muted-foreground"
          title={idx.note}
          initial={{ opacity: reduced ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.1 } }}
          transition={reduced ? { duration: 0 } : { duration: 0.3 }}
        >
          {idx.note}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export { IndexCard as Component }
