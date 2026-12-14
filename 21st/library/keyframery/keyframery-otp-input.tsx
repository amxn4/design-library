"use client"

import * as React from "react"
import { OTPInput as OTPInputRoot, OTPInputGroup as OTPInputGroupPart, OTPInputSeparator as OTPInputSeparatorPart, OTPInputSlot as OTPInputSlotPart, createOTPInputController } from "@ui-sdk/react/otp-input"
import { cn, cn as cnOtpInput } from "@/lib/utils"

// ---- inlined from src/components/primitives/otp-input.tsx ----
/* Animated drop-in for `@ui-sdk/react/otp-input`: same parts, same props. Swap the import and keep
   your code. This file adds motion only. Colours, radii, shadows and spacing stay yours. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassOtpInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cnOtpInput(base, className(state)) : cnOtpInput(base, className)
}

export * from "@ui-sdk/react/otp-input"

const keyframes =
  "@keyframes kf-otp-wave{0%{translate:0 0;scale:1}35%{translate:0 -5px;scale:1.07}100%{translate:0 0;scale:1}}"

/* Glide: one ring, drawn by the root, glides from slot to slot under CSS anchors instead of
   each slot lighting up. Its default look is neutral and follows the text colour; restyle it
   with `before:` classes (radius, shadow). It fades out when the input loses focus. Its grow-in
   scales with --kf-flourish; the glide and the fade stay. */
