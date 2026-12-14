"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-rate-limit-banner")) {
  const style = document.createElement("style")
  style.id = "chatcn-rate-limit-banner"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/** `approaching`: a few left, keep going. `reached`: sending is paused until the reset. */
export type RateLimitState = "approaching" | "reached"

export interface RateLimitBannerProps extends Omit<React.ComponentProps<"div">, "title"> {
  state: RateLimitState
  /** What is left, for `approaching`: 5. */
  remaining?: number
  /** What the limit counts. Default "messages". */
  unit?: string
  /** When the limit resets. Drives the live countdown. */
  resetsAt?: number | Date | string
  /** The model that hit the limit, for the copy: "Claude Opus 5.5". */
  model?: string
  /** A model that still has room. Shows "Use {fallbackModel}". */
  fallbackModel?: string
  onSwitchModel?: () => void
  /** The upgrade slot, or another action. */
  action?: React.ReactNode
  /** Hide an `approaching` banner. Shows a close button. */
  onDismiss?: () => void
  /** Called once when the countdown ends, so you can lift the pause. */
  onReset?: () => void
  /** `docked` tucks under the composer's top edge; `inline` stands alone. Default `docked`. */
  variant?: "docked" | "inline"
  /** Override the main line. */
  title?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * useChatcnSettingsCountdown
 * -----------------------------------------------------------------------------------------------*/

interface CountdownOptions {
  /** Called once when the countdown reaches zero. */
  onDone?: () => void
  /**
   * Tick interval in ms. Default `auto`: every second under an hour, every 15 seconds above it,
   * because a label that reads "3 h 12 m" has nothing new to say each second.
   */
  interval?: number | "auto"
  /** Pause ticking, for example while the element is off screen. */
  paused?: boolean
}

interface Countdown {
  /** Milliseconds left, never below zero. Undefined without a target, and before mount. */
  remainingMs: number | undefined
  done: boolean
  /** `1:42:07`, for live clocks. */
  clock: string
  /** `3 h 12 m`, for reset labels. */
  short: string
  /** The target as a Date, for `formatResetTime` or a `<time>` element. */
  at: Date | undefined
  /** The clock the countdown last read; undefined before mount. Pass it to formatResetTime. */
  now: Date | undefined
}

function toTime(target: number | Date | string | undefined) {
  if (target === undefined) return undefined
  const t = target instanceof Date ? target.getTime() : new Date(target).getTime()
  return Number.isFinite(t) ? t : undefined
}

/** A live countdown clock: `1:42:07` past an hour, `4:09` under it. Pair with `tabular-nums`. */
function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const ss = String(s).padStart(2, "0")
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${ss}`
  return `${m}:${ss}`
}

/* -------------------------------------------------------------------------------------------------
 * Formatting
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

/**
 * A calm, rounded duration for reset labels: `3 h 12 m`, `12 m`, `under 1 m`, `2 d 4 h`.
 * Rounds up, so a limit never claims to reset sooner than it does.
 */
function formatDurationShort(ms: number) {
  const minutes = Math.ceil(Math.max(0, ms) / 60_000)
  if (minutes < 1) return `under 1${NBSP}m`
  if (minutes < 60) return `${minutes}${NBSP}m`
  const hours = Math.floor(minutes / 60)
  const restM = minutes % 60
  if (hours < 24) return restM ? `${hours}${NBSP}h ${restM}${NBSP}m` : `${hours}${NBSP}h`
  const days = Math.floor(hours / 24)
  const restH = hours % 24
  return restH ? `${days}${NBSP}d ${restH}${NBSP}h` : `${days}${NBSP}d`
}

/**
 * Time left until `target`, ticking on a timer that only runs while something is counting.
 * Used by the usage meter and the rate limit banner. `onDone` fires once at zero.
 */
function useChatcnSettingsCountdown(
  target: number | Date | string | undefined,
  { onDone, interval = "auto", paused = false }: CountdownOptions = {},
): Countdown {
  const end = toTime(target)
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  // Until then a countdown with a target shows nothing rather than a wrong time.
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => setNow(Date.now()), [])
  const onDoneRef = React.useRef(onDone)
  onDoneRef.current = onDone
  const firedFor = React.useRef<number | undefined>(undefined)

  const remainingMs = end === undefined || now === null ? undefined : Math.max(0, end - now)
  const waiting = end !== undefined && now === null
  const done = remainingMs === 0

  React.useEffect(() => {
    if (end === undefined || paused) return
    let id = 0
    const tick = () => {
      const t = Date.now()
      setNow(t)
      const left = end - t
      if (left <= 0) return
      const step = interval === "auto" ? (left > 3_600_000 ? 15_000 : 1000) : interval
      // Align second ticks to the wall clock so the display never skips a digit.
      const delay = step === 1000 ? left % 1000 || 1000 : step
      id = window.setTimeout(tick, delay)
    }
    tick()
    return () => window.clearTimeout(id)
  }, [end, interval, paused])

  React.useEffect(() => {
    if (!done || end === undefined || firedFor.current === end) return
    firedFor.current = end
    onDoneRef.current?.()
  }, [done, end])

  return {
    remainingMs,
    done,
    clock: waiting ? "" : formatCountdown(remainingMs ?? 0),
    short: waiting ? "" : formatDurationShort(remainingMs ?? 0),
    at: end === undefined ? undefined : new Date(end),
    now: now === null ? undefined : new Date(now),
  }
}

/** Wall clock for a reset time: `3:00 PM` today, `Mon 9:00 AM` within a week, else a date. */
function formatResetTime(at: Date, now = new Date(), locale?: string) {
  const time = at.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })
  const sameDay = at.toDateString() === now.toDateString()
  if (sameDay) return time
  const days = (at.getTime() - now.getTime()) / 86_400_000
  if (days < 6) return `${at.toLocaleDateString(locale, { weekday: "short" })} ${time}`
  return at.toLocaleDateString(locale, { month: "short", day: "numeric" })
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
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M5.5 2.75h13"}],
  ["path", {"d":"M5.5 21.25h13"}],
  ["path", {"d":"M7.25 5.75v.46a2.5 2.5 0 0 0 .73 1.77l8.04 8.04a2.5 2.5 0 0 1 .73 1.77v.46"}],
  ["path", {"d":"M16.75 5.75v.46a2.5 2.5 0 0 1-.73 1.77l-1.9 1.9"}],
  ["path", {"d":"m9.88 14.12-1.9 1.9a2.5 2.5 0 0 0-.73 1.77v.46"}],
]

const HourglassIcon: Icon = /* @__PURE__ */ createIcon("hourglass", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 6.75v4.26a1.75 1.75 0 0 0 .85 1.5l2.9 1.74"}],
]

const ClockIcon: Icon = /* @__PURE__ */ createIcon("clock", iconNode3)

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

const iconNode4: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode4)

/**
 * Rate limit notice that docks above the composer. Approaching says how many are left and when
 * they reset, relative to now. Reached says when sending comes back, with a live countdown in tabular figures, and
 * offers a model that still has room. Screen readers hear the state, never each second.
 */
export function RateLimitBanner({
  state,
  remaining,
  unit = "messages",
  resetsAt,
  model,
  fallbackModel,
  onSwitchModel,
  action,
  onDismiss,
  onReset,
  variant = "docked",
  title,
  className,
  ...props
}: RateLimitBannerProps) {
  const countdown = useChatcnSettingsCountdown(resetsAt, {
    onDone: onReset,
    interval: state === "reached" ? 1000 : "auto",
  })
  const resetTime = countdown.at
    ? formatResetTime(countdown.at, countdown.now ?? countdown.at)
    : undefined
  const reset = state === "reached" && countdown.done

  const one = unit.replace(/s$/, "")
  // Approaching reads relative to now ("resets in 2 h 24 m"), with the wall clock on hover.
  const resetsIn =
    countdown.at && !countdown.done ? (
      <>
        {", resets in "}
        <time
          dateTime={countdown.at.toISOString()}
          title={resetTime}
          className="tabular-nums"
          data-slot="rate-limit-resets-in"
        >
          {countdown.short}
        </time>
      </>
    ) : null
  const main =
    title ??
    (reset ? (
      "Your limit has reset"
    ) : state === "approaching" ? (
      <>
        {remaining !== undefined
          ? `${remaining} ${remaining === 1 ? one : unit} left`
          : "You're close to your limit"}
        {resetsIn}
      </>
    ) : (
      `You've reached your ${model ? `${model} ` : ""}limit`
    ))

  const sub = reset
    ? "You can send messages again."
    : state === "reached"
      ? resetTime
        ? `Sending resumes at ${resetTime}.`
        : "Sending resumes when the limit resets."
      : fallbackModel
        ? `Switch to ${fallbackModel} when you run out.`
        : undefined

  return (
    <div
      role="status"
      data-slot="rate-limit-banner"
      data-rate-limit-state={reset ? "reset" : state}
      data-variant={variant}
      className={cn(
        "text-[0.8125rem]/[1.25rem] bg-(color:--chatcn-bg-subtle) flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 py-2 ps-3.5 pe-2",
        "shadow-(--chatcn-shadow-border) forced-colors:outline-1 forced-colors:outline-solid",
        "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0",
        "motion-reduce:starting:translate-y-0",
        variant === "docked"
          ? "rounded-t-(--chatcn-radius-xl) mx-3 -mb-px pb-[calc(0.5rem+1px)]"
          : "rounded-(--chatcn-radius-lg)",
        className,
      )}
      {...props}
    >
      <span
        key={reset ? "reset" : state}
        aria-hidden="true"
        className={cn(
          "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
          "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
          reset
            ? "text-(color:--chatcn-green)"
            : state === "reached"
              ? "text-(color:--chatcn-red)"
              : "text-(color:--chatcn-amber)",
        )}
      >
        {reset ? <CheckIcon /> : state === "reached" ? <HourglassIcon /> : <ClockIcon />}
      </span>

      {/* The copy keeps a readable width; on a narrow row the actions wrap under it instead. */}
      <p className="flex min-w-[min(12rem,100%)] flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="text-(color:--chatcn-fg) font-medium">{main}</span>
        {sub ? <span className="text-(color:--chatcn-fg-muted)">{sub}</span> : null}
      </p>

      {state === "reached" && !reset && countdown.remainingMs !== undefined ? (
        <span
          aria-hidden="true"
          data-slot="rate-limit-countdown"
          className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) shrink-0 font-medium tabular-nums"
        >
          {countdown.clock}
        </span>
      ) : null}

      {(fallbackModel && onSwitchModel && !reset) ||
      action ||
      (onDismiss && state === "approaching") ? (
        <div className="flex shrink-0 items-center gap-1.5">
          {fallbackModel && onSwitchModel && !reset ? (
            <Button
              size="sm"
              variant={state === "reached" ? "solid" : "outline"}
              onClick={onSwitchModel}
              className="pointer-coarse:h-11"
            >
              Use {fallbackModel}
            </Button>
          ) : null}
          {reset ? null : action}
          {onDismiss && state === "approaching" ? (
            <Button
              size="icon-sm"
              aria-label="Dismiss"
              onClick={onDismiss}
              className="pointer-coarse:size-11"
            >
              <XIcon />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default RateLimitBanner
