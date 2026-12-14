"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-border:oklch(0.880 0.055 255);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-border:oklch(0.880 0.065 155);--chatcn-radius-xl:16px;--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04)}.dark{--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-border:oklch(0.690 0.150 252 / 0.36);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-border:oklch(0.740 0.160 152 / 0.32);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4)}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-pull-refresh")) {
  const style = document.createElement("style")
  style.id = "chatcn-pull-refresh"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface PullRefreshProps extends Omit<React.ComponentProps<"div">, "onRefresh"> {
  /** Runs when a pull is let go past the line. The indicator spins until it settles. */
  onRefresh: () => Promise<unknown>
  /** How far to pull, in px, before letting go refreshes. Default 72. */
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

type Phase = "idle" | "pulling" | "armed" | "refreshing" | "done"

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

/** Rubber band: the further you pull, the less it gives. */
const band = (d: number, limit: number) => limit * Math.tanh(d / limit)

/** The kit's curves, for `style` and the Web Animations API. */
const MICRO_EASE = {
  /** Enters and state changes: fast start, long settle. */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** Things that move across the screen. */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** Exits: leaves at once, no lingering tail. */
  exit: "cubic-bezier(0.4, 0, 1, 1)",
} as const

function DrawnCheck({ reduced }: { reduced: boolean }) {
  const ref = React.useRef<SVGPathElement>(null)
  React.useLayoutEffect(() => {
    if (!reduced)
      ref.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 300,
        easing: MICRO_EASE.out,
      })
  }, [reduced])
  return (
    <path
      ref={ref}
      d="M8.2 12.3l2.6 2.6 5-5.2"
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={0}
    />
  )
}

/**
 * Pull to refresh that you can feel arming. Drag the list down from the top and it gives less the
 * further you go; a ring draws around the arrow as you pull, and at the line it closes, the arrow
 * turns over and the ring takes colour, so you know letting go will do it. Let go: the ring spins
 * while it loads, closes into a green check, and the list springs back up.
 */
