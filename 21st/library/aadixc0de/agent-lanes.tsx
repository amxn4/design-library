"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-agent-lanes")) {
  const style = document.createElement("style")
  style.id = "chatcn-agent-lanes"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type AgentLaneStatus = "spawning" | "running" | "waiting" | "done" | "failed" | "discarded"

export interface AgentLaneMetric {
  /** Row name in compare mode, for example "Duration" or "Tests". Keep the same order per lane. */
  label: string
  /** What to show. */
  value: React.ReactNode
  /** Number used to find the best lane for this row. */
  score?: number
  /** Which way is better. Default "lower". */
  better?: "lower" | "higher"
}

export interface AgentLane {
  id: string
  /** Lane name: an attempt, a model or a persona. */
  name: string
  /** One or two characters that identify the lane without color. Defaults to the name's first. */
  monogram?: string
  /** The approach in a few words, under the name. */
  description?: string
  status: AgentLaneStatus
  /** What the agent is doing now. One line, crossfades on change. */
  step?: React.ReactNode
  /** The lane's answer. Strings render as text with fenced code blocks; nodes render as is. */
  output?: React.ReactNode
  /** Why it failed, and what to try. */
  error?: React.ReactNode
  startedAt?: number
  durationMs?: number
  metrics?: AgentLaneMetric[]
}

/* -------------------------------------------------------------------------------------------------
 * AgentLanes
 * -----------------------------------------------------------------------------------------------*/

export interface AgentLanesProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Two to four lanes. More scroll sideways. */
  lanes: AgentLane[]
  title?: React.ReactNode
  /** Chosen lane. Others dim to Discarded. */
  winnerId?: string
  onPick?: (id: string) => void
  /** Shows Undo on the chosen lane. */
  onUndoPick?: () => void
  /** Shows Retry on failed lanes, in place of the pick. Receives the lane id. */
  onRetry?: (id: string) => void
  compare?: boolean
  defaultCompare?: boolean
  onCompareChange?: (compare: boolean) => void
  /** Lane height. Outputs scroll inside. Default 26rem. */
  laneHeight?: number | string
}

/** Best score per metric row across lanes. Ties all count as best. */
function bestByRow(lanes: AgentLane[]) {
  const rows = new Map<string, number>()
  for (const lane of lanes) {
    if (lane.status === "failed") continue
    for (const m of lane.metrics ?? []) {
      if (m.score === undefined) continue
      const prev = rows.get(m.label)
      const higher = m.better === "higher"
      if (prev === undefined || (higher ? m.score > prev : m.score < prev))
        rows.set(m.label, m.score)
    }
  }
  return rows
}

const isActive = (s: AgentLaneStatus) => s === "spawning" || s === "running" || s === "waiting"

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

