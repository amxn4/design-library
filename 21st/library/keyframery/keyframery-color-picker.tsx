"use client"

import { ColorPicker as ColorPickerRoot, ColorPickerArea as ColorPickerAreaPartColorPicker, ColorPickerAreaCanvas as ColorPickerAreaCanvasPart, ColorPickerAreaThumb as ColorPickerAreaThumbPartColorPicker, ColorPickerChannelInput as ColorPickerChannelInputPart, ColorPickerEyeDropper as ColorPickerEyeDropperPartColorPicker, ColorPickerInput as ColorPickerInputPart, ColorPickerSlider as ColorPickerSliderPartColorPicker, ColorPickerSliderThumb as ColorPickerSliderThumbPartColorPicker, ColorPickerSwatch as ColorPickerSwatchPart, ColorPickerSwatchItem as ColorPickerSwatchItemPartColorPicker, ColorPickerSwatches as ColorPickerSwatchesPart, createColorPickerController } from "@ui-sdk/react/color-picker"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Popover as PopoverRoot, PopoverContent as PopoverContentPart, PopoverTrigger as PopoverTriggerPart } from "@ui-sdk/react/popover"

// ---- inlined from src/components/primitives/color-picker.tsx ----
/* Animated drop-in for `@ui-sdk/react/color-picker`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours.

   - Area and slider thumbs: grow with a pop while grabbed, whether you press the thumbColorPicker or the track.
   - Swatch items: the chosen one pops (scale 0.7 to 1 on `ease-pop`), so its ring opens with a bounce.
   - Extra helpers for a picker in a popup: ColorPickerPopoverColorPicker, ColorPickerTriggerColorPicker (Press) and
     ColorPickerContentColorPicker (Unfold), built on `@ui-sdk/react/popover`.
   The grow, press and pop sizes and the popup's extra shrink and blur scale with --kf-flourish; at 0
   only the feedback is left (colour, the popup's fade and small scale, the chevron turning). */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassColorPicker<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/color-picker"

const popKeyframes = "@keyframes kf-pop{from{scale:.7}to{scale:1}}"

const thumbColorPicker =
  "transition-[scale,box-shadow] duration-[calc(320ms*var(--kf-speed,1))] ease-pop hover:scale-[calc(1+0.1*var(--kf-flourish,1))] active:scale-[calc(1+0.35*var(--kf-flourish,1))] motion-reduce:transition-none!"

function ColorPickerAreaColorPicker({ className, ...props }: React.ComponentProps<typeof ColorPickerAreaPartColorPicker>) {
  return <ColorPickerAreaPartColorPicker className={withClassColorPicker("group/kf-track", className)} {...props} />
}

function ColorPickerSliderColorPicker({ className, ...props }: React.ComponentProps<typeof ColorPickerSliderPartColorPicker>) {
  return <ColorPickerSliderPartColorPicker className={withClassColorPicker("group/kf-track", className)} {...props} />
}

