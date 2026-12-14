"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-chart-1:oklch(0.560 0.170 255);--chatcn-chart-2:oklch(0.700 0.150 70);--chatcn-chart-3:oklch(0.600 0.120 170);--chatcn-chart-4:oklch(0.580 0.200 340);--chatcn-chart-5:oklch(0.640 0.170 40);--chatcn-chart-6:oklch(0.540 0.160 295);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-chart-1:oklch(0.700 0.150 252);--chatcn-chart-2:oklch(0.800 0.140 74);--chatcn-chart-3:oklch(0.740 0.120 170);--chatcn-chart-4:oklch(0.720 0.170 345);--chatcn-chart-5:oklch(0.740 0.150 45);--chatcn-chart-6:oklch(0.720 0.140 300);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-chart")) {
  const style = document.createElement("style")
  style.id = "chatcn-chart"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Proportion bar: the pie alternative. One 100% bar, 2 px gaps, labelled rows underneath.
 * -----------------------------------------------------------------------------------------------*/

export interface ProportionItem {
  label: string
  value: number
}

export interface ProportionBarProps extends React.ComponentProps<"div"> {
  items: ProportionItem[]
  format?: (value: number) => string
  /** Bar thickness in px. */
  size?: number
  /** Hide the labelled rows under the bar. */
  hideLabels?: boolean
  streaming?: boolean
  highlight?: string
}

/* -------------------------------------------------------------------------------------------------
 * Encodings
 *
 * Series take the categorical chart palette (`--chatcn-chart-1` to `-6`): hues picked to stay
 * distinct for the common color blindness types. Lines also keep distinct dash patterns and end
 * markers, and every chart has a legend and a data table, so no series depends on hue alone.
 * -----------------------------------------------------------------------------------------------*/

type Fill =
  | { kind: "solid"; color: string }
  | { kind: "hatch" | "dots"; color: string; ground: string; angle: number }

const FILLS: Fill[] = [
  { kind: "solid", color: "var(--chatcn-chart-1)" },
  { kind: "solid", color: "var(--chatcn-chart-2)" },
  { kind: "solid", color: "var(--chatcn-chart-3)" },
  { kind: "solid", color: "var(--chatcn-chart-4)" },
  { kind: "solid", color: "var(--chatcn-chart-5)" },
  { kind: "solid", color: "var(--chatcn-chart-6)" },
]

/* -------------------------------------------------------------------------------------------------
 * Swatches and patterns
 * -----------------------------------------------------------------------------------------------*/

function PatternDefs({ id }: { id: string }) {
  return (
    <defs>
      {FILLS.map((fill, i) =>
        fill.kind === "solid" ? null : (
          <pattern
            key={i}
            id={`${id}-p${i}`}
            patternUnits="userSpaceOnUse"
            width={fill.kind === "dots" ? 4 : 5}
            height={fill.kind === "dots" ? 4 : 5}
            patternTransform={fill.kind === "hatch" ? `rotate(${fill.angle})` : undefined}
          >
            <rect width="5" height="5" fill={fill.ground} />
            {fill.kind === "hatch" ? (
              <line x1="0" y1="0" x2="0" y2="5" stroke={fill.color} strokeWidth="2" />
            ) : (
              <circle cx="2" cy="2" r="0.9" fill={fill.color} />
            )}
          </pattern>
        ),
      )}
    </defs>
  )
}

function fillFor(id: string, index: number) {
  const fill = FILLS[index % FILLS.length] as Fill
  return fill.kind === "solid" ? fill.color : `url(#${id}-p${index % FILLS.length})`
}

type Marker = "circle" | "square" | "diamond" | "triangle"

const STROKES: { color: string; dash?: string; marker: Marker }[] = [
  { color: "var(--chatcn-chart-1)", marker: "circle" },
  { color: "var(--chatcn-chart-2)", marker: "square" },
  { color: "var(--chatcn-chart-3)", dash: "6 4", marker: "diamond" },
  { color: "var(--chatcn-chart-4)", dash: "2 4", marker: "triangle" },
  { color: "var(--chatcn-chart-5)", marker: "circle" },
  { color: "var(--chatcn-chart-6)", dash: "6 4", marker: "square" },
]

/** Legend and tooltip key. Mirrors the mark: a filled square for bars, a short stroke for lines. */
function SeriesKey({ index, kind }: { index: number; kind: "fill" | "line" }) {
  const id = React.useId()
  if (kind === "line") {
    const stroke = STROKES[index % STROKES.length] as (typeof STROKES)[number]
    return (
      <svg aria-hidden="true" width="14" height="8" className="shrink-0 overflow-visible">
        <line
          x1="1"
          y1="4"
          x2="13"
          y2="4"
          stroke={stroke.color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={stroke.dash ? stroke.dash.replace("6 4", "4 3") : undefined}
        />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" width="10" height="10" className="shrink-0">
      <PatternDefs id={id} />
      <rect width="10" height="10" rx="2.5" fill={fillFor(id, index)} />
    </svg>
  )
}

export function ProportionBar({
  items,
  format = (v) => String(v),
  size = 12,
  hideLabels,
  streaming,
  highlight,
  className,
  ...props
}: ProportionBarProps) {
  const id = React.useId()
  const positive = items.filter((it) => it.value > 0)
  const total = positive.reduce((n, it) => n + it.value, 0)
  const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })
  return (
    <div data-slot="proportion-bar" className={cn("flex flex-col gap-3", className)} {...props}>
      <div className="flex w-full gap-0.5 overflow-hidden" style={{ height: size }}>
        {total === 0 ? (
          <div className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-full flex-1" />
        ) : (
          positive.map((it, _i) => (
            <svg
              key={it.label}
              aria-hidden="true"
              data-slot="chart-mark"
              data-enter={streaming ? "fade" : undefined}
              className={cn(
                "h-full min-w-0.5 shrink-0 first:rounded-s-[4px] last:rounded-e-[4px]",
                "ease-(--chatcn-ease-out) transition-[opacity] duration-150",
                highlight !== undefined && highlight !== it.label && "opacity-40",
              )}
              style={{ flexBasis: `calc(${(it.value / total) * 100}% - 2px)`, flexGrow: 1 }}
            >
              <PatternDefs id={id} />
              <rect width="100%" height="100%" fill={fillFor(id, items.indexOf(it))} />
            </svg>
          ))
        )}
      </div>
      {hideLabels ? null : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-4 gap-y-1.5">
          {items.map((it, i) => (
            <li key={it.label} className="text-[0.8125rem]/[1.25rem] flex min-w-0 items-center gap-2">
              <SeriesKey index={i} kind="fill" />
              <span className="text-(color:--chatcn-fg-muted) min-w-0 truncate">{it.label}</span>
              <span className="text-(color:--chatcn-fg) ms-auto shrink-0 font-medium tabular-nums">
                {total > 0 ? percent.format(Math.max(0, it.value) / total) : "-"}
              </span>
              <span className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] shrink-0 tabular-nums">
                {format(it.value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ChartType = "bar" | "line" | "area" | "proportion"

export type ChartDatum = Record<string, string | number | null | undefined>

export interface ChartSeries {
  /** Field in each datum that holds this series' value. */
  key: string
  /** Name shown in the legend, tooltip and table. Defaults to a readable `key`. */
  label?: string
}

export type ChartValueFormat = "number" | "compact" | "percent" | "currency"

export interface ChartProps extends Omit<React.ComponentProps<"figure">, "title"> {
  type?: ChartType
  /** One object per category or point. Partial arrays render as they stream. */
  data?: ChartDatum[]
  /** Field that holds the category or x value. Defaults to `label`. */
  xKey?: string
  /** Value fields. Defaults to `["value"]`. At most six series are encoded. */
  series?: Array<string | ChartSeries>
  title?: React.ReactNode
  description?: React.ReactNode
  /** `horizontal` bars suit long category names and rankings. */
  layout?: "vertical" | "horizontal"
  /** Stack bar series instead of grouping them. */
  stacked?: boolean
  /** Plot height in px. The frame holds it from the first paint, so nothing shifts. */
  height?: number
  valueFormat?: ChartValueFormat
  /** Unit after each value, joined with a non-breaking space: `ms`, `MB`. */
  unit?: string
  /** ISO currency for `valueFormat="currency"`. Defaults to USD. */
  currency?: string
  /** Custom value formatter. Wins over `valueFormat` and `unit`. */
  format?: (value: number) => string
  locale?: string
  /** Fixed value domain. Pass one while streaming so the axis never rescales under the reader. */
  domain?: [number, number]
  /** Slots to reserve while points stream in, so earlier points never move. */
  expectedCount?: number
  /** Direct value labels. `auto` labels when every label fits. */
  valueLabels?: "auto" | "all" | "none"
  /** Category to emphasize. The rest step back. */
  highlight?: string
  /** One sentence for screen readers. Generated from the data when omitted. */
  summary?: string
  /** Nothing to draw yet: a static skeleton at the final size. */
  loading?: boolean
  /** More points may arrive. New marks reveal once, old ones stay put. */
  streaming?: boolean
  /** Rendering failed. The table stays available when there is data. */
  error?: React.ReactNode
  /** Shown when the data is empty and nothing is streaming. */
  empty?: React.ReactNode
  /** Source line under the plot. */
  footer?: React.ReactNode
  variant?: "card" | "plain"
  view?: "chart" | "table"
  defaultView?: "chart" | "table"
  onViewChange?: (view: "chart" | "table") => void
}

const MAX_SERIES = 6

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function humanize(key: string) {
  const words = key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
  return words.charAt(0).toUpperCase() + words.slice(1).toLowerCase()
}

function normalizeSeries(series: ChartProps["series"]): Required<ChartSeries>[] {
  const list = series && series.length > 0 ? series : ["value"]
  return list
    .slice(0, MAX_SERIES)
    .map((s) =>
      typeof s === "string"
        ? { key: s, label: humanize(s) }
        : { key: s.key, label: s.label ?? humanize(s.key) },
    )
}

const NBSP = " "

function makeFormatter({
  format,
  valueFormat = "number",
  unit,
  currency = "USD",
  locale = "en-US",
}: Pick<ChartProps, "format" | "valueFormat" | "unit" | "currency" | "locale">) {
  if (format) return { full: format, tick: format }
  const options: Intl.NumberFormatOptions =
    valueFormat === "currency"
      ? { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }
      : valueFormat === "percent"
        ? { style: "percent", maximumFractionDigits: 1 }
        : { maximumFractionDigits: 2 }
  const full = new Intl.NumberFormat(locale, options)
  const compact = new Intl.NumberFormat(locale, {
    ...options,
    notation: "compact",
    maximumFractionDigits: 1,
  })
  const suffix = unit ? `${NBSP}${unit}` : ""
  const useCompact = valueFormat === "compact"
  return {
    full: (v: number) => `${(useCompact ? compact : full).format(v)}${suffix}`,
    // Ticks compact from 1,000 up so the gutter stays narrow.
    tick: (v: number) => `${(Math.abs(v) >= 1000 ? compact : full).format(v)}${suffix}`,
  }
}

function useWidth<T extends HTMLElement>() {
  const [node, setNode] = React.useState<T | null>(null)
  const [width, setWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!node) return
    setWidth(node.getBoundingClientRect().width)
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [node])
  return [setNode, width] as const
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value)
    return Number.isFinite(n) ? n : null
  }
  return null
}

/* -------------------------------------------------------------------------------------------------
 * Chart
 * -----------------------------------------------------------------------------------------------*/

function describe(
  type: ChartType,
  data: ChartDatum[],
  xKey: string,
  series: Required<ChartSeries>[],
  format: (v: number) => string,
) {
  if (data.length === 0) return "Chart with no data yet."
  const kind =
    type === "bar"
      ? "Bar chart"
      : type === "line"
        ? "Line chart"
        : type === "area"
          ? "Area chart"
          : "Proportion bar"
  const first = String(data[0]?.[xKey] ?? "")
  const last = String(data.at(-1)?.[xKey] ?? "")
  const parts = series.map((s) => {
    let max: { v: number; at: string } | null = null
    for (const d of data) {
      const v = toNumber(d[s.key])
      if (v !== null && (!max || v > max.v)) max = { v, at: String(d[xKey] ?? "") }
    }
    return max ? `${s.label} peaks at ${format(max.v)} (${max.at})` : `${s.label} has no values`
  })
  return `${kind}, ${data.length} ${data.length === 1 ? "point" : "points"} from ${first} to ${last}. ${parts.join(". ")}. Use arrow keys to read values.`
}

/* -------------------------------------------------------------------------------------------------
 * Motion: each mark reveals from its baseline with clip-path when it is inserted. CSS animations
 * run on insert only, so re-renders never replay them and streamed points reveal on their own.
 * -----------------------------------------------------------------------------------------------*/

const chartCss = `
@keyframes chatcn-chart-rise { from { clip-path: inset(100% 0 0 0) } to { clip-path: inset(0 0 0 0) } }
@keyframes chatcn-chart-grow { from { clip-path: inset(0 100% 0 0) } to { clip-path: inset(0 0 0 0) } }
@keyframes chatcn-chart-fade { from { opacity: 0 } to { opacity: 1 } }
[data-slot=chart-mark][data-enter=rise] { animation: chatcn-chart-rise 280ms var(--chatcn-ease-out) both }
[data-slot=chart-mark][data-enter=grow] { animation: chatcn-chart-grow 280ms var(--chatcn-ease-out) both }
[data-slot=chart-mark][data-enter=draw] { animation: chatcn-chart-grow 300ms var(--chatcn-ease-out) both }
[data-slot=chart-mark][data-enter=fade] { animation: chatcn-chart-fade 200ms var(--chatcn-ease-out) both }
@media (prefers-reduced-motion: reduce) {
  [data-slot=chart-mark][data-enter] { animation: chatcn-chart-fade 150ms linear both }
}
`

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "rounded-(--chatcn-radius-sm) bg-(color:--chatcn-fg) text-[0.75rem]/[1rem] text-(color:--chatcn-bg) shadow-(--chatcn-shadow-md) flex max-w-xs origin-(--transform-origin) items-center gap-2 px-2 py-1 font-medium text-pretty",
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-125",
              "data-[ending-style]:scale-97 data-[ending-style]:opacity-0 data-[ending-style]:duration-100 data-[starting-style]:scale-97 data-[starting-style]:opacity-0",
              // Once one tooltip is open, the next appears without animation. Reduced motion keeps
              // only the fade.
              "data-[instant]:transition-none motion-reduce:transition-opacity motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100",
            )}
          >
            {content}
            {shortcut ? <span className="font-normal opacity-60">{shortcut}</span> : null}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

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
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"M6.25 9h11.5"}],
  ["path", {"d":"M6.25 15H9"}],
  ["path", {"d":"M15 15h2.75"}],
  ["path", {"d":"M12 12v5.75"}],
]

