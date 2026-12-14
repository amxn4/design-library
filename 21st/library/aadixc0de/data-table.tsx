"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { useVirtualizer } from "@tanstack/react-virtual"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@keyframes chatcn-caret-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-data-table")) {
  const style = document.createElement("style")
  style.id = "chatcn-data-table"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type DataTableRow = Record<string, unknown>

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type DataTableColumnType = "text" | "number" | "currency" | "percent" | "date" | "status"

export type DataTableStatusTone = "green" | "red" | "amber" | "blue" | "neutral"

export interface DataTableColumn<Row extends DataTableRow = DataTableRow> {
  /** Key in each row object, unless `accessor` reads the value. */
  id: string
  /** Sentence case header label. */
  header: string
  /** Picks formatting, alignment and sorting. Defaults to `text`. */
  type?: DataTableColumnType
  /** Width in px. Reserved up front, so streaming rows never reflow the table. */
  width?: number
  /** Smallest width a resize can reach. Defaults to 72. */
  minWidth?: number
  /** Override the alignment. Numbers, currency and percent align to the end. */
  align?: "start" | "end"
  /** ISO 4217 code for `currency` columns. Defaults to `USD`. */
  currency?: string
  /** Fraction digits for numbers, currency and percent. */
  decimals?: number
  /** Show a plus sign on positive numbers and percents, for changes. */
  signed?: boolean
  /** `Intl.DateTimeFormat` options for `date` columns. */
  dateFormat?: Intl.DateTimeFormatOptions
  /** Labels and tones for `status` values, keyed by the raw value. */
  statuses?: Record<string, { label: string; tone?: DataTableStatusTone }>
  /** Defaults to true. */
  sortable?: boolean
  /** Defaults to true. */
  resizable?: boolean
  /** Reads the cell value from the row. Defaults to `row[id]`. */
  accessor?: (row: Row) => unknown
  /** Custom cell content. The raw value still drives sorting. */
  cell?: (value: unknown, row: Row) => React.ReactNode
  /**
   * Wrap long text onto more lines instead of truncating with an ellipsis. Rows grow to fit and
   * every cell aligns to the first line.
   */
  wrap?: boolean
}

export type DataTableSortDirection = "asc" | "desc"

function readValue<Row extends DataTableRow>(column: DataTableColumn<Row>, row: Row) {
  return column.accessor ? column.accessor(row) : row[column.id]
}

const isEmpty = (value: unknown) => value === null || value === undefined || value === ""

const isNumeric = (type: DataTableColumnType) =>
  type === "number" || type === "currency" || type === "percent"

function toNumber(value: unknown) {
  if (typeof value === "number") return value
  if (typeof value === "string" && value.trim() !== "") return Number(value)
  return Number.NaN
}

function toTime(value: unknown) {
  if (value instanceof Date) return value.getTime()
  if (typeof value === "number") return value
  if (typeof value === "string") return Date.parse(value)
  return Number.NaN
}

function statusLabel<Row extends DataTableRow>(column: DataTableColumn<Row>, value: unknown) {
  const key = String(value)
  return column.statuses?.[key]?.label ?? key
}

/** Sorts a copy. NULLs always sink to the bottom, whatever the direction. */
function sortRows<Row extends DataTableRow>(
  rows: Row[],
  column: DataTableColumn<Row> | undefined,
  direction: DataTableSortDirection,
  collator: Intl.Collator,
) {
  if (!column) return rows
  const type = column.type ?? "text"
  const sign = direction === "asc" ? 1 : -1
  const key = (row: Row): number | string | null => {
    const value = readValue(column, row)
    if (isEmpty(value)) return null
    if (isNumeric(type)) {
      const n = toNumber(value)
      return Number.isNaN(n) ? null : n
    }
    if (type === "date") {
      const t = toTime(value)
      return Number.isNaN(t) ? null : t
    }
    if (type === "status") return statusLabel(column, value)
    return String(value)
  }
  const keyed = rows.map((row) => ({ row, key: key(row) }))
  keyed.sort((a, b) => {
    if (a.key === null && b.key === null) return 0
    if (a.key === null) return 1
    if (b.key === null) return -1
    if (typeof a.key === "number" && typeof b.key === "number") return (a.key - b.key) * sign
    return collator.compare(String(a.key), String(b.key)) * sign
  })
  return keyed.map((k) => k.row)
}

export interface DataTableSort {
  columnId: string
  direction: DataTableSortDirection
}

export type DataTableDensity = "compact" | "comfortable"

export interface DataTableProps<Row extends DataTableRow = DataTableRow>
  extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  /** Stable id per row. Defaults to `row.id`, then the index. */
  getRowId?: (row: Row, index: number) => string
  /** Header title. Pass `null` to hide the header row. */
  title?: React.ReactNode
  /** Name for the table region when the title is not a string. */
  label?: string
  /** Extra header controls, before the density toggle. */
  actions?: React.ReactNode
  /** Locale for numbers and dates. Defaults to `en-US`. */
  locale?: string
  /** The model is still writing rows: shows a trailing "Generating rows…" row. */
  streaming?: boolean
  /** Skeleton rows while the first result loads. */
  loading?: boolean
  /** Replaces the rows with this message. Say how to fix it. */
  error?: React.ReactNode
  onRetry?: () => void
  /** Shown when there are no rows. Defaults to "No rows". */
  emptyText?: React.ReactNode
  sort?: DataTableSort | null
  defaultSort?: DataTableSort | null
  onSortChange?: (sort: DataTableSort | null) => void
  /** Adds a checkbox column, a select all box and a selected count in the header. */
  selectable?: boolean
  selectedIds?: string[]
  defaultSelectedIds?: string[]
  onSelectedIdsChange?: (ids: string[]) => void
  /** Header controls shown while rows are selected, for example Export or Draft emails. */
  selectionActions?: (ids: string[]) => React.ReactNode
  density?: DataTableDensity
  defaultDensity?: DataTableDensity
  onDensityChange?: (density: DataTableDensity) => void
  /** Show the density toggle in the header. Defaults to true. */
  densityToggle?: boolean
  columnWidths?: Record<string, number>
  defaultColumnWidths?: Record<string, number>
  onColumnWidthsChange?: (widths: Record<string, number>) => void
  /** Keep the first column in view while scrolling sideways. Defaults to true. */
  stickyFirstColumn?: boolean
  /** Height before the body scrolls under the sticky header. Number means px. Default 440. */
  maxHeight?: number | string
  /** Virtualize above this many rows. `false` turns it off. Default 200. */
  virtualizeAfter?: number | false
  /** `plain` sits inside a surface you already have. */
  variant?: "card" | "plain"
}