export function Button({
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
  ["path", {"d":"M9 6.25v11.5"}],
  ["path", {"d":"M15 6.25v11.5"}],
]

const Columns3Icon: Icon = /* @__PURE__ */ createIcon("columns-3", iconNode)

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

/**
 * Stick-to-bottom scrolling for chat transcripts.
 *
 * - Follows growing content only while the reader is within `threshold` px of the bottom.
 * - Any upward wheel, touch, key or scrollbar drag releases it in the same event. It never fights.
 * - Scrolling back down into the threshold, or calling `scrollToBottom`, re-engages it.
 * - A new user turn scrolls near the top of the viewport, with a spacer below it so the reply
 *   streams into empty space instead of pushing the turn away (`anchor`).
 * - Content inserted above the viewport keeps the reading position (native `overflow-anchor`,
 *   with a manual fallback for engines without it).
 * - A ResizeObserver follows content that grows after render: images, code blocks, tool output.
 * - Follows with a critically damped chase, not a fixed-duration tween, because streamed content
 *   grows at unpredictable rates. Instant under reduced motion.
 */

/** Options for `useChatcnStickToBottom`. */
interface UseChatcnStickToBottomOptions {
  /** Distance from the bottom, in px, that still counts as at the bottom. Defaults to 64. */
  threshold?: number
  /**
   * Scroll each new user turn near the top of the viewport. `true` matches
   * `[data-slot="message"][data-role="user"]`; pass a selector to match something else, or
   * `false` to always stick to the bottom instead. Defaults to true.
   */
  anchor?: boolean | string
  /** Space kept above an anchored turn, in px. Defaults to 24. */
  anchorOffset?: number
  /** Start at the bottom on mount. Defaults to true. */
  initial?: boolean
}

/** Scroll behavior for imperative calls. `smooth` falls back to instant under reduced motion. */
type ChatcnScrollBehavior = "smooth" | "instant"

/** Return value of `useChatcnStickToBottom`. */
interface ChatcnStickToBottom {
  /** Attach to the scrolling element. */
  scrollRef: (element: HTMLElement | null) => void
  /** Attach to the element that wraps the messages (its size is observed). */
  contentRef: (element: HTMLElement | null) => void
  /** Attach to an empty element placed after the content, inside the scroller. */
  spacerRef: (element: HTMLElement | null) => void
  /** Within `threshold` px of the bottom. */
  isAtBottom: boolean
  /** Following new content. False from the first upward scroll until the reader returns. */
  isSticky: boolean
  /** More than one viewport away from the bottom. */
  isFar: boolean
  /** Messages that arrived below while the reader was scrolled up. Resets at the bottom. */
  unread: number
  /** Scroll to the bottom and stick again. */
  scrollToBottom: (options?: { behavior?: ChatcnScrollBehavior }) => void
  /** Scroll an element near the top of the viewport, keeping room below it for a reply. */
  scrollToTurn: (element: HTMLElement, options?: { behavior?: ChatcnScrollBehavior }) => void
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

/** True when a nested element between `target` and `root` can still scroll in `dy`'s direction. */
function nestedCanScroll(target: EventTarget | null, root: HTMLElement, dy: number) {
  let node = target instanceof Element ? target : null
  while (node && node !== root) {
    if (node instanceof HTMLElement && node.scrollHeight > node.clientHeight) {
      const overflow = getComputedStyle(node).overflowY
      if (overflow === "auto" || overflow === "scroll") {
        if (dy < 0 && node.scrollTop > 0) return true
        if (dy > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true
      }
    }
    node = node.parentElement
  }
  return false
}

function isEditable(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  )
}

const UP_KEYS = new Set(["ArrowUp", "PageUp", "Home"])

const USER_TURN = '[data-slot="message"][data-role="user"]'

const MESSAGE = '[data-slot="message"]'

/** Stick-to-bottom scroll state and refs for a chat transcript. */
function useChatcnStickToBottom({
  threshold = 64,
  anchor = true,
  anchorOffset = 24,
  initial = true,
}: UseChatcnStickToBottomOptions = {}): ChatcnStickToBottom {
  const [scroller, setScroller] = React.useState<HTMLElement | null>(null)
  const [content, setContent] = React.useState<HTMLElement | null>(null)
  const spacer = React.useRef<HTMLElement | null>(null)

  const [isAtBottom, setAtBottom] = React.useState(true)
  const [isSticky, setSticky] = React.useState(true)
  const [isFar, setFar] = React.useState(false)
  const [unread, setUnread] = React.useState(0)

  // Mutable engine state. Lives in a ref so scroll handlers never re-render to read it.
  const s = React.useRef({
    sticky: true,
    /** Last scrollTop we wrote. Scroll events that land on it are ours, not the reader's. */
    written: -1,
    lastTop: 0,
    lastHeight: 0,
    raf: 0,
    target: null as null | (() => number),
    anchorEl: null as HTMLElement | null,
    mounted: false,
    unread: 0,
    touchY: 0,
    /** Manual scroll anchoring for engines without `overflow-anchor`. */
    keep: null as null | { node: Element; top: number },
  }).current

  const options = React.useRef({ threshold, anchor, anchorOffset })
  options.current = { threshold, anchor, anchorOffset }

  // Imperative helpers are created once per scroller and kept in a ref so the public functions
  // stay referentially stable.
  const api = React.useRef<{
    toBottom: (behavior?: ChatcnScrollBehavior) => void
    toTurn: (el: HTMLElement, behavior?: ChatcnScrollBehavior) => void
  } | null>(null)

  React.useEffect(() => {
    const el = scroller
    if (!el) return
    const nativeAnchoring =
      typeof CSS !== "undefined" && CSS.supports?.("overflow-anchor", "auto") === true

    const maxTop = () => Math.max(0, el.scrollHeight - el.clientHeight)
    const distance = () => maxTop() - el.scrollTop

    const write = (top: number) => {
      el.scrollTop = top
      s.written = el.scrollTop
      s.lastTop = el.scrollTop
    }

    const sync = () => {
      const d = distance()
      const atBottom = d <= options.current.threshold
      if (atBottom && s.unread) {
        s.unread = 0
        setUnread(0)
      }
      setAtBottom(atBottom)
      setFar(d > el.clientHeight)
      setSticky(s.sticky)
    }

    const stop = () => {
      if (s.raf) cancelAnimationFrame(s.raf)
      s.raf = 0
      s.target = null
    }

    const release = () => {
      stop()
      if (!s.sticky) return
      s.sticky = false
      setSticky(false)
    }

    /** Chase a moving target with exponential smoothing: fast, settles without overshoot. */
    const chase = (target: () => number, behavior: ChatcnScrollBehavior) => {
      s.target = target
      if (behavior === "instant" || prefersReducedMotion()) {
        stop()
        write(Math.min(target(), maxTop()))
        sync()
        return
      }
      if (s.raf) return
      let last = performance.now()
      const step = (now: number) => {
        const goal = s.target
        if (!goal) return
        const dt = Math.min(64, now - last)
        last = now
        const to = Math.min(goal(), maxTop())
        const from = el.scrollTop
        const gap = to - from
        if (Math.abs(gap) < 1) {
          write(to)
          s.raf = 0
          s.target = null
          sync()
          return
        }
        // Time constant of 70 ms: about 200 ms to cover most of any distance. scrollTop snaps to
        // whole pixels, so every frame moves at least one pixel or the chase would stall.
        const move = gap * (1 - Math.exp(-dt / 70))
        write(from + (Math.abs(move) < 1 ? Math.sign(gap) : move))
        s.raf = requestAnimationFrame(step)
      }
      s.raf = requestAnimationFrame(step)
    }

    const turnTop = (turn: HTMLElement) =>
      turn.getBoundingClientRect().top -
      el.getBoundingClientRect().top +
      el.scrollTop -
      options.current.anchorOffset

    /** Size the spacer so the anchored turn can reach the top while its reply is short. */
    const fitSpacer = () => {
      const pad = spacer.current
      if (!pad) return
      const turn = s.anchorEl
      if (!turn?.isConnected || !content) {
        s.anchorEl = null
        if (pad.style.height !== "0px") pad.style.height = "0px"
        return
      }
      const box = el.getBoundingClientRect()
      const contentBottom = content.getBoundingClientRect().bottom - box.top + el.scrollTop
      const need = Math.max(0, Math.ceil(turnTop(turn) + el.clientHeight - contentBottom))
      pad.style.height = `${need}px`
      // Once the reply fills the viewport the spacer is no longer needed.
      if (need === 0) s.anchorEl = null
    }

    const remember = () => {
      if (nativeAnchoring || !content) return
      const top = el.getBoundingClientRect().top
      for (const child of Array.from(content.children)) {
        const r = child.getBoundingClientRect()
        if (r.bottom > top) {
          s.keep = { node: child, top: r.top - top }
          return
        }
      }
      s.keep = null
    }

    const toBottom = (behavior: ChatcnScrollBehavior = "smooth") => {
      s.sticky = true
      setSticky(true)
      chase(maxTop, behavior)
    }

    const toTurn = (turn: HTMLElement, behavior: ChatcnScrollBehavior = "smooth") => {
      s.anchorEl = turn
      fitSpacer()
      s.sticky = true
      setSticky(true)
      chase(() => turnTop(turn), behavior)
    }

    api.current = { toBottom, toTurn }

    const onScroll = () => {
      const top = el.scrollTop
      const height = el.scrollHeight
      const ours = Math.abs(top - s.written) < 1.5
      if (!ours) {
        const movedUp = top < s.lastTop - 0.5
        // Content that shrinks clamps scrollTop upward; that is not the reader scrolling.
        const clamped = distance() < 1 && height < s.lastHeight
        if (movedUp && !clamped) release()
        else if (!movedUp && distance() <= options.current.threshold && !s.sticky) {
          s.sticky = true
        }
        s.written = -1
      }
      s.lastTop = top
      s.lastHeight = height
      remember()
      sync()
    }

    const onWheel = (event: WheelEvent) => {
      if (event.deltaY < 0 && el.scrollTop > 0 && !nestedCanScroll(event.target, el, -1)) release()
    }
    const onTouchStart = (event: TouchEvent) => {
      s.touchY = event.touches[0]?.clientY ?? 0
    }
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? 0
      // Finger moving down scrolls the content up.
      if (y - s.touchY > 4 && !nestedCanScroll(event.target, el, -1)) release()
      s.touchY = y
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditable(event.target)) return
      if (UP_KEYS.has(event.key) || (event.key === " " && event.shiftKey)) release()
    }

    const onResize = () => {
      fitSpacer()
      if (!nativeAnchoring && !s.sticky && s.keep?.node.isConnected) {
        const now = s.keep.node.getBoundingClientRect().top - el.getBoundingClientRect().top
        const delta = now - s.keep.top
        if (Math.abs(delta) > 0.5) write(el.scrollTop + delta)
      }
      // Streamed growth is a few lines at a time and glides. A jump of more than a viewport is
      // a history load or a layout change, so it lands instantly instead of scrolling past.
      if (s.sticky && !s.target) {
        chase(maxTop, s.mounted && distance() <= el.clientHeight ? "smooth" : "instant")
      }
      // Record growth only. On a shrink the browser clamps scrollTop and fires a scroll event;
      // onScroll needs the old, larger height to recognise that clamp and keep following.
      if (el.scrollHeight > s.lastHeight) s.lastHeight = el.scrollHeight
      remember()
      sync()
    }

    const ro = new ResizeObserver(onResize)
    ro.observe(el)
    if (content) ro.observe(content)

    const mo = new MutationObserver((records) => {
      if (!content) return
      const selector =
        options.current.anchor === false
          ? null
          : typeof options.current.anchor === "string"
            ? options.current.anchor
            : USER_TURN
      let turn: HTMLElement | null = null
      let added = 0
      for (const record of records) {
        for (const node of Array.from(record.addedNodes)) {
          if (!(node instanceof HTMLElement)) continue
          const isMessage = node.matches(MESSAGE) || node.querySelector(MESSAGE)
          if (isMessage) added++
          if (!selector) continue
          const match = node.matches(selector)
            ? node
            : (node.querySelector<HTMLElement>(selector) ?? null)
          if (match) turn = match
        }
      }
      if (!s.mounted) return
      // Only a freshly sent turn anchors. A batch of many messages is history being restored,
      // and an older turn is history being prepended: neither moves the reader.
      if (turn && selector && added <= 2) {
        const all = content.querySelectorAll<HTMLElement>(selector)
        if (all[all.length - 1] === turn) {
          toTurn(turn)
          return
        }
      }
      if (added && !s.sticky) {
        s.unread += added
        setUnread(s.unread)
      }
    })
    if (content) mo.observe(content, { childList: true, subtree: true })

    el.addEventListener("scroll", onScroll, { passive: true })
    el.addEventListener("wheel", onWheel, { passive: true })
    el.addEventListener("touchstart", onTouchStart, { passive: true })
    el.addEventListener("touchmove", onTouchMove, { passive: true })
    el.addEventListener("keydown", onKeyDown)

    if (!s.mounted) {
      if (initial) write(maxTop())
      // Starting elsewhere means following only once the reader reaches the bottom.
      else s.sticky = distance() <= options.current.threshold
    }
    s.lastHeight = el.scrollHeight
    remember()
    sync()
    // Messages present at mount never anchor and never count as unread.
    const ready = requestAnimationFrame(() => {
      s.mounted = true
    })

    return () => {
      cancelAnimationFrame(ready)
      stop()
      ro.disconnect()
      mo.disconnect()
      el.removeEventListener("scroll", onScroll)
      el.removeEventListener("wheel", onWheel)
      el.removeEventListener("touchstart", onTouchStart)
      el.removeEventListener("touchmove", onTouchMove)
      el.removeEventListener("keydown", onKeyDown)
    }
  }, [scroller, content, initial, s])

  const scrollToBottom = React.useCallback(
    (opts?: { behavior?: ChatcnScrollBehavior }) => api.current?.toBottom(opts?.behavior),
    [],
  )
  const scrollToTurn = React.useCallback(
    (element: HTMLElement, opts?: { behavior?: ChatcnScrollBehavior }) =>
      api.current?.toTurn(element, opts?.behavior),
    [],
  )
  const spacerRef = React.useCallback((element: HTMLElement | null) => {
    spacer.current = element
  }, [])

  return {
    scrollRef: setScroller,
    contentRef: setContent,
    spacerRef,
    isAtBottom,
    isSticky,
    isFar,
    unread,
    scrollToBottom,
    scrollToTurn,
  }
}

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 12a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0"}],
]

