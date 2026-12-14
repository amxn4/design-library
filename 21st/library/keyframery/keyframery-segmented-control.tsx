"use client"

import * as React from "react"
import { cn, cn as cnSegmentedControl } from "@/lib/utils"
import { SegmentedControl as SegmentedControlRootSegmentedControl, SegmentedControlIndicator as SegmentedControlIndicatorPart, SegmentedControlItem as SegmentedControlItemPart } from "@ui-sdk/react/segmented-control"

// ---- inlined from src/components/primitives/segmented-control.tsx ----
/* Animated drop-in for `@ui-sdk/react/segmented-control`: same parts, same props. Swap the import and
   keep your code. This file adds motion only. Colours, radii, shadows and spacing stay yours. */


export * from "@ui-sdk/react/segmented-control"

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassSegmentedControl<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cnSegmentedControl(base, className(state)) : cnSegmentedControl(base, className)
}

function SegmentedControlSegmentedControl({ className, ...props }: React.ComponentProps<typeof SegmentedControlRootSegmentedControl>) {
  return <SegmentedControlRootSegmentedControl className={withClassSegmentedControl("relative isolate", className)} {...props} />
}

function SegmentedControlItemSegmentedControl({ className, ...props }: React.ComponentProps<typeof SegmentedControlItemPart>) {
  return (
    <SegmentedControlItemPart
      className={withClassSegmentedControl(
        "transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop not-data-disabled:not-data-readonly:active:scale-[calc(1-0.04*var(--kf-flourish,1))] motion-reduce:transition-none!",
        className,
      )}
      {...props}
    />
  )
}

/* Stretch, the same recipe as the tabs primitive: every edge of the marker is tracked twice,
   once quickly and once slowly with an 80ms lag, and each edge uses whichever of the two is
   further out. The edge facing the direction of travel leads, the other follows, so the
   marker stretches toward the item you pick and closes up there. The lag and the extra length are
   flourish: at --kf-flourish 0 (Subtle) both edges move together and the marker simply slides. The registered properties
   are inherited, so anything inside the indicator can read the same moving edges. */
const stretchProperties = ["la", "lb", "ra", "rb", "ta", "tb", "ba", "bb"]
  .map((n) => `@property --kf-${n}{syntax:"<length>";inherits:true;initial-value:0px}`)
  .join("")