function useControllable<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(initial)
  const controlled = value !== undefined
  const current = controlled ? value : inner
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInner(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )
  return [current, set] as const
}

function useFormatters(locale: string) {
  return React.useMemo(() => {
    const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>()
    const number = (options: Intl.NumberFormatOptions) => {
      const id = `n${JSON.stringify(options)}`
      let f = cache.get(id) as Intl.NumberFormat | undefined
      if (!f) {
        f = new Intl.NumberFormat(locale, options)
        cache.set(id, f)
      }
      return f
    }
    const date = (options: Intl.DateTimeFormatOptions) => {
      const id = `d${JSON.stringify(options)}`
      let f = cache.get(id) as Intl.DateTimeFormat | undefined
      if (!f) {
        f = new Intl.DateTimeFormat(locale, options)
        cache.set(id, f)
      }
      return f
    }
    return { number, date }
  }, [locale])
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const DEFAULT_WIDTH: Record<DataTableColumnType, number> = {
  text: 200,
  number: 112,
  currency: 128,
  percent: 104,
  date: 132,
  status: 136,
}

const MIN_WIDTH = 72

const SELECT_WIDTH = 40

const ROW_HEIGHT: Record<DataTableDensity, number> = { compact: 32, comfortable: 40 }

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
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"M6.25 9h11.5"}],
  ["path", {"d":"M6.25 15H9"}],
  ["path", {"d":"M15 15h2.75"}],
  ["path", {"d":"M12 12v5.75"}],
]

const TableIcon: Icon = /* @__PURE__ */ createIcon("table", iconNode2)

/** Header glyph. Swaps with the kit's blur crossfade as the table loads, streams or fails. */
function DataTableGlyph({ state }: { state: "idle" | "busy" | "error" }) {
  const glyph = state === "busy" ? <Spinner /> : state === "error" ? <CircleXIcon /> : <TableIcon />
  return (
    <span
      className={cn(
        "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
        state === "busy"
          ? "text-(color:--chatcn-blue)"
          : state === "error"
            ? "text-(color:--chatcn-red)"
            : "text-(color:--chatcn-fg-subtle)",
      )}
    >
      <span
        key={state}
        className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
      >
        {glyph}
      </span>
    </span>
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

const iconNode3: IconNode = [
  ["path", {"d":"M3.5 6h17"}],
  ["path", {"d":"M3.5 12h17"}],
  ["path", {"d":"M3.5 18h17"}],
]

const AlignJustifyIcon: Icon = /* @__PURE__ */ createIcon("align-justify", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"M6.25 12h11.5"}],
]

const Rows2Icon: Icon = /* @__PURE__ */ createIcon("rows-2", iconNode4)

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

function DensityToggle({
  density,
  onChange,
}: {
  density: DataTableDensity
  onChange: (density: DataTableDensity) => void
}) {
  const options = [
    { value: "compact", label: "Compact rows", icon: <AlignJustifyIcon /> },
    { value: "comfortable", label: "Comfortable rows", icon: <Rows2Icon /> },
  ] as const
  return (
    <fieldset
      aria-label="Row density"
      data-slot="data-table-density"
      className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex h-7 shrink-0 items-center gap-0.5 p-0.5"
    >
      {options.map((option) => (
        <Tooltip key={option.value} content={option.label}>
          <button
            type="button"
            aria-label={option.label}
            aria-pressed={density === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-sm) grid h-full w-7 place-items-center [&_svg]:size-3.5",
              "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-standard) hover:text-(color:--chatcn-fg) transition-colors duration-150",
              "aria-pressed:bg-(color:--chatcn-card) aria-pressed:text-(color:--chatcn-fg) aria-pressed:shadow-(--chatcn-shadow-xs)",
            )}
          >
            {option.icon}
          </button>
        </Tooltip>
      ))}
    </fieldset>
  )
}

