"use client"

import * as React from "react"
import { ImageCropper as ImageCropperPart, ImageCropperFlip as ImageCropperFlipPart, ImageCropperGrid as ImageCropperGridPart, ImageCropperHandle as ImageCropperHandlePart, ImageCropperImage as ImageCropperImagePart, ImageCropperRotate as ImageCropperRotatePart, ImageCropperSelection as ImageCropperSelectionPart, ImageCropperViewport as ImageCropperViewportPrimitive, ImageCropperZoom as ImageCropperZoomPrimitive } from "@ui-sdk/react/image-cropper"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/image-cropper.tsx ----
/* Animated drop-in for `@ui-sdk/react/image-cropper`: same parts, same props. Swap the import and keep
   your code. This file adds motion only. Colours, radii, shadows and spacing stay yours. */


export * from "@ui-sdk/react/image-cropper"

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassImageCropper<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Press: buttons give under the finger and spring back on release. Scales with --kf-flourish. */
const press =
  "transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop not-disabled:active:scale-[calc(1-0.04*var(--kf-flourish,1))] motion-reduce:transition-none!"

/* The root names a group so the image can tell when a drag is under way. */
function ImageCropperImageCropper({ className, ...props }: React.ComponentProps<typeof ImageCropperPart>) {
  return <ImageCropperPart className={withClassImageCropper("group/kf-cropper", className)} {...props} />
}

/* The image clears out of a blur once it loads, and springs to its new place and turn on a rotate,
   a flip or a frame zoom. While a pointer pans it, it follows the pointer exactly. The load fade and
   the spring to place are feedback; the load blur scales with --kf-flourish. */