const TableIcon: Icon = /* @__PURE__ */ createIcon("table", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 3v15a3 3 0 0 0 3 3h15"}],
  ["path", {"d":"M8 18v-4"}],
  ["path", {"d":"M12.75 18V6"}],
  ["path", {"d":"M17.5 18v-8"}],
]

const ChartColumnIcon: Icon = /* @__PURE__ */ createIcon("chart-column", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 3v15a3 3 0 0 0 3 3h15"}],
  ["path", {"d":"m7 16 2.73-4a1.5 1.5 0 0 1 2.3-.22l.8.8a1.5 1.5 0 0 0 2.22-.12L19.5 7"}],
]

const ChartLineIcon: Icon = /* @__PURE__ */ createIcon("chart-line", iconNode3)

const TYPE_ICON: Record<ChartType, React.ReactNode> = {
  bar: <ChartColumnIcon />,
  line: <ChartLineIcon />,
  area: <ChartLineIcon />,
  proportion: <ChartColumnIcon />,
}

/* -------------------------------------------------------------------------------------------------
 * Skeleton: static blocks in the shape of the chart. No shimmer.
 * -----------------------------------------------------------------------------------------------*/

const SKELETON_BARS = [0.42, 0.66, 0.5, 0.82, 0.58, 0.74, 0.36]