const iconNode5: IconNode = [
  ["path", {"d":"M5 12h14"}],
]

const MinusIcon: Icon = /* @__PURE__ */ createIcon("minus", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode6)

function SelectBox({
  checked,
  indeterminate,
  label,
  onCheckedChange,
}: {
  checked: boolean
  indeterminate?: boolean
  label: string
  /** `shift` is true when the toggle came from a shift click, for range selection. */
  onCheckedChange: (checked: boolean, shift: boolean) => void
}) {
  return (
    // A plain checkbox button: Base UI and Radix checkboxes differ on indeterminate and on
    // passing the click event, and shift click range selection needs the event.
    // biome-ignore lint/a11y/useSemanticElements: an input cannot report a shift click or a mixed state the same way across browsers
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      data-checked={checked && !indeterminate ? "" : undefined}
      data-indeterminate={indeterminate ? "" : undefined}
      onClick={(event) => onCheckedChange(indeterminate ? true : !checked, event.shiftKey)}
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-xs) relative grid size-4 shrink-0 place-items-center outline-none",
        "text-(color:--chatcn-accent-fg) shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
        "ease-(--chatcn-ease-out) transition-[background-color,box-shadow] duration-150",
        "data-[checked]:bg-(color:--chatcn-accent) data-[indeterminate]:bg-(color:--chatcn-accent) data-[checked]:shadow-none data-[indeterminate]:shadow-none",
        // 32 px hit area around a 16 px box, 44 px on touch.
        "after:absolute after:-inset-2 after:content-[''] pointer-coarse:after:-inset-3.5",
        "forced-colors:outline-1 forced-colors:outline-solid",
      )}
    >
      {checked || indeterminate ? (
        <span aria-hidden="true" className="grid place-items-center [&_svg]:size-3">
          {indeterminate ? <MinusIcon strokeWidth={2} /> : <CheckIcon strokeWidth={2} />}
        </span>
      ) : null}
    </button>
  )
}

const iconNode7: IconNode = [
  ["path", {"d":"m18.5 11.5-4.73-4.73a2.5 2.5 0 0 0-3.54 0L5.5 11.5"}],
  ["path", {"d":"M12 19v-9"}],
]

const ArrowUpIcon: Icon = /* @__PURE__ */ createIcon("arrow-up", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"m5.5 12.5 4.73 4.73a2.5 2.5 0 0 0 3.54 0l4.73-4.73"}],
  ["path", {"d":"M12 5v9"}],
]

const ArrowDownIcon: Icon = /* @__PURE__ */ createIcon("arrow-down", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M10.5 7.25 8.41 5.16a2 2 0 0 0-2.82 0L3.5 7.25"}],
  ["path", {"d":"M7 20.25V8"}],
  ["path", {"d":"m13.5 16.75 2.09 2.09a2 2 0 0 0 2.82 0l2.09-2.09"}],
  ["path", {"d":"M17 3.75V16"}],
]

const ArrowUpDownIcon: Icon = /* @__PURE__ */ createIcon("arrow-up-down", iconNode9)

const RESIZE_STEP = 16

function ResizeHandle({
  label,
  width,
  min,
  onResize,
  onReset,
}: {
  label: string
  width: number
  min: number
  onResize: (width: number) => void
  onReset: () => void
}) {
  const [dragging, setDragging] = React.useState(false)
  const start = React.useRef({ x: 0, width: 0, rtl: false })

  return (
    // biome-ignore lint/a11y/useSemanticElements: a focusable separator is the APG pattern for a splitter
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      aria-valuemin={min}
      tabIndex={0}
      data-slot="data-table-resize"
      data-dragging={dragging ? "" : undefined}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        const el = event.currentTarget
        el.setPointerCapture(event.pointerId)
        start.current = {
          x: event.clientX,
          width,
          rtl: getComputedStyle(el).direction === "rtl",
        }
        setDragging(true)
      }}
      onPointerMove={(event) => {
        if (!dragging) return
        const delta = event.clientX - start.current.x
        onResize(Math.max(min, start.current.width + (start.current.rtl ? -delta : delta)))
      }}
      onPointerUp={(event) => {
        event.currentTarget.releasePointerCapture(event.pointerId)
        setDragging(false)
      }}
      onPointerCancel={() => setDragging(false)}
      onDoubleClick={onReset}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
        const step = event.shiftKey ? RESIZE_STEP * 4 : RESIZE_STEP
        let next: number | undefined
        if (event.key === "ArrowRight") next = width + (rtl ? -step : step)
        else if (event.key === "ArrowLeft") next = width + (rtl ? step : -step)
        else if (event.key === "Home") next = min
        else if (event.key === "Enter") {
          event.preventDefault()
          onReset()
          return
        }
        if (next === undefined) return
        event.preventDefault()
        onResize(Math.max(min, next))
      }}
      className={cn(
        "group/resize absolute inset-y-0 -end-0.5 z-[1] w-1 cursor-col-resize touch-none outline-none select-none",
        "before:absolute before:inset-y-1.5 before:start-1/2 before:w-px before:-translate-x-1/2 before:content-['']",
        "before:bg-transparent before:transition-colors before:duration-150",
        "hover:before:bg-(color:--chatcn-border-strong) focus-visible:before:bg-(color:--chatcn-accent) data-[dragging]:before:bg-(color:--chatcn-accent)",
        "pointer-coarse:w-3",
      )}
    />
  )
}

