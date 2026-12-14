"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-red:var(--destructive, oklch(0.700 0.175 22))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-done-bell")) {
  const style = document.createElement("style")
  style.id = "chatcn-done-bell"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface DoneBellProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Finished runs you have not looked at. Going up rings the bell. */
  count: number
  /** For the accessible name: "finished runs". */
  label?: string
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

// A struck bell: a hard first swing, then each swing about 60% of the last.
const SWING = [0, 16, -12, 8, -5, 3, -1.5, 0]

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
 * A bell that rings when your long run is done, like a bell. It swings once from its hook with a
 * real decay, the clapper a beat behind, two sound rings leave its sides, and it glows amber for
 * the length of the ring. The count lands on its shoulder; later counts pop the badge. Nothing
 * loops, nothing pulses: one ring per thing that finished.
 */
export function DoneBell({ count, label = "finished runs", className, ...props }: DoneBellProps) {
  const reduced = useReducedMotion()
  const bodyRef = React.useRef<SVGGElement>(null)
  const clapRef = React.useRef<SVGCircleElement>(null)
  const wavesRef = React.useRef<SVGGElement>(null)
  const badgeRef = React.useRef<HTMLSpanElement>(null)
  const prev = React.useRef(count)
  const [ringing, setRinging] = React.useState(false)

  React.useEffect(() => {
    const was = prev.current
    prev.current = count
    if (count <= was) return
    setRinging(true)
    const t = window.setTimeout(() => setRinging(false), 1300)
    if (!reduced) {
      const n = SWING.length - 1
      bodyRef.current?.animate(
        SWING.map((deg, i) => ({ transform: `rotate(${deg}deg)`, offset: i / n })),
        { duration: 1100, easing: "cubic-bezier(0.37, 0, 0.63, 1)" },
      )
      // The clapper hangs free inside, so it trails the shell by a quarter swing.
      clapRef.current?.animate(
        SWING.map((_, i) => ({
          transform: `translateX(${-(SWING[i - 1] ?? 0) * 0.18}px)`,
          offset: i / n,
        })),
        { duration: 1100, easing: "cubic-bezier(0.37, 0, 0.63, 1)" },
      )
      for (const [i, wave] of Array.from(wavesRef.current?.children ?? []).entries()) {
        wave.animate(
          [
            { opacity: 0, transform: "scale(0.7)" },
            { opacity: 0.9, transform: "scale(1)", offset: 0.25 },
            { opacity: 0, transform: "scale(1.35)" },
          ],
          {
            duration: 700,
            delay: 90 + (i % 2) * 40 + Math.floor(i / 2) * 240,
            easing: MICRO_EASE.out,
          },
        )
      }
      badgeRef.current?.animate(
        was === 0
          ? [
              { transform: "translateY(-12px) scale(0.4)", opacity: 0 },
              { transform: "translateY(1px) scale(1.12)", opacity: 1, offset: 0.6 },
              { transform: "none", opacity: 1 },
            ]
          : [
              { transform: "scale(1)" },
              { transform: "scale(1.28)", offset: 0.35 },
              { transform: "scale(1)" },
            ],
        { duration: was === 0 ? 460 : 360, delay: 160, easing: MICRO_EASE.out, fill: "backwards" },
      )
    }
    return () => window.clearTimeout(t)
  }, [count, reduced])

  const shown = count > 99 ? "99+" : String(count)
  return (
    <button
      type="button"
      data-slot="done-bell"
      data-ringing={ringing || undefined}
      aria-label={count ? `${count} ${label}` : `No ${label}`}
      className={cn(
        "chatcn-focus hover:bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) relative grid size-9 place-items-center transition-[background-color,color] duration-300",
        ringing ? "text-(color:--chatcn-amber)" : count ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-muted)",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "bg-(color:--chatcn-amber-bg) absolute inset-1 rounded-full transition-[opacity,scale] duration-500",
          ringing ? "scale-100 opacity-100" : "scale-75 opacity-0",
        )}
      />
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="relative overflow-visible"
      >
        <g ref={wavesRef} strokeWidth={1.4}>
          <path
            d="M3.2 7.5a9 9 0 0 1 2.3-3.4"
            style={{ transformOrigin: "12px 10px" }}
            opacity={0}
          />
          <path
            d="M20.8 7.5a9 9 0 0 0-2.3-3.4"
            style={{ transformOrigin: "12px 10px" }}
            opacity={0}
          />
          <path
            d="M1.6 9.5a11 11 0 0 1 2.4-6.2"
            style={{ transformOrigin: "12px 10px" }}
            opacity={0}
          />
          <path
            d="M22.4 9.5a11 11 0 0 0-2.4-6.2"
            style={{ transformOrigin: "12px 10px" }}
            opacity={0}
          />
        </g>
        <g ref={bodyRef} style={{ transformOrigin: "12px 3px" }}>
          <path d="M12 3v1.3" />
          <path
            d="M6.4 16.5V10.8a5.6 5.6 0 0 1 11.2 0v5.7l1.4 1.5H5z"
            className={cn(
              "transition-[fill] duration-300",
              ringing ? "fill-(color:--chatcn-amber-bg)" : "fill-transparent",
            )}
          />
          <circle ref={clapRef} cx="12" cy="20" r="1.5" className="fill-current stroke-none" />
        </g>
      </svg>
      <span
        ref={badgeRef}
        aria-hidden="true"
        className={cn(
          "bg-(color:--chatcn-red) text-(color:--chatcn-bg) ring-(color:--chatcn-bg) absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-semibold tabular-nums ring-2 transition-opacity duration-200",
          count ? "opacity-100" : "opacity-0",
        )}
      >
        <span
          key={shown}
          className="motion-safe:animate-[chatcn-swap_220ms_var(--chatcn-ease-out)]"
        >
          {count ? shown : ""}
        </span>
      </span>
    </button>
  )
}

export default DoneBell
