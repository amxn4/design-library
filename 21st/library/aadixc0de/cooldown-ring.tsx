"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-xl:16px;--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-cooldown-ring")) {
  const style = document.createElement("style")
  style.id = "chatcn-cooldown-ring"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface CooldownRingProps extends Omit<React.ComponentProps<"button">, "children" | "onClick"> {
  /** When the wait ends, as a timestamp in ms (Date.now() based). */
  until: number
  /** The wait's full length in ms, so the ring knows what full is. */
  total: number
  /** Called when the person presses it after the wait. */
  onRetry: () => void
  /** Label once ready. Default "Send again". */
  readyLabel?: string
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

const R = 11

const C = 2 * Math.PI * R

/**
 * A rate limit you can watch run out. While the wait lasts the button is a ring that drains
 * around the seconds left; at zero the ring closes, the seconds give way to the retry arrow, and
 * the button opens to say Send again. Nothing to poll: it keeps its own clock against a timestamp,
 * so a tab left in the background is right when you come back.
 */
export function CooldownRing({
  until,
  total,
  onRetry,
  readyLabel = "Send again",
  className,
  ...props
}: CooldownRingProps) {
  const reduced = useReducedMotion()
  const arcRef = React.useRef<SVGCircleElement>(null)
  const [left, setLeft] = React.useState(() => Math.max(0, until - Date.now()))
  const ready = left <= 0

  React.useEffect(() => {
    let frame = 0
    let shown = -1
    const tick = () => {
      const remaining = Math.max(0, until - Date.now())
      arcRef.current?.setAttribute(
        "stroke-dashoffset",
        String(C * (1 - remaining / Math.max(1, total))),
      )
      const secs = Math.ceil(remaining / 1000)
      if (secs !== shown) {
        shown = secs
        setLeft(remaining)
      }
      if (remaining > 0) frame = requestAnimationFrame(tick)
      else setLeft(0)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [until, total])

  const secs = Math.ceil(left / 1000)
  const clock =
    secs >= 60 ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}` : String(secs)
  return (
    <button
      type="button"
      data-slot="cooldown-ring"
      data-ready={ready ? "" : undefined}
      aria-disabled={!ready || undefined}
      aria-label={ready ? readyLabel : `You can send again in ${secs} seconds`}
      onClick={() => ready && onRetry()}
      className={cn(
        "chatcn-focus text-[0.8125rem]/[1.25rem] relative inline-flex h-9 items-center rounded-full ps-1 font-medium",
        "ease-(--chatcn-ease-out) transition-[background-color,color,padding] duration-300",
        ready
          ? "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover) pe-3.5 active:scale-[0.97]"
          : "text-(color:--chatcn-fg-muted) cursor-default pe-1",
        className,
      )}
      {...props}
    >
      <span className="relative grid size-7 shrink-0 place-items-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 28 28"
          className="absolute inset-0 -rotate-90"
          fill="none"
        >
          <circle
            cx="14"
            cy="14"
            r={R}
            strokeWidth={2}
            className={ready ? "stroke-transparent" : "stroke-(color:--chatcn-fill-active)"}
          />
          <circle
            ref={arcRef}
            cx="14"
            cy="14"
            r={R}
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={0}
            className={cn(
              "transition-[stroke,opacity] duration-300",
              ready ? "stroke-transparent" : "stroke-(color:--chatcn-fg)",
            )}
          />
        </svg>
        <span
          className={cn(
            "text-[0.75rem]/[1rem] tabular-nums transition-[opacity,scale] duration-200",
            ready ? "scale-75 opacity-0" : "opacity-100",
          )}
          aria-hidden="true"
        >
          {clock}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn(
            "ease-(--chatcn-ease-out) absolute size-4 transition-[opacity,rotate] duration-500 motion-reduce:transition-opacity",
            ready ? "rotate-0 opacity-100" : "-rotate-180 opacity-0",
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12a8 8 0 1 1-2.34-5.66" />
          <path d="M20 4.5V8.5H16" />
        </svg>
      </span>
      <span
        className={cn(
          "ease-(--chatcn-ease-out) grid transition-[grid-template-columns,opacity] duration-300",
          ready ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0",
          reduced && "transition-none",
        )}
      >
        <span className="overflow-hidden">
          <span className="block ps-1.5 whitespace-nowrap">{readyLabel}</span>
        </span>
      </span>
    </button>
  )
}

export default CooldownRing