const iconNode10: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode10)

type Formatters = ReturnType<typeof useFormatters>

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

/** Cell text for a typed value. Returns null for values that render the NULL badge. */
function formatValue<Row extends DataTableRow>(
  column: DataTableColumn<Row>,
  value: unknown,
  f: Formatters,
): string | null {
  if (isEmpty(value)) return null
  const type = column.type ?? "text"
  const sign = column.signed ? ("exceptZero" as const) : ("auto" as const)
  if (type === "number" || type === "currency" || type === "percent") {
    const n = toNumber(value)
    if (Number.isNaN(n)) return String(value)
    if (type === "currency") {
      const digits = column.decimals ?? 0
      return f
        .number({
          style: "currency",
          currency: column.currency ?? "USD",
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
          signDisplay: sign,
        })
        .format(n)
    }
    if (type === "percent") {
      const digits = column.decimals ?? 0
      return f
        .number({
          style: "percent",
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
          signDisplay: sign,
        })
        .format(n)
    }
    return f.number({ maximumFractionDigits: column.decimals ?? 2, signDisplay: sign }).format(n)
  }
  if (type === "date") {
    const t = toTime(value)
    if (Number.isNaN(t)) return String(value)
    // A bare date is a calendar day, not an instant: format it in UTC so it never shifts a day.
    const utc = typeof value === "string" && DATE_ONLY.test(value)
    return f
      .date({
        ...(column.dateFormat ?? { month: "short", day: "numeric", year: "numeric" }),
        ...(utc ? { timeZone: "UTC" } : {}),
      })
      .format(t)
  }
  if (type === "status") return statusLabel(column, value)
  return String(value)
}

/* -------------------------------------------------------------------------------------------------
 * Small parts
 * -----------------------------------------------------------------------------------------------*/

function NullBadge() {
  return (
    <span className="rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] px-1 font-mono">
      <span aria-hidden="true">NULL</span>
      <span className="sr-only">null</span>
    </span>
  )
}

const TONE_DOT: Record<DataTableStatusTone, string> = {
  green: "bg-(color:--chatcn-green)",
  red: "bg-(color:--chatcn-red)",
  amber: "bg-(color:--chatcn-amber)",
  blue: "bg-(color:--chatcn-blue)",
  neutral: "bg-(color:--chatcn-fg-faint)",
}

type StreamingCaretStatus = "streaming" | "waiting" | "done"

interface StreamingCaretProps extends Omit<React.ComponentProps<"span">, "children"> {
  /**
   * `streaming` is solid, `waiting` blinks slowly, `done` removes the caret. Defaults to
   * `streaming`.
   */
  status?: StreamingCaretStatus
  /**
   * Pass the streamed text (or anything that changes with each token). While it keeps changing
   * the caret stays solid; once it holds still for `idleMs` the caret starts to blink.
   */
  activity?: unknown
  /** Quiet time before the caret switches to blinking. Defaults to 600 ms. */
  idleMs?: number
}

/**
 * The signature mark: a small rounded square that means "the model is writing here". It sits on
 * the text baseline at 0.55em, so it scales with whatever text it follows. Solid while tokens flow,
 * a slow 1.2 s blink only while waiting, gone when done. Static under reduced motion.
 */
