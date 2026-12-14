"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-agent-notification")) {
  const style = document.createElement("style")
  style.id = "chatcn-agent-notification"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type AgentNotificationKind = "needs-input" | "done" | "failed" | "info"

export interface AgentNotificationAction {
  label: string
  onClick: () => void
}

export interface AgentNotificationData {
  id: string
  kind: AgentNotificationKind
  title: React.ReactNode
  description?: React.ReactNode
  /** Which run it is about, set small in mono under the description. */
  run?: React.ReactNode
  action?: AgentNotificationAction
  secondaryAction?: AgentNotificationAction
  /**
   * Auto-dismiss after this many ms. `needs-input` stays until handled by default (Infinity):
   * a request for approval that vanishes on its own is a request nobody answered.
   */
  duration?: number
  onDismiss?: () => void
}

type NotifyInput = Omit<AgentNotificationData, "id"> & { id?: string }

let seq = 0

/* -------------------------------------------------------------------------------------------------
 * Store: one module-level queue, read with useSyncExternalStore.
 * -----------------------------------------------------------------------------------------------*/

interface Entry extends AgentNotificationData {
  createdAt: number
  removing?: boolean
  /** Swipe direction when dismissed by a swipe, so it leaves the way it was thrown. */
  swipedOut?: -1 | 1
}

let entries: Entry[] = []

const listeners = new Set<() => void>()

const emit = () => {
  for (const l of listeners) l()
}

/** Show a notification. Returns its id. Passing an existing id updates it in place. */
export function notifyAgent(input: NotifyInput) {
  const id = input.id ?? `agent-notification-${++seq}`
  const existing = entries.find((e) => e.id === id && !e.removing)
  if (existing) {
    entries = entries.map((e) => (e.id === id ? { ...e, ...input, id } : e))
  } else {
    entries = [...entries, { ...input, id, createdAt: Date.now() }]
  }
  emit()
  return id
}

/** Exit length. Removal from the DOM waits for it. */
const EXIT_MS = 200

/** Dismiss one notification, or all of them with no id. */
export function dismissAgentNotification(id?: string, swipedOut?: -1 | 1) {
  const targets = entries.filter((e) => (id === undefined || e.id === id) && !e.removing)
  if (targets.length === 0) return
  entries = entries.map((e) => (targets.includes(e) ? { ...e, removing: true, swipedOut } : e))
  emit()
  for (const t of targets) t.onDismiss?.()
  window.setTimeout(() => {
    entries = entries.filter((e) => !targets.some((t) => t.id === e.id))
    emit()
  }, EXIT_MS)
}

/* -------------------------------------------------------------------------------------------------
 * Toast: one stacked, timed, swipeable card.
 * -----------------------------------------------------------------------------------------------*/

type Position =
  | "bottom-right"
  | "bottom-left"
  | "bottom-center"
  | "top-right"
  | "top-left"
  | "top-center"

/* -------------------------------------------------------------------------------------------------
 * AgentNotifications (the viewport)
 * -----------------------------------------------------------------------------------------------*/

export interface AgentNotificationsProps {
  position?: Position
  /** Cards visible in the collapsed stack. Default 3. */
  visible?: number
  /** Px between stacked card edges when collapsed. Default 14. */
  gap?: number
  /** Always show the full list instead of a stack. */
  expand?: boolean
  /** Distance from the viewport edges in px. Default 24. */
  offset?: number
  /** Keys that focus the stack. Default Alt+T. */
  hotkey?: { altKey?: boolean; metaKey?: boolean; ctrlKey?: boolean; code: string }
  className?: string
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

const snapshot = () => entries

const serverSnapshot: Entry[] = []

const EXPANDED_GAP = 8

const DEFAULT_DURATION: Record<AgentNotificationKind, number> = {
  "needs-input": Number.POSITIVE_INFINITY,
  done: 6000,
  failed: 8000,
  info: 4000,
}

const SWIPE_DISTANCE = 45

const SWIPE_VELOCITY = 0.11

export interface AgentNotificationProps
  extends Omit<React.ComponentProps<"div">, "title">,
    Omit<AgentNotificationData, "id" | "duration" | "onDismiss"> {
  /** Shows the close button. */
  onClose?: () => void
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
  ["path", {"d":"M6.25 14.5V8.25A1.75 1.75 0 0 1 8 6.5a1.75 1.75 0 0 1 1.75 1.75v3.25"}],
  ["path", {"d":"M9.75 11V6a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 13.25 6v5"}],
  ["path", {"d":"M13.25 11V7A1.75 1.75 0 0 1 15 5.25 1.75 1.75 0 0 1 16.75 7v4.5"}],
  ["path", {"d":"M16.75 12v-2a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 20.25 10v6.75a4.5 4.5 0 0 1-4.5 4.5H10.1a3 3 0 0 1-2.25-1.01l-4.32-4.89a1.25 1.25 0 0 1-.2-1.33l.02-.06a1.25 1.25 0 0 1 1.91-.48l.99.77"}],
]

const HandIcon: Icon = /* @__PURE__ */ createIcon("hand", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 11.25v5.25"}],
  ["path", {"d":"M12 7.75h.01"}],
]

const InfoIcon: Icon = /* @__PURE__ */ createIcon("info", iconNode4)

/* -------------------------------------------------------------------------------------------------
 * AgentNotification (the card)
 * -----------------------------------------------------------------------------------------------*/

function KindGlyph({ kind }: { kind: AgentNotificationKind }) {
  const glyph =
    kind === "needs-input" ? (
      <HandIcon />
    ) : kind === "done" ? (
      <CheckIcon />
    ) : kind === "failed" ? (
      <CircleXIcon />
    ) : (
      <InfoIcon />
    )
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 grid size-4 shrink-0 place-items-center [&_svg]:size-4",
        kind === "failed"
          ? "text-(color:--chatcn-red)"
          : kind === "needs-input"
            ? "text-(color:--chatcn-amber)"
            : kind === "done"
              ? "text-(color:--chatcn-green)"
              : "text-(color:--chatcn-blue)",
      )}
    >
      {glyph}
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

const iconNode5: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode5)

