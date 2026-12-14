"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-video-generation")) {
  const style = document.createElement("style")
  style.id = "chatcn-video-generation"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * VideoPlayer
 * -----------------------------------------------------------------------------------------------*/

export interface VideoPlayerProps extends Omit<React.ComponentProps<"div">, "title"> {
  src: string
  poster?: string
  /** Describes the video for screen readers. */
  title: string
  /** Length in seconds. Used until the file reports its own, and for recordings that never do. */
  duration?: number
  autoPlay?: boolean
  loop?: boolean
  defaultMuted?: boolean
  /** Shape of the frame. Default 16:9. */
  aspectRatio?: number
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
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode)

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
  ["path", {"d":"M8.5 5v14"}],
  ["path", {"d":"M15.5 5v14"}],
]

const PauseIcon: Icon = /* @__PURE__ */ createIcon("pause", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/** `0:06`, `1:24`, `1:02:09`. */
export function formatClock(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rest = String(s % 60).padStart(2, "0")
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`
}

function speakClock(seconds: number) {
  const s = Math.max(0, Math.round(seconds))
  const m = Math.floor(s / 60)
  const rest = s % 60
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`
  return m > 0 ? `${part(m, "minute")} ${part(rest, "second")}` : part(rest, "second")
}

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

const iconNode4: IconNode = [
  ["path", {"d":"M4.5 8.5h1.63a1.5 1.5 0 0 0 1.06-.44l1.68-1.68a1.25 1.25 0 0 1 2.13.89v9.46a1.25 1.25 0 0 1-2.13.89l-1.68-1.68a1.5 1.5 0 0 0-1.06-.44H4.5A1.5 1.5 0 0 1 3 14v-4a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"m15.25 9.25 5.5 5.5"}],
  ["path", {"d":"m20.75 9.25-5.5 5.5"}],
]

const VolumeXIcon: Icon = /* @__PURE__ */ createIcon("volume-x", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M4.5 8.5h1.63a1.5 1.5 0 0 0 1.06-.44l1.68-1.68a1.25 1.25 0 0 1 2.13.89v9.46a1.25 1.25 0 0 1-2.13.89l-1.68-1.68a1.5 1.5 0 0 0-1.06-.44H4.5A1.5 1.5 0 0 1 3 14v-4a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"M14.93 9.03a4 4 0 0 1 0 5.94"}],
  ["path", {"d":"M17.18 5.7a8 8 0 0 1 0 12.6"}],
]

const Volume2Icon: Icon = /* @__PURE__ */ createIcon("volume-2", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M3.5 8.5H6A2.5 2.5 0 0 0 8.5 6V3.5"}],
  ["path", {"d":"M15.5 3.5V6A2.5 2.5 0 0 0 18 8.5h2.5"}],
  ["path", {"d":"M20.5 15.5H18a2.5 2.5 0 0 0-2.5 2.5v2.5"}],
  ["path", {"d":"M8.5 20.5V18A2.5 2.5 0 0 0 6 15.5H3.5"}],
]

const MinimizeIcon: Icon = /* @__PURE__ */ createIcon("minimize", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M3 8.5V6a3 3 0 0 1 3-3h2.5"}],
  ["path", {"d":"M15.5 3H18a3 3 0 0 1 3 3v2.5"}],
  ["path", {"d":"M21 15.5V18a3 3 0 0 1-3 3h-2.5"}],
  ["path", {"d":"M8.5 21H6a3 3 0 0 1-3-3v-2.5"}],
]

const MaximizeIcon: Icon = /* @__PURE__ */ createIcon("maximize", iconNode7)

/**
 * A small video player: a center play button until the first play, then a floating control bar
 * with play, time, a scrubber, mute and full screen. The bar hides 2 s after the pointer stops
 * while playing and stays while paused or focused.
 */
export function VideoPlayer({
  src,
  poster,
  title,
  duration: durationProp,
  autoPlay = false,
  loop = false,
  defaultMuted = false,
  aspectRatio = 16 / 9,
  className,
  ...props
}: VideoPlayerProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = React.useState(false)
  const [started, setStarted] = React.useState(autoPlay)
  const [ended, setEnded] = React.useState(false)
  const [time, setTime] = React.useState(0)
  const [mediaDuration, setMediaDuration] = React.useState<number>()
  const [muted, setMuted] = React.useState(defaultMuted)
  const [fullscreen, setFullscreen] = React.useState(false)
  const [idle, setIdle] = React.useState(false)
  const idleTimer = React.useRef<number | undefined>(undefined)

  const duration = mediaDuration ?? durationProp ?? 0

  // Smooth scrubber while playing: `timeupdate` fires only about four times a second.
  React.useEffect(() => {
    if (!playing) return
    let id = 0
    const tick = () => {
      const v = videoRef.current
      if (v) setTime(v.currentTime)
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing])

  React.useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === rootRef.current)
    document.addEventListener("fullscreenchange", onChange)
    return () => document.removeEventListener("fullscreenchange", onChange)
  }, [])

  React.useEffect(() => () => window.clearTimeout(idleTimer.current), [])

  const wake = () => {
    setIdle(false)
    window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setIdle(true), 2000)
  }

  const toggle = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused || v.ended) {
      setStarted(true)
      void v.play().catch(() => {})
    } else v.pause()
  }

  const seek = (to: number) => {
    const v = videoRef.current
    if (!v) return
    const next = Math.min(Math.max(0, to), duration || v.duration || 0)
    v.currentTime = next
    setTime(next)
    setEnded(false)
  }

  const toggleFullscreen = () => {
    const root = rootRef.current
    if (!root) return
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    else void root.requestFullscreen?.().catch(() => {})
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    const onRange = target instanceof HTMLInputElement && target.type === "range"
    const key = event.key.toLowerCase()
    if (key === "k" || (key === " " && target === event.currentTarget)) {
      event.preventDefault()
      toggle()
    } else if (!onRange && (key === "arrowleft" || key === "arrowright")) {
      event.preventDefault()
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
      const forward = (key === "arrowright") !== rtl
      seek(time + (forward ? 5 : -5))
    } else if (key === "m") {
      setMuted((m) => !m)
    } else if (key === "f") {
      toggleFullscreen()
    } else return
    wake()
  }

  const progress = duration > 0 ? Math.min(1, time / duration) : 0
  const showBar = started && (!playing || !idle)

  return (
    // biome-ignore lint/a11y/useSemanticElements: a player region, not a form fieldset
    <div
      ref={rootRef}
      role="group"
      aria-label={`Video player: ${title}`}
      tabIndex={-1}
      data-slot="video-player"
      data-playing={playing ? "" : undefined}
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      onPointerLeave={() => playing && setIdle(true)}
      className={cn(
        "group/player bg-(color:--chatcn-fill) relative isolate overflow-hidden outline-none",
        fullscreen && "bg-(color:--chatcn-bg)",
        showBar ? "cursor-default" : playing ? "cursor-none" : "cursor-default",
        className,
      )}
      style={fullscreen ? undefined : { aspectRatio }}
      {...props}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline
        preload="metadata"
        aria-label={title}
        onClick={toggle}
        onPlay={() => {
          setPlaying(true)
          setEnded(false)
          wake()
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setEnded(true)
        }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const v = event.currentTarget
          if (Number.isFinite(v.duration)) setMediaDuration(v.duration)
          else if (src.startsWith("blob:")) {
            // Browser recordings (MediaRecorder) report no duration until the end is read. Seeking
            // far ahead makes the browser scan the file, then we rewind.
            const fix = () => {
              v.removeEventListener("durationchange", fix)
              if (Number.isFinite(v.duration)) setMediaDuration(v.duration)
              v.currentTime = 0
            }
            v.addEventListener("durationchange", fix)
            v.currentTime = 1e7
          }
        }}
        className={cn("absolute inset-0 size-full", fullscreen ? "object-contain" : "object-cover")}
      />

      {!started ? (
        <button
          type="button"
          onClick={toggle}
          aria-label="Play video"
          className={cn(
            "chatcn-focus absolute start-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full rtl:translate-x-1/2",
            "bg-(color:--chatcn-surface)/90 text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) backdrop-blur-md",
            "ease-(--chatcn-ease-out) transition-[scale,background-color] duration-150 active:scale-(--chatcn-press-scale-icon) active:duration-100",
            "hover:bg-(color:--chatcn-surface) pointer-coarse:size-14",
          )}
        >
          {/* Optical center: a play triangle sits 1 px right of the geometric center. */}
          <PlayIcon aria-hidden="true" className="size-5 translate-x-px fill-current" />
        </button>
      ) : null}

      <div
        data-slot="video-player-controls"
        className={cn(
          "absolute inset-x-2 bottom-2 flex h-10 items-center gap-1 px-1.5 pointer-coarse:h-12",
          "bg-(color:--chatcn-surface)/85 rounded-(--chatcn-radius-md) shadow-(--chatcn-shadow-md) text-(color:--chatcn-fg) backdrop-blur-md",
          "ease-(--chatcn-ease-out) transition-opacity duration-150 motion-reduce:transition-none",
          showBar ? "opacity-100" : "pointer-events-none opacity-0",
          started &&
            "focus-within:pointer-events-auto focus-within:opacity-100 focus-within:transition-none",
        )}
      >
        <Button
          size="icon-sm"
          onClick={toggle}
          aria-label={playing ? "Pause" : ended ? "Replay" : "Play"}
          className="text-(color:--chatcn-fg) pointer-coarse:size-10"
        >
          <span
            key={playing ? "pause" : ended ? "replay" : "play"}
            className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
          >
            {playing ? (
              <PauseIcon />
            ) : ended ? (
              <RotateCcwIcon />
            ) : (
              <PlayIcon className="translate-x-px" />
            )}
          </span>
        </Button>
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) shrink-0 px-1 font-medium tabular-nums">
          {formatClock(time)}
          <span className="text-(color:--chatcn-fg-subtle)"> / {formatClock(Math.round(duration))}</span>
        </span>
        <div className="group/seek relative mx-1.5 flex h-6 min-w-0 flex-1 items-center">
          <span className="bg-(color:--chatcn-alpha-500) relative h-1 w-full overflow-hidden rounded-full">
            <span
              className="bg-(color:--chatcn-accent) absolute inset-0 origin-left rounded-full rtl:origin-right"
              style={{ transform: `scaleX(${progress})` }}
            />
          </span>
          <span
            aria-hidden="true"
            className="bg-(color:--chatcn-accent) shadow-(--chatcn-shadow-sm) absolute size-3 -translate-x-1/2 rounded-full rtl:translate-x-1/2"
            style={{ insetInlineStart: `${progress * 100}%` }}
          />
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Seek"
            aria-valuetext={`${speakClock(time)} of ${speakClock(duration)}`}
            className="peer absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <span className="peer-focus-visible:outline-(color:--chatcn-accent) rounded-(--chatcn-radius-xs) pointer-events-none absolute -inset-x-1 inset-y-0 outline-2 outline-transparent" />
        </div>
        <Tooltip content={muted ? "Unmute" : "Mute"} shortcut="M">
          <Button
            size="icon-sm"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            className="text-(color:--chatcn-fg) pointer-coarse:size-10"
          >
            {muted ? <VolumeXIcon /> : <Volume2Icon />}
          </Button>
        </Tooltip>
        <Tooltip content={fullscreen ? "Exit full screen" : "Full screen"} shortcut="F">
          <Button
            size="icon-sm"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? "Exit full screen" : "Full screen"}
            className="text-(color:--chatcn-fg) pointer-coarse:size-10"
          >
            {fullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
          </Button>
        </Tooltip>
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)]"
      />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** Where a generation job is. `blocked` means the provider declined the prompt. */
