"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { type ThemedToken, type HighlighterCore, type GrammarState, type ThemeRegistration } from "shiki/core"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0);--chatcn-syntax-attribute:var(--chatcn-syntax-constant);--chatcn-syntax-comment:oklch(0.525 0 0);--chatcn-syntax-constant:oklch(0.480 0.160 255);--chatcn-syntax-function:oklch(0.500 0.200 300);--chatcn-syntax-keyword:oklch(0.540 0.190 25);--chatcn-syntax-plain:var(--chatcn-fg);--chatcn-syntax-punctuation:var(--chatcn-fg-muted);--chatcn-syntax-string:oklch(0.400 0.120 255);--chatcn-syntax-tag:oklch(0.480 0.120 150);--chatcn-syntax-type:oklch(0.500 0.120 55)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0);--chatcn-syntax-attribute:var(--chatcn-syntax-constant);--chatcn-syntax-comment:oklch(0.620 0 0);--chatcn-syntax-constant:oklch(0.790 0.120 245);--chatcn-syntax-function:oklch(0.800 0.120 300);--chatcn-syntax-keyword:oklch(0.740 0.150 22);--chatcn-syntax-plain:var(--chatcn-fg);--chatcn-syntax-punctuation:var(--chatcn-fg-muted);--chatcn-syntax-string:oklch(0.830 0.080 240);--chatcn-syntax-tag:oklch(0.800 0.130 150);--chatcn-syntax-type:oklch(0.800 0.110 65)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-sql-result")) {
  const style = document.createElement("style")
  style.id = "chatcn-sql-result"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type SqlColumnType = "text" | "number" | "boolean" | "date" | "json"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** One value as a driver returns it. `null` and `undefined` both render as NULL. */
export type SqlValue = string | number | bigint | boolean | Date | null | undefined | object

export interface SqlColumn {
  name: string
  /** Inferred from the values when omitted: numbers align to the end in tabular figures. */
  type?: SqlColumnType
  /** Custom cell content. Return a string to keep truncation and the full value popover. */
  format?: (value: SqlValue) => React.ReactNode
}

/** A row as an array in column order, or an object keyed by column name. */
export type SqlRow = SqlValue[] | Record<string, SqlValue>

const CSV_SPECIAL = /[",\r\n]|^\s|\s$/

function isNull(value: SqlValue): value is null | undefined {
  return value === null || value === undefined
}

/** Plain text for a value: what CSV, copy and the popover use. NULL is an empty string. */
function valueText(value: SqlValue, pretty = false): string {
  if (isNull(value)) return ""
  if (value instanceof Date) return value.toISOString()
  if (typeof value === "object") {
    try {
      return JSON.stringify(value, null, pretty ? 2 : undefined) ?? ""
    } catch {
      return String(value)
    }
  }
  return String(value)
}

function cellAt(row: SqlRow, index: number, name: string): SqlValue {
  return Array.isArray(row) ? row[index] : (row as Record<string, SqlValue>)[name]
}

/**
 * Serializes a result as RFC 4180 CSV: fields with commas, quotes, line breaks or edge spaces are
 * quoted, quotes are doubled, NULL becomes an empty field and lines end with CRLF.
 */
export function sqlResultToCsv(
  columns: ReadonlyArray<SqlColumn | string>,
  rows: ReadonlyArray<SqlRow>,
): string {
  const cols = columns.map((c) => (typeof c === "string" ? c : c.name))
  const field = (text: string) => (CSV_SPECIAL.test(text) ? `"${text.replace(/"/g, '""')}"` : text)
  const lines = [cols.map(field).join(",")]
  for (const row of rows) {
    lines.push(cols.map((name, i) => field(valueText(cellAt(row, i, name)))).join(","))
  }
  return lines.join("\r\n")
}

export type SqlResultState = "running" | "done" | "error" | "canceled"

export interface SqlResultError {
  /** The database message without the severity, for example `column "plan_tier" does not exist`. */
  message: string
  /** 1-based character offset into the query, as Postgres reports it. Draws a caret there. */
  position?: number
  /** Severity shown before the message. Defaults to `ERROR`. */
  severity?: string
  detail?: string
  /** How to fix it. Shown after the message. */
  hint?: string
  /** SQLSTATE or driver code, for example `42703`. */
  code?: string
}

export interface SqlResultProps extends Omit<React.ComponentProps<"div">, "children" | "onError"> {
  query: string
  state?: SqlResultState
  /** Database or connection name, shown in the header. */
  database?: string
  /** Column names or definitions. Taken from the first object row when omitted. */
  columns?: ReadonlyArray<SqlColumn | string>
  rows?: ReadonlyArray<SqlRow>
  /** Total rows the query returned, when more exist than `rows` holds. */
  rowCount?: number
  /** Run time in ms once finished. */
  durationMs?: number
  /** Epoch ms when the query started. Drives the live timer while running. */
  startedAt?: number
  error?: SqlResultError | string
  /** 1-based page. Paging controls show when `page`, `pageSize` and `onPageChange` are set. */
  page?: number
  pageSize?: number
  onPageChange?: (page: number) => void
  /** Height of the result scroll area. Number means px. Default 360. */
  maxHeight?: number | string
  /** Queries longer than this many lines collapse behind Show full query. `false` turns it off. Default 6. */
  collapseAfter?: number | false
  /** Text longer than this truncates and opens its full value in a popover. Default 48. */
  truncateAfter?: number
  /** Row numbers in a gutter. Default true. */
  showRowNumbers?: boolean
  /** File name for Download CSV. Default `query-result.csv`. */
  exportFilename?: string
  /** Replaces the built-in download, for example to export every row from your server. */
  onDownload?: () => void
  /** Hide Copy as CSV and Download CSV. */
  hideExport?: boolean
  /** Shows Retry query on errors and Run again after a cancel. */
  onRetry?: () => void
  /** Shows Cancel query while running. */
  onCancel?: () => void
  /** `plain` sits inside a surface you already have. */
  variant?: "card" | "plain"
}

interface UseChatcnElapsedOptions {
  /** True while the timed work is happening. */
  running: boolean
  /** Epoch ms when the work started. Measured from the first `running` render when omitted. */
  startedAt?: number
  /** Final duration from the runtime. Wins over the measured one once `running` is false. */
  durationMs?: number
}

interface UseChatcnElapsedResult {
  /** Live elapsed ms while running, the final duration afterwards, `undefined` when unknown. */
  ms: number | undefined
  running: boolean
}

/**
 * Elapsed time for a step, a run or a reasoning block.
 *
 * Ticks once per second, aligned to the start time so the counter turns over exactly at 1 s,
 * 2 s and so on, never at random offsets. A counter that changes faster only adds noise.
 */
function useChatcnElapsed({
  running,
  startedAt,
  durationMs,
}: UseChatcnElapsedOptions): UseChatcnElapsedResult {
  const [autoStart, setAutoStart] = React.useState<number>()
  const [measured, setMeasured] = React.useState<number>()
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  const [now, setNow] = React.useState<number | null>(null)
  const start = startedAt ?? autoStart

  // Record our own start when the caller gives none. A new run (running again) starts over.
  React.useEffect(() => {
    if (!running) return
    if (startedAt === undefined) setAutoStart((prev) => prev ?? Date.now())
    setMeasured(undefined)
    setNow(Date.now())
  }, [running, startedAt])

  // Freeze the measured duration when the work stops.
  const wasRunning = React.useRef(running)
  React.useEffect(() => {
    if (wasRunning.current && !running && start !== undefined) {
      setMeasured(Date.now() - start)
      setAutoStart(undefined)
    }
    wasRunning.current = running
  }, [running, start])

  React.useEffect(() => {
    if (!running || start === undefined) return
    let id: number
    const schedule = () => {
      const elapsed = Date.now() - start
      // Next whole-second boundary, plus a few ms so rounding never shows the old second.
      const wait = 1000 - (((elapsed % 1000) + 1000) % 1000) + 8
      id = window.setTimeout(() => {
        setNow(Date.now())
        schedule()
      }, wait)
    }
    schedule()
    return () => window.clearTimeout(id)
  }, [running, start])

  if (running)
    return { ms: start === undefined ? undefined : Math.max(0, (now ?? start) - start), running }
  return { ms: durationMs ?? measured, running }
}

function inferType(rows: ReadonlyArray<SqlRow>, index: number, name: string): SqlColumnType {
  let type: SqlColumnType | undefined
  for (const row of rows) {
    const value = cellAt(row, index, name)
    if (isNull(value)) continue
    const next: SqlColumnType =
      typeof value === "number" || typeof value === "bigint"
        ? "number"
        : typeof value === "boolean"
          ? "boolean"
          : value instanceof Date
            ? "date"
            : typeof value === "object"
              ? "json"
              : "text"
    if (type && type !== next) return "text"
    type = next
  }
  return type ?? "text"
}

function normalizeColumns(
  columns: SqlResultProps["columns"],
  rows: ReadonlyArray<SqlRow>,
): SqlColumn[] {
  const list: SqlColumn[] = columns
    ? columns.map((c) => (typeof c === "string" ? { name: c } : c))
    : (() => {
        const first = rows[0]
        if (!first) return []
        if (Array.isArray(first)) return first.map((_, i) => ({ name: `column_${i + 1}` }))
        return Object.keys(first).map((name) => ({ name }))
      })()
  return list.map((column, index) =>
    column.type ? column : { ...column, type: inferType(rows, index, column.name) },
  )
}

interface ErrorLocation {
  line: number
  column: number
  /** Characters to underline: the identifier or quoted name at the position. */
  length: number
}

/** Line and column (both 1-based) of a 1-based character offset, and the token it points at. */
function locate(query: string, position: number): ErrorLocation {
  const index = Math.max(0, position - 1)
  const before = query.slice(0, index)
  const line = before.split("\n").length
  const column = before.length - before.lastIndexOf("\n")
  const token = /^(?:"[^"\n]*"|[\w$.]+)/.exec(query.slice(index))
  return { line, column, length: Math.max(1, token?.[0].length ?? 1) }
}

const NBSP2 = " "

/**
 * Formats a duration the chatcn way: numerals, a non-breaking space before the unit.
 * `precise` (the default) keeps a decimal under 10 s and milliseconds under 1 s, for finished
 * steps. Turn it off for live counters and "Thought for 12 s", which read in whole seconds.
 */
function formatChatcnDuration(ms: number, { precise = true }: { precise?: boolean } = {}) {
  const safe = Math.max(0, ms)
  if (precise && safe < 1000) return `${Math.max(1, Math.round(safe))}${NBSP2}ms`
  const s = safe / 1000
  if (precise && s < 10) return `${s.toFixed(1)}${NBSP2}s`
  if (s < 60) return `${precise ? Math.round(s) : Math.floor(s)}${NBSP2}s`
  const totalS = Math.floor(s)
  const h = Math.floor(totalS / 3600)
  const m = Math.floor((totalS % 3600) / 60)
  const rest = totalS % 60
  if (h > 0) return `${h}${NBSP2}h ${m}${NBSP2}m`
  return `${m}${NBSP2}m ${rest}${NBSP2}s`
}

/**
 * The only shimmer in chatcn: a status label such as "Thinking". Static under reduced motion.
 * Pass `active={false}` to settle it into plain subtle text.
 */
function ShimmerText({
  active = true,
  className,
  ...props
}: React.ComponentProps<"span"> & { active?: boolean }) {
  return (
    <span
      data-slot="shimmer-text"
      className={cn("font-medium", active ? "chatcn-shimmer" : "text-(color:--chatcn-fg-subtle)", className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

function plural(n: number, word: string) {
  return `${n.toLocaleString("en-US")}${NBSP}${n === 1 ? word : `${word}s`}`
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
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m8 12.25 1.51 1.51a1.75 1.75 0 0 0 2.48 0l4.26-4.26"}],
]

const CircleCheckIcon: Icon = /* @__PURE__ */ createIcon("circle-check", iconNode)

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

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Status glyph
 * -----------------------------------------------------------------------------------------------*/

function SqlResultGlyph({ state }: { state: SqlResultState }) {
  let glyph: React.ReactNode = <CircleCheckIcon />
  let tone = "text-(color:--chatcn-green)"
  if (state === "running") {
    glyph = <Spinner />
    tone = "text-(color:--chatcn-blue)"
  } else if (state === "error") {
    glyph = <CircleXIcon />
    tone = "text-(color:--chatcn-red)"
  } else if (state === "canceled") {
    glyph = <CircleStopIcon />
    tone = "text-(color:--chatcn-fg-subtle)"
  }
  return (
    <span
      data-slot="sql-result-status"
      className={cn("grid size-4 shrink-0 place-items-center [&_svg]:size-4", tone)}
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

const iconNode4: IconNode = [
  ["path", {"d":"M3.5 5.5a8.5 3 0 1 0 17 0 8.5 3 0 1 0-17 0"}],
  ["path", {"d":"M3.5 5.5v13a8.5 3 0 0 0 17 0v-13"}],
  ["path", {"d":"M3.5 12a8.5 3 0 0 0 17 0"}],
]

const DatabaseIcon: Icon = /* @__PURE__ */ createIcon("database", iconNode4)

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

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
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
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode6)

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

/** Saves CSV text as a file. The BOM makes spreadsheet apps read it as UTF-8. */
export function downloadCsv(csv: string, filename = "query-result.csv") {
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

const iconNode7: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m7.5 10.5 3.09 3.09a2 2 0 0 0 2.82 0l3.09-3.09"}],
  ["path", {"d":"M12 3.5v7"}],
]

const DownloadIcon: Icon = /* @__PURE__ */ createIcon("download", iconNode7)

/* -------------------------------------------------------------------------------------------------
 * Roles and theme
 * -----------------------------------------------------------------------------------------------*/

type ChatcnTokenRole =
  | "plain"
  | "keyword"
  | "comment"
  | "string"
  | "constant"
  | "function"
  | "type"
  | "tag"
  | "attribute"
  | "punctuation"

interface ChatcnToken {
  content: string
  role: ChatcnTokenRole
}

type ChatcnTokenLine = ChatcnToken[]

/** Return value of `useChatcnHighlight`. */
interface UseChatcnHighlightResult {
  lines: ChatcnTokenLine[]
  /** False while the grammar loads (lines are plain) or for unknown languages. */
  highlighted: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Languages
 * -----------------------------------------------------------------------------------------------*/

const ALIASES: Record<string, string> = {
  ts: "typescript",
  mts: "typescript",
  cts: "typescript",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  shellsession: "bash",
  py: "python",
  rb: "ruby",
  rs: "rust",
  golang: "go",
  yml: "yaml",
  md: "markdown",
  mdx: "mdx",
  "c++": "cpp",
  cs: "csharp",
  "c#": "csharp",
  kt: "kotlin",
  ps1: "powershell",
  dockerfile: "docker",
  tf: "hcl",
  jsonc: "jsonc",
  plaintext: "text",
  txt: "text",
  plain: "text",
}

/** Lower-cases and resolves common aliases: `ts` to `typescript`, `sh` to `bash`. */
function resolveLanguage(lang?: string | null): string {
  const id = (lang ?? "").trim().toLowerCase()
  if (!id) return "text"
  return ALIASES[id] ?? id
}

const PLAIN = new Set(["text", "txt", "plain", "plaintext", "ansi", "log", "output"])

let ready: HighlighterCore | undefined

const loaded = new Set<string>()

/** True once `lang` can be tokenized synchronously. */
function isLanguageReady(lang?: string | null) {
  const id = resolveLanguage(lang)
  return PLAIN.has(id) || (ready !== undefined && loaded.has(id))
}

const missing = new Set<string>()

const pending = new Map<string, Promise<boolean>>()

/* -------------------------------------------------------------------------------------------------
 * Loading
 * -----------------------------------------------------------------------------------------------*/

let core: Promise<HighlighterCore> | undefined

// Shiki needs a color per scope. The "color" is the role name, read back in `toLine`.
const role = (name: ChatcnTokenRole) => `var(--chatcn-code-${name})`

const chatcnTheme: ThemeRegistration = {
  name: "chatcn",
  type: "light",
  colors: { "editor.foreground": role("plain"), "editor.background": "transparent" },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment", "string.quoted.docstring"],
      settings: { foreground: role("comment") },
    },
    {
      scope: [
        "string",
        "string.template",
        "string.regexp",
        "markup.inline.raw",
        "markup.fenced_code",
      ],
      settings: { foreground: role("string") },
    },
    {
      scope: [
        "constant.numeric",
        "constant.language",
        "constant.character",
        "constant.other",
        "support.constant",
        "variable.other.enummember",
      ],
      settings: { foreground: role("constant") },
    },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "variable.language",
        "markup.heading",
        "markup.bold",
      ],
      settings: { foreground: role("keyword") },
    },
    {
      scope: [
        "keyword.operator",
        "keyword.operator.assignment",
        "keyword.operator.arithmetic",
        "storage.type.function.arrow",
      ],
      settings: { foreground: role("punctuation") },
    },
    {
      scope: [
        "keyword.operator.new",
        "keyword.operator.expression",
        "keyword.operator.logical.python",
        "keyword.operator.typeof",
        "keyword.operator.instanceof",
      ],
      settings: { foreground: role("keyword") },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call entity.name.function",
        "entity.name.method",
      ],
      settings: { foreground: role("function") },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.other.inherited-class",
        "support.type",
        "support.class",
        "meta.type.annotation",
        "entity.name.namespace",
      ],
      settings: { foreground: role("type") },
    },
    {
      scope: ["entity.name.tag", "support.class.component", "meta.tag.sgml"],
      settings: { foreground: role("tag") },
    },
    {
      scope: [
        "entity.other.attribute-name",
        "meta.object-literal.key",
        "variable.other.property",
        "variable.parameter",
      ],
      settings: { foreground: role("attribute") },
    },
    {
      scope: [
        "punctuation",
        "meta.brace",
        "punctuation.definition.tag",
        "punctuation.separator",
        "punctuation.terminator",
        "punctuation.accessor",
        "meta.delimiter",
      ],
      settings: { foreground: role("punctuation") },
    },
    {
      scope: ["support.type.property-name", "meta.mapping.key", "string.unquoted.argument"],
      settings: { foreground: role("plain") },
    },
    {
      scope: ["punctuation.definition.string", "punctuation.definition.template-expression"],
      settings: { foreground: role("string") },
    },
    {
      scope: ["markup.deleted", "markup.inserted", "markup.changed"],
      settings: { foreground: role("plain") },
    },
  ],
}

function getCore() {
  core ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ])
    const highlighter = await createHighlighterCore({
      themes: [chatcnTheme],
      langs: [],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
    ready = highlighter
    return highlighter
  })()
  return core
}

