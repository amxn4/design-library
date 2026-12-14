"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-diff-add-fg:oklch(0.500 0.130 150);--chatcn-diff-del-fg:oklch(0.540 0.200 27);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-diff-add-fg:oklch(0.780 0.150 152);--chatcn-diff-del-fg:oklch(0.740 0.160 22);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-test-results")) {
  const style = document.createElement("style")
  style.id = "chatcn-test-results"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type TestStatus = "passed" | "failed" | "skipped" | "running" | "queued"

export interface TestError {
  message: string
  /** Raw stack, shown with app frames first and dependency frames folded. */
  stack?: string
  expected?: string
  actual?: string
}

export interface TestCase {
  id: string
  name: string
  /** Test file path. Tests are grouped by file. */
  file: string
  /** `describe` blocks, outermost first. */
  suite?: string[]
  status: TestStatus
  durationMs?: number
  error?: TestError
}

export type TestFilter = "all" | "failed" | "passed" | "skipped"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type StackFrameKind = "app" | "dependency" | "internal"

interface StackFrame {
  /** Function name, `<anonymous>` when there is none. */
  fn?: string
  file?: string
  line?: number
  column?: number
  async?: boolean
  kind: StackFrameKind
  /** Package name for dependency frames, read from the `node_modules` path. */
  pkg?: string
  /** The original line. */
  raw: string
}

interface StackTraceProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** A raw stack (`error.stack`). V8 (Node, Chrome) and Firefox/Safari formats are parsed. */
  trace: string
  /** Override the error name read from the first line. */
  name?: string
  /** Override the error message read from the first lines. */
  message?: React.ReactNode
  /** Project root, stripped from paths so `src/lib/stripe.ts` reads instead of the full path. */
  appRoot?: string
  /** Decide which frames are yours. Default: anything outside `node_modules` and runtime internals. */
  isAppFrame?: (frame: StackFrame) => boolean
  /** Link for a frame, for example `vscode://file/${file}:${line}:${column}`. */
  getFrameHref?: (frame: StackFrame) => string | undefined
  /** Called when a frame location is clicked. Use instead of links to open an editor panel. */
  onFrameClick?: (frame: StackFrame) => void
  /** Open every folded group of dependency frames. Default false. */
  defaultExpanded?: boolean
  /** `card` has its own surface and header. `compact` is just the frames, for embedding. */
  variant?: "card" | "compact"
}

export interface TestResultsProps extends Omit<React.ComponentProps<"div">, "children" | "title"> {
  tests: TestCase[]
  /** The suite is still running: progress bar and spinner. */
  running?: boolean
  /** Total tests expected, for progress while running. Defaults to `tests.length`. */
  total?: number
  /** Total run time in ms. */
  durationMs?: number
  /** Header label. Default "Tests". */
  title?: React.ReactNode
  /** Shows Rerun failed. */
  onRerunFailed?: () => void
  /** Shows a rerun action on each failed test. */
  onRerun?: (test: TestCase) => void
  /** Filter by status. Controlled. The count buttons in the header set it. */
  filter?: TestFilter
  defaultFilter?: TestFilter
  onFilterChange?: (filter: TestFilter) => void
  /** Passed to the stack trace of each failure. */
  appRoot?: string
  getFrameHref?: StackTraceProps["getFrameHref"]
  /** Height of the scroll area. */
  maxHeight?: number | string
}

function matches(test: TestCase, filter: TestFilter) {
  return filter === "all" || test.status === filter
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
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M20.85 13.64a9 9 0 0 1-1.43 3.46"}],
  ["path", {"d":"M17.1 19.42a9 9 0 0 1-3.46 1.43"}],
  ["path", {"d":"M10.36 20.85a9 9 0 0 1-3.46-1.43"}],
  ["path", {"d":"M4.58 17.1a9 9 0 0 1-1.43-3.46"}],
  ["path", {"d":"M3.15 10.36A9 9 0 0 1 4.58 6.9"}],
  ["path", {"d":"M6.9 4.58a9 9 0 0 1 3.46-1.43"}],
  ["path", {"d":"M13.64 3.15a9 9 0 0 1 3.46 1.43"}],
  ["path", {"d":"M19.42 6.9a9 9 0 0 1 1.43 3.46"}],
]