function ColorPickerAreaThumbColorPicker({ className, ...props }: React.ComponentProps<typeof ColorPickerAreaThumbPartColorPicker>) {
  return (
    <ColorPickerAreaThumbPartColorPicker
      className={withClassColorPicker(
        cn(
          thumbColorPicker, "group-active/kf-track:scale-[calc(1+0.35*var(--kf-flourish,1))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ColorPickerSliderThumbColorPicker({ className, ...props }: React.ComponentProps<typeof ColorPickerSliderThumbPartColorPicker>) {
  return (
    <ColorPickerSliderThumbPartColorPicker
      className={withClassColorPicker(
        cn(
          thumbColorPicker, "group-active/kf-track:scale-[calc(1+0.35*var(--kf-flourish,1))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ColorPickerSwatchItemColorPicker({ className, ...props }: React.ComponentProps<typeof ColorPickerSwatchItemPartColorPicker>) {
  return (
    <>
      <style href="kf-pop" precedence="default">
        {popKeyframes}
      </style>
      <ColorPickerSwatchItemPartColorPicker
        className={withClassColorPicker(
          cn(
            "transition-[scale,box-shadow] duration-[calc(260ms*var(--kf-speed,1))] ease-pop hover:scale-[calc(1+0.1*var(--kf-flourish,1))] active:scale-[calc(1-0.1*var(--kf-flourish,1))]",
            "data-selected:animate-[kf-pop_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)] data-selected:hover:scale-100",
            "motion-reduce:transition-none! motion-reduce:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function ColorPickerEyeDropperColorPicker({ className, ...props }: React.ComponentProps<typeof ColorPickerEyeDropperPartColorPicker>) {
  return (
    <ColorPickerEyeDropperPartColorPicker
      className={withClassColorPicker("transition-[scale,background-color] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.04*var(--kf-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

/* Helpers for a picker that opens from a swatch. Put the popover inside the ColorPicker. */
function ColorPickerPopoverColorPicker(props: React.ComponentProps<typeof PopoverRoot>) {
  return <PopoverRoot {...props} />
}

function ColorPickerTriggerColorPicker({ className, ...props }: React.ComponentProps<typeof PopoverTriggerPart>) {
  return (
    <PopoverTriggerPart
      className={withClassColorPicker(
        cn(
          "transition-[scale,background-color] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.04*var(--kf-flourish,1))] motion-reduce:transition-none!",
          "[&>svg]:transition-[rotate] [&>svg]:duration-[calc(420ms*var(--kf-speed,1))] [&>svg]:ease-spring data-open:[&>svg]:rotate-180 motion-reduce:[&>svg]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Unfold: from the swatch, scale 0.86 with a 6px blur and 8px toward it, on a spring. The shrink past
   0.95 and the blur scale with --kf-flourish. */
function ColorPickerContentColorPicker({ className, ...props }: React.ComponentProps<typeof PopoverContentPart>) {
  return (
    <PopoverContentPart
      className={withClassColorPicker(
        cn(
          "origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(380ms*var(--kf-speed,1))] ease-spring",
          "data-starting-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
          "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2",
          "data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2",
          "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--kf-flourish,1))] data-ending-style:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { ColorPickerAreaColorPicker, ColorPickerAreaThumbColorPicker, ColorPickerContentColorPicker, ColorPickerEyeDropperColorPicker, ColorPickerPopoverColorPicker, ColorPickerSliderColorPicker, ColorPickerSliderThumbColorPicker, ColorPickerSwatchItemColorPicker, ColorPickerTriggerColorPicker };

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
   --color-picker-face: Fields, keys and popup surface (default: --background / --accent (dark keys) / --popover).
   --color-picker-ink: Field, key and popup text (default: --foreground / --popover-foreground).
   --color-picker-gap: Picker part spacing (default: 0.75rem).
   --color-picker-width: Popup width (default: 16rem).
   --color-picker-radius: Popup corners (default: 14px).
   --color-picker-area-height: Colour area height (default: 9rem).
   --color-picker-thumb-size: Area and slider thumbs (default: 18px).
 */

/* Styled color picker: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* A hairline inside anything filled with the colour, so white and black still have an edge. */
const colorEdge =
  "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]"

/* Transparent colours sit on a quiet checkerboard. */
const checker =
  "[background:linear-gradient(var(--color-picker-color),var(--color-picker-color)),repeating-conic-gradient(var(--muted)_0_25%,var(--background)_0_50%)_0_0/8px_8px]"

/* Thumbs are small keys filled with the colour: a white collar, a hairline and a soft drop. */
const thumb = cn(
  "absolute size-[var(--color-picker-thumb-size,18px)] -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full bg-(--color-picker-color) outline-none",
  "shadow-[0_0_0_2.5px_rgb(255_255_255),0_0_0_3.5px_rgb(0_0_0/0.12),0_2px_6px_rgb(0_0_0/0.3)]",
  "dark:shadow-[0_0_0_2.5px_rgb(255_255_255),0_0_0_3.5px_rgb(0_0_0/0.5),0_2px_8px_rgb(0_0_0/0.6)]",
  "active:cursor-grabbing",
  "focus-visible:shadow-[0_0_0_2.5px_rgb(255_255_255),0_0_0_4.5px_var(--ring),0_2px_6px_rgb(0_0_0/0.3)]",
  "data-disabled:cursor-not-allowed data-readonly:cursor-default",
)

const fieldLook =
  "rounded-[9px] bg-[var(--color-picker-face,var(--background))] text-[13px] text-[color:var(--color-picker-ink,var(--foreground))] outline-none " +
  "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)] " +
  "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)] " +
  "transition-[box-shadow] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none! " +
  "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)] " +
  "focus-visible:ring-[3px] focus-visible:ring-ring/25 focus-visible:[--field-line:var(--ring)] dark:focus-visible:[--field-line:var(--ring)] " +
  "aria-invalid:ring-destructive/25 aria-invalid:[--field-line:var(--destructive)] " +
  "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:text-muted-foreground data-readonly:bg-muted/50"

function ColorPicker({ speed, className, ...props }: React.ComponentProps<typeof ColorPickerRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ColorPickerRoot
        className={withClass("flex flex-col gap-[var(--color-picker-gap,0.75rem)] data-disabled:opacity-60", className)}
        {...props}
      />
    </Speed>
  )
}

/* The area is a well painted with the colour's two channels. */
function ColorPickerArea({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerAreaPart>) {
  return (
    <ColorPickerAreaPart
      className={withClass(
        cn(
          "relative isolate h-[var(--color-picker-area-height,9rem)] w-full shrink-0 touch-none rounded-[10px] [background:var(--color-area-background)] select-none",
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_1px_2px_rgb(0_0_0/0.12),inset_0_0_0_1px_rgb(0_0_0/0.08)] dark:after:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.06)]",
          "data-disabled:cursor-not-allowed",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ColorPickerAreaCanvas({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerAreaCanvasPart>) {
  return (
    <ColorPickerAreaCanvasPart
      className={withClass("absolute inset-0 -z-10 size-full rounded-[inherit]", className)}
      {...props}
    />
  )
}

function ColorPickerAreaThumb({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerAreaThumbPart>) {
  return <ColorPickerAreaThumbPart className={withClass(
    cn(
      thumb, "z-10",
    ),
    className,
  )} {...props} />
}

/* A slider is a pill-shaped well drawn with its channel's gradient. */
function ColorPickerSlider({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSliderPart>) {
  return (
    <ColorPickerSliderPart
      className={withClass(
        cn(
          "relative isolate shrink-0 touch-none rounded-full select-none",
          "data-[orientation=horizontal]:h-3 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-36 data-[orientation=vertical]:w-3",
          "[background:var(--color-slider-background)]",
          "data-[channel=alpha]:[background:var(--color-slider-background),repeating-conic-gradient(var(--muted)_0_25%,var(--background)_0_50%)_0_0/8px_8px]",
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_1px_2px_rgb(0_0_0/0.12),inset_0_0_0_1px_rgb(0_0_0/0.08)] dark:after:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.06)]",
          "data-disabled:cursor-not-allowed",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ColorPickerSliderThumb({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSliderThumbPart>) {
  return (
    <ColorPickerSliderThumbPart
      className={withClass(
        cn(
          thumb,
          "z-10 data-[orientation=horizontal]:top-1/2 data-[orientation=vertical]:left-1/2",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The current colour, on a checkerboard so transparency reads. */
function ColorPickerSwatch({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSwatchPart>) {
  return (
    <ColorPickerSwatchPart
      className={withClass(
        cn(
          "relative size-8 shrink-0 rounded-[8px]", checker, colorEdge,
        ),
        className,
      )}
      {...props}
    />
  )
}

function ColorPickerInput({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerInputPart>) {
  return (
    <ColorPickerInputPart
      className={withClass(
        cn(
          fieldLook, "h-8 w-full min-w-0 px-2.5 tabular-nums",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ColorPickerChannelInput({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerChannelInputPart>) {
  return (
    <ColorPickerChannelInputPart
      className={withClass(
        cn(
          fieldLook, "h-8 w-full min-w-0 px-2 text-center tabular-nums",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ColorPickerEyeDropper({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ColorPickerEyeDropperPart>) {
  return (
    <ColorPickerEyeDropperPart
      className={withClass(
        cn(
          "grid size-8 shrink-0 cursor-pointer place-items-center rounded-[9px] bg-[var(--color-picker-face,var(--background))] text-[color:var(--color-picker-ink,var(--foreground))] outline-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
          "dark:bg-[var(--color-picker-face,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
          "hover:bg-[var(--color-picker-face,var(--accent))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
          "data-disabled:pointer-events-none data-disabled:opacity-40 data-unsupported:hidden",
          "[&_svg]:size-4",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9.5 4.5 2 2M3 13l1-3 6.25-6.25a1.4 1.4 0 0 1 2 2L6 12z" />
        </svg>
      )}
    </ColorPickerEyeDropperPart>
  )
}

function ColorPickerSwatches({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSwatchesPart>) {
  return (
    <ColorPickerSwatchesPart
      className={withClass("flex flex-wrap items-center gap-2 p-0.5", className)}
      {...props}
    />
  )
}

/* A preset. When it is the value, a ring in its own colour opens around it. */
function ColorPickerSwatchItem({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSwatchItemPart>) {
  return (
    <ColorPickerSwatchItemPart
      className={withClass(
        cn(
          "relative size-6 shrink-0 cursor-pointer rounded-full bg-(--color-picker-color) outline-none",
          "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1),0_0_0_0_var(--color-picker-face,var(--popover)),0_0_0_0_var(--color-picker-color)]",
          "dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),0_0_0_0_var(--color-picker-face,var(--popover)),0_0_0_0_var(--color-picker-color)]",
          "data-selected:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1),0_0_0_2px_var(--color-picker-face,var(--popover)),0_0_0_3.5px_var(--color-picker-color)]",
          "dark:data-selected:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),0_0_0_2px_var(--color-picker-face,var(--popover)),0_0_0_3.5px_var(--color-picker-color)]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-[5px] focus-visible:ring-offset-popover",
          "data-disabled:pointer-events-none data-disabled:opacity-40 data-readonly:cursor-default",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* With a popover inside the picker, a swatch button opens the parts in a sheet. */
function ColorPickerPopover({ speed, ...props }: React.ComponentProps<typeof ColorPickerPopoverPart> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ColorPickerPopoverPart {...props} />
    </Speed>
  )
}

function ColorPickerTrigger({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerTriggerPart>) {
  return (
    <ColorPickerTriggerPart
      className={withClass(
        cn(
          "inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--color-picker-face,var(--background))] pr-3 pl-1.5 text-[13px] leading-none font-medium text-[color:var(--color-picker-ink,var(--foreground))] outline-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
          "dark:bg-[var(--color-picker-face,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          "*:data-[slot=color-picker-swatch]:size-6 *:data-[slot=color-picker-swatch]:rounded-[6px]",
          "[&>svg]:size-4 [&>svg]:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ColorPickerContent({
  className,
  sideOffset = 8,
  style,
  ...props
}: React.ComponentProps<typeof ColorPickerContentPart>) {
  return (
    <ColorPickerContentPart
      sideOffset={sideOffset}
      className={withClass(
        cn(
          "flex w-[var(--color-picker-width,16rem)] flex-col gap-[var(--color-picker-gap,0.75rem)] rounded-[var(--color-picker-radius,14px)] bg-[var(--color-picker-face,var(--popover))] p-3 text-[color:var(--color-picker-ink,var(--popover-foreground))] outline-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
          "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
        ),
        className,
      )}
      {...props} style={useSpeedStyle(style)}
    />
  )
}

export { ColorPicker, ColorPickerArea, ColorPickerAreaCanvas, ColorPickerAreaThumb, ColorPickerChannelInput, ColorPickerContent, ColorPickerEyeDropper, ColorPickerInput, ColorPickerPopover, ColorPickerSlider, ColorPickerSliderThumb, ColorPickerSwatch, ColorPickerSwatches, ColorPickerSwatchItem, ColorPickerTrigger, createColorPickerController };

const ColorPickerAreaPart = ColorPickerAreaColorPicker
const ColorPickerAreaThumbPart = ColorPickerAreaThumbColorPicker
const ColorPickerContentPart = ColorPickerContentColorPicker
const ColorPickerEyeDropperPart = ColorPickerEyeDropperColorPicker
const ColorPickerPopoverPart = ColorPickerPopoverColorPicker
const ColorPickerSliderPart = ColorPickerSliderColorPicker
const ColorPickerSliderThumbPart = ColorPickerSliderThumbColorPicker
const ColorPickerSwatchItemPart = ColorPickerSwatchItemColorPicker
const ColorPickerTriggerPart = ColorPickerTriggerColorPicker

export default ColorPicker