function OTPInputOtpInput({ className, ...props }: React.ComponentProps<typeof OTPInputRoot>) {
  return (
    <>
      <style href="kf-otp-wave" precedence="default">
        {keyframes}
      </style>
      <OTPInputRoot
        className={withClassOtpInput(
          cnOtpInput(
            "group/kf-otp isolate [anchor-scope:--kf-otp]",
            "before:pointer-events-none before:absolute before:z-10 before:[position-anchor:--kf-otp]",
            "before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
            "before:rounded-[10px] before:shadow-[0_0_0_2px_color-mix(in_oklch,currentColor_40%,transparent)]",
            "before:scale-[calc(1-0.25*var(--kf-flourish,1))] before:opacity-0 has-data-active:before:scale-100 has-data-active:before:opacity-100",
            "before:[transition:top_calc(340ms*var(--kf-speed,1))_var(--ease-spring),right_calc(340ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(340ms*var(--kf-speed,1))_var(--ease-spring),left_calc(340ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(360ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
            "motion-reduce:before:[transition:none]!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

/* Each typed character rises 12px into place from half size on `ease-pop`. When the code is
   complete, the slots pulse once, left to right. The rise, the blur and the wave scale with
   --kf-flourish; at 0 a character fades in and the wave doesn't play. */
function OTPInputSlotOtpInput({
  className,
  children,
  index,
  style,
  ...props
}: React.ComponentProps<typeof OTPInputSlotPart>) {
  const order = { "--kf-i": index } as React.CSSProperties
  return (
    <OTPInputSlotPart
      index={index}
      style={typeof style === "function" ? (state) => ({ ...order, ...style(state) }) : { ...order, ...style }}
      className={withClassOtpInput(
        cnOtpInput(
          "data-active:[anchor-name:--kf-otp]",
          "group-data-complete/kf-otp:animate-[kf-otp-wave_calc(560ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(var(--kf-i)*calc(60ms*var(--kf-speed,1))*var(--kf-flourish,1))_both]",
          "motion-reduce:animate-none!",
        ),
        className,
      )}
      {...props}
    >
      {children ??
        ((state) =>
          state.char ? (
            <span
              key={state.char}
              className={cnOtpInput(
                "inline-block [transition:translate_calc(460ms*var(--kf-speed,1))_var(--ease-pop),scale_calc(460ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(220ms*var(--kf-speed,1))_var(--ease-house),filter_calc(260ms*var(--kf-speed,1))_var(--ease-house)]",
                "starting:translate-y-[calc(0.75rem*var(--kf-flourish,1))] starting:scale-[calc(1-0.5*var(--kf-flourish,1))] starting:opacity-0 starting:blur-[calc(3px*var(--kf-flourish,1))] motion-reduce:[transition:none]!",
              )}
            >
              {state.char}
            </span>
          ) : null)}
    </OTPInputSlotPart>
  )
}

export { OTPInputOtpInput, OTPInputSlotOtpInput };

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

const OTPInputPrimitive = OTPInputOtpInput
const OTPInputSlotPrimitive = OTPInputSlotOtpInput

/* Theming (inherited; each default preserves the original light/dark appearance):
   --otp-input-surface: Resting slots (default: --muted)
   --otp-input-active: Active slot (default: --background)
   --otp-input-ink: Digits (default: --foreground)
   --otp-input-focus: Gliding focus ring (default: --ring)
   --otp-input-invalid: Invalid ring and tint (default: --destructive)
   --otp-input-width: Slot width (default: 2.5rem)
   --otp-input-height: Slot height (default: 2.75rem)
   --otp-input-radius: Slot and focus corners (default: 10px)
*/

/* Styled OTP input: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* One invisible native input spans the root and takes every key, paste and autofill.
   The slots only draw it. The focus ring is the primitive's gliding ring, given the
   field's ring look here; it turns destructive while the code is invalid. */
function OTPInput({ speed, className, ...props }: React.ComponentProps<typeof OTPInputPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <OTPInputPrimitive
        className={withClass(
          cn(
            "group/otp flex w-fit items-center gap-2",
            "before:rounded-[var(--otp-input-radius,10px)] before:shadow-[0_0_0_1px_var(--otp-input-focus,var(--ring)),0_0_0_4px_color-mix(in_oklch,var(--otp-input-focus,var(--ring))_25%,transparent)]",
            "has-aria-invalid:before:shadow-[0_0_0_1px_var(--otp-input-invalid,var(--destructive)),0_0_0_4px_color-mix(in_oklch,var(--otp-input-invalid,var(--destructive))_20%,transparent)]",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function OTPInputGroup({ className, ...props }: React.ComponentProps<typeof OTPInputGroupPart>) {
  return <OTPInputGroupPart className={withClass("flex items-center gap-1.5", className)} {...props} />
}

/* Each slot is a small well; the active one brightens under the gliding ring, and an empty
   active slot shows a soft neutral caret. */
function OTPInputSlot({ className, ...props }: React.ComponentProps<typeof OTPInputSlotPrimitive>) {
  return (
    <OTPInputSlotPrimitive
      className={withClass(
        cn(
          "relative grid h-[var(--otp-input-height,2.75rem)] w-[var(--otp-input-width,2.5rem)] place-items-center rounded-[var(--otp-input-radius,10px)] bg-[var(--otp-input-surface,var(--muted))] text-[17px] leading-none font-semibold text-[color:var(--otp-input-ink,var(--foreground))] tabular-nums",
          "[--well-line:rgb(0_0_0/0.035)] dark:[--well-line:rgb(255_255_255/0.04)]",
          "shadow-[inset_0_1px_2px_rgb(0_0_0/0.07),inset_0_0_0_1px_var(--well-line)] dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5),inset_0_0_0_1px_var(--well-line)]",
          "transition-[box-shadow,background-color] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
          "group-hover/otp:[--well-line:rgb(0_0_0/0.09)] dark:group-hover/otp:[--well-line:rgb(255_255_255/0.09)]",
          "group-has-aria-invalid/otp:bg-[color-mix(in_oklab,var(--otp-input-invalid,var(--destructive))_6%,transparent)] group-has-aria-invalid/otp:[--well-line:var(--otp-input-invalid,var(--destructive))] dark:group-has-aria-invalid/otp:[--well-line:var(--otp-input-invalid,var(--destructive))]",
          "data-active:bg-[var(--otp-input-active,var(--background))] dark:data-active:bg-[var(--otp-input-active,var(--background))]",
          "data-disabled:bg-[var(--otp-input-surface,var(--muted))]",
          "after:pointer-events-none after:absolute after:top-1/2 after:left-1/2 after:h-[18px] after:w-[1.5px] after:-translate-1/2 after:rounded-full after:bg-foreground/45 after:opacity-0",
          "data-fake-caret:after:animate-pulse data-fake-caret:after:opacity-100 data-fake-caret:after:[animation-duration:1.2s] motion-reduce:after:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function OTPInputSeparator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof OTPInputSeparatorPart>) {
  return (
    <OTPInputSeparatorPart
      className={withClass("grid place-items-center text-muted-foreground/60 [&_svg]:size-3.5", className)}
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
          <path d="M5 8h6" />
        </svg>
      )}
    </OTPInputSeparatorPart>
  )
}

export { OTPInput, OTPInputGroup, OTPInputSeparator, OTPInputSlot, createOTPInputController };

export default Speed
