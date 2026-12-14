"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-audio-player")) {
  const style = document.createElement("style")
  style.id = "chatcn-audio-player"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

const DEFAULT_RATES = [0.75, 1, 1.25, 1.5, 2]

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type AudioPlayerStatus = "loading" | "ready" | "buffering" | "error"

export interface AudioPlayerProps
  extends Omit<React.ComponentProps<"div">, "title" | "onError" | "onEnded"> {
  /** Audio URL. Plays through an internal `<audio>`. Omit it and drive the player yourself. */
  src?: string
  /** One line above the track, for example the first words of the message. */
  title?: React.ReactNode
  /** Quiet detail next to the title, for example the voice name. */
  meta?: React.ReactNode
  /** `default` is a self-contained player. `compact` is a mini player for message actions. */
  variant?: "default" | "compact"
  playing?: boolean
  defaultPlaying?: boolean
  onPlayingChange?: (playing: boolean) => void
  /** Position in seconds. Controlled; pair with `onSeek`. */
  currentTime?: number
  /** Called with the new position in seconds when the user scrubs, skips or uses the keys. */
  onSeek?: (seconds: number) => void
  /** Length in seconds. Read from the file when `src` is set. */
  duration?: number
  playbackRate?: number
  defaultPlaybackRate?: number
  onPlaybackRateChange?: (rate: number) => void
  /** Speeds offered in the menu. Default 0.75, 1, 1.25, 1.5 and 2. */
  rates?: number[]
  /**
   * `loading` while speech is generated or the file loads, `buffering` while playback stalls,
   * `error` when it failed. Derived from the audio element when `src` is set.
   */
  status?: AudioPlayerStatus
  /** Shown on `error`. Say how to fix it. */
  errorText?: React.ReactNode
  /** Shows Retry on `error`. */
  onRetry?: () => void
  /** Peak levels from 0 to 1. Draws the track as a waveform instead of a line. */
  peaks?: number[]
  /** Seconds the skip back button jumps. `false` hides it. Default 10. Not in `compact`. */
  skip?: number | false
  onEnded?: () => void
  /** Accessible name of the player. Default "Audio player". */
  label?: string
}

/** Controlled when the prop is set, internal state otherwise. */
function useControllable<T>(prop: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [state, setState] = React.useState(initial)
  const value = prop !== undefined ? prop : state
  const set = React.useCallback(
    (next: T) => {
      if (prop === undefined) setState(next)
      onChange?.(next)
    },
    [prop, onChange],
  )
  return [value, set] as const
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
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M8.5 5v14"}],
  ["path", {"d":"M15.5 5v14"}],
]

const PauseIcon: Icon = /* @__PURE__ */ createIcon("pause", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, "0")
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`
}

/* -------------------------------------------------------------------------------------------------
 * Scrubber
 * -----------------------------------------------------------------------------------------------*/

interface ScrubberProps {
  value: number
  duration: number
  disabled: boolean
  peaks?: number[]
  compact: boolean
  onSeek: (seconds: number) => void
  onToggle: () => void
}

function spokenDuration(seconds: number) {
  const total = Math.max(0, Math.round(seconds))
  const m = Math.floor(total / 60)
  const s = total % 60
  const parts: string[] = []
  if (m) parts.push(`${m} ${m === 1 ? "minute" : "minutes"}`)
  if (s || !m) parts.push(`${s} ${s === 1 ? "second" : "seconds"}`)
  return parts.join(" ")
}

/** Narrowest bar plus gap, in px. Below this the bars would run into each other. */
const BAR_PITCH = 3

/** Down-samples peaks to `n` bars, keeping each bucket's loudest value so no syllable is lost. */
function fitPeaks(peaks: number[], n: number) {
  if (n <= 0 || n >= peaks.length) return peaks
  const out: number[] = []
  for (let i = 0; i < n; i++) {
    const from = Math.floor((i * peaks.length) / n)
    const to = Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / n))
    let max = 0
    for (let j = from; j < to; j++) max = Math.max(max, peaks[j] ?? 0)
    out.push(max)
  }
  return out
}

/**
 * A static waveform: dim bars, with the played part drawn over them in ink and clipped. The bar
 * count follows the width it has, so a narrow player draws fewer bars instead of overflowing.
 */
function Peaks({ peaks, pct }: { peaks: number[]; pct: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [fit, setFit] = React.useState(peaks.length)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setFit(Math.max(8, Math.floor((el.clientWidth + 2) / BAR_PITCH)))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const shown = React.useMemo(() => fitPeaks(peaks, fit), [peaks, fit])
  const bars = (tone: string) => (
    <div className="flex h-full w-full items-center gap-[2px]">
      {shown.map((p, i) => (
        <span
          key={i}
          style={{ height: `${Math.max(12, Math.min(1, Math.max(0, p)) * 100)}%` }}
          className={cn("min-w-px flex-1 rounded-full", tone)}
        />
      ))}
    </div>
  )
  return (
    <div
      ref={ref}
      data-slot="audio-player-peaks"
      className="relative h-full w-full min-w-0 overflow-hidden py-1"
    >
      <div className="h-full">{bars("bg-(color:--chatcn-border-strong)")}</div>
      <div
        style={{ "--p": pct } as React.CSSProperties}
        className="absolute inset-0 py-1 [clip-path:inset(0_calc(100%-var(--p))_0_0)] rtl:[clip-path:inset(0_0_0_calc(100%-var(--p)))]"
      >
        {bars("bg-(color:--chatcn-fg)")}
      </div>
    </div>
  )
}

/**
 * The seek bar: a real `slider` with keyboard steps, pointer capture for dragging and a time
 * preview under the pointer. Progress moves with transforms only.
 */
function Scrubber({ value, duration, disabled, peaks, compact, onSeek, onToggle }: ScrubberProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [drag, setDrag] = React.useState<number>()
  const [hover, setHover] = React.useState<{ x: number; t: number }>()
  const shown = drag ?? value
  const ratio = duration > 0 ? Math.min(1, Math.max(0, shown / duration)) : 0
  const pct = `${(ratio * 100).toFixed(3)}%`

  const timeAt = (clientX: number) => {
    const el = ref.current
    if (!el || duration <= 0) return { t: 0, x: 0 }
    const rect = el.getBoundingClientRect()
    const rtl = getComputedStyle(el).direction === "rtl"
    const x = Math.min(rect.width, Math.max(0, clientX - rect.left))
    const r = rect.width > 0 ? x / rect.width : 0
    return { t: (rtl ? 1 - r : r) * duration, x }
  }

  const seek = (t: number) => onSeek(Math.min(duration, Math.max(0, t)))

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const fwd = rtl ? "ArrowLeft" : "ArrowRight"
    const back = rtl ? "ArrowRight" : "ArrowLeft"
    let next: number | undefined
    if (event.key === fwd || event.key === "ArrowUp") next = value + 5
    else if (event.key === back || event.key === "ArrowDown") next = value - 5
    else if (event.key === "PageUp" || event.key === "l")
      next = value + (event.key === "l" ? 10 : 30)
    else if (event.key === "PageDown" || event.key === "j")
      next = value - (event.key === "j" ? 10 : 30)
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = duration
    else if (event.key === " " || event.key === "k") {
      event.preventDefault()
      onToggle()
      return
    }
    if (next === undefined) return
    event.preventDefault()
    seek(next)
  }

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(shown)}
      aria-valuetext={`${spokenDuration(shown)} of ${spokenDuration(duration)}`}
      aria-disabled={disabled || undefined}
      data-slot="audio-player-scrubber"
      data-dragging={drag !== undefined ? "" : undefined}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        if (disabled || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        const { t } = timeAt(event.clientX)
        setDrag(t)
        seek(t)
      }}
      onPointerMove={(event) => {
        if (disabled) return
        const { t, x } = timeAt(event.clientX)
        if (event.pointerType === "mouse") setHover({ x, t })
        if (drag !== undefined) {
          setDrag(t)
          seek(t)
        }
      }}
      onPointerUp={() => setDrag(undefined)}
      onPointerCancel={() => setDrag(undefined)}
      onPointerLeave={() => setHover(undefined)}
      className={cn(
        "group/scrub chatcn-focus rounded-(--chatcn-radius-xs) relative flex min-w-0 flex-1 cursor-pointer touch-none items-center select-none",
        peaks ? "h-8" : compact ? "h-5" : "h-6",
        "pointer-coarse:h-11",
        disabled && "pointer-events-none cursor-default opacity-50",
      )}
    >
      {peaks && peaks.length > 0 ? (
        <Peaks peaks={peaks} pct={pct} />
      ) : (
        <div
          className={cn(
            "bg-(color:--chatcn-fill-active) relative w-full overflow-hidden rounded-full",
            compact ? "h-[3px]" : "h-1",
          )}
        >
          <div
            style={{ transform: `scaleX(${ratio})` }}
            className="bg-(color:--chatcn-accent) absolute inset-0 origin-left rounded-full rtl:origin-right"
          />
        </div>
      )}
      {/* Thumb. Full-width wrapper so a percentage translate lands on the track position. */}
      {peaks ? null : (
        <div
          aria-hidden="true"
          style={{ "--x": pct } as React.CSSProperties}
          className="pointer-events-none absolute inset-0 translate-x-(--x) rtl:-translate-x-(--x)"
        >
          <span
            className={cn(
              "bg-(color:--chatcn-accent) shadow-(--chatcn-shadow-xs) absolute start-0 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full rtl:translate-x-1/2",
              "opacity-0 transition-opacity duration-150",
              "group-hover/scrub:opacity-100 group-focus-visible/scrub:opacity-100 group-data-[dragging]/scrub:opacity-100",
              "pointer-coarse:opacity-100",
            )}
          />
        </div>
      )}
      {hover && !compact ? (
        <span
          aria-hidden="true"
          style={{ transform: `translateX(${hover.x}px) translateX(-50%)` }}
          // The offset is measured in physical pixels from the left edge, so this stays physical.
          className="bg-(color:--chatcn-fg) text-(color:--chatcn-bg) text-[0.75rem]/[1rem] rounded-(--chatcn-radius-xs) pointer-events-none absolute bottom-full left-0 mb-1 px-1.5 py-0.5 font-medium whitespace-nowrap tabular-nums"
        >
          {formatTime(hover.t)}
        </span>
      ) : null}
    </div>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode4)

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
  ["path", {"d":"m16.43 6.68-5.41 3.42a2.25 2.25 0 0 0 0 3.8l5.41 3.42a2 2 0 0 0 3.07-1.7V8.38a2 2 0 0 0-3.07-1.7"}],
  ["path", {"d":"M4.5 5v14"}],
]

const SkipBackIcon: Icon = /* @__PURE__ */ createIcon("skip-back", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * Root and trigger
 * -----------------------------------------------------------------------------------------------*/

/** Root. Controlled with `open` and `onOpenChange`, or uncontrolled. Modal by default. */
function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
}

/** The button that opens the menu. Pass `render={<Button />}` to use your own element. */
function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

const TIMES = "×"

const formatRate = (rate: number) => `${rate}${TIMES}`

/* -------------------------------------------------------------------------------------------------
 * Content
 * -----------------------------------------------------------------------------------------------*/

interface MenuContentProps extends MenuPrimitive.Popup.Props {
  /** Default `bottom`. Flips when there is no room. */
  side?: MenuPrimitive.Positioner.Props["side"]
  /** Default `start`, so the menu lines up with the trigger's leading edge. */
  align?: MenuPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
  container?: MenuPrimitive.Portal.Props["container"]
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

/** The floating list. Portalled, positioned and at least as wide as its trigger. */
function MenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  container,
  className,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            popupSurface,
            popupMotion,
            "chatcn-scroll min-w-[max(11rem,var(--anchor-width))] overflow-y-auto p-1",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/** Groups radio items. Controlled with `value` and `onValueChange`. */
function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
}

/** Names the group it sits in. Must be inside a `MenuGroup` or `MenuRadioGroup`. Sentence case. */
function MenuLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-label"
      className={cn(
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-7 items-center gap-1.5 px-2 font-medium select-none",
        "[&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Geometry: a 12 px container with 4 px padding holds 8 px items, so the radii stay concentric.
 * Highlight is instant: menus are used too often for an animated hover.
 * -----------------------------------------------------------------------------------------------*/

const item = cn(
  "group/menu-item rounded-(--chatcn-radius-md) relative flex min-h-8 w-full cursor-default items-center gap-2 px-2 py-1.5",
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) text-start outline-none select-none",
  "data-[highlighted]:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill)",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&>svg]:text-(color:--chatcn-fg-subtle) data-[highlighted]:[&>svg]:text-(color:--chatcn-fg) [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  "pointer-coarse:min-h-11",
)

/** Reserved slot at the end of the row, so checking an item never shifts its label. */
function IndicatorSlot({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden="true" className="ms-auto grid size-4 shrink-0 place-items-center ps-1">
      {children}
    </span>
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode6)

/** One choice of a radio group. The check sits at the end of the row. */
function MenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props & { children?: React.ReactNode }) {
  return (
    <MenuPrimitive.RadioItem data-slot="menu-radio-item" className={cn(item, className)} {...props}>
      {children}
      <IndicatorSlot>
        <MenuPrimitive.RadioItemIndicator className="text-(color:--chatcn-fg) grid place-items-center">
          <CheckIcon />
        </MenuPrimitive.RadioItemIndicator>
      </IndicatorSlot>
    </MenuPrimitive.RadioItem>
  )
}

/* -------------------------------------------------------------------------------------------------
 * AudioPlayer
 * -----------------------------------------------------------------------------------------------*/

/**
 * Read-aloud and audio output player. Play and pause in one round button, a seek bar you can drag
 * or step with the keys, the time in tabular figures and a speed menu. Plays a `src` itself, or
 * takes `playing`, `currentTime` and `duration` from a speech engine that has no file.
 */
export function AudioPlayer({
  src,
  title,
  meta,
  variant = "default",
  playing: playingProp,
  defaultPlaying = false,
  onPlayingChange,
  currentTime: timeProp,
  onSeek,
  duration: durationProp,
  playbackRate: rateProp,
  defaultPlaybackRate = 1,
  onPlaybackRateChange,
  rates = DEFAULT_RATES,
  status: statusProp,
  errorText,
  onRetry,
  peaks,
  skip = 10,
  onEnded,
  label = "Audio player",
  className,
  ...props
}: AudioPlayerProps) {
  const audio = React.useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useControllable(playingProp, defaultPlaying, onPlayingChange)
  const [rate, setRate] = useControllable(rateProp, defaultPlaybackRate, onPlaybackRateChange)
  const [mediaTime, setMediaTime] = React.useState(0)
  const [mediaDuration, setMediaDuration] = React.useState(0)
  const [mediaStatus, setMediaStatus] = React.useState<AudioPlayerStatus>(src ? "loading" : "ready")
  // Keyboard toggles swap the glyph without animation.
  const [instant, setInstant] = React.useState(false)

  const time = timeProp ?? mediaTime
  const duration = durationProp ?? mediaDuration
  const status = statusProp ?? (src ? mediaStatus : "ready")
  const ended = !playing && duration > 0 && time >= duration - 0.05
  const compact = variant === "compact"
  const busy = status === "loading"

  // Keep the element in step with the state.
  React.useEffect(() => {
    const el = audio.current
    if (!el) return
    if (playing && el.paused) el.play().catch(() => setPlaying(false))
    if (!playing && !el.paused) el.pause()
  }, [playing, setPlaying])

  React.useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate
  }, [rate])

  // timeupdate fires about four times a second; follow the playhead every frame instead.
  React.useEffect(() => {
    const el = audio.current
    if (!el || !playing) return
    let raf = 0
    const tick = () => {
      setMediaTime(el.currentTime)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  React.useEffect(() => {
    void src
    setMediaStatus(src ? "loading" : "ready")
    setMediaTime(0)
  }, [src])

  const seek = (seconds: number) => {
    const t = Math.min(duration || seconds, Math.max(0, seconds))
    if (audio.current) audio.current.currentTime = t
    setMediaTime(t)
    onSeek?.(t)
  }

  const toggle = (via: "pointer" | "keyboard" = "pointer") => {
    if (busy || status === "error") return
    setInstant(via === "keyboard")
    if (ended && !playing) seek(0)
    setPlaying(!playing)
  }

  const glyph = busy ? (
    <Spinner className={compact ? "size-3" : "size-4"} />
  ) : ended ? (
    <RotateCcwIcon />
  ) : playing ? (
    <PauseIcon className="fill-current" />
  ) : (
    <PlayIcon className="fill-current ltr:translate-x-px rtl:-translate-x-px rtl:-scale-x-100" />
  )
  const glyphKey = busy ? "busy" : ended ? "ended" : playing ? "pause" : "play"
  const playLabel = busy ? "Preparing audio" : ended ? "Play again" : playing ? "Pause" : "Play"

  const playButton = (
    <button
      type="button"
      aria-label={playLabel}
      aria-disabled={busy || status === "error" || undefined}
      data-slot="audio-player-toggle"
      onClick={(event) => toggle(event.detail === 0 ? "keyboard" : "pointer")}
      className={cn(
        "chatcn-focus relative grid shrink-0 place-items-center rounded-full",
        "bg-(color:--chatcn-fg) text-(color:--chatcn-bg) hover:bg-(color:--chatcn-gray-900) transition-[background-color,scale] duration-150",
        "active:scale-(--chatcn-press-scale-icon) active:duration-100",
        compact ? "size-6 [&_svg]:size-3" : "size-10 [&_svg]:size-4",
        compact
          ? "pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']"
          : "pointer-coarse:size-11",
        (busy || status === "error") && "hover:bg-(color:--chatcn-fg) cursor-default",
        status === "error" && "opacity-50",
      )}
    >
      <span
        key={glyphKey}
        className={cn(
          "grid place-items-center",
          !instant && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
        )}
      >
        {glyph}
      </span>
      {status === "buffering" && playing ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[3px] grid place-items-center"
        >
          <Spinner className="text-(color:--chatcn-fg-subtle) size-full" />
        </span>
      ) : null}
    </button>
  )

  const timeText =
    busy && duration <= 0 ? (
      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) whitespace-nowrap">
        Preparing audio
      </span>
    ) : (
      <span
        data-slot="audio-player-time"
        // Times read left to right in every language: "0:18 / 2:40", never "2:40 / 0:18".
        dir="ltr"
        className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 whitespace-nowrap tabular-nums"
      >
        <span className="text-(color:--chatcn-fg-muted)">{formatTime(time)}</span>
        <span aria-hidden="true"> / </span>
        <span className="sr-only"> of </span>
        {formatTime(duration)}
      </span>
    )

  const scrubber = (
    <Scrubber
      value={time}
      duration={duration}
      disabled={busy || status === "error" || duration <= 0}
      peaks={peaks}
      compact={compact}
      onSeek={seek}
      onToggle={() => toggle("keyboard")}
    />
  )

  const error = (
    <div
      role="alert"
      data-slot="audio-player-error"
      className="flex min-w-0 flex-1 items-center gap-2"
    >
      <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-4 shrink-0" />
      <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) min-w-0 flex-1 text-pretty">
        {errorText ?? "The audio could not load. Check your connection, then retry."}
      </span>
      {onRetry ? (
        <Button size="xs" variant="outline" onClick={onRetry}>
          <RotateCcwIcon />
          Retry
        </Button>
      ) : null}
    </div>
  )

  const element = src ? (
    // biome-ignore lint/a11y/useMediaCaption: speech output; the message text is the caption
    <audio
      ref={audio}
      src={src}
      preload="metadata"
      onLoadedMetadata={(event) => {
        setMediaDuration(event.currentTarget.duration)
        setMediaStatus("ready")
      }}
      onCanPlay={() => setMediaStatus("ready")}
      onWaiting={() => setMediaStatus("buffering")}
      onPlaying={() => setMediaStatus("ready")}
      onError={() => setMediaStatus("error")}
      onEnded={() => {
        setPlaying(false)
        onEnded?.()
      }}
      className="hidden"
    />
  ) : null

  if (compact) {
    return (
      // biome-ignore lint/a11y/useSemanticElements: a fieldset would bring form semantics to a player
      <div
        role="group"
        aria-label={label}
        data-slot="audio-player"
        data-variant="compact"
        data-audio-state={status === "ready" ? (playing ? "playing" : "paused") : status}
        className={cn(
          "bg-(color:--chatcn-fill) inline-flex h-8 max-w-full min-w-0 items-center gap-2.5 rounded-full ps-1 pe-3",
          className,
        )}
        {...props}
      >
        {element}
        {playButton}
        {status === "error" ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) flex items-center gap-1.5">
            <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-3.5" />
            {errorText ?? "Audio unavailable"}
            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="chatcn-focus text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) font-medium underline-offset-2 hover:underline"
              >
                Retry
              </button>
            ) : null}
          </span>
        ) : (
          <>
            <div className="flex w-24 min-w-0 sm:w-32">{scrubber}</div>
            {timeText}
          </>
        )}
      </div>
    )
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would bring form semantics to a player
    <div
      role="group"
      aria-label={label}
      data-slot="audio-player"
      data-variant="default"
      data-audio-state={status === "ready" ? (playing ? "playing" : "paused") : status}
      className={cn(
        "rounded-(--chatcn-radius-xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex w-full min-w-0 items-center gap-3 p-3",
        className,
      )}
      {...props}
    >
      {element}
      {playButton}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title || meta ? (
          // One line tall: a meta with no room wraps onto a hidden second line instead of
          // shrinking to a single letter.
          <div className="flex h-5 min-w-0 flex-wrap items-baseline gap-x-2 overflow-hidden pe-1">
            {title ? (
              // The title keeps its width; the meta gives way first.
              <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) max-w-full shrink-0 truncate font-medium">
                {title}
              </span>
            ) : null}
            {meta ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-12 flex-1 basis-0 truncate">
                {meta}
              </span>
            ) : null}
          </div>
        ) : null}
        {status === "error" ? (
          <div className="flex min-h-6 items-center">{error}</div>
        ) : (
          <div className="flex min-w-0 items-center gap-3">
            {scrubber}
            {timeText}
          </div>
        )}
      </div>
      {status === "error" ? null : (
        <div className="flex shrink-0 items-center gap-0.5">
          {skip !== false ? (
            <Button
              size="icon-sm"
              aria-label={`Back ${skip} seconds`}
              disabled={busy || duration <= 0}
              onClick={() => seek(time - skip)}
              className="pointer-coarse:size-11"
            >
              <SkipBackIcon className="rtl:-scale-x-100" />
            </Button>
          ) : null}
          <Menu>
            <MenuTrigger
              render={
                <Button
                  size="sm"
                  aria-label={`Playback speed, ${formatRate(rate)}`}
                  className="min-w-11 px-2 tabular-nums pointer-coarse:h-11"
                />
              }
            >
              {formatRate(rate)}
            </MenuTrigger>
            <MenuContent align="end" className="min-w-36">
              <MenuRadioGroup
                value={String(rate)}
                onValueChange={(value) => setRate(Number(value))}
              >
                <MenuLabel>Speed</MenuLabel>
                {rates.map((r) => (
                  <MenuRadioItem key={r} value={String(r)} className="tabular-nums">
                    {r === 1 ? `Normal (${formatRate(1)})` : formatRate(r)}
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuContent>
          </Menu>
        </div>
      )}
    </div>
  )
}

export default AudioPlayer