function SegmentedControlIndicatorSegmentedControl({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlIndicatorPart>) {
  /* Hold the transitions until UI SDK has measured the checked item, so the marker is
     simply there on load instead of sliding in from the corner. */
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <style href="kf-stretch" precedence="default">
        {stretchProperties}
      </style>
      <SegmentedControlIndicatorPart
        data-ready={ready || undefined}
        className={withClassSegmentedControl(
          cnSegmentedControl(
            "pointer-events-none absolute",
            /* No box while nothing is checked. */
            "[[data-slot=segmented-control]:not(:has([data-checked]))>&]:invisible",
            "[--kf-la:var(--segmented-control-indicator-left,0px)] [--kf-lb:var(--segmented-control-indicator-left,0px)]",
            "[--kf-ra:var(--segmented-control-indicator-right,0px)] [--kf-rb:var(--segmented-control-indicator-right,0px)]",
            "[--kf-ta:var(--segmented-control-indicator-top,0px)] [--kf-tb:var(--segmented-control-indicator-top,0px)]",
            "[--kf-ba:var(--segmented-control-indicator-bottom,0px)] [--kf-bb:var(--segmented-control-indicator-bottom,0px)]",
            "top-[min(var(--kf-ta),var(--kf-tb))] right-[min(var(--kf-ra),var(--kf-rb))] bottom-[min(var(--kf-ba),var(--kf-bb))] left-[min(var(--kf-la),var(--kf-lb))]",
            "motion-reduce:transition-none! data-ready:[transition:--kf-la_calc(260ms*var(--kf-speed,1))_var(--ease-house),--kf-ra_calc(260ms*var(--kf-speed,1))_var(--ease-house),--kf-ta_calc(260ms*var(--kf-speed,1))_var(--ease-house),--kf-ba_calc(260ms*var(--kf-speed,1))_var(--ease-house),--kf-lb_calc((260ms+120ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house)_calc(80ms*var(--kf-flourish,1)*var(--kf-speed,1)),--kf-rb_calc((260ms+120ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house)_calc(80ms*var(--kf-flourish,1)*var(--kf-speed,1)),--kf-tb_calc((260ms+120ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house)_calc(80ms*var(--kf-flourish,1)*var(--kf-speed,1)),--kf-bb_calc((260ms+120ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house)_calc(80ms*var(--kf-flourish,1)*var(--kf-speed,1))]",
            "motion-reduce:[transition:none]!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

export { SegmentedControlSegmentedControl, SegmentedControlIndicatorSegmentedControl, SegmentedControlItemSegmentedControl };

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

const SegmentedControlRoot = SegmentedControlSegmentedControl
const SegmentedControlIndicatorPrimitive = SegmentedControlIndicatorSegmentedControl
const SegmentedControlItemPrimitive = SegmentedControlItemSegmentedControl

/* Styled segmented control: the animated primitive plus the Keyframery look. */

/* Theming: inherit these optional variables; unset values retain the original light/dark tokens.
   --segmented-control-track: The recessed track (default: --muted).
   --segmented-control-key: The selected key (default: --background; --accent in dark).
   --segmented-control-ink: The unselected label (default: --muted-foreground).
   --segmented-control-selected-ink: The selected label (default: --foreground).
   --segmented-control-height: Item height (default: 2rem).
   --segmented-control-radius: Track corners (default: 12px).
   --segmented-control-key-radius: Item and key corners (default: 9px).
   --segmented-control-gap: Space between items (default: 0.125rem).
 */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* One box shared by the real item and its copy inside the key, so both lay out identically. */
const itemBox =
  "inline-flex h-[var(--segmented-control-height,2rem)] shrink-0 items-center justify-center gap-1.5 rounded-[var(--segmented-control-key-radius,9px)] px-[var(--segmented-control-item-padding,0.75rem)] text-[13px] leading-none font-medium whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0"

const rowLayout = "flex items-stretch gap-[var(--segmented-control-gap,0.125rem)] p-1 data-[orientation=vertical]:flex-col"

/* The control renders its own key (the indicator), like the tabs list does, so don't add a
   SegmentedControlIndicator inside it. */
function SegmentedControl({
  speed,
  className,
  children,
  orientation,
  ...props
}: React.ComponentProps<typeof SegmentedControlRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <SegmentedControlRoot
        orientation={orientation}
        className={withClass(
          cn(
            rowLayout,
            "inline-flex w-fit rounded-[var(--segmented-control-radius,12px)] bg-[var(--segmented-control-track,var(--muted))] outline-none",
            "shadow-[inset_0_1px_2px_rgb(0_0_0/0.07),inset_0_0_0_1px_rgb(0_0_0/0.035)]",
            "dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.04)]",
            "data-disabled:opacity-60",
          ),
          className,
        )}
        {...props}
      >
        {mapChildren(children, (content) => (
          <>
            {content}
            {/* The key: a raised surface that stretches toward the item you pick. */}
            <SegmentedControlIndicator>
              {/* A copy of the labels in the selected colour, clipped to the key. It is offset by the
                  key's own moving edges, so it stays still while the key passes over it. */}
              <span className="absolute inset-0 overflow-hidden rounded-[inherit]">
                <span
                  data-orientation={orientation ?? "horizontal"}
                  className={cn(
                    rowLayout,
                    "absolute text-[color:var(--segmented-control-selected-ink,var(--foreground))]",
                    "top-[calc(min(var(--kf-ta),var(--kf-tb))*-1)] left-[calc(min(var(--kf-la),var(--kf-lb))*-1)]",
                    "h-[calc(var(--segmented-control-indicator-top,0px)+var(--segmented-control-indicator-height,0px)+var(--segmented-control-indicator-bottom,0px))]",
                    "w-[calc(var(--segmented-control-indicator-left,0px)+var(--segmented-control-indicator-width,0px)+var(--segmented-control-indicator-right,0px))]",
                  )}
                >
                  {/* Each copy takes its item's own class names (a string className), so an item stretched
                      with flex-1 has a copy stretched the same way. A rule on the control that sizes its items
                      should also size [data-slot=segmented-control-item-copy]. */}
                  {React.Children.map(content, (child) =>
                    React.isValidElement<{ children?: React.ReactNode; className?: unknown }>(child) ? (
                      <span
                        data-slot="segmented-control-item-copy"
                        className={cn(itemBox, typeof child.props.className === "string" && child.props.className)}
                      >
                        {child.props.children}
                      </span>
                    ) : null,
                  )}
                </span>
              </span>
            </SegmentedControlIndicator>
          </>
        ))}
      </SegmentedControlRoot>
    </Speed>
  )
}

function SegmentedControlIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlIndicatorPrimitive>) {
  return (
    <SegmentedControlIndicatorPrimitive
      aria-hidden
      className={withClass(
        cn(
          "z-10 rounded-[var(--segmented-control-key-radius,9px)] bg-[var(--segmented-control-key,var(--background))]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
          "dark:bg-[var(--segmented-control-key,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SegmentedControlItem({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlItemPrimitive>) {
  return (
    <SegmentedControlItemPrimitive
      className={withClass(
        cn(
          itemBox,
          "relative cursor-pointer text-[color:var(--segmented-control-ink,var(--muted-foreground))] outline-none select-none",
          "transition-[color,background-color,scale] motion-reduce:transition-none! hover:bg-[color-mix(in_oklab,var(--segmented-control-selected-ink,var(--foreground))_4.5%,transparent)] hover:text-[color:var(--segmented-control-selected-ink,var(--foreground))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted",
          "data-disabled:pointer-events-none data-disabled:opacity-40 data-readonly:cursor-default",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem };

/* UI SDK's helpers for this component, passed through. */

export default SegmentedControl
