"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { definePrimitive, type StateOf } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/core/spinner-core.ts ----
type SpinnerVariant = "ring" | "spokes"

type SpinnerOptions = {
  /** What a screen reader hears. @defaultValue "Loading" */
  label?: string
  /** The drawing: `"ring"`, an arc that turns and stretches, or `"spokes"`, eight spokes fading round. @defaultValue "ring" */
  variant?: SpinnerVariant
}

const spinner = definePrimitive({
  name: "spinner",
  options: { label: "string", variant: "string" },
  state: (options: SpinnerOptions) => ({ label: options.label ?? "Loading", variant: options.variant ?? "ring" }),
  sync: (options) => ({ label: options.label ?? "Loading", variant: options.variant ?? "ring" }),
  controlled: ["label"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, { label: string; variant: SpinnerVariant }>({
      role: "status",
      state: (state) => ({ label: state.label, variant: state.variant }),
      attrs: (state) => ({ "aria-label": state.label, "data-variant": state.variant }),
    }),
  }),
  /* Agents read the loading status; the spinner itself has no actions. */
  agent: { actions: [] },
})

export { spinner, SpinnerOptions, SpinnerVariant }
// ---- inlined from registry/components/keyframery/primitives/spinner.tsx ----
/* `className` may be a string or a function of the part's state: keep both working. */
function withClassPrimitivesSpinner<C>(className: C, ...base: string[]): C {
  return (typeof className === "function"
    ? (state: unknown) => cn(...base, (className as (state: unknown) => string | undefined)(state))
    : cn(...base, className as string | undefined)) as C
}

const keyframes =
  "@keyframes kf-spinner-in{from{opacity:0;scale:0.4;filter:blur(2px)}}" +
  "@keyframes kf-spinner-turn{to{rotate:360deg}}" +
  "@keyframes kf-spinner-arc{0%{stroke-dasharray:6 100;stroke-dashoffset:0}50%{stroke-dasharray:62 100;stroke-dashoffset:-14}100%{stroke-dasharray:6 100;stroke-dashoffset:-94}}" +
  "@keyframes kf-spinner-spoke{from{opacity:1}to{opacity:0.16}}" +
  "@media (prefers-reduced-motion:reduce){@keyframes kf-spinner-in{from{opacity:0}}}"

const spokes = Array.from({ length: 8 }, (_, i) => i)

function Ring() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-full animate-[kf-spinner-turn_calc(780ms*var(--kf-speed,1))_linear_infinite] motion-reduce:animate-none"
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.5" opacity="0.16" />
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength={100}
        className="origin-center -rotate-90 [stroke-dasharray:72_100] animate-[kf-spinner-arc_calc(1500ms*var(--kf-speed,1))_var(--ease-house)_infinite] motion-reduce:animate-none"
      />
    </svg>
  )
}

function Spokes() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-full">
      {spokes.map((i) => (
        <line
          key={i}
          x1="12"
          y1="3"
          x2="12"
          y2="7.5"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          transform={`rotate(${i * 45} 12 12)`}
          /* Each spoke starts its fade one eighth of a turn after the last: the brightest one walks round. */
          style={{ "--kf-i": i, opacity: 1 - i * 0.1 } as React.CSSProperties}
          className="animate-[kf-spinner-spoke_calc(800ms*var(--kf-speed,1))_linear_infinite] [animation-delay:calc((var(--kf-i)-8)*100ms*var(--kf-speed,1))] motion-reduce:animate-none"
        />
      ))}
    </svg>
  )
}

function SpinnerPrimitivesSpinner({
  label,
  variant = "ring",
  className,
  children,
  ...props
}: SpinnerOptions & PartProps<"span", StateOf<typeof spinner, "root">>) {
  const handle = usePrimitive(spinner, { label, variant })
  return (
    <>
      <style href="kf-spinner" precedence="default">
        {keyframes}
      </style>
      {usePart(
        handle,
        "root",
        {},
        {
          ...props,
          className: withClassPrimitivesSpinner(className, "inline-flex shrink-0 animate-[kf-spinner-in_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none"),
          children: children ?? (variant === "spokes" ? <Spokes /> : <Ring />),
        },
        "span",
      )}
    </>
  )
}

export { SpinnerPrimitivesSpinner }
// ---- inlined from registry/lib/keyframery.tsx ----
/** `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or any multiplier: `0.8` is 20% quicker. */
export type Speed = "fast" | "normal" | "slow" | number

export type SpeedProps = {
  /** How fast the component moves. `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or a multiplier like `0.8`. Popups follow it too. */
  speed?: Speed
}

export type MotionStyleName = "subtle" | "springy" | "calm" | "snappy" | "playful"