function ChartSkeleton({
  type,
  height,
  layout,
}: {
  type: ChartType
  height: number
  layout: string
}) {
  if (type === "proportion") {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <div className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-full" />
        <div className="grid grid-cols-2 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3.5"
              style={{ width: `${70 - i * 9}%` }}
            />
          ))}
        </div>
      </div>
    )
  }
  if (type === "bar" && layout === "horizontal") {
    return (
      <div aria-hidden="true" className="flex flex-col justify-around" style={{ height }}>
        {SKELETON_BARS.slice(0, 5).map((v, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-20 shrink-0" />
            <div className="bg-(color:--chatcn-fill) h-4 rounded-e-[4px]" style={{ width: `${v * 70}%` }} />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div aria-hidden="true" className="relative flex gap-3" style={{ height }}>
      <div className="flex w-8 shrink-0 flex-col justify-between py-0.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) ms-auto h-2.5 w-6" />
        ))}
      </div>
      <div className="border-(color:--chatcn-border) relative flex flex-1 items-end justify-around gap-2 border-b pb-px">
        {type === "bar" ? (
          SKELETON_BARS.map((v, i) => (
            <div
              key={i}
              className="bg-(color:--chatcn-fill) w-full max-w-6 rounded-t-[4px]"
              style={{ height: `${v * 100}%` }}
            />
          ))
        ) : (
          <svg
            aria-hidden="true"
            className="absolute inset-0 size-full"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            <path
              d="M0,70 C15,62 25,66 38,52 C50,40 62,48 74,36 C84,27 92,30 100,22"
              fill="none"
              stroke="var(--chatcn-gray-300)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Plot
 * -----------------------------------------------------------------------------------------------*/

interface PlotProps {
  type: Exclude<ChartType, "proportion">
  data: ChartDatum[]
  xKey: string
  series: Required<ChartSeries>[]
  layout: "vertical" | "horizontal"
  stacked: boolean
  height: number
  width: number
  fmt: { full: (v: number) => string; tick: (v: number) => string }
  domain?: [number, number]
  expectedCount?: number
  valueLabels: "auto" | "all" | "none"
  highlight?: string
  streaming: boolean
  summary: string
  tableId: string
  /** Reports whether line end labels fit, so the legend can step aside. */
  onEndLabels?: (fit: boolean) => void
}

/** Round numbers for an axis: steps of 1, 2, 2.5 or 5 times a power of ten. */
function niceTicks(min: number, max: number, count = 4) {
  if (min === max) max = min + 1
  const span = max - min
  const raw = span / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * power >= raw) ?? 10) * power
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(10)))
  return { ticks, lo, hi }
}

function findLast<T>(list: T[], fn: (item: T) => boolean) {
  for (let i = list.length - 1; i >= 0; i--) if (fn(list[i] as T)) return i
  return -1
}

const PAD_TOP = 8

const X_AXIS = 24

const AXIS_FONT = "12px Geist, ui-sans-serif, system-ui, sans-serif"