export function PullRefresh({
  onRefresh,
  threshold = 72,
  className,
  children,
  ...props
}: PullRefreshProps) {
  const reduced = useReducedMotion()
  const boxRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const ringRef = React.useRef<SVGCircleElement>(null)
  const tipRef = React.useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = React.useState<Phase>("idle")
  const phaseRef = React.useRef<Phase>("idle")
  const pull = React.useRef<{ y0: number; id: number | "touch" } | null>(null)
  const spring = React.useRef<Spring | null>(null)
  const limit = threshold * 1.9

  const go = React.useCallback((p: Phase) => {
    phaseRef.current = p
    // The pull draws the ring inline; past the pull, the phase's own ring takes over.
    if ((p === "refreshing" || p === "done" || p === "idle") && ringRef.current)
      ringRef.current.style.strokeDashoffset = ""
    setPhase(p)
  }, [])

  const paint = React.useCallback(
    (y: number) => {
      const body = bodyRef.current
      const tip = tipRef.current
      if (body) body.style.transform = y ? `translateY(${y}px)` : ""
      if (tip) {
        tip.style.opacity = String(Math.min(1, y / 24))
        // Centred in the gap the pull opens: ring and label together are about 52 px tall.
        tip.style.transform = `translateY(${Math.max(0, (y - 52) / 2)}px) scale(${0.7 + 0.3 * Math.min(1, y / threshold)})`
      }
      const p = phaseRef.current
      if ((p === "pulling" || p === "armed") && ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(1 - Math.min(1, y / threshold) * 0.92)
      }
    },
    [threshold],
  )

  React.useEffect(() => {
    spring.current = createSpring(0, paint, { stiffness: 300, damping: 26 })
    return () => spring.current?.stop()
  }, [paint])

  const start = (y: number, id: number | "touch") => {
    const p = phaseRef.current
    if (p === "refreshing" || p === "done") return false
    if ((boxRef.current?.scrollTop ?? 0) > 0) return false
    pull.current = { y0: y, id }
    spring.current?.stop()
    return true
  }

  const moveTo = (y: number) => {
    const s = pull.current
    if (!s) return false
    const d = y - s.y0
    if (d <= 0) {
      if (phaseRef.current !== "idle") go("idle")
      spring.current?.jump(0)
      return false
    }
    const shown = band(d, limit)
    const armed = shown >= threshold
    if (armed && phaseRef.current !== "armed") {
      go("armed")
      ringRef.current?.parentElement?.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.16)" }, { transform: "scale(1)" }],
        { duration: 260, easing: MICRO_EASE.out },
      )
    } else if (!armed && phaseRef.current !== "pulling") go("pulling")
    spring.current?.jump(shown)
    return true
  }

  // The pull itself follows the finger even under reduced motion; only the releases jump.
  const settle = (y: number) => (reduced ? spring.current?.jump(y) : spring.current?.set(y))

  const release = async () => {
    if (!pull.current) return
    pull.current = null
    if (phaseRef.current !== "armed") {
      go("idle")
      settle(0)
      return
    }
    go("refreshing")
    settle(threshold)
    try {
      await onRefresh()
    } catch {
      // The list stays as it was; the indicator still settles.
    }
    go("done")
    await new Promise((r) => window.setTimeout(r, 520))
    go("idle")
    settle(0)
  }

  // Touch: native listeners, so the pull can take over from scrolling only while it is a pull.
  React.useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const ts = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t && e.touches.length === 1) start(t.clientY, "touch")
    }
    const tm = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t && pull.current?.id === "touch" && moveTo(t.clientY)) e.preventDefault()
    }
    const te = () => {
      if (pull.current?.id === "touch") void release()
    }
    box.addEventListener("touchstart", ts, { passive: true })
    box.addEventListener("touchmove", tm, { passive: false })
    box.addEventListener("touchend", te)
    box.addEventListener("touchcancel", te)
    return () => {
      box.removeEventListener("touchstart", ts)
      box.removeEventListener("touchmove", tm)
      box.removeEventListener("touchend", te)
      box.removeEventListener("touchcancel", te)
    }
  })

  const label =
    phase === "armed"
      ? "Release to refresh"
      : phase === "refreshing"
        ? "Refreshing"
        : phase === "done"
          ? "Up to date"
          : ""
  return (
    <div
      data-slot="pull-refresh"
      data-phase={phase}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <span
        ref={tipRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 flex flex-col items-center gap-1 opacity-0"
      >
        <span
          className={cn(
            "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) grid size-8 place-items-center rounded-full border transition-[border-color,color] duration-200",
            phase === "armed" || phase === "refreshing"
              ? "border-(color:--chatcn-blue-border) text-(color:--chatcn-blue)"
              : phase === "done"
                ? "border-(color:--chatcn-green-border) text-(color:--chatcn-green)"
                : "border-(color:--chatcn-border) text-(color:--chatcn-fg-muted)",
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="22"
            height="22"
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
              r="9"
              pathLength={1}
              strokeDasharray={phase === "refreshing" ? "0.28 1" : "1 1"}
              strokeDashoffset={phase === "refreshing" || phase === "done" ? 0 : 1}
              style={{ transformOrigin: "12px 12px", rotate: "-90deg" }}
              className={cn(
                phase === "refreshing" && "motion-safe:animate-spin",
                "transition-[stroke-dasharray] duration-300",
              )}
            />
            {phase === "done" ? (
              <DrawnCheck reduced={reduced} />
            ) : phase === "refreshing" ? null : (
              <path
                d="M12 7.5v8.5M8.5 12.5L12 16l3.5-3.5"
                className={cn(
                  "transition-transform duration-300 ease-[var(--chatcn-ease-out)]",
                  phase === "armed" && "rotate-180",
                )}
                style={{ transformOrigin: "12px 12px" }}
              />
            )}
          </svg>
        </span>
        <span className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem]">{label}</span>
      </span>
      <div
        ref={boxRef}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button === 0) start(e.clientY, e.pointerId)
        }}
        onPointerMove={(e) => {
          if (pull.current?.id === e.pointerId && moveTo(e.clientY)) {
            try {
              e.currentTarget.setPointerCapture(e.pointerId)
            } catch {
              // A scripted pointer has nothing to capture.
            }
          }
        }}
        onPointerUp={(e) => {
          if (pull.current?.id === e.pointerId) void release()
        }}
        onPointerCancel={(e) => {
          if (pull.current?.id === e.pointerId) void release()
        }}
        className="relative z-10 h-full overflow-y-auto overscroll-contain select-none"
      >
        <div ref={bodyRef} className="bg-(color:--chatcn-card) min-h-full will-change-transform">
          {children}
        </div>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {phase === "refreshing" ? "Refreshing" : phase === "done" ? "Up to date" : ""}
      </span>
    </div>
  )
}

export default PullRefresh