const CircleDashedIcon: Icon = /* @__PURE__ */ createIcon("circle-dashed", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
]

const CircleIcon: Icon = /* @__PURE__ */ createIcon("circle", iconNode4)

function StatusGlyph({ status, muted }: { status: TestStatus; muted?: boolean }) {
  const base = cn(
    "grid size-4 shrink-0 place-items-center [&_svg]:size-3.5",
    muted && "text-chatcn-fg-faint!",
  )
  switch (status) {
    case "passed":
      return (
        <span className={cn(base, "text-(color:--chatcn-green)")}>
          <CheckIcon aria-hidden="true" />
        </span>
      )
    case "failed":
      return (
        <span className={cn(base, "text-(color:--chatcn-red)")}>
          <CircleXIcon aria-hidden="true" />
        </span>
      )
    case "skipped":
      return (
        <span className={cn(base, "text-(color:--chatcn-fg-faint)")}>
          <CircleDashedIcon aria-hidden="true" />
        </span>
      )
    case "running":
      return (
        <span className={cn(base, "text-(color:--chatcn-blue)")}>
          <Spinner />
        </span>
      )
    default:
      return (
        <span className={cn(base, "text-(color:--chatcn-fg-faint) [&_svg]:size-3")}>
          <CircleIcon aria-hidden="true" />
        </span>
      )
  }
}

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

function CountToggle({
  status,
  count,
  pressed,
  onPress,
}: {
  status: "failed" | "passed" | "skipped"
  count: number
  pressed: boolean
  onPress: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={count === 0 && !pressed}
      onClick={onPress}
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] inline-flex h-7 items-center gap-1.5 px-2 tabular-nums",
        "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150",
        "disabled:pointer-events-none disabled:opacity-50 pointer-coarse:h-11",
        pressed && "bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-active)",
      )}
    >
      <StatusGlyph status={status} muted={count === 0} />
      <span
        className={cn(
          "font-medium",
          status === "failed" && count > 0 ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg)",
        )}
      >
        {count}
      </span>
      <span>{status}</span>
    </button>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = "\u00a0"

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
  if (s < 60) return `${s < 10 ? s.toFixed(2) : s.toFixed(1)}${NBSP}s`
  return formatLong(s)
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

const iconNode5: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode5)

/** The status a file shows: a failure wins, then running, then queued. */
function fileStatus(tests: TestCase[]): TestStatus {
  if (tests.some((t) => t.status === "failed")) return "failed"
  if (tests.some((t) => t.status === "running")) return "running"
  if (tests.some((t) => t.status === "queued")) return "queued"
  if (tests.every((t) => t.status === "skipped")) return "skipped"
  return "passed"
}

const iconNode6: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode6)

function Chevron() {
  return (
    <ChevronRightIcon
      aria-hidden="true"
      className={cn(
        "text-(color:--chatcn-fg-subtle) size-3.5 shrink-0 rtl:-scale-x-100",
        "ease-(--chatcn-ease-out) transition-transform duration-150 motion-reduce:transition-none",
        "group-data-[panel-open]/trigger:rotate-90 rtl:group-data-[panel-open]/trigger:-rotate-90",
      )}
    />
  )
}

const STATUS_WORD: Record<TestStatus, string> = {
  passed: "Passed",
  failed: "Failed",
  skipped: "Skipped",
  running: "Running",
  queued: "Queued",
}

const panelClass = cn(
  "h-(--collapsible-panel-height) overflow-hidden",
  "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
  "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
)

interface ParsedStack {
  name?: string
  message?: string
  frames: StackFrame[]
}

/* -------------------------------------------------------------------------------------------------
 * Parsing
 * -----------------------------------------------------------------------------------------------*/

const V8_FRAME = /^\s*at\s+(?:(async)\s+)?(?:(.*?)\s+\((.*)\)|(.*))\s*$/

