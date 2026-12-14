"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import { Button as ButtonPart } from "@ui-sdk/react/button"
import { Input as InputPart, InputClear as InputClearPart, InputGroup as InputGroupPart, createInputController } from "@ui-sdk/react/input"
import { announce, createChange, definePrimitive, type ChangeDetails, type StateOf, css } from "@ui-sdk/core"
import { type AgentAction, type AgentComponent, type AgentStep, type createAgent } from "@ui-sdk/core/agent"
import { elementOf, observe, type ObservedChange } from "@ui-sdk/core/observe"
import { elementOf as elementOf2 } from "@ui-sdk/react/observe"
import { createParts, type PartProps, usePart, usePrimitive, type PrimitiveHandle } from "@ui-sdk/react/primitive"
import { Checkbox as CheckboxPart, CheckboxIndicator as CheckboxIndicatorPart, CheckboxGroup as CheckboxGroup2 } from "@ui-sdk/react/checkbox"
import { Textarea as TextareaPart, createInputController as createInputController2 } from "@ui-sdk/react/textarea"

// ---- inlined from registry/components/keyframery/primitives/button.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesButton<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Old content leaves fast and flat; new content arrives on a spring. */
const swap =
  "transition-[opacity,translate,filter] duration-[calc(460ms*var(--kf-speed,1))] ease-spring motion-reduce:transition-none!"

function Spinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className="size-4 animate-spin [animation-duration:calc(700ms*var(--kf-speed,1))] [animation-play-state:paused] group-data-pending/kf-button:[animation-play-state:running] motion-reduce:[animation-duration:calc(1600ms*var(--kf-speed,1))]"
    >
      <circle cx="8" cy="8" r="5.75" opacity="0.28" />
      <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
    </svg>
  )
}

function ButtonPrimitivesButton({
  className,
  children,
  pendingIndicator,
  ...props
}: React.ComponentProps<typeof ButtonPart> & {
  /** What rises in while the button is pending. Defaults to a spinner; pass `null` for none. */
  pendingIndicator?: React.ReactNode
}) {
  return (
    <ButtonPart
      className={withClassPrimitivesButton(
        cn(
          "group/kf-button relative",
          /* Colours and shadows ease as the pointer arrives; the press springs back with a pop. */
          "[transition:color_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop)]",
          "not-data-disabled:not-data-pending:active:scale-[calc(1-0.04*var(--kf-flourish,1))] not-data-disabled:not-data-pending:active:[transition-duration:calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(90ms*var(--kf-speed,1))]",
          "not-data-disabled:hover:[--kf-nudge:1] not-data-disabled:data-hovered:[--kf-nudge:1] focus-visible:[--kf-nudge:1]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          <span
            data-slot="button-label"
            className={cn(
              "inline-flex flex-1 items-center [justify-content:inherit] [gap:inherit]",
              swap,
              "group-data-pending/kf-button:-translate-y-[calc(0.5rem+0.5rem*var(--kf-flourish,1))] group-data-pending/kf-button:opacity-0 group-data-pending/kf-button:blur-[calc(3px*var(--kf-flourish,1))]",
              "group-data-pending/kf-button:duration-[calc(240ms*var(--kf-speed,1))] group-data-pending/kf-button:ease-house",
            )}
          >
            {typeof children === "function" ? children(state) : children}
          </span>
          {pendingIndicator !== null && (
            /* The indicator waits below the label until the button is pending. It rises inside a
               frame clipped to the button, so the waiting indicator never reaches past the button:
               in the last row of a table or at the foot of a dialog it would otherwise make the
               surrounding box scroll by a few pixels and swallow the first turn of the wheel. */
            <span aria-hidden data-slot="button-pending" className="pointer-events-none absolute inset-0 overflow-clip">
              <span
                className={cn(
                  "grid size-full place-items-center",
                  swap,
                  "translate-y-[calc(0.5rem+0.5rem*var(--kf-flourish,1))] opacity-0 blur-[calc(3px*var(--kf-flourish,1))] duration-[calc(200ms*var(--kf-speed,1))] ease-house",
                  "group-data-pending/kf-button:translate-y-0 group-data-pending/kf-button:opacity-100 group-data-pending/kf-button:blur-none",
                  "group-data-pending/kf-button:duration-[calc(460ms*var(--kf-speed,1))] group-data-pending/kf-button:ease-spring",
                )}
              >
                {pendingIndicator ?? <Spinner />}
              </span>
            </span>
          )}
        </>
      )}
    </ButtonPart>
  )
}

/* A trailing arrow for "go on" buttons. At rest it is a chevron; on hover (or keyboard focus)
   it slides forward and its stem draws in behind it. */
function ButtonArrow({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="button-arrow"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("overflow-visible", className)}
      {...props}
    >
      <path
        d="M3.5 8h8"
        pathLength={1}
        className="[stroke-dasharray:1] [stroke-dashoffset:calc(1-var(--kf-nudge,0)*var(--kf-flourish,1))] opacity-[calc(var(--kf-nudge,0)*var(--kf-flourish,1))] [transition:stroke-dashoffset_calc(320ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(120ms*var(--kf-speed,1))_var(--ease-house)] motion-reduce:[transition:none]!"
      />
      <path
        d="M8 4.5 11.5 8 8 11.5"
        className="[translate:calc(var(--kf-nudge,0)*var(--kf-flourish,1)*3px-2.5px)_0] [transition:translate_calc(320ms*var(--kf-speed,1))_var(--ease-spring)] motion-reduce:[transition:none]!"
      />
    </svg>
  )
}

export { ButtonPrimitivesButton, ButtonArrow }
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

// ---- inlined from registry/components/keyframery/button.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

type ButtonVariant = "default" | "primary" | "ghost" | "destructive"
type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm" | "icon-lg"

/* The white key. Shared by the default and destructive variants. */
const key = [
  "bg-[var(--button-face,var(--background))] dark:bg-[var(--button-face,var(--accent))]",
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(0_0_0/0.05),0_0_0_1px_rgb(0_0_0/0.06),0_-1px_2px_rgb(0_0_0/0.025),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
  "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_-1px_0_rgb(0_0_0/0.2),0_0_0_1px_rgb(255_255_255/0.07),0_-1px_2px_rgb(0_0_0/0.1),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
  "not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.12)]",
  "dark:not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(0_0_0/0.2),0_0_0_1px_rgb(255_255_255/0.12),0_-1px_2px_rgb(0_0_0/0.1),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
  "not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_-1px_0_rgb(0_0_0/0.04),0_0_0_1px_rgb(0_0_0/0.1),0_-1px_1px_rgb(0_0_0/0.02),0_1px_2px_-1px_rgb(0_0_0/0.06)]",
  "dark:not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.04),inset_0_-1px_0_rgb(0_0_0/0.14),0_0_0_1px_rgb(255_255_255/0.09),0_-1px_1px_rgb(0_0_0/0.08),0_1px_2px_-1px_rgb(0_0_0/0.6)]",
]

const variants: Record<ButtonVariant, (string | string[])[]> = {
  default: [
    key,
    "text-[color:var(--button-ink,var(--foreground))]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--background)),var(--foreground)_3%)]",
    "dark:not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--foreground)_7%)]",
  ],
  primary: [
    "bg-[var(--button-face,var(--primary))] text-[color:var(--button-ink,var(--primary-foreground))]",
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.14),inset_0_-1px_0_rgb(0_0_0/0.12),0_-1px_2px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.25)]",
    "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.5)]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--primary)),var(--background)_10%)]",
    "not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-1px_0_rgb(0_0_0/0.12),0_-1px_2px_rgb(0_0_0/0.05),0_2px_5px_rgb(0_0_0/0.25)]",
    "dark:not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.12),0_2px_5px_rgb(0_0_0/0.5)]",
    "not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_-1px_0_rgb(0_0_0/0.08),0_-1px_1px_rgb(0_0_0/0.03),0_0_1px_rgb(0_0_0/0.3)]",
    "dark:not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(0_0_0/0.08),0_-1px_1px_rgb(0_0_0/0.08),0_0_1px_rgb(0_0_0/0.5)]",
  ],
  ghost: [
    "bg-[var(--button-face,transparent)] text-[color:var(--button-ink,var(--foreground))]",
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_-1px_0_rgb(0_0_0/0.04),0_-1px_2px_rgb(0_0_0/0.015),0_1px_2px_rgb(0_0_0/0.04)]",
    "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)]",
    "not-data-disabled:hover:bg-[var(--button-face,var(--accent))]",
    "not-data-disabled:not-data-pending:active:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--foreground)_6%)]",
  ],
  destructive: [
    key,
    "text-[color:var(--button-ink,var(--destructive))]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--background)),var(--destructive)_7%)]",
    "dark:not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--destructive)_14%)]",
  ],
}

const sizes: Record<ButtonSize, string> = {
  sm: "h-[var(--button-height,1.75rem)] gap-1.5 rounded-[var(--button-radius,8px)] px-2.5 text-[length:var(--button-font,12px)] [&_svg]:size-3.5",
  md: "h-[var(--button-height,2rem)] gap-1.5 rounded-[var(--button-radius,9px)] px-3 text-[length:var(--button-font,13px)] [&_svg]:size-4",
  lg: "h-[var(--button-height,2.25rem)] gap-2 rounded-[var(--button-radius,10px)] px-4 text-[length:var(--button-font,14px)] [&_svg]:size-4",
  "icon-sm": "size-[var(--button-height,1.75rem)] rounded-[var(--button-radius,8px)] [&_svg]:size-3.5",
  icon: "size-[var(--button-height,2rem)] rounded-[var(--button-radius,9px)] [&_svg]:size-4",
  "icon-lg": "size-[var(--button-height,2.25rem)] rounded-[var(--button-radius,10px)] [&_svg]:size-4",
}