type GenerationStatus = "queued" | "generating" | "done" | "failed" | "blocked"

export type Resolution = string | { width: number; height: number }

/** `"3:2"`, `"9:16"`, or a number (width over height). */
type AspectRatio = `${number}:${number}` | number

/* -------------------------------------------------------------------------------------------------
 * VideoGeneration
 * -----------------------------------------------------------------------------------------------*/

export interface VideoGenerationProps extends React.ComponentProps<"div"> {
  prompt: string
  status: GenerationStatus
  /** 0 to 100 while generating. */
  progress?: number
  /** Place in line while queued. 1 means next. */
  queuePosition?: number
  /**
   * Time left in ms, from the provider. While generating it is measured from progress when
   * omitted. While queued it is shown as the expected wait.
   */
  etaMs?: number
  /** A frame from the clip. Revealed from the top while generating, then the player's poster. */
  posterSrc?: string
  /** The finished clip. */
  src?: string
  /** Length in seconds. */
  duration?: number
  /** `"1080p"`, or a size. */
  resolution?: Resolution
  fps?: number
  /** The clip has sound. */
  audio?: boolean
  /** Default `"16:9"`. */
  aspectRatio?: AspectRatio
  /** Extra facts in the summary line, such as the model. */
  settings?: React.ReactNode[]
  statusText?: string
  errorText?: React.ReactNode
  blockedText?: React.ReactNode
  onRetry?: () => void
  onCancel?: () => void
  onEditPrompt?: () => void
  /** Replace the built-in download link. */
  onDownload?: () => void
  /** File name for downloads. */
  filename?: string
  /** Extra actions shown when the clip is done, for example Extend or Remix. */
  actions?: React.ReactNode
  autoPlay?: boolean
  loop?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/** `"3:2"` to 1.5. Falls back to 1 for anything it cannot read. */
function parseAspectRatio(ratio: AspectRatio | undefined): number {
  if (typeof ratio === "number") return ratio > 0 ? ratio : 1
  if (!ratio) return 1
  const [w, h] = ratio.split(":").map(Number)
  return w && h && w > 0 && h > 0 ? w / h : 1
}

interface UseChatcnMediaEtaOptions {
  /** True while the job is generating. The estimate resets when a new run starts. */
  active: boolean
  /** An estimate from the server. Wins over the measured one when present. */
  etaMs?: number
}

/**
 * Time left for a generation job, in ms, from how fast `progress` (0 to 100) has moved so far.
 *
 * It waits for 2 s and 3 points of progress before guessing, smooths the rate so one slow step
 * does not double the estimate, and counts down once per second between progress updates. The
 * estimate never goes up by less than 5 s, so the label does not flicker between two values.
 */
function useChatcnMediaEta(
  progress: number | undefined,
  { active, etaMs }: UseChatcnMediaEtaOptions,
): number | undefined {
  const start = React.useRef<{ t: number; p: number } | null>(null)
  const rate = React.useRef<number | null>(null)
  const [estimate, setEstimate] = React.useState<{ ms: number; at: number } | null>(null)
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  const [now, setNow] = React.useState<number | null>(null)

  React.useEffect(() => {
    if (!active) {
      start.current = null
      rate.current = null
      setEstimate(null)
      return
    }
    if (progress === undefined) return
    const t = Date.now()
    if (!start.current) {
      start.current = { t, p: progress }
      return
    }
    const dt = t - start.current.t
    const dp = progress - start.current.p
    if (dt < 2000 || dp < 3) return
    const measured = dp / dt
    // Exponential smoothing: new samples count for 30%.
    rate.current = rate.current === null ? measured : rate.current * 0.7 + measured * 0.3
    const ms = Math.max(0, (100 - progress) / rate.current)
    setEstimate((prev) => {
      if (prev) {
        const shown = prev.ms - (t - prev.at)
        if (ms > shown && ms - shown < 5000) return prev
      }
      return { ms, at: t }
    })
  }, [active, progress])

  React.useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [active])

