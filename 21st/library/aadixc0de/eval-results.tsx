"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-eval-results")) {
  const style = document.createElement("style")
  style.id = "chatcn-eval-results"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type EvalCaseStatus = "passed" | "failed" | "error" | "running" | "queued"

export interface EvalCase {
  id: string
  /** The prompt or input given to the system under test. */
  input: string
  /** Reference answer, when the dataset has one. */
  expected?: string
  /** What the system produced. */
  output?: string
  /** Grader score from 0 to 1. */
  score?: number
  status: EvalCaseStatus
  latencyMs?: number
  /** Cost of this case in `currency`. Summed into the run cost. */
  cost?: number
  /** Grader name, set in mono: `llm-judge/correctness`, `exact-match`. */
  grader?: string
  /** Why the grader scored it this way. */
  reasoning?: string
  /** For `error`: what went wrong and how to fix it. */
  errorText?: string
}

export interface EvalMetrics {
  /** 0 to 1. */
  passRate?: number
  /** 0 to 1. */
  avgScore?: number
  cost?: number
  durationMs?: number
}

export interface EvalBaseline extends EvalMetrics {
  /** What the run is compared with: "main, run 212". */
  label: string
}

export type EvalFilter = "all" | "passed" | "failed"

export type EvalSortKey = "index" | "score" | "latency"

export interface EvalSort {
  key: EvalSortKey
  direction: "asc" | "desc"
}

export interface EvalResultsProps extends Omit<React.ComponentProps<"div">, "children" | "title"> {
  cases: EvalCase[]
  /** Run name. Default "Eval results". */
  title?: React.ReactNode
  /** Quiet context after the title, such as the dataset and model. */
  meta?: React.ReactNode
  /** Run metrics. Anything left out is computed from `cases`; duration is never guessed. */
  metrics?: EvalMetrics
  /** The run to compare with. Deltas show green up or red down, with arrows as backup. */
  baseline?: EvalBaseline
  /** Cases are still finishing: progress, spinners, and rows fill in as results arrive. */
  running?: boolean
  /** Cases expected in total, for progress. Defaults to `cases.length`. */
  total?: number
  /** Loading a past run: skeleton summary and rows. */
  loading?: boolean
  /** The run failed or stopped. Say what happened and how to fix it. */
  error?: React.ReactNode
  onRetry?: () => void
  /** Score at or above which a case passes, shown next to the grader's score. */
  threshold?: number
  filter?: EvalFilter
  defaultFilter?: EvalFilter
  onFilterChange?: (filter: EvalFilter) => void
  sort?: EvalSort
  defaultSort?: EvalSort
  onSortChange?: (sort: EvalSort) => void
  /** Ids of the expanded cases. */
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (expanded: string[]) => void
  /** Shown when the run has no cases. */
  emptyState?: React.ReactNode
  /** ISO 4217 code. Default `USD`. */
  currency?: string
  locale?: string
  /** Height of the table scroll area. */
  maxHeight?: number | string
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [state, setState] = React.useState(defaultValue)
  const current = value ?? state
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setState(next)
      onChange?.(next)
    },
    [value, onChange],
  )
  return [current, set] as const
}

const isFinished = (c: EvalCase) =>
  c.status === "passed" || c.status === "failed" || c.status === "error"

function computeMetrics(cases: EvalCase[], given?: EvalMetrics): EvalMetrics {
  const finished = cases.filter(isFinished)
  const passed = finished.filter((c) => c.status === "passed").length
  const scores = cases.map((c) => c.score).filter((s): s is number => typeof s === "number")
  const costs = cases.map((c) => c.cost).filter((s): s is number => typeof s === "number")
  return {
    passRate: given?.passRate ?? (finished.length ? passed / finished.length : undefined),
    avgScore:
      given?.avgScore ??
      (scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : undefined),
    cost: given?.cost ?? (costs.length ? costs.reduce((a, b) => a + b, 0) : undefined),
    durationMs: given?.durationMs,
  }
}

function sortCases(indexed: { c: EvalCase; i: number }[], sort: EvalSort) {
  const list = [...indexed]
  if (sort.key === "index") {
    if (sort.direction === "desc") list.reverse()
    return list
  }
  const pick = (c: EvalCase) => (sort.key === "score" ? c.score : c.latencyMs)
  const dir = sort.direction === "asc" ? 1 : -1
  return list.sort((a, b) => {
    const x = pick(a.c)
    const y = pick(b.c)
    // Cases without the figure (still running, or errored) always sit at the end.
    if (x === undefined && y === undefined) return a.i - b.i
    if (x === undefined) return 1
    if (y === undefined) return -1
    return (x - y) * dir || a.i - b.i
  })
}

/* -------------------------------------------------------------------------------------------------
 * EvalResults
 * -----------------------------------------------------------------------------------------------*/