/**
 * The notification card on its own, for static layouts and docs. `AgentNotifications` renders
 * the same card inside its stack.
 */
export function AgentNotification({
  kind,
  title,
  description,
  run,
  action,
  secondaryAction,
  onClose,
  className,
  ...props
}: AgentNotificationProps) {
  return (
    <div
      data-slot="agent-notification"
      data-kind={kind}
      className={cn(
        "group/notification bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-lg) rounded-(--chatcn-radius-lg) relative flex w-full gap-3 p-4 pe-10",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <KindGlyph kind={kind} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] truncate font-medium">{title}</div>
        {description ? (
          // A failure keeps a third line, so the reason and what to do both fit.
          <p
            className={cn(
              "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty",
              kind === "failed" ? "line-clamp-3" : "line-clamp-2",
            )}
          >
            {description}
          </p>
        ) : null}
        {run ? (
          <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate font-mono">{run}</div>
        ) : null}
        {action || secondaryAction ? (
          <div className="mt-2 flex items-center gap-1.5">
            {action ? (
              <Button size="xs" variant="solid" onClick={action.onClick}>
                {action.label}
              </Button>
            ) : null}
            {secondaryAction ? (
              <Button size="xs" onClick={secondaryAction.onClick}>
                {secondaryAction.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      {onClose ? (
        <Button
          size="icon-xs"
          aria-label="Dismiss"
          onClick={onClose}
          className={cn(
            "absolute end-3 top-3.5 transition-[opacity,background-color,color] pointer-coarse:size-9",
            "pointer-fine:opacity-0 pointer-fine:group-hover/notification:opacity-100 pointer-fine:focus-visible:opacity-100",
            "pointer-fine:group-focus-within/notification:opacity-100",
          )}
        >
          <XIcon />
        </Button>
      ) : null}
    </div>
  )
}

function Toast({
  entry,
  index,
  front,
  frontHeight,
  offsetExpanded,
  expanded,
  visible,
  gap,
  top,
  paused,
  onHeight,
}: {
  entry: Entry
  index: number
  front: boolean
  frontHeight: number
  offsetExpanded: number
  expanded: boolean
  visible: number
  gap: number
  top: boolean
  paused: boolean
  onHeight: (id: string, h: number) => void
}) {
  const inner = React.useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = React.useState(false)
  const [drag, setDrag] = React.useState<number | null>(null)
  const start = React.useRef<{ x: number; y: number; t: number; captured: boolean } | null>(null)

  // Two frames so the off-screen start position commits before the transition runs.
  React.useEffect(() => {
    let b = 0
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setMounted(true))
    })
    return () => {
      cancelAnimationFrame(a)
      cancelAnimationFrame(b)
    }
  }, [])

  React.useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    // scrollHeight is the natural height even while the card is clipped behind the front one.
    const report = () => onHeight(entry.id, el.scrollHeight)
    report()
    const ro = new ResizeObserver(report)
    ro.observe(el)
    return () => ro.disconnect()
  }, [entry.id, onHeight])

  // Timer: counts down only while nothing pauses it, and keeps the time that was left.
  const duration = entry.duration ?? DEFAULT_DURATION[entry.kind]
  const remaining = React.useRef(duration)
  React.useEffect(() => {
    remaining.current = duration
  }, [duration])
  React.useEffect(() => {
    if (paused || entry.removing || !Number.isFinite(remaining.current)) return
    const began = Date.now()
    const id = window.setTimeout(() => dismissAgentNotification(entry.id), remaining.current)
    return () => {
      window.clearTimeout(id)
      remaining.current -= Date.now() - began
    }
  }, [paused, entry.removing, entry.id])

  const sign = top ? 1 : -1
  const hidden = index >= visible
  let y: string
  let scale = 1
  let opacity = 1
  if (!mounted) {
    y = top ? "-100%" : "100%"
    opacity = 0
  } else if (entry.removing) {
    y = expanded ? `${sign * offsetExpanded}px` : `${sign * gap * index}px`
    scale = expanded ? 1 : 1 - 0.05 * index
    opacity = 0
  } else if (expanded) {
    y = `${sign * offsetExpanded}px`
  } else {
    y = `${sign * gap * index}px`
    scale = 1 - 0.05 * index
    if (hidden) opacity = 0
  }
  const x = drag ?? (entry.removing && entry.swipedOut ? entry.swipedOut * 110 : 0)
  const transform = `translate3d(${drag !== null ? `${x}px` : `${x}%`}, ${y}, 0) scale(${scale})`

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button")) return
    start.current = { x: event.clientX, y: event.clientY, t: performance.now(), captured: false }
  }
  const onPointerMove = (event: React.PointerEvent<HTMLLIElement>) => {
    const s = start.current
    if (!s) return
    const dx = event.clientX - s.x
    const dy = event.clientY - s.y
    if (!s.captured) {
      // 10 px of hysteresis, horizontal only, so vertical page scroll still works.
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        start.current = null
        return
      }
      if (Math.abs(dx) < 10) return
      s.captured = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    setDrag(dx)
  }
  const onPointerUp = (event: React.PointerEvent) => {
    const s = start.current
    start.current = null
    if (!s?.captured) return
    const dx = event.clientX - s.x
    const velocity = Math.abs(dx) / Math.max(1, performance.now() - s.t)
    if (Math.abs(dx) > SWIPE_DISTANCE || velocity > SWIPE_VELOCITY) {
      setDrag(null)
      dismissAgentNotification(entry.id, dx < 0 ? -1 : 1)
    } else {
      setDrag(null)
    }
  }

  const collapsedBehind = !expanded && !front
  return (
    <li
      aria-hidden={hidden || undefined}
      data-slot="agent-notification-toast"
      data-front={front ? "" : undefined}
      data-expanded={expanded ? "" : undefined}
      data-removing={entry.removing ? "" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        start.current = null
        setDrag(null)
      }}
      className={cn(
        "absolute inset-x-0 touch-pan-y list-none outline-none",
        top ? "top-0 origin-top" : "bottom-0 origin-bottom",
        "ease-(--chatcn-ease-standard) transition-[transform,opacity] duration-400",
        entry.removing && "duration-200",
        drag !== null && "transition-none",
        "motion-reduce:transition-opacity",
        hidden && "pointer-events-none",
      )}
      style={{
        transform,
        opacity: drag !== null ? Math.max(0.4, 1 - Math.abs(drag) / 240) : opacity,
        zIndex: 100 - index,
      }}
    >
      <AgentNotification
        ref={inner}
        kind={entry.kind}
        title={entry.title}
        description={entry.description}
        run={entry.run}
        action={
          entry.action
            ? {
                label: entry.action.label,
                onClick: () => {
                  entry.action?.onClick()
                  dismissAgentNotification(entry.id)
                },
              }
            : undefined
        }
        secondaryAction={
          entry.secondaryAction
            ? {
                label: entry.secondaryAction.label,
                onClick: () => {
                  entry.secondaryAction?.onClick()
                  dismissAgentNotification(entry.id)
                },
              }
            : undefined
        }
        onClose={() => dismissAgentNotification(entry.id)}
        role={entry.kind === "needs-input" ? "alert" : "status"}
        // Cards behind the front one take its height, so their edges peek out evenly. The
        // clip sits on the card itself, so its hairline shadow stays visible.
        style={{
          height: collapsedBehind && frontHeight ? frontHeight : undefined,
          overflow: collapsedBehind ? "hidden" : undefined,
        }}
        className={cn(
          "[&>*]:ease-(--chatcn-ease-standard) [&>*]:transition-opacity [&>*]:duration-400",
          collapsedBehind && "[&>*]:opacity-0",
        )}
      />
    </li>
  )
}