const LOCATION = /^(.*?):(\d+)(?::(\d+))?$/

function splitLocation(location: string) {
  const clean = location
    .replace(/^file:\/\//, "")
    .replace(/^webpack-internal:\/\/\/(\([^)]*\)\/)?/, "")
  const m = clean.match(LOCATION)
  if (!m) return { file: clean || undefined }
  return { file: m[1], line: Number(m[2]), column: m[3] ? Number(m[3]) : undefined }
}

function classify(file: string | undefined): { kind: StackFrameKind; pkg?: string } {
  if (!file) return { kind: "internal" }
  if (/^(node:|internal\/)/.test(file)) return { kind: "internal", pkg: "node" }
  if (/^(native|<anonymous>)/.test(file)) return { kind: "internal", pkg: "runtime" }
  const nm = file.match(/node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?((?:@[^/]+\/)?[^/]+)/)
  if (nm) return { kind: "dependency", pkg: nm[1] }
  return { kind: "app" }
}

const GECKO_FRAME = /^\s*(.*?)@(.*?)(?::(\d+))?(?::(\d+))?\s*$/

/** Parses `error.stack` text into a name, message and frames. */
function parseStackTrace(trace: string): ParsedStack {
  const lines = trace.replace(/\r\n/g, "\n").split("\n")
  const frames: StackFrame[] = []
  const head: string[] = []
  for (const raw of lines) {
    const v8 = raw.match(V8_FRAME)
    if (v8) {
      const location = v8[3] ?? v8[4] ?? ""
      const fn = v8[2]?.replace(/^new\s+/, "new ")
      const loc = splitLocation(location)
      frames.push({
        fn: fn || undefined,
        async: v8[1] === "async",
        raw: raw.trim(),
        ...loc,
        ...classify(loc.file),
      })
      continue
    }
    // Firefox and Safari: `fn@url:line:col`, no spaces before the location.
    const gecko = /^[^\s@]*@\S+:\d+/.test(raw.trim()) ? raw.trim().match(GECKO_FRAME) : null
    if (gecko) {
      const loc = splitLocation(
        `${gecko[2]}${gecko[3] ? `:${gecko[3]}` : ""}${gecko[4] ? `:${gecko[4]}` : ""}`,
      )
      frames.push({ fn: gecko[1] || undefined, raw: raw.trim(), ...loc, ...classify(loc.file) })
      continue
    }
    if (frames.length === 0 && raw.trim()) head.push(raw)
  }
  const first = head.join("\n")
  const m = first.match(/^([\w$.]*(?:Error|Exception|Warning)|[A-Z][\w$]*):\s?([\s\S]*)$/)
  return m ? { name: m[1], message: m[2], frames } : { message: first || undefined, frames }
}

type Group =
  | { type: "app"; frame: StackFrame; index: number }
  | { type: "folded"; frames: StackFrame[]; key: string }

function groupFrames(frames: StackFrame[]): Group[] {
  const groups: Group[] = []
  frames.forEach((frame, index) => {
    if (frame.kind === "app") {
      groups.push({ type: "app", frame, index })
      return
    }
    const last = groups.at(-1)
    if (last?.type === "folded") last.frames.push(frame)
    else groups.push({ type: "folded", frames: [frame], key: `f${index}` })
  })
  return groups
}

/* -------------------------------------------------------------------------------------------------
 * Frames
 * -----------------------------------------------------------------------------------------------*/

function displayPath(file: string, appRoot?: string) {
  let path = file
  if (appRoot) {
    const root = appRoot.endsWith("/") ? appRoot : `${appRoot}/`
    if (path.startsWith(root)) path = path.slice(root.length)
  }
  // Long dependency paths keep only what follows the package folder.
  const nm = path.lastIndexOf("node_modules/")
  if (nm >= 0) path = path.slice(nm + "node_modules/".length)
  return path
}

