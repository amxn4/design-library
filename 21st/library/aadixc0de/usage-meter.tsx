"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-red-border:oklch(0.890 0.055 20);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-red-border:oklch(0.660 0.190 22 / 0.34);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-usage-meter")) {
  const style = document.createElement("style")
  style.id = "chatcn-usage-meter"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface UsageMeterItemProps extends Omit<React.ComponentProps<"div">, "children"> {
  label: React.ReactNode
  /** Amount used, in `unit`s. For a percentage-only limit, pass a fraction with `limit={1}`. */
  used: number
  limit: number
  /** "messages", "credits", "hours". Omit to show a percentage instead of counts. */
  unit?: string
  /** When the limit resets. Shows "Resets in 3 h 12 m" ticking down, or a wall clock past a day. */
  resetsAt?: number | Date | string
  /** Override the reset line, for limits that never reset ("Monthly credits roll over"). */
  resetLabel?: React.ReactNode
  /** Fraction at which the meter warns. Default 0.8. */
  warnAt?: number
  /** Extra usage is on: past the limit the bar stays full and the overage shows as text. */
  overage?: React.ReactNode
  /** An admin set this limit. Shows a lock and this note. */
  adminNote?: React.ReactNode
  /** Called once when `resetsAt` passes, so you can refetch. */
  onReset?: () => void
  /** Format numbers. Default `toLocaleString`. */
  format?: (n: number) => string
}

/* -------------------------------------------------------------------------------------------------
 * UsageMeterItem
 * -----------------------------------------------------------------------------------------------*/

export type UsageLevel = "normal" | "warning" | "exhausted"

function levelOf(fraction: number, warnAt: number): UsageLevel {
  if (fraction >= 1) return "exhausted"
  if (fraction >= warnAt) return "warning"
  return "normal"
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
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode)

/**
 * One limit. Under the warning line the bar wears the accent; past it, amber; at the limit, red,
 * and the percentage turns into a Limit reached tag. The words and the weight shift carry the
 * warning too, so it survives grayscale and forced colors.
 */
export function UsageMeterItem({
  label,
  used,
  limit,
  unit,
  resetsAt,
  resetLabel,
  warnAt = 0.8,
  overage,
  adminNote,
  onReset,
  format = (n) => n.toLocaleString(),
  className,
  ...props
}: UsageMeterItemProps) {
  const fraction = limit > 0 ? used / limit : 0
  const shown = Math.max(0, Math.min(1, fraction))
  const level = levelOf(fraction, warnAt)
  const percent = Math.min(100, Math.round(fraction * 100))
  const countdown = useChatcnSettingsCountdown(resetsAt, { onDone: onReset })
  const labelId = React.useId()
  const over = overage !== undefined && overage !== null && overage !== false

  const amount = unit
    ? `${format(Math.min(used, over ? used : limit))} / ${format(limit)} ${unit}`
    : `${percent}% used`

  let reset: React.ReactNode = resetLabel
  if (reset === undefined && countdown.at) {
    reset =
      countdown.remainingMs !== undefined && countdown.remainingMs < 86_400_000
        ? countdown.done
          ? "Resetting now"
          : `Resets in ${countdown.short}`
        : `Resets ${formatResetTime(countdown.at, countdown.now ?? countdown.at)}`
  }

  return (
    <div
      data-slot="usage-meter-item"
      data-usage-level={level}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <span id={labelId} className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 truncate font-medium">
          {label}
        </span>
        {level === "exhausted" && !over ? (
          <span className="text-[0.75rem]/[1rem] bg-(color:--chatcn-red-bg) text-(color:--chatcn-red) rounded-(--chatcn-radius-xs) inline-flex h-5 shrink-0 items-center px-1.5 font-medium shadow-[inset_0_0_0_1px_var(--chatcn-red-border)]">
            Limit reached
          </span>
        ) : (
          <span
            className={cn(
              "text-[0.75rem]/[1rem] shrink-0 tabular-nums",
              level === "normal" ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)",
            )}
          >
            {amount}
          </span>
        )}
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: native <meter> cannot be styled consistently across browsers */}
      <div
        role="meter"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={unit ? `${format(used)} of ${format(limit)} ${unit}` : `${percent}% used`}
        className="bg-(color:--chatcn-fill-active) relative h-1.5 w-full overflow-hidden rounded-full"
      >
        <span
          className={cn(
            "block h-full origin-left rounded-full rtl:origin-right",
            "ease-(--chatcn-ease-out) transition-[transform,background-color] duration-280 motion-reduce:transition-none",
            level === "normal"
              ? "bg-(color:--chatcn-accent)"
              : level === "warning"
                ? "bg-(color:--chatcn-amber)"
                : "bg-(color:--chatcn-red)",
            "forced-colors:bg-[CanvasText]",
          )}
          style={{ transform: `scaleX(${shown})` }}
        />
        {/* The warning line, so people can see how close they are before it changes. */}
        {level === "normal" && warnAt < 1 ? (
          <span
            aria-hidden="true"
            className="bg-(color:--chatcn-bg) absolute inset-y-0 w-px"
            style={{ insetInlineStart: `${warnAt * 100}%` }}
          />
        ) : null}
      </div>
      {reset || over || adminNote ? (
        <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          {reset ? (
            countdown.at && resetLabel === undefined ? (
              // The other reading on hover: the wall clock under a day, the time left past it.
              <time
                dateTime={countdown.at.toISOString()}
                title={
                  countdown.remainingMs !== undefined && countdown.remainingMs < 86_400_000
                    ? formatResetTime(countdown.at, countdown.now ?? countdown.at)
                    : `In ${countdown.short}`
                }
              >
                {reset}
              </time>
            ) : (
              <span>{reset}</span>
            )
          ) : null}
          {over ? <span className="text-(color:--chatcn-fg-muted)">{overage}</span> : null}
          {adminNote ? (
            <span className="inline-flex items-center gap-1">
              <LockIcon aria-hidden="true" className="size-3" />
              {adminNote}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * UsageMeter
 * -----------------------------------------------------------------------------------------------*/

export interface UsageMeterProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: React.ReactNode
  /** Plan name next to the title: "Pro". */
  plan?: React.ReactNode
  description?: React.ReactNode
  /** The upgrade slot, or any action on the end side of the header. */
  action?: React.ReactNode
  /** Footer line under the meters, such as "Usage updates every few minutes". */
  footer?: React.ReactNode
}

/**
 * Plan usage: one `UsageMeterItem` per limit (session, weekly, per model, credits), each with a
 * bar, tabular numbers and when it resets. A title row carries the plan and an upgrade slot.
 */
export function UsageMeter({
  title = "Plan usage",
  plan,
  description,
  action,
  footer,
  className,
  children,
  ...props
}: UsageMeterProps) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      data-slot="usage-meter"
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col gap-4", className)}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
          <h3 id={id} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex items-center gap-2 font-medium">
            {title}
            {plan ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) rounded-(--chatcn-radius-xs) inline-flex h-5 items-center px-1.5 font-medium shadow-[inset_0_0_0_1px_var(--chatcn-border)]">
                {plan}
              </span>
            ) : null}
          </h3>
          {description ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{description}</p>
          ) : null}
        </div>
        {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      </div>
      <div className="flex flex-col gap-5">{children}</div>
      {footer ? <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">{footer}</p> : null}
    </section>
  )
}

export default UsageMeter
