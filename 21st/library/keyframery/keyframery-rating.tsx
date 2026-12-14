"use client"

import * as React from "react"
import { cn, cn as cnRating } from "@/lib/utils"
import { Rating as RatingRootRating, RatingItem as RatingItemPartRating } from "@ui-sdk/react/rating"

// ---- inlined from src/components/primitives/rating.tsx ----
/* Animated drop-in for `@ui-sdk/react/rating`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours. */


export * from "@ui-sdk/react/rating"

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassRating<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cnRating(base, className(state)) : cnRating(base, className)
}

/* Registering --rating-fill makes it animatable, so anything you paint from it (a clip, a
   gradient, a mask) fills smoothly with no extra work. */
const css =
  `@property --rating-fill{syntax:"<number>";inherits:true;initial-value:0}` +
  `@keyframes kf-rating-pop{0%{scale:.55}100%{scale:1}}`

function RatingRating(props: React.ComponentProps<typeof RatingRootRating>) {
  return (
    <>
      <style href="kf-rating" precedence="default">
        {css}
      </style>
      <RatingRootRating {...props} />
    </>
  )
}

/* Cascade: stars fill one after another from the left, 45ms apart; emptying is immediate.
   The star a score lands on pops in from 0.55 with an overshoot. The stagger and the pop
   scale with --kf-flourish; the fill itself always plays. */
function RatingItemRating({ className, ...props }: React.ComponentProps<typeof RatingItemPartRating>) {
  return (
    <RatingItemPartRating
      className={withClassRating(
        cnRating(
          "[transition:--rating-fill_calc(300ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-filled:[transition-delay:calc((min(sibling-index(),10)-1)*calc(45ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
          "data-partial:[transition-delay:calc((min(sibling-index(),10)-1)*calc(45ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
          "not-data-readonly:data-checked:animate-[kf-rating-pop_calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_both]",
          "motion-reduce:[transition:none]! motion-reduce:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { RatingRating, RatingItemRating };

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

const RatingRoot = RatingRating
const RatingItemPart = RatingItemRating

/* Theming (inherited; each default preserves the original light/dark appearance):
   --rating-fill-colour: Filled stars (default: --foreground)
   --rating-empty: Empty stars (default: --muted-foreground at 25%, 30% in dark)
   --rating-preview: Additional preview stars (default: --foreground at 50%)
   --rating-size: Star hit area (default: 1.5rem)
   --rating-icon-size: Star drawing size (default: 1.25rem)
   --rating-gap: Star gap (default: 0.125rem)
   --rating-radius: Focus corners (default: 6px)
*/

/* Styled rating: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Rating({
  speed,
  className,
  children,
  ...props
}: React.ComponentProps<typeof RatingRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <RatingRoot
        className={withClass(
          cn(
            "inline-flex items-center gap-[var(--rating-gap,0.125rem)] outline-none",
            "data-disabled:opacity-50",
          ),
          className,
        )}
        {...props}
      >
        {children ?? <RatingItem />}
      </RatingRoot>
    </Speed>
  )
}

const starPath =
  "M8 1.9l1.83 3.72 4.1.6-2.97 2.89.7 4.08L8 11.26l-3.66 1.93.7-4.08L2.07 6.22l4.1-.6L8 1.9z"

function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={cn("absolute inset-0 size-full", className)}>
      <path d={starPath} fill="currentColor" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
    </svg>
  )
}

/* Each star is an empty star with a filled copy on top, clipped to --rating-fill (which the
   primitive animates, star by star from the left).
   The fill wipes in from the left; stars a pointer preview adds
   beyond the current score fill in a lighter tone. */
function RatingItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof RatingItemPart>) {
  return (
    <RatingItemPart
      className={withClass(
        cn(
          "group/star relative grid size-[var(--rating-size,1.5rem)] shrink-0 place-items-center rounded-[var(--rating-radius,6px)] outline-none",
          "cursor-pointer data-disabled:cursor-not-allowed data-readonly:cursor-default",
          "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-1 has-[:focus-visible]:ring-offset-background",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <span aria-hidden className="pointer-events-none relative block size-[var(--rating-icon-size,1.25rem)]">
          <Star className="text-[color:var(--rating-empty,color-mix(in_oklab,var(--muted-foreground)_25%,transparent))] dark:text-[color:var(--rating-empty,color-mix(in_oklab,var(--muted-foreground)_30%,transparent))]" />
          <Star
            className={cn(
              "text-[color:var(--rating-fill-colour,var(--foreground))] [clip-path:inset(0_calc((1-var(--rating-fill,0))*100%)_0_0)]",
              /* Lighter only for stars the preview adds beyond the current score. */
              "[[data-checked]~[data-highlighted]_&]:text-[color:var(--rating-preview,color-mix(in_oklab,var(--rating-fill-colour,var(--foreground))_50%,transparent))]",
              "[[data-slot=rating]:not(:has([data-checked]))_[data-highlighted]_&]:text-[color:var(--rating-preview,color-mix(in_oklab,var(--rating-fill-colour,var(--foreground))_50%,transparent))]",
              "transition-colors duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none!",
            )}
          />
        </span>
      )}
    </RatingItemPart>
  )
}

export { Rating, RatingItem };

/* UI SDK's helpers for this component, passed through. */

export default Rating
