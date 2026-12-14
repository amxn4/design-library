"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-chart-1:oklch(0.560 0.170 255);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-chart-1:oklch(0.700 0.150 252);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-ticker-card")) {
  const style = document.createElement("style")
  style.id = "chatcn-ticker-card"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface TickerPoint {
  /** Label for the scrubber: "10:30", "Oct 21". */
  t: string
  v: number
}

export type TickerSeries = (number | TickerPoint)[]

export interface TickerMarket {
  state: "open" | "closed" | "pre" | "post"
  /** "Closed at 16:00 EDT", "Opens 09:30". */
  label?: string
}

/** Every word the card shows or announces. Pass any of them through `labels` to translate. */
export interface TickerCardLabels {
  /** Spoken names for range keys such as "1D" or "YTD". */
  ranges: Record<string, string>
  range: string
  marketOpen: string
  preMarket: string
  afterHours: string
  marketClosed: string
  stale: string
  noHistory: string
  loading: (symbol?: string) => string
  unavailable: (symbol?: string) => string
  retry: string
  change: (direction: "up" | "down" | "flat", amount: string, percent: string) => string
  chart: (symbol: string | undefined, period: string, low: string, high: string) => string
}

export interface TickerCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  symbol?: string
  name?: string
  /** "NASDAQ", "Coinbase". */
  exchange?: string
  /** Last price in `currency`. */
  price?: number
  currency?: string
  locale?: string
  /** Decimal places for prices. Defaults to 2, or more for prices under 1. */
  decimals?: number
  /** Yesterday's close. The 1D change and baseline use it. */
  previousClose?: number
  /** Price history per range, oldest first. Static: the card fetches nothing. */
  series?: Partial<Record<string, TickerSeries>>
  ranges?: string[]
  range?: string
  defaultRange?: string
  onRangeChange?: (range: string) => void
  market?: TickerMarket
  /** `true` or a note such as "Delayed 15 min". Shows in amber. */
  stale?: boolean | string
  /** "Updated 16:00 EDT". */
  updated?: string
  layout?: "full" | "compact"
  loading?: boolean
  error?: React.ReactNode
  onRetry?: () => void
  /** Translate or reword any text the card shows or announces. */
  labels?: Partial<TickerCardLabels>
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const DEFAULT_LABELS: TickerCardLabels = {
  ranges: {
    "1D": "Today",
    "5D": "Past 5 days",
    "1M": "Past month",
    "3M": "Past 3 months",
    "6M": "Past 6 months",
    YTD: "Year to date",
    "1Y": "Past year",
    "5Y": "Past 5 years",
    "24H": "Past 24 hours",
  },
  range: "Range",
  marketOpen: "Market open",
  preMarket: "Pre-market",
  afterHours: "After hours",
  marketClosed: "Market closed",
  stale: "Price may be out of date",
  noHistory: "No price history for this range",
  loading: (symbol) => `Loading quote${symbol ? ` for ${symbol}` : ""}`,
  unavailable: (symbol) => `Quote unavailable${symbol ? ` for ${symbol}` : ""}`,
  retry: "Try again",
  change: (direction, amount, percent) =>
    `${direction === "up" ? "up" : direction === "down" ? "down" : "unchanged"} ${amount}, ${percent}`,
  chart: (symbol, period, low, high) => `${symbol ?? "Price"}, ${period}: low ${low}, high ${high}`,
}

const toPoints = (s: TickerSeries | undefined): TickerPoint[] =>
  (s ?? [])
    .map((p, i) => (typeof p === "number" ? { t: String(i + 1), v: p } : p))
    .filter((p) => p && Number.isFinite(p.v))

/* -------------------------------------------------------------------------------------------------
 * TickerCard
 * -----------------------------------------------------------------------------------------------*/

const surface =
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex min-w-0 flex-col"

interface IconProps extends SVGAttributes<SVGSVGElement> {
  /** Width and height. Number means px. Default 24. */
  size?: number | string
  /** Stroke width in viewBox units (24 grid). Default 1.5. */
  strokeWidth?: number | string
  /** Keep the rendered stroke at `strokeWidth` px at any size. */
  absoluteStrokeWidth?: boolean
  /** Stroke color. Default currentColor. */
  color?: string
  /** Accessible name. Renders <title> and sets role="img"; without it the icon is aria-hidden. */
  title?: string
}

type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const stroke = absoluteStrokeWidth
      ? (Number(strokeWidth) * 24) / Number.parseFloat(String(size))
      : strokeWidth
    const labelled = Boolean(title || rest["aria-label"] || rest["aria-labelledby"])
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "data-slot": "icon",
        className: className
          ? `chatcn-icon chatcn-icon-${name} ${className}`
          : `chatcn-icon chatcn-icon-${name}`,
        ...(labelled ? { role: "img" } : { "aria-hidden": true }),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode)

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const base = cn(
  "chatcn-focus inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  "active:scale-(--chatcn-press-scale) active:duration-100 disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
)

