"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-computer-view")) {
  const style = document.createElement("style")
  style.id = "chatcn-computer-view"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ComputerActionKind = "click" | "type" | "scroll" | "navigate" | "key" | "wait" | "drag"

export interface ComputerAction {
  kind: ComputerActionKind
  /** What the agent does, as a short verb phrase: "Click Sign in", "Type dev@harborgoods.co". */
  label: string
  /** Point on the screen, 0 to 1 from the top left. The cursor glides there. */
  x?: number
  y?: number
}

export interface ComputerFrame {
  id: string
  /** Address shown in the bar. */
  url?: string
  /** What the screen shows: an `<img>`, a canvas, or HTML. Size it to fill its box. */
  screen: React.ReactNode
  /** Smaller stand-in for the thumbnail strip. Defaults to `screen`. */
  thumbnail?: React.ReactNode
  /** The action taken on this frame. Drives the cursor, the label and the click ring. */
  action?: ComputerAction
  /** Ms since the session started. Places the frame on the timeline. */
  at?: number
}

/**
 * - `connecting`: no picture yet.
 * - `live`: the agent drives and frames arrive.
 * - `paused`: the agent waits for you, usually at a sign-in or a hard block.
 * - `user`: you drive. Frames stop; the agent's cursor hides.
 * - `ended`: the run finished. The timeline replays it.
 * - `error`: the connection dropped.
 */
export type ComputerViewStatus = "connecting" | "live" | "paused" | "user" | "ended" | "error"

export interface ComputerViewProps extends Omit<React.ComponentProps<"section">, "title"> {
  frames: ComputerFrame[]
  status: ComputerViewStatus
  /** Accessible name. Default "Agent browser". */
  label?: string
  /** Why the agent paused, shown over the screen in `paused`. */
  pausedReason?: React.ReactNode
  /** Error details and how to fix it, shown in `error`. */
  errorText?: React.ReactNode
  onTakeOver?: () => void
  onHandBack?: () => void
  onReconnect?: () => void
  /** Controlled playhead. */
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  /** How long replay holds each frame, in ms. Default 1400. */
  frameDurationMs?: number
  /** Show the replay controls, timeline and thumbnails. Default true. */
  showScrubber?: boolean
  /** Show the thumbnail strip under the timeline. Default true. */
  showThumbnails?: boolean
  /** Screen aspect ratio. Default 16 / 10. */
  aspectRatio?: number
  /** Replace the screen with your own element, such as a live `<iframe>`. */
  children?: React.ReactNode
}

/**
 * Playhead for a recorded or live agent session: a list of frames (screenshots, steps) and the
 * one on screen.
 *
 * - Live: the playhead follows the newest frame as frames arrive. Seeking back stops following;
 *   `goLive()`, or playing up to the newest frame, follows again.
 * - Replay: `play()` steps through frames, holding each for its duration, and stops on the last.
 *   Playing from the last frame starts over.
 * - Controlled (`index` plus `onIndexChange`) or uncontrolled (`defaultIndex`).
 */

interface UseChatcnRunReplayOptions {
  /** Number of frames so far. */
  count: number
  /** The session is still running and new frames may arrive. */
  live?: boolean
  /** How long playback holds each frame, in ms. A number, or one per frame. Default 1400. */
  durationMs?: number | ((index: number) => number)
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
}

interface ChatcnRunReplay {
  index: number
  playing: boolean
  /** Live and showing the newest frame. */
  following: boolean
  atStart: boolean
  atEnd: boolean
  play: () => void
  pause: () => void
  toggle: () => void
  seek: (index: number) => void
  next: () => void
  prev: () => void
  /** Jump to the newest frame and follow again. */
  goLive: () => void
}

const clamp = (value: number, count: number) => Math.max(0, Math.min(count - 1, value))

function useChatcnRunReplay({
  count,
  live = false,
  durationMs = 1400,
  index: indexProp,
  defaultIndex,
  onIndexChange,
}: UseChatcnRunReplayOptions): ChatcnRunReplay {
  const last = Math.max(0, count - 1)
  const [indexState, setIndexState] = React.useState(defaultIndex ?? (live ? last : 0))
  const [following, setFollowing] = React.useState(live)
  const [playing, setPlaying] = React.useState(false)
  const raw = indexProp ?? indexState
  const index = count === 0 ? 0 : clamp(raw, count)

  const onChange = React.useRef(onIndexChange)
  onChange.current = onIndexChange
  const set = React.useCallback(
    (next: number) => {
      if (indexProp === undefined) setIndexState(next)
      onChange.current?.(next)
    },
    [indexProp],
  )

  // Following: new frames move the playhead with them.
  React.useEffect(() => {
    if (live && following && count > 0 && index !== last) set(last)
  }, [live, following, count, index, last, set])

  // A session that ends stops following, so the replay opens on the last frame it showed. One that
  // comes back (a reconnect after an error) follows the newest frame again.
  React.useEffect(() => {
    setFollowing(live)
  }, [live])

  const durationFor = React.useRef(durationMs)
  durationFor.current = durationMs

  React.useEffect(() => {
    if (!playing) return
    if (index >= last) {
      setPlaying(false)
      if (live) setFollowing(true)
      return
    }
    const d = durationFor.current
    const wait = typeof d === "function" ? d(index) : d
    const id = window.setTimeout(() => set(index + 1), wait)
    return () => window.clearTimeout(id)
  }, [playing, index, last, live, set])

  const seek = React.useCallback(
    (next: number) => {
      const target = clamp(next, count)
      set(target)
      if (live) setFollowing(target === last)
    },
    [count, last, live, set],
  )

  const play = React.useCallback(() => {
    if (count < 2) return
    if (index >= last) {
      set(0)
      if (live) setFollowing(false)
    }
    setPlaying(true)
  }, [count, index, last, live, set])

  const pause = React.useCallback(() => setPlaying(false), [])
  // Stable callbacks, so memoized thumbnails and controls do not re-render on every frame.
  const toggle = React.useCallback(() => (playing ? pause() : play()), [playing, pause, play])
  const seekStop = React.useCallback(
    (next: number) => {
      setPlaying(false)
      seek(next)
    },
    [seek],
  )
  const next = React.useCallback(() => seekStop(index + 1), [seekStop, index])
  const prev = React.useCallback(() => seekStop(index - 1), [seekStop, index])
  const goLive = React.useCallback(() => {
    setPlaying(false)
    setFollowing(true)
    set(last)
  }, [set, last])

  return {
    index,
    playing,
    following: live && following,
    atStart: index === 0,
    atEnd: index >= last,
    play,
    pause,
    toggle,
    seek: seekStop,
    next,
    prev,
    goLive,
  }
}

/** The last known pointer position at or before `index`, so the cursor rests between actions. */
function pointAt(frames: ComputerFrame[], index: number) {
  for (let i = index; i >= 0; i--) {
    const a = frames[i]?.action
    if (a && a.x !== undefined && a.y !== undefined) return { x: a.x, y: a.y }
  }
  return undefined
}

function reducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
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
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode)