/**
 * Loads Shiki and one grammar. Resolves `true` when the language can be highlighted, `false`
 * when it is unknown (the block then stays plain, which is the right fallback).
 */
function loadLanguage(lang?: string | null): Promise<boolean> {
  const id = resolveLanguage(lang)
  if (PLAIN.has(id) || missing.has(id)) return Promise.resolve(false)
  if (loaded.has(id) && ready) return Promise.resolve(true)
  const existing = pending.get(id)
  if (existing) return existing
  const task = (async () => {
    try {
      const [highlighter, { bundledLanguages, bundledLanguagesAlias }] = await Promise.all([
        getCore(),
        import("shiki/langs"),
      ])
      const input =
        (bundledLanguages as Record<string, unknown>)[id] ??
        (bundledLanguagesAlias as Record<string, unknown>)[id]
      if (!input) {
        missing.add(id)
        return false
      }
      await highlighter.loadLanguage(input as Parameters<HighlighterCore["loadLanguage"]>[0])
      loaded.add(id)
      return true
    } catch {
      missing.add(id)
      return false
    } finally {
      pending.delete(id)
    }
  })()
  pending.set(id, task)
  return task
}

/**
 * Incremental tokenizer for streaming code. Finished lines are tokenized once and kept (same
 * array identity, so memoized line components never re-render); only the line being written is
 * re-tokenized on each update, continuing from the saved grammar state.
 */