const variants: Record<ButtonVariant, string> = {
  solid: "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover)",
  outline: "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover)",
  ghost: "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
  subtle: "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover)",
}

// Heights follow the control scale: 24, 28, 32, 36. Radii stay concentric inside 12 px surfaces.
const sizes: Record<ButtonSize, string> = {
  xs: "h-6 rounded-(--chatcn-radius-sm) px-2 text-[0.75rem]/[1rem] [&_svg]:size-3.5",
  sm: "h-7 rounded-(--chatcn-radius-sm) px-2.5 text-[0.8125rem]/[1.25rem] [&_svg]:size-3.5",
  md: "h-8 rounded-(--chatcn-radius-md) px-3 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  lg: "h-9 rounded-(--chatcn-radius-md) px-3.5 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  "icon-xs": "size-6 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-sm": "size-7 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-md": "size-8 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
  "icon-lg": "size-9 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
}

/** Class names for anything that should look like a button, such as a link. */
function buttonVariants({
  variant = "ghost",
  size = "md",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
} = {}) {
  return cn(base, variants[variant], sizes[size])
}

function Button({
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M17 7v7.5a2.5 2.5 0 0 1-2.5 2.5H7"}],
  ["path", {"d":"m7 7 6.46 6.46"}],
]

const ArrowDownRightIcon: Icon = /* @__PURE__ */ createIcon("arrow-down-right", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M7 7h7.5A2.5 2.5 0 0 1 17 9.5V17"}],
  ["path", {"d":"m7 17 6.46-6.46"}],
]

const ArrowUpRightIcon: Icon = /* @__PURE__ */ createIcon("arrow-up-right", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 6.75v4.26a1.75 1.75 0 0 0 .85 1.5l2.9 1.74"}],
]

const ClockIcon: Icon = /* @__PURE__ */ createIcon("clock", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * Chart
 * -----------------------------------------------------------------------------------------------*/

const W = 600

const H = 120

/**
 * The price line in `--chatcn-chart-1` with a faint wash under it and, for one day, a dotted
 * previous close to measure against. Scrub with the pointer or the arrow keys: the header shows
 * the price at that point.
 */
function PriceChart({
  points,
  baseline,
  compact,
  scrub,
  onScrub,
  format,
  label,
}: {
  points: TickerPoint[]
  baseline?: number
  compact?: boolean
  scrub: number | null
  onScrub?: (index: number | null) => void
  format: (v: number) => string
  label: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const values = points.map((p) => p.v)
  const lo = Math.min(...values, baseline ?? Number.POSITIVE_INFINITY)
  const hi = Math.max(...values, baseline ?? Number.NEGATIVE_INFINITY)
  const span = hi - lo || 1
  const pad = compact ? 3 : 8
  const x = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * W : W / 2)
  const y = (v: number) => pad + (1 - (v - lo) / span) * (H - pad * 2)
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(p.v).toFixed(2)}`).join("")
  const area = `${d}L${W},${H}L0,${H}Z`
  const gradientId = React.useId()
  const active = scrub !== null ? points[scrub] : undefined

  const pick = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect || points.length < 2) return
    const f = (clientX - rect.left) / rect.width
    onScrub?.(Math.round(Math.max(0, Math.min(1, f)) * (points.length - 1)))
  }

  const interactive = !!onScrub && points.length > 1

  const visual = (
    <>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--chatcn-chart-1)"
              stopOpacity={compact ? 0.14 : 0.16}
            />
            <stop offset="100%" stopColor="var(--chatcn-chart-1)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {points.length > 1 ? <path d={area} fill={`url(#${gradientId})`} /> : null}
        {baseline !== undefined && !compact ? (
          <line
            x1="0"
            x2={W}
            y1={y(baseline)}
            y2={y(baseline)}
            stroke="var(--chatcn-fg-faint)"
            strokeWidth="1"
            strokeDasharray="2 4"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        <path
          d={d}
          fill="none"
          stroke="var(--chatcn-chart-1)"
          strokeWidth={compact ? 1.5 : 1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {active && scrub !== null ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2"
          style={{ left: `${(x(scrub) / W) * 100}%` }}
        >
          <span className="bg-(color:--chatcn-border-strong) absolute inset-y-0 w-px" />
          <span
            className="bg-(color:--chatcn-chart-1) ring-(color:--chatcn-card) absolute size-2 -translate-x-[3.5px] -translate-y-1/2 rounded-[2px] ring-2"
            style={{ top: `${(y(active.v) / H) * 100}%` }}
          />
        </span>
      ) : null}
    </>
  )
  const frame = cn("relative w-full select-none", compact ? "h-8" : "h-28")

  if (!interactive) {
    return (
      // Time runs left to right in every locale, so the chart never mirrors.
      <div ref={ref} dir="ltr" role="img" aria-label={label} className={frame}>
        {visual}
      </div>
    )
  }

  const shown = active ?? points[points.length - 1]
  return (
    <div
      ref={ref}
      dir="ltr"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={points.length - 1}
      aria-valuenow={scrub ?? points.length - 1}
      aria-valuetext={shown ? `${shown.t}, ${format(shown.v)}` : undefined}
      onPointerMove={(e) => pick(e.clientX)}
      onPointerDown={(e) => pick(e.clientX)}
      onPointerLeave={() => onScrub?.(null)}
      onBlur={() => onScrub?.(null)}
      onKeyDown={(e) => {
        const last = points.length - 1
        const at = scrub ?? last
        let next: number | null | undefined
        if (e.key === "ArrowLeft") next = Math.max(0, at - 1)
        else if (e.key === "ArrowRight") next = Math.min(last, at + 1)
        else if (e.key === "Home") next = 0
        else if (e.key === "End") next = last
        else if (e.key === "Escape") next = null
        if (next !== undefined) {
          e.preventDefault()
          onScrub?.(next)
        }
      }}
      className={cn(frame, "chatcn-focus rounded-(--chatcn-radius-sm) cursor-crosshair touch-pan-y")}
    >
      {visual}
    </div>
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"M3 3v15a3 3 0 0 0 3 3h15"}],
  ["path", {"d":"m7 16 2.73-4a1.5 1.5 0 0 1 2.3-.22l.8.8a1.5 1.5 0 0 0 2.22-.12L19.5 7"}],
]

const ChartLineIcon: Icon = /* @__PURE__ */ createIcon("chart-line", iconNode6)

/**
 * A stock or crypto quote: price, change in green or red with an arrow, a price line you can
 * scrub, ranges, market status and an amber note when the data is stale. Props only: the card
 * never fetches, so pass the series for each range.
 */
export function TickerCard({
  symbol,
  name,
  exchange,
  price,
  currency = "USD",
  locale = "en-US",
  decimals,
  previousClose,
  series,
  ranges = ["1D", "5D", "1M", "1Y"],
  range: rangeProp,
  defaultRange,
  onRangeChange,
  market,
  stale,
  updated,
  layout = "full",
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  ...props
}: TickerCardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const rangeWord = (r: string) => labels.ranges[r] ?? DEFAULT_LABELS.ranges[r] ?? r
  const [rangeState, setRangeState] = React.useState(defaultRange ?? ranges[0] ?? "1D")
  const range = rangeProp ?? rangeState
  const [scrub, setScrub] = React.useState<number | null>(null)
  const compact = layout === "compact"
  const points = toPoints(series?.[range])

  const places =
    decimals ??
    (price !== undefined && Math.abs(price) < 1
      ? 4
      : price !== undefined && price >= 10_000
        ? 0
        : 2)
  const money = React.useMemo(() => {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: places,
        maximumFractionDigits: places,
      })
    } catch {
      return new Intl.NumberFormat(locale, {
        minimumFractionDigits: places,
        maximumFractionDigits: places,
      })
    }
  }, [locale, currency, places])
  const pct = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        signDisplay: "exceptZero",
      }),
    [locale],
  )

  if (error) {
    return (
      <div
        data-slot="ticker-card"
        data-ticker-state="error"
        role="alert"
        className={cn(surface, "gap-2 p-4", className)}
        {...props}
      >
        <div className="flex items-center gap-2">
          <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-4 shrink-0" />
          <span className="font-medium">{labels.unavailable(symbol)}</span>
        </div>
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) ps-6 text-pretty">{error}</p>
        {onRetry ? (
          <Button size="sm" variant="outline" className="ms-6 self-start" onClick={onRetry}>
            <RotateCcwIcon />
            {labels.retry}
          </Button>
        ) : null}
      </div>
    )
  }

  if (loading || price === undefined) {
    return (
      <div
        data-slot="ticker-card"
        data-ticker-state="loading"
        aria-busy="true"
        className={cn(surface, compact && "flex-row items-center gap-4 p-3", className)}
        {...props}
      >
        <span className="sr-only">{labels.loading(symbol)}</span>
        {compact ? (
          <>
            <span aria-hidden="true" className="flex flex-1 flex-col gap-2">
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3.5 w-14" />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-24" />
            </span>
            <span aria-hidden="true" className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-6 w-20" />
            <span aria-hidden="true" className="flex flex-col items-end gap-2">
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3.5 w-16" />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-12" />
            </span>
          </>
        ) : (
          <div aria-hidden="true" className="flex flex-col gap-3 p-4">
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-32" />
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-8 w-36" />
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-24" />
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-sm) mt-2 h-28 w-full" />
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) h-7 w-48" />
          </div>
        )}
      </div>
    )
  }

  const oneDay = range === "1D" || range === "24H"
  const base = oneDay && previousClose !== undefined ? previousClose : points[0]?.v
  const active = scrub !== null ? points[scrub] : undefined
  const shown = active?.v ?? price
  const change = base !== undefined ? shown - base : undefined
  const ratio = change !== undefined && base ? change / base : undefined
  const dir = change === undefined || Math.abs(change) < 1e-9 ? "flat" : change > 0 ? "up" : "down"
  const tone =
    dir === "up"
      ? "text-(color:--chatcn-green)"
      : dir === "down"
        ? "text-(color:--chatcn-red)"
        : "text-(color:--chatcn-fg-subtle)"
  const Arrow = dir === "down" ? ArrowDownRightIcon : ArrowUpRightIcon
  const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "-" : ""}${money.format(Math.abs(v))}`
  const spokenChange =
    change !== undefined && ratio !== undefined
      ? labels.change(
          dir,
          money.format(Math.abs(change)),
          pct.format(Math.abs(ratio)).replace("+", ""),
        )
      : ""
  const period = active ? active.t : rangeWord(range)

  const changeLine =
    change !== undefined && ratio !== undefined ? (
      <span className={cn("inline-flex items-center gap-1 tabular-nums", tone)}>
        {dir === "flat" ? null : <Arrow aria-hidden="true" className="size-3.5 shrink-0" />}
        <span className="sr-only">{spokenChange}</span>
        <span aria-hidden="true">
          {signed(change)} ({pct.format(ratio)})
        </span>
      </span>
    ) : null

  const marketLine = market ? (
    <span
      className={cn(
        "inline-flex items-center gap-1.5",
        market.state === "open" ? "text-(color:--chatcn-green)" : "text-(color:--chatcn-fg-subtle)",
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-[2px] bg-current" />
      {market.label ??
        (market.state === "open"
          ? labels.marketOpen
          : market.state === "pre"
            ? labels.preMarket
            : market.state === "post"
              ? labels.afterHours
              : labels.marketClosed)}
    </span>
  ) : null

  const staleNote = stale ? (
    <span className="text-(color:--chatcn-amber) inline-flex items-center gap-1">
      <ClockIcon aria-hidden="true" className="size-3.5 shrink-0" />
      {typeof stale === "string" ? stale : labels.stale}
    </span>
  ) : null

  const chartLabel = points.length
    ? labels.chart(
        symbol,
        rangeWord(range),
        money.format(Math.min(...points.map((p) => p.v))),
        money.format(Math.max(...points.map((p) => p.v))),
      )
    : ""

  if (compact) {
    return (
      <div
        data-slot="ticker-card"
        data-ticker-state={dir}
        data-layout="compact"
        className={cn(surface, "flex-row items-center gap-4 p-3 ps-4", className)}
        {...props}
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-medium tracking-tight">{symbol}</span>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">{name}</span>
        </div>
        {points.length > 1 ? (
          <div className="w-20 shrink-0 sm:w-24">
            <PriceChart
              points={points}
              compact
              scrub={null}
              format={money.format}
              label={chartLabel}
            />
          </div>
        ) : null}
        <div className="flex shrink-0 flex-col items-end text-end">
          <span className="font-medium tabular-nums">{money.format(price)}</span>
          {change !== undefined && ratio !== undefined ? (
            <span
              className={cn("text-[0.75rem]/[1rem] inline-flex items-center gap-0.5 tabular-nums", tone)}
            >
              {dir === "flat" ? null : <Arrow aria-hidden="true" className="size-3 shrink-0" />}
              <span className="sr-only">{spokenChange}</span>
              <span aria-hidden="true">{pct.format(ratio)}</span>
            </span>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div
      data-slot="ticker-card"
      data-ticker-state={dir}
      data-layout="full"
      className={cn(surface, className)}
      {...props}
    >
      <div className="flex flex-col gap-1 px-4 pt-4">
        <div className="text-[0.8125rem]/[1.25rem] flex min-w-0 items-baseline gap-2">
          <span className="text-(color:--chatcn-fg) font-medium tracking-tight">{symbol}</span>
          {name ? <span className="text-(color:--chatcn-fg-subtle) min-w-0 truncate">{name}</span> : null}
          {exchange ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto shrink-0">
              {exchange}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-[2rem]/[2.5rem] tracking-[-0.028em] text-(color:--chatcn-fg) leading-tight font-medium tracking-tight tabular-nums">
            {money.format(shown)}
          </span>
          <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] flex items-baseline gap-2">
            {changeLine}
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) tabular-nums">{period}</span>
          </span>
        </div>
      </div>

      <div className="px-4 pt-3">
        {points.length > 1 ? (
          <PriceChart
            points={points}
            baseline={oneDay ? previousClose : undefined}
            scrub={scrub}
            onScrub={setScrub}
            format={money.format}
            label={chartLabel}
          />
        ) : (
          <div className="rounded-(--chatcn-radius-sm) bg-(color:--chatcn-bg-subtle) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) flex h-28 flex-col items-center justify-center gap-1.5 text-center">
            <ChartLineIcon aria-hidden="true" className="size-4" />
            {labels.noHistory}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-3 pb-4">
        {ranges.length > 1 ? (
          <ToggleGroup
            value={[range]}
            onValueChange={(next) => {
              const picked = next[0]
              if (!picked) return
              setScrub(null)
              setRangeState(picked)
              onRangeChange?.(picked)
            }}
            aria-label={labels.range}
            className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex h-7 items-center gap-0.5 p-0.5 pointer-coarse:h-11"
          >
            {ranges.map((r) => (
              <Toggle
                key={r}
                value={r}
                aria-label={rangeWord(r) === r ? r : `${r}, ${rangeWord(r)}`}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] inline-flex h-full min-w-9 items-center justify-center px-2 font-medium tabular-nums",
                  "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-standard) transition-[color,background-color,box-shadow] duration-150",
                  "hover:text-(color:--chatcn-fg) data-[pressed]:bg-(color:--chatcn-card) data-[pressed]:text-(color:--chatcn-fg) data-[pressed]:shadow-(--chatcn-shadow-xs)",
                )}
              >
                {r}
              </Toggle>
            ))}
          </ToggleGroup>
        ) : (
          <span />
        )}
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
          {marketLine}
          {staleNote ? (
            <>
              {marketLine ? <span aria-hidden="true">·</span> : null}
              {staleNote}
            </>
          ) : updated ? (
            <>
              {marketLine ? <span aria-hidden="true">·</span> : null}
              <span className="tabular-nums">{updated}</span>
            </>
          ) : null}
        </span>
      </div>
    </div>
  )
}

export default TickerCard