/**
 * Host in ink, path in gray, the way browsers draw it. The host never gives way to the path: the
 * path truncates first, so the bar always says which site the agent is on.
 */
function Address({ url }: { url: string }) {
  const bare = url.replace(/^[a-z]+:\/\//i, "")
  const cut = bare.search(/[/?#]/)
  const host = cut === -1 ? bare : bare.slice(0, cut)
  const rest = cut === -1 ? "" : bare.slice(cut)
  return (
    <span className="flex min-w-0" dir="ltr" title={url}>
      <span className="text-(color:--chatcn-fg) max-w-full shrink-0 truncate">{host}</span>
      {rest ? <span className="min-w-0 truncate">{rest}</span> : null}
    </span>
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
  ["path", {"d":"M6.25 14.5V8.25A1.75 1.75 0 0 1 8 6.5a1.75 1.75 0 0 1 1.75 1.75v3.25"}],
  ["path", {"d":"M9.75 11V6a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 13.25 6v5"}],
  ["path", {"d":"M13.25 11V7A1.75 1.75 0 0 1 15 5.25 1.75 1.75 0 0 1 16.75 7v4.5"}],
  ["path", {"d":"M16.75 12v-2a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 20.25 10v6.75a4.5 4.5 0 0 1-4.5 4.5H10.1a3 3 0 0 1-2.25-1.01l-4.32-4.89a1.25 1.25 0 0 1-.2-1.33l.02-.06a1.25 1.25 0 0 1 1.91-.48l.99.77"}],
]

const HandIcon: Icon = /* @__PURE__ */ createIcon("hand", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M5.75 3.5h12.5a3 3 0 0 1 3 3v6.75a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 20.25h8"}],
  ["path", {"d":"m10.1 7.35 4.5 1.8a.75.75 0 0 1 0 1.4l-1.6.65a.75.75 0 0 0-.4.4l-.65 1.6a.75.75 0 0 1-1.4 0l-1.8-4.5a.75.75 0 0 1 1.35-1.35"}],
]

const ComputerUseIcon: Icon = /* @__PURE__ */ createIcon("computer-use", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Screen layers
 * -----------------------------------------------------------------------------------------------*/

/** Box that scales its content: screens sized in `cqw` units shrink cleanly into thumbnails. */
function ScreenBox({
  children,
  className,
  style,
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      className={cn(
        "bg-(color:--chatcn-bg) [container-type:size] absolute inset-0 overflow-hidden",
        className,
      )}
      style={style}
    >
      {children}
    </div>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"m7.23 5.6 9.96 4.02a1.25 1.25 0 0 1 .02 2.31l-3.24 1.37a1.25 1.25 0 0 0-.67.67l-1.37 3.24a1.25 1.25 0 0 1-2.31-.02L5.6 7.23A1.25 1.25 0 0 1 7.23 5.6"}],
]

const MousePointer2Icon: Icon = /* @__PURE__ */ createIcon("mouse-pointer-2", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M5.5 5h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3"}],
  ["path", {"d":"M6.5 9.25h.01"}],
  ["path", {"d":"M6.5 12.25h.01"}],
  ["path", {"d":"M10.17 9.25h.01"}],
  ["path", {"d":"M10.17 12.25h.01"}],
  ["path", {"d":"M13.83 9.25h.01"}],
  ["path", {"d":"M13.83 12.25h.01"}],
  ["path", {"d":"M17.5 9.25h.01"}],
  ["path", {"d":"M17.5 12.25h.01"}],
  ["path", {"d":"M8 15.5h8"}],
]

const KeyboardIcon: Icon = /* @__PURE__ */ createIcon("keyboard", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"m5.5 12.5 4.73 4.73a2.5 2.5 0 0 0 3.54 0l4.73-4.73"}],
  ["path", {"d":"M12 5v9"}],
]

const ArrowDownIcon: Icon = /* @__PURE__ */ createIcon("arrow-down", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12.72 3.8a11.9 11.9 0 0 1 0 16.4 1 1 0 0 1-1.44 0 11.9 11.9 0 0 1 0-16.4 1 1 0 0 1 1.44 0"}],
  ["path", {"d":"M3 12h2.25"}],
  ["path", {"d":"M10.75 12h2.5"}],
  ["path", {"d":"M18.75 12H21"}],
]

const GlobeIcon: Icon = /* @__PURE__ */ createIcon("globe", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M17.75 9H18a3 3 0 1 0-3-3v6.25"}],
  ["path", {"d":"M15 17.75V18a3 3 0 1 0 3-3h-6.25"}],
  ["path", {"d":"M6.25 15H6a3 3 0 1 0 3 3v-6.25"}],
  ["path", {"d":"M9 6.25V6a3 3 0 1 0-3 3h6.25"}],
]

const CommandIcon: Icon = /* @__PURE__ */ createIcon("command", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M5.5 2.75h13"}],
  ["path", {"d":"M5.5 21.25h13"}],
  ["path", {"d":"M7.25 5.75v.46a2.5 2.5 0 0 0 .73 1.77l8.04 8.04a2.5 2.5 0 0 1 .73 1.77v.46"}],
  ["path", {"d":"M16.75 5.75v.46a2.5 2.5 0 0 1-.73 1.77l-1.9 1.9"}],
  ["path", {"d":"m9.88 14.12-1.9 1.9a2.5 2.5 0 0 0-.73 1.77v.46"}],
]

const HourglassIcon: Icon = /* @__PURE__ */ createIcon("hourglass", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"m15 5.5-1.94-1.94a1.5 1.5 0 0 0-2.12 0L9 5.5"}],
  ["path", {"d":"m9 18.5 1.94 1.94a1.5 1.5 0 0 0 2.12 0L15 18.5"}],
  ["path", {"d":"m5.5 9-1.94 1.94a1.5 1.5 0 0 0 0 2.12L5.5 15"}],
  ["path", {"d":"m18.5 15 1.94-1.94a1.5 1.5 0 0 0 0-2.12L18.5 9"}],
  ["path", {"d":"M12 6.75v10.5"}],
  ["path", {"d":"M6.75 12H9"}],
  ["path", {"d":"M15 12h2.25"}],
]