/**
 * Viewport for agent notifications. Mount once. Call `notifyAgent()` from anywhere.
 *
 * Motion follows Sonner: cards enter with translateY and opacity over 400 ms `ease`, stack with a
 * 14 px offset and 5 percent less scale per card, fan out on hover or focus, pause their timers
 * while hovered, focused or while the tab is hidden, and swipe away on touch.
 */
export function AgentNotifications({
  position = "bottom-right",
  visible = 3,
  gap = 14,
  expand = false,
  offset = 24,
  hotkey = { altKey: true, code: "KeyT" },
  className,
}: AgentNotificationsProps) {
  const all = React.useSyncExternalStore(subscribe, snapshot, () => serverSnapshot)
  const [heights, setHeights] = React.useState<Record<string, number>>({})
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [tabHidden, setTabHidden] = React.useState(false)
  const listRef = React.useRef<HTMLOListElement>(null)

  React.useEffect(() => {
    const on = () => setTabHidden(document.visibilityState === "hidden")
    document.addEventListener("visibilitychange", on)
    return () => document.removeEventListener("visibilitychange", on)
  }, [])

  React.useEffect(() => {
    const on = (event: KeyboardEvent) => {
      if (
        event.code === hotkey.code &&
        !!event.altKey === !!hotkey.altKey &&
        !!event.metaKey === !!hotkey.metaKey &&
        !!event.ctrlKey === !!hotkey.ctrlKey
      ) {
        event.preventDefault()
        listRef.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true })
      }
    }
    document.addEventListener("keydown", on)
    return () => document.removeEventListener("keydown", on)
  }, [hotkey.code, hotkey.altKey, hotkey.metaKey, hotkey.ctrlKey])

  const onHeight = React.useCallback((id: string, h: number) => {
    setHeights((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }))
  }, [])

  // Newest first. Removing cards keep their slot until they finish leaving.
  const ordered = [...all].reverse()
  const live = ordered.filter((e) => !e.removing)
  const expanded = expand || hovered || focused
  const frontId = live[0]?.id
  const frontHeight = frontId ? (heights[frontId] ?? 0) : 0

  let acc = 0
  const offsets: Record<string, number> = {}
  for (const e of ordered) {
    offsets[e.id] = acc
    if (!e.removing) acc += (heights[e.id] ?? 0) + EXPANDED_GAP
  }
  const stackHeight = expanded
    ? Math.max(0, acc - EXPANDED_GAP)
    : frontHeight + gap * Math.max(0, Math.min(visible, live.length) - 1)

  // Collapse again when the stack empties, so the next card arrives as a stack.
  React.useEffect(() => {
    if (all.length === 0) {
      setHovered(false)
      setFocused(false)
    }
  }, [all.length])

  const top = position.startsWith("top")
  const [, horizontal] = position.split("-") as [string, "right" | "left" | "center"]

  return (
    <section
      aria-label={`Notifications (${hotkey.altKey ? "Alt+" : ""}${hotkey.code.replace("Key", "")})`}
      data-slot="agent-notifications"
      className="contents"
    >
      {all.length > 0 ? (
        <ol
          ref={listRef}
          data-position={position}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false)
          }}
          className={cn(
            "fixed z-[100] m-0 w-[min(356px,calc(100vw-2rem))] p-0",
            horizontal === "right" && "end-(--chatcn-toast-offset)",
            horizontal === "left" && "start-(--chatcn-toast-offset)",
            horizontal === "center" && "start-1/2 -translate-x-1/2 rtl:translate-x-1/2",
            top ? "top-(--chatcn-toast-offset)" : "bottom-(--chatcn-toast-offset)",
            "max-sm:inset-x-4 max-sm:w-auto max-sm:translate-x-0",
            className,
          )}
          style={
            { height: stackHeight, "--chatcn-toast-offset": `${offset}px` } as React.CSSProperties
          }
        >
          {ordered.map((entry) => {
            const index = entry.removing
              ? Math.max(
                  0,
                  ordered.slice(0, ordered.indexOf(entry)).filter((e) => !e.removing).length,
                )
              : live.indexOf(entry)
            return (
              <Toast
                key={entry.id}
                entry={entry}
                index={index}
                front={entry.id === frontId}
                frontHeight={frontHeight}
                offsetExpanded={offsets[entry.id] ?? 0}
                expanded={expanded}
                visible={visible}
                gap={gap}
                top={top}
                paused={hovered || focused || tabHidden}
                onHeight={onHeight}
              />
            )
          })}
        </ol>
      ) : null}
    </section>
  )
}

export default AgentNotification
