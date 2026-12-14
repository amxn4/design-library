"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(1 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(0.145 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-read-aloud")) {
  const style = document.createElement("style")
  style.id = "chatcn-read-aloud"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * ReadAloudText
 * -----------------------------------------------------------------------------------------------*/

export interface ReadAloudTextProps extends Omit<React.ComponentProps<"p">, "children"> {
  text: string
  /** Index of the sentence being read, from `onSentenceChange`. -1 for none. */
  active?: number
  lang?: string
}

interface ReadAloudSentence {
  text: string
  /** Character offsets in the source text. */
  start: number
  end: number
}

/* -------------------------------------------------------------------------------------------------
 * Sentences
 * -----------------------------------------------------------------------------------------------*/

/** Splits text into sentences with character offsets. Uses `Intl.Segmenter` where available. */
function splitSentences(text: string, locale?: string): ReadAloudSentence[] {
  const out: ReadAloudSentence[] = []
  const push = (start: number, end: number) => {
    const raw = text.slice(start, end)
    const lead = raw.length - raw.trimStart().length
    const trimmed = raw.trim()
    if (trimmed)
      out.push({ text: trimmed, start: start + lead, end: start + lead + trimmed.length })
  }
  const Segmenter = (
    Intl as unknown as {
      Segmenter?: new (
        l?: string,
        o?: { granularity: "sentence" },
      ) => { segment: (t: string) => Iterable<{ segment: string; index: number }> }
    }
  ).Segmenter
  if (Segmenter) {
    for (const s of new Segmenter(locale, { granularity: "sentence" }).segment(text))
      push(s.index, s.index + s.segment.length)
    return out
  }
  const re = /[^.!?。！？]+(?:[.!?。！？]+["')\]]*|$)\s*/g
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m[0].length === 0) break
    push(m.index, m.index + m[0].length)
  }
  return out
}

/**
 * Plain text split into the same sentences the reader uses, with the one being read marked by a
 * light accent tint. The marking changes instantly: it follows speech, not the eye.
 */
export function ReadAloudText({ text, active = -1, lang, className, ...props }: ReadAloudTextProps) {
  const sentences = React.useMemo(() => splitSentences(text, lang), [text, lang])
  const parts: React.ReactNode[] = []
  let cursor = 0
  sentences.forEach((s, i) => {
    if (s.start > cursor) parts.push(text.slice(cursor, s.start))
    parts.push(
      <span
        key={i}
        data-reading={i === active ? "" : undefined}
        className="data-[reading]:bg-(color:--chatcn-accent)/12 data-[reading]:text-(color:--chatcn-fg) rounded-[3px] [box-decoration-break:clone]"
      >
        {s.text}
      </span>,
    )
    cursor = s.end
  })
  if (cursor < text.length) parts.push(text.slice(cursor))

  return (
    <p data-slot="read-aloud-text" className={cn("whitespace-pre-wrap", className)} {...props}>
      {parts}
    </p>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const DEFAULT_RATES = [1, 1.25, 1.5, 2]

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type ReadAloudStatus = "idle" | "loading" | "playing" | "paused" | "error"

/* -------------------------------------------------------------------------------------------------
 * ReadAloudPlayer
 * -----------------------------------------------------------------------------------------------*/

export interface ReadAloudPlayerProps
  extends Omit<React.ComponentProps<"div">, "children" | "onToggle" | "onRateChange"> {
  status: Exclude<ReadAloudStatus, "idle">
  /** 0 to 1. */
  progress?: number
  /** Seconds read so far. */
  elapsed?: number
  /** Total seconds, when known. Shown as `0:12 / 1:04`. */
  duration?: number
  rate?: number
  /** Speeds the speed button cycles through. Default 1, 1.25, 1.5 and 2. */
  rates?: number[]
  onRateChange?: (rate: number) => void
  onToggle?: () => void
  onStop?: () => void
  onRetry?: () => void
  /** Shown on `error`. Say how to fix it. */
  errorText?: React.ReactNode
  /** Skip the enter transition, for players opened from the keyboard. */
  instant?: boolean
}

const TIMES = "×"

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

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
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
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode)

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

export interface ButtonProps extends React.ComponentProps<"button"> {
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

const iconNode2: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

export const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode2)

const iconButton = cn(
  "chatcn-focus relative grid shrink-0 place-items-center rounded-full select-none",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150 active:scale-(--chatcn-press-scale-icon) active:duration-100",
  "pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']",
)

const iconNode3: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode3)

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

const iconNode4: IconNode = [
  ["path", {"d":"M8.5 5v14"}],
  ["path", {"d":"M15.5 5v14"}],
]

const PauseIcon: Icon = /* @__PURE__ */ createIcon("pause", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode5)

function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  const m = Math.floor(total / 60)
  return `${m}:${String(total % 60).padStart(2, "0")}`
}

