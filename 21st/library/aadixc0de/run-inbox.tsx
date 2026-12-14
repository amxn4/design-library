"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-run-inbox")) {
  const style = document.createElement("style")
  style.id = "chatcn-run-inbox"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type BackgroundRunStatus = "queued" | "running" | "needs-input" | "done" | "failed" | "cancelled"

export interface BackgroundRunData {
  id: string
  title: React.ReactNode
  status: BackgroundRunStatus
  /** Where it runs, set small under the title: repo and branch, a project, an environment. */
  context?: React.ReactNode
  /** The latest step, one line. Crossfades when it changes. */
  step?: React.ReactNode
  /** What the agent waits for in `needs-input`, for example "Approve pnpm db:migrate". */
  request?: React.ReactNode
  /** Outcome line for `done` and `cancelled`, for example "3 files changed, 12 tests pass". */
  summary?: React.ReactNode
  /** Why it failed, and how to fix it, for `failed`. */
  error?: React.ReactNode
  /** 0 to 1. Leave undefined for an indeterminate bar while running. */
  progress?: number
  /** Steps done and total. Sets `progress` and shows "3 of 7". */
  steps?: { done: number; total: number }
  /** Runs ahead of this one, for `queued`. */
  queuePosition?: number
  /** Epoch ms when the run started. */
  startedAt?: number
  /** Final run time in ms, for finished runs. */
  durationMs?: number
  /** New activity the user has not seen. Shows a static dot. Never pulses. */
  unread?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Filters
 * -----------------------------------------------------------------------------------------------*/

export type RunInboxFilter = "all" | "needs-input" | "running" | "done"

/* -------------------------------------------------------------------------------------------------
 * RunInbox
 * -----------------------------------------------------------------------------------------------*/

export interface RunInboxProps extends Omit<React.ComponentProps<"section">, "onSelect" | "title"> {
  runs: BackgroundRunData[]
  /** Heading. Default "Runs". */
  title?: React.ReactNode
  filter?: RunInboxFilter
  defaultFilter?: RunInboxFilter
  onFilterChange?: (filter: RunInboxFilter) => void
  /** The run open in a detail pane, if any. */
  selectedId?: string
  /** A row was opened. Mark it read in your store. */
  onOpen?: (run: BackgroundRunData) => void
  /** Shows Mark all read while anything is unread. */
  onMarkAllRead?: () => void
  /** Shows skeleton rows in place of the list. */
  loading?: boolean
}

const FILTERS: { id: RunInboxFilter; label: string; match: (s: BackgroundRunStatus) => boolean }[] =
  [
    { id: "all", label: "All", match: () => true },
    { id: "needs-input", label: "Needs input", match: (s) => s === "needs-input" },
    { id: "running", label: "Running", match: (s) => s === "running" || s === "queued" },
    {
      id: "done",
      label: "Done",
      match: (s) => s === "done" || s === "failed" || s === "cancelled",
    },
  ]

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
  ["path", {"d":"m2.5 12.5 3.09 3.09a2 2 0 0 0 2.82 0L17.5 6.5"}],
  ["path", {"d":"m13 15.5.44.44a1.5 1.5 0 0 0 2.12 0L21.5 10"}],
]

const CheckCheckIcon: Icon = /* @__PURE__ */ createIcon("check-check", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M8.02 4h7.96a2 2 0 0 1 1.81 1.15l3.02 6.45a2 2 0 0 1 .19.85V17a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-4.55a2 2 0 0 1 .19-.85l3.02-6.45A2 2 0 0 1 8.02 4"}],
  ["path", {"d":"M3.5 12.5h3.57a1.5 1.5 0 0 1 1.34.83l.68 1.34a1.5 1.5 0 0 0 1.34.83h3.14a1.5 1.5 0 0 0 1.34-.83l.68-1.34a1.5 1.5 0 0 1 1.34-.83h3.57"}],
]

const InboxIcon: Icon = /* @__PURE__ */ createIcon("inbox", iconNode2)

const EMPTY: Record<RunInboxFilter, { title: string; body: string }> = {
  all: {
    title: "No runs yet",
    body: "Start a task in the background and it shows up here while you work on something else.",
  },
  "needs-input": {
    title: "Nothing needs you",
    body: "When a run stops for an approval or a question, it waits here.",
  },
  running: { title: "Nothing running", body: "Queued and running tasks show up here." },
  done: { title: "Nothing finished yet", body: "Finished, failed and cancelled runs land here." },
}

/* -------------------------------------------------------------------------------------------------
 * BackgroundRunRow (list)
 * -----------------------------------------------------------------------------------------------*/

interface BackgroundRunRowProps extends Omit<React.ComponentProps<"button">, "title"> {
  run: BackgroundRunData
  selected?: boolean
}

const isActive = (status: BackgroundRunStatus) => status === "running" || status === "needs-input"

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

const NBSP = " "

/**
 * Formats a duration the chatcn way: numerals, a non-breaking space before the unit.
 * `precise` (the default) keeps a decimal under 10 s and milliseconds under 1 s, for finished
 * steps. Turn it off for live counters and "Thought for 12 s", which read in whole seconds.
 */
function formatChatcnDuration(ms: number, { precise = true }: { precise?: boolean } = {}) {
  const safe = Math.max(0, ms)
  if (precise && safe < 1000) return `${Math.max(1, Math.round(safe))}${NBSP}ms`
  const s = safe / 1000
  if (precise && s < 10) return `${s.toFixed(1)}${NBSP}s`
  if (s < 60) return `${precise ? Math.round(s) : Math.floor(s)}${NBSP}s`
  const totalS = Math.floor(s)
  const h = Math.floor(totalS / 3600)
  const m = Math.floor((totalS % 3600) / 60)
  const rest = totalS % 60
  if (h > 0) return `${h}${NBSP}h ${m}${NBSP}m`
  return `${m}${NBSP}m ${rest}${NBSP}s`
}

function useRunTime(run: Pick<BackgroundRunData, "status" | "startedAt" | "durationMs">) {
  const active = isActive(run.status)
  const { ms } = useChatcnElapsed({
    running: active,
    startedAt: run.startedAt,
    durationMs: run.durationMs,
  })
  if (run.status === "queued" || ms === undefined) return undefined
  if (active && ms < 1000) return undefined
  // Whole seconds while it ticks, a decimal once it is done (matches ToolCall).
  return formatChatcnDuration(ms, { precise: !active })
}

function secondaryLine(run: BackgroundRunData) {
  switch (run.status) {
    case "queued":
      return run.queuePosition
        ? `Starts after ${run.queuePosition} ${run.queuePosition === 1 ? "run" : "runs"}`
        : (run.step ?? "Waiting for a machine")
    case "needs-input":
      return run.request ?? run.step ?? "Waiting for you"
    case "done":
    case "cancelled":
      return run.summary ?? run.step
    case "failed":
      return run.error ?? run.step
    default:
      return run.step
  }
}

/** The unread mark: a static 6 px dot. It never pulses; the dot itself is the news. */
function UnreadDot({ className }: { className?: string }) {
  return (
    <span
      data-slot="unread-dot"
      className={cn("bg-(color:--chatcn-fg) block size-1.5 shrink-0 rounded-full", className)}
    />
  )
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

const iconNode3: IconNode = [
  ["path", {"d":"M6.25 14.5V8.25A1.75 1.75 0 0 1 8 6.5a1.75 1.75 0 0 1 1.75 1.75v3.25"}],
  ["path", {"d":"M9.75 11V6a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 13.25 6v5"}],
  ["path", {"d":"M13.25 11V7A1.75 1.75 0 0 1 15 5.25 1.75 1.75 0 0 1 16.75 7v4.5"}],
  ["path", {"d":"M16.75 12v-2a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 20.25 10v6.75a4.5 4.5 0 0 1-4.5 4.5H10.1a3 3 0 0 1-2.25-1.01l-4.32-4.89a1.25 1.25 0 0 1-.2-1.33l.02-.06a1.25 1.25 0 0 1 1.91-.48l.99.77"}],
]

const HandIcon: Icon = /* @__PURE__ */ createIcon("hand", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M20.85 13.64a9 9 0 0 1-1.43 3.46"}],
  ["path", {"d":"M17.1 19.42a9 9 0 0 1-3.46 1.43"}],
  ["path", {"d":"M10.36 20.85a9 9 0 0 1-3.46-1.43"}],
  ["path", {"d":"M4.58 17.1a9 9 0 0 1-1.43-3.46"}],
  ["path", {"d":"M3.15 10.36A9 9 0 0 1 4.58 6.9"}],
  ["path", {"d":"M6.9 4.58a9 9 0 0 1 3.46-1.43"}],
  ["path", {"d":"M13.64 3.15a9 9 0 0 1 3.46 1.43"}],
  ["path", {"d":"M19.42 6.9a9 9 0 0 1 1.43 3.46"}],
]

const CircleDashedIcon: Icon = /* @__PURE__ */ createIcon("circle-dashed", iconNode7)

/* -------------------------------------------------------------------------------------------------
 * Small parts
 * -----------------------------------------------------------------------------------------------*/

/** Status glyph. Swaps with a 150 ms blur crossfade on real changes, never on first paint. */
function BackgroundRunGlyph({ status }: { status: BackgroundRunStatus }) {
  const first = React.useRef(status)
  const changed = React.useRef(false)
  if (status !== first.current) changed.current = true
  let glyph: React.ReactNode
  let tone = "text-(color:--chatcn-fg-subtle)"
  switch (status) {
    case "running":
      glyph = <Spinner className="size-4" />
      tone = "text-(color:--chatcn-blue)"
      break
    case "needs-input":
      glyph = <HandIcon />
      tone = "text-(color:--chatcn-amber)"
      break
    case "done":
      glyph = <CheckIcon />
      tone = "text-(color:--chatcn-green)"
      break
    case "failed":
      glyph = <CircleXIcon />
      tone = "text-(color:--chatcn-red)"
      break
    case "cancelled":
      glyph = <CircleStopIcon />
      break
    default:
      glyph = <CircleDashedIcon />
  }
  return (
    <span
      aria-hidden="true"
      data-slot="background-run-glyph"
      className={cn("grid size-4 shrink-0 place-items-center [&_svg]:size-4", tone)}
    >
      <span
        key={status}
        className={cn(
          "grid place-items-center",
          changed.current && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
        )}
      >
        {glyph}
      </span>
    </span>
  )
}

/** One line that crossfades with a 4 px rise when its content changes. */
function StepLine({
  stepKey,
  wrap = false,
  className,
  children,
}: {
  stepKey: React.Key
  /** Settled lines (a result, an error, a request) get two lines; a moving step stays on one. */
  wrap?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <span className={cn("grid min-w-0", className)}>
      <span
        key={stepKey}
        className={cn(
          "col-start-1 row-start-1",
          wrap ? "line-clamp-2 text-pretty [overflow-wrap:anywhere]" : "truncate",
          "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-200",
          "starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
        )}
      >
        {children}
      </span>
    </span>
  )
}

/** Stable key for a node, so the crossfade plays only when the text changes. */
function keyOf(node: React.ReactNode, fallback: string) {
  return typeof node === "string" || typeof node === "number" ? String(node) : fallback
}

const iconNode8: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode8)

/**
 * One run as a list row for an inbox: unread dot, glyph, title, the latest line and the time.
 * The whole row is the button. Pair with `RunInbox` or your own list.
 */
function BackgroundRunRow({ run, selected, className, ...props }: BackgroundRunRowProps) {
  const time = useRunTime(run)
  const line = secondaryLine(run)
  return (
    <button
      type="button"
      data-slot="background-run-row"
      data-run-status={run.status}
      data-selected={selected ? "" : undefined}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "group/run-row rounded-(--chatcn-radius-md) relative flex w-full min-w-0 items-start gap-2.5 py-2.5 ps-2 pe-2.5 text-start",
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) outline-none select-none",
        "ease-(--chatcn-ease-standard) hover:bg-(color:--chatcn-fill-hover) transition-colors duration-150",
        "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
        "data-[selected]:bg-(color:--chatcn-fill)",
        "pointer-coarse:min-h-14",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="grid h-5 w-1.5 shrink-0 place-items-center">
        {run.unread ? <UnreadDot /> : null}
      </span>
      <span className="mt-0.5">
        <BackgroundRunGlyph status={run.status} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className={cn("min-w-0 flex-1 truncate", run.unread && "font-medium")}>
            {run.title}
          </span>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
            {run.status === "needs-input" ? (
              <span className="text-(color:--chatcn-fg) font-medium">Needs input</span>
            ) : run.status === "failed" ? (
              <span className="text-(color:--chatcn-red) font-medium">Failed</span>
            ) : run.status === "queued" ? (
              "Queued"
            ) : (
              time
            )}
          </span>
        </span>
        {line ? (
          <span
            className={cn(
              "text-[0.8125rem]/[1.25rem] min-w-0",
              run.status === "needs-input" ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            <StepLine stepKey={keyOf(line, run.status)}>{line}</StepLine>
          </span>
        ) : null}
        {run.context ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate font-mono">
            {run.context}
          </span>
        ) : null}
      </span>
      <ChevronRightIcon
        aria-hidden="true"
        className={cn(
          "text-(color:--chatcn-fg-subtle) mt-0.5 size-4 shrink-0 opacity-0 transition-opacity duration-150 rtl:-scale-x-100",
          "group-hover/run-row:opacity-100 group-focus-visible/run-row:opacity-100 group-data-[selected]/run-row:opacity-100 pointer-coarse:opacity-100",
        )}
      />
      {run.unread ? <span className="sr-only">, unread</span> : null}
    </button>
  )
}

/**
 * Inbox for background runs. Needs input has its own filter with a count, unread runs carry a
 * static dot and a heavier title, and arrow keys move through the rows. Rows stay in the order
 * you pass, so put waiting runs first if that is what your product wants.
 */
export function RunInbox({
  runs,
  title = "Runs",
  filter: filterProp,
  defaultFilter = "all",
  onFilterChange,
  selectedId,
  onOpen,
  onMarkAllRead,
  loading = false,
  className,
  ...props
}: RunInboxProps) {
  const [filterState, setFilterState] = React.useState(defaultFilter)
  const filter = filterProp ?? filterState
  const setFilter = (next: RunInboxFilter) => {
    if (filterProp === undefined) setFilterState(next)
    onFilterChange?.(next)
  }

  const match = FILTERS.find((f) => f.id === filter)?.match ?? (() => true)
  const shown = runs.filter((r) => match(r.status))
  const counts = Object.fromEntries(
    FILTERS.map((f) => [f.id, runs.filter((r) => f.match(r.status)).length]),
  ) as Record<RunInboxFilter, number>
  const unread = runs.filter((r) => r.unread).length
  const headingId = React.useId()
  const listRef = React.useRef<HTMLUListElement>(null)

  // Arrow keys move between rows. Instant: keyboard movement never animates.
  const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
    if (!keys.includes(event.key)) return
    const rows = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>("[data-slot=background-run-row]") ?? [],
    )
    if (rows.length === 0) return
    const i = rows.indexOf(document.activeElement as HTMLButtonElement)
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? rows.length - 1
          : event.key === "ArrowDown"
            ? Math.min(rows.length - 1, i + 1)
            : Math.max(0, i - 1)
    event.preventDefault()
    rows[next]?.focus()
  }

  return (
    <section
      aria-labelledby={headingId}
      data-slot="run-inbox"
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <header className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 ps-2">
        <h2 id={headingId} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) me-auto font-medium">
          {title}
          {unread > 0 ? (
            <span className="text-(color:--chatcn-fg-subtle) ms-1.5 font-normal tabular-nums">
              {unread} unread
            </span>
          ) : null}
        </h2>
        {onMarkAllRead && unread > 0 ? (
          <Button size="xs" onClick={onMarkAllRead}>
            <CheckCheckIcon />
            Mark all read
          </Button>
        ) : null}
      </header>

      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics to a toolbar */}
      <div
        role="group"
        aria-label="Filter runs"
        data-slot="run-inbox-filters"
        className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex w-full [scrollbar-width:none] gap-0.5 overflow-x-auto p-0.5"
      >
        {FILTERS.map((f) => {
          const active = f.id === filter
          const count = counts[f.id]
          const accent = f.id === "needs-input" && count > 0
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.id)}
              className={cn(
                "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] inline-flex h-7 flex-1 shrink-0 items-center justify-center gap-1.5 px-2.5 whitespace-nowrap",
                "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow] duration-150",
                active
                  ? "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) font-medium"
                  : "text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg)",
                "pointer-coarse:h-10",
              )}
            >
              {f.label}
              {f.id !== "all" && count > 0 ? (
                <span
                  className={cn(
                    "text-[0.75rem]/[1rem] grid h-4 min-w-4 place-items-center rounded-full px-1 tabular-nums",
                    accent
                      ? "bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) font-medium"
                      : "text-(color:--chatcn-fg-subtle)",
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {loading ? (
        // The final row's geometry: unread slot, glyph, then title, step and context lines at their
        // real line heights, so nothing moves when the runs arrive.
        <ul aria-busy="true" aria-label="Loading runs" className="flex flex-col gap-px">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-start gap-2.5 py-2.5 ps-2 pe-2.5">
              <span className="h-5 w-1.5 shrink-0" />
              <span className="bg-(color:--chatcn-fill) mt-0.5 size-4 shrink-0 rounded-full" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex h-5 items-center gap-2">
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 flex-1" />
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-10" />
                </span>
                <span className="flex h-5 items-center">
                  <span
                    className={cn(
                      "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5",
                      i === 1 ? "w-3/5" : "w-4/5",
                    )}
                  />
                </span>
                <span className="flex h-4 items-center">
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-2/5" />
                </span>
              </span>
              <span className="size-4 shrink-0" />
            </li>
          ))}
        </ul>
      ) : shown.length === 0 ? (
        <div
          data-slot="run-inbox-empty"
          className="flex flex-col items-center gap-1 px-6 py-10 text-center"
        >
          <InboxIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) mb-2 size-5" />
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium text-balance">
            {EMPTY[filter].title}
          </p>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) max-w-64 text-pretty">
            {EMPTY[filter].body}
          </p>
        </div>
      ) : (
        <ul
          ref={listRef}
          aria-labelledby={headingId}
          onKeyDown={onKeyDown}
          className="flex flex-col gap-px"
        >
          {shown.map((run) => (
            <li key={run.id}>
              <BackgroundRunRow
                run={run}
                selected={run.id === selectedId}
                onClick={() => onOpen?.(run)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default RunInbox