function Location({
  frame,
  appRoot,
  getFrameHref,
  onFrameClick,
}: Pick<StackTraceProps, "appRoot" | "getFrameHref" | "onFrameClick"> & { frame: StackFrame }) {
  if (!frame.file) return null
  const path = displayPath(frame.file, appRoot)
  const slash = path.lastIndexOf("/")
  const dir = slash >= 0 ? path.slice(0, slash + 1) : ""
  const base = slash >= 0 ? path.slice(slash + 1) : path
  const position = `${frame.line !== undefined ? `:${frame.line}` : ""}${frame.column !== undefined ? `:${frame.column}` : ""}`
  const text = `${path}${position}`
  // The file and line are what you open, so they never cut: the folder gives way from its start
  // ("…/lib/stripe.ts:42:31"), its inner run isolated so slashes keep their order.
  const parts = (
    <>
      {dir ? (
        <span className="text-(color:--chatcn-fg-subtle) min-w-[2ch] truncate [direction:rtl]">
          <span className="[direction:ltr] [unicode-bidi:isolate]">{dir}</span>
        </span>
      ) : null}
      <span className="flex max-w-full min-w-0 shrink-0">
        <span className="min-w-0 truncate">{base}</span>
        {position ? (
          <span className="text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">{position}</span>
        ) : null}
      </span>
    </>
  )
  const linkClass = cn(
    "chatcn-focus rounded-(--chatcn-radius-xs) flex min-w-0 underline-offset-2",
    "decoration-(color:--chatcn-border-strong) hover:text-(color:--chatcn-fg) hover:underline",
  )
  const link = getFrameHref?.(frame)
  if (link) {
    return (
      <a
        href={link}
        aria-label={text}
        className={linkClass}
        onClick={() => onFrameClick?.(frame)}
        title={frame.file}
      >
        {parts}
      </a>
    )
  }
  if (onFrameClick) {
    return (
      <button
        type="button"
        aria-label={text}
        className={cn(linkClass, "text-start")}
        onClick={() => onFrameClick(frame)}
        title={frame.file}
      >
        {parts}
      </button>
    )
  }
  return (
    <span className="flex min-w-0" title={frame.file}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="flex min-w-0">
        {parts}
      </span>
    </span>
  )
}

function FrameRow({
  frame,
  origin,
  ...rest
}: Pick<StackTraceProps, "appRoot" | "getFrameHref" | "onFrameClick"> & {
  frame: StackFrame
  origin?: boolean
}) {
  const app = frame.kind === "app"
  return (
    <li
      data-slot="stack-trace-frame"
      data-frame-kind={frame.kind}
      data-origin={origin ? "" : undefined}
      className={cn(
        // Frames start on the message's column (14 px inset + 16 px glyph column + 10 px gap).
        "relative flex min-h-7 flex-wrap items-baseline gap-x-3 gap-y-0.5 py-1 ps-10 pe-3.5",
        origin && "bg-(color:--chatcn-fill)",
      )}
    >
      {origin ? (
        <span aria-hidden="true" className="bg-(color:--chatcn-fg) absolute inset-y-0 start-0 w-0.5" />
      ) : null}
      <span
        className={cn(
          "shrink-0 font-mono",
          app ? "text-(color:--chatcn-fg) font-medium" : "text-(color:--chatcn-fg-subtle)",
        )}
      >
        {frame.async ? <span className="text-(color:--chatcn-fg-subtle) font-normal">async </span> : null}
        {frame.fn ?? "<anonymous>"}
      </span>
      <span
        className={cn(
          "flex min-w-0 flex-1 font-mono",
          app ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg-subtle)",
        )}
      >
        <Location frame={frame} {...rest} />
      </span>
      {origin ? <span className="sr-only">Where the error was thrown</span> : null}
    </li>
  )
}

function foldedLabel(frames: StackFrame[]) {
  const pkgs = [...new Set(frames.map((f) => f.pkg).filter(Boolean))]
  const count = `${frames.length} ${frames.length === 1 ? "frame" : "frames"}`
  if (pkgs.length === 0) return count
  const names =
    pkgs.length > 2 ? `${pkgs.slice(0, 2).join(", ")} and ${pkgs.length - 2} more` : pkgs.join(", ")
  return `${count} from ${names}`
}