  if (!active) return undefined
  if (etaMs !== undefined) return etaMs
  if (!estimate) return undefined
  return Math.max(0, estimate.ms - ((now ?? estimate.at) - estimate.at))
}

function videoStage(progress: number | undefined) {
  if (progress === undefined || progress < 40) return "Generating video"
  if (progress < 88) return "Rendering frames"
  return "Encoding"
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

function resolutionLabel(resolution: Resolution | undefined) {
  if (!resolution) return null
  if (typeof resolution === "string") return resolution
  return `${resolution.width} × ${resolution.height}`
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode8: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode9)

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

interface GeneratedImage {
  /** Stable id. Falls back to `src`. */
  id?: string
  /**
   * The image. While generating, pass the latest partial image here: it is revealed from the top
   * as `progress` grows. Leave it out when the provider sends nothing until the end.
   */
  src?: string
  /** A tiny low-resolution version shown blurred behind the reveal. Defaults to `src`. */
  previewSrc?: string
  /** Describe what the image shows. Defaults to the prompt. */
  alt?: string
  width?: number
  height?: number
  /** File name for downloads. Derived from the prompt when omitted. */
  filename?: string
  /** Per-image progress, 0 to 100, when variations finish at different speeds. */
  progress?: number
}

/* -------------------------------------------------------------------------------------------------
 * Frame: one image slot with the progressive reveal
 * -----------------------------------------------------------------------------------------------*/

type FramePhase = GenerationStatus

interface GenerationFrameProps {
  image?: GeneratedImage
  phase: FramePhase
  /** 0 to 100, or undefined when unknown. */
  progress?: number
  ratio: number
  /** First rendered as done (restored from history): fade in, no reveal. */
  instant?: boolean
  alt: string
  className?: string
  children?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * Grain: the placeholder texture. Static monochrome noise, never a sweep.
 * -----------------------------------------------------------------------------------------------*/

function GenerationGrain({ className }: { className?: string }) {
  const id = `chatcn-grain-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  return (
    <svg
      aria-hidden="true"
      data-slot="generation-grain"
      className={cn(
        "pointer-events-none absolute inset-0 size-full opacity-[0.14] dark:invert",
        className,
      )}
    >
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
        {/* Black specks whose alpha follows the noise. Inverted to light specks in dark mode. */}
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -0.5" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  )
}

const iconNode10: IconNode = [
  ["path", {"d":"m3.5 3.5 17 17"}],
  ["path", {"d":"M6.64 3H18a3 3 0 0 1 3 3v11.36"}],
  ["path", {"d":"M17.36 21H6a3 3 0 0 1-3-3V6.64"}],
  ["path", {"d":"M13.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.25 18 1.94-1.94a1.5 1.5 0 0 1 2.12 0L12.25 18"}],
]

const ImageOffIcon: Icon = /* @__PURE__ */ createIcon("image-off", iconNode10)

/** A hairline drawn inside the frame so light images never bleed into the canvas. */
const HAIRLINE =
  "pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)] forced-colors:outline-solid forced-colors:outline-1"

/**
 * The reveal, from back to front: a grain placeholder, the image blurred (sharpening as progress
 * grows), then the sharp image clipped from the top with `clip-path` down to the progress line,
 * which a 1 px scan line marks. On completion the clip opens fully, the blur fades out and the
 * image settles from 1.02 to 1. Only transform, opacity, filter and clip-path animate.
 */
function GenerationFrame({
  image,
  phase,
  progress,
  ratio,
  instant,
  alt,
  className,
  children,
}: GenerationFrameProps) {
  const src = image?.src
  const [loaded, setLoaded] = React.useState<{ src?: string; ok: boolean | null }>({
    src,
    ok: null,
  })
  if (loaded.src !== src) setLoaded({ src, ok: null })
  const ok = loaded.ok
  const ref = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) {
        setLoaded((s) => (s.src === src && s.ok !== true ? { src, ok: true } : s))
      }
    },
    [src],
  )

  const done = phase === "done"
  const showImage = Boolean(src) && ok !== false && (phase === "generating" || done)
  const known = progress !== undefined
  // Reveal fraction: what share of the frame, from the top, shows the sharp image.
  const p = done ? (ok ? 1 : 0) : phase === "generating" && known ? progress / 100 : 0
  const revealed = done && ok === true
  const scanning = phase === "generating" && known && p > 0 && p < 1
  const blurSrc = image?.previewSrc ?? src

  return (
    <div
      data-slot="generation-frame"
      data-frame-phase={phase}
      data-instant={instant ? "" : undefined}
      className={cn("bg-(color:--chatcn-fill) group/frame relative isolate overflow-hidden", className)}
      style={{ aspectRatio: ratio }}
    >
      <GenerationGrain
        className={cn(
          "ease-(--chatcn-ease-out-soft) transition-opacity duration-200",
          revealed && "opacity-0 dark:opacity-0",
          (phase === "failed" || phase === "blocked") && "opacity-[0.12] dark:opacity-[0.1]",
        )}
      />

      {/* Progress tone for providers that send no partial image: the part above the line lifts. */}
      {phase === "generating" && known && !src ? (
        <span
          aria-hidden="true"
          className="bg-(color:--chatcn-alpha-300) absolute inset-0 transition-[clip-path] duration-300 ease-linear motion-reduce:transition-none"
          style={{ clipPath: `inset(0 0 ${(1 - p) * 100}% 0)` }}
        />
      ) : null}

      {showImage && blurSrc && !instant ? (
        <img
          src={blurSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={cn(
            "absolute inset-0 size-full scale-110 object-cover",
            "ease-(--chatcn-ease-out) transition-[opacity,filter] duration-300 motion-reduce:transition-opacity motion-reduce:duration-150",
            revealed ? "opacity-0" : "opacity-100",
          )}
          style={{ filter: `blur(${Math.round(4 + (1 - p) * 20)}px) grayscale(0.2)` }}
        />
      ) : null}

      {showImage ? (
        <img
          ref={ref}
          src={src}
          alt={done ? alt : ""}
          aria-hidden={done ? undefined : true}
          width={image?.width}
          height={image?.height}
          draggable={false}
          decoding="async"
          onLoad={() => setLoaded((s) => (s.ok === true ? s : { src, ok: true }))}
          onError={() => setLoaded({ src, ok: false })}
          className={cn(
            "absolute inset-0 size-full object-cover select-none",
            instant
              ? cn(
                  "ease-(--chatcn-ease-out-soft) transition-opacity duration-200",
                  ok ? "opacity-100" : "opacity-0",
                )
              : cn(
                  "ease-(--chatcn-ease-out) transition-[clip-path,scale] duration-300",
                  "motion-reduce:transition-none",
                  revealed ? "scale-100" : "scale-[1.02] motion-reduce:scale-100",
                ),
          )}
          style={instant ? undefined : { clipPath: `inset(0 0 ${(1 - p) * 100}% 0)` }}
        />
      ) : null}

      {/* Scan line: the reveal edge. It sits on imagery, so it is a fixed light line with a dark
          hairline under it instead of a theme color. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 transition-[transform,opacity] duration-300 ease-linear",
          "motion-reduce:transition-opacity motion-reduce:duration-150",
          scanning ? "opacity-100" : "opacity-0",
        )}
        style={{ transform: `translateY(${p * 100}%)` }}
      >
        <span className="absolute inset-x-0 -top-px h-px bg-[white] opacity-70 shadow-[0_1px_0_var(--chatcn-alpha-500)]" />
      </span>

      {done && ok === false ? (
        <span className="text-(color:--chatcn-fg-subtle) absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center">
          <ImageOffIcon aria-hidden="true" className="size-5" />
          <span className="text-[0.75rem]/[1rem]">Image unavailable</span>
        </span>
      ) : null}

      {children}
      <span aria-hidden="true" className={HAIRLINE} />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Notice: failed and blocked, centered over the frames so the layout keeps its size
 * -----------------------------------------------------------------------------------------------*/

function GenerationNotice({
  icon,
  title,
  children,
  actions,
  tone = "neutral",
}: {
  icon: React.ReactNode
  title: React.ReactNode
  children?: React.ReactNode
  actions?: React.ReactNode
  tone?: "neutral" | "error"
}) {
  return (
    <div
      data-slot="generation-notice"
      className="chatcn-scroll absolute inset-0 z-[1] grid place-items-center overflow-auto p-5 text-center"
    >
      <div className="flex max-w-80 flex-col items-center gap-1.5">
        <span
          aria-hidden="true"
          className={cn(
            "mb-1 [&_svg]:size-5",
            tone === "error" ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-muted)",
          )}
        >
          {icon}
        </span>
        <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium text-balance">{title}</p>
        {children ? (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{children}</p>
        ) : null}
        {actions ? <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div> : null}
      </div>
    </div>
  )
}

const iconNode11: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"m13.63 3.31 5.02 1.73A2 2 0 0 1 20 6.93v5.32C20 17 16.5 20 12 21.5 7.5 20 4 17 4 12.25V6.93a2 2 0 0 1 1.35-1.89l5.02-1.73a5 5 0 0 1 3.26 0"}],
]

const ShieldIcon: Icon = /* @__PURE__ */ createIcon("shield", iconNode12)

const iconNode13: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 6.75v4.26a1.75 1.75 0 0 0 .85 1.5l2.9 1.74"}],
]

const ClockIcon: Icon = /* @__PURE__ */ createIcon("clock", iconNode13)

/**
 * The time left, said the way a person would: rounded up to 5 s under a minute and 10 s above,
 * so it counts down in calm steps instead of ticking every second.
 */
function generationEtaLabel(ms: number | undefined, progress: number | undefined) {
  if (ms === undefined) return null
  if (ms < 5000) return (progress ?? 0) >= 90 ? "Almost done" : "A few seconds left"
  const step = ms < 60_000 ? 5000 : 10_000
  return `About ${formatChatcnDuration(Math.ceil(ms / step) * step, { precise: false })} left`
}

/** The time left in calm steps, shared with image generation. */
const etaLabel = generationEtaLabel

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

const iconNode14: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m7.5 10.5 3.09 3.09a2 2 0 0 0 2.82 0l3.09-3.09"}],
  ["path", {"d":"M12 3.5v7"}],
]

const DownloadIcon: Icon = /* @__PURE__ */ createIcon("download", iconNode14)

/**
 * A video job in a conversation: queue position, progress with the time left, a poster frame
 * revealed as it renders, then a player with the clip's length and resolution.
 */
export function VideoGeneration({
  prompt,
  status,
  progress,
  queuePosition,
  etaMs,
  posterSrc,
  src,
  duration,
  resolution,
  fps,
  audio,
  aspectRatio = "16:9",
  settings,
  statusText,
  errorText,
  blockedText,
  onRetry,
  onCancel,
  onEditPrompt,
  onDownload,
  filename,
  actions,
  autoPlay,
  loop,
  className,
  ...props
}: VideoGenerationProps) {
  const ratio = parseAspectRatio(aspectRatio)
  const generating = status === "generating"
  const eta = useChatcnMediaEta(progress, { active: generating, etaMs })
  const [instant] = React.useState(() => status === "done")
  const percent = progress === undefined ? undefined : Math.round(Math.min(100, progress))
  const label = statusText ?? videoStage(progress)
  const done = status === "done" && Boolean(src)

  const facts = [
    typeof aspectRatio === "string" ? aspectRatio : null,
    duration !== undefined ? formatChatcnDuration(duration * 1000, { precise: false }) : null,
    resolutionLabel(resolution),
    fps ? `${fps} fps` : null,
    audio === undefined ? null : audio ? "Sound" : "No sound",
    ...(settings ?? []),
  ].filter((item) => item !== null && item !== undefined && item !== false)

  return (
    <div
      data-slot="video-generation"
      data-generation-state={status}
      aria-busy={status === "queued" || generating || undefined}
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex w-full min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <div data-slot="video-generation-header" className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) line-clamp-3 text-pretty">{prompt}</p>
          {facts.length > 0 ? (
            <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex flex-wrap items-center gap-x-1.5 tabular-nums">
              {facts.map((item, i) => (
                <React.Fragment key={i}>
                  {i > 0 ? <span aria-hidden="true">·</span> : null}
                  <span>{item}</span>
                </React.Fragment>
              ))}
            </p>
          ) : null}
        </div>
        <CopyButton
          value={prompt}
          label="Copy prompt"
          size="icon-sm"
          className="-me-1 pointer-coarse:size-11"
        />
      </div>

      <div className="rounded-(--chatcn-radius-lg) relative">
        {done && src ? (
          <VideoPlayer
            src={src}
            poster={posterSrc}
            title={prompt}
            duration={duration}
            aspectRatio={ratio}
            autoPlay={autoPlay}
            // Browsers only autoplay muted video; the viewer can unmute from the bar.
            defaultMuted={autoPlay}
            loop={loop}
            className="rounded-(--chatcn-radius-lg)"
          />
        ) : (
          <GenerationFrame
            image={posterSrc ? { src: posterSrc } : undefined}
            phase={status === "done" ? "generating" : status}
            progress={status === "done" ? 100 : progress}
            ratio={ratio}
            instant={instant}
            alt=""
            className="rounded-(--chatcn-radius-lg)"
          />
        )}

        {status === "failed" ? (
          <GenerationNotice
            tone="error"
            icon={<CircleXIcon />}
            title="Video generation failed"
            actions={
              onRetry ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                  className="pointer-coarse:h-11"
                >
                  <RotateCcwIcon />
                  Retry generation
                </Button>
              ) : null
            }
          >
            {errorText ?? "Rendering stopped before the clip finished. Try again in a moment."}
          </GenerationNotice>
        ) : status === "blocked" ? (
          <GenerationNotice
            icon={<ShieldIcon />}
            title="This video wasn’t created"
            actions={
              onEditPrompt ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEditPrompt}
                  className="pointer-coarse:h-11"
                >
                  Edit prompt
                </Button>
              ) : null
            }
          >
            {blockedText ??
              "The prompt may go against the content policy. Try describing the action and setting instead of a specific person."}
          </GenerationNotice>
        ) : null}
      </div>

      {status === "failed" || status === "blocked" ? null : (
        <div data-slot="video-generation-footer" className="flex h-8 min-w-0 items-center gap-2">
          {status === "queued" ? (
            <div className="text-[0.8125rem]/[1.25rem] flex min-w-0 flex-1 items-center gap-2">
              <ClockIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0" />
              <span className="text-(color:--chatcn-fg-muted) shrink-0 font-medium">Queued</span>
              {queuePosition ? (
                <span className="text-(color:--chatcn-fg-subtle) shrink-0 whitespace-nowrap tabular-nums">
                  Position {queuePosition}
                </span>
              ) : null}
              {etaMs !== undefined ? (
                <>
                  <span aria-hidden="true" className="text-(color:--chatcn-fg-subtle)">
                    ·
                  </span>
                  <span className="text-(color:--chatcn-fg-subtle) truncate tabular-nums">
                    About {formatChatcnDuration(etaMs, { precise: false })} wait
                  </span>
                </>
              ) : null}
            </div>
          ) : generating || !done ? (
            <div
              role="progressbar"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-valuetext={[
                percent !== undefined ? `${percent}%` : null,
                etaLabel(eta, progress),
              ]
                .filter(Boolean)
                .join(", ")}
              className="text-[0.8125rem]/[1.25rem] flex min-w-0 flex-1 items-center gap-2"
            >
              <ShimmerText className="truncate">{label}</ShimmerText>
              {percent !== undefined ? (
                <span className="text-(color:--chatcn-fg-subtle) tabular-nums">{percent}%</span>
              ) : null}
              {etaLabel(eta, progress) ? (
                <>
                  <span aria-hidden="true" className="text-(color:--chatcn-fg-subtle)">
                    ·
                  </span>
                  <span className="text-(color:--chatcn-fg-subtle) truncate tabular-nums">
                    {etaLabel(eta, progress)}
                  </span>
                </>
              ) : null}
            </div>
          ) : (
            <div className="chatcn-scroll -ms-2.5 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
              {actions}
            </div>
          )}

          {status === "queued" || generating ? (
            onCancel ? (
              <Button size="sm" onClick={onCancel} className="-me-2.5 pointer-coarse:h-11">
                Cancel
              </Button>
            ) : null
          ) : done && src ? (
            <Tooltip content="Download">
              {onDownload ? (
                <Button
                  size="icon-sm"
                  aria-label="Download video"
                  onClick={onDownload}
                  className="-me-1.5 pointer-coarse:size-11"
                >
                  <DownloadIcon />
                </Button>
              ) : (
                <a
                  href={src}
                  download={filename ?? "video"}
                  aria-label="Download video"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "icon-sm" }),
                    "-me-1.5 pointer-coarse:size-11",
                  )}
                >
                  <DownloadIcon />
                </a>
              )}
            </Tooltip>
          ) : null}
        </div>
      )}

      <span aria-live="polite" className="sr-only">
        {status === "queued"
          ? queuePosition
            ? `Video queued, position ${queuePosition}`
            : "Video queued"
          : status === "generating"
            ? "Generating video"
            : status === "done"
              ? "Video ready"
              : status === "failed"
                ? "Video generation failed"
                : "The video was not created"}
      </span>
    </div>
  )
}

export default VideoGeneration
