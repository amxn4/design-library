"use client"

import * as React from "react"
import { PasswordInput as PasswordInputRoot, PasswordInputControl as PasswordInputControlPart, PasswordInputToggle as PasswordInputTogglePart, createPasswordInputController } from "@ui-sdk/react/password-input"
import { cn, cn as cnPasswordInput } from "@/lib/utils"

// ---- inlined from src/components/primitives/password-input.tsx ----
/* Animated drop-in for `@ui-sdk/react/password-input`: same parts, same props. Swap the import and keep
   your code. This file adds motion only. Colours, radii, shadows and spacing stay yours. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPasswordInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cnPasswordInput(base, className(state)) : cnPasswordInput(base, className)
}

export * from "@ui-sdk/react/password-input"

const keyframes =
  "@keyframes kf-password-reveal{from{filter:blur(5px);opacity:.35;letter-spacing:.12em}to{filter:none;opacity:1;letter-spacing:normal}}"

/* The root is usually the field's box: its focus ring is the outline, which closes in from
   10px out on a spring, easing from its resting colour to its focus colour. Give it width and colour with `has-[input:focus-visible]:outline-…`.
   The 10px close-in scales with --kf-flourish; at 0 the ring fades in where it sits. */
function PasswordInputPasswordInput({ className, ...props }: React.ComponentProps<typeof PasswordInputRoot>) {
  return (
    <PasswordInputRoot
      className={withClassPasswordInput(
        cnPasswordInput(
          "outline-offset-[calc(10px*var(--kf-flourish,1))] has-[input:focus-visible]:outline-offset-0",
          "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] has-[input:focus-visible]:[transition:outline-offset_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-width_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-color_calc(700ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* When the password is revealed, the text comes into focus: a short blur-to-clear (scales with --kf-flourish). */
function PasswordInputControlPasswordInput({
  className,
  ...props
}: React.ComponentProps<typeof PasswordInputControlPart>) {
  return (
    <>
      <style href="kf-password-reveal" precedence="default">
        {keyframes}
      </style>
      <PasswordInputControlPart
        className={withClassPasswordInput("data-visible:animate-[kf-password-reveal_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)] motion-reduce:animate-none!", className)}
        {...props}
      />
    </>
  )
}

/* The toggle presses with a pop release. Whatever icon it shows pops in when it changes
   (render a different icon for each state, as the UI SDK examples do): it grows from 40%
   with a quarter turn on `ease-pop`. The press, the grow and the turn scale with --kf-flourish; the fade stays. */
function PasswordInputTogglePasswordInput({
  className,
  ...props
}: React.ComponentProps<typeof PasswordInputTogglePart>) {
  return (
    <PasswordInputTogglePart
      className={withClassPasswordInput(
        cnPasswordInput(
          "[transition:scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop),color_calc(150ms*var(--kf-speed,1)),background-color_calc(150ms*var(--kf-speed,1))] active:scale-[calc(1-0.14*var(--kf-flourish,1))]",
          "[&_svg]:[transition:scale_calc(440ms*var(--kf-speed,1))_var(--ease-pop),rotate_calc(440ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
          "[&_svg]:starting:scale-[calc(1-0.6*var(--kf-flourish,1))] [&_svg]:starting:-rotate-[calc(90deg*var(--kf-flourish,1))] [&_svg]:starting:opacity-0",
          "motion-reduce:[transition:none]! motion-reduce:[&_svg]:[transition:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { PasswordInputPasswordInput, PasswordInputControlPasswordInput, PasswordInputTogglePasswordInput };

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

const PasswordInputPrimitive = PasswordInputPasswordInput
const PasswordInputControlPrimitive = PasswordInputControlPasswordInput
const PasswordInputTogglePrimitive = PasswordInputTogglePasswordInput

/* Theming (inherited; each default preserves the original light/dark appearance):
   --password-input-surface: Field surface (default: --background)
   --password-input-ink: Password text (default: --foreground)
   --password-input-toggle: Eye toggle text (default: --muted-foreground; --foreground on hover/pressed)
   --password-input-focus: Focus ring and hairline (default: --ring)
   --password-input-invalid: Invalid ring and hairline (default: --destructive)
   --password-input-radius: Field corners (default: 10px)
   --password-input-height: Field height (default: 2.25rem)
*/

/* Styled password input: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The root is the field: the native input, a Caps Lock mark and the toggle sit inside one box.
   The hairline's colour is one variable, so hover, focus and invalid each change a single value. */
function PasswordInput({ speed, className, ...props }: React.ComponentProps<typeof PasswordInputPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <PasswordInputPrimitive
        className={withClass(
          cn(
            "group/password flex h-[var(--password-input-height,2.25rem)] w-full min-w-0 cursor-text items-center gap-1 rounded-[var(--password-input-radius,10px)] bg-[var(--password-input-surface,var(--background))] ps-3 pe-1 text-[13px] text-muted-foreground",
            "outline-0 outline-[color:var(--password-input-focus,var(--ring))]",
            "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)]",
            "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)]",
            "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]",
            "has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-[color:color-mix(in_oklab,var(--password-input-focus,var(--ring))_30%,transparent)] has-[input:focus-visible]:[--field-line:var(--password-input-focus,var(--ring))] dark:has-[input:focus-visible]:[--field-line:var(--password-input-focus,var(--ring))]",
            "has-aria-invalid:outline-[color:var(--password-input-invalid,var(--destructive))] has-aria-invalid:has-[input:focus-visible]:outline-[color:color-mix(in_oklab,var(--password-input-invalid,var(--destructive))_30%,transparent)] has-aria-invalid:[--field-line:var(--password-input-invalid,var(--destructive))] dark:has-aria-invalid:[--field-line:var(--password-input-invalid,var(--destructive))]",
            "data-readonly:bg-muted/50",
            "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function PasswordInputControl({
  className,
  ...props
}: React.ComponentProps<typeof PasswordInputControlPrimitive>) {
  return (
    <PasswordInputControlPrimitive
      className={withClass(
        cn(
          "h-full min-w-0 flex-1 bg-transparent text-[13px] text-[color:var(--password-input-ink,var(--foreground))] outline-none select-text placeholder:text-muted-foreground/70",
          "data-disabled:cursor-not-allowed data-disabled:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    />
  )
}

const icon = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.5",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

function EyeIcon() {
  return (
    <svg {...icon} className="size-4">
      <path d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8Z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg {...icon} className="size-4">
      <path d="M6.6 3.9A6 6 0 0 1 8 3.75C12 3.75 14.25 8 14.25 8a11 11 0 0 1-1.7 2.3M4.3 4.9C2.6 6 1.75 8 1.75 8S4 12.25 8 12.25a6 6 0 0 0 2.9-.75" />
      <path d="M6.6 6.6a2 2 0 0 0 2.8 2.8" />
      <path d="m2.5 2.5 11 11" />
    </svg>
  )
}

/* One icon per state, so the primitive pops each one in as it changes. */
function PasswordInputToggle({
  className,
  children,
  ...props
}: React.ComponentProps<typeof PasswordInputTogglePrimitive>) {
  return (
    <PasswordInputTogglePrimitive
      className={withClass(
        cn(
          "grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-[color:var(--password-input-toggle,var(--muted-foreground))] outline-none",
          "hover:bg-foreground/[0.06] hover:text-[color:var(--password-input-toggle,var(--foreground))] aria-pressed:text-[color:var(--password-input-toggle,var(--foreground))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg]:shrink-0",
        ),
        className,
      )}
      {...props}
    >
      {children ?? ((state) => (state.visible ? <EyeOffIcon /> : <EyeIcon />))}
    </PasswordInputTogglePrimitive>
  )
}

/* Place inside PasswordInput, before the toggle. It is out of the page until Caps Lock
   is on while the field has focus, then it pops in from its starting style. All but a 0.95 start of
   the pop scales with --kf-flourish. */
function PasswordInputCapsLock({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="password-input-caps-lock"
      title="Caps Lock is on"
      className={cn(
        "hidden size-5 shrink-0 place-items-center rounded-[6px] bg-muted text-foreground",
        "group-data-capslock/password:grid",
        "[transition:opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house),scale_calc(380ms*var(--kf-speed,1))_var(--ease-pop),display_calc(380ms*var(--kf-speed,1))] transition-discrete",
        "starting:scale-[calc(0.95-0.45*var(--kf-flourish,1))] starting:opacity-0 motion-reduce:transition-none!",
        className,
      )}
      {...props}
    >
      <svg {...icon} className="size-3.5">
        <path d="M8 2.75 3.25 8h2.5v2.25h4.5V8h2.5L8 2.75Z" />
        <path d="M5.75 13h4.5" />
      </svg>
      <span className="sr-only">Caps Lock is on</span>
    </span>
  )
}

export { PasswordInput, PasswordInputCapsLock, PasswordInputControl, PasswordInputToggle, createPasswordInputController };

export default PasswordInput