const iconNode6: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
]

const SquareIcon: Icon = /* @__PURE__ */ createIcon("square", iconNode6)

/**
 * The compact player a read-aloud button turns into: play and pause, a thin progress line, the
 * time in tabular figures, a speed button that cycles 1×, 1.25×, 1.5× and 2×, and stop. It keeps
 * the 28 px height of a message action, so the toolbar never jumps when it opens.
 */
export function ReadAloudPlayer({
  status,
  progress = 0,
  elapsed = 0,
  duration,
  rate = 1,
  rates = DEFAULT_RATES,
  onRateChange,
  onToggle,
  onStop,
  onRetry,
  errorText,
  instant = false,
  className,
  ...props
}: ReadAloudPlayerProps) {
  const playing = status === "playing"
  const loading = status === "loading"
  const ratio = Math.min(1, Math.max(0, progress))
  const nextRate = rates[(rates.indexOf(rate) + 1) % rates.length] ?? rates[0] ?? 1
  const rateChars = Math.max(...[...rates, rate].map((r) => `${r}${TIMES}`.length)) - 0.5

  const surface = cn(
    "bg-(color:--chatcn-fill) inline-flex h-7 max-w-full min-w-0 items-center gap-1 rounded-full ps-0.5 pe-0.5",
    !instant &&
      "ease-(--chatcn-ease-out) origin-[left_center] transition-[opacity,scale] duration-150 rtl:origin-[right_center] starting:scale-96 starting:opacity-0 motion-reduce:starting:scale-100",
    className,
  )

  if (status === "error")
    return (
      <div
        role="alert"
        data-slot="read-aloud-player"
        data-read-aloud-state="error"
        className={cn(surface, "gap-1.5 ps-2.5")}
        {...props}
      >
        <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-3.5 shrink-0" />
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) min-w-0 truncate">
          {errorText ?? "Audio could not load. Retry, or check your connection."}
        </span>
        {onRetry ? (
          <Button size="xs" onClick={onRetry} className="text-(color:--chatcn-fg) h-6 rounded-full px-2">
            <RotateCcwIcon />
            Retry
          </Button>
        ) : null}
        {onStop ? (
          <button
            type="button"
            aria-label="Close player"
            onClick={onStop}
            className={cn(
              iconButton,
              "text-(color:--chatcn-fg-subtle) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) size-6 [&_svg]:size-3.5",
            )}
          >
            <XIcon />
          </button>
        ) : null}
      </div>
    )

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would bring form semantics to a player
    <div
      role="group"
      aria-label="Read aloud"
      data-slot="read-aloud-player"
      data-read-aloud-state={status}
      className={surface}
      {...props}
    >
      <button
        type="button"
        aria-label={loading ? "Cancel" : playing ? "Pause" : "Resume"}
        onClick={onToggle}
        className={cn(
          iconButton,
          "bg-(color:--chatcn-fg) text-(color:--chatcn-bg) hover:bg-(color:--chatcn-gray-900) size-6 [&_svg]:size-3",
        )}
      >
        <span
          key={loading ? "loading" : playing ? "pause" : "play"}
          className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
        >
          {loading ? (
            <Spinner className="size-3" />
          ) : playing ? (
            <PauseIcon className="fill-current" />
          ) : (
            <PlayIcon className="fill-current ltr:translate-x-px rtl:-translate-x-px rtl:-scale-x-100" />
          )}
        </span>
      </button>

      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        aria-busy={loading || undefined}
        className="bg-(color:--chatcn-fill-active) relative ms-1.5 h-[3px] w-14 min-w-6 overflow-hidden rounded-full sm:w-20"
      >
        <div
          style={{ transform: `scaleX(${ratio})` }}
          className="bg-(color:--chatcn-accent) absolute inset-0 origin-left rounded-full rtl:origin-right"
        />
      </div>

      <span
        data-slot="read-aloud-time"
        className={cn(
          "text-[0.75rem]/[1rem] ms-1 shrink-0 whitespace-nowrap tabular-nums",
          loading ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg-muted)",
        )}
      >
        {formatTime(elapsed)}
        {duration ? (
          <span className="text-(color:--chatcn-fg-subtle)">
            <span aria-hidden="true"> / </span>
            <span className="sr-only"> of </span>
            {formatTime(duration)}
          </span>
        ) : null}
      </span>

      <button
        type="button"
        aria-label={`Speed ${rate}${TIMES}. Change to ${nextRate}${TIMES}`}
        onClick={() => onRateChange?.(nextRate)}
        disabled={!onRateChange}
        // As wide as the longest speed, so cycling 1× to 1.25× never nudges the stop button.
        style={{ minWidth: `calc(${rateChars}ch + 0.5rem)` }}
        className={cn(
          iconButton,
          "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) h-6 px-1 font-medium tabular-nums",
          "disabled:pointer-events-none disabled:opacity-50",
        )}
      >
        <span dir="ltr">{`${rate}${TIMES}`}</span>
      </button>

      <button
        type="button"
        aria-label="Stop reading"
        onClick={onStop}
        className={cn(
          iconButton,
          "text-(color:--chatcn-fg-subtle) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) size-6 [&_svg]:size-3",
        )}
      >
        <SquareIcon className="fill-current" />
      </button>

      <span aria-live="polite" className="sr-only">
        {loading ? "Preparing audio" : status === "paused" ? "Paused" : ""}
      </span>
    </div>
  )
}