function ImageCropperImageImageCropper({ className, ...props }: React.ComponentProps<typeof ImageCropperImagePart>) {
  return (
    <ImageCropperImagePart
      className={withClassImageCropper(
        cn(
          "[transition:left_calc(560ms*var(--kf-speed,1))_var(--ease-spring),top_calc(560ms*var(--kf-speed,1))_var(--ease-spring),width_calc(560ms*var(--kf-speed,1))_var(--ease-spring),height_calc(560ms*var(--kf-speed,1))_var(--ease-spring),transform_calc(620ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(420ms*var(--kf-speed,1))_var(--ease-house),filter_calc(420ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-loading:opacity-0 data-loading:blur-[calc(10px*var(--kf-flourish,1))]",
          "group-data-dragging/kf-cropper:[transition:opacity_calc(420ms*var(--kf-speed,1))_var(--ease-house),filter_calc(420ms*var(--kf-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The selection springs to its new box when the ratio or the zoom changes, or an arrow key moves
   it, and tracks the pointer exactly while dragged. Its shadow (the dimmed area outside) fades:
   in once the image loads, and lighter or darker as your own classes change it during a drag.
   Its grow-in on first show scales with --kf-flourish; at 0 it fades in. */
function ImageCropperSelectionImageCropper({ className, ...props }: React.ComponentProps<typeof ImageCropperSelectionPart>) {
  return (
    <ImageCropperSelectionPart
      className={withClassImageCropper(
        cn(
          "[transition:left_calc(560ms*var(--kf-speed,1))_var(--ease-spring),top_calc(560ms*var(--kf-speed,1))_var(--ease-spring),width_calc(560ms*var(--kf-speed,1))_var(--ease-spring),height_calc(560ms*var(--kf-speed,1))_var(--ease-spring),box-shadow_calc(320ms*var(--kf-speed,1))_var(--ease-house),opacity_calc(360ms*var(--kf-speed,1))_var(--ease-house),scale_calc(520ms*var(--kf-speed,1))_var(--ease-spring)]",
          "data-dragging:[transition:box-shadow_calc(320ms*var(--kf-speed,1))_var(--ease-house)]",
          "starting:scale-[calc(1-0.1*var(--kf-flourish,1))] starting:opacity-0",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The thirds fade in while you drag, and out when you let go. */
function ImageCropperGridImageCropper({ className, ...props }: React.ComponentProps<typeof ImageCropperGridPart>) {
  return (
    <ImageCropperGridPart
      className={withClassImageCropper(
        cn(
          "opacity-0 transition-opacity duration-[calc(240ms*var(--kf-speed,1))] ease-house data-dragging:opacity-100",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A handle grows with a pop under the pointer, and a little more while it is dragged. It sits beside
   the selection, so it springs to its new place on the selection's curve and tracks the pointer exactly
   during a drag. Set `data-hovered` to show the hover from script. The spring to place is feedback;
   the hover and drag growth scales with --kf-flourish. */
function ImageCropperHandleImageCropper({ className, ...props }: React.ComponentProps<typeof ImageCropperHandlePart>) {
  return (
    <ImageCropperHandlePart
      className={withClassImageCropper(
        cn(
          "[transition:left_calc(560ms*var(--kf-speed,1))_var(--ease-spring),top_calc(560ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(360ms*var(--kf-speed,1))_var(--ease-pop)]",
          "group-data-dragging/kf-cropper:[transition:scale_calc(360ms*var(--kf-speed,1))_var(--ease-pop)]",
          "not-data-disabled:hover:scale-[calc(1+0.45*var(--kf-flourish,1))] data-hovered:scale-[calc(1+0.45*var(--kf-flourish,1))] data-dragging:scale-[calc(1+0.6*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ImageCropperRotateImageCropper({ className, ...props }: React.ComponentProps<typeof ImageCropperRotatePart>) {
  return <ImageCropperRotatePart className={withClassImageCropper(press, className)} {...props} />
}

function ImageCropperFlipImageCropper({ className, ...props }: React.ComponentProps<typeof ImageCropperFlipPart>) {
  return <ImageCropperFlipPart className={withClassImageCropper(press, className)} {...props} />
}

export { ImageCropperImageCropper, ImageCropperFlipImageCropper, ImageCropperGridImageCropper, ImageCropperHandleImageCropper, ImageCropperImageImageCropper, ImageCropperRotateImageCropper, ImageCropperSelectionImageCropper };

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

const ImageCropperPrimitive = ImageCropperImageCropper
const ImageCropperFlipPrimitive = ImageCropperFlipImageCropper
const ImageCropperGridPrimitive = ImageCropperGridImageCropper
const ImageCropperHandlePrimitive = ImageCropperHandleImageCropper
const ImageCropperImagePrimitive = ImageCropperImageImageCropper
const ImageCropperRotatePrimitive = ImageCropperRotateImageCropper
const ImageCropperSelectionPrimitive = ImageCropperSelectionImageCropper

/* Theming (inherited; each default preserves the original light/dark appearance):
   --image-cropper-canvas: Editor canvas (default: oklch(0.24 0 0), --muted in dark)
   --image-cropper-handle: Resize handles (default: white)
   --image-cropper-grid: Thirds grid (default: rgb(255 255 255 / 0.5))
   --image-cropper-key: Rotate and flip surface (default: --background, --accent in dark)
   --image-cropper-radius: Viewport corners (default: 14px)
   --image-cropper-padding: Viewport padding (default: 0.625rem)
   --image-cropper-gap: Cropper section gap (default: 0.75rem)
*/

/* Styled image cropper: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function ImageCropper({ speed, className, ...props }: React.ComponentProps<typeof ImageCropperPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ImageCropperPrimitive
        className={withClass("flex flex-col gap-[var(--image-cropper-gap,0.75rem)] data-disabled:opacity-60", className)}
        {...props}
      />
    </Speed>
  )
}

/* A dark well the photo sits in, sized to the photo, with room around it for the handles. Dark in
   both themes, like a photo editor: the dim outside the crop then reads as one canvas. */
function ImageCropperViewport({ className, ...props }: React.ComponentProps<typeof ImageCropperViewportPrimitive>) {
  return (
    <ImageCropperViewportPrimitive
      className={withClass(
        cn(
          "box-border w-full rounded-[var(--image-cropper-radius,14px)] bg-[var(--image-cropper-canvas,oklch(0.24_0_0))] p-[var(--image-cropper-padding,0.625rem)] aspect-(--image-cropper-aspect-ratio,4/3) dark:bg-[var(--image-cropper-canvas,var(--muted))]",
          "shadow-[inset_0_1px_2px_rgb(0_0_0/0.3),inset_0_0_0_1px_rgb(0_0_0/0.1)]",
          "dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.04)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ImageCropperImage({ className, ...props }: React.ComponentProps<typeof ImageCropperImagePrimitive>) {
  return <ImageCropperImagePrimitive className={withClass("rounded-[3px]", className)} {...props} />
}

/* A white hairline around the crop, and a dimmed photo outside it that lightens while you drag. */
function ImageCropperSelection({ className, ...props }: React.ComponentProps<typeof ImageCropperSelectionPrimitive>) {
  return (
    <ImageCropperSelectionPrimitive
      className={withClass(
        cn(
          "outline-none data-[shape=circle]:rounded-full",
          "shadow-[0_0_0_1.5px_rgb(255_255_255/0.95),0_0_0_9999px_rgb(0_0_0/0.52)]",
          "data-dragging:shadow-[0_0_0_1.5px_rgb(255_255_255/0.95),0_0_0_9999px_rgb(0_0_0/0.3)]",
          "starting:shadow-[0_0_0_1.5px_rgb(255_255_255/0),0_0_0_9999px_rgb(0_0_0/0)]",
          "focus-visible:shadow-[0_0_0_2px_var(--ring),0_0_0_9999px_rgb(0_0_0/0.52)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Lines in thirds. */
function ImageCropperGrid({ className, ...props }: React.ComponentProps<typeof ImageCropperGridPrimitive>) {
  return (
    <ImageCropperGridPrimitive
      className={withClass(
        cn(
          "before:absolute before:inset-y-0 before:left-1/3 before:right-1/3 before:border-x before:border-[color:var(--image-cropper-grid,rgb(255_255_255/0.5))] before:content-['']",
          "after:absolute after:inset-x-0 after:top-1/3 after:bottom-1/3 after:border-y after:border-[color:var(--image-cropper-grid,rgb(255_255_255/0.5))] after:content-['']",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* White dots on the corners and short bars on the edges, with a larger invisible grip around each.
   UI SDK places each handle in viewport pixels, so it goes beside the selection, not inside it. */
function ImageCropperHandle({ className, ...props }: React.ComponentProps<typeof ImageCropperHandlePrimitive>) {
  return (
    <ImageCropperHandlePrimitive
      className={withClass(
        cn(
          "absolute z-10 -translate-1/2 rounded-full bg-[var(--image-cropper-handle,white)] outline-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.18),0_1px_3px_rgb(0_0_0/0.35)]",
          "before:absolute before:-inset-2.5 before:content-['']",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-white",
          "data-[position=ne]:size-3 data-[position=nw]:size-3 data-[position=se]:size-3 data-[position=sw]:size-3",
          "data-[position=n]:h-1.5 data-[position=n]:w-5 data-[position=s]:h-1.5 data-[position=s]:w-5",
          "data-[position=e]:h-5 data-[position=e]:w-1.5 data-[position=w]:h-5 data-[position=w]:w-1.5",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A thin range: a pill well with a round key for a thumb. */
function ImageCropperZoom({ className, ...props }: React.ComponentProps<typeof ImageCropperZoomPrimitive>) {
  return (
    <ImageCropperZoomPrimitive
      className={withClass(
        cn(
          "h-5 w-full cursor-pointer appearance-none bg-transparent outline-none disabled:cursor-not-allowed",
          "[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-muted",
          "[&::-webkit-slider-runnable-track]:shadow-[inset_0_1px_1px_rgb(0_0_0/0.08),inset_0_0_0_1px_rgb(0_0_0/0.04)] dark:[&::-webkit-slider-runnable-track]:bg-accent",
          "[&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-background",
          "[&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_1px_1px_rgb(0_0_0/0.06),0_2px_5px_-1px_rgb(0_0_0/0.16)]",
          "[&::-webkit-slider-thumb]:transition-[scale] [&::-webkit-slider-thumb]:duration-[calc(300ms*var(--kf-speed,1))] [&::-webkit-slider-thumb]:ease-pop active:[&::-webkit-slider-thumb]:scale-[calc(1+0.25*var(--kf-flourish,1))]",
          "dark:[&::-webkit-slider-thumb]:bg-foreground",
          "[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-muted",
          "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-background",
          "focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-ring focus-visible:[&::-webkit-slider-thumb]:ring-offset-2 focus-visible:[&::-webkit-slider-thumb]:ring-offset-background",
          "motion-reduce:[&::-webkit-slider-thumb]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

const keyButton = cn(
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[9px] px-2.5 text-[13px] leading-none font-medium outline-none",
  "bg-[var(--image-cropper-key,var(--background))] shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
  "dark:bg-[var(--image-cropper-key,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
)

function ImageCropperRotate({ className, ...props }: React.ComponentProps<typeof ImageCropperRotatePrimitive>) {
  return <ImageCropperRotatePrimitive className={withClass(keyButton, className)} {...props} />
}

function ImageCropperFlip({ className, ...props }: React.ComponentProps<typeof ImageCropperFlipPrimitive>) {
  return <ImageCropperFlipPrimitive className={withClass(keyButton, className)} {...props} />
}

export { ImageCropper, ImageCropperFlip, ImageCropperGrid, ImageCropperHandle, ImageCropperImage, ImageCropperRotate, ImageCropperSelection, ImageCropperViewport, ImageCropperZoom };

export default ImageCropper