const CircleDotIcon: Icon = /* @__PURE__ */ createIcon("circle-dot", iconNode2)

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
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode6)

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
 * Lane
 * -----------------------------------------------------------------------------------------------*/

/**
 * One running signal per lane. While the answer streams, the caret in the text is the motion and
 * the glyph holds still (a ring with a dot). With nothing streaming, the spinner carries it.
 */
function LaneGlyph({ status, streaming }: { status: AgentLaneStatus; streaming: boolean }) {
  const first = React.useRef(status)
  const changed = React.useRef(false)
  if (status !== first.current) changed.current = true
  const glyph =
    status === "running" && streaming ? (
      <CircleDotIcon />
    ) : status === "spawning" || status === "running" ? (
      <Spinner />
    ) : status === "waiting" ? (
      <HandIcon />
    ) : status === "done" ? (
      <CheckIcon />
    ) : status === "failed" ? (
      <CircleXIcon />
    ) : status === "discarded" ? (
      <BanIcon />
    ) : (
      <CircleDashedIcon />
    )
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5",
        status === "failed"
          ? "text-(color:--chatcn-red)"
          : status === "discarded"
            ? "text-(color:--chatcn-fg-subtle)"
            : isActive(status) && status !== "waiting"
              ? "text-(color:--chatcn-blue)"
              : status === "waiting"
                ? "text-(color:--chatcn-amber)"
                : "text-(color:--chatcn-fg)",
      )}
    >
      <span
        key={status === "running" && streaming ? "streaming" : status}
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

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const STATUS_LABEL: Record<AgentLaneStatus, string> = {
  spawning: "Starting",
  running: "Running",
  waiting: "Waiting",
  done: "Done",
  failed: "Failed",
  discarded: "Discarded",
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

/** Plain text with ``` fences. Enough for lane answers; pass a node for full markdown. */
function LaneText({ text, streaming }: { text: string; streaming: boolean }) {
  const parts = text.split(/```[^\n]*\n?/)
  return (
    <>
      {parts.map((segment, i) => {
        let part = segment
        const code = i % 2 === 1
        const last = i === parts.length - 1
        // Code blocks carry their own margin; drop the blank lines around them.
        if (!code && i > 0) part = part.replace(/^\n+/, "")
        if (!code && !last) part = part.replace(/\n+$/, "")
        if (part === "" && !last) return null
        return code ? (
          <pre
            key={i}
            className="rounded-(--chatcn-radius-md) bg-(color:--chatcn-inset) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) my-2 px-3 py-2 font-mono [overflow-wrap:anywhere] whitespace-pre-wrap"
          >
            {part.replace(/\n$/, "")}
            {streaming && last ? <StreamingCaret /> : null}
          </pre>
        ) : (
          <span key={i} className="whitespace-pre-wrap">
            {part}
            {streaming && last ? <StreamingCaret /> : null}
          </span>
        )
      })}
    </>
  )
}

const iconNode8: IconNode = [
  ["path", {"d":"M8.25 9h6.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"}],
  ["path", {"d":"M8.25 4.5 5.16 7.59a2 2 0 0 0 0 2.82l3.09 3.09"}],
]

const Undo2Icon: Icon = /* @__PURE__ */ createIcon("undo-2", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

export const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode9)

function Lane({
  lane,
  compare,
  best,
  winnerId,
  onPick,
  onUndo,
  onRetry,
  height,
}: {
  lane: AgentLane
  compare: boolean
  best: Map<string, number>
  winnerId?: string
  onPick?: (id: string) => void
  onUndo?: () => void
  onRetry?: (id: string) => void
  height: number | string
}) {
  const active = isActive(lane.status)
  const { ms } = useChatcnElapsed({
    running: active,
    startedAt: lane.startedAt,
    durationMs: lane.durationMs,
  })
  const time =
    ms !== undefined && (active ? ms >= 1000 : true)
      ? formatChatcnDuration(ms, { precise: !active })
      : undefined
  // Finished lanes open at the top so the answer reads from its first line.
  const stick = useChatcnStickToBottom({ anchor: false, threshold: 48, initial: active })
  const isWinner = winnerId === lane.id
  const decided = winnerId !== undefined
  const dimmed = decided && !isWinner
  const status: AgentLaneStatus = dimmed && lane.status === "done" ? "discarded" : lane.status
  const streaming = lane.status === "running" && typeof lane.output === "string"
  const titleId = React.useId()
  const monogram = (lane.monogram ?? lane.name.charAt(0)).slice(0, 2)

  return (
    <article
      aria-labelledby={titleId}
      data-slot="agent-lane"
      data-lane-status={status}
      data-winner={isWinner ? "" : undefined}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) flex min-w-0 snap-start flex-col overflow-hidden",
        "ease-(--chatcn-ease-standard) transition-[opacity,box-shadow] duration-200",
        isWinner ? "shadow-[0_0_0_2px_var(--chatcn-fg)]" : "shadow-(--chatcn-shadow-sm)",
        dimmed && "opacity-55",
        "forced-colors:outline-1 forced-colors:outline-solid",
      )}
      style={{ height }}
    >
      <header className="flex min-w-0 items-start gap-2.5 px-3 pt-3 pb-2.5">
        <span
          aria-hidden="true"
          className={cn(
            "rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] grid size-6 shrink-0 place-items-center font-mono font-medium",
            isWinner ? "bg-(color:--chatcn-fg) text-(color:--chatcn-bg)" : "bg-(color:--chatcn-fill) text-(color:--chatcn-fg)",
          )}
        >
          {monogram}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 id={titleId} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
            <span className="block truncate">{lane.name}</span>
          </h3>
          {lane.description ? (
            <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">{lane.description}</div>
          ) : null}
        </div>
        <div className="text-[0.75rem]/[1rem] flex shrink-0 items-center gap-1.5 pt-0.5">
          <LaneGlyph status={status} streaming={streaming} />
          <span
            aria-live="polite"
            className={cn(
              "font-medium",
              status === "failed" ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-muted)",
            )}
          >
            {isWinner ? "Chosen" : STATUS_LABEL[status]}
          </span>
          {time ? <span className="text-(color:--chatcn-fg-subtle) tabular-nums">{time}</span> : null}
        </div>
      </header>

      <div className="border-(color:--chatcn-border)/70 text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) grid h-8 min-w-0 shrink-0 items-center border-y px-3">
        <span
          key={typeof lane.step === "string" ? lane.step : status}
          className="ease-(--chatcn-ease-out) col-start-1 row-start-1 truncate transition-[opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
        >
          {lane.step ??
            (active ? "Working…" : lane.status === "failed" ? "Stopped with an error" : "Finished")}
        </span>
      </div>

      {compare && lane.metrics?.length ? (
        <dl
          data-slot="agent-lane-metrics"
          className="border-(color:--chatcn-border)/70 text-[0.8125rem]/[1.25rem] flex shrink-0 flex-col border-b px-3 py-2"
        >
          {lane.metrics.map((m) => {
            const isBest =
              m.score !== undefined && lane.status !== "failed" && best.get(m.label) === m.score
            return (
              <div key={m.label} className="flex h-7 items-center justify-between gap-3">
                <dt className="text-(color:--chatcn-fg-subtle) truncate">{m.label}</dt>
                <dd
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 tabular-nums",
                    isBest ? "text-(color:--chatcn-fg) font-medium" : "text-(color:--chatcn-fg-muted)",
                  )}
                >
                  {isBest ? (
                    <>
                      <CheckIcon aria-hidden="true" className="size-3" />
                      <span className="sr-only">Best: </span>
                    </>
                  ) : null}
                  {m.value}
                </dd>
              </div>
            )
          })}
        </dl>
      ) : null}

      <section
        ref={stick.scrollRef}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable output must be reachable by keyboard
        tabIndex={0}
        aria-label={`${lane.name} output`}
        className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) chatcn-scroll min-h-0 flex-1 overflow-y-auto px-3 py-3 leading-5 outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--chatcn-accent)]"
      >
        <div ref={stick.contentRef}>
          {lane.status === "spawning" && !lane.output ? (
            <div className="flex flex-col gap-2 pt-1" aria-hidden="true">
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-4/5" />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-3/5" />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-2/3" />
            </div>
          ) : typeof lane.output === "string" ? (
            <LaneText text={lane.output} streaming={streaming} />
          ) : (
            lane.output
          )}
          {lane.status === "failed" && lane.error ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) mt-3 flex items-start gap-2">
              <CircleXIcon
                aria-hidden="true"
                className="text-(color:--chatcn-red) mt-0.5 size-3.5 shrink-0"
              />
              <span className="text-pretty">{lane.error}</span>
            </p>
          ) : null}
        </div>
        <div ref={stick.spacerRef} />
      </section>

      <footer className="border-(color:--chatcn-border)/70 flex h-12 shrink-0 items-center gap-2 border-t px-3">
        {!compare && lane.metrics?.length ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 flex-1 truncate tabular-nums">
            {lane.metrics.slice(0, 3).map((m, i) => (
              <React.Fragment key={m.label}>
                {i > 0 ? <span aria-hidden="true"> · </span> : null}
                {m.value}
              </React.Fragment>
            ))}
          </span>
        ) : (
          <span className="flex-1" />
        )}
        {isWinner ? (
          onUndo ? (
            <Button size="sm" onClick={onUndo}>
              <Undo2Icon />
              Undo
            </Button>
          ) : null
        ) : lane.status === "failed" && onRetry && !decided ? (
          // A failed lane offers its retry in place of the pick it can no longer win.
          <Button
            size="sm"
            variant="outline"
            onClick={() => onRetry(lane.id)}
            aria-describedby={titleId}
            className="pointer-coarse:h-11"
          >
            <RotateCcwIcon />
            Retry
          </Button>
        ) : onPick && !decided ? (
          <Button
            size="sm"
            variant="outline"
            disabled={lane.status !== "done"}
            onClick={() => onPick(lane.id)}
            aria-describedby={titleId}
            className="pointer-coarse:h-11"
          >
            Use this one
          </Button>
        ) : null}
      </footer>
    </article>
  )
}

/**
 * Parallel agents side by side: two to four lanes, each with a monogram, status, the step it is
 * on and its streaming output. Compare lines up the metrics and marks the best value per row.
 * Use this one picks a winner; the others dim, and Undo takes it back.
 */
export function AgentLanes({
  lanes,
  title,
  winnerId,
  onPick,
  onUndoPick,
  onRetry,
  compare: compareProp,
  defaultCompare = false,
  onCompareChange,
  laneHeight = "26rem",
  className,
  ...props
}: AgentLanesProps) {
  const [compareState, setCompareState] = React.useState(defaultCompare)
  const compare = compareProp ?? compareState
  const setCompare = (next: boolean) => {
    if (compareProp === undefined) setCompareState(next)
    onCompareChange?.(next)
  }
  const best = React.useMemo(() => bestByRow(lanes), [lanes])
  const done = lanes.filter((l) => l.status === "done").length
  const running = lanes.filter((l) => isActive(l.status)).length
  const failed = lanes.filter((l) => l.status === "failed").length
  const hasMetrics = lanes.some((l) => l.metrics?.length)
  const headingId = React.useId()
  const cols = Math.min(4, Math.max(1, lanes.length))

  return (
    <section
      aria-labelledby={headingId}
      data-slot="agent-lanes"
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <header className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        <h2 id={headingId} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
          {title ?? `${lanes.length} agents in parallel`}
        </h2>
        <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) me-auto tabular-nums" aria-live="polite">
          {[
            running ? `${running} running` : null,
            done ? `${done} done` : null,
            failed ? `${failed} failed` : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {hasMetrics ? (
          <Button
            size="sm"
            aria-pressed={compare}
            onClick={() => setCompare(!compare)}
            className={cn(compare && "bg-(color:--chatcn-fill) text-(color:--chatcn-fg)")}
          >
            <Columns3Icon />
            Compare
          </Button>
        ) : null}
      </header>

      <div
        data-slot="agent-lanes-grid"
        className="chatcn-scroll relative -mx-1 grid snap-x snap-mandatory auto-cols-[minmax(17rem,1fr)] grid-flow-col gap-2 overflow-x-auto px-1 pb-1"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(17rem, 1fr))` }}
      >
        {lanes.map((lane) => (
          <Lane
            key={lane.id}
            lane={lane}
            compare={compare}
            best={best}
            winnerId={winnerId}
            onPick={onPick}
            onUndo={onUndoPick}
            onRetry={onRetry}
            height={laneHeight}
          />
        ))}
      </div>
    </section>
  )
}

export default AgentLanes