/** When a sentence is spoken in the audio, in seconds. Index-aligned with `splitSentences`. */
interface ReadAloudTiming {
  start: number
  end: number
}

/** What `onSynthesize` may return: a URL, or a URL with sentence timings. */
interface ReadAloudSynthesis {
  url: string
  timings?: ReadAloudTiming[]
}

interface UseChatcnReadAloudOptions {
  /** The message text. Spoken by the speech engine and split into sentences for highlighting. */
  text: string
  /** A ready audio URL. Wins over `onSynthesize` and speech. */
  src?: string
  /** Sentence timings for `src`, for highlighting the sentence being read. */
  timings?: ReadAloudTiming[]
  /** Generate speech on demand. Called once; the result is reused for replays. */
  onSynthesize?: (
    text: string,
    options: { signal: AbortSignal },
  ) => Promise<string | ReadAloudSynthesis>
  /** Use the browser's Web Speech API when there is no audio. Default true. */
  speech?: boolean
  /** BCP 47 language for speech, for example `en-GB`. */
  lang?: string
  /** Preferred speech voice name, if installed. */
  voice?: string
  rate?: number
  defaultRate?: number
  onRateChange?: (rate: number) => void
  /** The sentence being read changed. `-1` when nothing is being read. */
  onSentenceChange?: (index: number) => void
  onEnd?: () => void
  onError?: (error: Error) => void
}

/* -------------------------------------------------------------------------------------------------
 * ReadAloud
 * -----------------------------------------------------------------------------------------------*/