function FoldedFrames({
  frames,
  defaultOpen,
  ...rest
}: Pick<StackTraceProps, "appRoot" | "getFrameHref" | "onFrameClick"> & {
  frames: StackFrame[]
  defaultOpen: boolean
}) {
  const [open, setOpen] = React.useState(defaultOpen)
  const id = React.useId()
  return (
    <li data-slot="stack-trace-folded">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg-muted) flex h-7 w-full items-center gap-2.5 ps-3.5 pe-3.5 text-start",
          "focus-visible:outline-(color:--chatcn-accent) outline-none focus-visible:outline-2 focus-visible:-outline-offset-2",
        )}
      >
        {/* The chevron sits in the same 16 px column as the error glyph above. */}
        <span className="grid size-4 shrink-0 place-items-center">
          <ChevronRightIcon
            aria-hidden="true"
            className={cn("size-3.5 rtl:-scale-x-100", open && "rotate-90 rtl:-rotate-90")}
          />
        </span>
        <span className="truncate">{foldedLabel(frames)}</span>
      </button>
      {open ? (
        <ul id={id} className="text-[0.75rem]/[1rem]">
          {frames.map((frame, i) => (
            <FrameRow key={i} frame={frame} {...rest} />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode7: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode7)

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

/* -------------------------------------------------------------------------------------------------
 * StackTrace
 * -----------------------------------------------------------------------------------------------*/

function StackTrace({
  trace,
  name: nameProp,
  message: messageProp,
  appRoot,
  isAppFrame,
  getFrameHref,
  onFrameClick,
  defaultExpanded = false,
  variant = "card",
  className,
  ...props
}: StackTraceProps) {
  const parsed = React.useMemo(() => {
    const p = parseStackTrace(trace)
    if (!isAppFrame) return p
    return {
      ...p,
      frames: p.frames.map((f) => ({
        ...f,
        kind: isAppFrame(f)
          ? ("app" as const)
          : f.kind === "app"
            ? ("dependency" as const)
            : f.kind,
      })),
    }
  }, [trace, isAppFrame])

  const name = nameProp ?? parsed.name
  const message = messageProp ?? parsed.message
  const groups = groupFrames(parsed.frames)
  const origin = parsed.frames.findIndex((f) => f.kind === "app")
  const shared = { appRoot, getFrameHref, onFrameClick }
  const card = variant === "card"

  const list =
    parsed.frames.length === 0 ? (
      <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) py-2 ps-10 pe-3.5">No stack frames</p>
    ) : (
      <ol aria-label="Stack frames" className="text-[0.75rem]/[1rem] py-1">
        {groups.map((group) =>
          group.type === "app" ? (
            <FrameRow
              key={`a${group.index}`}
              frame={group.frame}
              origin={group.index === origin}
              {...shared}
            />
          ) : (
            <FoldedFrames
              key={group.key}
              frames={group.frames}
              defaultOpen={defaultExpanded || origin < 0}
              {...shared}
            />
          ),
        )}
      </ol>
    )

  if (!card) {
    return (
      <div
        data-slot="stack-trace"
        data-variant="compact"
        className={cn("min-w-0", className)}
        {...props}
      >
        {list}
      </div>
    )
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls
    <div
      data-slot="stack-trace"
      data-variant="card"
      role="group"
      aria-label={name ? `${name} stack trace` : "Stack trace"}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <div className="border-(color:--chatcn-border)/70 flex items-start gap-2.5 border-b py-3 ps-3.5 pe-2">
        <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red) mt-0.5 size-4 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {name ? <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-red) font-medium">{name}</span> : null}
          {message ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-mono [overflow-wrap:anywhere] whitespace-pre-wrap">
              {message}
            </p>
          ) : null}
        </div>
        <CopyButton
          size="icon-xs"
          label="Copy stack trace"
          value={trace}
          className="-mt-0.5 pointer-coarse:size-11"
        />
      </div>
      {list}
    </div>
  )
}

function TestErrorDetails({
  error,
  appRoot,
  getFrameHref,
}: {
  error: TestError
  appRoot?: string
  getFrameHref?: StackTraceProps["getFrameHref"]
}) {
  return (
    <div
      data-slot="test-results-error"
      // The panel's edge lines up with the test name above it (one left edge for the row).
      className="rounded-(--chatcn-radius-md) bg-(color:--chatcn-inset) ms-[4.875rem] me-3 mb-2 flex flex-col gap-2 overflow-hidden py-2.5"
    >
      <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-red) px-3 font-mono [overflow-wrap:anywhere] whitespace-pre-wrap">
        {error.message}
      </p>
      {error.expected !== undefined || error.actual !== undefined ? (
        <dl className="text-[0.75rem]/[1rem] grid grid-cols-[auto_1fr] gap-x-3 px-3 font-mono">
          <dt className="text-(color:--chatcn-diff-add-fg)">- Expected</dt>
          <dd className="text-(color:--chatcn-fg) whitespace-pre-wrap">{error.expected}</dd>
          <dt className="text-(color:--chatcn-diff-del-fg)">+ Received</dt>
          <dd className="text-(color:--chatcn-fg) whitespace-pre-wrap">{error.actual}</dd>
        </dl>
      ) : null}
      {error.stack ? (
        <StackTrace
          variant="compact"
          trace={error.stack}
          appRoot={appRoot}
          getFrameHref={getFrameHref}
          className="-my-1"
        />
      ) : null}
    </div>
  )
}