const FIRST_DIRECTION: Record<EvalSortKey, EvalSort["direction"]> = {
  index: "asc",
  // Worst first and slowest first: the cases worth reading.
  score: "asc",
  latency: "desc",
}

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="spinner"
      className={cn("chatcn-spin size-3.5 shrink-0", className)}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path
        d="M8 1.75A6.25 6.25 0 0 1 14.25 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Summary
 * -----------------------------------------------------------------------------------------------*/

interface MetricSpec {
  key: keyof EvalMetrics
  label: string
  /** Which direction is good news. */
  good: "up" | "down"
  format: (value: number) => string
  /** A running total (cost, duration): a delta mid-run would compare part of a run to all of one. */
  cumulative?: boolean
  /** The delta against the baseline, formatted. */
  delta: (current: number, base: number) => { value: number; text: string }
}

function formatPercent(value: number, locale?: string) {
  return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(value)
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

function formatScore(value: number) {
  return value.toFixed(2)
}

/**
 * Money at the precision that matters: `$1.84`, `$0.042`, `$0.0031`, and `<$0.0001` for dust.
 * Small amounts keep two significant figures so per-message costs stay comparable.
 */
function formatCost(value: number, currency = "USD", locale?: string) {
  const make = (digits: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
  if (value === 0) return make(2).format(0)
  if (Math.abs(value) < 0.0001) return `<${make(4).format(0.0001)}`
  if (Math.abs(value) >= 1) return make(2).format(value)
  const digits = Math.min(4, Math.max(2, 1 - Math.floor(Math.log10(Math.abs(value)))))
  return make(digits).format(value)
}

/** A minute and up: "4 m 12 s", then "2 h 5 m", then "3 d 4 h", never "1 m 60 s". */
function formatLong(seconds: number) {
  const t = Math.round(seconds)
  if (t < 3600) return `${Math.floor(t / 60)}${NBSP}m ${t % 60}${NBSP}s`
  const h = Math.floor(t / 3600)
  if (h < 24) return `${h}${NBSP}h ${Math.floor((t % 3600) / 60)}${NBSP}m`
  return `${Math.floor(h / 24)}${NBSP}d ${h % 24}${NBSP}h`
}

function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}${NBSP}ms`
  const s = ms / 1000
  if (s < 10) return `${s.toFixed(2)}${NBSP}s`
  if (s < 60) return `${s.toFixed(1)}${NBSP}s`
  return formatLong(s)
}

function metricSpecs(currency: string, locale?: string): MetricSpec[] {
  const signed = (n: number, digits: number) =>
    `${n > 0 ? "+" : n < 0 ? "-" : ""}${Math.abs(n).toFixed(digits)}`
  const relative = (current: number, base: number) => {
    const value = base === 0 ? 0 : (current - base) / base
    return { value, text: `${signed(value * 100, Math.abs(value) < 0.1 ? 1 : 0)}%` }
  }
  return [
    {
      key: "passRate",
      label: "Pass rate",
      good: "up",
      format: (v) => formatPercent(v, locale),
      delta: (c, b) => {
        const value = (c - b) * 100
        return { value, text: `${signed(value, 1)}${NBSP}pts` }
      },
    },
    {
      key: "avgScore",
      label: "Average score",
      good: "up",
      format: formatScore,
      delta: (c, b) => ({ value: c - b, text: signed(c - b, 2) }),
    },
    {
      key: "cost",
      label: "Cost",
      good: "down",
      format: (v) => formatCost(v, currency, locale),
      cumulative: true,
      delta: relative,
    },
    {
      key: "durationMs",
      label: "Duration",
      good: "down",
      format: formatDuration,
      cumulative: true,
      delta: relative,
    },
  ]
}

/** When an icon draws itself. */
type IconDraw = "hover" | "parent" | "mount"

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
  /**
   * Draw the icon stroke by stroke (needs `chatcn-icons/draw.css` imported once, or the chatcn
   * theme, which carries the same rules). `"hover"`: when the icon is hovered or focused.
   * `"parent"` (or `true`): when the nearest `button`, `a`, `[role=button]` or
   * `[data-icon-trigger]` is. `"mount"`: once, when it appears. Reduced motion keeps the icon
   * still. Without the prop nothing is added.
   */
  draw?: boolean | IconDraw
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
      draw,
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
    const drawMode = draw === true ? "parent" : draw || undefined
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
        ...(drawMode ? { "data-draw": drawMode } : null),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) =>
        createElement(
          tag,
          drawMode
            ? // Path order is draw order: each path's index staggers it (draw.css caps it at 3).
              { key: i, ...attrs, pathLength: 1, style: { "--ci-i": i } as CSSProperties }
            : { key: i, ...attrs },
        ),
      ),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"M5 12h14"}],
]

const MinusIcon: Icon = /* @__PURE__ */ createIcon("minus", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m18.5 11.5-4.73-4.73a2.5 2.5 0 0 0-3.54 0L5.5 11.5"}],
  ["path", {"d":"M12 19v-9"}],
]

const ArrowUpIcon: Icon = /* @__PURE__ */ createIcon("arrow-up", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m5.5 12.5 4.73 4.73a2.5 2.5 0 0 0 3.54 0l4.73-4.73"}],
  ["path", {"d":"M12 5v9"}],
]

const ArrowDownIcon: Icon = /* @__PURE__ */ createIcon("arrow-down", iconNode3)

function Delta({ spec, current, base }: { spec: MetricSpec; current: number; base: number }) {
  const { value, text } = spec.delta(current, base)
  // Rounds to nothing: say so in gray rather than flash a colored +0.0.
  if (Number(text.replace(/[^\d.]/g, "")) === 0) {
    return (
      <span className="text-(color:--chatcn-fg-subtle) inline-flex items-center gap-1">
        <MinusIcon aria-hidden="true" className="size-3 shrink-0" />
        No change
      </span>
    )
  }
  const up = value > 0
  const good = (spec.good === "up") === up
  const Arrow = up ? ArrowUpIcon : ArrowDownIcon
  return (
    <span
      data-delta={good ? "better" : "worse"}
      className={cn(
        "inline-flex items-center gap-0.5 font-medium",
        good ? "text-(color:--chatcn-green)" : "text-(color:--chatcn-red)",
      )}
    >
      <Arrow aria-hidden="true" className="size-3 shrink-0" />
      <span className="sr-only">{good ? "Better: " : "Worse: "}</span>
      <span dir="ltr">{text}</span>
    </span>
  )
}

function Summary({
  metrics,
  baseline,
  loading,
  running,
  currency,
  locale,
}: {
  metrics: EvalMetrics
  baseline?: EvalBaseline
  loading: boolean
  running: boolean
  currency: string
  locale?: string
}) {
  const specs = metricSpecs(currency, locale)
  return (
    <dl
      data-slot="eval-results-summary"
      className="grid grid-cols-4 gap-x-6 gap-y-4 px-4 py-3.5 @max-[36rem]:grid-cols-2"
    >
      {specs.map((spec) => {
        const value = metrics[spec.key]
        const base = baseline?.[spec.key]
        return (
          <div key={spec.key} data-metric={spec.key} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">{spec.label}</dt>
            <dd className="flex min-w-0 flex-col gap-0.5">
              {loading ? (
                <>
                  <span
                    aria-hidden="true"
                    className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) my-1 block h-5 w-16"
                  />
                  <span
                    aria-hidden="true"
                    className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3 w-12"
                  />
                </>
              ) : (
                <>
                  <span
                    dir="ltr"
                    className={cn(
                      "text-[1.25rem]/[1.75rem] tracking-[-0.018em] self-start font-medium tracking-[-0.01em] tabular-nums",
                      value === undefined ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)",
                    )}
                  >
                    {value === undefined ? "-" : spec.format(value)}
                  </span>
                  {baseline ? (
                    <span className="text-[0.75rem]/[1rem] flex h-4 items-center tabular-nums">
                      {running && spec.cumulative ? (
                        <span className="text-(color:--chatcn-fg-subtle)">So far</span>
                      ) : value !== undefined && base !== undefined ? (
                        <Delta spec={spec} current={value} base={base} />
                      ) : (
                        <span className="text-(color:--chatcn-fg-subtle)">No baseline</span>
                      )}
                    </span>
                  ) : null}
                </>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode4)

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

const iconNode5: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * Filter
 * -----------------------------------------------------------------------------------------------*/

function FilterButton({
  label,
  count,
  pressed,
  tone,
  onPress,
}: {
  label: string
  count: number
  pressed: boolean
  tone?: "red"
  onPress: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onPress}
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] inline-flex h-7 items-center gap-1.5 px-2 tabular-nums pointer-coarse:h-11",
        "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150",
        pressed && "bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-active)",
      )}
    >
      {label}
      <span
        className={cn(
          "font-medium",
          tone === "red" && count > 0 ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
          pressed && tone !== "red" && "text-(color:--chatcn-fg)",
        )}
      >
        {count}
      </span>
    </button>
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"M10.5 7.25 8.41 5.16a2 2 0 0 0-2.82 0L3.5 7.25"}],
  ["path", {"d":"M7 20.25V8"}],
  ["path", {"d":"m13.5 16.75 2.09 2.09a2 2 0 0 0 2.82 0l2.09-2.09"}],
  ["path", {"d":"M17 3.75V16"}],
]

const ArrowUpDownIcon: Icon = /* @__PURE__ */ createIcon("arrow-up-down", iconNode6)

function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
  className,
  align = "start",
}: {
  label: string
  sortKey: EvalSortKey
  sort: EvalSort
  onSort: (key: EvalSortKey) => void
  className?: string
  align?: "start" | "end"
}) {
  const active = sort.key === sortKey
  const Icon = !active ? ArrowUpDownIcon : sort.direction === "asc" ? ArrowUpIcon : ArrowDownIcon
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
      className={cn("font-normal", className)}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "chatcn-focus group/sort rounded-(--chatcn-radius-xs) -mx-1 inline-flex h-6 items-center gap-1 px-1",
          "hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150",
          active && "text-(color:--chatcn-fg)",
          align === "end" && "flex-row-reverse",
        )}
      >
        {label}
        <Icon
          aria-hidden="true"
          className={cn(
            "size-3 shrink-0",
            !active &&
              "opacity-0 transition-opacity duration-150 group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100",
          )}
        />
      </button>
    </th>
  )
}

const iconNode7: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode7)

/**
 * Score as a figure and a 48 px bar on a shared 0 to 1 scale. The bar is ink; a tick marks the
 * pass mark, so down a column you see at a glance which side of the line each case landed on.
 */
function ScoreCell({ score, threshold }: { score?: number; threshold?: number }) {
  if (score === undefined) return <span className="text-(color:--chatcn-fg-subtle)">-</span>
  const clamped = Math.min(1, Math.max(0, score))
  const below = threshold !== undefined && score < threshold
  return (
    <span className="inline-flex items-center gap-2">
      <span className="text-(color:--chatcn-fg) w-8 text-start tabular-nums">{formatScore(score)}</span>
      <span
        aria-hidden="true"
        data-slot="eval-results-score-bar"
        className="relative flex h-2.5 w-12 items-center @max-[30rem]:hidden"
      >
        <span className="bg-(color:--chatcn-fill-active) relative h-1 w-full overflow-hidden rounded-full">
          <span
            className={cn(
              "absolute inset-y-0 start-0 rounded-full forced-colors:bg-[CanvasText]",
              below ? "bg-(color:--chatcn-fg-subtle)" : "bg-(color:--chatcn-fg-muted)",
            )}
            style={{ width: `${clamped * 100}%` }}
          />
        </span>
        {threshold !== undefined ? (
          <span
            data-slot="eval-results-threshold"
            className="bg-(color:--chatcn-fg) absolute inset-y-0 w-px -translate-x-1/2 rtl:translate-x-1/2 forced-colors:bg-[CanvasText]"
            style={{ insetInlineStart: `${Math.min(1, Math.max(0, threshold)) * 100}%` }}
          />
        ) : null}
      </span>
    </span>
  )
}

const iconNode8: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
]

const CircleIcon: Icon = /* @__PURE__ */ createIcon("circle", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode10)

const iconNode11: IconNode = [
  ["path", {"d":"m13.74 4.64 6.95 12.17a2 2 0 0 1-1.74 2.99H5.05a2 2 0 0 1-1.74-2.99l6.95-12.17a2 2 0 0 1 3.48 0"}],
  ["path", {"d":"M12 9.25V13"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const TriangleAlertIcon: Icon = /* @__PURE__ */ createIcon("triangle-alert", iconNode11)

/* -------------------------------------------------------------------------------------------------
 * Cells
 * -----------------------------------------------------------------------------------------------*/

// Status is a glyph tinted with its hue plus a plain word: no pill, so a column of results reads as
// text and the failures stand out by their ink, not by a box.
const RESULT: Record<
  EvalCaseStatus,
  { label: string; className: string; icon: React.ReactNode } | undefined
> = {
  passed: {
    label: "Pass",
    className: "text-(color:--chatcn-fg-muted) [&_svg]:text-(color:--chatcn-green)",
    icon: <CheckIcon strokeWidth={2} />,
  },
  failed: {
    label: "Fail",
    className: "text-(color:--chatcn-fg) font-medium [&_svg]:text-(color:--chatcn-red)",
    icon: <XIcon strokeWidth={2} />,
  },
  error: {
    label: "Error",
    className: "text-(color:--chatcn-fg) font-medium [&_svg]:text-(color:--chatcn-red)",
    icon: <TriangleAlertIcon />,
  },
  running: undefined,
  queued: undefined,
}

function ResultBadge({ status }: { status: EvalCaseStatus }) {
  if (status === "running") {
    return (
      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) inline-flex h-5 items-center gap-1.5">
        <Spinner className="text-(color:--chatcn-blue) size-3" />
        Running
      </span>
    )
  }
  if (status === "queued") {
    return (
      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) inline-flex h-5 items-center gap-1.5">
        <CircleIcon aria-hidden="true" className="size-2.5" />
        Queued
      </span>
    )
  }
  const result = RESULT[status]
  if (!result) return null
  return (
    <span
      key={status}
      data-slot="eval-results-badge"
      data-status={status}
      className={cn(
        "text-[0.75rem]/[1rem] inline-flex h-5 items-center gap-1.5 [&_svg]:size-3 [&_svg]:shrink-0",
        "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
        result.className,
      )}
    >
      {result.icon}
      {result.label}
    </span>
  )
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode12: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode12)

/** Copy swaps to a check with a 150 ms blur crossfade, holds for 1.5 s and announces itself. */
function CopyButton({
  value,
  label = "Copy",
  onCopy,
  onClick,
  children,
  size = "icon-sm",
  className,
  ...props
}: CopyButtonProps) {
  // A counter, not a flag: copying again while the check shows restarts the 1.5 s hold.
  const [copies, setCopies] = React.useState(0)
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copies) return
    setCopied(true)
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copies])

  // Reduced motion keeps the crossfade and drops the scale and blur.
  const layer = cn(
    "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
    "motion-reduce:scale-100 motion-reduce:blur-none motion-reduce:transition-opacity",
  )
  return (
    <Button
      {...props}
      size={size}
      aria-label={children ? undefined : copied ? "Copied" : label}
      onClick={(event) => {
        // Compose with handlers injected by wrappers such as Tooltip instead of replacing them.
        onClick?.(event)
        if (event.defaultPrevented) return
        const text = typeof value === "function" ? value() : value
        navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setCopies((n) => n + 1)
            onCopy?.(text)
          })
          // Clipboard access can be denied (insecure context, permissions). Stay quiet and unchanged.
          .catch(() => {})
      }}
      className={cn("relative", className)}
    >
      {children ? (
        <>
          <span className="relative grid size-3.5 place-items-center">
            <CopyIcon
              className={cn(
                layer,
                copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
              )}
            />
            <CheckIcon
              className={cn(
                layer,
                copied ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
              )}
            />
          </span>
          {children}
        </>
      ) : null}
      {children ? null : (
        <>
          <CopyIcon
            className={cn(
              layer,
              copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
            )}
          />
          <CheckIcon
            className={cn(
              layer,
              copied ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
            )}
          />
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </Button>
  )
}

function DetailBlock({
  label,
  children,
  copy,
  copyLabel,
  className,
}: {
  label: React.ReactNode
  children: React.ReactNode
  copy?: string
  copyLabel?: string
  className?: string
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <div className="flex h-6 items-center justify-between gap-2">
        <h4 className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-medium">{label}</h4>
        {copy ? <CopyButton size="icon-xs" value={copy} label={copyLabel} /> : null}
      </div>
      {children}
    </section>
  )
}

function CaseDetails({ item, threshold }: { item: EvalCase; threshold?: number }) {
  const text =
    "rounded-(--chatcn-radius-md) bg-(color:--chatcn-inset) chatcn-scroll text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) max-h-60 overflow-auto px-3 py-2.5 whitespace-pre-wrap [overflow-wrap:anywhere]"
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-3 ps-9 pe-4 pt-1 pb-4 @max-[36rem]:grid-cols-1 @max-[36rem]:ps-4">
      <DetailBlock label="Input" className="col-span-full" copy={item.input} copyLabel="Copy input">
        <div className={text}>{item.input}</div>
      </DetailBlock>
      <DetailBlock label="Expected">
        {item.expected !== undefined ? (
          <div className={text}>{item.expected}</div>
        ) : (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">No reference answer.</p>
        )}
      </DetailBlock>
      <DetailBlock label="Output" copy={item.output} copyLabel="Copy output">
        {item.status === "error" ? (
          <div className={cn(text, "text-(color:--chatcn-red)")}>
            {item.errorText ?? "The case failed without a message. Rerun it to see the error."}
          </div>
        ) : item.output !== undefined ? (
          <div className={text}>{item.output}</div>
        ) : (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">
            {item.status === "running" ? "Waiting for the output…" : "Not run yet."}
          </p>
        )}
      </DetailBlock>
      {item.reasoning || item.grader ? (
        <DetailBlock
          className="col-span-full"
          label={
            <span className="inline-flex items-baseline gap-2">
              Grader reasoning
              {item.grader ? (
                <span className="text-(color:--chatcn-fg-subtle) font-mono font-normal">{item.grader}</span>
              ) : null}
            </span>
          }
        >
          {item.score !== undefined ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) tabular-nums">
              Scored <span className="text-(color:--chatcn-fg) font-medium">{formatScore(item.score)}</span>
              {threshold !== undefined
                ? item.score >= threshold
                  ? `, at or above the ${formatScore(threshold)} pass mark`
                  : `, below the ${formatScore(threshold)} pass mark`
                : null}
            </p>
          ) : null}
          {item.reasoning ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) max-w-[70ch] text-pretty">
              {item.reasoning}
            </p>
          ) : null}
        </DetailBlock>
      ) : null}
    </div>
  )
}

/**
 * The results of an eval run: pass rate, average score, cost and duration against a baseline, and
 * every case with its score, latency and pass or fail. Filter by result, sort by score or latency,
 * and expand a case for the full input, output and the grader's reasoning. While running, rows
 * fill in as cases finish.
 */
export function EvalResults({
  cases,
  title = "Eval results",
  meta,
  metrics: metricsProp,
  baseline,
  running = false,
  total,
  loading = false,
  error,
  onRetry,
  threshold,
  filter: filterProp,
  defaultFilter = "all",
  onFilterChange,
  sort: sortProp,
  defaultSort = { key: "index", direction: "asc" },
  onSortChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  emptyState,
  currency = "USD",
  locale,
  maxHeight,
  className,
  ...props
}: EvalResultsProps) {
  const [filter, setFilter] = useControllable(filterProp, defaultFilter, onFilterChange)
  const [sort, setSort] = useControllable(sortProp, defaultSort, onSortChange)
  const [expanded, setExpanded] = useControllable(expandedProp, defaultExpanded, onExpandedChange)
  const bodyRef = React.useRef<HTMLTableSectionElement>(null)
  const baseId = React.useId()

  const metrics = React.useMemo(() => computeMetrics(cases, metricsProp), [cases, metricsProp])
  const counts = React.useMemo(() => {
    let passed = 0
    let failed = 0
    for (const c of cases) {
      if (c.status === "passed") passed++
      else if (c.status === "failed" || c.status === "error") failed++
    }
    return { passed, failed }
  }, [cases])
  const finished = counts.passed + counts.failed
  const expected = Math.max(total ?? cases.length, cases.length, 1)
  const progress = Math.min(1, finished / expected)

  const rows = React.useMemo(() => {
    // Case numbers come from the run order, so they stay put under any filter or sort.
    const shown = cases
      .map((c, i) => ({ c, i }))
      .filter(({ c }) =>
        filter === "all"
          ? true
          : filter === "passed"
            ? c.status === "passed"
            : c.status === "failed" || c.status === "error",
      )
    return sortCases(shown, sort)
  }, [cases, filter, sort])

  const onSort = (key: EvalSortKey) =>
    setSort(
      sort.key === key
        ? { key, direction: sort.direction === "asc" ? "desc" : "asc" }
        : { key, direction: FIRST_DIRECTION[key] },
    )

  const toggle = (id: string) =>
    setExpanded(expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id])

  // Arrow keys move between case rows; Home and End jump. Instant, never animated.
  const onBodyKeyDown = (event: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
    const buttons = Array.from(
      bodyRef.current?.querySelectorAll<HTMLButtonElement>("[data-slot='eval-results-toggle']") ??
        [],
    )
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (at === -1) return
    event.preventDefault()
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : Math.min(buttons.length - 1, Math.max(0, at + (event.key === "ArrowDown" ? 1 : -1)))
    buttons[next]?.focus()
  }

  const state = loading
    ? "loading"
    : error
      ? "error"
      : running
        ? "running"
        : cases.length === 0
          ? "empty"
          : "done"

  // Narrow tables collapse columns to zero width instead of removing them, so the details row's
  // colSpan always matches and no empty phantom columns take the case text's room. Output gives
  // way first (it also shows in the expanded row).
  const hiddenWide = "@max-[52rem]:invisible @max-[52rem]:w-0 @max-[52rem]:p-0"
  const hidden = "@max-[44rem]:invisible @max-[44rem]:w-0 @max-[44rem]:p-0"
  const hiddenNarrow = "@max-[30rem]:invisible @max-[30rem]:w-0 @max-[30rem]:p-0"

  return (
    <div
      data-slot="eval-results"
      data-eval-state={state}
      aria-busy={running || loading || undefined}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-(color:--chatcn-fg) @container relative flex min-w-0 flex-col overflow-hidden",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      {/* Header */}
      <div
        data-slot="eval-results-header"
        className="border-(color:--chatcn-border)/70 relative flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 border-b py-2 ps-4 pe-3"
      >
        <div className="flex min-w-0 flex-1 items-baseline gap-2">
          <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] shrink-0 font-medium">{title}</h3>
          {meta ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate font-mono">
              {meta}
            </span>
          ) : null}
        </div>
        {running ? (
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) inline-flex shrink-0 items-center gap-1.5 tabular-nums">
            <Spinner className="text-(color:--chatcn-blue)" />
            {`${finished} of ${expected}`}
          </span>
        ) : baseline ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 shrink truncate">
            Compared with <span className="text-(color:--chatcn-fg-muted)">{baseline.label}</span>
          </span>
        ) : null}
        {/* Determinate progress: 2 px of accent, scaled rather than resized. */}
        <span
          aria-hidden="true"
          className={cn(
            "bg-(color:--chatcn-fill) absolute inset-x-0 -bottom-px h-0.5 overflow-hidden",
            "ease-(--chatcn-ease-out) transition-opacity duration-150",
            running ? "opacity-100" : "opacity-0",
          )}
        >
          <span
            className="bg-(color:--chatcn-accent) block h-full origin-left transition-transform duration-300 ease-linear rtl:origin-right"
            style={{ transform: `scaleX(${progress})` }}
          />
        </span>
        {running ? (
          <span
            role="progressbar"
            aria-label="Cases finished"
            aria-valuemin={0}
            aria-valuemax={expected}
            aria-valuenow={finished}
            className="sr-only"
          />
        ) : null}
      </div>

      <Summary
        metrics={metrics}
        baseline={baseline}
        loading={loading}
        running={running}
        currency={currency}
        locale={locale}
      />

      {error ? (
        <div
          role="alert"
          data-slot="eval-results-error"
          className="border-(color:--chatcn-border)/70 bg-(color:--chatcn-red-bg) flex items-start gap-2.5 border-t py-2.5 ps-4 pe-3"
        >
          <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red) mt-0.5 size-4 shrink-0" />
          <div className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 flex-1 text-pretty">{error}</div>
          {onRetry ? (
            <Button size="xs" variant="outline" onClick={onRetry} className="pointer-coarse:h-11">
              <RotateCcwIcon />
              Resume run
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* Toolbar */}
      {cases.length > 0 && !loading ? (
        <div className="border-(color:--chatcn-border)/70 flex items-center gap-1 border-t px-2.5 py-1.5">
          {/* biome-ignore lint/a11y/useSemanticElements: a set of toggle buttons, not form controls */}
          <span role="group" aria-label="Filter by result" className="flex items-center gap-0.5">
            <FilterButton
              label="All"
              count={cases.length}
              pressed={filter === "all"}
              onPress={() => setFilter("all")}
            />
            <FilterButton
              label="Passed"
              count={counts.passed}
              pressed={filter === "passed"}
              onPress={() => setFilter(filter === "passed" ? "all" : "passed")}
            />
            <FilterButton
              label="Failed"
              count={counts.failed}
              tone="red"
              pressed={filter === "failed"}
              onPress={() => setFilter(filter === "failed" ? "all" : "failed")}
            />
          </span>
          <span className="flex-1" />
          {threshold !== undefined ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) pe-1.5 tabular-nums">
              Pass at {formatScore(threshold)}
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Table */}
      {cases.length === 0 && !loading ? (
        error ? null : (
          <div className="border-(color:--chatcn-border)/70 flex flex-col items-center gap-1 border-t px-4 py-10 text-center">
            {emptyState ?? (
              <>
                <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
                  {running ? "Loading the dataset…" : "No cases in this run"}
                </p>
                {running ? null : (
                  <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) max-w-sm text-pretty">
                    Add cases to the dataset, then run the eval again.
                  </p>
                )}
              </>
            )}
          </div>
        )
      ) : (
        <div style={{ maxHeight }} className="chatcn-scroll min-h-0 overflow-auto">
          <table className="text-[0.8125rem]/[1.25rem] w-full table-fixed border-collapse">
            <thead className="bg-(color:--chatcn-card) sticky top-0 z-[1]">
              <tr className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shadow-[inset_0_-1px_0_var(--chatcn-border)] [&>th]:h-8 [&>th]:text-start">
                <SortHeader
                  label="Case"
                  sortKey="index"
                  sort={sort}
                  onSort={onSort}
                  className="ps-4"
                />
                <th scope="col" className={cn("w-[18%] ps-3 font-normal", hiddenWide)}>
                  Expected
                </th>
                <th scope="col" className={cn("w-[24%] ps-3 font-normal", hidden)}>
                  Output
                </th>
                <SortHeader
                  label="Score"
                  sortKey="score"
                  sort={sort}
                  onSort={onSort}
                  className="w-28 ps-3 @max-[30rem]:w-16"
                />
                <SortHeader
                  label="Latency"
                  sortKey="latency"
                  sort={sort}
                  onSort={onSort}
                  className={cn("w-20 ps-3", hiddenNarrow)}
                />
                <th scope="col" className="w-[5.5rem] ps-3 pe-4 font-normal">
                  Result
                </th>
              </tr>
            </thead>
            <tbody ref={bodyRef} onKeyDown={onBodyKeyDown}>
              {loading
                ? Array.from({ length: 5 }, (_, i) => (
                    <tr key={i} className="h-10 shadow-[inset_0_-1px_0_var(--chatcn-border)]">
                      <td className="ps-4">
                        <span
                          className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3"
                          style={{ width: `${70 - i * 8}%` }}
                        />
                      </td>
                      <td className={cn("ps-3", hiddenWide)}>
                        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3 w-3/4" />
                      </td>
                      <td className={cn("ps-3", hidden)}>
                        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3 w-4/5" />
                      </td>
                      <td className="ps-3">
                        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3 w-8" />
                      </td>
                      <td className={cn("ps-3", hiddenNarrow)}>
                        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3 w-10" />
                      </td>
                      <td className="ps-3 pe-4">
                        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-5 w-11" />
                      </td>
                    </tr>
                  ))
                : null}
              {!loading && rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-4 py-8 text-center"
                  >
                    {filter === "passed" ? "No passed cases yet." : "No failed cases."}{" "}
                    <button
                      type="button"
                      onClick={() => setFilter("all")}
                      className="chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg) underline underline-offset-2"
                    >
                      Show all
                    </button>
                  </td>
                </tr>
              ) : null}
              {loading
                ? null
                : rows.map(({ c, i }) => {
                    const open = expanded.includes(c.id)
                    const detailsId = `${baseId}-${c.id}`
                    return (
                      <React.Fragment key={c.id}>
                        <tr
                          data-slot="eval-results-case"
                          data-eval-status={c.status}
                          data-open={open ? "" : undefined}
                          className={cn(
                            "group/case relative h-10 align-middle",
                            "hover:bg-(color:--chatcn-fill-hover) ease-(--chatcn-ease-standard) transition-colors duration-150",
                            !open && "shadow-[inset_0_-1px_0_var(--chatcn-border)]",
                          )}
                        >
                          <td className="ps-2">
                            <button
                              type="button"
                              data-slot="eval-results-toggle"
                              aria-expanded={open}
                              aria-controls={open ? detailsId : undefined}
                              onClick={() => toggle(c.id)}
                              className={cn(
                                "rounded-(--chatcn-radius-sm) flex h-8 w-full min-w-0 items-center gap-1.5 ps-1 text-start outline-none",
                                "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
                                // The whole row is the hit area; the button stays the one focus stop.
                                "after:absolute after:inset-0 after:content-['']",
                              )}
                            >
                              <ChevronRightIcon
                                aria-hidden="true"
                                className={cn(
                                  "text-(color:--chatcn-fg-subtle) size-3.5 shrink-0 rtl:-scale-x-100",
                                  "ease-(--chatcn-ease-out) transition-transform duration-150 motion-reduce:transition-none",
                                  open && "rotate-90 rtl:-rotate-90",
                                )}
                              />
                              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) w-6 shrink-0 tabular-nums">
                                {i + 1}
                              </span>
                              <span
                                dir="auto"
                                className="text-(color:--chatcn-fg) min-w-0 flex-1 truncate text-start"
                              >
                                {c.input}
                              </span>
                            </button>
                          </td>
                          <td
                            dir="auto"
                            className={cn(
                              "text-(color:--chatcn-fg-muted) truncate ps-3 text-start",
                              hiddenWide,
                            )}
                          >
                            {c.expected ?? <span className="text-(color:--chatcn-fg-subtle)">-</span>}
                          </td>
                          <td dir="auto" className={cn("truncate ps-3 text-start", hidden)}>
                            {c.status === "error" ? (
                              <span className="text-(color:--chatcn-red)">
                                {c.errorText ?? "Failed to run"}
                              </span>
                            ) : c.output !== undefined ? (
                              <span className="text-(color:--chatcn-fg)">{c.output}</span>
                            ) : c.status === "running" ? (
                              <span className="text-(color:--chatcn-fg-subtle)">Generating…</span>
                            ) : (
                              <span className="text-(color:--chatcn-fg-subtle)">-</span>
                            )}
                          </td>
                          <td className="ps-3">
                            <ScoreCell score={c.score} threshold={threshold} />
                          </td>
                          <td
                            className={cn("text-(color:--chatcn-fg-muted) ps-3 tabular-nums", hiddenNarrow)}
                          >
                            {c.latencyMs !== undefined ? (
                              <span dir="ltr">{formatDuration(c.latencyMs)}</span>
                            ) : (
                              <span className="text-(color:--chatcn-fg-subtle)">-</span>
                            )}
                          </td>
                          <td className="ps-3 pe-4">
                            <ResultBadge status={c.status} />
                          </td>
                        </tr>
                        {open ? (
                          <tr
                            id={detailsId}
                            data-slot="eval-results-details"
                            className="shadow-[inset_0_-1px_0_var(--chatcn-border)]"
                          >
                            <td colSpan={6} className="p-0">
                              <CaseDetails item={c} threshold={threshold} />
                            </td>
                          </tr>
                        ) : null}
                      </React.Fragment>
                    )
                  })}
            </tbody>
          </table>
        </div>
      )}

      <span aria-live="polite" className="sr-only">
        {!running && !loading && cases.length > 0
          ? `${counts.passed} passed, ${counts.failed} failed`
          : ""}
      </span>
    </div>
  )
}

export default EvalResults