interface ChatcnLineTokenizer {
  update(code: string): ChatcnTokenLine[] | null
  reset(): void
}

/** Plain lines, used before the grammar loads and for unknown languages. */
function plainLines(code: string): ChatcnTokenLine[] {
  return code.split("\n").map((content) => (content ? [{ content, role: "plain" as const }] : []))
}

const ROLE = /--chatcn-code-([a-z]+)/

/* -------------------------------------------------------------------------------------------------
 * Tokenizing
 * -----------------------------------------------------------------------------------------------*/

function toLine(tokens: ThemedToken[] | undefined): ChatcnTokenLine {
  const line: ChatcnTokenLine = []
  for (const token of tokens ?? []) {
    const match = token.color ? ROLE.exec(token.color) : null
    const tokenRole = (match?.[1] as ChatcnTokenRole | undefined) ?? "plain"
    const last = line.at(-1)
    // Merge neighbours with the same role: fewer spans, same look.
    if (last && last.role === tokenRole) last.content += token.content
    else line.push({ content: token.content, role: tokenRole })
  }
  return line
}

function createLineTokenizer(lang?: string | null): ChatcnLineTokenizer {
  const id = resolveLanguage(lang)
  let stableCode = ""
  let stable: ChatcnTokenLine[] = []
  let state: GrammarState | undefined

  const reset = () => {
    stableCode = ""
    stable = []
    state = undefined
  }

  const run = (code: string) => {
    if (!ready) return { tokens: [] as ThemedToken[][], grammarState: undefined }
    return ready.codeToTokens(code, {
      lang: id,
      theme: "chatcn",
      ...(state ? { grammarState: state } : {}),
    })
  }

  return {
    reset,
    update(code) {
      if (PLAIN.has(id) || missing.has(id)) return plainLines(code)
      if (!ready || !loaded.has(id)) return null
      try {
        if (!code.startsWith(stableCode)) reset()
        const rest = code.slice(stableCode.length)
        const lastBreak = rest.lastIndexOf("\n")
        if (lastBreak >= 0) {
          const done = rest.slice(0, lastBreak)
          const result = run(done)
          stable = [...stable, ...result.tokens.map(toLine)]
          state = result.grammarState
          stableCode += rest.slice(0, lastBreak + 1)
        }
        const tail = code.slice(stableCode.length)
        const tailLine = tail ? toLine(run(tail).tokens[0]) : []
        return [...stable, tailLine]
      } catch {
        return plainLines(code)
      }
    },
  }
}