const MoveIcon: Icon = /* @__PURE__ */ createIcon("move", iconNode10)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function actionIcon(kind: ComputerActionKind) {
  switch (kind) {
    case "click":
      return <MousePointer2Icon />
    case "type":
      return <KeyboardIcon />
    case "scroll":
      return <ArrowDownIcon />
    case "navigate":
      return <GlobeIcon />
    case "key":
      return <CommandIcon />
    case "wait":
      return <HourglassIcon />
    case "drag":
      return <MoveIcon />
  }
}

/** Cursor, action label and click ring. Moves with transform only, 450 ms in-out. */
function Pointer({
  frame,
  point,
  visible,
}: {
  frame: ComputerFrame | undefined
  point: { x: number; y: number } | undefined
  visible: boolean
}) {
  const ring = React.useRef<HTMLSpanElement>(null)
  const action = frame?.action
  const clickHere =
    action && (action.kind === "click" || action.kind === "drag") && action.x !== undefined

  React.useEffect(() => {
    const el = ring.current
    if (!clickHere || !el || typeof el.animate !== "function" || reducedMotion()) return
    // Plays once the cursor has mostly arrived, so the ring marks the moment of the click.
    const animation = el.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0.55 },
        { transform: "translate(-50%, -50%) scale(1.6)", opacity: 0 },
      ],
      { duration: 520, delay: 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "both" },
    )
    return () => animation.cancel()
  }, [clickHere, frame?.id])

  if (!point) return null
  const flipX = point.x > 0.7
  const flipY = point.y > 0.86

  return (
    <div
      aria-hidden="true"
      data-slot="computer-view-pointer"
      className={cn(
        // Screens are pictures, not mirrored in RTL, so the pointer uses physical coordinates.
        "pointer-events-none absolute top-0 left-0 z-10",
        "ease-(--chatcn-ease-in-out) transition-[transform,opacity] duration-450 motion-reduce:transition-opacity",
        visible ? "opacity-100" : "opacity-0",
      )}
      style={{ transform: `translate(calc(${point.x} * 100cqw), calc(${point.y} * 100cqh))` }}
    >
      <span
        key={`ring-${frame?.id}`}
        ref={ring}
        className="border-(color:--chatcn-fg) absolute top-0 left-0 size-10 rounded-full border-2 opacity-0"
      />
      <MousePointer2Icon
        strokeWidth={1.5}
        className="fill-(color:--chatcn-fg) text-(color:--chatcn-bg) absolute -top-[3px] -left-[3px] size-5 drop-shadow-[0_1px_1px_var(--chatcn-alpha-500)]"
      />
      {action && visible ? (
        <span
          key={frame?.id}
          data-slot="computer-view-action"
          className={cn(
            "bg-(color:--chatcn-fg) text-(color:--chatcn-bg) text-[0.75rem]/[1rem] rounded-(--chatcn-radius-sm) shadow-(--chatcn-shadow-md) absolute flex h-6 items-center gap-1.5 px-2 font-medium whitespace-nowrap [&_svg]:size-3",
            "ease-(--chatcn-ease-out) transition-opacity delay-300 duration-150 motion-reduce:delay-0 starting:opacity-0",
            flipX ? "right-3" : "left-4",
            flipY ? "bottom-3" : "top-5",
          )}
        >
          {actionIcon(action.kind)}
          <span className="max-w-56 truncate">{action.label}</span>
        </span>
      ) : null}
    </div>
  )
}