function TestRow({
  test,
  onRerun,
  appRoot,
  getFrameHref,
  running,
}: {
  test: TestCase
  onRerun?: (test: TestCase) => void
  appRoot?: string
  getFrameHref?: StackTraceProps["getFrameHref"]
  running: boolean
}) {
  const failed = test.status === "failed" && test.error
  const label = (
    <>
      <StatusGlyph status={test.status} />
      <span className="sr-only">{STATUS_WORD[test.status]}: </span>
      <span className="min-w-0 flex-1 truncate">
        {test.suite?.length ? (
          <span className="text-(color:--chatcn-fg-subtle)">{test.suite.join(" › ")} › </span>
        ) : null}
        {/* Passing steps back to muted ink, so the failure is the one line that reads first. */}
        <span
          className={cn(
            test.status === "skipped"
              ? "text-(color:--chatcn-fg-subtle)"
              : test.status === "passed"
                ? "text-(color:--chatcn-fg-muted)"
                : "text-(color:--chatcn-fg)",
            test.status === "failed" && "font-medium",
          )}
        >
          {test.name}
        </span>
      </span>
      {test.durationMs !== undefined ? (
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
          {formatDuration(test.durationMs)}
        </span>
      ) : null}
    </>
  )
  const rowClass =
    "flex h-8 w-full min-w-0 items-center gap-2 ps-8 pe-3 text-start pointer-coarse:h-11"

  if (!failed) {
    return (
      <li
        data-slot="test-results-test"
        data-test-status={test.status}
        className={cn(rowClass, "text-[0.8125rem]/[1.25rem]")}
      >
        <span className="size-3.5 shrink-0" />
        {label}
      </li>
    )
  }

  return (
    <li data-slot="test-results-test" data-test-status={test.status}>
      <Collapsible.Root defaultOpen>
        <div className="group/row relative flex items-center">
          <Collapsible.Trigger
            className={cn(
              rowClass,
              "group/trigger text-[0.8125rem]/[1.25rem] hover:bg-(color:--chatcn-fill-hover) outline-none",
              "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
              onRerun && "pe-11",
            )}
          >
            <Chevron />
            {label}
          </Collapsible.Trigger>
          {onRerun ? (
            <Button
              size="icon-xs"
              aria-label={`Rerun ${test.name}`}
              disabled={running}
              onClick={() => onRerun(test)}
              className="absolute end-2 pointer-coarse:size-11"
            >
              <RotateCcwIcon />
            </Button>
          ) : null}
        </div>
        <Collapsible.Panel className={panelClass}>
          <TestErrorDetails
            error={test.error as TestError}
            appRoot={appRoot}
            getFrameHref={getFrameHref}
          />
        </Collapsible.Panel>
      </Collapsible.Root>
    </li>
  )
}

