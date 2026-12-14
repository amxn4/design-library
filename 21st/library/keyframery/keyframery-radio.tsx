"use client"

import * as React from "react"
import { cn, cn as cnRadio } from "@/lib/utils"
import { Radio as RadioPart, RadioGroup as RadioGroupPart, RadioIndicator as RadioIndicatorPart } from "@ui-sdk/react/radio"

// ---- inlined from src/components/primitives/radio.tsx ----
/* Animated drop-in for `@ui-sdk/react/radio`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours. */


export * from "@ui-sdk/react/radio"

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassRadio<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cnRadio(base, className(state)) : cnRadio(base, className)
}

/* Glide: one selection ring follows the checked radio from option to option, positioned with
   CSS anchors. By default it is a soft halo around the checked radio, `--kf-radio-pad` outside
   it; restyle it with `before:` classes. To ring a whole row instead, give the row
   `has-data-checked:[anchor-name:--kf-radio]` and the radio `data-checked:[anchor-name:none]`. */
function RadioGroupRadio({ className, ...props }: React.ComponentProps<typeof RadioGroupPart>) {
  return (
    <RadioGroupPart
      className={withClassRadio(
        cnRadio(
          "relative isolate [anchor-scope:--kf-radio] [--kf-radio-pad:5px]",
          "before:pointer-events-none before:absolute before:-z-10 before:rounded-full before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:[position-anchor:--kf-radio]",
          "before:top-[calc(anchor(top)-var(--kf-radio-pad))] before:right-[calc(anchor(right)-var(--kf-radio-pad))]",
          "before:bottom-[calc(anchor(bottom)-var(--kf-radio-pad))] before:left-[calc(anchor(left)-var(--kf-radio-pad))]",
          "before:transition-[top,right,bottom,left,opacity] before:duration-[calc(460ms*var(--kf-speed,1))] before:ease-spring",
          "not-has-data-checked:before:opacity-0",
          "motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Press: gives under the finger, springs back (scales with --kf-flourish). The checked radio is the
   anchor the ring follows. */
function RadioRadio({ className, ...props }: React.ComponentProps<typeof RadioPart>) {
  return (
    <RadioPart
      className={withClassRadio(
        cnRadio(
          "data-checked:[anchor-name:--kf-radio]",
          "transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!",
          "not-data-disabled:not-data-readonly:active:scale-[calc(1-0.14*var(--kf-flourish,1))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The dot pops in from 0.3 with an overshoot and shrinks away on the way out. The fade is feedback;
   the grow and shrink scale with --kf-flourish. */
function RadioIndicatorRadio({ className, ...props }: React.ComponentProps<typeof RadioIndicatorPart>) {
  return (
    <RadioIndicatorPart
      className={withClassRadio(
        cnRadio(
          "transition-[scale,opacity] duration-[calc(480ms*var(--kf-speed,1))] ease-pop",
          "data-starting-style:scale-[calc(1-0.7*var(--kf-flourish,1))] data-starting-style:opacity-0",
          "data-ending-style:scale-[calc(1-0.6*var(--kf-flourish,1))] data-ending-style:opacity-0 data-ending-style:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { RadioRadio, RadioGroupRadio, RadioIndicatorRadio };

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

const RadioPrimitive = RadioRadio
const RadioGroupPrimitive = RadioGroupRadio
const RadioIndicatorPrimitive = RadioIndicatorRadio

/* Theming (inherited; each default preserves the original light/dark appearance):
   --radio-surface: Unchecked radio (default: --background, --accent at 40% in dark)
   --radio-selected: Checked disc (default: --primary)
   --radio-dot: Checked dot (default: --primary-foreground)
   --radio-ring: Gliding ring, mixed to 28% (default: --primary)
   --radio-size: Radio width and height (default: 18px)
   --radio-dot-size: Dot diameter (default: 7px)
   --radio-gap: Option gap (default: 0.625rem)
   --radio-radius: Disc corners (default: 9999px)
*/

/* Styled radio: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The gliding selection ring: a thin primary ring 4px outside the checked radio. */
function RadioGroup({ speed, className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <RadioGroupPrimitive
        className={withClass(
          cn(
            "flex flex-col gap-[var(--radio-gap,0.625rem)] outline-none [--kf-radio-pad:4px]",
            "before:bg-transparent before:shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--radio-ring,var(--primary))_28%,transparent)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function Radio({
  speed,
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <RadioPrimitive
        className={withClass(
          cn(
            "relative inline-grid size-[var(--radio-size,18px)] shrink-0 cursor-pointer place-items-center rounded-[var(--radio-radius,9999px)] outline-none select-none",
            /* A small round field; the primary key is the indicator, which pops in on top. */
            "bg-[var(--radio-surface,var(--background))] shadow-[0_0_0_1px_rgb(0_0_0/0.14),0_1px_2px_rgb(0_0_0/0.05)]",
            "dark:bg-[var(--radio-surface,color-mix(in_oklab,var(--accent)_40%,transparent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.14)]",
            "not-data-disabled:not-data-readonly:hover:shadow-[0_0_0_1px_rgb(0_0_0/0.24),0_1px_2px_rgb(0_0_0/0.06)]",
            "dark:not-data-disabled:not-data-readonly:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.24)]",
            "transition-[box-shadow,scale] motion-reduce:transition-none!",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default",
          ),
          className,
        )}
        {...props}
      >
        {children ?? <RadioIndicator />}
      </RadioPrimitive>
    </Speed>
  )
}

/* A primary disc holding a dot. */
function RadioIndicator({ className, ...props }: React.ComponentProps<typeof RadioIndicatorPrimitive>) {
  return (
    <RadioIndicatorPrimitive
      aria-hidden
      className={withClass(
        cn(
          "pointer-events-none absolute inset-0 grid place-items-center rounded-[var(--radio-radius,9999px)]",
          "bg-[var(--radio-selected,var(--primary))] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.25)]",
          "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.5)]",
          "after:size-[var(--radio-dot-size,7px)] after:rounded-[var(--radio-radius,9999px)] after:bg-[var(--radio-dot,var(--primary-foreground))] after:content-['']",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Radio, RadioGroup, RadioIndicator };

/* UI SDK's helpers for this component, passed through. */

export default Radio