const iconNode11: IconNode = [
  ["path", {"d":"M8.5 5v14"}],
  ["path", {"d":"M15.5 5v14"}],
]

const PauseIcon: Icon = /* @__PURE__ */ createIcon("pause", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode12)

const iconNode13: IconNode = [
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode13)

const iconNode14: IconNode = [
  ["path", {"d":"m16.43 6.68-5.41 3.42a2.25 2.25 0 0 0 0 3.8l5.41 3.42a2 2 0 0 0 3.07-1.7V8.38a2 2 0 0 0-3.07-1.7"}],
  ["path", {"d":"M4.5 5v14"}],
]

const SkipBackIcon: Icon = /* @__PURE__ */ createIcon("skip-back", iconNode14)

const iconNode15: IconNode = [
  ["path", {"d":"m7.57 6.68 5.41 3.42a2.25 2.25 0 0 1 0 3.8l-5.41 3.42a2 2 0 0 1-3.07-1.7V8.38a2 2 0 0 1 3.07-1.7"}],
  ["path", {"d":"M19.5 5v14"}],
]

const SkipForwardIcon: Icon = /* @__PURE__ */ createIcon("skip-forward", iconNode15)

function clock(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

/* -------------------------------------------------------------------------------------------------
 * Timeline
 * -----------------------------------------------------------------------------------------------*/

function Timeline({
  frames,
  index,
  playing,
  onSeek,
  onToggle,
}: {
  frames: ComputerFrame[]
  index: number
  playing: boolean
  onSeek: (index: number) => void
  onToggle: () => void
}) {
  const track = React.useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = React.useState(false)
  const [hover, setHover] = React.useState<number>()
  const count = frames.length
  const total = frames[count - 1]?.at
  const timed = total !== undefined && total > 0 && frames.every((f) => f.at !== undefined)
  const pos = (i: number) =>
    count < 2 ? 0 : timed ? (frames[i]?.at ?? 0) / (total as number) : i / (count - 1)

  const nearest = (clientX: number) => {
    const rect = track.current?.getBoundingClientRect()
    if (!rect || count === 0) return 0
    const rtl = getComputedStyle(track.current as HTMLElement).direction === "rtl"
    let p = (clientX - rect.left) / rect.width
    if (rtl) p = 1 - p
    let best = 0
    let dist = Number.POSITIVE_INFINITY
    for (let i = 0; i < count; i++) {
      const d = Math.abs(pos(i) - p)
      if (d < dist) {
        dist = d
        best = i
      }
    }
    return best
  }

  const current = frames[index]
  const p = pos(index)

  return (
    <div
      ref={track}
      role="slider"
      tabIndex={0}
      aria-label="Replay position"
      aria-valuemin={1}
      aria-valuemax={Math.max(1, count)}
      aria-valuenow={index + 1}
      aria-valuetext={`Step ${index + 1} of ${count}${current?.action ? `: ${current.action.label}` : ""}`}
      data-slot="computer-view-timeline"
      onKeyDown={(event) => {
        const map: Record<string, number> = {
          ArrowRight: index + 1,
          ArrowUp: index + 1,
          ArrowLeft: index - 1,
          ArrowDown: index - 1,
          Home: 0,
          End: count - 1,
          PageUp: index + 5,
          PageDown: index - 5,
        }
        if (event.key === " " || event.key === "k") {
          event.preventDefault()
          onToggle()
          return
        }
        let target = map[event.key]
        if (target === undefined) return
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
        if (rtl && (event.key === "ArrowRight" || event.key === "ArrowLeft"))
          target = event.key === "ArrowRight" ? index - 1 : index + 1
        event.preventDefault()
        onSeek(Math.max(0, Math.min(count - 1, target)))
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        setDragging(true)
        onSeek(nearest(event.clientX))
      }}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse") setHover(nearest(event.clientX))
        if (dragging) onSeek(nearest(event.clientX))
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={() => setHover(undefined)}
      className={cn(
        "group/timeline rounded-(--chatcn-radius-sm) relative h-8 cursor-pointer touch-none outline-none select-none",
        "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:outline-offset-2",
        "pointer-coarse:h-11",
      )}
    >
      {/* Track and fill */}
      <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 overflow-hidden rounded-full">
        <div className="bg-(color:--chatcn-alpha-400) absolute inset-0" />
        <div
          className={cn(
            "bg-(color:--chatcn-accent) absolute inset-0 origin-left rtl:origin-right",
            !dragging && !playing && "ease-(--chatcn-ease-out) transition-transform duration-200",
            playing && "ease-(--chatcn-ease-out) transition-transform duration-300",
            "motion-reduce:transition-none",
          )}
          style={{ transform: `scaleX(${p})` }}
        />
      </div>

      {/* One tick per frame. Past ticks are ink, future ticks are faint. */}
      {frames.map((frame, i) => (
        <span
          key={frame.id}
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 h-2 w-px -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
            i <= index ? "bg-(color:--chatcn-fg)" : "bg-(color:--chatcn-fg-faint)",
            i === hover && i !== index && "bg-(color:--chatcn-fg) h-3",
          )}
          style={{ insetInlineStart: `${pos(i) * 100}%` }}
        />
      ))}

      {/* Playhead: a 2 px bar riding a full-width layer, so it moves by transform alone. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 [--chatcn-dir:1] rtl:[--chatcn-dir:-1]",
          !dragging && "ease-(--chatcn-ease-out) transition-transform duration-200",
          playing && "duration-300",
          "motion-reduce:transition-none",
        )}
        style={{ transform: `translateX(calc(${p} * 100% * var(--chatcn-dir, 1)))` }}
      >
        <span className="bg-(color:--chatcn-fg) ring-(color:--chatcn-card) absolute start-0 top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 rtl:translate-x-1/2" />
      </div>

      {/* Hover label: which step is under the pointer. */}
      {hover !== undefined && !dragging && frames[hover] ? (
        <span
          aria-hidden="true"
          className="bg-(color:--chatcn-fg) text-(color:--chatcn-bg) text-[0.75rem]/[1rem] rounded-(--chatcn-radius-sm) shadow-(--chatcn-shadow-md) pointer-events-none absolute bottom-full z-10 mb-1 flex h-6 -translate-x-1/2 items-center gap-1.5 px-2 font-medium whitespace-nowrap rtl:translate-x-1/2"
          style={{ insetInlineStart: `${pos(hover) * 100}%` }}
        >
          <span className="tabular-nums opacity-60">{hover + 1}</span>
          {frames[hover]?.action?.label ?? frames[hover]?.url ?? "Frame"}
        </span>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Thumbnails
 * -----------------------------------------------------------------------------------------------*/

const Thumb = React.memo(function Thumb({
  frame,
  index,
  selected,
  onSelect,
}: {
  frame: ComputerFrame
  index: number
  selected: boolean
  onSelect: (index: number) => void
}) {
  return (
    <button
      type="button"
      data-slot="computer-view-thumb"
      data-selected={selected ? "" : undefined}
      aria-current={selected ? "step" : undefined}
      onClick={() => onSelect(index)}
      className="group/thumb chatcn-focus rounded-(--chatcn-radius-md) flex w-28 shrink-0 flex-col gap-1.5 p-0.5 text-start"
    >
      <span
        className={cn(
          "rounded-(--chatcn-radius-sm) relative block aspect-[16/10] w-full overflow-hidden",
          "shadow-(--chatcn-shadow-border) ease-(--chatcn-ease-standard) transition-shadow duration-150",
          selected
            ? "shadow-[0_0_0_2px_var(--chatcn-fg)]"
            : "group-hover/thumb:shadow-[0_0_0_1px_var(--chatcn-border-strong)]",
        )}
      >
        <ScreenBox className="pointer-events-none">{frame.thumbnail ?? frame.screen}</ScreenBox>
      </span>
      <span className="text-[0.75rem]/[1rem] flex min-w-0 items-baseline gap-1.5 px-0.5">
        {/* The visible text is the name, so speech input users can say what they see. */}
        <span className="text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
          <span className="sr-only">Step </span>
          {index + 1}
        </span>
        <span className={cn("truncate", selected ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-muted)")}>
          {frame.action?.label ?? frame.url ?? "Frame"}
        </span>
      </span>
    </button>
  )
})

/* -------------------------------------------------------------------------------------------------
 * ComputerView
 * -----------------------------------------------------------------------------------------------*/

/**
 * The agent's screen: a live view with a cursor that glides to each action point, a label for
 * what it is doing ("Click Sign in"), a click ring, take over and hand back, and after the run a
 * replay scrubber with a timeline and step thumbnails. Works with any list of frames: real
 * screenshots, an `<iframe>` through `children`, or scripted HTML screens.
 */
export function ComputerView({
  frames,
  status,
  label = "Agent browser",
  pausedReason,
  errorText,
  onTakeOver,
  onHandBack,
  onReconnect,
  index: indexProp,
  defaultIndex,
  onIndexChange,
  frameDurationMs = 1400,
  showScrubber = true,
  showThumbnails = true,
  aspectRatio = 16 / 10,
  children,
  className,
  ...props
}: ComputerViewProps) {
  const live =
    status === "live" || status === "paused" || status === "user" || status === "connecting"
  const replay = useChatcnRunReplay({
    count: frames.length,
    live,
    durationMs: frameDurationMs,
    index: indexProp,
    defaultIndex,
    onIndexChange,
  })
  const { index } = replay
  const frame = frames[index]
  const point = pointAt(frames, index)

  // Crossfade: the previous frame stays underneath while the new one fades in over it. Derived
  // during render, so the frame underneath is always the one that was just on screen.
  const [shown, setShown] = React.useState<{ cur?: string; prev?: string }>({ cur: frame?.id })
  if (frame?.id !== shown.cur) setShown({ cur: frame?.id, prev: shown.cur })
  const prev = frames.find((f) => f.id === shown.prev)

  // Keep the selected thumbnail in view without scrolling the page.
  const strip = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = strip.current
    const thumb = el?.querySelector<HTMLElement>("[data-slot=computer-view-thumb][data-selected]")
    if (!el || !thumb) return
    const left = thumb.offsetLeft - el.offsetLeft
    const right = left + thumb.offsetWidth
    if (left < el.scrollLeft || right > el.scrollLeft + el.clientWidth) {
      el.scrollTo({
        left: left - el.clientWidth / 2 + thumb.offsetWidth / 2,
        behavior: reducedMotion() ? "auto" : "smooth",
      })
    }
  }, [index])

  const scrubberShown = showScrubber && frames.length > 0
  const select = React.useCallback((i: number) => replay.seek(i), [replay.seek])
  const total = frames[frames.length - 1]?.at
  const viewingPast = live && !replay.following && frames.length > 0
  const cursorVisible = status !== "user" && status !== "connecting" && status !== "error"
  const statusText =
    status === "connecting"
      ? "Connecting"
      : status === "live"
        ? viewingPast
          ? "Viewing earlier step"
          : "Live"
        : status === "paused"
          ? "Waiting for you"
          : status === "user"
            ? "You are in control"
            : status === "ended"
              ? "Replay"
              : "Disconnected"

  return (
    <section
      aria-label={label}
      data-slot="computer-view"
      data-status={status}
      className={cn(
        "rounded-(--chatcn-radius-xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-md) flex min-w-0 flex-col overflow-hidden",
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      {/* Address bar */}
      <div className="flex h-11 min-w-0 items-center gap-2 px-2">
        <div className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex h-7 min-w-0 flex-1 items-center gap-2 px-2.5">
          <LockIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0" />
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) grid min-w-0 flex-1 font-mono">
            <span
              key={frame?.url ?? "blank"}
              className="col-start-1 row-start-1 flex min-w-0 transition-opacity duration-150 starting:opacity-0"
            >
              {frame?.url ? (
                <Address url={frame.url} />
              ) : (
                <span className="truncate">
                  {status === "connecting" ? "Starting the browser…" : "about:blank"}
                </span>
              )}
            </span>
          </span>
        </div>
        <span
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) flex shrink-0 items-center gap-1.5 px-1.5 font-medium"
          aria-live="polite"
        >
          {status === "live" && !viewingPast ? (
            <span aria-hidden="true" className="bg-(color:--chatcn-fg) size-1.5 rounded-full" />
          ) : status === "connecting" ? (
            <Spinner />
          ) : null}
          <span className="max-sm:sr-only">{statusText}</span>
        </span>
        {viewingPast ? (
          <Button size="xs" variant="subtle" onClick={replay.goLive}>
            Back to live
          </Button>
        ) : null}
        {(status === "live" || status === "paused") && onTakeOver ? (
          <Button
            size="sm"
            variant={status === "paused" ? "solid" : "outline"}
            onClick={onTakeOver}
            className="pointer-coarse:h-11"
          >
            <HandIcon />
            Take over
          </Button>
        ) : status === "user" && onHandBack ? (
          <Button size="sm" variant="solid" onClick={onHandBack} className="pointer-coarse:h-11">
            <ComputerUseIcon />
            Hand back
          </Button>
        ) : null}
      </div>

      {/* Screen */}
      <div
        data-slot="computer-view-screen"
        className="bg-(color:--chatcn-inset) [container-type:size] relative w-full overflow-hidden"
        style={{ aspectRatio }}
      >
        {children ? (
          <div className="absolute inset-0">{children}</div>
        ) : (
          <>
            {prev && prev.id !== frame?.id ? (
              <ScreenBox key={`prev-${prev.id}`}>{prev.screen}</ScreenBox>
            ) : null}
            {frame ? (
              <ScreenBox
                key={frame.id}
                className="ease-(--chatcn-ease-out) transition-opacity duration-200 starting:opacity-0"
              >
                {frame.screen}
              </ScreenBox>
            ) : null}
          </>
        )}

        <Pointer frame={frame} point={point} visible={cursorVisible} />

        {/* User in control: an inset ink ring, and the agent's cursor is gone. */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-20 shadow-[inset_0_0_0_2px_var(--chatcn-fg)]",
            "transition-opacity duration-200",
            // Last row of the frame: follow its bottom corners so the ring is not clipped.
            !scrubberShown && "rounded-b-(--chatcn-radius-xl)",
            status === "user" ? "opacity-100" : "opacity-0",
          )}
        />
        {status === "user" ? (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center">
            <span className="bg-(color:--chatcn-fg) text-(color:--chatcn-bg) text-[0.75rem]/[1rem] shadow-(--chatcn-shadow-md) flex h-7 items-center gap-1.5 rounded-full px-3 font-medium transition-opacity duration-200 starting:opacity-0">
              <MousePointer2Icon aria-hidden="true" className="size-3.5" />
              You are in control. Screenshots are paused.
            </span>
          </div>
        ) : null}

        {status === "paused" ? (
          <div className="absolute inset-0 z-20 flex items-end justify-center p-4 transition-opacity duration-200 starting:opacity-0">
            <div className="bg-(color:--chatcn-bg)/55 absolute inset-0" aria-hidden="true" />
            <div className="bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-lg) rounded-(--chatcn-radius-lg) relative flex max-w-sm items-start gap-3 p-4">
              <PauseIcon aria-hidden="true" className="text-(color:--chatcn-fg) mt-0.5 size-4 shrink-0" />
              <div className="flex min-w-0 flex-col gap-3">
                <div className="flex flex-col gap-0.5">
                  <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] font-medium">The agent needs you</p>
                  <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">
                    {pausedReason ??
                      "Take over to finish this step. The agent waits until you hand back."}
                  </p>
                </div>
                {onTakeOver ? (
                  <div>
                    <Button size="sm" variant="solid" onClick={onTakeOver}>
                      <HandIcon />
                      Take over
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {status === "connecting" && frames.length === 0 ? (
          <div className="text-(color:--chatcn-fg-subtle) text-[0.8125rem]/[1.25rem] absolute inset-0 flex flex-col items-center justify-center gap-2.5">
            <Spinner className="size-4" />
            Connecting to the browser…
          </div>
        ) : null}

        {status === "error" ? (
          <div className="bg-(color:--chatcn-inset)/90 absolute inset-0 z-20 flex flex-col items-center justify-center gap-1 p-6 text-center">
            <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red) mb-2 size-5" />
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] font-medium">Lost the connection to the browser</p>
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) max-w-80 text-pretty">
              {errorText ?? "Check that the sandbox is still running, then reconnect."}
            </p>
            {onReconnect ? (
              <Button size="sm" variant="outline" onClick={onReconnect} className="mt-3">
                Reconnect
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Scrubber */}
      {scrubberShown ? (
        <div className="border-(color:--chatcn-border)/70 flex flex-col gap-1 border-t px-2 pt-1.5 pb-2.5">
          <div className="flex min-w-0 items-center gap-0.5">
            <Button
              size="icon-sm"
              aria-label={replay.playing ? "Pause replay" : "Play replay"}
              disabled={frames.length < 2 || status === "user"}
              onClick={replay.toggle}
              className="relative pointer-coarse:size-11"
            >
              <PauseIcon
                className={cn(
                  "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                  replay.playing ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
                )}
              />
              <PlayIcon
                className={cn(
                  "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                  replay.playing ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
                )}
              />
            </Button>
            <Button
              size="icon-sm"
              aria-label="Previous step"
              disabled={replay.atStart}
              onClick={replay.prev}
              className="pointer-coarse:size-11"
            >
              <SkipBackIcon className="rtl:-scale-x-100" />
            </Button>
            <Button
              size="icon-sm"
              aria-label="Next step"
              disabled={replay.atEnd}
              onClick={replay.next}
              className="pointer-coarse:size-11"
            >
              <SkipForwardIcon className="rtl:-scale-x-100" />
            </Button>
            <p className="text-[0.8125rem]/[1.25rem] ms-1.5 flex min-w-0 flex-1 items-baseline gap-2">
              <span className="text-(color:--chatcn-fg) shrink-0 font-medium tabular-nums">
                Step {index + 1}
                <span className="text-(color:--chatcn-fg-subtle) font-normal"> of {frames.length}</span>
              </span>
              {frame?.action ? (
                <span className="text-(color:--chatcn-fg-muted) truncate">{frame.action.label}</span>
              ) : null}
            </p>
            {total !== undefined && frame?.at !== undefined ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 pe-1.5 tabular-nums">
                {clock(frame.at)} / {clock(total)}
              </span>
            ) : null}
          </div>
          <div className="px-2">
            <Timeline
              frames={frames}
              index={index}
              playing={replay.playing}
              onSeek={replay.seek}
              onToggle={replay.toggle}
            />
          </div>
          {showThumbnails ? (
            <div
              ref={strip}
              data-slot="computer-view-thumbs"
              className="chatcn-scroll -mx-0.5 flex gap-1.5 overflow-x-auto px-1.5 pt-1 pb-0.5"
            >
              {frames.map((f, i) => (
                <Thumb key={f.id} frame={f} index={i} selected={i === index} onSelect={select} />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

export default ComputerView
