"use client"

import { Meter as MeterRoot, MeterIndicator as MeterIndicatorPartMeter, MeterLabel as MeterLabelPart, MeterTrack as MeterTrackPartMeter, MeterValue as MeterValuePartMeter } from "@ui-sdk/react/meter"
import * as React from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/meter.tsx ----
/* Animated drop-in for `@ui-sdk/react/meter`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassMeter<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/meter"

/* Roll: every digit is a column of 0 to 9 that slides to its value on a spring; other characters
   (the decimal point, units) stay put. Positions are keyed from the right, so a new leading
   digit is added instead of everything shifting. Exported for other numbers. The roll scales with
   --kf-flourish; at 0 the new digits are simply there. */
function Roll({ text, className }: { text: string; className?: string }) {
  const chars = text.split("")
  /* Screen readers get the plain value; the digit columns are only for the eye. */
  return (
    <>
    <span className="sr-only">{text}</span>
    <span data-slot="roll" aria-hidden className={cn("inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums", className)}>
      {chars.map((c, i) => {
        const key = chars.length - i
        return /\d/.test(c) ? (
          <span
            key={key}
            style={{ "--d": Number(c) } as React.CSSProperties}
            className="flex flex-col transition-[translate] duration-[calc(500ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] motion-reduce:transition-none!"
          >
            {Array.from({ length: 10 }, (_, d) => (
              <span key={d} className="h-[1lh]">
                {d}
              </span>
            ))}
          </span>
        ) : (
          <span key={key}>{c}</span>
        )
      })}
    </span>
    </>
  )
}

/* The value rolls to each new reading. Pass children to render your own. */
function MeterValueMeter({ children, ...props }: React.ComponentProps<typeof MeterValuePartMeter>) {
  return <MeterValuePartMeter {...props}>{children ?? ((state) => <Roll text={state.text} />)}</MeterValuePartMeter>
}

/* The track clips the fill, so its spring overshoot never shows outside. */
function MeterTrackMeter({ className, ...props }: React.ComponentProps<typeof MeterTrackPartMeter>) {
  return <MeterTrackPartMeter className={withClassMeter("overflow-hidden", className)} {...props} />
}

/* The fill moves to each new reading on a spring: it overshoots a little and settles. */
function MeterIndicatorMeter({ className, ...props }: React.ComponentProps<typeof MeterIndicatorPartMeter>) {
  return (
    <MeterIndicatorPartMeter
      className={withClassMeter("block h-full [transition:width_calc(700ms*var(--kf-speed,1))_var(--ease-spring),background-color_calc(300ms*var(--kf-speed,1))_var(--ease-house)] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

export { MeterIndicatorMeter, MeterTrackMeter, MeterValueMeter, Roll };

// ---- inlined from src/lib/keyframery.tsx ----
/* Speed for Keyframery components, as a prop.

   Every duration in the components is written as calc(Nms * var(--kf-speed, 1)). These helpers set
   that variable for you, so nobody has to know it exists:

     <Tabs speed="fast">                      one component
     <KeyframeryProvider speed="slow">        the whole app

   Parts that render in a portal (popups, menus, dialogs) are not inside the component in the page,
   so they pick the speed up through React context instead of the CSS cascade. */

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

const MeterIndicatorPart = MeterIndicatorMeter
const MeterTrackPart = MeterTrackMeter
const MeterValuePart = MeterValueMeter

/* Theming (inherited; each default preserves the original light/dark appearance):
   --meter-fill: Normal fill (default: --primary)
   --meter-track: Track surface (default: --muted)
   --meter-ink: Label (default: --foreground)
   --meter-value-ink: Value text (default: --muted-foreground)
   --meter-danger: High reading fill and value (default: --destructive)
   --meter-height: Track height (default: 0.375rem)
   --meter-radius: Track and fill corners (default: 9999px)
   --meter-gap: Label to track gap (default: 0.5rem)
*/

/* Styled meter: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Label and value share the first row; the track spans the row below.
   `high` works like the native meter's: a reading above it is the bad range,
   and only then does the meter use the destructive colour. */
function Meter({
  speed,
  className,
  high,
  ...props
}: React.ComponentProps<typeof MeterRoot> & { high?: number } & SpeedProps) {
  const over = high !== undefined && props.value > high
  return (
    <Speed speed={speed}>
      <MeterRoot
        data-high={over ? "" : undefined}
        className={withClass("group/meter grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-[var(--meter-gap,0.5rem)]", className)}
        {...props}
      />
    </Speed>
  )
}

function MeterLabel({ className, ...props }: React.ComponentProps<typeof MeterLabelPart>) {
  return (
    <MeterLabelPart
      className={withClass("truncate text-[13px] leading-5 font-medium text-[color:var(--meter-ink,var(--foreground))]", className)}
      {...props}
    />
  )
}

function MeterValue({ className, ...props }: React.ComponentProps<typeof MeterValuePart>) {
  return (
    <MeterValuePart
      className={withClass(
        cn(
          "col-start-2 text-[13px] leading-5 text-[color:var(--meter-value-ink,var(--muted-foreground))] tabular-nums",
          "transition-colors duration-[calc(150ms*var(--kf-speed,1))] group-data-high/meter:text-[color:var(--meter-danger,var(--destructive))] motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The track is a thin pill well. */
function MeterTrack({ className, ...props }: React.ComponentProps<typeof MeterTrackPart>) {
  return (
    <MeterTrackPart
      className={withClass(
        cn(
          "relative col-span-full h-[var(--meter-height,0.375rem)] w-full rounded-[var(--meter-radius,9999px)] bg-[var(--meter-track,var(--muted))]",
          "shadow-[inset_0_1px_2px_rgb(0_0_0/0.07),inset_0_0_0_1px_rgb(0_0_0/0.035)]",
          "dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.04)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The fill springs to each new reading (from the primitive) and turns destructive only above `high`. */
function MeterIndicator({ className, ...props }: React.ComponentProps<typeof MeterIndicatorPart>) {
  return (
    <MeterIndicatorPart
      className={withClass(
        cn(
          "rounded-[var(--meter-radius,9999px)] bg-[var(--meter-fill,var(--primary))]",
          "shadow-[inset_0_1px_0_rgb(255_255_255/0.14)]",
          "group-data-high/meter:bg-[var(--meter-danger,var(--destructive))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue };

export default Meter
