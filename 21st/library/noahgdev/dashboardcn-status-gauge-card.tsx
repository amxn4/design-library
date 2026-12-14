"use client"

import * as React from "react"
import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// --- format (dashboardcn, registry/dashboardcn/lib/format.ts) ---
export type NumberFormat = "number" | "compact" | "currency" | "percent"

export interface FormatNumberOptions {
  format?: NumberFormat
  /** ISO 4217 code, used when format is "currency". Defaults to USD. */
  currency?: string
  locale?: string
  maximumFractionDigits?: number
  /** Abbreviate large values, e.g. "$158K" instead of "$158,143". */
  compact?: boolean
}

const formatterCache = new Map<string, Intl.NumberFormat>()

function getFormatter(locale: string, options: Intl.NumberFormatOptions) {
  const key = locale + JSON.stringify(options)
  let formatter = formatterCache.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    formatterCache.set(key, formatter)
  }
  return formatter
}

/**
 * Format a metric value for display.
 *
 * formatNumber(1234567)                          -> "1,234,567"
 * formatNumber(1234567, { format: "compact" })   -> "1.2M"
 * formatNumber(48.2, { format: "currency" })     -> "$48.20"
 * formatNumber(158143, { format: "currency", compact: true }) -> "$158K"
 * formatNumber(0.124, { format: "percent" })     -> "12.4%"
 */
export function formatNumber(
  value: number,
  {
    format = "number",
    currency = "USD",
    locale = "en-US",
    maximumFractionDigits,
    compact = false,
  }: FormatNumberOptions = {}
): string {
  if (!Number.isFinite(value)) return "—"

  // Compact values keep three significant digits: $158K, $1.23M, 41.2K.
  const compactOptions: Intl.NumberFormatOptions = compact
    ? maximumFractionDigits === undefined
      ? { notation: "compact", maximumSignificantDigits: 3 }
      : { notation: "compact", maximumFractionDigits }
    : {}
  switch (format) {
    case "compact":
      return getFormatter(locale, {
        notation: "compact",
        maximumFractionDigits: maximumFractionDigits ?? 1,
      }).format(value)
    case "currency":
      return getFormatter(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: maximumFractionDigits ?? 2,
        ...compactOptions,
      }).format(value)
    case "percent":
      return getFormatter(locale, {
        style: "percent",
        maximumFractionDigits: maximumFractionDigits ?? 1,
      }).format(value)
    default:
      return getFormatter(locale, {
        maximumFractionDigits: maximumFractionDigits ?? 0,
        ...compactOptions,
      }).format(value)
  }
}

/**
 * Format a fractional change as a signed percentage.
 *
 * formatDelta(0.124)  -> "+12.4%"
 * formatDelta(-0.03)  -> "-3.0%"
 * formatDelta(0)      -> "0.0%"
 */
