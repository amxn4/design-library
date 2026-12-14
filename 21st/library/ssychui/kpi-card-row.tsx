"use client"

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import type { KeyboardEvent, PointerEvent, ReactNode } from "react"
import { animate, motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

/** KPI Card Row: a stat band that compares every metric against the period before it.
 *  One range switch drives the whole row: each card re-counts to the new period, redraws
 *  its sparkline over a dashed ghost of the previous period, and derives its signed delta
 *  from the two aggregates. Hover, tap or arrow keys read any point.
 *  Light and dark via shadcn tokens. */

/* ----------------------------------------------------------------------------- types */

export type KpiTimestamp = string | number | Date

export type KpiSeries = {
  /** the selected period, oldest first, in the metric's own unit */
  current: number[]
  /** the same window one period earlier, oldest first (drawn as the dashed ghost) */
  previous: number[]
  /** one timestamp per `current` point (epoch ms, ISO string, Date, or a ready label) */
  timestamps: KpiTimestamp[]
}

export type KpiAggregate = "last" | "sum" | "avg"

export type KpiMetric = {
  id: string
  label: string
  icon?: ReactNode
  /** sparkline hue; defaults to var(--chart-n) by position */
  color?: string
  /** how a period's points become its headline value. Defaults to "last" */
  aggregate?: KpiAggregate
  /** formats the headline and the readout */
  format?: (value: number) => string
  /** appended by the default formatter when `format` is not given */
  unit?: string
  /** latency, cost, error rate: a fall is shown as good */
  lowerIsBetter?: boolean
  /** one series per range value */
  series: Record<string, KpiSeries>
}

export type KpiRange = {
  value: string
  label: string
}

export type KpiCardRowProps = {
  metrics: KpiMetric[]
  ranges: KpiRange[]
  defaultRange?: string
  /** controlled range */
  range?: string
  onRangeChange?: (range: string) => void
  /** formats a readout timestamp; defaults to "Sep 26, 14:00" or "Sep 26" by spacing */
  formatTimestamp?: (timestamp: KpiTimestamp) => string
  className?: string
}

/* ---------------------------------------------------------------------------- tokens */

const EASE = [0.16, 1, 0.3, 1] as const
/** the range switch's thumb glide: a 250ms smooth-out tween */
const EASE_OUT = [0.22, 1, 0.36, 1] as const
/** green reads as good news, amber as not */
const GOOD = "var(--chart-2, #4dbe95)"
const WARN = "var(--chart-amber, #e8b45a)"
/** the card face: the site surface, else the card lifted 1.5% toward the foreground */
const SURFACE = "var(--surface, color-mix(in oklab, var(--foreground) 1.5%, var(--card)))"
/** a hue as TEXT: 60% hue, 40% foreground, so small coloured text clears 4.5:1 on any
 *  shadcn theme. Strokes and fills keep the pure hue. */
const ink = (c: string) => `color-mix(in oklab, ${c} 60%, var(--foreground))`
const GHOST = "color-mix(in oklab, var(--muted-foreground) 60%, transparent)"
const MINUS = "−"

const H = 82
const PAD_TOP = 10
const PAD_BOT = 6

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

/* --------------------------------------------------------------------------- helpers */

const EMPTY: KpiSeries = { current: [], previous: [], timestamps: [] }

function aggregate(values: number[], how: KpiAggregate): number {
  if (!values.length) return Number.NaN
  if (how === "last") return values[values.length - 1]
  const sum = values.reduce((a, b) => a + b, 0)
  return how === "sum" ? sum : sum / values.length
}

const AGG_NAME: Record<KpiAggregate, string> = { last: "Last", sum: "Sum", avg: "Mean" }

/** the raw number as it goes into the formula, up to 2 decimals */
const raw = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 })

function defaultFormat(unit?: string) {
  return (v: number) => `${v.toLocaleString(undefined, { maximumFractionDigits: 2 })}${unit ?? ""}`
}

function toDate(t: KpiTimestamp) {
  return t instanceof Date ? t : new Date(t)
}

