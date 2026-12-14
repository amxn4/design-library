"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-border:oklch(0.890 0.075 80);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-border:oklch(0.880 0.055 255);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-border:oklch(0.880 0.065 155);--chatcn-radius-lg:12px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-border:oklch(0.780 0.150 74 / 0.32);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-border:oklch(0.690 0.150 252 / 0.36);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-border:oklch(0.740 0.160 152 / 0.32);--chatcn-red:var(--destructive, oklch(0.700 0.175 22))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-reconnect-strip")) {
  const style = document.createElement("style")
  style.id = "chatcn-reconnect-strip"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type ReconnectStatus = "online" | "offline" | "connecting" | "restored"

export interface ReconnectStripProps extends Omit<React.ComponentProps<"div">, "children"> {
  status: ReconnectStatus
  /** Seconds until the next automatic try, while offline. */
  retryIn?: number
  onRetryNow?: () => void
  /** How long "Back online" stays before the pill leaves. Default 1800 ms. */
  restoredMs?: number
  /** Called once the restored pill has left, so you can set status back to online. */
  onSettled?: () => void
}

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribeReduced(cb: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {}
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

const readReduced = () =>
  typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED).matches

/** True when the person asked for less motion. Movement goes; short fades stay. */
function useReducedMotion(): boolean {
  return React.useSyncExternalStore(subscribeReduced, readReduced, () => false)
}

/** The kit's curves, for `style` and the Web Animations API. */
const MICRO_EASE = {
  /** Enters and state changes: fast start, long settle. */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** Things that move across the screen. */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** Exits: leaves at once, no lingering tail. */
  exit: "cubic-bezier(0.4, 0, 1, 1)",
} as const

type RunCheckStatus = "queued" | "running" | "done" | "error"

interface RunCheckProps extends Omit<React.ComponentProps<"svg">, "children"> {
  status: RunCheckStatus
  /** Rendered size in px. Default 16. */
  size?: number
  /** Accessible names. Defaults: Queued, Running, Done, Failed. */
  labels?: Partial<Record<RunCheckStatus, string>>
}

// Geometry on the kit's 24 grid. One pen path per ending: the ring, then a lead that runs out of
// the ring, then the mark. Finishing slides a window along that path, so the ring itself turns
// into the check (or the cross) instead of being swapped for one.
const R = 9

const RING = 2 * Math.PI * R

const dist = (a: number[], b: number[]) =>
  Math.hypot((a[0] ?? 0) - (b[0] ?? 0), (a[1] ?? 0) - (b[1] ?? 0))

// The cross: the ring starts at its top left, runs once round, then dives through the centre as
// the first bar. The second bar draws on its own a beat later.
const D = R * Math.SQRT1_2

const X0 = [12 - D, 12 - D]

const crossLead = dist(X0, [8.75, 8.75])

const crossBar = dist([8.75, 8.75], [15.25, 15.25])

const CHECK = [
  [3, 12],
  [8, 12.4],
  [10.75, 15.25],
  [16.5, 8.75],
]

const checkLead = dist(CHECK[0] as number[], CHECK[1] as number[])

const checkMark =
  dist(CHECK[1] as number[], CHECK[2] as number[]) +
  dist(CHECK[2] as number[], CHECK[3] as number[])

const CLOSE_MS = 240

const easeOut = (t: number) => 1 - (1 - t) ** 3

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

const TRAVEL_MS = 460

const DEFAULT_LABELS: Record<RunCheckStatus, string> = {
  queued: "Queued",
  running: "Running",
  done: "Done",
  error: "Failed",
}

const crossPath = `M${X0.join(" ")}A9 9 0 1 1 ${12 + D} ${12 + D}A9 9 0 1 1 ${X0.join(" ")}L8.75 8.75L15.25 15.25`

const checkPath = `M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12L${CHECK.slice(1)
  .map((p) => p.join(" "))
  .join("L")}`

/**
 * The status mark for a step, a tool call or a whole run. While it works the arc spins and
 * breathes; when it finishes the arc closes into a full ring, and the ring's own stroke runs out
 * of the circle and becomes the check, its tail drawing in behind it like one pen stroke. A
 * failure ends the same way in a cross. Same 24 grid, stroke and caps as the kit's icons, so it
 * sits in any row of text.
 */
function RunCheck({ status, size = 16, labels, className, style, ...props }: RunCheckProps) {
  const reduced = useReducedMotion()
  const spinRef = React.useRef<SVGCircleElement>(null)
  const penRef = React.useRef<SVGPathElement>(null)
  const barRef = React.useRef<SVGPathElement>(null)
  // What the pen is showing right now, kept across renders so a change can start from it.
  const shown = React.useRef<RunCheckStatus>(status)

  React.useEffect(() => {
    const spin = spinRef.current
    const pen = penRef.current
    const bar = barRef.current
    if (!spin || !pen || !bar) return
    const from = shown.current
    shown.current = status
    let frame = 0
    const settled = (s: RunCheckStatus) => {
      spin.style.opacity = s === "running" || s === "queued" ? "1" : "0"
      spin.setAttribute("stroke-dasharray", s === "queued" ? "1.6 3.1" : `${RING * 0.3} ${RING}`)
      pen.style.opacity = s === "done" || s === "error" ? "1" : "0"
      const total = s === "error" ? RING + crossLead + crossBar : RING + checkLead + checkMark
      const mark = s === "error" ? crossBar : checkMark
      pen.setAttribute("stroke-dasharray", `${mark} ${total + 4}`)
      pen.setAttribute("stroke-dashoffset", String(-(total - mark)))
      bar.style.opacity = s === "error" ? "1" : "0"
      bar.setAttribute("stroke-dashoffset", "0")
    }

    if (status === "running") {
      settled("running")
      if (reduced) return
      // Head and tail move at different speeds, so the arc breathes as it turns.
      const t0 = performance.now()
      const tick = (now: number) => {
        const t = (now - t0) / 1000
        const length = RING * (0.16 + 0.5 * (0.5 - 0.5 * Math.cos(t * Math.PI * 1.25)))
        spin.setAttribute("stroke-dasharray", `${length} ${RING}`)
        spin.setAttribute("transform", `rotate(${(t * 400) % 360} 12 12)`)
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
      return () => cancelAnimationFrame(frame)
    }

    const finishing = (status === "done" || status === "error") && from !== status
    if (!finishing || reduced || from === "done" || from === "error") {
      settled(status)
      if (finishing || reduced) {
        const node = status === "done" || status === "error" ? pen : spin
        node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 })
      }
      return
    }

    // 1. The arc closes into a full ring (a full ring looks the same at any rotation, which is
    //    what lets the pen path take over without a seam). 2. The pen window slides off the ring
    //    and into the mark, its tail retracting behind it.
    const error = status === "error"
    const lead = error ? crossLead : checkLead
    const mark = error ? crossBar : checkMark
    const total = RING + lead + mark
    const startLength =
      Number.parseFloat(spin.getAttribute("stroke-dasharray") ?? "0") || RING * 0.3
    const startAngle = Number.parseFloat(
      /rotate\(([-\d.]+)/.exec(spin.getAttribute("transform") ?? "")?.[1] ?? "0",
    )
    pen.style.opacity = "0"
    bar.style.opacity = "0"
    bar.setAttribute("stroke-dashoffset", String(crossBar))
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = now - t0
      if (t < CLOSE_MS) {
        const k = easeOut(t / CLOSE_MS)
        spin.style.opacity = "1"
        spin.setAttribute("stroke-dasharray", `${startLength + (RING - startLength) * k} ${RING}`)
        spin.setAttribute("transform", `rotate(${startAngle + 140 * k} 12 12)`)
      } else {
        spin.style.opacity = "0"
        pen.style.opacity = "1"
        const k = easeInOut(Math.min(1, (t - CLOSE_MS) / TRAVEL_MS))
        const visible = RING + (mark - RING) * k
        const start = (total - mark) * k
        pen.setAttribute("stroke-dasharray", `${visible} ${total + 4}`)
        pen.setAttribute("stroke-dashoffset", String(-start))
        if (error) {
          const b = Math.min(1, Math.max(0, (t - CLOSE_MS - TRAVEL_MS * 0.55) / 220))
          bar.style.opacity = b > 0 ? "1" : "0"
          bar.setAttribute("stroke-dashoffset", String(crossBar * (1 - easeOut(b))))
        }
        if (t >= CLOSE_MS + TRAVEL_MS + (error ? 120 : 0)) return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [status, reduced])

  const label = labels?.[status] ?? DEFAULT_LABELS[status]
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-slot="run-check"
      data-run-state={status}
      className={cn(
        "shrink-0 overflow-visible transition-colors duration-200",
        status === "done"
          ? "text-(color:--chatcn-green)"
          : status === "error"
            ? "text-(color:--chatcn-red)"
            : status === "queued"
              ? "text-(color:--chatcn-fg-faint)"
              : "text-(color:--chatcn-blue)",
        className,
      )}
      style={style}
      {...props}
    >
      <circle
        ref={spinRef}
        cx="12"
        cy="12"
        r={R}
        stroke="currentColor"
        strokeDasharray={status === "queued" ? "1.6 3.1" : `${RING * 0.3} ${RING}`}
        style={{ opacity: status === "running" || status === "queued" ? 1 : 0 }}
      />
      <path
        ref={penRef}
        d={status === "error" ? crossPath : checkPath}
        stroke="currentColor"
        style={{ opacity: status === "done" || status === "error" ? 1 : 0 }}
      />
      <path
        ref={barRef}
        d="M15.25 8.75L8.75 15.25"
        stroke="currentColor"
        strokeDasharray={`${crossBar} ${crossBar + 4}`}
        style={{ opacity: status === "error" ? 1 : 0 }}
      />
    </svg>
  )
}

/** Three arcs and a dot. Connecting lights them from the centre out, over and over. */
function Signal({ connecting }: { connecting: boolean }) {
  const arcs = [
    "M9.2 15.3a4 4 0 0 1 5.6 0",
    "M6.4 12.5a8 8 0 0 1 11.2 0",
    "M3.6 9.7a12 12 0 0 1 16.8 0",
  ]
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
    >
      <circle cx="12" cy="18.6" r="1.1" className="fill-current stroke-none" />
      {arcs.map((d, i) => (
        <path
          key={d}
          d={d}
          className={cn(
            connecting
              ? "motion-safe:animate-[chatcn-signal_1.2s_ease-in-out_infinite] motion-reduce:opacity-60"
              : "opacity-25",
          )}
          style={connecting ? { animationDelay: `${i * 0.18}s` } : undefined}
        />
      ))}
      {connecting ? null : <path d="M4 4L20 20" />}
      <style>{"@keyframes chatcn-signal{0%,100%{opacity:.2}40%{opacity:1}}"}</style>
    </svg>
  )
}

/**
 * The connection, said once and then gone. Losing it slides a slim amber strip down from the top
 * edge of the thread with the seconds to the next try and a way to try now; while it reconnects
 * the strip turns blue and the signal arcs light one after another from the centre out; when it
 * is back it turns green with a check and slides away by itself. It never covers the composer
 * and never stacks.
 */
export function ReconnectStrip({
  status,
  retryIn,
  onRetryNow,
  restoredMs = 1800,
  onSettled,
  className,
  ...props
}: ReconnectStripProps) {
  const reduced = useReducedMotion()
  const [mounted, setMounted] = React.useState(status !== "online")
  const ref = React.useRef<HTMLDivElement>(null)
  const settled = React.useRef(onSettled)
  settled.current = onSettled

  React.useEffect(() => {
    if (status !== "online") setMounted(true)
  }, [status])

  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el || !mounted || status === "online") return
    if (status === "offline" && !el.dataset.in) {
      el.dataset.in = "1"
      el.animate(
        reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { transform: "translateY(-100%)", opacity: 0.6 },
              { transform: "none", opacity: 1 },
            ],
        { duration: reduced ? 150 : 420, easing: MICRO_EASE.out },
      )
    }
  }, [status, mounted, reduced])

  React.useEffect(() => {
    if (status !== "restored") return
    const id = window.setTimeout(() => {
      const el = ref.current
      if (!el) return
      el.animate(
        reduced
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { transform: "none", opacity: 1 },
              { transform: "translateY(-100%)", opacity: 0.6 },
            ],
        { duration: reduced ? 150 : 320, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
      )
        .finished.then(() => {
          if (el) delete el.dataset.in
          setMounted(false)
          settled.current?.()
        })
        .catch(() => {})
    }, restoredMs)
    return () => window.clearTimeout(id)
  }, [status, restoredMs, reduced])

  if (!mounted) return null
  const restored = status === "restored"
  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      data-slot="reconnect-strip"
      data-connection={status}
      className={cn(
        "text-[0.8125rem]/[1.25rem] flex h-9 w-full items-center gap-2 border-b px-3",
        "ease-(--chatcn-ease-out) transition-[background-color,border-color,color] duration-300",
        restored
          ? "border-(color:--chatcn-green-border) text-(color:--chatcn-green)"
          : status === "connecting"
            ? "border-(color:--chatcn-blue-border) text-(color:--chatcn-blue)"
            : "border-(color:--chatcn-amber-border) text-(color:--chatcn-amber)",
        // A quiet surface: the state's color is in the glyph and the edge, not a wash.
        "bg-(color:--chatcn-bg-subtle)",
        className,
      )}
      {...props}
    >
      {restored ? (
        <RunCheck status="done" size={16} />
      ) : (
        <Signal connecting={status === "connecting"} />
      )}
      <span
        key={status}
        className="text-(color:--chatcn-fg) font-medium whitespace-nowrap motion-safe:animate-[chatcn-swap_200ms_var(--chatcn-ease-out)]"
      >
        {restored ? "Back online" : status === "connecting" ? "Reconnecting" : "Offline"}
      </span>
      {status === "offline" && retryIn !== undefined ? (
        <span className="text-(color:--chatcn-fg-muted) whitespace-nowrap tabular-nums">
          trying in {retryIn}&nbsp;s
        </span>
      ) : null}
      {status === "offline" && onRetryNow ? (
        <button
          type="button"
          onClick={onRetryNow}
          className="chatcn-focus text-(color:--chatcn-fg) decoration-(color:--chatcn-fg)/30 hover:decoration-(color:--chatcn-fg) rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] ms-auto h-6 px-1 font-medium underline underline-offset-[3px] transition-[text-decoration-color] duration-150"
        >
          Try now
        </button>
      ) : null}
    </div>
  )
}

export default ReconnectStrip
