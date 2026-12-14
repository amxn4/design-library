"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-pin-drop")) {
  const style = document.createElement("style")
  style.id = "chatcn-pin-drop"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface PinDropProps extends Omit<React.ComponentProps<"button">, "children" | "onChange"> {
  pinned: boolean
  onPinnedChange: (pinned: boolean) => void
  /** What is being pinned, for the accessible name: "Fix session expiry". */
  label: string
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

/**
 * A pin that goes in like a pin. Pin a chat and the pin falls in point first, tilted, lands with
 * a small squash as it goes into the board and fills in; unpin and it is plucked out, lifting and
 * turning away. While unpinned it waits as a faint outline that only shows on hover or focus.
 */
export function PinDrop({ pinned, onPinnedChange, label, className, ...props }: PinDropProps) {
  const reduced = useReducedMotion()
  const pinRef = React.useRef<SVGSVGElement>(null)
  const seen = React.useRef(pinned)

  React.useEffect(() => {
    const was = seen.current
    seen.current = pinned
    if (was === pinned || reduced) return
    pinRef.current?.animate(
      pinned
        ? [
            { transform: "translate(5px, -12px) rotate(35deg)", opacity: 0 },
            {
              transform: "translate(0, 0) rotate(0deg) scale(1.08, 0.86)",
              opacity: 1,
              offset: 0.62,
            },
            { transform: "none", opacity: 1 },
          ]
        : [
            { transform: "none", opacity: 1 },
            { transform: "translate(4px, -10px) rotate(28deg)", opacity: 0 },
          ],
      { duration: pinned ? 380 : 260, easing: pinned ? MICRO_EASE.out : MICRO_EASE.inOut },
    )
  }, [pinned, reduced])

  return (
    <button
      type="button"
      aria-pressed={pinned}
      aria-label={pinned ? `Unpin ${label}` : `Pin ${label}`}
      data-slot="pin-drop"
      onClick={() => onPinnedChange(!pinned)}
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-sm) grid size-7 place-items-center transition-[color,opacity] duration-150",
        pinned
          ? "text-(color:--chatcn-fg)"
          : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
        className,
      )}
      {...props}
    >
      <svg
        ref={pinRef}
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4 overflow-visible"
        style={{ transformOrigin: "50% 100%" }}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M9 3.5h6l-1 6 3.5 3v2H6.5v-2l3.5-3z"
          className={cn(
            "transition-[fill] duration-200",
            pinned ? "fill-current" : "fill-transparent",
          )}
        />
        <path d="M12 14.5V21" />
      </svg>
    </button>
  )
}

export default PinDrop