/** Tokenizes a whole snippet. Returns `null` until the language is ready. */
function tokenize(code: string, lang?: string | null): ChatcnTokenLine[] | null {
  const id = resolveLanguage(lang)
  if (PLAIN.has(id) || missing.has(id)) return plainLines(code)
  if (!ready || !loaded.has(id)) return null
  try {
    return ready.codeToTokens(code, { lang: id, theme: "chatcn" }).tokens.map(toLine)
  } catch {
    return plainLines(code)
  }
}

/**
 * Tokenizes code with the shared lazy Shiki. Renders plain lines first, then swaps to highlighted
 * lines on the frame the grammar is ready. Same text, same metrics: the swap never moves layout.
 * While `streaming`, only the line being written is re-tokenized on each update.
 */
function useChatcnHighlight(
  code: string,
  language?: string,
  { streaming = false }: { streaming?: boolean } = {},
): UseChatcnHighlightResult {
  const lang = resolveLanguage(language)
  const [, setVersion] = React.useState(0)
  const ready = isLanguageReady(lang)

  React.useEffect(() => {
    if (ready) return
    let alive = true
    void loadLanguage(lang).then(() => {
      if (alive) setVersion((v) => v + 1)
    })
    return () => {
      alive = false
    }
  }, [lang, ready])

  // One incremental tokenizer per language, kept across renders.
  const tokenizer = React.useMemo(() => createLineTokenizer(lang), [lang])

  return React.useMemo(() => {
    const lines = streaming ? tokenizer.update(code) : tokenize(code, lang)
    if (lines) return { lines, highlighted: ready }
    return { lines: plainLines(code), highlighted: false }
    // `ready` re-runs this once the grammar arrives.
  }, [code, lang, streaming, tokenizer, ready])
}