function makeTimeFormat(timestamps: KpiTimestamp[]) {
  const a = toDate(timestamps[0] ?? Number.NaN).getTime()
  const b = toDate(timestamps[1] ?? Number.NaN).getTime()
  const hourly = !Number.isFinite(a) || !Number.isFinite(b) || Math.abs(b - a) < 864e5
  const fmt = new Intl.DateTimeFormat(
    undefined,
    hourly ? { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" } : { month: "short", day: "numeric" },
  )
  return (t: KpiTimestamp) => {
    const d = toDate(t)
    return Number.isNaN(d.getTime()) ? String(t) : fmt.format(d)
  }
}

type Delta = { text: string; formula: string; tone: "good" | "bad" | "flat" | "none" }

/** delta = (current − previous) / previous, never typed in */
function deriveDelta(cur: number, prev: number, lowerIsBetter: boolean): Delta {
  if (!Number.isFinite(cur) || !Number.isFinite(prev) || prev === 0) {
    return { text: "n/a", formula: "The previous period is 0 or missing, so the change is undefined.", tone: "none" }
  }
  const r = Math.round(((cur - prev) / prev) * 1000) / 10
  const text = `${r > 0 ? "+" : r < 0 ? MINUS : ""}${Math.abs(r).toFixed(1)}%`
  const formula = `(${raw(cur)} ${MINUS} ${raw(prev)}) / ${raw(prev)} = ${text}`
  const tone = r === 0 ? "flat" : r < 0 === lowerIsBetter ? "good" : "bad"
  return { text, formula, tone }
}

/* -------------------------------------------------------------------------- count-up */

/** isolated so its ~60fps re-renders never touch the sparkline */
function CountUp({ value, format, delay }: { value: number; format: (v: number) => string; delay: number }) {
  const reduced = useReducedMotion()
  const [v, setV] = useState(reduced ? value : 0)
  const shown = useRef(reduced ? value : 0)

  useEffect(() => {
    if (!Number.isFinite(value)) return
    if (reduced) {
      shown.current = value
      setV(value)
      return
    }
    const controls = animate(shown.current, value, {
      duration: 1.1,
      delay,
      ease: EASE,
      onUpdate: (n) => {
        shown.current = n
        setV(n)
      },
    })
    return () => controls.stop()
  }, [value, delay, reduced])

  return <>{Number.isFinite(value) ? format(v) : "n/a"}</>
}

/* ------------------------------------------------------------------------- sparkline */

type SparkProps = {
  series: KpiSeries
  rangeKey: string
  color: string
  format: (v: number) => string
  formatTime: (t: KpiTimestamp) => string
  label: string
  summary: string
}

function Sparkline({ series, rangeKey, color, format, formatTime, label, summary }: SparkProps) {
  const reduced = useReducedMotion()
  const uid = useId().replace(/:/g, "")
  const boxRef = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [hi, setHi] = useState<number | null>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const [pillW, setPillW] = useState(0)

  useIsoLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    setW(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { current: cur, previous: prev, timestamps } = series
  const n = cur.length
  const at = hi === null || n === 0 ? null : Math.min(hi, n - 1)

  useIsoLayoutEffect(() => {
    if (pillRef.current) setPillW(pillRef.current.offsetWidth)
  }, [at, rangeKey])

  const geo = useMemo(() => {
    const all = [...cur, ...prev]
    const min = Math.min(...all)
    const span = Math.max(1e-6, Math.max(...all) - min)
    const x = (i: number, len: number) => (len <= 1 ? w / 2 : (i / (len - 1)) * w)
    const y = (v: number) => PAD_TOP + (1 - (v - min) / span) * (H - PAD_TOP - PAD_BOT)
    const path = (vals: number[]) => vals.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i, vals.length).toFixed(2)} ${y(v).toFixed(2)}`).join(" ")
    const line = path(cur)
    return { x, y, line, area: n ? `${line} L ${w} ${H} L 0 ${H} Z` : "", ghost: path(prev) }
  }, [cur, prev, w, n])

  const prevAt = (i: number) => (prev.length ? prev[Math.round((n <= 1 ? 0 : i / (n - 1)) * (prev.length - 1))] : undefined)

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!n || !w) return
    const r = e.currentTarget.getBoundingClientRect()
    setHi(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))))
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") return setHi(null)
    const i = at ?? n - 1
    const next = e.key === "ArrowLeft" ? i - 1 : e.key === "ArrowRight" ? i + 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null
    if (next === null || !n) return
    e.preventDefault()
    setHi(Math.max(0, Math.min(n - 1, next)))
  }

  const draw = reduced ? { duration: 0 } : { duration: 0.9, ease: EASE }
  const fade = (delay: number) => (reduced ? { duration: 0 } : { duration: 0.5, ease: EASE, delay })
  const pv = at === null ? undefined : prevAt(at)
  const px = at === null ? 0 : geo.x(at, n)
  /* the readout centres on the crosshair and stays inside the card */
  const half = pillW / 2
  const pillX = Math.max(half + 4, Math.min(w - half - 4, px))
  const reading = at === null ? "" : ` ${formatTime(timestamps[at])}: ${format(cur[at])}${pv === undefined ? "" : `, previous ${format(pv)}`}.`

  return (
    <div
      ref={boxRef}
      tabIndex={0}
      role="group"
      aria-label={`${label} trend. ${summary}. Use the left and right arrow keys to read each point.${reading}`}
      className="relative w-full cursor-crosshair touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      style={{ height: H }}
      onPointerDown={onPointer}
      onPointerMove={onPointer}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHi(null)
      }}
      onFocus={() => setHi((h) => h ?? n - 1)}
      onBlur={() => setHi(null)}
      onKeyDown={onKey}
    >
      {w > 0 && n > 0 && (
        <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} className="absolute inset-0 block" fill="none" aria-hidden>
          <defs>
            <linearGradient id={`kpi-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.18" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          <motion.path
            key={`fill-${rangeKey}`}
            d={geo.area}
            fill={`url(#kpi-fill-${uid})`}
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={fade(0.55)}
          />
          <motion.path
            key={`ghost-${rangeKey}`}
            d={geo.ghost}
            stroke={GHOST}
            strokeWidth="1"
            strokeDasharray="3 3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={fade(0.55)}
          />
          <motion.path
            key={`line-${rangeKey}`}
            d={geo.line}
            stroke={color}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reduced ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={draw}
          />

          {at !== null && (
            <g>
              <line x1={px} x2={px} y1={2} y2={H} stroke="var(--foreground)" strokeOpacity={0.16} strokeWidth="1" />
              {pv !== undefined && <circle cx={px} cy={geo.y(pv)} r="2.25" fill={SURFACE} stroke={GHOST} strokeWidth="1" />}
              <circle cx={px} cy={geo.y(cur[at])} r="2.75" fill={color} stroke={SURFACE} strokeWidth="1.5" />
            </g>
          )}
        </svg>
      )}

      {at !== null && w > 0 && (
        <div
          ref={pillRef}
          className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-md px-1.5 py-1 text-center"
          style={{
            left: pillX,
            background: "color-mix(in srgb, var(--card-raised, var(--card)) 92%, transparent)",
            boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--foreground) 8%, transparent)",
          }}
        >
          <div className="text-[9.5px] font-semibold tabular-nums text-foreground">
            {format(cur[at])}
            {pv !== undefined && <span className="ml-1 font-normal text-muted-foreground">vs {format(pv)}</span>}
          </div>
          <div className="mt-px text-[8px] tabular-nums text-muted-foreground">{formatTime(timestamps[at])}</div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------------------ card */

type CardProps = {
  metric: KpiMetric
  index: number
  rangeKey: string
  rangeLabel: string
  formatTimestamp?: (t: KpiTimestamp) => string
}

function KpiCard({ metric, index, rangeKey, rangeLabel, formatTimestamp }: CardProps) {
  const series = metric.series[rangeKey] ?? EMPTY
  const how = metric.aggregate ?? "last"
  const lower = metric.lowerIsBetter ?? false
  const color = metric.color ?? `var(--chart-${(index % 5) + 1})`
  const format = useMemo(() => metric.format ?? defaultFormat(metric.unit), [metric.format, metric.unit])
  const formatTime = useMemo(() => formatTimestamp ?? makeTimeFormat(series.timestamps), [formatTimestamp, series.timestamps])

  const cur = aggregate(series.current, how)
  const prev = aggregate(series.previous, how)
  const delta = deriveDelta(cur, prev, lower)

  const hue = delta.tone === "bad" ? WARN : delta.tone === "good" ? GOOD : null
  const verdict = delta.tone === "good" ? ", better" : delta.tone === "bad" ? ", worse" : ""
  const aggTitle = `${AGG_NAME[how]} of ${series.current.length} points: ${Number.isFinite(cur) ? raw(cur) : "n/a"}`
  const summary = `${rangeLabel} ${format(cur)}, previous ${format(prev)}, change ${delta.formula}${verdict}`

  return (
    <div
      className="relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-foreground/[0.04] text-card-foreground"
      style={{ background: SURFACE, boxShadow: "inset 0 1px 0 0 color-mix(in srgb, var(--foreground) 4%, transparent)" }}
    >
      <div className="px-3.5 pt-4">
        <div className="flex min-w-0 items-center gap-1.5">
          {metric.icon && (
            <span aria-hidden className="flex shrink-0 text-foreground/60 [&_svg]:size-3.5 [&_svg]:[stroke-width:2.5]">
              {metric.icon}
            </span>
          )}
          <span title={metric.label} className="truncate text-[11.5px] font-medium text-muted-foreground">{metric.label}</span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span title={aggTitle} className="min-w-0 truncate text-[22px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-foreground/90">
            <CountUp value={cur} format={format} delay={index * 0.12} />
          </span>
          <span
            title={delta.formula}
            className={cn("shrink-0 text-[10px] font-medium tabular-nums", !hue && "text-muted-foreground")}
            style={hue ? { color: ink(hue) } : undefined}
          >
            {delta.text}
          </span>
        </div>

        <p className="mt-1.5 truncate text-[10px] leading-tight tabular-nums text-muted-foreground">
          vs {Number.isFinite(prev) ? format(prev) : "n/a"} prev
        </p>
      </div>

      <div className="mt-2.5">
        <Sparkline
          series={series}
          rangeKey={rangeKey}
          color={color}
          format={format}
          formatTime={formatTime}
          label={metric.label}
          summary={summary}
        />
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------------------- legend */

function Swatch({ dash, color }: { dash?: string; color: string }) {
  return (
    <svg width="14" height="6" viewBox="0 0 14 6" aria-hidden className="shrink-0">
      <line x1="1" x2="13" y1="3" y2="3" stroke={color} strokeWidth="1.5" strokeDasharray={dash} strokeLinecap="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------------------- row */

export default function KpiCardRow({ metrics, ranges, defaultRange, range, onRangeChange, formatTimestamp, className }: KpiCardRowProps) {
  const reduced = useReducedMotion()
  const uid = useId().replace(/:/g, "")
  const [inner, setInner] = useState(defaultRange ?? ranges[0]?.value ?? "")
  const active = range ?? inner
  const activeLabel = ranges.find((r) => r.value === active)?.label ?? active

  const select = (v: string) => {
    if (range === undefined) setInner(v)
    onRangeChange?.(v)
  }

  return (
    <div className={cn("w-full antialiased", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-3 whitespace-nowrap text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Swatch color="var(--muted-foreground)" />
            Current
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Swatch color={GHOST} dash="3 3" />
            Previous period
          </span>
        </div>

        <div role="group" aria-label="Time range" className="ml-auto inline-flex items-center gap-0.5 rounded-full border border-foreground/[0.04] p-0.5">
          {ranges.map((r) => {
            const on = r.value === active
            return (
              <button
                key={r.value}
                type="button"
                aria-pressed={on}
                onClick={() => select(r.value)}
                className={cn(
                  "relative rounded-full px-3 py-1.5 text-[11px] tracking-[0.05em] tabular-nums outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring",
                  on ? "text-foreground" : "text-muted-foreground hover:text-foreground/70",
                )}
              >
                {on && (
                  <motion.span
                    layoutId={`kpi-range-${uid}`}
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-foreground/[0.08]"
                    style={{ boxShadow: "inset 0 1px 0 0 color-mix(in srgb, var(--foreground) 6%, transparent)" }}
                    transition={reduced ? { duration: 0 } : { duration: 0.25, ease: EASE_OUT }}
                  />
                )}
                <span className="relative">{r.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 11rem), 1fr))" }}>
        {metrics.map((m, i) => (
          <KpiCard key={m.id} metric={m} index={i} rangeKey={active} rangeLabel={activeLabel} formatTimestamp={formatTimestamp} />
        ))}
      </div>
    </div>
  )
}

export { KpiCardRow as Component }