function StreamingCaret({
  status = "streaming",
  activity,
  idleMs = 600,
  className,
  ...props
}: StreamingCaretProps) {
  const [idle, setIdle] = React.useState(false)
  const tracking = activity !== undefined && status === "streaming"

  React.useEffect(() => {
    if (!tracking) return
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), idleMs)
    return () => window.clearTimeout(id)
  }, [activity, tracking, idleMs])

  if (status === "done") return null
  const blinking = status === "waiting" || (tracking && idle)

  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      data-caret-state={blinking ? "waiting" : "streaming"}
      className={cn(
        "bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[0.12em] align-baseline forced-colors:bg-[CanvasText]",
        blinking &&
          "animate-[chatcn-caret-blink_1.2s_steps(1,end)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * DataTable
 * -----------------------------------------------------------------------------------------------*/

/**
 * A table the model generates: typed columns that format themselves, sort, resize and a sticky
 * first column. Rows stream in under widths reserved up front, so nothing reflows while the
 * model writes. Selection, density and virtualization above 200 rows are built in.
 */
export function DataTable<Row extends DataTableRow = DataTableRow>({
  columns,
  rows,
  getRowId,
  title = "Results",
  label,
  actions,
  locale = "en-US",
  streaming = false,
  loading = false,
  error,
  onRetry,
  emptyText = "No rows",
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selectable = false,
  selectedIds: selectedProp,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  selectionActions,
  density: densityProp,
  defaultDensity = "compact",
  onDensityChange,
  densityToggle = true,
  columnWidths: widthsProp,
  defaultColumnWidths = {},
  onColumnWidthsChange,
  stickyFirstColumn = true,
  maxHeight = 440,
  virtualizeAfter = 200,
  variant = "card",
  className,
  ...props
}: DataTableProps<Row>) {
  const [sort, setSort] = useControllable<DataTableSort | null>(sortProp, defaultSort, onSortChange)
  const [selected, setSelected] = useControllable(
    selectedProp,
    defaultSelectedIds,
    onSelectedIdsChange,
  )
  const [density, setDensity] = useControllable(densityProp, defaultDensity, onDensityChange)
  const [widths, setWidths] = useControllable(widthsProp, defaultColumnWidths, onColumnWidthsChange)

  const f = useFormatters(locale)
  const collator = React.useMemo(
    () => new Intl.Collator(locale, { numeric: true, sensitivity: "base" }),
    [locale],
  )

  const idOf = React.useCallback(
    (row: Row, index: number) =>
      getRowId ? getRowId(row, index) : row.id !== undefined ? String(row.id) : String(index),
    [getRowId],
  )

  // Ids are taken from the original order, so sorting never changes which row is which.
  const entries = React.useMemo(
    () => rows.map((row, index) => ({ row, id: idOf(row, index) })),
    [rows, idOf],
  )
  const sortColumn = sort ? columns.find((c) => c.id === sort.columnId) : undefined
  const sorted = React.useMemo(() => {
    if (!sort || !sortColumn) return entries
    const order = sortRows(
      entries.map((e) => e.row),
      sortColumn,
      sort.direction,
      collator,
    )
    const byRow = new Map(entries.map((e) => [e.row, e]))
    return order.map((row) => byRow.get(row) as { row: Row; id: string })
  }, [entries, sort, sortColumn, collator])

  // Rows that arrive after mount fade in; rows that were already there never animate again.
  const [seen] = React.useState(() => new Set(entries.map((e) => e.id)))
  React.useEffect(() => {
    for (const e of entries) seen.add(e.id)
  }, [entries, seen])

  const widthOf = (column: DataTableColumn<Row>) =>
    widths[column.id] ?? column.width ?? DEFAULT_WIDTH[column.type ?? "text"]
  const minOf = (column: DataTableColumn<Row>) => column.minWidth ?? MIN_WIDTH
  const resize = (column: DataTableColumn<Row>, width: number) =>
    setWidths({ ...widths, [column.id]: Math.round(width) })
  const resetWidth = (column: DataTableColumn<Row>) => {
    const { [column.id]: _, ...rest } = widths
    setWidths(rest)
  }
  const tableWidth =
    columns.reduce((sum, c) => sum + widthOf(c), 0) + (selectable ? SELECT_WIDTH : 0)

  // Selection
  const selectedSet = React.useMemo(() => new Set(selected), [selected])
  const allIds = React.useMemo(() => entries.map((e) => e.id), [entries])
  const selectedCount = allIds.reduce((n, id) => n + (selectedSet.has(id) ? 1 : 0), 0)
  const allSelected = allIds.length > 0 && selectedCount === allIds.length
  const lastToggled = React.useRef<string | null>(null)
  const toggle = (id: string, checked: boolean) => {
    lastToggled.current = id
    const next = new Set(selectedSet)
    if (checked) next.add(id)
    else next.delete(id)
    setSelected(allIds.filter((x) => next.has(x)))
  }
  const selectRange = (id: string) => {
    const anchor = lastToggled.current
    if (!anchor || anchor === id) return false
    const order = sorted.map((e) => e.id)
    const a = order.indexOf(anchor)
    const b = order.indexOf(id)
    if (a === -1 || b === -1) return false
    const next = new Set(selectedSet)
    for (const x of order.slice(Math.min(a, b), Math.max(a, b) + 1)) next.add(x)
    lastToggled.current = id
    setSelected(allIds.filter((x) => next.has(x)))
    return true
  }

  const cycleSort = (column: DataTableColumn<Row>) => {
    if (!sort || sort.columnId !== column.id) setSort({ columnId: column.id, direction: "asc" })
    else if (sort.direction === "asc") setSort({ columnId: column.id, direction: "desc" })
    else setSort(null)
  }

  const wraps = columns.some((c) => c.wrap)

  // Horizontal scroll shows the sticky column's edge, and the end edge fades while more columns
  // sit beyond it, so a clipped column reads as scrollable rather than cut off.
  const scrollRef = React.useRef<HTMLElement>(null)
  const [scrolledX, setScrolledX] = React.useState(false)
  const [edge, setEdge] = React.useState({ more: false, rtl: false, bar: 0 })
  const measureEdge = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const rtl = getComputedStyle(el).direction === "rtl"
    const scrolled = Math.abs(el.scrollLeft)
    const next = {
      more: scrolled + el.clientWidth < el.scrollWidth - 1,
      rtl,
      // A classic vertical scrollbar stays opaque; only the content fades.
      bar: el.offsetWidth - el.clientWidth,
    }
    setScrolledX(scrolled > 0)
    setEdge((prev) =>
      prev.more === next.more && prev.rtl === next.rtl && prev.bar === next.bar ? prev : next,
    )
  }, [])
  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    measureEdge()
    const observer = new ResizeObserver(measureEdge)
    observer.observe(el)
    const table = el.querySelector("table")
    if (table) observer.observe(table)
    return () => observer.disconnect()
  }, [measureEdge])
  const FADE = 32
  const mask = edge.more
    ? `linear-gradient(to ${edge.rtl ? "left" : "right"}, black 0, black calc(100% - ${
        FADE + edge.bar
      }px), transparent calc(100% - ${edge.bar}px)${
        edge.bar ? `, black calc(100% - ${edge.bar}px)` : ""
      })`
    : undefined

  const rowHeight = ROW_HEIGHT[density]
  const virtual = virtualizeAfter !== false && sorted.length > virtualizeAfter && !loading && !error
  const virtualizer = useVirtualizer({
    count: virtual ? sorted.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: 10,
  })
  // Re-measure when the row height changes with the density.
  React.useEffect(() => {
    if (virtual) virtualizer.measure()
  }, [rowHeight, virtual, virtualizer])

  const items = virtual ? virtualizer.getVirtualItems() : []
  const visible = virtual
    ? items.map((item) => ({ entry: sorted[item.index], index: item.index }))
    : sorted.map((entry, index) => ({ entry, index }))
  const padTop = virtual ? (items[0]?.start ?? 0) : 0
  const padBottom = virtual ? virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0) : 0

  // Announce the end of a stream and sort changes, never each row.
  const [announcement, setAnnouncement] = React.useState("")
  const wasStreaming = React.useRef(streaming)
  React.useEffect(() => {
    if (wasStreaming.current && !streaming) {
      setAnnouncement(`${rows.length.toLocaleString(locale)} ${rows.length === 1 ? "row" : "rows"}`)
    }
    wasStreaming.current = streaming
  }, [streaming, rows.length, locale])
  const sortAnnounced = React.useRef(sort)
  React.useEffect(() => {
    if (sortAnnounced.current === sort) return
    sortAnnounced.current = sort
    const column = sort ? columns.find((c) => c.id === sort.columnId) : undefined
    setAnnouncement(
      column && sort
        ? `Sorted by ${column.header}, ${sort.direction === "asc" ? "ascending" : "descending"}`
        : "Sort cleared",
    )
  }, [sort, columns])

  const busy = loading || streaming
  const state = error ? "error" : loading ? "loading" : streaming ? "streaming" : "ready"
  const colCount = columns.length + (selectable ? 1 : 0) + 1
  const regionLabel = label ?? (typeof title === "string" ? title : "Data table")
  const rowCountText = `${rows.length.toLocaleString(locale)} ${rows.length === 1 ? "row" : "rows"}`

  // The edge of the sticky column appears only once the body has scrolled under it.
  const stickyEdge =
    "group-data-[scrolled-x]/data-table:shadow-[1px_0_0_var(--chatcn-border)] rtl:group-data-[scrolled-x]/data-table:shadow-[-1px_0_0_var(--chatcn-border)]"
  const stickyCell = (first: boolean) =>
    stickyFirstColumn && first ? cn("sticky z-[1] bg-inherit", stickyEdge) : undefined
  const firstOffset = selectable ? SELECT_WIDTH : 0

  const headCell = cn(
    "border-(color:--chatcn-border) bg-(color:--chatcn-bg-subtle) sticky top-0 z-[2] h-8 border-b p-0 text-start font-medium whitespace-nowrap",
    "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted)",
  )

  return (
    <div
      data-slot="data-table"
      data-data-table-state={state}
      data-density={density}
      data-variant={variant}
      data-scrolled-x={scrolledX ? "" : undefined}
      aria-busy={busy || undefined}
      className={cn(
        "group/data-table text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col",
        variant === "card" &&
          "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      {title !== null ? (
        <div
          data-slot="data-table-header"
          className="flex h-10 min-w-0 items-center gap-2.5 ps-3.5 pe-2 pointer-coarse:h-11"
        >
          <DataTableGlyph state={error ? "error" : busy ? "busy" : "idle"} />
          <div className="flex min-w-0 flex-1 items-baseline gap-2">
            <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] truncate font-medium">{title}</h3>
            {loading || error || rows.length === 0 ? null : (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
                {/* Isolated so "24 rows" keeps its order inside a right to left page. */}
                <bdi>{rowCountText}</bdi>
              </span>
            )}
          </div>
          {selectable && selectedCount > 0 ? (
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                aria-live="polite"
                className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) font-medium tabular-nums"
              >
                <bdi>{selectedCount.toLocaleString(locale)} selected</bdi>
              </span>
              <Button size="xs" onClick={() => setSelected([])}>
                Clear
              </Button>
              {selectionActions?.(allIds.filter((id) => selectedSet.has(id)))}
            </div>
          ) : null}
          {actions}
          {densityToggle ? <DensityToggle density={density} onChange={setDensity} /> : null}
        </div>
      ) : null}

      <section
        ref={scrollRef}
        aria-label={regionLabel}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be reachable by keyboard
        tabIndex={0}
        onScroll={measureEdge}
        style={{ maxHeight, maskImage: mask, WebkitMaskImage: mask }}
        className={cn(
          "chatcn-scroll relative overflow-auto overscroll-contain outline-none [overflow-anchor:none]",
          "focus-visible:shadow-[inset_0_0_0_2px_var(--chatcn-accent)]",
        )}
      >
        <table
          aria-rowcount={loading || error ? undefined : sorted.length + 1}
          aria-colcount={columns.length + (selectable ? 1 : 0)}
          className={cn(
            "text-[0.8125rem]/[1.25rem] table-fixed border-separate border-spacing-0",
            // The card edge closes the last row; a second hairline would double it.
            "[&_tbody>tr:last-child>td]:border-b-0",
          )}
          style={{ width: tableWidth, minWidth: "100%" }}
        >
          <colgroup>
            {selectable ? <col style={{ width: SELECT_WIDTH }} /> : null}
            {columns.map((column) => (
              <col key={column.id} style={{ width: widthOf(column) }} />
            ))}
            {/* Takes whatever width is left, so the defined columns keep their exact size. */}
            <col />
          </colgroup>
          <thead>
            <tr aria-rowindex={1}>
              {selectable ? (
                <th
                  scope="col"
                  className={cn(headCell, stickyFirstColumn && "start-0 z-[3]")}
                  style={stickyFirstColumn ? { insetInlineStart: 0 } : undefined}
                >
                  <span className="flex h-8 items-center justify-center">
                    <SelectBox
                      checked={allSelected}
                      indeterminate={selectedCount > 0 && !allSelected}
                      label={allSelected ? "Deselect all rows" : "Select all rows"}
                      onCheckedChange={(checked) => setSelected(checked ? allIds : [])}
                    />
                  </span>
                </th>
              ) : null}
              {columns.map((column, c) => {
                const type = column.type ?? "text"
                const end = (column.align ?? (isNumeric(type) ? "end" : "start")) === "end"
                const sortable = column.sortable !== false && !loading && !error
                const direction = sort?.columnId === column.id ? sort.direction : undefined
                const first = c === 0
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={
                      direction === "asc"
                        ? "ascending"
                        : direction === "desc"
                          ? "descending"
                          : undefined
                    }
                    data-column={column.id}
                    className={cn(headCell, stickyFirstColumn && first && cn("z-[3]", stickyEdge))}
                    style={
                      stickyFirstColumn && first ? { insetInlineStart: firstOffset } : undefined
                    }
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => cycleSort(column)}
                        className={cn(
                          "group/sort flex h-8 w-full min-w-0 items-center gap-1 px-3 outline-none select-none",
                          "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
                          "ease-(--chatcn-ease-standard) hover:text-(color:--chatcn-fg) transition-colors duration-150",
                          end && "flex-row-reverse",
                          direction && "text-(color:--chatcn-fg)",
                        )}
                      >
                        <span className="truncate">{column.header}</span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "grid size-3.5 shrink-0 place-items-center [&_svg]:size-3",
                            direction
                              ? "text-(color:--chatcn-fg)"
                              : "text-(color:--chatcn-fg-faint) opacity-0 group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100",
                          )}
                        >
                          {direction === "asc" ? (
                            <ArrowUpIcon />
                          ) : direction === "desc" ? (
                            <ArrowDownIcon />
                          ) : (
                            <ArrowUpDownIcon />
                          )}
                        </span>
                      </button>
                    ) : (
                      <span className={cn("flex h-8 items-center px-3", end && "justify-end")}>
                        <span className="truncate">{column.header}</span>
                      </span>
                    )}
                    {column.resizable !== false ? (
                      <ResizeHandle
                        label={`Resize ${column.header} column`}
                        width={widthOf(column)}
                        min={minOf(column)}
                        onResize={(width) => resize(column, width)}
                        onReset={() => resetWidth(column)}
                      />
                    ) : null}
                  </th>
                )
              })}
              {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a spacer with no content and nothing focusable */}
              <th aria-hidden="true" className={headCell} />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }, (_, r) => (
                // biome-ignore lint/a11y/noAriaHiddenOnFocusable: skeleton rows hold nothing focusable
                <tr
                  key={r}
                  aria-hidden="true"
                  className="bg-(color:--chatcn-card)"
                  style={{ height: rowHeight }}
                >
                  {selectable ? (
                    <td className="border-(color:--chatcn-border) border-b">
                      <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) mx-auto block size-4" />
                    </td>
                  ) : null}
                  {columns.map((column, c) => {
                    const type = column.type ?? "text"
                    const pct = [62, 48, 74, 40, 56, 68][(r + c) % 6] ?? 50
                    return (
                      <td key={column.id} className="border-(color:--chatcn-border) border-b px-3">
                        <span
                          className={cn(
                            "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-2.5",
                            isNumeric(type) && "ms-auto",
                          )}
                          style={{ width: `${isNumeric(type) ? Math.min(pct, 50) : pct}%` }}
                        />
                      </td>
                    )
                  })}
                  <td className="border-(color:--chatcn-border) border-b" />
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={colCount} className="p-0">
                  {/* The header glyph already says it failed; the body says why and how to fix it. */}
                  <div
                    role="alert"
                    className="sticky start-0 flex max-w-xl flex-col items-start gap-2.5 px-3 py-4"
                  >
                    <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) text-pretty">{error}</p>
                    {onRetry ? (
                      <Button size="sm" variant="outline" onClick={onRetry}>
                        <RotateCcwIcon />
                        Retry
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ) : sorted.length === 0 && !streaming ? (
              <tr>
                <td colSpan={colCount} className="p-0">
                  <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) sticky start-0 w-fit px-3 py-6">
                    {emptyText}
                  </p>
                </td>
              </tr>
            ) : (
              <>
                {padTop > 0 ? (
                  // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a spacer with no content and nothing focusable
                  <tr aria-hidden="true">
                    <td colSpan={colCount} style={{ height: padTop, padding: 0 }} />
                  </tr>
                ) : null}
                {visible.map(({ entry, index }) => {
                  if (!entry) return null
                  const isSelected = selectedSet.has(entry.id)
                  const fresh = !seen.has(entry.id)
                  return (
                    <tr
                      key={entry.id}
                      ref={virtual ? virtualizer.measureElement : undefined}
                      data-index={virtual ? index : undefined}
                      aria-rowindex={index + 2}
                      aria-selected={selectable ? isSelected : undefined}
                      data-slot="data-table-row"
                      data-selected={isSelected ? "" : undefined}
                      style={{ height: rowHeight }}
                      className={cn(
                        isSelected ? "bg-(color:--chatcn-fill)" : "bg-(color:--chatcn-card)",
                        selectable && !isSelected && "hover:bg-(color:--chatcn-bg-subtle)",
                        fresh &&
                          "ease-(--chatcn-ease-out) transition-opacity duration-150 starting:opacity-0",
                      )}
                    >
                      {selectable ? (
                        <td
                          className={cn(
                            "border-(color:--chatcn-border) border-b p-0",
                            wraps && "align-top",
                            stickyFirstColumn && "sticky z-[1] bg-inherit",
                          )}
                          style={stickyFirstColumn ? { insetInlineStart: 0 } : undefined}
                        >
                          <span
                            className={cn(
                              "flex items-center justify-center",
                              wraps && (density === "compact" ? "mt-1.5 h-5" : "mt-2.5 h-5"),
                            )}
                          >
                            <SelectBox
                              checked={isSelected}
                              label={`Select row ${index + 1}`}
                              onCheckedChange={(checked, shift) => {
                                if (!(shift && selectRange(entry.id))) toggle(entry.id, checked)
                              }}
                            />
                          </span>
                        </td>
                      ) : null}
                      {columns.map((column, c) => {
                        const type = column.type ?? "text"
                        const value = readValue(column, entry.row)
                        const end = (column.align ?? (isNumeric(type) ? "end" : "start")) === "end"
                        const text = formatValue(column, value, f)
                        const first = c === 0
                        const content = column.cell ? (
                          column.cell(value, entry.row)
                        ) : text === null ? (
                          <NullBadge />
                        ) : type === "status" ? (
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-1.5 shrink-0 rounded-full",
                                TONE_DOT[column.statuses?.[String(value)]?.tone ?? "neutral"],
                              )}
                            />
                            <span className="truncate">{text}</span>
                          </span>
                        ) : isNumeric(type) || type === "date" ? (
                          // Figures read left to right in every page direction.
                          <span dir="ltr">{text}</span>
                        ) : (
                          text
                        )
                        return (
                          <td
                            key={column.id}
                            data-column={column.id}
                            title={
                              text !== null && type === "text" && !column.wrap ? text : undefined
                            }
                            className={cn(
                              "border-(color:--chatcn-border) border-b px-3",
                              column.wrap
                                ? "text-pretty [overflow-wrap:anywhere] whitespace-normal"
                                : "truncate whitespace-nowrap",
                              wraps &&
                                (density === "compact" ? "py-1.5 align-top" : "py-2.5 align-top"),
                              end && "text-end tabular-nums",
                              type === "date" && "tabular-nums",
                              first ? "text-(color:--chatcn-fg) font-medium" : "text-(color:--chatcn-fg)",
                              stickyCell(first),
                            )}
                            style={
                              stickyFirstColumn && first
                                ? { insetInlineStart: firstOffset }
                                : undefined
                            }
                          >
                            {content}
                          </td>
                        )
                      })}
                      <td className="border-(color:--chatcn-border) border-b" />
                    </tr>
                  )
                })}
                {padBottom > 0 ? (
                  // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a spacer with no content and nothing focusable
                  <tr aria-hidden="true">
                    <td colSpan={colCount} style={{ height: padBottom, padding: 0 }} />
                  </tr>
                ) : null}
                {streaming ? (
                  <tr data-slot="data-table-streaming" style={{ height: rowHeight }}>
                    <td colSpan={colCount} className="p-0">
                      <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) sticky start-0 flex w-fit items-center gap-1.5 px-3">
                        Generating rows…
                        <StreamingCaret activity={rows.length} />
                      </span>
                    </td>
                  </tr>
                ) : null}
              </>
            )}
          </tbody>
        </table>
      </section>

      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

export { sortRows as sortDataTableRows }

export default DataTable