/** Each role reads one syntax variable. Keywords lead in red, comments and punctuation recede. */
const chatcnTokenClass: Record<ChatcnTokenRole, string> = {
  plain: "text-(color:--chatcn-syntax-plain)",
  keyword: "text-(color:--chatcn-syntax-keyword)",
  comment: "text-(color:--chatcn-syntax-comment)",
  string: "text-(color:--chatcn-syntax-string)",
  constant: "text-(color:--chatcn-syntax-constant)",
  function: "text-(color:--chatcn-syntax-function)",
  type: "text-(color:--chatcn-syntax-type)",
  tag: "text-(color:--chatcn-syntax-tag)",
  attribute: "text-(color:--chatcn-syntax-attribute)",
  punctuation: "text-(color:--chatcn-syntax-punctuation)",
}

/** Renders a token line with characters `start` to `end` underlined in red. */
function markRange(tokens: ChatcnTokenLine, start: number, end: number) {
  const out: React.ReactNode[] = []
  let offset = 0
  tokens.forEach((token, t) => {
    const from = offset
    const to = offset + token.content.length
    offset = to
    const cls = chatcnTokenClass[token.role]
    if (to <= start || from >= end) {
      out.push(
        <span key={t} className={cls}>
          {token.content}
        </span>,
      )
      return
    }
    const a = Math.max(start, from) - from
    const b = Math.min(end, to) - from
    const head = token.content.slice(0, a)
    const tail = token.content.slice(b)
    if (head)
      out.push(
        <span key={`${t}a`} className={cls}>
          {head}
        </span>,
      )
    out.push(
      <span
        key={`${t}b`}
        data-slot="sql-result-error-token"
        className={cn(
          cls,
          "decoration-(color:--chatcn-red) underline decoration-wavy decoration-1 underline-offset-3",
        )}
      >
        {token.content.slice(a, b)}
      </span>,
    )
    if (tail)
      out.push(
        <span key={`${t}c`} className={cls}>
          {tail}
        </span>,
      )
  })
  return out
}

const iconNode8: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"m18 14.75-4.23-4.23a2.5 2.5 0 0 0-3.54 0L6 14.75"}],
]

const ChevronUpIcon: Icon = /* @__PURE__ */ createIcon("chevron-up", iconNode9)

/* -------------------------------------------------------------------------------------------------
 * Query
 * -----------------------------------------------------------------------------------------------*/

