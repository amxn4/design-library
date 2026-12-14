"use client"

import * as React from "react"
import { NumberInput as NumberInputRoot, NumberInputControl as NumberInputControlPart, NumberInputDecrement as NumberInputDecrementPart, NumberInputGroup as NumberInputGroupPart, NumberInputIncrement as NumberInputIncrementPart, NumberInputScrubArea as NumberInputScrubAreaPart, NumberInputScrubAreaCursor as NumberInputScrubAreaCursorPart, createNumberInputController } from "@ui-sdk/react/number-input"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/number-input.tsx ----
/* Animated drop-in for `@ui-sdk/react/number-input`: same parts, same props. Swap the import and keep
   your code. This file adds motion only. Colours, radii, shadows and spacing stay yours. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassNumberInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/number-input"

/* The group is usually the field's box: its focus ring is the outline, which closes in from
   10px out on a spring, easing from its resting colour to its focus colour. Give it width and colour with `has-[input:focus-visible]:outline-…`.
   The 10px close-in scales with --kf-flourish; at 0 the ring fades in where it sits. */
function NumberInputGroupNumberInput({ className, ...props }: React.ComponentProps<typeof NumberInputGroupPart>) {
  return (
    <NumberInputGroupPart
      className={withClassNumberInput(
        cn(
          "outline-offset-[calc(10px*var(--kf-flourish,1))] has-[input:focus-visible]:outline-offset-0 data-scrubbing:outline-offset-0",
          "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] has-[input:focus-visible]:[transition:outline-offset_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-width_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-color_calc(700ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] data-scrubbing:[transition:outline-offset_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-width_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-color_calc(700ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* While a stepper is held, the value leans 3px toward it, and springs back on release (scales with --kf-flourish). */
function NumberInputControlNumberInput({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputControlPart>) {
  return (
    <NumberInputControlPart
      className={withClassNumberInput(
        cn(
          "transition-[translate] duration-[calc(300ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!",
          "in-[[data-slot=number-input-group]:has([data-slot=number-input-increment]:not([data-disabled]):active)]:translate-x-[calc(3px*var(--kf-flourish,1))]",
          "in-[[data-slot=number-input-group]:has([data-slot=number-input-decrement]:not([data-disabled]):active)]:-translate-x-[calc(3px*var(--kf-flourish,1))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Steppers press deep and spring back with a pop. The press scales with --kf-flourish. */
const stepperMotion =
  "[transition:scale_calc(280ms*var(--kf-speed,1))_var(--ease-pop),translate_calc(280ms*var(--kf-speed,1))_var(--ease-pop),box-shadow_calc(120ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(120ms*var(--kf-speed,1))_var(--ease-house),color_calc(120ms*var(--kf-speed,1))_var(--ease-house),opacity_calc(120ms*var(--kf-speed,1))_var(--ease-house)] " +
  "active:scale-[calc(1-0.16*var(--kf-flourish,1))] data-disabled:active:scale-100 motion-reduce:[transition:none]!"

function NumberInputDecrementNumberInput({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputDecrementPart>) {
  return <NumberInputDecrementPart className={withClassNumberInput(stepperMotion, className)} {...props} />
}

function NumberInputIncrementNumberInput({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputIncrementPart>) {
  return <NumberInputIncrementPart className={withClassNumberInput(stepperMotion, className)} {...props} />
}

export { NumberInputControlNumberInput, NumberInputDecrementNumberInput, NumberInputGroupNumberInput, NumberInputIncrementNumberInput };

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

const NumberInputControlPrimitive = NumberInputControlNumberInput
const NumberInputDecrementPrimitive = NumberInputDecrementNumberInput
const NumberInputGroupPrimitive = NumberInputGroupNumberInput
const NumberInputIncrementPrimitive = NumberInputIncrementNumberInput

/* Theming (inherited; each default preserves the original light/dark appearance):
   --number-input-surface: Field surface (default: --background)
   --number-input-ink: Value and stepper text (default: --foreground)
   --number-input-key: Stepper surface (default: --background, --accent in dark)
   --number-input-focus: Focused or scrubbing outline (default: --ring)
   --number-input-radius: Field corners (default: 10px)
   --number-input-height: Field height (default: 2.25rem)
   --number-input-step-size: Stepper width and height (default: 1.75rem)
*/

/* Styled number input: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function NumberInput({ speed, className, ...props }: React.ComponentProps<typeof NumberInputRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <NumberInputRoot className={withClass("flex min-w-0 flex-col gap-1.5", className)} {...props} />
    </Speed>
  )
}

/* The group is the field: two keys with the value between them. */
function NumberInputGroup({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputGroupPrimitive>) {
  return (
    <NumberInputGroupPrimitive
      className={withClass(
        cn(
          "flex h-[var(--number-input-height,2.25rem)] w-full min-w-0 items-center gap-1 rounded-[var(--number-input-radius,10px)] bg-[var(--number-input-surface,var(--background))] p-1 text-[13px]",
          "outline-0 outline-[color:var(--number-input-focus,var(--ring))]",
          "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)]",
          "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)]",
          "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]",
          "has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-[color:color-mix(in_oklab,var(--number-input-focus,var(--ring))_30%,transparent)] has-[input:focus-visible]:[--field-line:var(--number-input-focus,var(--ring))] dark:has-[input:focus-visible]:[--field-line:var(--number-input-focus,var(--ring))]",
          "data-scrubbing:outline-[3px] data-scrubbing:outline-[color:color-mix(in_oklab,var(--number-input-focus,var(--ring))_30%,transparent)] data-scrubbing:[--field-line:var(--number-input-focus,var(--ring))] dark:data-scrubbing:[--field-line:var(--number-input-focus,var(--ring))]",
          "has-aria-invalid:outline-destructive has-aria-invalid:has-[input:focus-visible]:outline-destructive/30 has-aria-invalid:[--field-line:var(--destructive)] dark:has-aria-invalid:[--field-line:var(--destructive)]",
          "data-readonly:bg-muted/50",
          "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function NumberInputControl({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputControlPrimitive>) {
  return (
    <NumberInputControlPrimitive
      className={withClass(
        cn(
          "h-full w-full min-w-0 flex-1 bg-transparent text-center text-[13px] font-medium text-[color:var(--number-input-ink,var(--foreground))] tabular-nums outline-none placeholder:text-muted-foreground/70",
          "data-disabled:cursor-not-allowed data-disabled:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A small key. It goes flat at its bound or when the field is off. */
const stepKey = cn(
  "grid size-[var(--number-input-step-size,1.75rem)] shrink-0 cursor-pointer place-items-center rounded-[7px] bg-[var(--number-input-key,var(--background))] text-[color:var(--number-input-ink,var(--foreground))] outline-none select-none",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_2px_4px_-2px_rgb(0_0_0/0.1)]",
  "dark:bg-[var(--number-input-key,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
  "hover:bg-[color-mix(in_oklab,var(--number-input-key,var(--muted))_60%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--number-input-key,var(--accent))_80%,transparent)]",
  "active:translate-y-px active:shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_0_1px_rgb(0_0_0/0.08)] dark:active:shadow-[0_0_0_1px_rgb(255_255_255/0.06),0_0_1px_rgb(0_0_0/0.6)]",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "data-disabled:cursor-not-allowed data-disabled:translate-y-0 data-disabled:bg-transparent data-disabled:text-muted-foreground/50 data-disabled:shadow-none dark:data-disabled:bg-transparent dark:data-disabled:shadow-none",
  "[&_svg]:size-3.5 [&_svg]:shrink-0",
)

function StepIcon({ plus }: { plus?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 8h9" />
      {plus && <path d="M8 3.5v9" />}
    </svg>
  )
}

function NumberInputDecrement({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NumberInputDecrementPrimitive>) {
  return (
    <NumberInputDecrementPrimitive className={withClass(stepKey, className)} {...props}>
      {children ?? <StepIcon />}
    </NumberInputDecrementPrimitive>
  )
}

function NumberInputIncrement({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NumberInputIncrementPrimitive>) {
  return (
    <NumberInputIncrementPrimitive className={withClass(stepKey, className)} {...props}>
      {children ?? <StepIcon plus />}
    </NumberInputIncrementPrimitive>
  )
}

/* Drag it sideways to change the value. Usually wraps the label. */
function NumberInputScrubArea({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputScrubAreaPart>) {
  return (
    <NumberInputScrubAreaPart
      className={withClass(
        cn(
          "w-fit cursor-ew-resize select-none data-[orientation=vertical]:cursor-ns-resize",
          "data-disabled:cursor-not-allowed data-readonly:cursor-default",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Drawn while the pointer is locked during a drag; the part places it with a translation. */
function NumberInputScrubAreaCursor({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NumberInputScrubAreaCursorPart>) {
  return (
    <NumberInputScrubAreaCursorPart
      className={withClass("pointer-events-none -ms-2 -mt-2 size-4 text-[color:var(--number-input-ink,var(--foreground))] drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)] [&_svg]:size-4", className)}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 8h12M4.5 5.5 2 8l2.5 2.5M11.5 5.5 14 8l-2.5 2.5" />
        </svg>
      )}
    </NumberInputScrubAreaCursorPart>
  )
}

export { NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement, NumberInputScrubArea, NumberInputScrubAreaCursor, createNumberInputController };

export default NumberInput
