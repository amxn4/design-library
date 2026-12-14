"use client"

import * as React from "react"
import { Field as FieldRoot, FieldControl as FieldControlPart, FieldDescription as FieldDescriptionPart, FieldError as FieldErrorPart, FieldGroup as FieldGroupPart, FieldLabel as FieldLabelPart, FieldLegend as FieldLegendPart, FieldSet as FieldSetPart, useFieldControl } from "@ui-sdk/react/field"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/field.tsx ----
/* Animated drop-in for `@ui-sdk/react/field`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassField<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/field"

/* The focus ring is the outline. It starts 10px out and 0px wide and closes in onto the
   control on a spring, easing from its resting colour to its focus colour as it lands, while the
   hairline (a box-shadow) changes colour on a short clock of its own. On blur it lets go fast.
   The 10px close-in and the long spring scale with --kf-flourish; at 0 the ring simply fades on.
   Give the outline a strong colour at rest and a soft one on focus, for example
   `outline-ring focus-visible:outline-[3px] focus-visible:outline-ring/30`. */
function FieldControlField({ className, ...props }: React.ComponentProps<typeof FieldControlPart>) {
  return (
    <FieldControlPart
      className={withClassField(
        cn(
          "outline-offset-[calc(10px*var(--kf-flourish,1))] focus-visible:outline-offset-0",
          "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] focus-visible:[transition:outline-offset_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The error is only in the page while it shows. It opens its own height (so the fields
   below slide down instead of jumping) and rises 16px into place out of a blur. The height and fade
   are feedback; the rise and the blur scale with --kf-flourish. */
function FieldErrorField({ className, ...props }: React.ComponentProps<typeof FieldErrorPart>) {
  return (
    <FieldErrorPart
      className={withClassField(
        cn(
          "overflow-hidden [interpolate-size:allow-keywords]",
          "[transition:height_calc(520ms*var(--kf-speed,1))_var(--ease-house),margin_calc(520ms*var(--kf-speed,1))_var(--ease-house),opacity_calc(420ms*var(--kf-speed,1))_var(--ease-house),translate_calc(760ms*var(--kf-speed,1))_var(--ease-spring),filter_calc(520ms*var(--kf-speed,1))_var(--ease-house)]",
          "starting:h-0 starting:translate-y-[calc(1rem*var(--kf-flourish,1))] starting:opacity-0 starting:blur-[calc(4px*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { FieldControlField, FieldErrorField };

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

/* Theming: set on a part or its ancestor; unset variables preserve the original theme.
   --field-height: Native control height (default: 2.25rem).
   --field-radius: Native control corners (default: 10px).
   --field-face: Native control surface (default: --background).
   --field-ink: Labels, legends and native control text (default: --foreground).
   --field-muted: Descriptions and placeholders (default: --muted-foreground, placeholders 70%).
   --field-error: Errors and invalid control hairline (default: --destructive).
   --field-gap: Label, control and message spacing (default: 0.375rem).
 */

/* Styled field: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The field look, for a native control rendered through FieldControl. The hairline's
   colour is one variable, so hover, focus and invalid each change a single value. The ring
   is the outline; the primitive makes it close in on a spring. */
const fieldBox =
  "h-[var(--field-height,2.25rem)] w-full min-w-0 rounded-[var(--field-radius,10px)] bg-[var(--field-face,var(--background))] px-3 text-[13px] text-[color:var(--field-ink,var(--foreground))] placeholder:text-[color:color-mix(in_oklab,var(--field-muted,var(--muted-foreground))_70%,transparent)] " +
  "outline-0 outline-ring aria-invalid:outline-destructive focus-visible:outline-[3px] focus-visible:outline-ring/30 aria-invalid:focus-visible:outline-destructive/30 " +
  "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)] " +
  "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)] " +
  "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)] " +
  "focus-visible:[--field-line:var(--ring)] dark:focus-visible:[--field-line:var(--ring)] " +
  "aria-invalid:[--field-line:var(--field-error,var(--destructive))] dark:aria-invalid:[--field-line:var(--field-error,var(--destructive))] " +
  "disabled:cursor-not-allowed disabled:bg-muted disabled:text-[color:var(--field-muted,var(--muted-foreground))] disabled:[--field-line:rgb(0_0_0/0.06)] dark:disabled:[--field-line:rgb(255_255_255/0.06)]"

function Field({ speed, className, ...props }: React.ComponentProps<typeof FieldRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <FieldRoot className={withClass("flex min-w-0 flex-col gap-[var(--field-gap,0.375rem)]", className)} {...props} />
    </Speed>
  )
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof FieldLabelPart>) {
  return (
    <FieldLabelPart
      className={withClass(
        cn(
          "w-fit text-[13px] leading-4 font-medium text-[color:var(--field-ink,var(--foreground))]",
          "transition-opacity duration-[calc(150ms*var(--kf-speed,1))] data-disabled:opacity-50 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FieldControl({ className, ...props }: React.ComponentProps<typeof FieldControlPrimitive>) {
  return <FieldControlPrimitive className={withClass(fieldBox, className)} {...props} />
}

function FieldDescription({
  className,
  ...props
}: React.ComponentProps<typeof FieldDescriptionPart>) {
  return (
    <FieldDescriptionPart
      className={withClass(
        cn(
          "text-[12px] leading-4 text-[color:var(--field-muted,var(--muted-foreground))]",
          "transition-opacity duration-[calc(150ms*var(--kf-speed,1))] data-disabled:opacity-50 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The primitive opens its height and lifts it in; it also starts with the field's gap taken
   back, so nothing below jumps. */
function FieldError({ className, ...props }: React.ComponentProps<typeof FieldErrorPrimitive>) {
  return (
    <FieldErrorPrimitive
      className={withClass("text-[12px] leading-4 font-medium text-[color:var(--field-error,var(--destructive))] starting:mt-[calc(-1*var(--field-gap,0.375rem))]", className)}
      {...props}
    />
  )
}

function FieldSet({ className, ...props }: React.ComponentProps<typeof FieldSetPart>) {
  return (
    <FieldSetPart
      className={withClass(
        cn(
          "m-0 flex min-w-0 flex-col gap-4 border-0 p-0",
          /* A description right under the legend sits close to it. */
          "*:data-[slot=field-description]:-mt-2.5 *:data-[slot=field-description]:text-[13px] *:data-[slot=field-description]:leading-5",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FieldLegend({ className, ...props }: React.ComponentProps<typeof FieldLegendPart>) {
  return (
    <FieldLegendPart
      className={withClass(
        cn(
          /* Floated, a legend lays out like any other child, so the set's gap applies to it. */
          "float-left w-full p-0 text-[15px] leading-5 font-semibold tracking-tight text-[color:var(--field-ink,var(--foreground))]",
          "transition-opacity duration-[calc(150ms*var(--kf-speed,1))] data-disabled:opacity-50 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<typeof FieldGroupPart>) {
  return <FieldGroupPart className={withClass("flex min-w-0 flex-col gap-4", className)} {...props} />
}

export { Field, FieldControl, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, useFieldControl };

const FieldControlPrimitive = FieldControlField
const FieldErrorPrimitive = FieldErrorField

export default Field