function SqlQuery({
  query,
  collapseAfter,
  errorAt,
}: {
  query: string
  collapseAfter: number | false
  errorAt?: ErrorLocation
}) {
  const source = query.replace(/\s+$/, "")
  const { lines } = useChatcnHighlight(source, "sql")
  const limit = collapseAfter === false ? Number.POSITIVE_INFINITY : collapseAfter
  // Two hidden lines are not worth a button.
  const collapsible = lines.length > limit + 2
  const [expanded, setExpanded] = React.useState(false)
  // The line with the error always stays in view.
  const shownCount = collapsible && !expanded ? Math.max(limit, errorAt?.line ?? 0) : lines.length
  const collapsed = shownCount < lines.length
  const id = React.useId()

  return (
    <div
      data-slot="sql-result-query"
      // Code reads left to right in every locale, so the strip and its controls do too.
      dir="ltr"
      className="bg-(color:--chatcn-inset) border-(color:--chatcn-border) group/query relative border-b"
    >
      <section aria-label="SQL query">
        <pre
          id={id}
          dir="ltr"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be reachable by keyboard
          tabIndex={0}
          className={cn(
            "chatcn-scroll text-[0.75rem]/[1rem] overflow-x-auto py-2.5 ps-3.5 pe-10 font-mono leading-5 whitespace-pre outline-none",
            "focus-visible:shadow-[inset_0_0_0_2px_var(--chatcn-accent)]",
            collapsed && "[mask-image:linear-gradient(to_bottom,black_55%,transparent)]",
          )}
        >
          <code className="flex w-max min-w-full flex-col">
            {lines.slice(0, shownCount).map((tokens, i) => {
              const number = i + 1
              return (
                <React.Fragment key={i}>
                  <span className="min-h-5">
                    {errorAt && errorAt.line === number
                      ? markRange(tokens, errorAt.column - 1, errorAt.column - 1 + errorAt.length)
                      : tokens.map((token, t) => (
                          <span key={t} className={chatcnTokenClass[token.role]}>
                            {token.content}
                          </span>
                        ))}
                  </span>
                  {errorAt && errorAt.line === number ? (
                    <span
                      data-slot="sql-result-caret"
                      aria-hidden="true"
                      className="text-(color:--chatcn-red) min-h-5 font-medium select-none"
                    >
                      {" ".repeat(Math.max(0, errorAt.column - 1))}^
                    </span>
                  ) : null}
                </React.Fragment>
              )
            })}
          </code>
        </pre>
      </section>
      <CopyButton
        size="icon-xs"
        value={source}
        label="Copy query"
        className="text-(color:--chatcn-fg-subtle) bg-(color:--chatcn-inset) absolute end-2 top-2 pointer-coarse:size-11"
      />
      {collapsible ? (
        <div className={cn("flex ps-1.5 pb-1.5", collapsed && "-mt-2")}>
          <Button
            size="xs"
            aria-expanded={!collapsed}
            aria-controls={id}
            onClick={() => setExpanded((v) => !v)}
            className="text-(color:--chatcn-fg-muted) pointer-coarse:h-11"
          >
            {collapsed ? (
              <>
                Show full query
                <span className="text-(color:--chatcn-fg-subtle) font-normal tabular-nums">
                  {plural(lines.length, "line")}
                </span>
                <ChevronDownIcon />
              </>
            ) : (
              <>
                Show less
                <ChevronUpIcon />
              </>
            )}
          </Button>
        </div>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Cells
 * -----------------------------------------------------------------------------------------------*/

function NullBadge() {
  return (
    <span className="rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] px-1 font-mono">
      <span aria-hidden="true">NULL</span>
      <span className="sr-only">null</span>
    </span>
  )
}

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 })

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

/**
 * Root. Controlled with `open` and `onOpenChange`, or uncontrolled with `defaultOpen`.
 * Not modal by default: the page stays scrollable and clickable.
 */
function Popover(props: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root {...props} />
}

/** The button that toggles the popover. Pass `render={<Button />}` to use your own element. */
function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

interface PopoverContentProps extends PopoverPrimitive.Popup.Props {
  /** Side of the trigger to open on. Flips when there is no room. Default `bottom`. */
  side?: PopoverPrimitive.Positioner.Props["side"]
  /** Alignment along that side. Default `center`. */
  align?: PopoverPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: PopoverPrimitive.Positioner.Props["alignOffset"]
  /** Element to position against instead of the trigger. */
  anchor?: PopoverPrimitive.Positioner.Props["anchor"]
  /** Portal container. Defaults to `document.body`. */
  container?: PopoverPrimitive.Portal.Props["container"]
}

/** Surface shared by popovers and menus: 12 px radius, surface fill, medium shadow. */
const popupSurface = cn(
  "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) outline-none",
  "max-h-(--available-height) max-w-(--available-width)",
  // Shadows vanish in forced colors; keep an edge.
  "forced-colors:outline-1 forced-colors:outline-solid",
)

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Enter: opacity, scale from 0.96 and 4 px of travel away from the trigger, 180 ms ease-(--chatcn-ease-out),
 * growing out of the trigger through `--transform-origin`. Exit: 140 ms to scale 0.98, no travel.
 * Opened or dismissed with the keyboard, Base UI sets `data-instant` and nothing animates.
 * Reduced motion keeps the fade and drops scale and travel.
 * -----------------------------------------------------------------------------------------------*/

const popupMotion = cn(
  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale,translate] duration-180",
  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
  "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1",
  "data-[side=left]:data-[starting-style]:translate-x-1 data-[side=right]:data-[starting-style]:-translate-x-1",
  "data-[side=inline-end]:data-[starting-style]:-translate-x-1 data-[side=inline-start]:data-[starting-style]:translate-x-1",
  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
  "data-[instant]:transition-none",
  "motion-reduce:translate-none! motion-reduce:scale-none!",
)

/**
 * The floating panel. Portalled and positioned for you. Padding defaults to 4 px, the right inset
 * for lists; pass `className="p-3"` for text content.
 */
function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = 6,
  alignOffset = 0,
  anchor,
  container,
  className,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            popupSurface,
            popupMotion,
            "text-[0.875rem]/[1.25rem] tracking-[-0.003em] chatcn-scroll overflow-auto p-1",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function FullValue({
  column,
  text,
  pretty,
  children,
}: {
  column: SqlColumn
  text: string
  pretty: string
  children: React.ReactNode
}) {
  const mono = column.type === "json"
  return (
    <Popover>
      <PopoverTrigger
        data-slot="sql-result-cell-trigger"
        // The visible value leads the name (the full text, which the cell truncates visually).
        aria-label={`${text}, ${column.name}. Show full value`}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-xs) -mx-1 block w-full min-w-48 truncate px-1 text-start outline-none",
          "decoration-(color:--chatcn-border-strong) ease-(--chatcn-ease-standard) transition-colors duration-150",
          "hover:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill-active)",
        )}
      >
        {children}
      </PopoverTrigger>
      <PopoverContent
        aria-label={`${column.name}, full value`}
        side="bottom"
        align="start"
        className="flex w-96 flex-col p-0"
      >
        <div className="flex h-9 shrink-0 items-center gap-2 ps-3 pe-1.5">
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) min-w-0 flex-1 truncate font-mono">
            {column.name}
          </span>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
            {plural(text.length, "character")}
          </span>
          <CopyButton size="icon-xs" value={pretty} label="Copy value" />
        </div>
        <div
          className={cn(
            "chatcn-scroll max-h-64 overflow-auto px-3 pb-3 [overflow-wrap:anywhere] whitespace-pre-wrap",
            mono ? "text-[0.75rem]/[1rem] font-mono leading-5" : "text-[0.8125rem]/[1.25rem] text-pretty",
          )}
        >
          {pretty}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function SqlCell({
  value,
  column,
  truncateAfter,
}: {
  value: SqlValue
  column: SqlColumn
  truncateAfter: number
}) {
  if (isNull(value)) return <NullBadge />
  const custom = column.format?.(value)
  if (custom !== undefined && typeof custom !== "string") return <>{custom}</>
  if (custom === undefined && (typeof value === "number" || typeof value === "bigint")) {
    return <>{numberFormat.format(value)}</>
  }
  if (custom === undefined && typeof value === "boolean") {
    return <span className="text-(color:--chatcn-fg-muted) font-mono">{String(value)}</span>
  }
  const text = typeof custom === "string" ? custom : valueText(value)
  const long = text.length > truncateAfter || text.includes("\n")
  if (!long) return <>{text}</>
  const firstLine = text.split("\n")[0] ?? ""
  return (
    <FullValue
      column={column}
      text={text}
      pretty={typeof custom === "string" ? custom : valueText(value, true)}
    >
      {firstLine}
    </FullValue>
  )
}