export interface ReadAloudProps
  extends UseChatcnReadAloudOptions,
    Omit<React.ComponentProps<"div">, "children" | "onError" | "onRateChange" | "lang"> {
  /** Speeds the speed button cycles through. Default 1, 1.25, 1.5 and 2. */
  rates?: number[]
  /** Tooltip and accessible name of the idle button. Default "Read aloud". */
  label?: string
  disabled?: boolean
}

interface UseChatcnReadAloudResult {
  status: ReadAloudStatus
  /** 0 to 1. */
  progress: number
  /** Seconds read so far. */
  elapsed: number
  /** Length in seconds when known (audio only). */
  duration?: number
  rate: number
  setRate: (rate: number) => void
  /** Index into `sentences` of the one being read, or -1. */
  sentence: number
  sentences: ReadAloudSentence[]
  /** False when there is no audio and the browser has no speech engine. */
  supported: boolean
  engine: "audio" | "speech" | null
  error?: string
  play: () => void
  pause: () => void
  toggle: () => void
  /** Stop and go back to idle. */
  stop: () => void
  retry: () => void
}

/* -------------------------------------------------------------------------------------------------
 * Hook
 * -----------------------------------------------------------------------------------------------*/

function speechAvailable() {
  return typeof window !== "undefined" && "speechSynthesis" in window
}

/**
 * Read a message aloud. Plays `src`, or the URL from `onSynthesize`, through an `Audio` element;
 * with neither, speaks through the Web Speech API one sentence at a time (reliable pause and
 * speed changes, and the sentence index comes for free). Pause and stop are instant.
 */