const presets = { fast: 0.6, normal: 1, slow: 1.4 } as const

export function speedValue(speed: Speed | undefined): number | undefined {
  if (speed === undefined) return undefined
  return typeof speed === "number" ? speed : presets[speed]
}

const SpeedContext = React.createContext<number | undefined>(undefined)

type SpeedStyle = React.CSSProperties & { "--kf-speed"?: number }

/* Wraps a component's parts. Without `speed` it adds nothing to the page. With it, a
   `display: contents` element carries the variable to the parts in place, and context carries it
   to the parts in a portal. */
export function Speed({ speed, children }: SpeedProps & { children?: React.ReactNode }) {
  const value = speedValue(speed)
  if (value === undefined) return children
  const style: SpeedStyle = { display: "contents", "--kf-speed": value }
  return (
    <SpeedContext value={value}>
      <span data-slot="speed" style={style}>
        {children}
      </span>
    </SpeedContext>
  )
}

/* For parts that render in a portal: adds the speed of the component they belong to. `style` can
   be an object or UI SDK's function of the part's state. */
export function useSpeedStyle<S>(style: S): S {
  return withSpeed(style, React.useContext(SpeedContext))
}

/* Adds a speed to a part's own `style`, for a part that takes `speed` and renders in a portal. */
export function withSpeed<S>(style: S, speed: Speed | undefined): S {
  const value = speedValue(speed)
  if (value === undefined) return style
  if (typeof style === "function")
    return ((state: unknown) => ({ "--kf-speed": value, ...(style as (s: unknown) => React.CSSProperties)(state) })) as S
  return { "--kf-speed": value, ...(style as React.CSSProperties | undefined) } as S
}

/* UI SDK parts take `children` as content or as a function of the part's state. A styled part
   that adds elements of its own (a chevron, a moving key) wraps either form with this, so the
   function form keeps working. */
export function mapChildren<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  wrap: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode | ((state: State) => React.ReactNode) {
  return typeof children === "function" ? (state: State) => wrap(children(state)) : wrap(children)
}

/* Sets speed and motion style for the whole app, popups included. A component's own `speed` prop
   still wins inside that component. Server-rendered pages can put `data-motion` on <html> directly
   to avoid a change after hydration. */
export function KeyframeryProvider({
  speed,
  motion,
  children,
}: SpeedProps & {
  /** The motion style for the whole app: `"subtle"` (the default), `"calm"`, `"springy"`, `"snappy"` or `"playful"`. */
  motion?: MotionStyleName
  children?: React.ReactNode
}) {
  const value = speedValue(speed)
  React.useLayoutEffect(() => {
    const html = document.documentElement
    if (motion) html.setAttribute("data-motion", motion)
    if (value !== undefined) html.style.setProperty("--kf-speed", String(value))
    return () => {
      if (motion) html.removeAttribute("data-motion")
      if (value !== undefined) html.style.removeProperty("--kf-speed")
    }
  }, [motion, value])
  return children
}

/* `className` may be a string or a function of the part's state: keep both working. */
function withClass<C>(className: C, ...base: string[]): C {
  return (typeof className === "function"
    ? (state: unknown) => cn(...base, (className as (state: unknown) => string | undefined)(state))
    : cn(...base, className as string | undefined)) as C
}

type SpinnerSize = "sm" | "md" | "lg"

const sizes: Record<SpinnerSize, string> = {
  sm: "size-[var(--spinner-diameter,0.875rem)]",
  md: "size-[var(--spinner-diameter,1rem)]",
  lg: "size-[var(--spinner-diameter,1.5rem)]",
}

function Spinner({
  size = "md",
  speed,
  className,
  ...props
}: React.ComponentProps<typeof SpinnerPrimitivesSpinner> & {
  /** `"sm"` (14px), `"md"` (16px, the default) or `"lg"` (24px). */
  size?: SpinnerSize
} & SpeedProps) {
  return (
    <Speed speed={speed}>
      <SpinnerPrimitivesSpinner className={withClass(className, sizes[size],
        "text-[color:var(--spinner-ink,currentColor)] opacity-[var(--spinner-opacity,1)]",
        "[&_circle]:[stroke-width:var(--spinner-ring-stroke,2.5)] [&_line]:[stroke-width:var(--spinner-spoke-stroke,2.25)]",
        "[&_circle:first-child]:[stroke:var(--spinner-track,currentColor)] [&_circle:first-child]:opacity-[var(--spinner-track-opacity,0.16)]",
        "[&_circle+circle]:[stroke-linecap:var(--spinner-cap,round)] [&_line]:[stroke-linecap:var(--spinner-cap,round)]")} {...props} />
    </Speed>
  )
}

export { Spinner, SpinnerSize }

export default Spinner