const iconNode10: IconNode = [
  ["path", {"d":"m14.75 6-4.23 4.23a2.5 2.5 0 0 0 0 3.54L14.75 18"}],
]

const ChevronLeftIcon: Icon = /* @__PURE__ */ createIcon("chevron-left", iconNode10)

const iconNode11: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode12)

/* -------------------------------------------------------------------------------------------------
 * SqlResult
 * -----------------------------------------------------------------------------------------------*/

/**
 * A SQL query the agent ran and what came back: the highlighted query, row count and run time,
 * a result table with a sticky header, NULL badges and full values for long cells, paging, CSV
 * export, and the running, empty, error and canceled states.
 */
export function SqlResult({
  query,
  state = "done",
  database,
  columns: columnsProp,
  rows = [],
  rowCount,
  durationMs,
  startedAt,
  error,
  page,
  pageSize,
  onPageChange,
  maxHeight = 360,
  collapseAfter = 6,
  truncateAfter = 48,
  showRowNumbers = true,
  exportFilename = "query-result.csv",
  onDownload,
  hideExport = false,
  onRetry,
  onCancel,
  variant = "card",
  className,
  ...props
}: SqlResultProps) {
  const running = state === "running"
  const elapsed = useChatcnElapsed({ running, startedAt, durationMs })
  const columns = React.useMemo(() => normalizeColumns(columnsProp, rows), [columnsProp, rows])
  // Columns with long text take the leftover width and truncate, so the rest never scrolls away.
  const wide = React.useMemo(() => {
    const set = new Set<number>()
    columns.forEach((column, c) => {
      if (column.type === "number" || column.type === "boolean") return
      for (const row of rows) {
        const value = cellAt(row, c, column.name)
        if (isNull(value)) continue
        const custom = column.format?.(value)
        const text =
          typeof custom === "string" ? custom : custom === undefined ? valueText(value) : ""
        if (text.length > truncateAfter || text.includes("\n")) {
          set.add(c)
          return
        }
      }
    })
    return set
  }, [columns, rows, truncateAfter])
  const err: SqlResultError | undefined =
    typeof error === "string" ? { message: error } : (error ?? undefined)
  const errorAt =
    state === "error" && err?.position !== undefined ? locate(query, err.position) : undefined

  const total = rowCount ?? rows.length
  const paged = page !== undefined && pageSize !== undefined && onPageChange !== undefined
  const pageCount = paged ? Math.max(1, Math.ceil(total / pageSize)) : 1
  const offset = paged ? (page - 1) * pageSize : 0
  const hasRows = state !== "error" && rows.length > 0
  const empty = state === "done" && rows.length === 0
  const truncated = !paged && hasRows && total > rows.length
  const canExport = !hideExport && hasRows && !running

  const csv = () => sqlResultToCsv(columns, rows)
  const timeText =
    elapsed.ms !== undefined ? formatChatcnDuration(elapsed.ms, { precise: !running }) : undefined

  const title =
    state === "running" ? (
      <ShimmerText>Running query</ShimmerText>
    ) : state === "error" ? (
      "Query failed"
    ) : state === "canceled" ? (
      "Query canceled"
    ) : (
      "Ran query"
    )

  const meta = [state === "done" ? plural(total, "row") : null, timeText ?? null].filter(
    Boolean,
  ) as string[]

  const announcement =
    state === "done"
      ? `Query returned ${plural(total, "row")}`
      : state === "error"
        ? `Query failed: ${err?.message ?? "the database returned an error"}`
        : state === "canceled"
          ? "Query canceled"
          : ""

  const footer =
    (paged && hasRows) ||
    truncated ||
    (state === "error" && onRetry) ||
    (state === "canceled" && onRetry) ||
    (running && onCancel)

  return (
    <div
      data-slot="sql-result"
      data-sql-result-state={state}
      data-variant={variant}
      aria-busy={running || undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col",
        variant === "card" &&
          "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <div className="flex h-10 min-w-0 items-center gap-2.5 ps-3.5 pe-2 pointer-coarse:h-11">
        <SqlResultGlyph state={state} />
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className={cn("shrink-0 font-medium", state === "error" && "text-(color:--chatcn-red)")}>
            {title}
          </span>
          {database ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1 self-center font-mono">
              <DatabaseIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{database}</span>
            </span>
          ) : null}
        </span>
        {meta.length > 0 ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
            {meta.map((part, i) => (
              <React.Fragment key={part}>
                {i > 0 ? " · " : null}
                <bdi>{part}</bdi>
              </React.Fragment>
            ))}
          </span>
        ) : null}
        {canExport ? (
          <span className="-me-0.5 flex shrink-0 items-center gap-0.5">
            <Tooltip content="Copy as CSV">
              <CopyButton value={csv} label="Copy as CSV" className="pointer-coarse:size-11" />
            </Tooltip>
            <Tooltip content="Download CSV">
              <Button
                size="icon-sm"
                aria-label="Download CSV"
                className="pointer-coarse:size-11"
                onClick={() => (onDownload ? onDownload() : downloadCsv(csv(), exportFilename))}
              >
                <DownloadIcon />
              </Button>
            </Tooltip>
          </span>
        ) : null}
      </div>

      <SqlQuery query={query} collapseAfter={collapseAfter} errorAt={errorAt} />

      {state === "error" ? (
        <div data-slot="sql-result-error" className="flex flex-col gap-1 px-3.5 py-3">
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-mono [overflow-wrap:anywhere]">
            <span className="text-(color:--chatcn-red) font-medium">{err?.severity ?? "ERROR"}:</span>{" "}
            {err?.message ?? "The database returned an error without a message."}
          </p>
          {errorAt || err?.code ? (
            <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">
              {[
                errorAt ? `Line ${errorAt.line}, column ${errorAt.column}` : null,
                err?.code ? `SQLSTATE ${err.code}` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : null}
          {err?.detail ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{err.detail}</p>
          ) : null}
          {err?.hint ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">
              <span className="text-(color:--chatcn-fg) font-medium">Hint:</span> {err.hint}
            </p>
          ) : null}
        </div>
      ) : null}

      {empty ? (
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-3.5 py-3">
          No rows returned. The query ran without errors and matched nothing.
        </p>
      ) : null}

      {state === "canceled" && rows.length === 0 ? (
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-3.5 py-3">
          Canceled before any rows came back.
        </p>
      ) : null}

      {hasRows ? (
        <section
          data-slot="sql-result-table"
          aria-label="Query result"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be reachable by keyboard
          tabIndex={0}
          style={{ maxHeight }}
          className={cn(
            "chatcn-scroll relative overflow-auto overscroll-contain outline-none",
            "focus-visible:shadow-[inset_0_0_0_2px_var(--chatcn-accent)]",
          )}
        >
          <table
            className="text-[0.8125rem]/[1.25rem] w-full border-separate border-spacing-0"
            aria-rowcount={total + 1}
          >
            <thead>
              <tr>
                {showRowNumbers ? (
                  <th
                    scope="col"
                    className="bg-(color:--chatcn-bg-subtle) border-(color:--chatcn-border) sticky top-0 z-10 h-8 w-px border-b ps-3.5 pe-1"
                  >
                    <span className="sr-only">Row</span>
                  </th>
                ) : null}
                {columns.map((column, i) => (
                  <th
                    key={`${column.name}-${i}`}
                    scope="col"
                    className={cn(
                      "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) bg-(color:--chatcn-bg-subtle) border-(color:--chatcn-border) sticky top-0 z-10 h-8 border-b px-3 font-mono font-medium whitespace-nowrap",
                      column.type === "number" ? "text-end" : "text-start",
                      !showRowNumbers && i === 0 && "ps-3.5",
                      i === columns.length - 1 && "pe-3.5",
                      wide.has(i) && "w-full",
                    )}
                  >
                    {column.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={offset + r} aria-rowindex={offset + r + 2}>
                  {showRowNumbers ? (
                    <td className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) border-(color:--chatcn-border) h-8 border-b ps-3.5 pe-1 text-end font-mono tabular-nums select-none [tr:last-child>&]:border-b-0">
                      {(offset + r + 1).toLocaleString("en-US")}
                    </td>
                  ) : null}
                  {columns.map((column, c) => (
                    <td
                      key={`${column.name}-${c}`}
                      className={cn(
                        "border-(color:--chatcn-border) h-8 border-b px-3 whitespace-nowrap [tr:last-child>&]:border-b-0",
                        column.type === "number" ? "text-end font-mono tabular-nums" : "text-start",
                        column.type === "json" && "text-[0.75rem]/[1rem] font-mono",
                        !showRowNumbers && c === 0 && "ps-3.5",
                        c === columns.length - 1 && "pe-3.5",
                        wide.has(c) && "w-full max-w-0",
                      )}
                    >
                      <SqlCell
                        value={cellAt(row, c, column.name)}
                        column={column}
                        truncateAfter={truncateAfter}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      {footer ? (
        <div
          data-slot="sql-result-footer"
          className="border-(color:--chatcn-border) flex min-h-10 items-center gap-1.5 border-t py-1.5 ps-3.5 pe-2"
        >
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 flex-1 truncate tabular-nums">
            {paged && hasRows
              ? `Showing ${(offset + 1).toLocaleString("en-US")} to ${(offset + rows.length).toLocaleString("en-US")} of ${plural(total, "row")}`
              : truncated
                ? `Showing ${rows.length.toLocaleString("en-US")} of ${plural(total, "row")}`
                : null}
          </span>
          {paged && hasRows ? (
            <span className="flex shrink-0 items-center gap-0.5">
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) pe-1.5 tabular-nums">
                Page {page.toLocaleString("en-US")} of {pageCount.toLocaleString("en-US")}
              </span>
              <Button
                size="icon-sm"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="pointer-coarse:size-11"
              >
                <ChevronLeftIcon className="rtl:rotate-180" />
              </Button>
              <Button
                size="icon-sm"
                aria-label="Next page"
                disabled={page >= pageCount}
                onClick={() => onPageChange(page + 1)}
                className="pointer-coarse:size-11"
              >
                <ChevronRightIcon className="rtl:rotate-180" />
              </Button>
            </span>
          ) : null}
          {running && onCancel ? (
            <Button size="sm" className="pointer-coarse:h-11" onClick={onCancel}>
              <CircleStopIcon />
              Cancel query
            </Button>
          ) : null}
          {state === "error" && onRetry ? (
            <Button size="sm" className="pointer-coarse:h-11" onClick={onRetry}>
              <RotateCcwIcon />
              Retry query
            </Button>
          ) : null}
          {state === "canceled" && onRetry ? (
            <Button size="sm" className="pointer-coarse:h-11" onClick={onRetry}>
              <RotateCcwIcon />
              Run again
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* Announce the outcome once, never the timer. */}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

export default SqlResult
