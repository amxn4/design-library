"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-red:var(--destructive, oklch(0.700 0.175 22))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-retry-spin")) {
  const style = document.createElement("style")
  style.id = "chatcn-retry-spin"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type RetrySpinStatus = "error" | "retrying" | "ok"

export interface RetrySpinProps extends Omit<React.ComponentProps<"div">, "children"> {
  status: RetrySpinStatus
  /** What went wrong, and how to fix it if the person can. */
  message: string
  onRetry: () => void
  /** Attempts so far; from the second one the message says so. */
  attempt?: number
  /** Shown while retrying. Default "Retrying". */
  retryingLabel?: string
  retryLabel?: string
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

/**
 * An error you retry with a flick. Press Retry and the arrow is given a spin: it leaps forward and
 * keeps turning while the request is out, never slower than a steady idle; when the request
 * settles, friction takes over and it coasts to rest on its upright position. The message line
 * edits in place, from the error to Retrying to whatever comes next, and counts attempts.
 */
export function RetrySpin({
  status,
  message,
  onRetry,
  attempt = 1,
  retryingLabel = "Retrying",
  retryLabel = "Retry",
  className,
  ...props
}: RetrySpinProps) {
  const reduced = useReducedMotion()
  const iconRef = React.useRef<SVGSVGElement>(null)
  const angle = React.useRef(0)
  const speed = React.useRef(0)
  const frame = React.useRef(0)
  const statusRef = React.useRef(status)
  statusRef.current = status

  const loop = React.useCallback(() => {
    if (frame.current) return
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const spinning = statusRef.current === "retrying"
      if (spinning) {
        // Friction, but never below a steady idle turn while the request is out.
        speed.current = Math.max(380, speed.current * (1 - 2.2 * dt))
        angle.current += speed.current * dt
      } else {
        // Coast to the next upright position on a damped spring.
        const rest = Math.ceil(angle.current / 360) * 360
        const force = (rest - angle.current) * 90 - speed.current * 19
        speed.current += force * dt
        angle.current += speed.current * dt
        if (Math.abs(rest - angle.current) < 0.3 && Math.abs(speed.current) < 4) {
          angle.current = rest
          speed.current = 0
          iconRef.current?.style.setProperty("rotate", `${rest}deg`)
          frame.current = 0
          return
        }
      }
      iconRef.current?.style.setProperty("rotate", `${angle.current}deg`)
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [])

  React.useEffect(() => () => cancelAnimationFrame(frame.current), [])
  React.useEffect(() => {
    if (status === "retrying") {
      // However the retry started (the button, a key, the app retrying on its own), the arrow
      // takes the flick.
      if (!reduced && speed.current < 600) {
        speed.current += 1500
        loop()
      }
      return
    }
    if (frame.current === 0 && speed.current !== 0) loop()
  }, [status, loop, reduced])

  const text =
    status === "retrying"
      ? retryingLabel
      : status === "error" && attempt > 1
        ? `${message} Attempt ${attempt}.`
        : message

  return (
    <div
      role="alert"
      data-slot="retry-spin"
      data-retry-state={status}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] flex min-h-9 items-center gap-3 transition-opacity duration-300",
        status === "ok" && "pointer-events-none opacity-0",
        className,
      )}
      {...props}
    >
      <span
        key={text}
        className={cn(
          "flex min-w-0 flex-1 items-start gap-2 text-pretty motion-safe:animate-[chatcn-swap_200ms_var(--chatcn-ease-out)]",
          status === "error" ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-muted)",
        )}
      >
        {status === "error" ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="mt-[0.2em] size-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 7.75v5M12 16.25v.01" />
          </svg>
        ) : null}
        <span className="min-w-0">{text}</span>
      </span>
      <button
        type="button"
        disabled={status === "retrying"}
        onClick={onRetry}
        className={cn(
          "chatcn-focus border-(color:--chatcn-border) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) text-[0.8125rem]/[1.25rem] inline-flex h-8 shrink-0 items-center gap-1.5 border px-2.5 font-medium",
          "transition-[background-color,scale] duration-150 active:scale-[0.97] disabled:cursor-progress",
        )}
      >
        <svg
          ref={iconRef}
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12a8 8 0 1 1-2.34-5.66" />
          <path d="M20 4.5V8.5H16" />
        </svg>
        {retryLabel}
      </button>
    </div>
  )
}

export default RetrySpin
