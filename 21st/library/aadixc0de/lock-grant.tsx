"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-green-border:oklch(0.880 0.065 155);--chatcn-radius-lg:12px;--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-green-border:oklch(0.740 0.160 152 / 0.32);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-lock-grant")) {
  const style = document.createElement("style")
  style.id = "chatcn-lock-grant"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface LockGrantProps extends Omit<React.ComponentProps<"button">, "children" | "onChange"> {
  /** What is being allowed: "Read your calendar". */
  label: string
  /** Who or what gets it, or for how long: "Scheduling agent, this session". */
  detail?: string
  granted: boolean
  onGrantedChange: (granted: boolean) => void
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
 * A permission that unlocks, physically. The row's lock is closed while the agent cannot do the
 * thing; grant it and the shackle lifts out of the body and swings open on its hinge, the row
 * takes the green of things allowed and the switch slides over. Revoke and the shackle drops back
 * in and clicks shut. One row, one decision, and you can see which way it went from across the room.
 */
/** The open shackle: swung on its left leg, the right leg lifted clear of the body. */
const OPEN = "rotate(-30deg)"

/** The kit's curves, for `style` and the Web Animations API. */
const MICRO_EASE = {
  /** Enters and state changes: fast start, long settle. */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** Things that move across the screen. */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** Exits: leaves at once, no lingering tail. */
  exit: "cubic-bezier(0.4, 0, 1, 1)",
} as const

export function LockGrant({
  label,
  detail,
  granted,
  onGrantedChange,
  className,
  ...props
}: LockGrantProps) {
  const reduced = useReducedMotion()
  const shackleRef = React.useRef<SVGPathElement>(null)
  const bodyRef = React.useRef<SVGRectElement>(null)
  const seen = React.useRef(granted)

  React.useEffect(() => {
    const was = seen.current
    seen.current = granted
    if (was === granted || reduced) return
    const shackle = shackleRef.current
    if (!shackle) return
    // Opening: a small lift, then the shackle swings on its left leg so the right one comes
    // clear of the body. Closing runs it back and seats it. No fill: the style holds the pose.
    shackle.animate(
      granted
        ? [
            { transform: "none" },
            { transform: "translateY(-1.2px)", offset: 0.3 },
            { transform: OPEN },
          ]
        : [
            { transform: OPEN },
            { transform: "translateY(-1.2px)", offset: 0.6 },
            { transform: "none" },
          ],
      { duration: granted ? 420 : 320, easing: MICRO_EASE.out },
    )
    if (!granted) {
      // The click shut: the body gives a hair as the shackle seats.
      bodyRef.current?.animate(
        [{ transform: "none" }, { transform: "translateY(0.6px)" }, { transform: "none" }],
        {
          duration: 160,
          delay: 230,
        },
      )
    }
  }, [granted, reduced])

  return (
    <button
      type="button"
      role="switch"
      aria-checked={granted}
      data-slot="lock-grant"
      onClick={() => onGrantedChange(!granted)}
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-lg) group/lock flex w-full items-center gap-3 border px-3 py-2.5 text-start",
        "ease-(--chatcn-ease-out) transition-[background-color,border-color] duration-300",
        granted
          ? "border-(color:--chatcn-green-border) bg-(color:--chatcn-green-bg)"
          : "border-(color:--chatcn-border) bg-(color:--chatcn-card) hover:bg-(color:--chatcn-bg-subtle)",
        className,
      )}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={cn(
          "size-5 shrink-0 overflow-visible transition-colors duration-300",
          granted ? "text-(color:--chatcn-green)" : "text-(color:--chatcn-fg-muted)",
        )}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          ref={shackleRef}
          d="M8 11V8a4 4 0 0 1 8 0v3"
          style={{
            transformBox: "view-box",
            transformOrigin: "8px 11px",
            transform: granted ? OPEN : "none",
          }}
        />
        <rect ref={bodyRef} x="5" y="11" width="14" height="10" rx="2.5" />
        <path d="M12 15.2v1.8" />
      </svg>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-(color:--chatcn-fg) text-[0.875rem]/[1.25rem] tracking-[-0.003em] truncate font-medium">{label}</span>
        {detail ? (
          <span
            key={String(granted)}
            className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] truncate motion-safe:animate-[chatcn-swap_200ms_var(--chatcn-ease-out)]"
          >
            {granted ? `Allowed. ${detail}` : `Not allowed. ${detail}`}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-5 w-8 shrink-0 rounded-full transition-colors duration-300",
          granted ? "bg-(color:--chatcn-green)" : "bg-(color:--chatcn-fill-active)",
        )}
      >
        <span
          className={cn(
            "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) ease-(--chatcn-ease-out) absolute start-0.5 top-0.5 size-4 rounded-full transition-[translate] duration-300 motion-reduce:transition-none",
            granted ? "translate-x-3 rtl:-translate-x-3" : "translate-x-0",
          )}
        />
      </span>
    </button>
  )
}

export default LockGrant
