"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-todo-list")) {
  const style = document.createElement("style")
  style.id = "chatcn-todo-list"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Status
 *
 * One vocabulary for plan steps, todos and tasks. It maps one to one onto Claude Code TodoWrite
 * (`pending`, `in_progress`, `completed`) and adds the states a real run also hits.
 * -----------------------------------------------------------------------------------------------*/

export type TaskStatus =
  | "pending"
  | "in-progress"
  | "done"
  | "blocked"
  | "skipped"
  | "failed"
  | "cancelled"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface TodoItem {
  id: string
  /** Imperative form: "Run the test suite". */
  title: string
  /** Present continuous form shown while in progress: "Running the test suite". */
  activeTitle?: string
  status: TaskStatus
  /** A second line in small text, for example why a todo is blocked. */
  detail?: React.ReactNode
}

/** Statuses that end a task. Everything else still has work ahead of it. */
function isTaskSettled(status: TaskStatus) {
  return status === "done" || status === "skipped" || status === "failed" || status === "cancelled"
}

/* -------------------------------------------------------------------------------------------------
 * Progress
 * -----------------------------------------------------------------------------------------------*/

/**
 * Progress as one hairline segment per todo: you can count what is left at a glance. Past 12
 * todos the segments would turn to dust, so it becomes one continuous rail.
 */
export function TodoProgress({ items }: { items: TodoItem[] }) {
  if (items.length === 0) return null
  if (items.length > 12) {
    const settled = items.filter((i) => isTaskSettled(i.status)).length
    return (
      <span
        aria-hidden="true"
        className="bg-(color:--chatcn-fill-active) block h-0.5 overflow-hidden rounded-full"
      >
        <span
          className="bg-(color:--chatcn-accent) ease-(--chatcn-ease-out) block h-full origin-left transition-transform duration-300 motion-reduce:transition-none rtl:origin-right"
          style={{ transform: `scaleX(${settled / items.length})` }}
        />
      </span>
    )
  }
  return (
    <span aria-hidden="true" className="flex h-0.5 gap-0.5">
      {items.map((item) => (
        <span
          key={item.id}
          className={cn(
            "h-full flex-1 rounded-full transition-colors duration-150 motion-reduce:transition-none",
            item.status === "done" && "bg-(color:--chatcn-accent)",
            item.status === "in-progress" && "bg-(color:--chatcn-fg-faint)",
            (item.status === "skipped" || item.status === "cancelled") && "bg-(color:--chatcn-border-strong)",
            item.status === "failed" && "bg-(color:--chatcn-red)",
            (item.status === "pending" || item.status === "blocked") && "bg-(color:--chatcn-fill-active)",
          )}
        />
      ))}
    </span>
  )
}

export type TodoListVariant = "card" | "compact"

export interface TodoListProps extends Omit<React.ComponentProps<"div">, "title"> {
  items: TodoItem[]
  /** Heading. Defaults to "Todos". */
  title?: React.ReactNode
  /** `card` is a standalone surface with a progress rail; `compact` drops into a trace or rail. */
  variant?: TodoListVariant
  /** The agent is still writing the list. Shows a quiet "Writing todos" row after the items. */
  loading?: boolean
  /**
   * Fold the list to one line that shows what is happening now: the pinned-above-the-composer
   * pattern. Works controlled (`open`) or uncontrolled (`defaultOpen`, true by default).
   */
  collapsible?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Shown when there are no items and nothing is loading. */
  empty?: React.ReactNode
  /** Retry a failed todo. Shows Retry on that row, in place. Receives the todo id. */
  onRetryItem?: (id: string) => void
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/** Ids present on first render. Only todos added later fade in, so restored lists mount still. */
function useInitialIds(ids: string[]) {
  const [initial] = React.useState(() => new Set(ids))
  return initial
}

const TASK_STATUS_TEXT: Record<TaskStatus, string> = {
  pending: "Pending",
  "in-progress": "In progress",
  done: "Done",
  blocked: "Blocked",
  skipped: "Skipped",
  failed: "Failed",
  cancelled: "Cancelled",
}

/**
 * Screen reader feedback for a live list: one polite sentence when a todo finishes or starts,
 * never a re-read of the whole list.
 */
function useTodoAnnouncement(items: TodoItem[]) {
  const previous = React.useRef(new Map(items.map((i) => [i.id, i.status])))
  const [message, setMessage] = React.useState("")
  React.useEffect(() => {
    const done = items.filter((i) => i.status === "done").length
    let next = ""
    for (const item of items) {
      const was = previous.current.get(item.id)
      if (was === undefined || was === item.status) continue
      if (item.status === "done") next = `Done: ${item.title}. ${done} of ${items.length} done.`
      else if (item.status === "in-progress") next = `Started: ${item.activeTitle ?? item.title}.`
      else next = `${TASK_STATUS_TEXT[item.status]}: ${item.title}.`
    }
    previous.current = new Map(items.map((i) => [i.id, i.status]))
    if (next) setMessage(next)
  }, [items])
  return message
}

interface TaskStatusGlyphProps {
  status: TaskStatus
  className?: string
}

/**
 * Remembers whether a value has changed since mount, so a list of 40 finished todos mounts still
 * and only a todo that finishes while you watch plays its check.
 */
function useChangedSinceMount<T>(value: T) {
  const first = React.useRef(value)
  const changed = React.useRef(false)
  if (!Object.is(value, first.current)) changed.current = true
  return changed.current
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

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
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

/**
 * The check inside the done disc. When it appears after a real change it draws itself with a
 * 180 ms stroke, the one moment of reward in a plan. Static under reduced motion.
 */
function DrawnCheck({ draw }: { draw: boolean }) {
  const ref = React.useRef<SVGSVGElement>(null)
  React.useLayoutEffect(() => {
    if (!draw || prefersReducedMotion()) return
    const path = ref.current?.querySelector("path")
    if (!path || typeof path.animate !== "function") return
    const length = path.getTotalLength()
    const animation = path.animate(
      [
        { strokeDasharray: `${length}`, strokeDashoffset: `${length}` },
        { strokeDasharray: `${length}`, strokeDashoffset: "0" },
      ],
      { duration: 180, delay: 40, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" },
    )
    return () => animation.cancel()
  }, [draw])
  return <CheckIcon ref={ref} absoluteStrokeWidth strokeWidth={1.75} className="size-2.5" />
}

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M8 12h8"}],
]

const CircleMinusIcon: Icon = /* @__PURE__ */ createIcon("circle-minus", iconNode2)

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
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode5)

/**
 * A 16 px status glyph built on one 14 px circle: a ring waiting, a spinner working, an ink disc
 * with a check when done. Blocked, skipped, failed and cancelled use circled icons of the same
 * size, so a column of mixed states stays perfectly aligned.
 */
function TaskStatusGlyph({ status, className }: TaskStatusGlyphProps) {
  const changed = useChangedSinceMount(status)
  let glyph: React.ReactNode
  let tone = "text-(color:--chatcn-fg-subtle)"

  switch (status) {
    case "in-progress":
      glyph = <Spinner className="size-3.5" />
      tone = "text-(color:--chatcn-blue)"
      break
    case "done":
      glyph = (
        <span className="bg-(color:--chatcn-green) text-(color:--chatcn-bg) grid size-3.5 place-items-center rounded-full">
          <DrawnCheck draw={changed} />
        </span>
      )
      break
    case "blocked":
      glyph = <CircleMinusIcon className="size-4" />
      tone = "text-(color:--chatcn-amber)"
      break
    case "skipped":
      glyph = <CircleDashedIcon className="size-4" />
      tone = "text-(color:--chatcn-fg-faint)"
      break
    case "failed":
      glyph = <CircleXIcon className="size-4" />
      tone = "text-(color:--chatcn-red)"
      break
    case "cancelled":
      glyph = <CircleStopIcon className="size-4" />
      break
    default:
      glyph = (
        <span className="size-3.5 rounded-full shadow-[inset_0_0_0_1.5px_var(--chatcn-border-strong)]" />
      )
  }

  return (
    <span
      aria-hidden="true"
      data-slot="task-status"
      data-task-status={status}
      className={cn("relative grid size-4 shrink-0 place-items-center", tone, className)}
    >
      <span
        key={status}
        className={cn(
          "grid place-items-center",
          changed && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
        )}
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

const iconNode6: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode6)

/* -------------------------------------------------------------------------------------------------
 * Row
 * -----------------------------------------------------------------------------------------------*/

function TodoRow({
  item,
  compact,
  animate,
  onRetry,
}: {
  item: TodoItem
  compact: boolean
  animate: boolean
  onRetry?: () => void
}) {
  const { status } = item
  const active = status === "in-progress"
  const struck = status === "done" || status === "skipped" || status === "cancelled"
  return (
    <li
      data-slot="todo-item"
      data-task-status={status}
      className={cn(
        "flex min-w-0 items-start gap-2.5",
        compact ? "py-1" : "px-1 py-1.5",
        animate && "ease-(--chatcn-ease-out-soft) transition-opacity duration-200 starting:opacity-0",
      )}
    >
      {/* The glyph centers on the first line of text, whatever the line height. */}
      <span className="flex h-5 shrink-0 items-center">
        <TaskStatusGlyph status={status} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "text-pretty",
            "ease-(--chatcn-ease-standard) transition-[color,text-decoration-color] duration-150 motion-reduce:transition-none",
            active ? "text-(color:--chatcn-fg) font-medium" : "text-(color:--chatcn-fg)",
            struck && "text-(color:--chatcn-fg-subtle) decoration-(color:--chatcn-fg-faint) line-through decoration-1",
            status === "pending" && "text-(color:--chatcn-fg-muted)",
          )}
        >
          <span className="sr-only">{TASK_STATUS_TEXT[status]}: </span>
          {active && item.activeTitle ? item.activeTitle : item.title}
        </span>
        {item.detail ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">{item.detail}</span>
        ) : null}
      </span>
      {status === "failed" && onRetry ? (
        // The retry sits on the row that failed; the -my keeps the row at its height.
        <Button
          size="xs"
          onClick={onRetry}
          className="relative -my-0.5 shrink-0 self-start pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']"
        >
          <RotateCcwIcon aria-hidden="true" />
          Retry
          <span className="sr-only">: {item.title}</span>
        </Button>
      ) : null}
    </li>
  )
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

const iconNode7: IconNode = [
  ["path", {"d":"m3 6.5 1.04 1.04a1 1 0 0 0 1.42 0L8.5 4.5"}],
  ["path", {"d":"m3 17.5 1.04 1.04a1 1 0 0 0 1.42 0L8.5 15.5"}],
  ["path", {"d":"M12.5 6h8"}],
  ["path", {"d":"M12.5 12h8"}],
  ["path", {"d":"M12.5 18h8"}],
]

const ListChecksIcon: Icon = /* @__PURE__ */ createIcon("list-checks", iconNode7)

/** "3 of 7" in tabular figures, so the width never jitters as the count climbs. */
export function TodoCount({ items, className }: { items: TodoItem[]; className?: string }) {
  const done = items.filter((i) => i.status === "done").length
  return (
    <span
      data-slot="todo-count"
      className={cn("text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums", className)}
    >
      {done} of {items.length}
      <span className="sr-only"> done</span>
    </span>
  )
}

const iconNode8: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode8)

