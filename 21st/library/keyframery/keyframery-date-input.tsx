"use client"

import * as React from "react"
import { DateInput as DateInputRoot, DateInputSegment as DateInputSegmentPart, createDateInputController } from "@ui-sdk/react/date-input"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/date-input.tsx ----
/* Animated drop-in for `@ui-sdk/react/date-input`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours.

   Glide: one highlight sits under the segment with focus and glides to the next segment as focus
   moves, typed or tabbed. It is the root's `before:`; give it your own colour and radius with
   `before:` classes on DateInputDateInput. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassDateInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/date-input"

function DateInputDateInput({ className, children, ...props }: React.ComponentProps<typeof DateInputRoot>) {
  return (
    <DateInputRoot
      className={withClassDateInput(
        cn(
          "relative isolate [anchor-scope:--kf-seg,--kf-seg-rest]",
          "before:pointer-events-none before:absolute before:-z-10 before:opacity-0 before:content-[''] before:[position-anchor:--kf-seg]",
          "before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:top-[anchor(--kf-seg_top,anchor(--kf-seg-rest_top))] before:right-[anchor(--kf-seg_right,anchor(--kf-seg-rest_right))]",
          "before:bottom-[anchor(--kf-seg_bottom,anchor(--kf-seg-rest_bottom))] before:left-[anchor(--kf-seg_left,anchor(--kf-seg-rest_left))]",
          "before:[transition:top_calc(280ms*var(--kf-speed,1))_var(--ease-spring),right_calc(280ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(280ms*var(--kf-speed,1))_var(--ease-spring),left_calc(280ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(160ms*var(--kf-speed,1))_var(--ease-house)]",
          "has-[input:focus]:before:opacity-100 motion-reduce:before:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {children ??
        ((state) =>
          state.segments.map((segment) => <DateInputSegmentDateInput key={segment.key} segment={segment} />))}
    </DateInputRoot>
  )
}

/* The segment with focus names itself as the highlight's anchor. The first segment is a resting
   anchor: focus passes through "nothing focused" for a moment as it moves between segments, and
   without somewhere to rest the highlight would jump instead of gliding. */
function DateInputSegmentDateInput({ className, ...props }: React.ComponentProps<typeof DateInputSegmentPart>) {
  return <DateInputSegmentPart className={withClassDateInput("first:[anchor-name:--kf-seg-rest] focus:[anchor-name:--kf-seg] first:focus:[anchor-name:--kf-seg,--kf-seg-rest]", className)} {...props} />
}

export { DateInputDateInput, DateInputSegmentDateInput };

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
   --date-input-radius: Field corners (default: 10px).
   --date-input-face: Field surface (default: --background).
   --date-input-font: Date segment font (default: 13px).
   --date-input-ink: Date segments (default: --foreground).
   --date-input-accent: Focused segment highlight (default: --accent).
   --date-input-height: Field height (default: 2.25rem).
 */

/* Styled date input: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The field look, as in Input: one hairline variable that hover, focus and invalid change. */
const fieldBox =
  "rounded-[var(--date-input-radius,10px)] bg-[var(--date-input-face,var(--background))] text-[length:var(--date-input-font,13px)] " +
  "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)] " +
  "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)] " +
  "transition-[box-shadow,background-color] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none! " +
  "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]"

/* The field. The ring follows whichever segment has focus; invalid wins over focus. */
function DateInput({
  speed,
  className,
  children,
  ...props
}: React.ComponentProps<typeof DateInputPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <DateInputPrimitive
        className={withClass(
          cn(
            fieldBox,
            "inline-flex h-[var(--date-input-height,2.25rem)] w-fit min-w-0 cursor-text items-center px-2 text-[color:var(--date-input-ink,var(--foreground))] tabular-nums",
            "has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/25 has-[input:focus-visible]:[--field-line:var(--ring)] dark:has-[input:focus-visible]:[--field-line:var(--ring)]",
            "data-invalid:ring-destructive/25! data-invalid:[--field-line:var(--destructive)]!",
            "data-readonly:bg-muted/50",
            /* The highlight the primitive glides under the focused segment. */
            "before:rounded-[6px] before:bg-[var(--date-input-accent,var(--accent))]",
            "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:text-muted-foreground data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
          ),
          className,
        )}
        {...props}
      >
        {children ??
          ((state) =>
            state.segments.map((segment) => (
              <DateInputSegment key={segment.key} segment={segment} />
            )))}
      </DateInputPrimitive>
    </Speed>
  )
}

/* A segment sizes to its text. The one with focus sits on the accent tile the primitive glides
   between segments, and an empty one shows its placeholder in a quieter colour. */
function DateInputSegment({
  className,
  ...props
}: React.ComponentProps<typeof DateInputSegmentPrimitive>) {
  return (
    <DateInputSegmentPrimitive
      className={withClass(
        cn(
          "h-6 rounded-[6px] bg-transparent px-[3px] text-center text-[length:var(--date-input-font,13px)] leading-none font-medium text-[color:var(--date-input-ink,var(--foreground))] tabular-nums outline-none",
          "[field-sizing:content] caret-transparent selection:bg-transparent",
          /* Room for the full number even while empty, so the field keeps its width. */
          "data-[type=day]:min-w-[calc(2ch+6px)] data-[type=month]:min-w-[calc(2ch+6px)] data-[type=hour]:min-w-[calc(2ch+6px)] data-[type=minute]:min-w-[calc(2ch+6px)] data-[type=second]:min-w-[calc(2ch+6px)]",
          "data-[type=year]:min-w-[calc(4ch+6px)] data-[type=dayPeriod]:min-w-[calc(2.2em+6px)]",
          "transition-colors duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none! focus:text-accent-foreground",
          "placeholder:text-muted-foreground/70 data-empty:text-muted-foreground/70",
          "data-[type=literal]:flex data-[type=literal]:items-center data-[type=literal]:px-px data-[type=literal]:font-normal data-[type=literal]:text-muted-foreground/70",
          "data-[type=dayPeriod]:ml-1 data-[type=dayPeriod]:uppercase",
          "data-invalid:not-data-[type=literal]:text-destructive",
          "data-disabled:pointer-events-none data-disabled:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { DateInput, DateInputSegment, createDateInputController };

const DateInputPrimitive = DateInputDateInput
const DateInputSegmentPrimitive = DateInputSegmentDateInput

export default DateInput