function FileGroup({
  file,
  tests,
  shown,
  filter,
  ...rest
}: {
  file: string
  tests: TestCase[]
  shown: TestCase[]
  filter: TestFilter
  onRerun?: (test: TestCase) => void
  appRoot?: string
  getFrameHref?: StackTraceProps["getFrameHref"]
  running: boolean
}) {
  const status = fileStatus(tests)
  const failed = status === "failed"
  // Files open by themselves when they fail, until the reader toggles them.
  const [open, setOpen] = React.useState(failed)
  const touched = React.useRef(false)
  React.useEffect(() => {
    if (failed && !touched.current) setOpen(true)
  }, [failed])
  // A filter is a request to see those tests, so it opens every file that has them.
  React.useEffect(() => {
    if (filter !== "all") setOpen(true)
  }, [filter])
  const duration = tests.reduce((sum, t) => sum + (t.durationMs ?? 0), 0)
  const failures = tests.filter((t) => t.status === "failed").length

  return (
    <li data-slot="test-results-file" data-test-status={status}>
      <Collapsible.Root
        open={open}
        onOpenChange={(next) => {
          touched.current = true
          setOpen(next)
        }}
      >
        <Collapsible.Trigger
          className={cn(
            "group/trigger flex h-9 w-full min-w-0 items-center gap-2 ps-3 pe-3 text-start outline-none pointer-coarse:h-11",
            "hover:bg-(color:--chatcn-fill-hover)",
            "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
          )}
        >
          <Chevron />
          <StatusGlyph status={status} />
          <span className="sr-only">{STATUS_WORD[status]}: </span>
          <span
            className={cn(
              "text-[0.8125rem]/[1.25rem] min-w-0 truncate font-mono",
              status === "failed" || status === "running"
                ? "text-(color:--chatcn-fg)"
                : "text-(color:--chatcn-fg-muted)",
            )}
          >
            {file}
          </span>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
            {tests.length} {tests.length === 1 ? "test" : "tests"}
            {failures > 0 ? (
              <span className="text-(color:--chatcn-red)">{`, ${failures} failed`}</span>
            ) : null}
          </span>
          <span className="flex-1" />
          {duration > 0 ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
              {formatDuration(duration)}
            </span>
          ) : null}
        </Collapsible.Trigger>
        <Collapsible.Panel className={panelClass}>
          <ul className="pb-1">
            {shown.map((test) => (
              <TestRow key={test.id} test={test} {...rest} />
            ))}
          </ul>
        </Collapsible.Panel>
      </Collapsible.Root>
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * TestResults
 * -----------------------------------------------------------------------------------------------*/

export function TestResults({
  tests,
  running = false,
  total,
  durationMs,
  title = "Tests",
  onRerunFailed,
  onRerun,
  filter: filterProp,
  defaultFilter = "all",
  onFilterChange,
  appRoot,
  getFrameHref,
  maxHeight,
  className,
  ...props
}: TestResultsProps) {
  const [filterState, setFilterState] = React.useState<TestFilter>(defaultFilter)
  const filter = filterProp ?? filterState
  const setFilter = (next: TestFilter) => {
    if (filterProp === undefined) setFilterState(next)
    onFilterChange?.(next)
  }

  const counts = React.useMemo(() => {
    const c = { passed: 0, failed: 0, skipped: 0, running: 0, queued: 0 }
    for (const t of tests) c[t.status]++
    return c
  }, [tests])
  const finished = counts.passed + counts.failed + counts.skipped
  const expected = Math.max(total ?? tests.length, tests.length, 1)
  const progress = Math.min(1, finished / expected)

  const files = React.useMemo(() => {
    const map = new Map<string, TestCase[]>()
    for (const t of tests) {
      const list = map.get(t.file)
      if (list) list.push(t)
      else map.set(t.file, [t])
    }
    return [...map.entries()]
  }, [tests])

  const visibleFiles = files
    .map(([file, list]) => ({ file, list, shown: list.filter((t) => matches(t, filter)) }))
    .filter((f) => f.shown.length > 0)

  const toggle = (status: "failed" | "passed" | "skipped") =>
    setFilter(filter === status ? "all" : status)

  return (
    <div
      data-slot="test-results"
      data-test-state={
        running ? "running" : counts.failed > 0 ? "failed" : tests.length ? "passed" : "empty"
      }
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-(color:--chatcn-fg) relative flex flex-col overflow-hidden",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <div
        data-slot="test-results-header"
        className="border-(color:--chatcn-border)/70 relative flex min-h-11 flex-wrap items-center gap-x-1 gap-y-1 border-b py-1.5 ps-3.5 pe-3.5"
      >
        <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] me-2 font-medium">{title}</span>
        {running ? (
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) me-1 inline-flex items-center gap-1.5 tabular-nums">
            <Spinner className="text-(color:--chatcn-fg)" />
            {`${finished} of ${expected}`}
          </span>
        ) : null}
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls */}
        <span className="flex items-center" role="group" aria-label="Filter by status">
          <CountToggle
            status="failed"
            count={counts.failed}
            pressed={filter === "failed"}
            onPress={() => toggle("failed")}
          />
          <CountToggle
            status="passed"
            count={counts.passed}
            pressed={filter === "passed"}
            onPress={() => toggle("passed")}
          />
          {counts.skipped > 0 || filter === "skipped" ? (
            <CountToggle
              status="skipped"
              count={counts.skipped}
              pressed={filter === "skipped"}
              onPress={() => toggle("skipped")}
            />
          ) : null}
        </span>
        <span className="flex-1" />
        {!running && durationMs !== undefined ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) me-1 tabular-nums">
            {formatDuration(durationMs)}
          </span>
        ) : null}
        {/* Only offered when it can do something: a disabled button with nothing to rerun is noise. */}
        {onRerunFailed && !running && counts.failed > 0 ? (
          <Button
            size="sm"
            variant="outline"
            onClick={onRerunFailed}
            className="pointer-coarse:h-11"
          >
            <RotateCcwIcon />
            Rerun failed
          </Button>
        ) : null}
        {/* Determinate progress: 2 px, ink fill, scaled rather than resized. */}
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
      </div>
      {running ? (
        <span
          role="progressbar"
          aria-label="Tests run"
          aria-valuemin={0}
          aria-valuemax={expected}
          aria-valuenow={finished}
          className="sr-only"
        />
      ) : null}

      <div style={{ maxHeight }} className="chatcn-scroll min-h-0 overflow-auto">
        {tests.length === 0 ? (
          <div className="flex flex-col gap-1 px-4 py-8 text-center">
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
              {running ? "Collecting tests…" : "No tests found"}
            </p>
            {running ? null : (
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                Test files need to match the include pattern in your test config, for example{" "}
                <code className="font-mono">**/*.test.ts</code>.
              </p>
            )}
          </div>
        ) : visibleFiles.length === 0 ? (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-4 py-6 text-center">
            No {filter} tests.{" "}
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg) underline underline-offset-2"
            >
              Show all
            </button>
          </p>
        ) : (
          <ul aria-label="Test files" className="py-1">
            {visibleFiles.map(({ file, list, shown }) => (
              <FileGroup
                key={file}
                file={file}
                tests={list}
                shown={shown}
                filter={filter}
                onRerun={onRerun}
                appRoot={appRoot}
                getFrameHref={getFrameHref}
                running={running}
              />
            ))}
          </ul>
        )}
      </div>

      <span aria-live="polite" className="sr-only">
        {running
          ? ""
          : tests.length
            ? `${counts.failed} failed, ${counts.passed} passed, ${counts.skipped} skipped`
            : ""}
      </span>
    </div>
  )
}

export default TestResults
