"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-sm:6px;--chatcn-radius-xl:16px}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-swipe-reply")) {
  const style = document.createElement("style")
  style.id = "chatcn-swipe-reply"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface SwipeReplyProps extends Omit<React.ComponentProps<"div">, "onClick"> {
  /** Called when a swipe is let go past the line, or on Enter or R while focused. */
  onReply: () => void
  /** Which way the message swipes: start (theirs, swipe right) or end (yours, swipe left). */
  side?: "start" | "end"
  /** Px to swipe before letting go replies. Default 56. */
  threshold?: number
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

interface SpringConfig {
  /** Pull toward the target. 170 to 600 for UI. */
  stiffness?: number
  /** Friction. Critically damped is `2 * sqrt(stiffness * mass)`. */
  damping?: number
  mass?: number
  /** Stops once both distance and speed fall under this. */
  precision?: number
}

interface Spring {
  /** Moves toward `target` from wherever it is now, keeping the current velocity. */
  set: (target: number) => void
  /** Jumps to a value with no motion (reduced motion, first paint). */
  jump: (value: number) => void
  /** Adds speed, for flicks and nudges. */
  kick: (velocity: number) => void
  get: () => number
  target: () => number
  stop: () => void
  /**
   * Swaps the physics mid flight, keeping position and velocity: thrown back with an overshoot,
   * then settled against a wall with none.
   */
  configure: (config: SpringConfig) => void
}

/** Critically damped presets: they arrive as fast as possible and never overshoot. */
const SPRINGS = {
  /** Small things that answer a press: checks, thumbs, digits. */
  snappy: { stiffness: 520, damping: 2 * Math.sqrt(520) },
  /** Shapes that change size: pills, toasts, chips. */
  shape: { stiffness: 340, damping: 2 * Math.sqrt(340) },
  /** Slow, heavy moves: a stack fanning out, a panel folding. */
  heavy: { stiffness: 190, damping: 2 * Math.sqrt(190) },
  /** One small overshoot, only for things a gesture threw. */
  thrown: { stiffness: 380, damping: 26 },
} satisfies Record<string, SpringConfig>

/**
 * A one dimensional spring on requestAnimationFrame. `onUpdate` runs every frame with the value;
 * write it straight to a style so React never re-renders during the motion. Fixed 4 ms sub steps
 * keep it stable on 30 Hz and 144 Hz screens alike.
 */
function createSpring(
  initial: number,
  onUpdate: (value: number, velocity: number) => void,
  config: SpringConfig = SPRINGS.shape,
  onRest?: (value: number) => void,
): Spring {
  let stiffness = 340
  let mass = 1
  let damping = 2 * Math.sqrt(340)
  let precision = 0.001
  const apply = (c: SpringConfig) => {
    stiffness = c.stiffness ?? 340
    mass = c.mass ?? 1
    damping = c.damping ?? 2 * Math.sqrt(stiffness * mass)
    precision = c.precision ?? 0.001
  }
  apply(config)
  let value = initial
  let velocity = 0
  let goal = initial
  let frame = 0
  let last = 0

  const tick = (now: number) => {
    const elapsed = Math.min(64, now - (last || now))
    last = now
    let left = elapsed / 1000
    while (left > 0) {
      const dt = Math.min(0.004, left)
      const force = -stiffness * (value - goal) - damping * velocity
      velocity += (force / mass) * dt
      value += velocity * dt
      left -= dt
    }
    const settled = Math.abs(value - goal) < precision && Math.abs(velocity) < precision * 10
    if (settled) {
      value = goal
      velocity = 0
      frame = 0
      last = 0
      onUpdate(value, 0)
      onRest?.(value)
      return
    }
    onUpdate(value, velocity)
    frame = requestAnimationFrame(tick)
  }

  const run = () => {
    if (frame || typeof window === "undefined") return
    last = 0
    frame = requestAnimationFrame(tick)
  }

  return {
    set(target) {
      goal = target
      run()
    },
    jump(next) {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      value = next
      goal = next
      velocity = 0
      onUpdate(value, 0)
    },
    kick(v) {
      velocity += v
      run()
    },
    get: () => value,
    target: () => goal,
    stop() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    },
    configure: apply,
  }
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

const band = (d: number, limit: number) => limit * Math.tanh(d / limit)

/**
 * Swipe a message to reply to it, with a threshold you can feel. Drag the bubble sideways and it
 * gives less the further you go; behind it a reply arrow grows in, its ring filling as you pull.
 * At the line the ring fills with colour and the arrow ticks forward, a small click you can see.
 * Let go past it and the bubble springs home with a little overshoot and the reply opens; short of
 * it, it just springs home.
 */
export function SwipeReply({
  onReply,
  side = "start",
  threshold = 56,
  className,
  children,
  ...props
}: SwipeReplyProps) {
  const reduced = useReducedMotion()
  const bubbleRef = React.useRef<HTMLDivElement>(null)
  const iconRef = React.useRef<HTMLSpanElement>(null)
  const ringRef = React.useRef<SVGCircleElement>(null)
  const arrowRef = React.useRef<SVGPathElement>(null)
  const spring = React.useRef<Spring | null>(null)
  const swipe = React.useRef<{ id: number; x0: number; y0: number; live: boolean } | null>(null)
  const armedRef = React.useRef(false)
  const [armed, setArmed] = React.useState(false)
  const dir = side === "start" ? 1 : -1

  React.useEffect(() => {
    spring.current = createSpring(
      0,
      (x) => {
        const b = bubbleRef.current
        const icon = iconRef.current
        if (b) b.style.transform = x ? `translateX(${x}px)` : ""
        const p = Math.min(1, Math.abs(x) / threshold)
        if (icon) {
          icon.style.opacity = String(Math.min(1, p * 1.6))
          icon.style.transform = `translateX(${(Math.abs(x) - 36) * 0.35 * dir}px) scale(${0.55 + 0.45 * p})`
        }
        if (ringRef.current) ringRef.current.style.strokeDashoffset = String(1 - p)
      },
      { stiffness: 380, damping: 22 },
    )
    return () => spring.current?.stop()
  }, [threshold, dir])

  const arm = (on: boolean) => {
    if (armedRef.current === on) return
    armedRef.current = on
    setArmed(on)
    if (on && !reduced) {
      iconRef.current?.firstElementChild?.animate([{ scale: 1 }, { scale: 1.18 }, { scale: 1 }], {
        duration: 240,
        easing: MICRO_EASE.out,
      })
      arrowRef.current?.animate(
        [{ translate: "0px 0px" }, { translate: `${-2.5 * dir}px 0px` }, { translate: "0px 0px" }],
        { duration: 240, easing: MICRO_EASE.out },
      )
    }
  }

  const end = (commit: boolean) => {
    const s = swipe.current
    swipe.current = null
    if (!s?.live) return
    const fire = commit && armedRef.current
    arm(false)
    spring.current?.set(0)
    if (fire) onReply()
  }

  return (
    <div
      data-slot="swipe-reply"
      data-armed={armed || undefined}
      className={cn("relative flex", side === "end" && "justify-end", className)}
      {...props}
    >
      <span
        ref={iconRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 -mt-4 grid size-8 place-items-center opacity-0",
          side === "start" ? "start-1" : "end-1",
        )}
      >
        <span
          className={cn(
            "grid size-8 place-items-center rounded-full transition-[background-color,color] duration-150",
            armed ? "bg-(color:--chatcn-blue) text-(color:--chatcn-card)" : "bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted)",
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="overflow-visible"
          >
            <circle
              ref={ringRef}
              cx="12"
              cy="12"
              r="15"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1}
              strokeWidth={1.5}
              style={{ rotate: "-90deg", transformOrigin: "12px 12px" }}
              className={armed ? "stroke-(color:--chatcn-blue)" : "stroke-(color:--chatcn-border-strong)"}
            />
            <path
              ref={arrowRef}
              d={
                side === "start"
                  ? "M10 8.5L6 12.5l4 4M6.5 12.5H14a4 4 0 0 1 4 4v1"
                  : "M14 8.5l4 4-4 4M17.5 12.5H10a4 4 0 0 0-4 4v1"
              }
            />
          </svg>
        </span>
      </span>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the message is the swipe target; Enter and R reply from the keyboard */}
      <div
        ref={bubbleRef}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: focusable so the keyboard can reply to it
        tabIndex={0}
        aria-keyshortcuts="Enter R"
        aria-description="Swipe, or press Enter, to reply"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "r" || e.key === "R") {
            e.preventDefault()
            onReply()
          }
        }}
        onPointerDown={(e) => {
          if (reduced || (e.pointerType === "mouse" && e.button !== 0)) return
          spring.current?.stop()
          swipe.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, live: false }
        }}
        onPointerMove={(e) => {
          const s = swipe.current
          if (!s || s.id !== e.pointerId) return
          const dx = (e.clientX - s.x0) * dir
          if (!s.live) {
            if (Math.abs(e.clientY - s.y0) > 8 && Math.abs(e.clientY - s.y0) > Math.abs(dx)) {
              swipe.current = null
              return
            }
            if (dx < 6) return
            s.live = true
            try {
              e.currentTarget.setPointerCapture(e.pointerId)
            } catch {
              // A scripted pointer has nothing to capture.
            }
          }
          const x = band(Math.max(0, dx), threshold * 1.7)
          arm(x >= threshold)
          spring.current?.jump(x * dir)
        }}
        onPointerUp={() => end(true)}
        onPointerCancel={() => end(false)}
        className="chatcn-focus rounded-(--chatcn-radius-xl) relative max-w-[85%] cursor-grab touch-pan-y select-none active:cursor-grabbing"
      >
        {children}
      </div>
    </div>
  )
}

export default SwipeReply