function useChatcnReadAloud({
  text,
  src,
  timings: timingsProp,
  onSynthesize,
  speech = true,
  lang,
  voice,
  rate: rateProp,
  defaultRate = 1,
  onRateChange,
  onSentenceChange,
  onEnd,
  onError,
}: UseChatcnReadAloudOptions): UseChatcnReadAloudResult {
  const [status, setStatus] = React.useState<ReadAloudStatus>("idle")
  const [progress, setProgress] = React.useState(0)
  const [elapsed, setElapsed] = React.useState(0)
  const [duration, setDuration] = React.useState<number>()
  const [error, setError] = React.useState<string>()
  const [innerRate, setInnerRate] = React.useState(defaultRate)
  const [sentence, setSentence] = React.useState(-1)
  const [canSpeak, setCanSpeak] = React.useState(false)
  const rate = rateProp ?? innerRate

  const sentences = React.useMemo(() => splitSentences(text, lang), [text, lang])
  const engine: "audio" | "speech" | null =
    src || onSynthesize ? "audio" : speech && canSpeak ? "speech" : null

  React.useEffect(() => setCanSpeak(speechAvailable()), [])

  // Refs keep callbacks stable and let event handlers read the latest values.
  const latest = React.useRef({ onSentenceChange, onEnd, onError, rate, text, voice, lang })
  latest.current = { onSentenceChange, onEnd, onError, rate, text, voice, lang }
  const audio = React.useRef<HTMLAudioElement | null>(null)
  const resolved = React.useRef<{ url: string; timings?: ReadAloudTiming[] } | null>(null)
  const abort = React.useRef<AbortController | null>(null)
  const speechPos = React.useRef({ index: 0, char: 0 })
  const speechToken = React.useRef(0)
  const clock = React.useRef({ base: 0, since: 0 })
  const startTimer = React.useRef(0)

  const sentenceRef = React.useRef(-1)
  const report = React.useCallback((index: number) => {
    if (sentenceRef.current === index) return
    sentenceRef.current = index
    setSentence(index)
    latest.current.onSentenceChange?.(index)
  }, [])

  const fail = React.useCallback((message: string) => {
    setStatus("error")
    setError(message)
    latest.current.onError?.(new Error(message))
  }, [])

  /* ------------------------------ audio ------------------------------ */

  const timingsRef = React.useRef(timingsProp)
  timingsRef.current = resolved.current?.timings ?? timingsProp

  const ensureAudio = React.useCallback(
    (url: string) => {
      if (audio.current && audio.current.src === new URL(url, location.href).href)
        return audio.current
      audio.current?.pause()
      const el = new Audio(url)
      el.preload = "auto"
      el.playbackRate = latest.current.rate
      el.addEventListener("loadedmetadata", () => {
        if (Number.isFinite(el.duration)) setDuration(el.duration)
      })
      el.addEventListener("playing", () => setStatus("playing"))
      el.addEventListener("ended", () => {
        setStatus("idle")
        setProgress(0)
        setElapsed(0)
        report(-1)
        latest.current.onEnd?.()
      })
      el.addEventListener("error", () =>
        fail("The audio could not load. Check your connection, then retry."),
      )
      audio.current = el
      return el
    },
    [fail, report],
  )

  // Follow the playhead every frame while audio plays.
  React.useEffect(() => {
    if (engine !== "audio" || status !== "playing") return
    let raf = 0
    const tick = () => {
      const el = audio.current
      if (el) {
        const d = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0
        setElapsed(el.currentTime)
        setProgress(d ? el.currentTime / d : 0)
        const t = timingsRef.current
        if (t) report(t.findIndex((s) => el.currentTime >= s.start && el.currentTime < s.end))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [engine, status, report])

  const playAudio = React.useCallback(async () => {
    setError(undefined)
    let source = src ? { url: src, timings: timingsProp } : resolved.current
    if (!source && onSynthesize) {
      setStatus("loading")
      abort.current?.abort()
      const controller = new AbortController()
      abort.current = controller
      try {
        const result = await onSynthesize(latest.current.text, { signal: controller.signal })
        if (controller.signal.aborted) return
        source = typeof result === "string" ? { url: result } : result
        resolved.current = source
      } catch (err) {
        if (controller.signal.aborted) return
        fail(
          err instanceof Error && err.message
            ? err.message
            : "Speech could not be generated. Try again in a moment.",
        )
        return
      }
    }
    if (!source) return
    const el = ensureAudio(source.url)
    if (el.readyState < 3) setStatus("loading")
    try {
      await el.play()
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return
      fail("Playback was blocked. Press play again to start it.")
    }
  }, [src, timingsProp, onSynthesize, ensureAudio, fail])

  /* ------------------------------ speech ------------------------------ */

  const speakFrom = React.useCallback(
    (index: number, char: number) => {
      const synth = window.speechSynthesis
      const token = ++speechToken.current
      synth.cancel()
      const s = sentences[index]
      if (!s) {
        setStatus("idle")
        setProgress(0)
        setElapsed(0)
        report(-1)
        latest.current.onEnd?.()
        return
      }
      speechPos.current = { index, char }
      const utter = new SpeechSynthesisUtterance(s.text.slice(char))
      utter.rate = latest.current.rate
      if (latest.current.lang) utter.lang = latest.current.lang
      const wanted = latest.current.voice
      if (wanted) {
        const match = synth.getVoices().find((v) => v.name === wanted)
        if (match) utter.voice = match
      }
      const total = latest.current.text.length || 1
      utter.onstart = () => {
        if (token !== speechToken.current) return
        window.clearTimeout(startTimer.current)
        clock.current.since = performance.now()
        setStatus("playing")
        report(index)
        setProgress(s.start / total)
      }
      utter.onboundary = (event) => {
        if (token !== speechToken.current) return
        const at = char + event.charIndex
        speechPos.current = { index, char: at }
        setProgress((s.start + at) / total)
      }
      utter.onend = () => {
        if (token !== speechToken.current) return
        speakFrom(index + 1, 0)
      }
      utter.onerror = (event) => {
        if (token !== speechToken.current) return
        if (event.error === "interrupted" || event.error === "canceled") return
        fail("Speech stopped unexpectedly. Check your system voices, then retry.")
      }
      synth.speak(utter)
      // Some engines never start without installed voices: fail loudly instead of hanging.
      window.clearTimeout(startTimer.current)
      startTimer.current = window.setTimeout(() => {
        if (token === speechToken.current && !synth.speaking)
          fail("Speech did not start. Check that a system voice is installed, then retry.")
      }, 5000)
    },
    [sentences, fail, report],
  )

  // Elapsed time for speech: a clock that only runs while speaking.
  React.useEffect(() => {
    if (engine !== "speech" || status !== "playing") return
    const id = window.setInterval(() => {
      const c = clock.current
      setElapsed(c.base + (performance.now() - c.since) / 1000)
    }, 250)
    return () => window.clearInterval(id)
  }, [engine, status])

  /* ------------------------------ controls ------------------------------ */

  const play = React.useCallback(() => {
    if (engine === "audio") return void playAudio()
    if (engine !== "speech") return
    setError(undefined)
    if (status === "idle" || status === "error") {
      clock.current = { base: 0, since: performance.now() }
      setElapsed(0)
      setStatus("loading")
      speakFrom(0, 0)
      return
    }
    clock.current.since = performance.now()
    setStatus("loading")
    speakFrom(speechPos.current.index, speechPos.current.char)
  }, [engine, status, playAudio, speakFrom])

  const pause = React.useCallback(() => {
    if (engine === "audio") {
      audio.current?.pause()
      setStatus("paused")
      return
    }
    if (engine === "speech") {
      // Cancel rather than speechSynthesis.pause(): resuming is unreliable across browsers.
      speechToken.current++
      window.clearTimeout(startTimer.current)
      window.speechSynthesis.cancel()
      const c = clock.current
      if (status === "playing") c.base += (performance.now() - c.since) / 1000
      setStatus("paused")
    }
  }, [engine, status])

  const stop = React.useCallback(() => {
    abort.current?.abort()
    speechToken.current++
    window.clearTimeout(startTimer.current)
    if (speechAvailable()) window.speechSynthesis.cancel()
    if (audio.current) {
      audio.current.pause()
      audio.current.currentTime = 0
    }
    speechPos.current = { index: 0, char: 0 }
    setStatus("idle")
    setProgress(0)
    setElapsed(0)
    setError(undefined)
    report(-1)
  }, [report])

  const toggle = React.useCallback(() => {
    // While audio is still being prepared there is nothing to pause: cancel instead.
    if (status === "loading") stop()
    else if (status === "playing") pause()
    else play()
  }, [status, pause, play, stop])

  const setRate = React.useCallback(
    (next: number) => {
      if (rateProp === undefined) setInnerRate(next)
      onRateChange?.(next)
      latest.current.rate = next
      if (audio.current) audio.current.playbackRate = next
      // Speech cannot change speed mid-utterance: restart the current sentence where it was.
      if (engine === "speech" && status === "playing")
        speakFrom(speechPos.current.index, speechPos.current.char)
    },
    [rateProp, onRateChange, engine, status, speakFrom],
  )

  const retry = React.useCallback(() => {
    if (engine === "audio" && !src) resolved.current = null
    if (audio.current?.error) audio.current = null
    play()
  }, [engine, src, play])

  // A new text or source starts over.
  React.useEffect(() => {
    void text
    void src
    resolved.current = null
    setStatus("idle")
    setProgress(0)
    setElapsed(0)
    return () => {
      abort.current?.abort()
      speechToken.current++
      window.clearTimeout(startTimer.current)
      if (speechAvailable()) window.speechSynthesis.cancel()
      audio.current?.pause()
      audio.current = null
    }
  }, [text, src])

  return {
    status,
    progress,
    elapsed,
    duration,
    rate,
    setRate,
    sentence,
    sentences,
    supported: engine !== null,
    engine,
    error,
    play,
    pause,
    toggle,
    stop,
    retry,
  }
}

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

export function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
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

const iconNode7: IconNode = [
  ["path", {"d":"M4.5 8.5h1.63a1.5 1.5 0 0 0 1.06-.44l1.68-1.68a1.25 1.25 0 0 1 2.13.89v9.46a1.25 1.25 0 0 1-2.13.89l-1.68-1.68a1.5 1.5 0 0 0-1.06-.44H4.5A1.5 1.5 0 0 1 3 14v-4a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"M14.93 9.03a4 4 0 0 1 0 5.94"}],
  ["path", {"d":"M17.18 5.7a8 8 0 0 1 0 12.6"}],
]

export const Volume2Icon: Icon = /* @__PURE__ */ createIcon("volume-2", iconNode7)

/**
 * Read a message aloud. An icon button in the message actions that turns into a compact player:
 * idle, preparing audio, playing, paused and failed. Give it `src`, or `onSynthesize` that
 * returns a URL; with neither it speaks through the browser's Web Speech API when there is one,
 * and says so when there is not. Pair with `ReadAloudText` to mark the sentence being read.
 */
export function ReadAloud({
  text,
  src,
  timings,
  onSynthesize,
  speech,
  lang,
  voice,
  rate,
  defaultRate,
  onRateChange,
  onSentenceChange,
  onEnd,
  onError,
  rates = DEFAULT_RATES,
  label = "Read aloud",
  disabled = false,
  className,
  ...props
}: ReadAloudProps) {
  const reader = useChatcnReadAloud({
    text,
    src,
    timings,
    onSynthesize,
    speech,
    lang,
    voice,
    rate,
    defaultRate,
    onRateChange,
    onSentenceChange,
    onEnd,
    onError,
  })
  const [instant, setInstant] = React.useState(false)
  const idleRef = React.useRef<HTMLButtonElement>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const wasOpen = React.useRef(false)

  const open = reader.status !== "idle"
  // When the player closes with focus inside it, hand focus back to the button.
  React.useEffect(() => {
    if (wasOpen.current && !open && wrapRef.current?.contains(document.activeElement))
      idleRef.current?.focus()
    if (!wasOpen.current && open && instant)
      wrapRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
    wasOpen.current = open
  })
  const focusWithin = () => wrapRef.current?.contains(document.activeElement) ?? false

  return (
    <div
      ref={wrapRef}
      data-slot="read-aloud"
      data-read-aloud-state={reader.status}
      className={cn("inline-flex min-w-0 items-center", className)}
      {...props}
    >
      {open ? (
        <ReadAloudPlayer
          status={reader.status as Exclude<ReadAloudStatus, "idle">}
          progress={reader.progress}
          elapsed={reader.elapsed}
          duration={reader.duration}
          rate={reader.rate}
          rates={rates}
          onRateChange={reader.setRate}
          onToggle={reader.toggle}
          onStop={() => {
            const keep = focusWithin()
            reader.stop()
            if (keep) requestAnimationFrame(() => idleRef.current?.focus())
          }}
          onRetry={reader.retry}
          errorText={reader.error}
          instant={instant}
        />
      ) : (
        <Tooltip
          content={reader.supported ? label : "Read aloud needs speech support in this browser"}
        >
          <Button
            ref={idleRef}
            size="icon-sm"
            aria-label={label}
            aria-disabled={!reader.supported || disabled || undefined}
            data-slot="read-aloud-button"
            onClick={(event) => {
              if (!reader.supported || disabled) return
              // Keyboard opens skip the animation and move focus into the player.
              setInstant(event.detail === 0)
              reader.play()
            }}
            className={cn(
              "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) relative",
              "pointer-coarse:after:absolute pointer-coarse:after:-inset-2 pointer-coarse:after:content-['']",
              (!reader.supported || disabled) &&
                "hover:text-(color:--chatcn-fg-subtle) cursor-default opacity-50 hover:bg-transparent",
            )}
          >
            <Volume2Icon className="rtl:-scale-x-100" />
          </Button>
        </Tooltip>
      )}
    </div>
  )
}

export default ReadAloud