function Button({
  speed,
  className,
  variant = "default",
  size = "md",
  ...props
}: React.ComponentProps<typeof ButtonPrimitivesButton> & {
  variant?: ButtonVariant
  size?: ButtonSize
} & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ButtonPrimitivesButton
        data-variant={variant}
        data-size={size}
        className={withClass(
          cn(
            "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center leading-none font-medium whitespace-nowrap outline-none select-none",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:cursor-progress",
            /* An image overlay leaves variant and consumer background colours independent. */
            "bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.12),rgb(0_0_0/0.045))] dark:bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.07),rgb(0_0_0/0.1))]",
            /* UI SDK's convention for content that belongs to one state only. */
            "[&:not([data-pending])_[data-show=pending]]:hidden [&[data-pending]_[data-show=idle]]:hidden",
            variants[variant],
            sizes[size],
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

/* Holds a leading icon. While the button is pending it rises out with the label,
   and the primitive's spinner takes the middle. */
function ButtonIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="button-icon"
      aria-hidden
      className={cn("inline-grid shrink-0 place-items-center", className)}
      {...props}
    />
  )
}

export { Button, ButtonIcon }
// ---- inlined from registry/components/keyframery/primitives/input.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The focus ring is the outline. It starts 10px out and 0px wide and closes in onto the field
   on a spring, easing from its resting colour to its focus colour as it lands, while the hairline
   (a box-shadow) changes colour on a short clock of its own. On blur it lets go fast. Give the
   outline a strong colour at rest and a soft one on focus: `outline-ring focus-visible:outline-[3px] focus-visible:outline-ring/30`.
   The 10px close-in and the long spring scale with --kf-flourish; at 0 the ring simply fades on. */
const ringMotion =
  "outline-offset-[calc(10px*var(--kf-flourish,1))] " +
  "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] " +
  "motion-reduce:[transition:none]!"

function InputPrimitivesInput({ className, ...props }: React.ComponentProps<typeof InputPart>) {
  return (
    <InputPart className={withClassPrimitivesInput(
      cn(
        ringMotion, "focus-visible:outline-offset-0 focus-visible:[transition:outline-offset_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
      ),
      className,
    )} {...props} />
  )
}

/* In a group the ring belongs to the group and follows the input's focus. */
function InputGroupPrimitivesInput({ className, ...props }: React.ComponentProps<typeof InputGroupPart>) {
  return (
    <InputGroupPart
      className={withClassPrimitivesInput(
        cn(
          ringMotion, "has-[input:focus-visible]:outline-offset-0 has-[input:focus-visible]:[transition:outline-offset_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Only in the page while there is text to clear: it pops in, and presses with a pop release.
   The pop (scale, turn) and the press scale with --kf-flourish; at 0 it fades in. */
function InputClearPrimitivesInput({ className, ...props }: React.ComponentProps<typeof InputClearPart>) {
  return (
    <InputClearPart
      className={withClassPrimitivesInput(
        cn(
          "[transition:scale_calc(300ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house),rotate_calc(300ms*var(--kf-speed,1))_var(--ease-pop),color_calc(150ms*var(--kf-speed,1)),background-color_calc(150ms*var(--kf-speed,1))]",
          "starting:scale-[calc(1-0.5*var(--kf-flourish,1))] starting:rotate-[calc(-45deg*var(--kf-flourish,1))] starting:opacity-0 active:scale-[calc(1-0.15*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { InputPrimitivesInput, InputClearPrimitivesInput, InputGroupPrimitivesInput }
// ---- inlined from registry/components/keyframery/input.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The field look: a hairline and a small drop shadow. The hairline's colour is one
   variable, so hover, focus and invalid each change a single value. The focus ring is the
   outline; the primitive makes it close in on a spring. */
const fieldBox =
  "rounded-[var(--input-radius,10px)] bg-[var(--input-surface,var(--background))] text-[13px] " +
  "outline-0 outline-[color:var(--input-focus,var(--ring))] aria-invalid:outline-[color:var(--input-invalid,var(--destructive))] " +
  "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)] " +
  "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)] " +
  "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]"

function Input({ speed, className, ...props }: React.ComponentProps<typeof InputPrimitivesInput> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <InputPrimitivesInput
        className={withClassInput(
          cn(
            fieldBox,
            "h-[var(--input-height,2.25rem)] w-full min-w-0 px-3 text-[color:var(--input-ink,var(--foreground))] placeholder:text-[color:var(--input-hint,color-mix(in_oklab,var(--muted-foreground)_70%,transparent))]",
            "focus-visible:outline-[3px] focus-visible:outline-[color:color-mix(in_oklab,var(--input-focus,var(--ring))_30%,transparent)] focus-visible:[--field-line:var(--input-focus,var(--ring))] dark:focus-visible:[--field-line:var(--input-focus,var(--ring))]",
            "aria-invalid:focus-visible:outline-[color:color-mix(in_oklab,var(--input-invalid,var(--destructive))_30%,transparent)] aria-invalid:[--field-line:var(--input-invalid,var(--destructive))] dark:aria-invalid:[--field-line:var(--input-invalid,var(--destructive))]",
            "data-readonly:bg-muted/50",
            "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:text-muted-foreground data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

/* The group is the field: text, icons and buttons sit around the input inside one box,
   and the input gives up its own. The ring follows the input's focus, not a button's. */
function InputGroup({ className, ...props }: React.ComponentProps<typeof InputGroupPrimitivesInput>) {
  return (
    <InputGroupPrimitivesInput
      className={withClassInput(
        cn(
          fieldBox,
          "flex h-[var(--input-height,2.25rem)] w-full min-w-0 cursor-text items-center gap-2 px-3 text-muted-foreground select-none",
          "[&_svg]:size-4 [&_svg]:shrink-0",
          "has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-[color:color-mix(in_oklab,var(--input-focus,var(--ring))_30%,transparent)] has-[input:focus-visible]:[--field-line:var(--input-focus,var(--ring))] dark:has-[input:focus-visible]:[--field-line:var(--input-focus,var(--ring))]",
          "has-aria-invalid:outline-[color:var(--input-invalid,var(--destructive))] has-aria-invalid:has-[input:focus-visible]:outline-[color:color-mix(in_oklab,var(--input-invalid,var(--destructive))_30%,transparent)] has-aria-invalid:[--field-line:var(--input-invalid,var(--destructive))] dark:has-aria-invalid:[--field-line:var(--input-invalid,var(--destructive))]",
          "data-readonly:bg-muted/50",
          "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
          "*:data-[slot=input]:h-full! *:data-[slot=input]:flex-1 *:data-[slot=input]:rounded-none! *:data-[slot=input]:bg-transparent! *:data-[slot=input]:px-0! *:data-[slot=input]:[box-shadow:none]! *:data-[slot=input]:outline-0! *:data-[slot=input]:select-text",
        ),
        className,
      )}
      {...props}
    />
  )
}

function InputClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof InputClearPrimitivesInput>) {
  return (
    <InputClearPrimitivesInput
      className={withClassInput(
        cn(
          "-mr-1.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none",
          "hover:bg-foreground/[0.06] hover:text-foreground",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "[&_svg]:size-3.5",
        ),
        className,
      )}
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
          <path d="m4.5 4.5 7 7m0-7-7 7" />
        </svg>
      )}
    </InputClearPrimitivesInput>
  )
}

export { Input, InputClear, InputGroup, createInputController }
// ---- inlined from registry/components/keyframery/core/agent-content-core.ts ----
/* Read-only content for the agent bridge. Field values belong to their own SDK components;
   decorative, hidden and secret descendants must not leak through a parent's readable content. */
const omitted = 'script, style, template, input, textarea, select, [aria-hidden="true"], [hidden], [inert], [data-agent-hidden]'

function readAgentContent(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ""
  if (!(node instanceof Element) || node.matches(omitted)) return ""
  const style = node.ownerDocument.defaultView?.getComputedStyle(node)
  if (style?.display === "none" || style?.visibility === "hidden" || style?.visibility === "collapse") return ""
  if (node.hasAttribute("data-agent-secret")) return "[redacted]"
  /* Inline pieces join as written ("€1,284, so"), block-level ones on their own, so a sentence with a
     <strong> or a link inside reads as one sentence and separate blocks don't run together. */
  let text = ""
  let previousBlock = false
  for (const child of Array.from(node.childNodes)) {
    const part = readAgentContent(child)
    if (!part) continue
    const block = child instanceof Element && !(child.ownerDocument.defaultView?.getComputedStyle(child).display ?? "inline").startsWith("inline")
    text += text && (block || previousBlock) ? ` ${part}` : part
    previousBlock = block
  }
  return text
}

/** Keep rendered content in primitive state without adding a writable agent action. */
function bindAgentContent(el: HTMLElement, write: (content: string) => void) {
  let previous: string | undefined
  const update = () => {
    const content = readAgentContent(el).replace(/\s+/g, " ").trim()
    if (content === previous) return
    previous = content
    write(content)
  }
  update()
  const observer = new MutationObserver(update)
  observer.observe(el, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-hidden", "hidden", "inert", "data-agent-hidden", "data-agent-secret", "class", "style"],
  })
  return () => observer.disconnect()
}

export { bindAgentContent }
// ---- inlined from registry/components/keyframery/core/approval-core.ts ----
type ApprovalStatus = "pending" | "approved" | "denied"
type ApprovalRisk = "low" | "medium" | "high"
type ApprovalReason = "approve-press" | "deny-press" | "imperative"

const risks: ApprovalRisk[] = ["low", "medium", "high"]
const riskOf = (risk: unknown): ApprovalRisk => (risks.includes(risk as ApprovalRisk) ? (risk as ApprovalRisk) : "medium")
const statusOf = (status: unknown): ApprovalStatus => (status === "approved" || status === "denied" ? status : "pending")

type ApprovalOptions = {
  /** Whether it waits or was answered. Set it to control the card yourself. */
  status?: ApprovalStatus
  /** Where an uncontrolled card starts. @defaultValue "pending" */
  defaultStatus?: ApprovalStatus
  /** Runs when the person answers; cancel to keep it pending. */
  onStatusChange?: (status: ApprovalStatus, details: ChangeDetails<ApprovalReason>) => void
  /** How much is at stake: changes the accent and which button takes focus. @defaultValue "medium" */
  risk?: ApprovalRisk
  /** The person approved. `always` is true when they ticked "Always allow this action". */
  onApprove?: (details: { always: boolean }) => void
  /** The person denied, with the reason they gave, if any. */
  onDeny?: (reason: string | undefined) => void
  /** Ask for an optional reason before denying. */
  askReason?: boolean
  /** When it was answered (epoch ms), for "Approved · 2s ago". Set from the answer when left out. */
  resolvedAt?: number
}

type ApprovalState = {
  status: ApprovalStatus
  risk: ApprovalRisk
  /** "ask" shows Approve and Deny; "reason" shows the reason field before denying. */
  stage: "ask" | "reason"
  always: boolean
  reason: string
  askReason: boolean
  resolvedAt: number | undefined
  /** The card's readable text, for agents. The actions are left out. */
  content: string
}

const approval = definePrimitive({
  name: "approval",
  options: {
    status: "string",
    defaultStatus: "string",
    onStatusChange: "callback",
    risk: "string",
    onApprove: "callback",
    onDeny: "callback",
    askReason: "boolean",
    resolvedAt: "number",
  },
  state: (options: ApprovalOptions): ApprovalState => ({
    status: statusOf(options.status ?? options.defaultStatus),
    risk: riskOf(options.risk),
    stage: "ask",
    always: false,
    reason: "",
    askReason: options.askReason ?? false,
    resolvedAt: options.resolvedAt,
    content: "",
  }),
  sync: (options) => ({
    risk: riskOf(options.risk),
    askReason: options.askReason ?? false,
    ...(options.status === undefined ? {} : { status: statusOf(options.status) }),
    ...(options.resolvedAt === undefined ? {} : { resolvedAt: options.resolvedAt }),
  }),
  controlled: ["status", "risk", "content"],
  api: (context) => {
    const change = createChange(context)
    const settle = (status: ApprovalStatus, reason: ApprovalReason, event?: Event) => {
      if (context.store.get().status !== "pending") return false
      if (!change("status", status, { reason, event })) return false
      if (context.options().resolvedAt === undefined) context.store.set({ resolvedAt: Date.now() })
      context.store.set({ stage: "ask" })
      return true
    }
    const deny = (reason?: string, event?: Event) => {
      const given = (reason ?? context.store.get().reason).trim() || undefined
      if (settle("denied", "deny-press", event)) context.options().onDeny?.(given)
    }
    return {
      /** The person approves. */
      approve(event?: Event) {
        const { always } = context.store.get()
        if (settle("approved", "approve-press", event)) context.options().onApprove?.({ always })
      },
      /** The person denies; `reason` is optional. */
      deny,
      /** Deny pressed: with `askReason`, the first press asks why, the second denies. */
      pressDeny(event?: Event) {
        const { askReason, stage } = context.store.get()
        if (askReason && stage === "ask") context.store.set({ stage: "reason" })
        else deny(undefined, event)
      },
      /** Back from the reason field to Approve and Deny. */
      back() {
        context.store.set({ stage: "ask", reason: "" })
      },
      setAlways(always: boolean) {
        context.store.set({ always })
      },
      setReason(reason: string) {
        context.store.set({ reason })
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { status: ApprovalStatus; risk: ApprovalRisk; stage: "ask" | "reason" }>({
      state: (state) => ({ status: state.status, risk: state.risk, stage: state.stage }),
      attrs: (state, part) => ({
        role: "group",
        "data-status": state.status,
        "data-risk": state.risk,
        "data-stage": state.stage,
        "data-resolved": state.status === "pending" ? undefined : "",
        "aria-labelledby": `${part.id}-title`,
        "aria-describedby": `${part.id}-description`,
      }),
      /* Readable for agents (the actions are hidden from them), and the answer is read out once. */
      bind: (el, part) => {
        const stopContent = bindAgentContent(el, (content) => part.store.set({ content }))
        let was = part.store.get().status
        const stop = part.store.subscribe(() => {
          const { status } = part.store.get()
          if (status === was) return
          was = status
          if (status !== "pending") announce(status === "approved" ? "Approved" : "Denied")
        })
        return () => {
          stopContent()
          stop()
        }
      },
    }),
    /* Decorative: the risk is also said in words. */
    icon: slot({ attrs: () => ({ "aria-hidden": "true" }) }),
    title: slot({ attrs: (_state, part) => ({ id: `${part.id}-title` }) }),
    description: slot({ attrs: (_state, part) => ({ id: `${part.id}-description` }) }),
    /* The control the agent would use, like "Press “Delete order #1048”". */
    target: slot({}),
    risk: slot<{}, { risk: ApprovalRisk }>({
      state: (state) => ({ risk: state.risk }),
      attrs: (state) => ({ "data-risk": state.risk }),
    }),
    details: slot({}),
    /* Everything that closes once the card is answered. Inert then, so nothing in it takes focus. */
    body: slot<{}, { status: ApprovalStatus }>({
      state: (state) => ({ status: state.status }),
      attrs: (state) => ({
        "data-resolved": state.status === "pending" ? undefined : "",
        inert: state.status === "pending" ? undefined : "",
        "aria-hidden": state.status === "pending" ? undefined : "true",
      }),
    }),
    /* The person's controls. The renderer puts them inside an element marked `data-agent-hidden`,
       so agents never see or press them: an agent approving its own request would defeat the
       point. (The mark goes inside this part, not on it: UI SDK treats a component with any part
       under `data-agent-hidden` as hidden as a whole, and the card itself should stay readable.) */
    actions: slot<{}, { stage: "ask" | "reason"; risk: ApprovalRisk; always: boolean; reason: string; status: ApprovalStatus }>({
      state: (state) => ({ stage: state.stage, risk: state.risk, always: state.always, reason: state.reason, status: state.status }),
      attrs: (state) => ({ "data-stage": state.stage }),
    }),
    /* The one-line answer, once there is one. */
    summary: slot<{}, { status: ApprovalStatus; resolvedAt: number | undefined }>({
      present: (state) => state.status !== "pending",
      state: (state) => ({ status: state.status, resolvedAt: state.resolvedAt }),
      attrs: (state) => ({ "data-status": state.status }),
    }),
  }),
  /* Readable, never operable: no actions, and the actions part is `data-agent-hidden`. */
  agent: { actions: [] },
})

/* ------------------------------------------------------------------ createApprovals */

/** What UI SDK passes to a bridge authorization callback. */
type Allow = (step: AgentAction, context: { signal: AbortSignal }) => boolean | Promise<boolean>

/** One thing an agent asked to do that waits, or waited, for a person. */
type ApprovalRequest = {
  id: string
  /** The step as the bridge resolved it: `component`, `label`, `action`, `args`, `confirm`. */
  step: AgentAction
  title: string
  description?: string
  /** The control the agent would use, like "Press “Refund order #1048”". */
  target: string
  risk: ApprovalRisk
  status: ApprovalStatus
  /** Why it was denied: the person's reason, or "Cancelled" when the agent stopped waiting. */
  reason?: string
  createdAt: number
  resolvedAt?: number
  /** Answer it. `always` lets the same action on the same control through from now on. */
  approve: (options?: { always?: boolean }) => void
  deny: (reason?: string) => void
}

type ApprovalsOptions = {
  /** Which steps wait for a person. Default: the ones on a control marked `data-agent-confirm`. */
  needs?: (step: AgentAction) => boolean
  /** Your words for a request. Anything left out is made from the step. */
  describe?: (step: AgentAction) => Partial<Pick<ApprovalRequest, "title" | "description" | "target" | "risk">>
  /** How many answered requests `requests()` keeps, newest last. @defaultValue 20 */
  keep?: number
}

const quote = (value: unknown) => `“${String(value)}”`

/** "Press “Refund order #1048”", "Set Region to “Europe”", "Open Shipping". */
function describeTarget(step: AgentAction): string {
  const name = step.label ?? step.component
  const [first] = step.args
  if (step.action === "press") return `Press ${quote(first ?? name)}`
  if (step.action === "setValue") return first === undefined ? `Clear ${name}` : `Set ${name} to ${quote(Array.isArray(first) ? first.join(", ") : first)}`
  if (step.action === "setOpen") return `${first === false ? "Close" : "Open"} ${name}`
  if (step.action === "setChecked") return `${first === false ? "Uncheck" : "Check"} ${name}`
  const verb = step.action.replace(/([A-Z])/g, " $1").toLowerCase()
  return `${verb.charAt(0).toUpperCase()}${verb.slice(1)} ${name}`
}

/* A step aimed at an approval card is refused outright, whatever else allows it. */
function targetsApproval(step: AgentAction) {
  try {
    return !!elementOf(step.ref)?.closest('[data-slot="approval"]')
  } catch {
    return false
  }
}

/**
 * Approval requests for UI SDK's agent bridge. Pass `allow` to `createAgent`;
 * each step that needs a person becomes a request in `pending()`, and the bridge waits until it is
 * approved, denied, or the step's signal aborts (the agent's turn was stopped, or it timed out),
 * which denies it.
 *
 * @example
 * const approvals = createApprovals()
 * const agent = createAgent({ allow: approvals.allow })
 * // If exposing WebMCP, pass a separate caller policy to registerTools.
 * const requests = useSyncExternalStore(approvals.subscribe, approvals.requests)
 * requests.map((request) => <Approval key={request.id} request={request} />)
 */
function createApprovals(options: ApprovalsOptions = {}) {
  const { needs = (step) => step.confirm !== undefined, describe, keep = 20 } = options
  const listeners = new Set<() => void>()
  const always = new Set<string>()
  const answers = new Map<string, (yes: boolean) => void>()
  let all: ApprovalRequest[] = []
  let waiting: ApprovalRequest[] = []
  let next = 1

  const keyOf = (step: AgentAction) => [step.component, step.label ?? step.ref, step.action, step.confirm ?? ""].join("\u0000")

  const emit = () => {
    waiting = all.filter((request) => request.status === "pending")
    listeners.forEach((listener) => listener())
  }

  const resolve = (id: string, status: Exclude<ApprovalStatus, "pending">, extra: { reason?: string; always?: boolean } = {}) => {
    const at = all.findIndex((request) => request.id === id)
    const request = all[at]
    if (!request || request.status !== "pending") return
    if (status === "approved" && extra.always) always.add(keyOf(request.step))
    all = all.slice()
    all[at] = { ...request, status, reason: extra.reason, resolvedAt: Date.now() }
    /* Drop the oldest answered requests beyond `keep`. */
    const answered = all.filter((item) => item.status !== "pending")
    if (answered.length > keep) {
      const drop = new Set(answered.slice(0, answered.length - keep).map((item) => item.id))
      all = all.filter((item) => !drop.has(item.id))
    }
    const answer = answers.get(id)
    answers.delete(id)
    emit()
    answer?.(status === "approved")
  }

  const allow: Allow = (step, { signal }) => {
    if (targetsApproval(step)) return false
    if (!needs(step)) return true
    if (always.has(keyOf(step))) return true
    if (signal.aborted) return false
    const id = `approval-${next++}`
    const own = describe?.(step) ?? {}
    if (signal.aborted) return false
    const target = own.target ?? describeTarget(step)
    const request: ApprovalRequest = {
      id,
      step,
      title: own.title ?? step.confirm ?? target,
      description: own.description,
      target,
      risk: own.risk ?? (step.confirm !== undefined ? "high" : step.action === "press" ? "medium" : "low"),
      status: "pending",
      createdAt: Date.now(),
      approve: (answer) => resolve(id, "approved", { always: answer?.always }),
      deny: (reason) => resolve(id, "denied", { reason: reason?.trim() || undefined }),
    }
    return new Promise<boolean>((done) => {
      const abort = () => resolve(id, "denied", { reason: "Cancelled" })
      answers.set(id, (yes) => {
        signal.removeEventListener("abort", abort)
        done(yes)
      })
      signal.addEventListener("abort", abort, { once: true })
      all = [...all, request]
      emit()
    })
  }

  return {
    /** UI SDK's `allow`: `(step, { signal }) => boolean | Promise<boolean>`. */
    allow,
    /** The requests waiting for a person. The same array until something changes. */
    pending: () => waiting,
    /** Waiting and recently answered requests, oldest first, so answered cards can stay as a record. */
    requests: () => all,
    /** Calls `listener` whenever a request arrives or is answered. Returns the unsubscribe. */
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    approve: (id: string, answer?: { always?: boolean }) => resolve(id, "approved", { always: answer?.always }),
    deny: (id: string, reason?: string) => resolve(id, "denied", { reason: reason?.trim() || undefined }),
    /** Forget answered requests and every "Always allow". Waiting ones stay. */
    reset() {
      always.clear()
      all = all.filter((request) => request.status === "pending")
      emit()
    },
  }
}

type Approvals = ReturnType<typeof createApprovals>

export { approval, createApprovals, describeTarget, Allow, ApprovalOptions, ApprovalRequest, ApprovalRisk, Approvals, ApprovalsOptions, ApprovalStatus }
// ---- inlined from registry/components/keyframery/core/agent-pointer-target-core.ts ----
const ownership = "[aria-controls], [aria-owns]"

/** A popup can live outside its trigger's subtree. Follow both ARIA ownership attributes. */
export function ownedRegions(root: HTMLElement, accepts: (region: HTMLElement) => boolean = () => true) {
  const regions = new Set([root])
  for (const region of regions) {
    const controls = [...region.querySelectorAll<HTMLElement>(ownership)]
    if (region.matches(ownership)) controls.unshift(region)
    for (const control of controls) {
      const ids = [control.getAttribute("aria-controls"), control.getAttribute("aria-owns")].join(" ").trim().split(/\s+/)
      for (const id of ids) {
        const target = id && root.ownerDocument.getElementById(id)
        if (target && !target.contains(root) && accepts(target)) regions.add(target)
      }
    }
    if (regions.size > 100) break
  }
  return regions
}

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase()

export function matchesAction(action: AgentAction, ref: string) {
  if (ref === action.ref) return true
  const name = ` ${normalize(action.label ?? "")} `
  return name.includes(` ${normalize(ref)} `)
}

const words = (text: string) => ` ${normalize(text.replace(/[ßẞ]/g, "ss")).replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `

export function matchesStepAction(step: string, action: string) {
  return step === action || (action === "press" && ["click", "setValue"].includes(step)) ||
    (["press", "click", "reveal", "open", "setValue"].includes(step) && ["open", "setValue"].includes(action))
}

/** Resolve only unambiguous names. A later step can refer to a component that has yet to mount. */
export function plannedRef(step: AgentStep, snapshot: AgentComponent[]) {
  if (typeof step?.ref !== "string") return
  const raw = step.ref
  if (snapshot.some(({ ref }) => ref === raw)) return raw
  const parts = raw.split(">").map((part) => part.trim())
  const name = parts.pop()!
  const needle = words(name)
  if (!needle.trim()) return
  const candidates = snapshot.filter((entry) => entry.component !== "more" && !entry.offPage &&
    (!parts.length || parts.every((part) => words(entry.section ?? "").includes(words(part)))))
  const named = candidates.filter(({ label, row }) => words(`${label ?? ""} ${row ?? ""}`).includes(needle))
  const found = named.length ? named : candidates.filter(({ items, component }) =>
    (matchesStepAction(step.action, "open") && items?.some((item) => normalize(item.label) === normalize(name))) ||
    component === name || component.endsWith(`-${name}`))
  if (found.length === 1) return found[0].ref
  const able = found.filter(({ actions }) => actions.some((action) => matchesStepAction(step.action, action)))
  if (able.length === 1) return able[0].ref
}

/** beta.17 visits closed regions with these gates before it reaches the requested control. */
export function revealProbe({ action, component, args }: AgentAction) {
  return (action === "setOpen" && component === "collapsible" && args[0] === true) ||
    (action === "setPage" && component === "pagination") ||
    (action === "open" && component === "accordion") ||
    (action === "setValue" && ["accordion", "tabs", "navigation-menu"].includes(component))
}

export function visible(element: Element | undefined, doc: Document): element is Element {
  if (!element?.isConnected || element.ownerDocument !== doc || element.closest("[inert], [hidden], [aria-hidden=true]")) return false
  const modals = [...doc.querySelectorAll("dialog:modal")]
  if (modals.length && !modals.some((modal) => modal.contains(element))) return false
  const { width, height } = element.getBoundingClientRect()
  return width > 0 && height > 0 && (element.checkVisibility?.({ visibilityProperty: true }) ?? true)
}

export function defaultTarget(action: AgentAction, anchor: HTMLElement | null | undefined, doc: Document) {
  if (anchor && action.action === "press" && typeof action.args[0] === "string") {
    const name = normalize(action.args[0])
    for (const region of ownedRegions(anchor)) {
      const buttons = [...region.querySelectorAll('button, [role="button"], input[type="button"], input[type="submit"]')]
      if (region.matches('button, [role="button"]')) buttons.unshift(region)
      const button = buttons.find((el) => {
        const labels = el.getAttribute("aria-labelledby")?.split(/\s+/).map((id) => doc.getElementById(id)?.textContent).join(" ")
        const text = labels || el.getAttribute("aria-label") || el.textContent || el.getAttribute("value") || ""
        return normalize(text) === name && !el.closest("[data-agent-hidden]") && visible(el, doc)
      })
      if (button) return button
    }
  }
  return visible(anchor ?? undefined, doc) ? anchor ?? undefined : undefined
}

const controls = 'button, input, select, textarea, a[href], summary, [tabindex], [contenteditable], [role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="combobox"], [role="option"], [role="tab"], [role="slider"], [role^="menuitem"]'

/** Fit the preview in free space around the target, including its label and focus clearance. */
export function previewPosition(target: Element) {
  const doc = target.ownerDocument
  const { innerWidth, innerHeight } = doc.defaultView!
  const rect = target.getBoundingClientRect()
  const occupied = [...doc.querySelectorAll(controls)]
    .filter((el) => !el.closest("[data-agent-hidden], [hidden], [aria-hidden=true]") && visible(el, doc))
    .map((el) => el.getBoundingClientRect())
  occupied.push(rect)
  const height = 28
  const gap = 8
  const availableWidth = Math.min(240, innerWidth * 0.6)
  const clamp = (value: number, max: number) => Math.max(gap, Math.min(value, max - gap))
  for (const width of [availableWidth, Math.min(112, availableWidth)]) {
    const x = clamp(rect.left, innerWidth - width)
    const middle = clamp(rect.top + (rect.height - height) / 2, innerHeight - height)
    const row = (top: number) => {
      const edges = occupied
        .filter((box) => top < box.bottom + gap && top + height > box.top - gap)
        .flatMap((box) => [box.left - width - gap, box.right + gap])
        .filter((left) => left <= rect.right && left + width >= rect.left)
        .sort((a, b) => Math.abs(a - x) - Math.abs(b - x))
      return [x, ...edges].map((left) => [left, top])
    }
    const candidates = [
      ...row(rect.top - height - gap),
      [rect.right + gap, middle],
      [rect.left - width - gap, middle],
      ...row(rect.bottom + gap),
    ]
    for (const [left, top] of candidates) {
      if (left < gap || top < gap || left + width > innerWidth - gap || top + height > innerHeight - gap) continue
      if (occupied.some((box) => left < box.right + 4 && left + width > box.left - 4 &&
        top < box.bottom + 4 && top + height > box.top - 4)) continue
      return { x: left, y: top, width }
    }
  }
  return null
}

const secret = '[data-agent-secret], input[type="password"], input[autocomplete~="current-password"], input[autocomplete~="new-password"], input[autocomplete~="one-time-code"], input[autocomplete~="cc-number"], input[autocomplete~="cc-csc"]'
function redacted(value: unknown, seen = new Set<object>()): boolean {
  if (typeof value === "string") return value.includes("[redacted]")
  if (!value || typeof value !== "object" || seen.has(value)) return false
  seen.add(value)
  return Object.values(value).some((item) => redacted(item, seen))
}

export function privateValue(action: AgentAction, anchor?: Element | null, target?: Element) {
  return redacted(action.args) || [anchor, target].some((el) => !!(el?.closest(secret) || el?.querySelector(secret)))
}

/** Scroll just the target's clipping ancestors, up to the supplied scope or the viewport. */
export function scrollToTarget(target: Element, scope: HTMLElement | null) {
  const win = target.ownerDocument.defaultView
  if (!win) return
  const boundary = scope?.contains(target) ? scope : target.closest("dialog:modal")
  for (let parent = target.parentElement; parent; parent = parent.parentElement) {
    const css = win.getComputedStyle(parent)
    if (/(auto|scroll)/.test(css.overflow + css.overflowX + css.overflowY)) {
      const rect = target.getBoundingClientRect()
      const frame = parent.getBoundingClientRect()
      const top = rect.top < frame.top + 8 || rect.bottom > frame.bottom - 8
        ? rect.top - frame.top - (parent.clientHeight - rect.height) / 2 : 0
      const left = rect.left < frame.left + 8 || rect.right > frame.right - 8
        ? rect.left - frame.left - (parent.clientWidth - rect.width) / 2 : 0
      if (top || left) parent.scrollBy({ top, left, behavior: "instant" })
    }
    if (parent === boundary) break
  }
  const rect = target.getBoundingClientRect()
  if (rect.bottom > win.innerHeight - 12 || rect.top < 12) {
    win.scrollBy({ top: rect.top - (win.innerHeight - rect.height) / 2, behavior: "instant" })
  }
}

// ---- inlined from registry/components/keyframery/core/agent-pointer-core.ts ----
type Bridge = ReturnType<typeof createAgent>
type RunInput = Parameters<Bridge["act"]>[0]
type RunResult = Awaited<ReturnType<Bridge["act"]>>
type Phase = "idle" | "travel" | "preview" | "press" | "approval" | "changed" | "working" | "done" | "failed" | "denied" | "taken-over"

export type AgentPointerOptions = {
  /** Resolve the control inside a component. Returning undefined uses UI SDK's anchor and ARIA ownership. */
  resolveTarget?: (action: AgentAction) => Element | undefined
  /** Opt in to a visual preview of a non-secret setValue step. */
  previewValue?: (action: AgentAction) => string | undefined
}

type Frame = { x: number; y: number; startX: number; startY: number; left: number; top: number; width: number; height: number; flip: boolean }
type PanelPosition = { x: number; y: number; above: boolean }
type PointerState = {
  phase: Phase
  message: string
  announcement: string
  active: boolean
  canTakeOver: boolean
  held: boolean
  frame: Frame | null
  panel: PanelPosition | null
  layer: Element | null
  reduced: boolean
  preview: string
  previewAt: ReturnType<typeof previewPosition>
  request: ApprovalRequest | undefined
}

const idle: PointerState = {
  phase: "idle", message: "", announcement: "", active: false, canTakeOver: false, held: false,
  frame: null, panel: null, layer: null, reduced: false, preview: "", previewAt: null, request: undefined,
}

export type AgentPointerController = {
  wrapAllow(options?: { authorize?: Allow; approvals?: Approvals }): Allow
  run(bridge: Pick<Bridge, "act" | "snapshot" | "subscribe">, input: RunInput): Promise<RunResult>
  /** Keep the controls available across tool calls within one model turn. */
  session<T>(work: () => T | Promise<T>): Promise<T>
  takeOver(): void
  /** Give the agent permission to run again after Take over. */
  resume(): void
  reset(): void
  /** Mount the controller and abort its work when the view unmounts. */
  attach(element: HTMLElement, listener: (state: PointerState) => void, label?: () => string): () => void
}

const activeDocuments = new WeakMap<Document, AbortController>()
const takeoverError = "The person took over. Stop acting and ask them before continuing."
const takeoverMessage = "You took over. Changes so far are kept."
const deniedMessage = "You said no. Earlier changes are kept."
const takeOverGrace = 4000
const feedbackDelay = 380

type Outcome = { phase: "done" | "failed" | "denied"; message: string }

function stepWords(action: string, label = "", component = "", setting?: unknown): [string, string] {
  const choices = ["select", "native-select", "combobox", "listbox", "radio-group", "autocomplete"]
  switch (action) {
    case "press": case "click": return ["Pressing", "press"]
    case "submit": return ["Submitting", "submit"]
    case "setChecked": return setting === false ? ["Turning off", "turn off"] : ["Turning on", "turn on"]
    case "setValue":
      if (label.toLowerCase() === "plan" || choices.includes(component)) return ["Choosing", "choose"]
      if (["input", "textarea"].includes(component)) return ["Entering", "enter"]
      return ["Updating", "update"]
    case "open": case "setOpen": case "reveal": return setting === false ? ["Closing", "close"] : ["Opening", "open"]
    case "close": return ["Closing", "close"]
    case "reset": return ["Resetting", "reset"]
    default: return ["Working on", "complete the step for"]
  }
}

const stepLabel = (label: string | undefined, verb: string) =>
  label && label.toLowerCase() === "plan" && ["Choosing", "choose"].includes(verb) ? "a plan" : label || "this control"

function stepMessage(action: AgentAction) {
  const [verb] = stepWords(action.action, action.label, action.component, action.args[0])
  return `${verb} ${stepLabel(action.label, verb)}`
}

function failure(message: string): RunResult {
  return { ok: false, appeared: [], values: {}, steps: [], error: { step: 0, message } }
}

/** Wait for a feedback beat or approval. Cancel the wait immediately when the step ends. */
function abortable<T>(signal: AbortSignal, work: () => T | Promise<T>, cancelled: T): Promise<T> {
  if (signal.aborted) return Promise.resolve(cancelled)
  return new Promise<T>((resolve, reject) => {
    const abort = () => resolve(cancelled)
    signal.addEventListener("abort", abort, { once: true })
    Promise.resolve().then(() => signal.aborted ? cancelled : work()).then(resolve, reject)
      .finally(() => signal.removeEventListener("abort", abort))
  })
}

function beat(ms: number, signal: AbortSignal) {
  if (!ms || signal.aborted) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer)
      signal.removeEventListener("abort", finish)
      resolve()
    }
    const timer = setTimeout(finish, ms)
    signal.addEventListener("abort", finish, { once: true })
  })
}

/* Native WebMCP has no call-level lifecycle in beta.17. Present its visible interactions. */
function externalMutation(action: AgentAction) {
  return ["press", "submit", "reset", "setChecked"].includes(action.action) ||
    (action.action === "setValue" && ["input", "textarea", "select", "native-select"].includes(action.component))
}

export function makeAgentPointer(elementOf: (ref: string) => HTMLElement | undefined | null, options: AgentPointerOptions = {}): AgentPointerController {
  let state = idle
  let root: HTMLElement | undefined
  let label = () => "Claude"
  let measure: (() => void) | undefined
  let watched: { action: AgentAction; changedAt: number } | undefined
  let sessions = 0
  let outcome: Outcome | undefined
  let settlement: ReturnType<typeof setTimeout> | undefined
  let grace: ReturnType<typeof setTimeout> | undefined
  let stepNotice: ReturnType<typeof setTimeout> | undefined
  let lastStepNotice = -Infinity
  type Gate = { action: AgentAction; index: number; opened: boolean; approved: boolean; held: unknown }
  type Run = {
    abort: AbortController
    steps: { step: AgentStep; ref: string | undefined }[]
    consumed: Set<number>
    values: Map<string, unknown>
    gate?: Gate
    declined?: boolean
  }
  let run: Run | undefined
  let external: { release: () => void; settle: () => void; settling: boolean } | undefined
  const listeners = new Set<(state: PointerState) => void>()

  function update(patch: Partial<PointerState>) {
    state = { ...state, ...patch }
    listeners.forEach((listener) => listener(state))
  }

  function clearTarget() {
    measure?.()
    measure = undefined
    watched = undefined
    clearTimeout(stepNotice)
  }

  function modal(doc = root?.ownerDocument) {
    return doc ? [...doc.querySelectorAll("dialog:modal")].at(-1) ?? null : null
  }

  function hiddenMutation({ target }: MutationRecord) {
    return (target instanceof Element ? target : target.parentElement)?.closest("[data-agent-pointer-chrome]")
  }

  function attach(element: HTMLElement, listener: (state: PointerState) => void, name = () => "Claude") {
    root = element
    label = name
    listeners.add(listener)
    listener(state)
    const doc = element.ownerDocument
    const layers = new doc.defaultView!.MutationObserver((records) => {
      if (watched || (!state.canTakeOver && !state.held) || records.every(hiddenMutation)) return
      const layer = modal(doc)
      if (layer !== state.layer) update({ layer })
    })
    layers.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] })
    return () => {
      layers.disconnect()
      listeners.delete(listener)
      if (root !== element) return
      root = undefined
      run?.abort.abort()
      external?.release()
      clearTarget()
      clearTimeout(settlement)
      clearTimeout(grace)
      outcome = undefined
      state = state.held ? { ...idle, held: true, phase: "taken-over", message: takeoverMessage } : idle
    }
  }

  function anchorOf(action: AgentAction) {
    try { return elementOf(action.ref) } catch { return undefined }
  }

  function track(action: AgentAction, doc: Document) {
    const win = doc.defaultView!
    const scope = root?.closest<HTMLElement>("[data-agent-pointer-scope]") ?? null
    const start = root?.getBoundingClientRect()
    const startX = state.frame?.x ?? (start ? Math.max(16, Math.min(start.left + 12, win.innerWidth - 24)) : 16)
    const startY = state.frame?.y ?? (start ? Math.max(16, Math.min(start.top + 10, win.innerHeight - 24)) : 16)
    const media = win.matchMedia("(prefers-reduced-motion: reduce)")
    let target: Element | undefined
    const sizes = new win.ResizeObserver(() => refresh())
    function refresh(scroll = false) {
      const custom = options.resolveTarget?.(action)
      const next = visible(custom, doc) ? custom : defaultTarget(action, anchorOf(action), doc)
      if (next !== target) {
        sizes.disconnect()
        if (next) sizes.observe(next)
        target = next
      }
      if (scroll && next) scrollToTarget(next, scope)
      const rect = next?.getBoundingClientRect()
      const frame = rect && rect.right > 0 && rect.bottom > 0 && rect.left < win.innerWidth && rect.top < win.innerHeight
        ? {
            startX, startY,
            x: Math.max(12, Math.min(rect.left + Math.min(rect.width / 2, 18), win.innerWidth - 12)),
            y: Math.max(12, Math.min(rect.top + rect.height / 2, win.innerHeight - 12)),
            left: Math.max(0, rect.left), top: Math.max(0, rect.top),
            width: Math.min(rect.right, win.innerWidth) - Math.max(0, rect.left),
            height: Math.min(rect.bottom, win.innerHeight) - Math.max(0, rect.top),
            flip: rect.left > win.innerWidth - 165,
          } : null
      const layer = next?.closest("dialog:modal") ?? modal(doc)
      const anchor = frame ? layer?.getBoundingClientRect() ?? rect : undefined
      const panelWidth = Math.min(344, win.innerWidth - 24)
      const panelTop = (anchor?.bottom ?? 0) + (layer ? 12 : 34)
      const belowSpace = win.innerHeight - panelTop - 12
      const aboveSpace = (anchor?.top ?? 0) - 24
      const cardSpace = 212
      const above = belowSpace < cardSpace && aboveSpace > belowSpace
      const panel = anchor && (!layer || Math.max(aboveSpace, belowSpace) >= cardSpace) ? {
        x: Math.max(12, Math.min(layer ? anchor.left + (anchor.width - panelWidth) / 2 : anchor.left, win.innerWidth - panelWidth - 12)),
        y: above ? anchor.top - 12 : panelTop,
        above,
      } : null
      const safePreview = next && !privateValue(action, anchorOf(action), next) ? state.preview : ""
      const previewAt = frame && next && safePreview ? previewPosition(next) : null
      if (JSON.stringify(frame) !== JSON.stringify(state.frame) || JSON.stringify(panel) !== JSON.stringify(state.panel) || layer !== state.layer ||
          state.reduced !== media.matches || safePreview !== state.preview || JSON.stringify(previewAt) !== JSON.stringify(state.previewAt)) {
        update({ frame, panel, layer, reduced: media.matches, preview: safePreview, previewAt })
      }
      return frame ? next : undefined
    }
    const onGeometry = () => refresh()
    const mutations = new win.MutationObserver((records) => {
      if (records.some((record) => !hiddenMutation(record))) refresh()
    })
    mutations.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "open", "inert", "hidden", "aria-hidden", "aria-controls", "aria-owns", "data-agent-secret", "type", "autocomplete"] })
    doc.addEventListener("scroll", onGeometry, true)
    win.addEventListener("resize", onGeometry)
    media.addEventListener("change", onGeometry)
    measure = () => {
      sizes.disconnect()
      mutations.disconnect()
      doc.removeEventListener("scroll", onGeometry, true)
      win.removeEventListener("resize", onGeometry)
      media.removeEventListener("change", onGeometry)
    }
    return refresh
  }

  function speed() {
    if (state.reduced || !root) return 0
    const multiplier = Number.parseFloat(root.ownerDocument.defaultView!.getComputedStyle(root).getPropertyValue("--kf-speed"))
    return Number.isFinite(multiplier) ? Math.max(0, multiplier) : 1
  }

  function highlight(change: ObservedChange) {
    if (change.key === "value") run?.values.set(change.ref, change.value)
    if (change.source !== "agent" || run?.abort.signal.aborted) return
    const gate = run?.gate
    if (gate?.action.ref === change.ref) {
      // listItems opens and closes a popup between the original and converted gate calls.
      if (gate.action.action === "setValue" && change.key === "open") {
        if (change.value === true) gate.opened = true
        return
      }
      gate.opened = false
    }
    if (change.ref !== watched?.action.ref) return
    watched.changedAt = Date.now()
    update({ phase: "changed", preview: "", previewAt: null })
  }

  function externalLease(doc: Document, signal: AbortSignal) {
    const abort = new AbortController()
    const stop = observe(highlight)
    const lease = {
      signal: abort.signal,
      settling: false,
      release() {
        if (external !== lease) return
        external = undefined
        abort.abort()
        stop()
        signal.removeEventListener("abort", lease.release)
        if (activeDocuments.get(doc) === abort) activeDocuments.delete(doc)
        clearTarget()
        if (root) update(idle)
      },
      settle() {
        lease.settling = true
        void beat(450 * speed(), abort.signal).then(lease.release)
      },
    }
    activeDocuments.set(doc, abort)
    external = lease
    signal.addEventListener("abort", lease.release, { once: true })
    return lease
  }

  function wrapAllow({ authorize, approvals }: { authorize?: Allow; approvals?: Approvals } = {}): Allow {
    return async (action, context) => {
      const bridgeSignal = context.signal
      if (state.held) throw new Error(takeoverError)
      if (bridgeSignal.aborted || run?.abort.signal.aborted) return false
      if (authorize && !await abortable(bridgeSignal, () => authorize(action, context), false)) {
        if (!bridgeSignal.aborted && action.confirm !== undefined) throw new Error(`The app refused ${action.action} on ${action.ref}.`)
        return false
      }
      if (state.held) throw new Error(takeoverError)
      if (run?.abort.signal.aborted || bridgeSignal.aborted) return false

      const doc = root?.ownerDocument
      const anchor = anchorOf(action)
      // A dialog can request the same press to reveal its contents, then request it again with
      // the button's confirm marker. Let the reveal happen without showing an arrival.
      const probingDialog = ["dialog", "alert-dialog"].includes(action.component) && action.action === "press" &&
        typeof action.args[0] === "string" && action.confirm === undefined && anchor?.getAttribute("aria-expanded") === "false"
      const plan = run
      const previous = plan?.gate
      const continuation = previous?.opened && previous.action.ref === action.ref && previous.action.action === action.action &&
        // A selection already held can finish after the first ask without emitting a value change.
        JSON.stringify(previous.action.args[0]) !== JSON.stringify(previous.held) &&
        (previous.action.confirm !== action.confirm || JSON.stringify(previous.action.args) !== JSON.stringify(action.args))
      let index = -1
      if (plan && !probingDialog) {
        const available = ({ step }: typeof plan.steps[number], i: number) => !plan.consumed.has(i) &&
          typeof step?.ref === "string" && matchesStepAction(step.action, action.action)
        index = continuation ? previous.index : plan.steps.findIndex((item, i) => available(item, i) && item.ref === action.ref)
        if (!continuation && index < 0) {
          index = plan.steps.findIndex((item, i) => available(item, i) && matchesAction(action, item.step.ref.split(">").at(-1)!))
        }
      }
      const marked = action.confirm !== undefined
      const mutation = !probingDialog && (index >= 0 || !!plan && !revealProbe(action))
      if (external?.settling) external.release()
      const native = doc && !run && !activeDocuments.has(doc) && !probingDialog && (marked || externalMutation(action))
        ? externalLease(doc, bridgeSignal) : undefined
      const signal = native?.signal ?? bridgeSignal
      const present = !!doc && (!!native || mutation || marked)
      const message = stepMessage(action)
      const approved = !!continuation && previous.approved && previous.action.confirm === action.confirm
      if (plan && (mutation || marked)) {
        if (index >= 0) plan.consumed.add(index)
        plan.gate = { action, index, opened: false, approved, held: plan.values.get(action.ref) }
      }

      if (present && !continuation) {
        if (watched?.changedAt) await beat(Math.max(0, 250 * speed() - (Date.now() - watched.changedAt)), signal)
        if (signal.aborted || run?.abort.signal.aborted) return false
        clearTarget()
        update({ active: true, phase: "travel", preview: "", previewAt: null, request: undefined, message })
      }

      try {
        if (present && continuation) {
          clearTarget()
          update({ phase: "working", message })
        }
        const refresh = present ? track(action, doc) : undefined
        if (present) watched = { action, changedAt: 0 }
        let target = refresh?.(!continuation)
        if (present && !continuation) {
          if (!target) update({ phase: "working", message: `${message}. No visible target.` })
          if (Date.now() - lastStepNotice >= 1200) {
            stepNotice = setTimeout(() => {
              lastStepNotice = Date.now()
              update({ announcement: message })
            }, 180)
          }
          if (target) {
            await beat(500 * speed(), signal)
            target = refresh?.()
            if (!target && !signal.aborted) update({ phase: "working", message: `${message}. No visible target.` })
          }
        }
        if (signal.aborted || run?.abort.signal.aborted) return false

        const sensitive = privateValue(action, anchor, target) || (action.action === "setValue" && !target && !anchor)
        // Mask the value while keeping the action distinct from a clear.
        const approvalAction = sensitive && action.action === "setValue" && action.args[0] !== undefined
          ? { ...action, args: ["••••"] }
          : action
        if (!approved && approvals && (present || !doc)) {
          const before = new Set(approvals.pending().map((request) => request.id))
          let requested = false
          const stop = approvals.subscribe(() => {
            const request = approvals.pending().find((item) => item.step === approvalAction && !before.has(item.id))
            if (!request) return
            if (requested) return
            requested = true
            clearTimeout(stepNotice)
            const message = `Needs your OK: ${action.confirm || stepLabel(action.label, "")}`
            if (present) update({ phase: "approval", request, message, announcement: message })
          })
          try {
            if (!await abortable(signal, () => approvals.allow(approvalAction, { signal }), false)) {
              if (requested && !signal.aborted && !plan?.abort.signal.aborted) {
                if (plan) plan.declined = true
                else if (present) update({ phase: "denied", message: deniedMessage, announcement: deniedMessage })
              }
              return false
            }
            if (requested && plan?.gate?.action === action) plan.gate.approved = true
          } finally {
            stop()
            if (present && state.request) update({ request: undefined, ...(state.phase === "approval" ? { phase: "working", message } : {}) })
          }
        } else if (!approvals && marked) {
          throw new Error("Needs a person: no approval handler is configured.")
        }

        target = refresh?.()
        if (present && target && action.action === "setValue" && !sensitive && !privateValue(action, anchorOf(action), target)) {
          const value = options.previewValue?.(action)
          const previewAt = value && !value.includes("[redacted]") ? previewPosition(target) : null
          if (value && previewAt) {
            update({ phase: "preview", preview: value, previewAt })
            await beat(370 * speed(), signal)
          }
        }
        if (signal.aborted || run?.abort.signal.aborted) return false
        if (present && (action.action === "press" || action.action === "submit")) {
          update({ phase: "press" })
          if (target) await beat(130 * speed(), signal)
        }
        return !signal.aborted && !run?.abort.signal.aborted
      } finally {
        native?.settle()
      }
    }
  }

  function announceOutcome(next: Outcome) {
    update({ ...next, announcement: next.message })
  }

  function settle() {
    if (!root || run || state.held || !outcome) return
    clearTimeout(settlement)
    const next = outcome
    if (next.phase === "denied") {
      announceOutcome(next)
    } else if (next.phase === "failed" || !sessions) {
      settlement = setTimeout(() => announceOutcome(next), feedbackDelay)
    }
    if (!sessions) {
      clearTimeout(grace)
      grace = setTimeout(() => {
        lastStepNotice = -Infinity
        update({ active: false, canTakeOver: false, layer: null })
      }, takeOverGrace)
    }
  }

  async function session<T>(work: () => T | Promise<T>): Promise<T> {
    if (!sessions) {
      outcome = undefined
      clearTimeout(grace)
      clearTimeout(settlement)
      lastStepNotice = -Infinity
      // Drop a previous turn's grace period if this turn hasn't acted yet.
      if (!run && !external && !state.held) update(idle)
    }
    sessions += 1
    try {
      return await work()
    } finally {
      sessions -= 1
      if (!sessions) settle()
    }
  }

  async function start(bridge: Pick<Bridge, "act" | "snapshot" | "subscribe">, input: RunInput): Promise<RunResult> {
    if (state.held) return failure(takeoverError)
    const doc = root?.ownerDocument ?? (typeof document === "undefined" ? undefined : document)
    if (!doc) return failure("Agent Pointer is available in the browser.")
    if (external?.settling) external.release()
    if (activeDocuments.has(doc)) return failure("An agent run is already active.")
    const steps = Array.isArray(input?.steps) ? input.steps : []
    const snapshot = steps.length ? bridge.snapshot() : []
    const abort = new AbortController()
    activeDocuments.set(doc, abort)
    const plan: Run = {
      abort,
      steps: steps.map((step) => ({ step, ref: plannedRef(step, snapshot) })),
      consumed: new Set(),
      values: new Map(snapshot.map(({ ref, value }) => [ref, value])),
    }
    run = plan
    clearTimeout(settlement)
    clearTimeout(grace)
    outcome = undefined
    if (root) update({
      ...idle, active: true, canTakeOver: true, phase: "working", layer: modal(doc),
      message: state.active && state.phase === "working" ? state.message : "Working…",
      announcement: state.active ? state.announcement : "",
    })
    const stop = bridge.subscribe(highlight)
    let result: RunResult
    try {
      result = await bridge.act(input, { signal: abort.signal })
      if (watched?.changedAt) await beat(Math.max(0, 300 * speed() - (Date.now() - watched.changedAt)), abort.signal)
    } catch (error) {
      result = failure(error instanceof Error ? error.message : "The step failed.")
    } finally {
      stop()
      clearTarget()
      run = undefined
      activeDocuments.delete(doc)
    }
    if (abort.signal.reason === takeoverError) return {
      ...result, ok: false, error: { step: result.error?.step ?? result.steps.length, message: takeoverError },
    }
    if (abort.signal.aborted) return result

    if (result.ok) {
      outcome = { phase: "done", message: "Done." }
    } else if (plan.declined) {
      outcome = { phase: "denied", message: deniedMessage }
    } else {
      const index = result.error?.step ?? -1
      const planned = plan.steps[index]
      const matched = snapshot.find(({ ref }) => ref === planned?.ref)
      const action = plan.gate?.index === index ? plan.gate.action : undefined
      const ref = typeof planned?.step?.ref === "string" ? planned.step.ref.split(">").at(-1)?.trim() : undefined
      const name = action?.label || matched?.label || (ref && !/^c\d+$/.test(ref) ? ref.slice(0, 80) : undefined)
      const [, verb] = stepWords(action?.action ?? planned?.step?.action ?? "", name, action?.component ?? matched?.component, planned?.step?.args?.[0])
      const detail = name ? `Couldn't ${verb} ${stepLabel(name, verb)}.` : "Couldn't complete that step."
      outcome = { phase: "failed", message: `${detail} ${label()} may try another way.` }
    }
    if (root) {
      update({ phase: "working", frame: null, panel: null, layer: modal(doc), preview: "", previewAt: null, request: undefined })
      settle()
    }
    return result
  }

  function takeOver() {
    if (state.held || (!run && !state.canTakeOver)) return
    const layer = modal()
    clearTimeout(settlement)
    clearTimeout(grace)
    outcome = undefined
    run?.abort.abort(takeoverError)
    external?.release()
    clearTarget()
    update({ ...idle, held: true, layer, phase: "taken-over", message: takeoverMessage, announcement: takeoverMessage })
  }

  function resume() {
    if (!state.held) return
    lastStepNotice = -Infinity
    update(idle)
  }

  function reset() {
    if (run || external || state.held) return
    clearTimeout(settlement)
    clearTimeout(grace)
    outcome = undefined
    lastStepNotice = -Infinity
    update(idle)
  }

  return { wrapAllow, run: start, session, takeOver, resume, reset, attach }
}

type PointerApi = { attach: (element: HTMLElement) => () => void; toggleControl: () => void }

type PointerOptions = {
  /** A controller created with createAgentPointer. */
  pointerController: AgentPointerController
  /** The name shown beside the pointer. */
  label?: string
}

function frameStyle({ frame, panel, previewAt }: PointerState) {
  const px = (value: number | undefined) => value === undefined ? "" : `${value}px`
  return {
    "--kf-pointer-x": px(frame?.x), "--kf-pointer-y": px(frame?.y),
    "--kf-pointer-start-x": px(frame?.startX), "--kf-pointer-start-y": px(frame?.startY),
    "--kf-pointer-left": px(frame?.left), "--kf-pointer-top": px(frame?.top),
    "--kf-pointer-width": px(frame?.width), "--kf-pointer-height": px(frame?.height),
    "--kf-pointer-panel-x": px(panel?.x), "--kf-pointer-panel-y": px(panel?.y),
    "--kf-pointer-preview-x": px(previewAt?.x), "--kf-pointer-preview-y": px(previewAt?.y),
    "--kf-pointer-preview-width": px(previewAt?.width),
  }
}

const personUi = { "data-agent-hidden": "", "data-agent-pointer-chrome": "" }

export const agentPointer = definePrimitive({
  name: "agent-pointer",
  options: { pointerController: "value", label: "string" },
  state: (options: PointerOptions) => ({ ...idle, label: options.label ?? "Claude" }),
  sync: (options) => ({ label: options.label ?? "Claude" }),
  api: (context): PointerApi => ({
    attach: (element: HTMLElement): (() => void) =>
      context.options().pointerController.attach(element, (next) => context.store.set(next), () => context.store.get().label),
    toggleControl: (): void => {
      const controller = context.options().pointerController
      if (context.store.get().held) controller.resume()
      else controller.takeOver()
    },
  }),
  slots: (slot) => ({
    root: slot<{}, PointerState>({
      state: (state) => state,
      attrs: (state) => ({ ...personUi, "data-phase": state.phase, "data-held": state.held ? "" : undefined }),
      bind: (el, part) => part.api.attach(el),
    }),
    status: slot<{}, { message: string }>({
      state: ({ message, label }) => ({ message: message || `${label} is ready.` }),
    }),
    announcement: slot({
      attrs: () => ({ ...personUi, role: "status", "aria-live": "polite", "aria-atomic": "true" }),
      bind: (el, part) => {
        let last = ""
        let timer: ReturnType<typeof setTimeout>
        const sync = () => {
          const next = part.store.get().announcement
          if (last === next) return
          last = next
          clearTimeout(timer)
          // Give assistive technology time to register a region newly mounted inside a modal.
          timer = setTimeout(() => { el.textContent = next }, 40)
        }
        sync()
        const stop = part.store.subscribe(sync)
        return () => {
          stop()
          clearTimeout(timer)
        }
      },
    }),
    overlay: slot<{}, PointerState>({
      state: (state) => state,
      attrs: (state) => ({
        ...personUi, popover: "manual", "data-phase": state.phase, "data-anchored": state.frame ? "" : undefined,
        "data-above": state.panel?.above ? "" : undefined,
        "data-flip": state.frame?.flip ? "" : undefined,
      }),
      bind: (el, part) => {
        const position = () => {
          for (const [key, value] of Object.entries(frameStyle(part.store.get()))) el.style.setProperty(key, value)
        }
        position()
        const stop = part.store.subscribe(position)
        el.showPopover?.()
        return () => {
          stop()
          if (el.matches(":popover-open")) el.hidePopover()
        }
      },
    }),
    cursor: slot<{}, { label: string; reduced: boolean }>({
      state: ({ label, reduced }) => ({ label, reduced }),
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    highlight: slot({ attrs: () => ({ "aria-hidden": "true" }) }),
    panel: slot({ attrs: () => personUi }),
    preview: slot<{}, { preview: string }>({
      state: ({ preview }) => ({ preview }),
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    takeOver: slot<{}, { text: string }>({
      role: "button",
      focus: { none: "The native button owns keyboard focus." },
      state: ({ held, label }) => ({ text: held ? `Let ${label} continue` : "Take over" }),
      press: (part) => part.api.toggleControl(),
      attrs: (state) => ({ ...personUi, type: "button", "aria-disabled": state.canTakeOver || state.held ? undefined : "true" }),
    }),
  }),
  // Even while mounted, this is the person's control surface.
  agent: { actions: [], shown: () => false },
})

// ---- inlined from registry/components/keyframery/primitives/agent-pointer.tsx ----
/** Connect an agent bridge to a pointer. Construct one per mounted view. */
export function createAgentPointer(options?: AgentPointerOptions) {
  return makeAgentPointer(elementOf2, options)
}

export const {
  Root: AgentPointerRoot,
  Status: AgentPointerStatus,
  Announcement: AgentPointerAnnouncement,
  Overlay: AgentPointerOverlay,
  Cursor: AgentPointerCursor,
  Highlight: AgentPointerHighlight,
  Panel: AgentPointerPanel,
  Preview: AgentPointerPreview,
  TakeOver: AgentPointerTakeOver,
} = createParts(agentPointer, {
  root: "div", status: "span", announcement: "span", overlay: "div", cursor: "div",
  highlight: "span", panel: "div", preview: "span", takeOver: "button",
})

export const agentPointerMotion = {
  overlay: "group/pointer pointer-events-none fixed! inset-0! m-0! size-full! max-h-none! max-w-none! overflow-visible! border-0 bg-transparent p-0 text-inherit",
  cursor: "pointer-events-none fixed left-0 top-0 translate-x-(--kf-pointer-x) translate-y-(--kf-pointer-y) transition-[translate] duration-[calc(500ms*var(--kf-speed,1))] ease-house motion-reduce:hidden motion-reduce:transition-none",
  ring: "fixed left-(--kf-pointer-left) top-(--kf-pointer-top) h-(--kf-pointer-height) w-(--kf-pointer-width) opacity-0 group-data-[phase=changed]/pointer:animate-[kf-pointer-change_calc(380ms*var(--kf-speed,1))_var(--ease-house)_both] group-data-[phase=press]/pointer:opacity-100 group-data-[phase=approval]/pointer:opacity-100 motion-reduce:opacity-100 motion-reduce:animate-none",
  ripple: "absolute start-0 top-0 -translate-x-1/2 -translate-y-1/2 opacity-0 group-data-[phase=press]/pointer:animate-[kf-pointer-press_calc(290ms*var(--kf-speed,1))_var(--ease-house)_both] motion-reduce:animate-none",
  preview: "fixed left-(--kf-pointer-preview-x) top-(--kf-pointer-preview-y) inline-flex h-7 max-w-(--kf-pointer-preview-width) items-center overflow-hidden whitespace-nowrap",
  reveal: "block w-max max-w-full truncate animate-[kf-pointer-type_calc(360ms*var(--kf-speed,1))_steps(14,end)_both] motion-reduce:animate-none",
  panel: "pointer-events-none fixed left-(--kf-pointer-panel-x) top-(--kf-pointer-panel-y) w-[min(344px,calc(100vw-24px))] group-data-above/pointer:-translate-y-full",
}

export const agentPointerKeyframes = [
  "@starting-style{[data-slot=agent-pointer-cursor]{translate:var(--kf-pointer-start-x) var(--kf-pointer-start-y)}}",
  "@keyframes kf-pointer-press{0%{scale:0.55;opacity:0.88}100%{scale:calc(1.3 + 0.75*var(--kf-flourish,1));opacity:0}}",
  "@keyframes kf-pointer-change{0%{opacity:0.45}30%{opacity:1}100%{opacity:0.65}}",
  "@keyframes kf-pointer-type{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}",
].join("")

// ---- inlined from registry/components/keyframery/primitives/approval.tsx ----
type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClassPrimitivesApproval<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = [
  "@keyframes kf-approval-in{from{opacity:0;translate:0 calc(4px + 8px*var(--kf-flourish,1));scale:calc(0.985 - 0.015*var(--kf-flourish,1));filter:blur(calc(4px*var(--kf-flourish,1)))}}",
  "@keyframes kf-approval-answer{from{opacity:0;translate:0 calc(6px*var(--kf-flourish,1));filter:blur(calc(3px*var(--kf-flourish,1)))}}",
  "@keyframes kf-approval-draw{from{stroke-dashoffset:1}}",
  "@keyframes kf-approval-pop{from{scale:calc(1 - 0.6*var(--kf-flourish,1));opacity:0}}",
].join("")

/* The instance, for the controls the renderer composes (UI SDK's button, checkbox and textarea),
   which hand the person's answer back to it. */
const HandleContext = React.createContext<PrimitiveHandle<typeof approval> | null>(null)
/** The approval around this part: its `state` and `api` (`approve`, `deny`, `pressDeny`, `back`,
    `setAlways`, `setReason`). */
function useApproval() {
  const handle = React.use(HandleContext)
  if (!handle) throw new Error("Approval parts must be inside <Approval>.")
  return handle
}

type RootProps = ApprovalOptions & PartProps<"div", StateOf<typeof approval, "root">>

/* Arrives with a fade and a small rise; the rise and blur beyond that are flourish. */
function Approval({ status, defaultStatus, onStatusChange, risk, onApprove, onDeny, askReason, resolvedAt, className, ...props }: RootProps) {
  const handle = usePrimitive(approval, { status, defaultStatus, onStatusChange, risk, onApprove, onDeny, askReason, resolvedAt })
  const root = usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClassPrimitivesApproval(
        "group/approval animate-[kf-approval-in_calc(420ms*var(--kf-speed,1))_var(--ease-spring)_backwards] motion-reduce:animate-none",
        className,
      ),
    },
    "div",
  )
  return (
    <HandleContext value={handle}>
      <style href="kf-approval" precedence="default">
        {keyframes}
      </style>
      {root}
    </HandleContext>
  )
}

function ApprovalIcon(props: PartProps<"span", StateOf<typeof approval, "icon">>) {
  return usePart(approval, "icon", {}, props, "span")
}
function ApprovalTitle(props: PartProps<"div", StateOf<typeof approval, "title">>) {
  return usePart(approval, "title", {}, props, "div")
}
function ApprovalDescription(props: PartProps<"p", StateOf<typeof approval, "description">>) {
  return usePart(approval, "description", {}, props, "p")
}
function ApprovalTarget(props: PartProps<"div", StateOf<typeof approval, "target">>) {
  return usePart(approval, "target", {}, props, "div")
}
function ApprovalDetails(props: PartProps<"div", StateOf<typeof approval, "details">>) {
  return usePart(approval, "details", {}, props, "div")
}

/* The risk in words. It steps aside (fades and shrinks to nothing) once the card is answered, so
   the answer takes its place. */
function ApprovalRiskPrimitivesApproval({ className, ...props }: PartProps<"span", StateOf<typeof approval, "risk">>) {
  return usePart(
    approval,
    "risk",
    {},
    {
      ...props,
      className: withClassPrimitivesApproval(
        "transition-[opacity,scale] duration-[calc(200ms*var(--kf-speed,1))] ease-house group-data-resolved/approval:pointer-events-none group-data-resolved/approval:scale-[calc(1-0.1*var(--kf-flourish,1))] group-data-resolved/approval:opacity-0 motion-reduce:transition-none",
        className,
      ),
    },
    "span",
  )
}

/* Closes to nothing once the card is answered: a grid row from 1fr to 0fr, so it needs no
   measuring. Put the details and the actions inside. */
function ApprovalBody({ className, children, ...props }: PartProps<"div", StateOf<typeof approval, "body">>) {
  return usePart(
    approval,
    "body",
    {},
    {
      ...props,
      className: withClassPrimitivesApproval(
        cn(
          "grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-[calc(380ms*var(--kf-speed,1))] ease-house",
          "data-resolved:grid-rows-[0fr] data-resolved:opacity-0 data-resolved:duration-[calc(320ms*var(--kf-speed,1))]",
          "motion-reduce:transition-none",
        ),
        className,
      ),
      children: (state) => <div className="min-h-0 overflow-hidden">{typeof children === "function" ? children(state) : children}</div>,
    },
    "div",
  )
}

/* The person's controls, inside a `data-agent-hidden` wrapper: agents never see or press them.
   The wrapper is `display: contents`, so it changes no layout. */
function ApprovalActions({ children, ...props }: PartProps<"div", StateOf<typeof approval, "actions">>) {
  return usePart(
    approval,
    "actions",
    {},
    {
      ...props,
      children: (state) => (
        <div data-agent-hidden="" data-slot="approval-controls" className="contents">
          {typeof children === "function" ? children(state) : children}
        </div>
      ),
    },
    "div",
  )
}

/* A panel that opens to its height while `open` (the reason field). Same grid-row recipe as the body. */
function ApprovalReveal({ open, className, children, ...props }: React.ComponentProps<"div"> & { open: boolean }) {
  return (
    <div
      data-slot="approval-reveal"
      data-open={open ? "" : undefined}
      inert={!open}
      className={cn(
        "grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-[calc(320ms*var(--kf-speed,1))] ease-house data-open:grid-rows-[1fr] data-open:opacity-100 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

/* The answer's mark: a tick or a cross that pops in and draws itself. */
function AnswerMark({ status }: { status: string }) {
  const draw =
    "[stroke-dasharray:1] animate-[kf-approval-draw_calc(320ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(100ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
  return (
    <svg
      data-slot="approval-mark"
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="animate-[kf-approval-pop_calc(380ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none"
    >
      {status === "approved" ? (
        <path d="M3.5 8.5 6.5 11.5 12.5 5" pathLength={1} className={draw} />
      ) : (
        <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" pathLength={1} className={draw} />
      )}
    </svg>
  )
}

/* "Approved · 2s ago": rises into place once there is an answer. With no children it shows the
   mark, the answer and how long ago, kept current. */
function ApprovalSummary({ className, children, ...props }: PartProps<"div", StateOf<typeof approval, "summary">>) {
  return usePart(
    approval,
    "summary",
    {},
    {
      ...props,
      className: withClassPrimitivesApproval(
        "animate-[kf-approval-answer_calc(360ms*var(--kf-speed,1))_var(--ease-spring)_calc(80ms*var(--kf-speed,1))_backwards] motion-reduce:animate-none",
        className,
      ),
      children: (state) =>
        typeof children === "function"
          ? children(state)
          : (children ?? (
              <>
                <AnswerMark status={state.status} />
                <span>{state.status === "approved" ? "Approved" : "Denied"}</span>
                {state.resolvedAt !== undefined && <Ago at={state.resolvedAt} />}
              </>
            )),
    },
    "div",
  )
}

/* "· just now", "· 2s ago", "· 3m ago". A clock, not an animation. */
function Ago({ at }: { at: number }) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.round((now - at) / 1000))
  const text = seconds < 1 ? "just now" : seconds < 60 ? `${seconds}s ago` : seconds < 3600 ? `${Math.floor(seconds / 60)}m ago` : `${Math.floor(seconds / 3600)}h ago`
  return (
    <span data-slot="approval-ago" className="tabular-nums">
      <span aria-hidden> · </span>
      {text}
    </span>
  )
}

export { Approval, ApprovalActions, ApprovalBody, ApprovalDescription, ApprovalDetails, ApprovalIcon, ApprovalReveal, ApprovalRiskPrimitivesApproval, ApprovalSummary, ApprovalTarget, ApprovalTitle, useApproval }
// ---- inlined from registry/components/keyframery/core/badge-core.ts ----
/** What a count reads as: the number, or `max+` above `max`. */
function countText(count: number, max?: number) {
  return max !== undefined && count > max ? `${max}+` : String(count)
}

type BadgeOptions = {
  /** A number, drawn as rolling digits. */
  count?: number
  /** Above this, the count reads `max+`. */
  max?: number
  /** A leading status dot that pulses once each time what the badge says changes. */
  dot?: boolean
  /** What the badge says, for a badge without `count`: a change pulses the dot. React's `Badge` fills it from its text children. */
  text?: string
}

type BadgeState = {
  /** What the badge says, including capped counts, for read-only agent access. */
  value: string
  count: number | undefined
  max: number | undefined
  dot: boolean
  /** The count as it reads, like "12" or "99+". Empty without a count. */
  countText: string
  /** How many times what the badge says has changed since it mounted. */
  changes: number
}

const said = (options: BadgeOptions) =>
  options.count === undefined ? (options.text ?? "") : countText(options.count, options.max)

const fromOptions = (options: BadgeOptions) => ({
  value: said(options),
  count: options.count,
  max: options.max,
  dot: options.dot ?? false,
  countText: options.count === undefined ? "" : countText(options.count, options.max),
})

const badge = definePrimitive({
  name: "badge",
  options: { count: "number", max: "number", dot: "boolean", text: "string" },
  state: (options: BadgeOptions): BadgeState => ({ ...fromOptions(options), changes: 0 }),
  sync: (options) => {
    const next = fromOptions(options)
    /* Once bound, rendered content owns value, including nested labels beside the count. */
    return { count: next.count, max: next.max, dot: next.dot, countText: next.countText }
  },
  controlled: ["value", "count", "max"],
  api: (context) => {
    /* A change to what it says, from any option, counts once: the dot's pulse follows the count. */
    let last = said(context.options())
    context.onOptions((options) => {
      const now = said(options)
      if (now === last) return
      last = now
      context.store.set({ changes: context.store.get().changes + 1 })
    })
    return {}
  },
  slots: (slot) => ({
    root: slot<{}, { count: number | undefined; countText: string; dot: boolean; changes: number }>({
      state: (state) => ({ count: state.count, countText: state.countText, dot: state.dot, changes: state.changes }),
      attrs: (state) => ({
        "data-dot": state.dot ? "" : undefined,
        "data-count": state.count === undefined ? undefined : String(state.count),
        "data-overflow": state.count !== undefined && state.max !== undefined && state.count > state.max ? "" : undefined,
      }),
      bind: (el, part) => bindAgentContent(el, (value) => part.store.set({ value })),
    }),
    /* The status dot. `data-pulse` flips between "odd" and "even" on each change, so a CSS
       animation keyed on it restarts every time; it is missing until the first change. */
    dot: slot<{}, { changes: number }>({
      present: (state) => state.dot,
      state: (state) => ({ changes: state.changes }),
      attrs: (state) => ({
        "aria-hidden": "true",
        "data-pulse": state.changes === 0 ? undefined : state.changes % 2 ? "odd" : "even",
      }),
    }),
  }),
  /* Agents can read the label and count; a badge has no actions. */
  agent: { actions: [] },
})

type RollOptions = {
  /** The text to draw. Digits roll; anything else ("+", ",") sits still. */
  text?: string
}

/* The places of `text`, counted from the right, so a new leading digit joins on the left while the
   others keep their columns. */
const placesOf = (text: string) => text.split("").map((_, index, all) => String(all.length - index))

const roll = definePrimitive({
  name: "roll",
  options: { text: "string" },
  state: (options: RollOptions) => ({ text: options.text ?? "" }),
  sync: (options) => ({ text: options.text ?? "" }),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, { text: string; places: string[] }>({
      state: (state) => ({ text: state.text, places: placesOf(state.text) }),
      /* The digits are drawn; a reader gets the text from the component around it. */
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    /* One place, keyed by its position from the right ("1" is the units). A digit's column moves
       to `--d`; any other character has no `--d`. */
    digit: slot<{ value: string }, { char: string; digit: number | undefined }>({
      props: { value: "string" },
      state: (state, part) => {
        const char = state.text.charAt(state.text.length - Number(part.key)) || ""
        return { char, digit: /\d/.test(char) ? Number(char) : undefined }
      },
      attrs: (state, part) => {
        const char = state.text.charAt(state.text.length - Number(part.key)) || ""
        const digit = /\d/.test(char)
        return {
          "data-digit": digit ? "" : undefined,
          style: digit ? css({ "--d": Number(char) }) : undefined,
        }
      },
    }),
  }),
  agent: { actions: [] },
})

export { badge, countText, roll, BadgeOptions, RollOptions }
// ---- inlined from registry/components/keyframery/primitives/badge.tsx ----
type BadgeRootState = StateOf<typeof badge, "root">

/* Two copies of each keyframe, one per `data-pulse` value: switching the animation name restarts it. */
const keyframesPrimitivesBadge =
  "@keyframes kf-badge-in{from{opacity:0;scale:.6}}" +
  "@keyframes kf-badge-in-b{from{opacity:0;scale:.6}}" +
  "@keyframes kf-badge-ping{from{opacity:.55;scale:1}to{opacity:0;scale:3.4}}" +
  "@keyframes kf-badge-ping-b{from{opacity:.55;scale:1}to{opacity:0;scale:3.4}}"

/* A class name that may be a function of the part's state, merged after ours. */
function withClassPrimitivesBadge<S>(ours: string, theirs: string | ((state: S) => string | undefined) | undefined) {
  return typeof theirs === "function" ? (state: S) => cn(ours, theirs(state)) : cn(ours, theirs)
}

const { Root: RollRoot, Digit: RollDigit } = createParts(roll, { root: "span", digit: "span" })

/* Roll: each digit is a column of 0 to 9 that slides to its value on a spring. Columns are keyed
   from the right, so a new leading digit rises in from below instead of every digit shifting.
   Exported for other numbers. */
function Roll({ text, className }: { text: string; className?: string }) {
  return (
    <RollRoot
      text={text}
      className={cn(
        "inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums [mask-image:linear-gradient(transparent,black_18%,black_82%,transparent)]",
        className,
      )}
    >
      {(state) =>
        state.places.map((place) => (
          <RollDigit
            key={place}
            value={place}
            className={(digit) =>
              digit.digit === undefined
                ? undefined
                : "flex flex-col transition-[translate] duration-[calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] starting:[translate:0_1lh] motion-reduce:transition-none!"
            }
          >
            {(digit) =>
              digit.digit === undefined
                ? digit.char
                : Array.from({ length: 10 }, (_, d) => (
                    <span key={d} className="h-[1lh]">
                      {d}
                    </span>
                  ))
            }
          </RollDigit>
        ))
      }
    </RollRoot>
  )
}

/* The status dot: a solid core (`before`) and a ring (`after`) that spreads and fades. Both play
   on each change, keyed on `data-pulse`. */
function BadgeDot({ className, ...props }: PartProps<"span", StateOf<typeof badge, "dot">>) {
  return usePart(
    badge,
    "dot",
    {},
    {
      ...props,
      className: withClassPrimitivesBadge(
        cn(
          "relative inline-block size-1.5 shrink-0",
          "before:absolute before:inset-0 before:rounded-full before:bg-current",
          "after:absolute after:inset-0 after:rounded-full after:bg-current after:opacity-0",
          "data-[pulse=odd]:before:animate-[kf-badge-in_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards]",
          "data-[pulse=even]:before:animate-[kf-badge-in-b_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards]",
          "data-[pulse=odd]:after:animate-[kf-badge-ping_calc(800ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)]",
          "data-[pulse=even]:after:animate-[kf-badge-ping-b_calc(800ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)]",
          "motion-reduce:before:animate-none! motion-reduce:after:animate-none!",
        ),
        className,
      ),
    },
    "span",
  )
}

function textOf(node: unknown): string {
  return typeof node === "string" || typeof node === "number" ? String(node) : ""
}

function Badge({
  className,
  count,
  max,
  dot,
  children,
  ...props
}: Omit<PartProps<"span", BadgeRootState>, "children"> & {
  /** Renders the number as rolling digits that roll up or down when it changes. */
  count?: number
  /** Above this, shows `max+`. */
  max?: number
  /** A leading status dot that pulses once whenever the badge's value (count or text) changes. */
  dot?: boolean
  children?: React.ReactNode | ((state: BadgeRootState) => React.ReactNode)
}) {
  const handle = usePrimitive(badge, { count, max, dot, text: textOf(children) })
  return (
    <>
      <style href="kf-badge" precedence="default">
        {keyframesPrimitivesBadge}
      </style>
      {usePart(
        handle,
        "root",
        {},
        {
          ...props,
          className: withClassPrimitivesBadge(
            "animate-[kf-badge-in_calc(380ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none!",
            className,
          ),
          children: (state: BadgeRootState) => (
            <>
              {state.dot && <BadgeDot />}
              {state.count !== undefined && (
                <>
                  <Roll text={state.countText} />
                  <span className="sr-only">{state.countText}</span>
                </>
              )}
              {typeof children === "function" ? children(state) : children}
            </>
          ),
        },
        "span",
      )}
    </>
  )
}

export { Badge, BadgeDot, Roll }
// ---- inlined from registry/components/keyframery/badge.tsx ----
const variantsBadge = {
  default: "bg-[var(--badge-face,var(--primary))] text-[color:var(--badge-ink,var(--primary-foreground))] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.18)]",
  secondary:
    "bg-[var(--badge-face,var(--secondary))] text-[color:var(--badge-ink,var(--secondary-foreground))] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]",
  outline: "bg-[var(--badge-face,transparent)] text-[color:var(--badge-ink,var(--foreground))] shadow-[inset_0_0_0_1px_var(--badge-border,var(--input))]",
  destructive: "bg-[var(--badge-face,color-mix(in_oklab,var(--destructive)_12%,transparent))] text-[color:var(--badge-ink,var(--destructive))] dark:bg-[var(--badge-face,color-mix(in_oklab,var(--destructive)_18%,transparent))]",
  success:
    "bg-[var(--badge-face,color-mix(in_oklch,oklch(0.62_0.16_150)_14%,transparent))] text-[color:var(--badge-ink,color-mix(in_oklch,oklch(0.62_0.16_150)_82%,var(--foreground)))] dark:text-[color:var(--badge-ink,oklch(0.62_0.16_150))] dark:bg-[var(--badge-face,color-mix(in_oklch,oklch(0.62_0.16_150)_18%,transparent))]",
} as const

type BadgeProps = React.ComponentProps<typeof Badge>

function BadgeBadge({
  speed,
  className,
  variant = "default",
  ...props
}: BadgeProps & { variant?: keyof typeof variantsBadge } & SpeedProps) {
  const look = cn(
    "inline-flex h-[var(--badge-height,1.25rem)] w-fit shrink-0 items-center justify-center gap-[var(--badge-gap,0.375rem)] rounded-[var(--badge-radius,calc(infinity*1px))] px-[var(--badge-padding,0.5rem)] text-[length:var(--badge-font,11px)] leading-none font-medium whitespace-nowrap tabular-nums",
    "transition-[background-color,color,box-shadow] duration-[calc(200ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
    "[&>svg]:size-3 [&>svg]:shrink-0 [&_[data-slot=roll]]:leading-[15px] has-data-[slot=roll]:min-w-5 has-data-[slot=roll]:px-1.5",
    variantsBadge[variant],
  )
  return (
    <Speed speed={speed}>
      <Badge
        data-variant={variant}
        className={typeof className === "function" ? (state) => cn(look, className(state)) : cn(look, className)}
        {...props}
      />
    </Speed>
  )
}

export { BadgeBadge }
// ---- inlined from registry/components/keyframery/primitives/checkbox.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCheckbox<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Press: the box gives under the finger and springs back on release. How far scales with --kf-flourish. */
function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPart>) {
  return (
    <CheckboxPart
      className={withClassPrimitivesCheckbox(
        cn(
          "transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!",
          "not-data-disabled:not-data-readonly:active:scale-[calc(1-0.14*var(--kf-flourish,1))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The indicator pops in from 0.6 with an overshoot and shrinks away on the way out.
   Any stroke inside it draws itself once it appears, a beat after the pop: with your own
   icon (24px strokes) nothing else is needed; for paths with pathLength={1}, set
   `[--kf-dash:1]` on the indicator. The pop's size change and the draw scale with --kf-flourish: at 0
   the check fades in already drawn. */
function CheckboxIndicator({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxIndicatorPart>) {
  return (
    <CheckboxIndicatorPart
      className={withClassPrimitivesCheckbox(
        cn(
          "transition-[scale,opacity] duration-[calc(480ms*var(--kf-speed,1))] ease-pop",
          "data-starting-style:scale-[calc(1-0.5*var(--kf-flourish,1))] data-starting-style:opacity-0",
          "data-ending-style:scale-[calc(1-0.4*var(--kf-flourish,1))] data-ending-style:opacity-0 data-ending-style:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "[&_:is(path,line,polyline)]:[stroke-dasharray:var(--kf-dash,30)] [&_:is(path,line,polyline)]:[stroke-dashoffset:0]",
          "[&_:is(path,line,polyline)]:starting:[stroke-dashoffset:var(--kf-dash,30)]",
          "[&_:is(path,line,polyline)]:[transition:stroke-dashoffset_calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(70ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
          "motion-reduce:transition-none! motion-reduce:[&_:is(path,line,polyline)]:[transition:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Checkbox, CheckboxIndicator }
// ---- inlined from registry/components/keyframery/checkbox.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassCheckbox<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function CheckboxCheckbox({
  speed,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Checkbox> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Checkbox
        className={withClassCheckbox(
          cn(
            "relative inline-grid size-[var(--checkbox-size,18px)] shrink-0 cursor-pointer place-items-center rounded-[var(--checkbox-radius,5px)] outline-none select-none",
            /* Unchecked: a small field. The primary key is the indicator, which pops in on top. */
            "bg-[var(--checkbox-face,var(--background))] shadow-[0_0_0_1px_rgb(0_0_0/0.14),0_1px_2px_rgb(0_0_0/0.05)]",
            "dark:bg-[var(--checkbox-face,color-mix(in_oklab,var(--accent)_40%,transparent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.14)]",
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
        {children ?? <CheckboxIndicatorCheckbox />}
      </Checkbox>
    </Speed>
  )
}

/* The primary key with a check, or a dash while mixed. A new mark mounts each time the state
   changes, so going from mixed to checked draws the check too. */
function CheckboxIndicatorCheckbox({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CheckboxIndicator>) {
  return (
    <CheckboxIndicator
      aria-hidden
      className={withClassCheckbox(
        cn(
          "pointer-events-none absolute inset-0 grid place-items-center rounded-[inherit] [--kf-dash:1] [&_svg]:size-3",
          "bg-[var(--checkbox-accent,var(--primary))] text-[color:var(--checkbox-ink,var(--primary-foreground))] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.25)]",
          "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.5)]",
          "[[data-slot=checkbox]:not([data-disabled]):not([data-readonly]):hover>&]:bg-[color-mix(in_oklab,var(--checkbox-accent,var(--primary)),var(--background)_10%)]",
        ),
        className,
      )}
      {...props}
    >
      {children ??
        ((state: { indeterminate: boolean }) => (
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {state.indeterminate ? (
              <path key="dash" d="M3 6h6" pathLength={1} />
            ) : (
              <path key="check" d="M2.75 6.25 5 8.5l4.25-5" pathLength={1} />
            )}
          </svg>
        ))}
    </CheckboxIndicator>
  )
}

function CheckboxGroup({
  speed,
  className,
  ...props
}: React.ComponentProps<typeof CheckboxGroup2> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <CheckboxGroup2 className={withClassCheckbox("flex flex-col gap-[var(--checkbox-gap,0.625rem)]", className)} {...props} />
    </Speed>
  )
}

export { CheckboxCheckbox, CheckboxGroup, CheckboxIndicatorCheckbox }
// ---- inlined from registry/components/keyframery/primitives/textarea.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesTextarea<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The focus ring is the outline. It starts 10px out and 0px wide and closes in onto the box
   on a spring, easing from its resting colour to its focus colour as it lands. On blur it lets
   go fast. Give the outline a strong colour at rest and a soft one on focus: `outline-ring focus-visible:outline-[3px] focus-visible:outline-ring/30`.
   The 10px close-in scales with --kf-flourish; at 0 the ring simply fades in on the box. */
function Textarea({ className, ...props }: React.ComponentProps<typeof TextareaPart>) {
  return (
    <TextareaPart
      className={withClassPrimitivesTextarea(
        cn(
          "outline-offset-[calc(10px*var(--kf-flourish,1))] focus-visible:outline-offset-0",
          "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] focus-visible:[transition:outline-offset_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-width_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-color_calc(700ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
// ---- inlined from registry/components/keyframery/textarea.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassTextarea<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The field look, with room for a few lines. It grows with its text between
   min-height and max-height, then scrolls. Pass autoResize={false} for a fixed box. */
function TextareaTextarea({
  speed,
  className,
  autoResize = true,
  ...props
}: React.ComponentProps<typeof Textarea> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Textarea
        autoResize={autoResize}
        className={withClassTextarea(
          cn(
            "block max-h-[var(--textarea-max-height,220px)] min-h-[var(--textarea-min-height,76px)] w-full min-w-0 resize-none rounded-[var(--textarea-radius,10px)] bg-[var(--textarea-face,var(--background))] px-3 py-2 text-[13px] leading-5 text-[color:var(--textarea-ink,var(--foreground))] placeholder:text-[color:var(--textarea-ink,color-mix(in_oklab,var(--muted-foreground)_70%,transparent))]",
            "outline-0 outline-[color:var(--textarea-ring,var(--ring))] aria-invalid:outline-destructive focus-visible:outline-[3px] focus-visible:outline-[color:color-mix(in_oklab,var(--textarea-ring,var(--ring))_30%,transparent)] aria-invalid:focus-visible:outline-destructive/30",
            "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)]",
            "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)]",
            "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]",
            "focus-visible:[--field-line:var(--textarea-ring,var(--ring))] dark:focus-visible:[--field-line:var(--textarea-ring,var(--ring))]",
            "aria-invalid:[--field-line:var(--destructive)] dark:aria-invalid:[--field-line:var(--destructive)]",
            "data-readonly:bg-[var(--textarea-face,color-mix(in_oklab,var(--muted)_50%,transparent))]",
            "data-disabled:cursor-not-allowed data-disabled:bg-[var(--textarea-face,var(--muted))] data-disabled:text-[color:var(--textarea-ink,var(--muted-foreground))] data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

export { TextareaTextarea, createInputController2 }
// ---- inlined from registry/components/keyframery/approval.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassApproval<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const riskWords: Record<ApprovalRisk, string> = { low: "Low risk", medium: "Medium risk", high: "High risk" }

type ApprovalProps = Omit<React.ComponentProps<typeof Approval>, "title" | "children" | "autoFocus"> &
  SpeedProps & {
    /** What the agent wants to do, like "Issue a refund". */
    title?: React.ReactNode
    /** A sentence on what it changes, like "£84.00 back to Priya Shah's Visa ending 4242". */
    description?: React.ReactNode
    /** The control it would use, like "Press “Refund order #1048”". */
    target?: React.ReactNode
    /** Show "Always allow this action". */
    allowAlways?: boolean
    /** Focus the default button when the card arrives, or pass "deny" to always focus Deny. */
    autoFocus?: boolean | "deny"
    /** An extra control at the start of the action row. */
    leadingAction?: React.ReactNode
    /** A request from `createApprovals()`: binds title, description, target, risk, status and the answer. */
    request?: ApprovalRequest
    /** Details shown above the buttons: a diff, the arguments, a summary. */
    children?: React.ReactNode
  }

/* With no `children` it shows title, description and target; `children` adds details (a diff, the
   arguments) above the buttons. */
function ApprovalApproval({
  speed,
  className,
  title,
  description,
  target,
  risk,
  status,
  onApprove,
  onDeny,
  allowAlways = false,
  autoFocus = false,
  leadingAction,
  request,
  resolvedAt,
  children,
  ...props
}: ApprovalProps) {
  const bound = request
    ? {
        title: title ?? request.title,
        description: description ?? request.description,
        target: target ?? request.target,
        risk: risk ?? request.risk,
        status: status ?? request.status,
        resolvedAt: resolvedAt ?? request.resolvedAt,
        onApprove: (details: { always: boolean }) => {
          onApprove?.(details)
          request.approve({ always: details.always })
        },
        onDeny: (reason: string | undefined) => {
          onDeny?.(reason)
          request.deny(reason)
        },
      }
    : { title, description, target, risk, status, resolvedAt, onApprove, onDeny }
  return (
    <Speed speed={speed}>
      <Approval
        risk={bound.risk}
        status={bound.status}
        resolvedAt={bound.resolvedAt}
        onApprove={bound.onApprove}
        onDeny={bound.onDeny}
        className={withClassApproval(
          cn(
            "@container w-full min-w-0 overflow-hidden rounded-[var(--approval-radius,14px)] bg-[var(--approval-face,var(--card))] text-card-foreground",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_8px_24px_-12px_rgb(0_0_0/0.7)]",
            "[--approval-tone:var(--approval-accent,var(--foreground))] data-[risk=low]:[--approval-tone:var(--approval-accent,var(--muted-foreground))] data-[risk=high]:[--approval-tone:var(--approval-accent,var(--destructive))]",
            "[--approval-pad:var(--approval-inset,14px)]",
          ),
          className,
        )}
        {...props}
      >
        <div className="flex min-w-0 items-start gap-3 p-[var(--approval-pad)]">
          <ApprovalIconApproval />
          <div className="flex min-w-0 flex-1 items-center gap-3 self-center">
            <ApprovalTitleApproval className="flex-1">{bound.title}</ApprovalTitleApproval>
            <span className="grid shrink-0 justify-items-end *:col-start-1 *:row-start-1">
              <ApprovalRiskApproval />
              <ApprovalSummaryApproval />
            </span>
          </div>
        </div>
        <ApprovalBodyApproval>
          {(bound.description || bound.target || children) && (
            <div className="-mt-1.5 flex min-w-0 flex-col gap-2.5 ps-[calc(var(--approval-pad)+2.75rem)] @max-[24rem]:ps-[var(--approval-pad)] @max-[24rem]:mt-0 pe-[var(--approval-pad)] pb-[var(--approval-pad)]">
              {bound.description && <ApprovalDescriptionApproval>{bound.description}</ApprovalDescriptionApproval>}
              {bound.target && <ApprovalTargetApproval>{bound.target}</ApprovalTargetApproval>}
              {children && <ApprovalDetailsApproval>{children}</ApprovalDetailsApproval>}
            </div>
          )}
          <ApprovalActionsApproval allowAlways={allowAlways} autoFocus={autoFocus} leadingAction={leadingAction} />
        </ApprovalBodyApproval>
      </Approval>
    </Speed>
  )
}

/* A shield in a tile tinted by the risk. */
function ApprovalIconApproval({ className, children, ...props }: React.ComponentProps<typeof ApprovalIcon>) {
  return (
    <ApprovalIcon
      className={withClassApproval(
        cn(
          "grid size-8 shrink-0 place-items-center rounded-[9px] text-[color:var(--approval-tone)] [&_svg]:size-4",
          "bg-[color-mix(in_oklab,var(--approval-tone)_9%,transparent)] dark:bg-[color-mix(in_oklab,var(--approval-tone)_16%,transparent)]",
          "transition-[color,background-color] duration-[calc(240ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none",
          "group-data-resolved/approval:bg-muted group-data-resolved/approval:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 1.75 13 3.6v3.9c0 3.05-2.15 5.25-5 6.75-2.85-1.5-5-3.7-5-6.75V3.6Z" />
          <path d="M8 5.5v2.75M8 10.5v.01" />
        </svg>
      )}
    </ApprovalIcon>
  )
}

function ApprovalTitleApproval({ className, ...props }: React.ComponentProps<typeof ApprovalTitle>) {
  return (
    <ApprovalTitle
      className={withClassApproval(
        "min-w-0 truncate text-[length:var(--approval-title-font,14px)] leading-[1.35] font-semibold tracking-tight text-foreground",
        className,
      )}
      {...props}
    />
  )
}

function ApprovalDescriptionApproval({ className, ...props }: React.ComponentProps<typeof ApprovalDescription>) {
  return (
    <ApprovalDescription
      className={withClassApproval("text-[length:var(--approval-font,13px)] leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

/* What the agent would press: a quiet chip with a pointer, so it reads as a control, not prose. */
function ApprovalTargetApproval({ className, children, ...props }: Omit<React.ComponentProps<typeof ApprovalTarget>, "children"> & { children?: React.ReactNode }) {
  return (
    <ApprovalTarget
      className={withClassApproval(
        "inline-flex h-7 w-fit max-w-full min-w-0 items-center gap-1.5 rounded-[8px] bg-muted px-2.5 text-[12.5px] leading-none font-medium text-foreground shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]",
        className,
      )}
      {...props}
    >
      <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 shrink-0 text-muted-foreground">
        <path d="m3.5 3.5 3.25 9 1.4-3.85 3.85-1.4Z M8.9 8.9l3.6 3.6" />
      </svg>
      <span className="min-w-0 truncate">{children}</span>
    </ApprovalTarget>
  )
}

function ApprovalDetailsApproval({ className, ...props }: React.ComponentProps<typeof ApprovalDetails>) {
  return <ApprovalDetails className={withClassApproval("min-w-0 text-[12.5px] text-muted-foreground", className)} {...props} />
}

/* The risk as a small badge; destructive at high risk. */
function ApprovalRiskApproval({ className, children, ...props }: React.ComponentProps<typeof ApprovalRiskPrimitivesApproval>) {
  return (
    <ApprovalRiskPrimitivesApproval className={withClassApproval("inline-flex", className)} {...props}>
      {(state) => (
        <BadgeBadge variant={state.risk === "high" ? "destructive" : "outline"} className="[--badge-ink:var(--approval-accent)]">
          {typeof children === "function" ? children(state) : (children ?? riskWords[state.risk])}
        </BadgeBadge>
      )}
    </ApprovalRiskPrimitivesApproval>
  )
}

/* "Approved · 2s ago" in the payoff green, or "Denied" in muted ink. */
function ApprovalSummaryApproval({ className, ...props }: React.ComponentProps<typeof ApprovalSummary>) {
  return (
    <ApprovalSummary
      className={withClassApproval(
        cn(
          "flex h-5 items-center gap-1 text-[12.5px] leading-none font-medium whitespace-nowrap [&_[data-slot=approval-mark]]:size-3.5",
          "data-[status=approved]:text-[color:var(--approval-success,color-mix(in_oklch,oklch(0.62_0.16_150)_85%,var(--foreground)))] dark:data-[status=approved]:text-[color:var(--approval-success,oklch(0.62_0.16_150))]",
          "data-[status=denied]:text-muted-foreground [&_[data-slot=approval-ago]]:font-normal [&_[data-slot=approval-ago]]:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The body: details and buttons. Closes once the card is answered. */
const ApprovalBodyApproval = ApprovalBody

/* The footer band: "Always allow" on the left, Deny and Approve on the right. With `askReason` on
   the card, Deny first opens a field for the reason. Hidden from agents (from the core). */
function ApprovalActionsApproval({
  className,
  allowAlways = false,
  autoFocus = false,
  leadingAction,
  ...props
}: Omit<React.ComponentProps<typeof ApprovalActions>, "autoFocus"> & { allowAlways?: boolean; autoFocus?: boolean | "deny"; leadingAction?: React.ReactNode }) {
  const { api } = useApproval()
  const approveRef = React.useRef<HTMLButtonElement>(null)
  const denyRef = React.useRef<HTMLButtonElement>(null)
  const reasonRef = React.useRef<HTMLTextAreaElement>(null)
  const id = React.useId()
  return (
    <ApprovalActions
      className={withClassApproval(
        cn(
          "flex flex-col border-t border-border/70 bg-[color-mix(in_oklab,var(--muted)_45%,transparent)] px-[var(--approval-pad)] py-2.5",
          "dark:bg-[color-mix(in_oklab,var(--muted)_30%,transparent)]",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <ActionsContent
          state={state}
          api={api}
          allowAlways={allowAlways}
          autoFocus={autoFocus}
          leadingAction={leadingAction}
          refs={{ approveRef, denyRef, reasonRef }}
          id={id}
        />
      )}
    </ApprovalActions>
  )
}

type ActionsState = { stage: "ask" | "reason"; risk: ApprovalRisk; always: boolean; reason: string; status: ApprovalStatus }

function ActionsContent({
  state,
  api,
  allowAlways,
  autoFocus,
  leadingAction,
  refs,
  id,
}: {
  state: ActionsState
  api: ReturnType<typeof useApproval>["api"]
  allowAlways: boolean
  autoFocus: boolean | "deny"
  leadingAction?: React.ReactNode
  refs: { approveRef: React.RefObject<HTMLButtonElement | null>; denyRef: React.RefObject<HTMLButtonElement | null>; reasonRef: React.RefObject<HTMLTextAreaElement | null> }
  id: string
}) {
  const high = state.risk === "high"
  const asking = state.stage === "reason"
  /* The default button takes focus when the card arrives (if asked), and the reason field when it opens. */
  React.useEffect(() => {
    if (autoFocus && state.status === "pending") (autoFocus === "deny" || high ? refs.denyRef : refs.approveRef).current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  React.useEffect(() => {
    if (asking) refs.reasonRef.current?.focus({ preventScroll: true })
  }, [asking, refs.reasonRef])
  return (
    <>
      <ApprovalReveal open={asking}>
        <div className="pt-0.5 pb-2.5">
          <TextareaTextarea
            ref={refs.reasonRef}
            aria-label="Why not? (optional)"
            placeholder="Why not? (optional)"
            value={state.reason}
            onValueChange={(value) => api.setReason(value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) api.deny()
              if (e.key === "Escape") api.back()
            }}
            className="min-h-[60px]"
          />
        </div>
      </ApprovalReveal>
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        {leadingAction}
        {allowAlways && !asking && (
          <label htmlFor={`${id}-always`} className="me-auto flex min-w-0 cursor-pointer items-center gap-2 text-[12.5px] leading-none text-muted-foreground select-none hover:text-foreground">
            <CheckboxCheckbox id={`${id}-always`} checked={state.always} onCheckedChange={(checked) => api.setAlways(checked === true)} className="[--checkbox-size:16px] [--checkbox-radius:4.5px]" />
            Always allow this action
          </label>
        )}
        <div className="ms-auto flex shrink-0 items-center gap-2">
          {asking ? (
            <>
              <Button size="sm" variant="ghost" onClick={() => api.back()}>
                Back
              </Button>
              <Button size="sm" variant="destructive" onClick={(e) => api.deny(undefined, e.nativeEvent)}>
                Deny
              </Button>
            </>
          ) : (
            <>
              <Button ref={refs.denyRef} size="sm" data-action="deny" onClick={(e) => api.pressDeny(e.nativeEvent)}>
                Deny
              </Button>
              <Button
                ref={refs.approveRef}
                size="sm"
                data-action="approve"
                variant={high ? "destructive" : "primary"}
                onClick={(e) => api.approve(e.nativeEvent)}
              >
                Approve
              </Button>
            </>
          )}
        </div>
      </div>
    </>
  )
}

export { ApprovalApproval, ApprovalActionsApproval, ApprovalBodyApproval, ApprovalDescriptionApproval, ApprovalDetailsApproval, ApprovalIconApproval, ApprovalRiskApproval, ApprovalSummaryApproval, ApprovalTargetApproval, ApprovalTitleApproval }

const takeOver = "inline-flex h-8 shrink-0 items-center rounded-[9px] border border-border bg-background px-2.5 text-[12px] font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-50"
const approvalTakeOver = "inline-flex h-8 shrink-0 items-center rounded-md px-2.5 text-[12px] font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
const approvalCard = "pointer-events-auto w-full max-w-[344px] [&_[data-slot=approval-title]]:whitespace-normal [&_[data-slot=approval-title]]:[overflow-wrap:anywhere]"
const statusText = "min-w-0 wrap-anywhere text-[12px] leading-snug text-muted-foreground"
const modalStatus = "mt-3 flex min-w-0 items-center justify-between gap-2 border-t border-border pt-2"

export type AgentPointerProps = Omit<React.ComponentProps<typeof AgentPointerRoot>, "children" | "pointerController"> & SpeedProps & {
  /** A controller created with createAgentPointer. */
  controller: AgentPointerController
}

/** Agent status, decorative pointer, and the person's controls. */
export function AgentPointer({ controller, speed, className, style, ...props }: AgentPointerProps) {
  const rootStyle = useSpeedStyle(withSpeed(style, speed))
  return (
    <AgentPointerRoot
      {...props}
      pointerController={controller}
      style={rootStyle}
      className={typeof className === "function" ? (state) => cn("flex min-w-0 items-center gap-2", className(state)) : cn("flex min-w-0 items-center gap-2", className)}
    >
      {(state) => {
        // The layer can move into a native modal. Carry the local CSS variables along with it.
        const styled = typeof rootStyle === "function" ? rootStyle(state) : rootStyle
        const layerStyle = styled && Object.fromEntries(Object.entries(styled).filter(([key]) => key.startsWith("--")))
        const control = (className: string) => (
          <AgentPointerTakeOver className={className}>{({ text }) => text}</AgentPointerTakeOver>
        )
        const approval = state.request && (
          <ApprovalApproval key={state.request.id} request={state.request} autoFocus="deny" className={approvalCard}
            leadingAction={state.canTakeOver && control(approvalTakeOver)} />
        )
        const overlay = state.active && state.frame && (
          <AgentPointerOverlay className={agentPointerMotion.overlay} style={layerStyle}>
            {state.frame && (
              <>
                <AgentPointerHighlight className={cn(agentPointerMotion.ring, "rounded-[9px] outline-solid outline-[length:var(--agent-pointer-ring,2px)] outline-[color:var(--agent-pointer-accent,var(--primary))]")} />
                <AgentPointerCursor className={agentPointerMotion.cursor}>
                  {({ label }) => (
                    <>
                      <span className={cn(agentPointerMotion.ripple, "size-8 rounded-full border-2 border-[color:var(--agent-pointer-accent,var(--primary))]")} />
                      <svg viewBox="0 0 24 24" className="block size-[var(--agent-pointer-size,25px)] overflow-visible drop-shadow-sm" fill="var(--agent-pointer-accent,var(--primary))" stroke="var(--background)" strokeWidth="1.35" focusable="false">
                        <path d="M3 2.5 20 10l-7.6 2.2-3.8 7.3L3 2.5Z" strokeLinejoin="round" />
                      </svg>
                      <span className="absolute start-5 top-[15px] max-w-[min(12rem,50vw)] truncate rounded-[var(--agent-pointer-radius,6px)] bg-[var(--agent-pointer-accent,var(--primary))] px-2 py-1 text-[length:var(--agent-pointer-font,12px)] leading-none font-semibold text-[color:var(--agent-pointer-ink,var(--primary-foreground))] shadow-sm group-data-flip/pointer:start-auto group-data-flip/pointer:end-2">{label}</span>
                    </>
                  )}
                </AgentPointerCursor>
                {state.preview && state.previewAt && (
                  <AgentPointerPreview className={cn(agentPointerMotion.preview, "rounded-[var(--agent-pointer-radius,6px)] bg-[var(--agent-pointer-preview,var(--popover))] px-2 py-1 text-[12px] text-[color:var(--agent-pointer-preview-ink,var(--popover-foreground))] shadow-md ring-1 ring-border")}>
                    {({ preview }) => <span className={agentPointerMotion.reveal}>{preview}</span>}
                  </AgentPointerPreview>
                )}
              </>
            )}
            {approval && state.panel && (
              <AgentPointerPanel className={agentPointerMotion.panel}>{approval}</AgentPointerPanel>
            )}
          </AgentPointerOverlay>
        )
        return (
          <>
            <style href="kf-agent-pointer" precedence="default">{agentPointerKeyframes}</style>
            <div className={cn("flex min-w-0 flex-col gap-2", state.layer && "invisible")}>
              <div className="flex min-w-0 items-center gap-2">
                <AgentPointerStatus className={statusText}>{({ message }) => message}</AgentPointerStatus>
                {!state.layer && !state.request && (state.canTakeOver || state.held) && control(takeOver)}
              </div>
              {approval && !state.panel && !state.layer && <AgentPointerPanel>{approval}</AgentPointerPanel>}
            </div>
            {state.layer ? createPortal(
              <>
                <AgentPointerAnnouncement className="sr-only" />
                {approval
                  ? !state.panel && <AgentPointerPanel className="mt-3" style={layerStyle}>{approval}</AgentPointerPanel>
                  : (state.canTakeOver || state.held) && (
                    <AgentPointerPanel className={modalStatus} style={layerStyle}>
                      <AgentPointerStatus className={statusText}>{({ message }) => message}</AgentPointerStatus>
                      {control(takeOver)}
                    </AgentPointerPanel>
                  )}
              </>,
              state.layer,
            ) : <AgentPointerAnnouncement className="sr-only" />}
            {state.layer && overlay ? createPortal(overlay, state.layer) : overlay}
          </>
        )
      }}
    </AgentPointerRoot>
  )
}

export default AgentPointer