/* -------------------------------------------------------------------------------------------------
 * TodoList
 * -----------------------------------------------------------------------------------------------*/

/**
 * The agent's checklist. A ring waits, a spinner works, an ink disc with a drawn check is done.
 * The count reads "3 of 7" and updates in place; screen readers hear one sentence per change.
 */
export function TodoList({
  items,
  title = "Todos",
  variant = "card",
  loading = false,
  collapsible = false,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  empty = "The agent's checklist shows up here once it plans the work.",
  onRetryItem,
  className,
  ...props
}: TodoListProps) {
  const compact = variant === "compact"
  const initial = useInitialIds(items.map((i) => i.id))
  const announcement = useTodoAnnouncement(items)
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = collapsible ? (openProp ?? openState) : true
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const current =
    items.find((i) => i.status === "in-progress") ??
    items.find((i) => i.status === "blocked") ??
    items.find((i) => i.status === "pending")
  const allDone = items.length > 0 && items.every((i) => isTaskSettled(i.status))

  const list =
    items.length === 0 && !loading ? (
      <p className={cn("text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)", compact ? "py-1" : "px-1 py-1.5")}>
        {empty}
      </p>
    ) : (
      <ul aria-label={typeof title === "string" ? title : "Todos"} className="flex flex-col">
        {items.map((item) => (
          <TodoRow
            key={item.id}
            item={item}
            compact={compact}
            animate={!initial.has(item.id)}
            onRetry={onRetryItem ? () => onRetryItem(item.id) : undefined}
          />
        ))}
        {loading ? (
          <li className={cn("flex items-center gap-2.5", compact ? "py-1" : "px-1 py-1.5")}>
            <span className="size-4 shrink-0" />
            <ShimmerText className="text-[0.8125rem]/[1.25rem]">Writing todos</ShimmerText>
          </li>
        ) : null}
      </ul>
    )

  /** What the folded header shows: the todo in progress, else the title. */
  const summary =
    collapsible && !open && current ? (
      <span className="flex min-w-0 items-center gap-2.5">
        <TaskStatusGlyph status={current.status} />
        <span key={current.id} className="text-(color:--chatcn-fg) truncate font-medium">
          {current.status === "in-progress" && current.activeTitle
            ? current.activeTitle
            : current.title}
        </span>
      </span>
    ) : (
      <span className="flex min-w-0 items-center gap-2.5">
        <ListChecksIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-4 shrink-0" />
        <span className="text-(color:--chatcn-fg) truncate font-medium">
          {allDone && items.length > 0 ? "All done" : title}
        </span>
      </span>
    )

  const headerInner = (
    <>
      <span className="min-w-0 flex-1">{summary}</span>
      {items.length > 0 ? <TodoCount items={items} /> : null}
      {collapsible ? (
        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
            open ? "rotate-180" : "",
          )}
        />
      ) : null}
    </>
  )

  const headerClass = cn(
    "flex w-full min-w-0 items-center gap-2.5 text-start",
    compact ? "h-7" : "h-10 px-4",
  )

  return (
    <div
      data-slot="todo-list"
      data-variant={variant}
      className={cn(
        "text-(color:--chatcn-fg) flex min-w-0 flex-col",
        compact ? "text-[0.8125rem]/[1.25rem]" : "text-[0.875rem]/[1.25rem] tracking-[-0.003em]",
        !compact && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden",
        className,
      )}
      {...props}
    >
      <Collapsible.Root open={open} onOpenChange={setOpen} disabled={!collapsible} render={<div />}>
        {collapsible ? (
          <Collapsible.Trigger
            className={cn(
              headerClass,
              "ease-(--chatcn-ease-standard) transition-colors duration-150 outline-none select-none",
              "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
              compact
                ? "rounded-(--chatcn-radius-sm) hover:bg-(color:--chatcn-fill-hover) -mx-1 w-[calc(100%+0.5rem)] px-1"
                : "hover:bg-(color:--chatcn-alpha-100)",
              "pointer-coarse:min-h-11",
            )}
          >
            {headerInner}
          </Collapsible.Trigger>
        ) : (
          <div className={headerClass}>{headerInner}</div>
        )}
        <div className={cn(compact ? "pb-1.5" : "px-4 pb-2")}>
          <TodoProgress items={items} />
        </div>
        <Collapsible.Panel
          className={cn(
            "h-(--collapsible-panel-height) overflow-hidden",
            "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
            "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-150",
            "data-[starting-style]:h-0 data-[starting-style]:opacity-0",
          )}
        >
          <div className={cn(compact ? "pt-0.5" : "px-3 pb-2.5")}>{list}</div>
        </Collapsible.Panel>
      </Collapsible.Root>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

export default TodoList
