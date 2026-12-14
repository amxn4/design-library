"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-purple:oklch(0.530 0.190 300);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-teal:oklch(0.540 0.095 195)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-purple:oklch(0.740 0.140 305);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-teal:oklch(0.770 0.100 190)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-effort-dial")) {
  const style = document.createElement("style")
  style.id = "chatcn-effort-dial"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface EffortDialOption {
  value: string
  label: string
  /** Read after the label, for example "Thinks longest, for hard problems". */
  description?: string
}

const defaultOptions: EffortDialOption[] = [
  { value: "low", label: "Low", description: "Fastest answers" },
  { value: "medium", label: "Medium", description: "Balanced" },
  { value: "high", label: "High", description: "Thinks longer, for hard problems" },
  { value: "max", label: "Max", description: "Thinks longest, uses the most tokens" },
]

export interface EffortDialProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  options?: EffortDialOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Shown above the value. Default "Effort". */
  label?: string
  disabled?: boolean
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

// The knob turns through 270 degrees: 7:30 to 4:30 on a clock face, like the hardware it borrows from.
const SWEEP = 270

const START = -SWEEP / 2

// The value arc runs between the knob and the detent ticks.
const TRACK = 23

const CIRC = 2 * Math.PI * TRACK

const SWEEP_LEN = (CIRC * SWEEP) / 360

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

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

/** A short buzz for a press a person made. Silent for scripted ones, which browsers refuse. */
function buzz(ms: number) {
  if (typeof navigator === "undefined" || !navigator.vibrate) return
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
  navigator.vibrate(ms)
}

const RING = 58

// The arc warms as effort rises: quick and cool at the low end, slow and hot at the top.
const RAMP = [
  "stroke-(color:--chatcn-teal)",
  "stroke-(color:--chatcn-blue)",
  "stroke-(color:--chatcn-purple)",
  "stroke-(color:--chatcn-amber)",
]

const KNOB = 34

/**
 * Reasoning effort as a knob. Turn it and it follows your pointer around its axis; let go and it
 * settles into the nearest detent with a critically damped spring, and the value under it rolls
 * like a drum to the new word. Ticks around the knob light up to where it points. Arrow keys,
 * Home and End step it without motion. Clicking a tick jumps there.
 */
export function EffortDial({
  options = defaultOptions,
  value: valueProp,
  defaultValue,
  onValueChange,
  label = "Effort",
  disabled = false,
  className,
  ...props
}: EffortDialProps) {
  const reduced = useReducedMotion()
  const [inner, setInner] = React.useState(defaultValue ?? options[1]?.value ?? options[0]?.value)
  const value = valueProp ?? inner
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )
  const step = options.length > 1 ? SWEEP / (options.length - 1) : 0
  const angleOf = (i: number) => START + i * step

  const knobRef = React.useRef<HTMLDivElement>(null)
  const drumRef = React.useRef<HTMLDivElement>(null)
  const arcRef = React.useRef<SVGCircleElement>(null)
  const [hot, setHot] = React.useState(index)

  const paint = React.useCallback(
    (angle: number) => {
      knobRef.current?.style.setProperty("rotate", `${angle}deg`)
      // The lit arc follows the knob every frame, between detents too.
      const lit = Math.max(0.001, ((angle - START) / SWEEP) * SWEEP_LEN)
      arcRef.current?.setAttribute("stroke-dasharray", `${lit} ${CIRC}`)
      const pos = step ? (angle - START) / step : 0
      drumRef.current?.style.setProperty("translate", `0 ${-pos * 24}px`)
      const near = Math.round(clamp(pos, 0, options.length - 1))
      setHot((h) => (h === near ? h : near))
    },
    [step, options.length],
  )
  const spring = useSpring(angleOf(index), paint, SPRINGS.snappy)
  const dragging = React.useRef(false)

  // Follow the value when it changes from outside (or from a key), unless a hand is on the knob.
  React.useEffect(() => {
    if (dragging.current) return
    if (reduced) spring.jump(angleOf(index))
    else spring.set(angleOf(index))
  }, [index, reduced, spring, step])

  React.useLayoutEffect(() => {
    paint(spring.get())
  }, [paint, spring])

  const commit = (i: number) => {
    const next = options[clamp(i, 0, options.length - 1)]
    if (!next || next.value === value) return
    if (valueProp === undefined) setInner(next.value)
    onValueChange?.(next.value)
    buzz(4)
  }

  const pointerAngle = (event: React.PointerEvent) => {
    const rect = knobRef.current?.getBoundingClientRect()
    if (!rect) return 0
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    // 0 degrees points up, positive turns clockwise.
    const deg = (Math.atan2(dx, -dy) * 180) / Math.PI
    // The dead zone at the bottom holds the end you came from, so the knob never flips across it.
    if (Math.abs(deg) > -START) return spring.target() >= 0 ? -START : START
    return deg
  }

  const current = options[index]
  return (
    <div
      data-slot="effort-dial"
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "inline-flex items-center gap-3 select-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <div
        className="relative grid shrink-0 place-items-center"
        style={{ width: RING, height: RING }}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${RING} ${RING}`}
          className="absolute inset-0 overflow-visible"
          width={RING}
          height={RING}
        >
          <g transform={`rotate(${START - 90} ${RING / 2} ${RING / 2})`} fill="none">
            <circle
              cx={RING / 2}
              cy={RING / 2}
              r={TRACK}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeDasharray={`${SWEEP_LEN} ${CIRC}`}
              className="stroke-(color:--chatcn-fill-active)"
            />
            <circle
              ref={arcRef}
              cx={RING / 2}
              cy={RING / 2}
              r={TRACK}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeDasharray={`0.001 ${CIRC}`}
              className={cn(
                "transition-[stroke] duration-300",
                RAMP[Math.round((index / Math.max(1, options.length - 1)) * (RAMP.length - 1))],
              )}
            />
          </g>
          {options.map((o, i) => {
            const a = ((angleOf(i) - 90) * Math.PI) / 180
            const c = RING / 2
            return (
              <line
                key={o.value}
                x1={c + Math.cos(a) * (TRACK + 3)}
                y1={c + Math.sin(a) * (TRACK + 3)}
                x2={c + Math.cos(a) * (TRACK + 5.5)}
                y2={c + Math.sin(a) * (TRACK + 5.5)}
                strokeWidth={1.5}
                strokeLinecap="round"
                className={cn(
                  "transition-[stroke] duration-150",
                  i === hot ? "stroke-(color:--chatcn-fg)" : "stroke-(color:--chatcn-border-strong)",
                )}
              />
            )
          })}
        </svg>
        {/* Invisible hit areas on each tick: click to jump. */}
        {options.map((o, i) => {
          const a = ((angleOf(i) - 90) * Math.PI) / 180
          const c = RING / 2
          const r = RING / 2 - 2
          return (
            <button
              key={o.value}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              disabled={disabled}
              onClick={() => commit(i)}
              className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ left: c + Math.cos(a) * r, top: c + Math.sin(a) * r }}
            />
          )
        })}
        <div
          ref={knobRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={options.length - 1}
          aria-valuenow={index}
          aria-valuetext={
            current
              ? `${current.label}${current.description ? `, ${current.description}` : ""}`
              : ""
          }
          aria-disabled={disabled || undefined}
          onKeyDown={(event) => {
            if (disabled) return
            const map: Record<string, number> = {
              ArrowRight: index + 1,
              ArrowUp: index + 1,
              ArrowLeft: index - 1,
              ArrowDown: index - 1,
              Home: 0,
              End: options.length - 1,
            }
            const next = map[event.key]
            if (next === undefined) return
            event.preventDefault()
            commit(next)
            // Keys move it at once: nothing a keyboard triggers animates.
            spring.jump(angleOf(clamp(next, 0, options.length - 1)))
          }}
          onPointerDown={(event) => {
            if (disabled || event.button !== 0) return
            try {
              event.currentTarget.setPointerCapture(event.pointerId)
            } catch {
              // A scripted pointer (a demo playing itself) has nothing to capture.
            }
            dragging.current = true
            spring.set(pointerAngle(event))
          }}
          onPointerMove={(event) => {
            if (!dragging.current) return
            const angle = pointerAngle(event)
            spring.set(angle)
            commit(Math.round((angle - START) / (step || 1)))
          }}
          onPointerUp={(event) => {
            if (!dragging.current) return
            dragging.current = false
            const i = Math.round((pointerAngle(event) - START) / (step || 1))
            commit(i)
            spring.set(angleOf(clamp(i, 0, options.length - 1)))
          }}
          onPointerCancel={() => {
            dragging.current = false
            spring.set(angleOf(index))
          }}
          className={cn(
            "chatcn-focus bg-(color:--chatcn-card) relative cursor-grab touch-none rounded-full active:cursor-grabbing",
            "ring-(color:--chatcn-border-strong) shadow-(--chatcn-shadow-sm) ring-1",
            disabled && "cursor-default",
          )}
          style={{ width: KNOB, height: KNOB }}
        >
          {/* Grip ring with fine knurling, a recessed cap, and the pointer line across the grip. */}
          <svg aria-hidden="true" viewBox="0 0 34 34" className="absolute inset-0">
            {Array.from({ length: 28 }, (_, i) => {
              const a = (i / 28) * Math.PI * 2
              return (
                <line
                  key={i}
                  x1={17 + Math.cos(a) * 12.5}
                  y1={17 + Math.sin(a) * 12.5}
                  x2={17 + Math.cos(a) * 15}
                  y2={17 + Math.sin(a) * 15}
                  className="stroke-(color:--chatcn-border-strong)"
                  strokeWidth={0.75}
                />
              )
            })}
            <circle
              cx="17"
              cy="17"
              r="10.5"
              className="fill-(color:--chatcn-bg-subtle) stroke-(color:--chatcn-border)"
              strokeWidth={1}
            />
            <line
              x1="17"
              y1="2.5"
              x2="17"
              y2="9"
              strokeWidth={2}
              strokeLinecap="round"
              className="stroke-(color:--chatcn-fg)"
            />
          </svg>
        </div>
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem]">{label}</span>
        {/* A drum of every level, rolled to the knob's angle: the word turns with the knob. */}
        <div
          aria-hidden="true"
          className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) relative h-6 overflow-hidden [mask-image:linear-gradient(transparent,black_16%,black_84%,transparent)] font-medium"
        >
          <div ref={drumRef} className="flex flex-col">
            {options.map((o) => (
              <span key={o.value} className="block h-6 leading-6 whitespace-nowrap">
                {o.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default EffortDial
