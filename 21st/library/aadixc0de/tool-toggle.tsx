"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-purple:oklch(0.530 0.190 300);--chatcn-purple-bg:oklch(0.972 0.018 300);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-teal:oklch(0.540 0.095 195);--chatcn-teal-bg:oklch(0.972 0.018 195)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-purple:oklch(0.740 0.140 305);--chatcn-purple-bg:oklch(0.700 0.160 305 / 0.14);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-teal:oklch(0.770 0.100 190);--chatcn-teal-bg:oklch(0.750 0.110 190 / 0.12)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-tool-toggle")) {
  const style = document.createElement("style")
  style.id = "chatcn-tool-toggle"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type ToolToggleGlyph = "search" | "image" | "code"

export interface ToolToggleProps
  extends Omit<React.ComponentProps<"button">, "onChange" | "children" | "defaultValue"> {
  /** The tool's name, shown while it is on and read by screen readers always. */
  label: string
  /** A built in glyph that acts out the tool when it turns on. */
  glyph?: ToolToggleGlyph
  /** Your own icon instead of a glyph. It turns a quarter as the tool switches on. */
  icon?: React.ReactNode
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}

// Each tool wears its own colour when on, so a glance at the composer says which are live.
const TINT: Record<ToolToggleGlyph | "custom", string> = {
  search: "bg-(color:--chatcn-blue-bg) text-(color:--chatcn-blue)",
  image: "bg-(color:--chatcn-purple-bg) text-(color:--chatcn-purple)",
  code: "bg-(color:--chatcn-teal-bg) text-[color-mix(in_oklab,var(--chatcn-teal)_94%,var(--chatcn-fg))]",
  custom: "bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg)",
}

/** A framed picture: when it turns on, the sun rises from behind the hills and settles. */
function ImageGlyph({ on }: { on: boolean }) {
  const sky = `tool-toggle-sky-${React.useId().replace(/:/g, "")}`
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <clipPath id={sky}>
          <path d="M3 3H21V14.5L16 10L9.5 16L3 12Z" />
        </clipPath>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <g clipPath={`url(#${sky})`}>
        <circle
          cx="9"
          cy="8.5"
          r="2"
          className="ease-(--chatcn-ease-out) transition-[translate] duration-[400ms] motion-reduce:transition-none"
          style={{ translate: on ? "0 0" : "0 7px" }}
        />
      </g>
      <path d="M3.5 16.5L9.5 11L14 15M13 14L16 11L20.5 15" />
    </svg>
  )
}

/** Angle brackets that spread apart on, and a slash that drops in between them. */
function CodeGlyph({ on }: { on: boolean }) {
  const move =
    "ease-(--chatcn-ease-out) transition-[translate,opacity,scale] duration-300 motion-reduce:transition-none"
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 7L3 12L8 17" className={move} style={{ translate: on ? "-0.5px 0" : "2px 0" }} />
      <path
        d="M16 7L21 12L16 17"
        className={move}
        style={{ translate: on ? "0.5px 0" : "-2px 0" }}
      />
      <path
        d="M13.5 6L10.5 18"
        className={move}
        style={{
          opacity: on ? 1 : 0,
          translate: on ? "0 0" : "0 -3px",
          transformOrigin: "12px 12px",
        }}
      />
    </svg>
  )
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

/**
 * A spring owned by a component. The update callback is read from a ref, so it can close over
 * fresh props without restarting the motion; the spring stops on unmount.
 */
function useSpring(
  initial: number,
  onUpdate: (value: number, velocity: number) => void,
  config?: SpringConfig,
): Spring {
  const update = React.useRef(onUpdate)
  update.current = onUpdate
  const ref = React.useRef<Spring | null>(null)
  if (!ref.current) {
    ref.current = createSpring(initial, (v, vel) => update.current(v, vel), config)
  }
  React.useEffect(() => () => ref.current?.stop(), [])
  return ref.current
}

/** A globe whose meridians are ellipses; changing their widths in step reads as a turn. */
function GlobeGlyph({ on }: { on: boolean }) {
  const reduced = useReducedMotion()
  const a = React.useRef<SVGEllipseElement>(null)
  const b = React.useRef<SVGEllipseElement>(null)
  const turn = useSpring(
    0,
    (deg) => {
      const r = (deg * Math.PI) / 180
      // Two meridians a quarter turn apart; the one facing away is drawn fainter.
      a.current?.setAttribute("rx", String(Math.abs(Math.cos(r)) * 9))
      b.current?.setAttribute("rx", String(Math.abs(Math.sin(r)) * 9))
    },
    SPRINGS.heavy,
  )
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      turn.jump(on ? 360 : 0)
      return
    }
    if (reduced) return
    // On spins forward a full turn; off rolls back half a turn, quieter.
    turn.set(turn.target() + (on ? 360 : -180))
  }, [on, reduced, turn])
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="9" />
      <ellipse ref={a} cx="12" cy="12" rx="9" ry="9" />
      <ellipse ref={b} cx="12" cy="12" rx="0" ry="9" opacity={0.45} />
      <path d="M3.5 9H20.5M3.5 15H20.5" />
    </svg>
  )
}

/**
 * A composer tool switch (web search, image generation, code) that answers with the tool's own
 * gesture. Off, it is a quiet icon button. On, it opens into the tool's own colour with its name
 * (search blue, image purple, code teal), and the glyph acts once: the globe turns on its axis, the image's sun rises over the hills, the
 * code brackets spread to make room. Turning it off folds the name away the same way.
 */
export function ToolToggle({
  label,
  glyph = "search",
  icon,
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  onClick,
  className,
  disabled,
  ...props
}: ToolToggleProps) {
  const [inner, setInner] = React.useState(defaultPressed)
  const pressed = pressedProp ?? inner
  const tint = TINT[icon ? "custom" : glyph]
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      disabled={disabled}
      data-slot="tool-toggle"
      data-pressed={pressed ? "" : undefined}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (pressedProp === undefined) setInner(!pressed)
        onPressedChange?.(!pressed)
      }}
      className={cn(
        "chatcn-focus text-[0.8125rem]/[1.25rem] group/tool rounded-(--chatcn-radius-md) relative inline-flex h-8 items-center font-medium select-none",
        "ease-(--chatcn-ease-out) transition-[background-color,border-color,color,scale] duration-200 active:scale-[0.96] active:duration-100",
        "after:absolute after:-inset-1.5 after:content-[''] pointer-fine:after:hidden",
        pressed ? tint : "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill) hover:text-(color:--chatcn-fg)",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="grid size-[1.875rem] shrink-0 place-items-center">
        {icon ? (
          <span
            aria-hidden="true"
            className={cn(
              "ease-(--chatcn-ease-out) grid size-4 place-items-center transition-[rotate] duration-300 motion-reduce:transition-none [&_svg]:size-4",
              pressed ? "rotate-90" : "rotate-0",
            )}
          >
            {icon}
          </span>
        ) : glyph === "image" ? (
          <ImageGlyph on={pressed} />
        ) : glyph === "code" ? (
          <CodeGlyph on={pressed} />
        ) : (
          <GlobeGlyph on={pressed} />
        )}
      </span>
      {/* The name opens on a grid track, so the chip grows from its real width. */}
      <span
        aria-hidden="true"
        className={cn(
          "ease-(--chatcn-ease-out) grid transition-[grid-template-columns,opacity] duration-200 motion-reduce:transition-none",
          pressed ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0",
        )}
      >
        <span className="overflow-hidden">
          <span className="block pe-3 whitespace-nowrap">{label}</span>
        </span>
      </span>
    </button>
  )
}

export default ToolToggle