export function formatDelta(delta: number, locale = "en-US"): string {
  if (!Number.isFinite(delta)) return "—"
  return getFormatter(locale, {
    style: "percent",
    signDisplay: "exceptZero",
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(delta)
}

/**
 * Fractional change between two values. Returns 0 when there is no baseline.
 */
export function computeDelta(current: number, previous: number): number {
  if (!previous) return 0
  return (current - previous) / Math.abs(previous)
}

// --- metric-value (dashboardcn, registry/dashboardcn/ui/metric-value.tsx) ---
/** Values at or above this are abbreviated by default. */
export const DEFAULT_COMPACT_FROM = 100_000

export interface MetricValueProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Strings render as-is. */
  value: number | string
  format?: NumberFormat
  currency?: string
  maximumFractionDigits?: number
  /** Values at or above this are abbreviated (e.g. $158K) with the full value in a tooltip. Set to Infinity to always show the full value. */
  compactFrom?: number
  /** Text after the number, e.g. a unit. */
  suffix?: React.ReactNode
}

/** A formatted number. Large values are abbreviated and reveal the full value on hover. */
function MetricValue({
  value,
  format,
  currency,
  maximumFractionDigits,
  compactFrom = DEFAULT_COMPACT_FROM,
  suffix,
  className,
  ...props
}: MetricValueProps) {
  const classes = cn("tabular-nums", className)

  if (typeof value !== "number") {
    return (
      <span data-slot="metric-value" className={classes} {...props}>
        {value}
        {suffix}
      </span>
    )
  }

  const full = formatNumber(value, { format, currency, maximumFractionDigits })
  const abbreviate = format !== "percent" && Math.abs(value) >= compactFrom
  if (!abbreviate) {
    return (
      <span data-slot="metric-value" className={classes} {...props}>
        {full}
        {suffix}
      </span>
    )
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            data-slot="metric-value"
            data-compact=""
            className={cn(classes, "cursor-default")}
            {...props}
          >
            {formatNumber(value, { format, currency, compact: true })}
            {suffix}
          </span>
        </TooltipTrigger>
        <TooltipContent className="tabular-nums">
          {full}
          {suffix}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export { MetricValue }

// --- radial-gauge (dashboardcn, registry/dashboardcn/ui/radial-gauge.tsx) ---
export interface RadialGaugeProps extends React.ComponentProps<"div"> {
  value: number
  min?: number
  max?: number
  /** Diameter in pixels. */
  size?: number
  /** Stroke width in pixels. */
  thickness?: number
  /** Number of arc segments. 0 draws a continuous arc. */
  segments?: number
  /** Gap between segments in degrees. */
  gap?: number
  /** Angle where the arc starts, in degrees clockwise from 12 o'clock. */
  startAngle?: number
  /** Total sweep of the arc in degrees. 180 is a semicircle, 360 a ring. */
  sweep?: number
  /** Any CSS color. Defaults to chart-1. */
  color?: string
  trackColor?: string
  /** Reveal filled segments in sequence when the gauge mounts. */
  animate?: boolean
  /** Total reveal time in milliseconds. */
  animationDuration?: number
  /** Content rendered in the middle of the gauge. */
  children?: React.ReactNode
}

// Round so server and client render identical path strings.
const round = (n: number) => Math.round(n * 1000) / 1000

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: round(cx + r * Math.cos(rad)), y: round(cy + r * Math.sin(rad)) }
}

function arcPath(cx: number, cy: number, r: number, from: number, to: number) {
  const start = polar(cx, cy, r, from)
  const end = polar(cx, cy, r, to)
  const largeArc = to - from > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

function RadialGauge({
  value,
  min = 0,
  max = 100,
  size = 160,
  thickness = 10,
  segments = 0,
  gap = 2,
  startAngle,
  sweep = 180,
  color = "var(--chart-1)",
  trackColor = "var(--muted)",
  animate = false,
  animationDuration = 700,
  className,
  children,
  ...props
}: RadialGaugeProps) {
  const fraction = Math.min(1, Math.max(0, (value - min) / (max - min || 1)))
  const start = startAngle ?? (sweep >= 360 ? 0 : -sweep / 2)
  const r = size / 2 - thickness / 2
  const cx = size / 2
  const cy = size / 2
  // Trim the box to the arc's vertical extent so a semicircle does not
  // reserve a full circle of space.
  const angles = Array.from({ length: 64 }, (_, i) => start + (sweep * i) / 63)
  const ys = angles.map((a) => polar(cx, cy, r, a).y)
  const top = Math.max(0, Math.min(...ys) - thickness / 2)
  const bottom = Math.min(size, Math.max(...ys) + thickness / 2)
  const height = bottom - top

  const arcs: { from: number; to: number; filled: boolean }[] = []
  if (segments > 0) {
    const step = sweep / segments
    for (let i = 0; i < segments; i++) {
      const from = start + i * step + gap / 2
      const to = start + (i + 1) * step - gap / 2
      const mid = (i + 0.5) / segments
      arcs.push({ from, to, filled: mid <= fraction })
    }
  }

  return (
    <div
      data-slot="radial-gauge"
      role="meter"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("relative inline-flex shrink-0", className)}
      style={{ width: size, height }}
      {...props}
    >
      <svg
        width={size}
        height={height}
        viewBox={`0 ${top} ${size} ${height}`}
        className="absolute inset-0"
        aria-hidden="true"
      >
        {segments > 0 ? (
          arcs.map((arc, index) => {
            const path = arcPath(cx, cy, r, arc.from, arc.to)
            const filledCount = Math.max(1, Math.round(fraction * segments))
            const delay = (index / filledCount) * animationDuration * 0.8

            return (
              <g key={index}>
                <path
                  d={path}
                  fill="none"
                  stroke={trackColor}
                  strokeWidth={thickness}
                  strokeLinecap="butt"
                />
                {arc.filled ? (
                  <path
                    d={path}
                    fill="none"
                    stroke={color}
                    strokeWidth={thickness}
                    strokeLinecap="butt"
                    className={cn(
                      animate && "motion-safe:animate-in motion-safe:fade-in"
                    )}
                    style={
                      animate
                        ? {
                            animationDelay: `${delay}ms`,
                            animationDuration: `${Math.max(120, animationDuration * 0.25)}ms`,
                            animationFillMode: "both",
                          }
                        : undefined
                    }
                  />
                ) : null}
              </g>
            )
          })
        ) : (
          <>
            <path
              d={arcPath(cx, cy, r, start, start + sweep - (sweep >= 360 ? 0.01 : 0))}
              fill="none"
              stroke={trackColor}
              strokeWidth={thickness}
              strokeLinecap={sweep >= 360 ? "butt" : "round"}
            />
            {fraction > 0 ? (
              <path
                d={arcPath(cx, cy, r, start, start + sweep * fraction)}
                fill="none"
                stroke={color}
                strokeWidth={thickness}
                strokeLinecap="round"
                className={cn(
                  "transition-[d] duration-500",
                  animate && "motion-safe:animate-in motion-safe:fade-in"
                )}
                style={
                  animate
                    ? { animationDuration: `${animationDuration}ms` }
                    : undefined
                }
              />
            ) : null}
          </>
        )}
      </svg>
      {children ? (
        <div
          className={cn(
            "absolute inset-x-0 flex flex-col items-center justify-center text-center",
            sweep > 200 ? "inset-y-0" : "bottom-0"
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  )
}

export { RadialGauge }

// --- status-gauge-card (dashboardcn, registry/dashboardcn/blocks/status-gauge-card.tsx) ---
export interface StatusGaugePerson {
  name: string
  /** Avatar image. Falls back to the first letter of the name. */
  src?: string
}

export interface StatusGaugeCardProps extends React.ComponentProps<typeof Card> {
  title: string
  /** Short status word, e.g. "Stable" or "In review". */
  status: string
  /** Metric name shown before the value, e.g. "Server uptime". */
  metricLabel: string
  value: number | string
  format?: NumberFormat
  currency?: string
  /** Gauge fill from 0 to 100. Defaults to value when value is a number. */
  progress?: number
  /** Any CSS color for the gauge. */
  color?: string
  /** Number of ticks in the gauge. 0 draws a continuous arc. */
  segments?: number
  /** Space between ticks in degrees. Larger gaps make thinner ticks. */
  segmentGap?: number
  /** Length of each tick in pixels. */
  thickness?: number
  /** Gauge diameter in pixels. */
  gaugeSize?: number
  /** Avatars shown under the metric. */
  people?: StatusGaugePerson[]
  /** Text next to the avatars, e.g. "6 reviewers". */
  peopleLabel?: string
  /** Header button. On narrow cards only the icon shows. */
  action?: {
    label: string
    href?: string
    onClick?: () => void
    icon?: React.ReactNode
  }
}

/** A status card with a headline word, a metric, an avatar stack, and a segmented gauge. */
function StatusGaugeCard({
  title,
  status,
  metricLabel,
  value,
  format = "percent",
  currency,
  progress,
  color = "var(--color-emerald-500)",
  segments = 40,
  segmentGap = 2.5,
  thickness = 14,
  gaugeSize = 200,
  people = [],
  peopleLabel,
  action,
  className,
  ...props
}: StatusGaugeCardProps) {
  const numeric = typeof value === "number"
  const gauge =
    progress ?? (numeric ? (format === "percent" ? value * 100 : value) : 0)

  return (
    <Card
      data-slot="status-gauge-card"
      className={cn("@container/card gap-0 py-0", className)}
      {...props}
    >
      <CardHeader className="flex items-center justify-between gap-3 border-b py-3 [.border-b]:pb-3">
        <CardTitle className="truncate text-sm">{title}</CardTitle>
        {action ? (
          <Button
            variant="outline"
            size="sm"
            asChild={Boolean(action.href)}
            onClick={action.onClick}
            className="shrink-0"
          >
            {action.href ? (
              <a href={action.href}>
                <span className="@max-xs/card:sr-only">{action.label}</span>
                <span className="@xs/card:hidden [&>svg]:size-4">
                  {action.icon ?? <ArrowUpRight />}
                </span>
              </a>
            ) : (
              <>
                <span className="@max-xs/card:sr-only">{action.label}</span>
                <span className="@xs/card:hidden [&>svg]:size-4">
                  {action.icon ?? <ArrowUpRight />}
                </span>
              </>
            )}
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="py-5">
        <div className="flex flex-col gap-6 @sm/card:flex-row @sm/card:items-end @sm/card:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-lg font-semibold">{status}</span>
            <span className="text-muted-foreground text-sm">
              {metricLabel}:{" "}
              <MetricValue
                value={value}
                format={format}
                currency={currency}
                className="text-foreground font-semibold"
              />
            </span>
            {people.length || peopleLabel ? (
              <div className="mt-4 flex items-center gap-2">
                {people.length ? (
                  <div
                    className="flex -space-x-2"
                    aria-label={people.map((p) => p.name).join(", ")}
                  >
                    {people.map((person) => (
                      <span
                        key={person.name}
                        title={person.name}
                        className="bg-muted ring-card text-muted-foreground flex size-7 items-center justify-center overflow-hidden rounded-full text-xs font-medium ring-2"
                      >
                        {person.src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={person.src}
                            alt={person.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          person.name.charAt(0).toUpperCase()
                        )}
                      </span>
                    ))}
                  </div>
                ) : null}
                {peopleLabel ? (
                  <span className="text-muted-foreground text-sm whitespace-nowrap">
                    {peopleLabel}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
          <RadialGauge
            value={gauge}
            segments={segments}
            gap={segmentGap}
            size={gaugeSize}
            thickness={thickness}
            color={color}
            className="self-center @sm/card:self-end"
          />
        </div>
      </CardContent>
    </Card>
  )
}

export { StatusGaugeCard }

export default StatusGaugeCard