let measureCtx: CanvasRenderingContext2D | null | undefined

/** Text width for label fitting. Falls back to an average glyph width outside the browser. */
function textWidth(text: string, font = AXIS_FONT) {
  if (measureCtx === undefined) {
    measureCtx =
      typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d")
  }
  if (!measureCtx) return text.length * 6.6
  measureCtx.font = font
  return measureCtx.measureText(text).width
}

/**
 * The interactive layer: one focus stop for the whole plot. Arrow keys walk the categories, the
 * pointer snaps to the nearest one, and a polite live region reads the active values.
 */
function PlotFrame({
  width,
  height,
  summary,
  tableId,
  count,
  labels,
  active,
  setActive,
  setViaKeyboard,
  onFocusChange,
  axis,
  bandOf,
  tooltip,
  children,
}: {
  width: number
  height: number
  summary: string
  tableId: string
  count: number
  labels: string[]
  active: number | null
  setActive: (i: number | null) => void
  setViaKeyboard: (v: boolean) => void
  onFocusChange: () => void
  axis: "x" | "y"
  bandOf: (pos: number) => number
  tooltip: React.ReactNode
  children: React.ReactNode
}) {
  const filled = labels.length
  const clamp = (i: number) => Math.max(0, Math.min(filled - 1, i))
  return (
    // biome-ignore lint/a11y/useSemanticElements: a focusable chart region, not a set of form controls
    <div
      data-slot="chart-plot"
      tabIndex={filled > 0 ? 0 : undefined}
      role="group"
      aria-roledescription="chart"
      aria-label={summary}
      aria-describedby={tableId}
      className="chatcn-focus rounded-(--chatcn-radius-sm) relative outline-none select-none"
      style={{ height }}
      onPointerMove={(event) => {
        if (filled === 0) return
        const rect = event.currentTarget.getBoundingClientRect()
        const pos = axis === "x" ? event.clientX - rect.left : event.clientY - rect.top
        setViaKeyboard(false)
        setActive(clamp(bandOf(pos)))
      }}
      onPointerLeave={() => {
        setActive(null)
        onFocusChange()
      }}
      onBlur={() => setActive(null)}
      onKeyDown={(event) => {
        if (filled === 0) return
        const keys: Record<string, number> = {
          ArrowRight: 1,
          ArrowDown: 1,
          ArrowLeft: -1,
          ArrowUp: -1,
        }
        if (event.key in keys) {
          event.preventDefault()
          setViaKeyboard(true)
          setActive(clamp(active === null ? 0 : active + (keys[event.key] as number)))
        } else if (event.key === "Home" || event.key === "End") {
          event.preventDefault()
          setViaKeyboard(true)
          setActive(event.key === "Home" ? 0 : filled - 1)
        } else if (event.key === "Escape") {
          setActive(null)
        }
      }}
    >
      {width > 0 ? (
        <svg
          aria-hidden="true"
          width={width}
          height={height}
          className="block overflow-visible"
          data-count={count}
        >
          {children}
        </svg>
      ) : null}
      {tooltip}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Tooltip
 * -----------------------------------------------------------------------------------------------*/

interface TooltipRow {
  index: number
  label: string
  value: string
}

function ChartTooltip({
  title,
  rows,
  kind,
  left,
  top,
  containerWidth,
  instant,
}: {
  title: string
  rows: TooltipRow[]
  kind: "fill" | "line"
  left: number
  top: number
  containerWidth: number
  instant: boolean
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [w, setW] = React.useState(140)
  React.useLayoutEffect(() => {
    if (ref.current) setW(ref.current.offsetWidth)
  })
  // Sit to the right of the pointer, flip left near the edge.
  const x = left + 12 + w > containerWidth ? Math.max(0, left - 12 - w) : left + 12
  return (
    <div
      ref={ref}
      data-slot="chart-tooltip"
      aria-hidden="true"
      style={{ transform: `translate(${x}px, ${top}px)` }}
      className={cn(
        "rounded-(--chatcn-radius-md) bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-md) pointer-events-none absolute start-0 top-0 z-10 min-w-28 px-2.5 py-2",
        "dark:shadow-(--chatcn-shadow-border)",
        !instant && "motion-safe:animate-[chatcn-tooltip-in_125ms_var(--chatcn-ease-out)]",
      )}
    >
      <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) mb-1 whitespace-nowrap">{title}</p>
      <ul className="flex flex-col gap-0.5">
        {rows.map((row) => (
          <li key={row.index} className="flex items-center gap-2 whitespace-nowrap">
            {rows.length > 1 ? <SeriesKey index={row.index} kind={kind} /> : null}
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-medium tabular-nums">
              {row.value}
            </span>
            {rows.length > 1 ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{row.label}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

function valueText(value: unknown, format: (v: number) => string) {
  const n = toNumber(value)
  return n === null ? "No value" : format(n)
}

function rowExtent(
  d: ChartDatum | undefined,
  series: Required<ChartSeries>[],
  stacked: boolean,
  scale: (v: number) => number,
  zero: number,
) {
  if (!d) return 0
  if (stacked) return scale(series.reduce((n, s) => n + Math.max(0, toNumber(d[s.key]) ?? 0), 0))
  return Math.max(zero, ...series.map((s) => scale(toNumber(d[s.key]) ?? 0)))
}

function truncate(text: string, max: number) {
  if (textWidth(text) <= max) return text
  let t = text
  while (t.length > 1 && textWidth(`${t}…`) > max) t = t.slice(0, -1)
  return `${t.trimEnd()}…`
}

/** A bar with a 4 px rounded data end and a square end at the baseline. */
function barPath(
  x: number,
  y: number,
  w: number,
  h: number,
  end: "top" | "bottom" | "right" | "left",
  rounded = true,
) {
  if (w <= 0 || h <= 0) return ""
  const r = rounded ? Math.min(4, w / 2, h / 2) : 0
  const x2 = x + w
  const y2 = y + h
  switch (end) {
    case "top":
      return `M${x},${y2}V${y + r}Q${x},${y} ${x + r},${y}H${x2 - r}Q${x2},${y} ${x2},${y + r}V${y2}Z`
    case "bottom":
      return `M${x},${y}V${y2 - r}Q${x},${y2} ${x + r},${y2}H${x2 - r}Q${x2},${y2} ${x2},${y2 - r}V${y}Z`
    case "right":
      return `M${x},${y}H${x2 - r}Q${x2},${y} ${x2},${y + r}V${y2 - r}Q${x2},${y2} ${x2 - r},${y2}H${x}Z`
    case "left":
      return `M${x2},${y}H${x + r}Q${x},${y} ${x},${y + r}V${y2 - r}Q${x},${y2} ${x + r},${y2}H${x2}Z`
  }
}

function MarkerShape({
  marker,
  x,
  y,
  color,
  r = 4,
}: {
  marker: Marker
  x: number
  y: number
  color: string
  r?: number
}) {
  // Every marker wears a 2 px ring in the surface color so it stays legible where lines cross.
  const ring = { stroke: "var(--chatcn-card)", strokeWidth: 2, paintOrder: "stroke" as const }
  switch (marker) {
    case "square":
      return (
        <rect
          x={x - r * 0.85}
          y={y - r * 0.85}
          width={r * 1.7}
          height={r * 1.7}
          rx={1}
          fill={color}
          {...ring}
        />
      )
    case "diamond":
      return (
        <path
          d={`M${x},${y - r * 1.15}L${x + r * 1.15},${y}L${x},${y + r * 1.15}L${x - r * 1.15},${y}Z`}
          fill={color}
          {...ring}
        />
      )
    case "triangle":
      return (
        <path
          d={`M${x},${y - r * 1.1}L${x + r * 1.1},${y + r * 0.8}L${x - r * 1.1},${y + r * 0.8}Z`}
          fill={color}
          {...ring}
        />
      )
    default:
      return <circle cx={x} cy={y} r={r} fill={color} {...ring} />
  }
}

function Plot(props: PlotProps) {
  const {
    type,
    data,
    xKey,
    series,
    layout,
    stacked,
    height,
    width,
    fmt,
    domain,
    expectedCount,
    valueLabels,
    highlight,
    streaming,
    summary,
    tableId,
    onEndLabels,
  } = props
  const id = React.useId()
  const [active, setActive] = React.useState<number | null>(null)
  const [viaKeyboard, setViaKeyboard] = React.useState(false)
  const [shownOnce, setShownOnce] = React.useState(false)
  const horizontal = type === "bar" && layout === "horizontal"
  const isLine = type === "line" || type === "area"
  const multi = series.length > 1

  // Value domain: zero-based for bars and areas, data-fitted for lines.
  const values: number[] = []
  for (const d of data) {
    if (stacked && type === "bar") {
      let pos = 0
      let neg = 0
      for (const s of series) {
        const v = toNumber(d[s.key]) ?? 0
        if (v >= 0) pos += v
        else neg += v
      }
      values.push(pos, neg)
    } else for (const s of series) values.push(toNumber(d[s.key]) ?? 0)
  }
  const dataMin = values.length ? Math.min(...values) : 0
  const dataMax = values.length ? Math.max(...values) : 1
  let lo = domain?.[0] ?? Math.min(0, dataMin)
  let hi = domain?.[1] ?? Math.max(0, dataMax)
  if (type === "line" && !domain && dataMin > 0) {
    // Lines need not start at zero; leave a little air under the lowest point.
    lo = Math.max(0, dataMin - (dataMax - dataMin) * 0.25)
  }
  const nice = niceTicks(lo, hi, horizontal ? 4 : height < 160 ? 3 : 4)
  if (!domain) {
    lo = nice.lo
    hi = nice.hi
  }
  const ticks = nice.ticks.filter((t) => t >= lo - 1e-9 && t <= hi + 1e-9)

  const count = Math.max(data.length, expectedCount ?? 0, 1)
  const labels = data.map((d) => String(d[xKey] ?? ""))

  // Lines get a right gutter for direct end labels when they fit.
  const endLabels = isLine
    ? series.map((s) => {
        const lastIdx = findLast(data, (d) => toNumber(d[s.key]) !== null)
        return { s, lastIdx, text: multi ? s.label : "" }
      })
    : []
  const plotH = height - PAD_TOP - X_AXIS
  const yOf = (v: number) => PAD_TOP + plotH - ((v - lo) / (hi - lo || 1)) * plotH
  // End label positions for lines; drop them if any two would collide. Vertical positions do not
  // depend on the width, so this decides the right gutter before the x scale exists.
  const ends = endLabels
    .filter((e) => e.lastIdx >= 0)
    .map((e) => ({ ...e, y: yOf(toNumber(data[e.lastIdx]?.[e.s.key]) ?? 0) }))
  const sorted = [...ends].sort((a, b) => a.y - b.y)
  const collide = sorted.some((e, i) => i > 0 && e.y - (sorted[i - 1] as { y: number }).y < 14)
  const showEnds = isLine && multi && !collide && !streaming
  React.useEffect(() => onEndLabels?.(showEnds), [showEnds, onEndLabels])

  /* ---------- Horizontal bars: labels on the left, values at the tips, no y axis ---------- */
  if (horizontal) {
    const labelW = Math.min(
      Math.max(...labels.map((l) => textWidth(l)), 40) + 18,
      Math.round(width * 0.38),
    )
    const tipW =
      Math.max(
        ...data.map((d) => textWidth(fmt.full(toNumber(d[series[0]?.key ?? ""] ?? 0) ?? 0))),
        24,
      ) + 10
    const plotW = Math.max(40, width - labelW - (stacked || multi ? 8 : tipW))
    const band = height / count
    const thick = Math.min(
      multi && !stacked ? 14 : 20,
      (band * 0.72) / (multi && !stacked ? series.length : 1),
    )
    const scale = (v: number) => ((v - lo) / (hi - lo || 1)) * plotW
    const zero = scale(Math.max(lo, 0))
    return (
      <PlotFrame
        {...{ width, height, summary, tableId, count, active, setActive, setViaKeyboard, labels }}
        onFocusChange={() => setShownOnce(true)}
        axis="y"
        bandOf={(y) => Math.floor(y / band)}
        tooltip={
          active !== null && data[active] ? (
            <ChartTooltip
              title={labels[active] ?? ""}
              rows={series.map((s, i) => ({
                index: i,
                label: s.label,
                value: valueText(data[active]?.[s.key], fmt.full),
              }))}
              kind="fill"
              left={labelW + Math.min(plotW, rowExtent(data[active], series, stacked, scale, zero))}
              top={Math.max(0, active * band + band / 2 - 20)}
              containerWidth={width}
              instant={viaKeyboard || shownOnce}
            />
          ) : null
        }
      >
        <PatternDefs id={id} />
        {data.map((d, row) => {
          const y0 = row * band + (band - thick * (multi && !stacked ? series.length : 1)) / 2
          const dim = highlight !== undefined && highlight !== labels[row]
          const isActive = active === row
          let acc = zero
          return (
            <g
              key={labels[row] || row}
              opacity={active !== null && !isActive ? 0.55 : dim ? 0.4 : 1}
              className="transition-opacity duration-150"
            >
              <text
                x={labelW - 12}
                y={row * band + band / 2}
                dy="0.35em"
                textAnchor="end"
                className="fill-(color:--chatcn-fg-muted) text-[0.75rem]/[1rem]"
              >
                {truncate(labels[row] ?? "", labelW - 14)}
              </text>
              {series.map((s, si) => {
                const v = toNumber(d[s.key])
                if (v === null) return null
                if (stacked) {
                  const w = Math.max(
                    0,
                    scale(v + lo) - scale(lo) - (si < series.length - 1 ? 2 : 0),
                  )
                  const x = labelW + acc
                  acc += scale(v + lo) - scale(lo)
                  const last =
                    si === series.length - 1 ||
                    series.slice(si + 1).every((n) => !toNumber(d[n.key]))
                  return (
                    <path
                      key={s.key}
                      data-slot="chart-mark"
                      data-enter="grow"
                      d={barPath(x, y0, w, thick, "right", last)}
                      fill={fillFor(id, si)}
                    />
                  )
                }
                const y = y0 + (multi ? si * thick : 0)
                const w = Math.abs(scale(v) - zero)
                const x = labelW + Math.min(zero, scale(v))
                return (
                  <path
                    key={s.key}
                    data-slot="chart-mark"
                    data-enter="grow"
                    d={barPath(
                      x,
                      y + (multi ? 1 : 0),
                      w,
                      thick - (multi ? 2 : 0),
                      v < 0 ? "left" : "right",
                    )}
                    fill={fillFor(id, si)}
                  />
                )
              })}
              {!stacked && !multi && valueLabels !== "none" ? (
                <text
                  x={labelW + scale(toNumber(d[series[0]?.key ?? ""]) ?? 0) + 6}
                  y={row * band + band / 2}
                  dy="0.35em"
                  className="fill-(color:--chatcn-fg) text-[0.75rem]/[1rem] tabular-nums"
                >
                  {valueText(d[series[0]?.key ?? ""], fmt.full)}
                </text>
              ) : null}
            </g>
          )
        })}
      </PlotFrame>
    )
  }

  /* ---------- Columns, lines and areas: y axis on the left, categories below ---------- */
  const gutter = Math.ceil(Math.max(...ticks.map((t) => textWidth(fmt.tick(t))), 12)) + 10
  const endW = showEnds
    ? Math.min(120, Math.max(...ends.map((e) => textWidth(e.text))) + 14)
    : isLine
      ? 8
      : 0

  const plotW = Math.max(40, width - gutter - endW)
  const band = plotW / count
  const xOf = (i: number) =>
    isLine
      ? gutter + (count === 1 ? plotW / 2 : (i / (count - 1)) * plotW)
      : gutter + band * i + band / 2

  // Thin the x labels so they never collide.
  const labelEvery = (() => {
    const widest = Math.max(...labels.map((l) => textWidth(l)), 1) + 12
    const spacing = isLine ? plotW / Math.max(1, count - 1) : band
    return Math.max(1, Math.ceil(widest / Math.max(1, spacing)))
  })()

  const crosshair = active !== null && isLine ? xOf(active) : null
  const zeroY = yOf(Math.max(lo, Math.min(0, hi)))

  // Column value labels: every bar when each label clears its neighbours with room to breathe;
  // when they would crowd (a phone), only the highlighted bar keeps its label.
  const colKey = series[0]?.key ?? ""
  const colRoom =
    type === "bar" && !multi && valueLabels !== "none"
      ? valueLabels === "all" ||
        data.every((d) => textWidth(valueText(d[colKey], fmt.full)) + 12 < band)
      : false
  const colLabelFor = (label: string) =>
    colRoom ||
    (type === "bar" &&
      !multi &&
      valueLabels === "auto" &&
      highlight !== undefined &&
      highlight === label &&
      data.every((d) => textWidth(valueText(d[colKey], fmt.full)) + 4 < band * 3))

  const barW =
    multi && !stacked ? Math.min(16, (band * 0.72) / series.length) : Math.min(24, band * 0.6)

  return (
    <PlotFrame
      {...{ width, height, summary, tableId, count, active, setActive, setViaKeyboard, labels }}
      onFocusChange={() => setShownOnce(true)}
      axis="x"
      bandOf={(x) => {
        if (isLine) return Math.round(((x - gutter) / plotW) * (count - 1))
        return Math.floor((x - gutter) / band)
      }}
      tooltip={
        active !== null && data[active] ? (
          <ChartTooltip
            title={labels[active] ?? ""}
            rows={series.map((s, i) => ({
              index: i,
              label: s.label,
              value: valueText(data[active]?.[s.key], fmt.full),
            }))}
            kind={isLine ? "line" : "fill"}
            left={xOf(active)}
            top={PAD_TOP}
            containerWidth={width}
            instant={viaKeyboard || shownOnce}
          />
        ) : null
      }
    >
      <PatternDefs id={id} />
      {/* Grid: hairlines one step off the surface; the zero line is stronger. */}
      <g data-slot="chart-grid">
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={gutter}
              x2={gutter + plotW}
              y1={Math.round(yOf(t)) + 0.5}
              y2={Math.round(yOf(t)) + 0.5}
              stroke={t === 0 ? "var(--chatcn-border-strong)" : "var(--chatcn-gray-300)"}
              strokeWidth="1"
            />
            <text
              x={gutter - 8}
              y={yOf(t)}
              dy="0.35em"
              textAnchor="end"
              className="fill-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] tabular-nums"
            >
              {fmt.tick(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          i % labelEvery === 0 || (isLine && i === labels.length - 1 && labelEvery === 1) ? (
            <text
              key={i}
              x={xOf(i)}
              y={height - 6}
              textAnchor={
                isLine && i === 0 && count > 1
                  ? "start"
                  : isLine && i === count - 1 && count > 1
                    ? "end"
                    : "middle"
              }
              className={cn(
                "text-[0.75rem]/[1rem]",
                active === i ? "fill-(color:--chatcn-fg)" : "fill-(color:--chatcn-fg-subtle)",
              )}
            >
              {l}
            </text>
          ) : null,
        )}
      </g>

      {crosshair !== null ? (
        <line
          x1={Math.round(crosshair) + 0.5}
          x2={Math.round(crosshair) + 0.5}
          y1={PAD_TOP}
          y2={PAD_TOP + plotH}
          stroke="var(--chatcn-border-strong)"
          strokeWidth="1"
        />
      ) : null}

      {type === "bar"
        ? data.map((d, i) => {
            const cx = xOf(i)
            const dim = highlight !== undefined && highlight !== labels[i]
            const isActive = active === i
            let accPos = zeroY
            let accNeg = zeroY
            return (
              <g
                key={labels[i] || i}
                opacity={active !== null && !isActive ? 0.55 : dim ? 0.4 : 1}
                className="transition-opacity duration-150"
              >
                {series.map((s, si) => {
                  const v = toNumber(d[s.key])
                  if (v === null) return null
                  if (stacked) {
                    const h = Math.abs(yOf(v + lo) - yOf(lo))
                    const above = series.slice(si + 1).some((n) => (toNumber(d[n.key]) ?? 0) > 0)
                    if (v >= 0) {
                      accPos -= h
                      return (
                        <path
                          key={s.key}
                          data-slot="chart-mark"
                          data-enter="rise"
                          d={barPath(
                            cx - barW / 2,
                            accPos + (above ? 2 : 0),
                            barW,
                            h - (above ? 2 : 0),
                            "top",
                            !above,
                          )}
                          fill={fillFor(id, si)}
                        />
                      )
                    }
                    const y = accNeg
                    accNeg += h
                    return (
                      <path
                        key={s.key}
                        data-slot="chart-mark"
                        d={barPath(cx - barW / 2, y, barW, h, "bottom")}
                        fill={fillFor(id, si)}
                      />
                    )
                  }
                  const x = multi ? cx - (barW * series.length) / 2 + si * barW : cx - barW / 2
                  const y = Math.min(yOf(v), zeroY)
                  const h = Math.abs(yOf(v) - zeroY)
                  return (
                    <path
                      key={s.key}
                      data-slot="chart-mark"
                      data-enter="rise"
                      // 2 px surface gap between touching bars in a group.
                      d={barPath(
                        x + (multi ? 1 : 0),
                        y,
                        barW - (multi ? 2 : 0),
                        h,
                        v < 0 ? "bottom" : "top",
                      )}
                      // The highlighted bar keeps the series color at full strength; the rest dim.
                      fill={fillFor(id, si)}
                    />
                  )
                })}
                {colLabelFor(labels[i] ?? "") ? (
                  <text
                    x={cx}
                    y={Math.min(yOf(toNumber(d[series[0]?.key ?? ""]) ?? 0), zeroY) - 6}
                    textAnchor="middle"
                    className="fill-(color:--chatcn-fg) text-[0.75rem]/[1rem] tabular-nums"
                  >
                    {valueText(d[series[0]?.key ?? ""], fmt.full)}
                  </text>
                ) : null}
              </g>
            )
          })
        : series.map((s, si) => {
            const stroke = STROKES[si % STROKES.length] as (typeof STROKES)[number]
            const pts = data
              .map((d, i) => ({ i, v: toNumber(d[s.key]) }))
              .filter((p): p is { i: number; v: number } => p.v !== null)
            if (pts.length === 0) return null
            const line = pts.map((p, k) => `${k === 0 ? "M" : "L"}${xOf(p.i)},${yOf(p.v)}`).join("")
            const first = pts[0] as { i: number; v: number }
            const last = pts[pts.length - 1] as { i: number; v: number }
            const area = `${line}L${xOf(last.i)},${zeroY}L${xOf(first.i)},${zeroY}Z`
            return (
              <g key={s.key}>
                <g data-slot="chart-mark" data-enter="draw">
                  {type === "area" ? (
                    <path d={area} fill={stroke.color} opacity={multi ? 0.06 : 0.1} />
                  ) : null}
                  <path
                    d={line}
                    fill="none"
                    stroke={stroke.color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={stroke.dash}
                  />
                </g>
                {/* The newest point streams in with a fade; the end marker rides it. */}
                <g key={last.i} data-slot="chart-mark" data-enter="fade">
                  <MarkerShape
                    marker={stroke.marker}
                    x={xOf(last.i)}
                    y={yOf(last.v)}
                    color={stroke.color}
                  />
                </g>
                {active !== null &&
                data[active] &&
                toNumber(data[active]?.[s.key]) !== null &&
                active !== last.i ? (
                  <MarkerShape
                    marker={stroke.marker}
                    x={xOf(active)}
                    y={yOf(toNumber(data[active]?.[s.key]) as number)}
                    color={stroke.color}
                  />
                ) : null}
              </g>
            )
          })}

      {showEnds
        ? ends.map((e) => (
            <text
              key={e.s.key}
              x={gutter + plotW + 10}
              y={e.y}
              dy="0.35em"
              className="fill-(color:--chatcn-fg-muted) text-[0.75rem]/[1rem]"
            >
              {truncate(e.text, endW - 12)}
            </text>
          ))
        : null}
    </PlotFrame>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Table view (the text alternative, visible on demand)
 * -----------------------------------------------------------------------------------------------*/

function ChartTable({
  data,
  xKey,
  series,
  format,
  caption,
  hidden,
  id,
}: {
  data: ChartDatum[]
  xKey: string
  series: Required<ChartSeries>[]
  format: (v: number) => string
  caption: string
  hidden: boolean
  id?: string
}) {
  return (
    <div
      data-slot="chart-table"
      className={cn(hidden ? "sr-only" : "chatcn-scroll max-h-80 overflow-auto")}
      tabIndex={hidden ? undefined : 0}
    >
      <table id={id} className="text-[0.8125rem]/[1.25rem] w-full border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-(color:--chatcn-border) border-b">
            <th
              scope="col"
              className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] py-1.5 pe-3 text-start font-medium"
            >
              {humanize(xKey)}
            </th>
            {series.map((s) => (
              <th
                key={s.key}
                scope="col"
                className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] py-1.5 ps-3 text-end font-medium"
              >
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr key={i} className="border-(color:--chatcn-border)/60 border-b last:border-b-0">
              <th scope="row" className="text-(color:--chatcn-fg) py-1.5 pe-3 text-start font-normal">
                {String(d[xKey] ?? "")}
              </th>
              {series.map((s) => {
                const v = toNumber(d[s.key])
                return (
                  <td key={s.key} className="text-(color:--chatcn-fg) py-1.5 ps-3 text-end tabular-nums">
                    {v === null ? <span className="text-(color:--chatcn-fg-subtle)">-</span> : format(v)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Chart({
  type = "bar",
  data: dataProp,
  xKey = "label",
  series: seriesProp,
  title,
  description,
  layout = "vertical",
  stacked = false,
  height = 200,
  valueFormat,
  unit,
  currency,
  format,
  locale,
  domain,
  expectedCount,
  valueLabels = "auto",
  highlight,
  summary,
  loading = false,
  streaming = false,
  error,
  empty,
  footer,
  variant = "card",
  view: viewProp,
  defaultView = "chart",
  onViewChange,
  className,
  ...props
}: ChartProps) {
  const data = React.useMemo(
    () => (dataProp ?? []).filter((d): d is ChartDatum => typeof d === "object" && d !== null),
    [dataProp],
  )
  const series = React.useMemo(() => normalizeSeries(seriesProp), [seriesProp])
  const fmt = React.useMemo(
    () => makeFormatter({ format, valueFormat, unit, currency, locale }),
    [format, valueFormat, unit, currency, locale],
  )
  const [measure, width] = useWidth<HTMLDivElement>()
  const [viewState, setViewState] = React.useState(defaultView)
  const view = viewProp ?? viewState
  const setView = (next: "chart" | "table") => {
    if (viewProp === undefined) setViewState(next)
    onViewChange?.(next)
  }
  const tableId = React.useId()
  // While a spec streams, rows can arrive before their values: wait for one real number, so the
  // skeleton holds instead of an empty plot on a made-up 0 to 1 axis.
  const hasData = data.some((d) =>
    series.some((s) => {
      const v = d[s.key]
      return typeof v === "number" && Number.isFinite(v)
    }),
  )
  const skeleton = loading || (!hasData && streaming)
  const label = summary ?? describe(type, data, xKey, series, fmt.full)
  const caption = typeof title === "string" ? title : "Chart data"
  const isLine = type === "line" || type === "area"
  const [endsFit, setEndsFit] = React.useState(false)
  // Lines label their ends directly; the legend only appears when those labels would collide.
  const legend = series.length > 1 && type !== "proportion" && !(isLine && endsFit)
  const isCard = variant === "card"

  return (
    <figure
      data-slot="chart"
      data-chart-type={type}
      data-streaming={streaming ? "" : undefined}
      aria-busy={skeleton || streaming || undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) m-0 flex min-w-0 flex-col gap-3",
        isCard && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) p-4",
        className,
      )}
      {...props}
    >
      <style href="chatcn-chart" precedence="default">
        {chartCss}
      </style>
      {title || description || hasData || skeleton ? (
        <figcaption className="flex min-w-0 items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {title ? (
              <span className="text-(color:--chatcn-fg) font-medium text-balance">{title}</span>
            ) : skeleton ? (
              <span aria-hidden="true" className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) my-1 h-3 w-40" />
            ) : null}
            {description ? (
              <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                {description}
              </span>
            ) : null}
          </div>
          {hasData && (!error || view === "table") ? (
            <Tooltip content={view === "chart" ? "Show as table" : "Show as chart"}>
              <Button
                size="icon-sm"
                aria-label={view === "chart" ? "Show as table" : "Show as chart"}
                aria-pressed={view === "table"}
                onClick={() => setView(view === "chart" ? "table" : "chart")}
                className="-me-1.5 -mt-1 pointer-coarse:size-11"
              >
                <span
                  key={view}
                  className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
                >
                  {view === "chart" ? <TableIcon /> : TYPE_ICON[type]}
                </span>
              </Button>
            </Tooltip>
          ) : null}
        </figcaption>
      ) : null}

      {legend && view === "chart" && hasData && !error ? (
        <ul data-slot="chart-legend" className="flex flex-wrap gap-x-4 gap-y-1" aria-hidden="true">
          {series.map((s, i) => (
            <li
              key={s.key}
              className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) flex items-center gap-1.5"
            >
              <SeriesKey index={i} kind={isLine ? "line" : "fill"} />
              {s.label}
            </li>
          ))}
        </ul>
      ) : null}

      <div ref={measure} className="min-w-0">
        {error && view !== "table" ? (
          <div
            role="alert"
            className="bg-(color:--chatcn-inset) rounded-(--chatcn-radius-md) flex flex-col items-center justify-center gap-1 px-4 text-center"
            style={{ minHeight: type === "proportion" ? 72 : height }}
          >
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-medium">Could not draw this chart</p>
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) max-w-sm text-pretty">{error}</p>
            {hasData ? (
              <Button size="sm" variant="outline" className="mt-2" onClick={() => setView("table")}>
                <TableIcon />
                Show the data as a table
              </Button>
            ) : null}
          </div>
        ) : skeleton ? (
          <ChartSkeleton type={type} height={height} layout={layout} />
        ) : !hasData ? (
          <div
            className="bg-(color:--chatcn-inset) rounded-(--chatcn-radius-md) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) grid place-items-center px-4 text-center"
            style={{ minHeight: type === "proportion" ? 72 : height }}
          >
            {empty ?? "No data to chart."}
          </div>
        ) : view === "table" ? null : type === "proportion" ? (
          <ProportionBar
            role="img"
            aria-label={label}
            items={data.map((d) => ({
              label: String(d[xKey] ?? ""),
              value: toNumber(d[series[0]?.key ?? "value"]) ?? 0,
            }))}
            format={fmt.full}
            streaming={streaming}
            highlight={highlight}
          />
        ) : (
          <Plot
            type={type}
            data={data}
            xKey={xKey}
            series={series}
            layout={layout}
            stacked={stacked}
            height={height}
            width={width}
            fmt={fmt}
            domain={domain}
            expectedCount={streaming ? expectedCount : undefined}
            valueLabels={valueLabels}
            highlight={highlight}
            streaming={streaming}
            summary={label}
            tableId={tableId}
            onEndLabels={setEndsFit}
          />
        )}
        {hasData ? (
          <ChartTable
            id={tableId}
            data={data}
            xKey={xKey}
            series={series}
            format={fmt.full}
            caption={caption}
            hidden={view !== "table"}
          />
        ) : null}
      </div>

      {footer ? <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{footer}</p> : null}
    </figure>
  )
}

export default Chart
