"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { WaterfallAxis as WaterfallAxisPart, WaterfallBar as WaterfallBarPart, WaterfallIndicator as WaterfallIndicatorPart, WaterfallMark as WaterfallMarkPart, WaterfallRow as WaterfallRowPart, WaterfallTick as WaterfallTickPart, Waterfall as Waterfall2, WaterfallCell as WaterfallCell2, WaterfallColumnHeader as WaterfallColumnHeader2, WaterfallHeaderRow as WaterfallHeaderRow2, WaterfallRowHeader as WaterfallRowHeader2, createWaterfallController, visibleWaterfallRows, type WaterfallData } from "@ui-sdk/react/waterfall"

// ---- inlined from registry/components/keyframery/primitives/waterfall.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesWaterfall<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Keyframes rather than transitions: a row has no earlier state when it mounts, or when a collapsed
   span opens and its hidden rows show again. Both replay the animation. */
const keyframes = [
  "@keyframes kf-waterfall-row{from{opacity:0;translate:0 6px;filter:blur(3px)}}",
  "@keyframes kf-waterfall-bar{from{scale:0 1}}",
  "@keyframes kf-waterfall-mark{from{opacity:0;clip-path:inset(0 0 100% 0)}}",
].join("")

/* Cascade: each row rises in a little after the one before it among its siblings, so opening a
   span cascades its children from the first one. The place comes from the row's own
   `aria-posinset`; where a browser can't read it, every row simply arrives at once. The cascade,
   the bar's grow-in and the mark's draw-down scale with --kf-flourish; the glides on a range
   change stay. */
function WaterfallRowPrimitivesWaterfall({ className, ...props }: React.ComponentProps<typeof WaterfallRowPart>) {
  return (
    <>
      <style href="kf-waterfall" precedence="default">
        {keyframes}
      </style>
      <WaterfallRowPart
        className={withClassPrimitivesWaterfall(
          cn(
            "[--kf-wf-i:attr(aria-posinset_type(<integer>),1)]",
            "[--kf-wf-delay:calc((min(var(--kf-wf-i),10)-1)*calc(36ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
            "animate-[kf-waterfall-row_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards] [animation-delay:var(--kf-wf-delay)]",
            "motion-reduce:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

/* The bar grows left to right from where its span starts, on a spring, just after its row arrives.
   When the range changes (a zoom, or new timings) it glides to its new place and length. It is
   drawn by `::before`, placed by `--waterfall-start` and `--waterfall-size`, with a neutral
   default surface you can restyle with `before:` classes. */
function WaterfallBarPrimitivesWaterfall({ className, ...props }: React.ComponentProps<typeof WaterfallBarPart>) {
  return (
    <WaterfallBarPart
      className={withClassPrimitivesWaterfall(
        cn(
          "relative",
          "before:absolute before:inset-y-2 before:start-(--waterfall-start) before:w-(--waterfall-size) before:min-w-0.5 before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_40%,transparent)]",
          "before:origin-left rtl:before:origin-right",
          "before:animate-[kf-waterfall-bar_calc(620ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
          "before:[animation-delay:calc(var(--kf-wf-delay,0ms)+calc(90ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
          "before:transition-[inset-inline-start,width] before:duration-[calc(560ms*var(--kf-speed,1))] before:ease-spring",
          "motion-reduce:before:animate-none! motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The chevron turns on a spring as its span opens. */
function WaterfallIndicatorPrimitivesWaterfall({ className, ...props }: React.ComponentProps<typeof WaterfallIndicatorPart>) {
  return (
    <WaterfallIndicatorPart
      className={withClassPrimitivesWaterfall(
        cn(
          "transition-[rotate] duration-[calc(280ms*var(--kf-speed,1))] ease-spring data-expanded:rotate-90 rtl:data-expanded:-rotate-90",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The mark glides to its new moment when the time changes or the range moves, draws down when it
   first appears, and fades while its moment is outside the range. */
function WaterfallMarkPrimitivesWaterfall({ className, ...props }: React.ComponentProps<typeof WaterfallMarkPart>) {
  return (
    <WaterfallMarkPart
      className={withClassPrimitivesWaterfall(
        cn(
          "absolute start-(--waterfall-mark)",
          "transition-[inset-inline-start,opacity] duration-[calc(560ms*var(--kf-speed,1))] ease-spring data-outside:opacity-0",
          "animate-[kf-waterfall-mark_calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(240ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards]",
          "motion-reduce:animate-none! motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Ticks sit at their time on the axis and glide when the range moves. */
function WaterfallTickPrimitivesWaterfall({ className, ...props }: React.ComponentProps<typeof WaterfallTickPart>) {
  return (
    <WaterfallTickPart
      className={withClassPrimitivesWaterfall(
        cn(
          "absolute start-(--waterfall-tick)",
          "transition-[inset-inline-start] duration-[calc(560ms*var(--kf-speed,1))] ease-spring motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Same as UI SDK's axis, but its default ticks are the gliding ones above. */
function WaterfallAxisPrimitivesWaterfall({ children, ...props }: React.ComponentProps<typeof WaterfallAxisPart>) {
  return (
    <WaterfallAxisPart {...props}>
      {children ?? ((state) => state.ticks.map((tick) => <WaterfallTickPrimitivesWaterfall key={tick.time} time={tick.time} />))}
    </WaterfallAxisPart>
  )
}

export { WaterfallAxisPrimitivesWaterfall, WaterfallBarPrimitivesWaterfall, WaterfallIndicatorPrimitivesWaterfall, WaterfallMarkPrimitivesWaterfall, WaterfallRowPrimitivesWaterfall, WaterfallTickPrimitivesWaterfall }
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

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export { createWaterfallController, visibleWaterfallRows, type WaterfallData }
const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"

/* A sheet laid out as a grid; every row is a subgrid, so columns line up. Set the columns with
   a `grid-cols-[…]` class: the default is a name column and a timeline. */
function Waterfall({ speed, className, ...props }: React.ComponentProps<typeof Waterfall2> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Waterfall2
        className={withClass(
          cn(
            "relative grid grid-cols-[minmax(8rem,auto)_minmax(0,1fr)] overflow-hidden rounded-[var(--waterfall-radius,14px)] bg-[var(--waterfall-face,var(--card))] py-1 text-[12.5px] text-[color:var(--waterfall-ink,var(--card-foreground))]",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.12)]",
            "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

const rowGrid = "col-span-full grid grid-cols-subgrid items-center gap-x-[var(--waterfall-gap,0.75rem)] px-3"

function WaterfallHeaderRow({ className, ...props }: React.ComponentProps<typeof WaterfallHeaderRow2>) {
  return (
    <WaterfallHeaderRow2
      className={withClass(
        cn(
          rowGrid, "mb-1 h-12 border-b border-border text-[11px] font-medium text-[color:var(--waterfall-muted,var(--muted-foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function WaterfallColumnHeader({ className, ...props }: React.ComponentProps<typeof WaterfallColumnHeader2>) {
  return <WaterfallColumnHeader2 className={withClass("relative flex h-full items-center", className)} {...props} />
}

/* Round times along the top of the timeline. */
function WaterfallAxis({ className, ...props }: React.ComponentProps<typeof WaterfallAxisPrimitivesWaterfall>) {
  return <WaterfallAxisPrimitivesWaterfall className={withClass("relative h-full flex-1", className)} {...props} />
}

function WaterfallTick({ className, ...props }: React.ComponentProps<typeof WaterfallTickPrimitivesWaterfall>) {
  return (
    <WaterfallTickPrimitivesWaterfall
      className={withClass("top-2 -translate-x-1/2 text-[10.5px] leading-none font-normal whitespace-nowrap tabular-nums first:translate-x-0 last:-translate-x-full", className)}
      {...props}
    />
  )
}

/* A moment across every row: a label in the header and a hairline running down the rows. */
function WaterfallMark({ className, ...props }: React.ComponentProps<typeof WaterfallMarkPrimitivesWaterfall>) {
  return (
    <WaterfallMarkPrimitivesWaterfall
      className={withClass(
        cn(
          "pointer-events-none bottom-1.5 z-10 -translate-x-1/2 rounded-full bg-[color-mix(in_oklab,var(--waterfall-marker-color,var(--ring))_12%,transparent)] px-1.5 py-[3px] text-[10.5px] leading-none font-medium whitespace-nowrap text-[color:var(--waterfall-marker-color,var(--ring))]",
          "after:absolute after:top-full after:left-1/2 after:h-[999px] after:w-px after:bg-[color-mix(in_oklab,var(--waterfall-marker-color,var(--ring))_50%,transparent)] after:content-['']",
        ),
        className,
      )}
      {...props}
    />
  )
}

function WaterfallRow({ className, ...props }: React.ComponentProps<typeof WaterfallRowPrimitivesWaterfall>) {
  return (
    <WaterfallRowPrimitivesWaterfall
      className={withClass(
        cn(
          rowGrid,
          "h-[var(--waterfall-height,2rem)] cursor-default",
          "hover:bg-foreground/[0.03] data-selected:bg-accent dark:data-selected:bg-accent/70",
          focusRing,
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The span's name, indented by its depth. Leaves line up with the names of spans beside a chevron. */
function WaterfallRowHeader({ className, ...props }: React.ComponentProps<typeof WaterfallRowHeader2>) {
  return (
    <WaterfallRowHeader2
      className={withClass(
        cn(
          "flex h-full min-w-0 items-center gap-1 truncate font-medium",
          "ps-[calc((var(--waterfall-level)-1)*14px)] not-data-branch:ps-[calc((var(--waterfall-level)-1)*14px+20px)]",
          "data-[level=2]:font-normal data-[level=2]:text-[color:var(--waterfall-muted,var(--muted-foreground))] data-[level=2]:data-selected:text-[color:var(--waterfall-ink,var(--foreground))]",
          focusRing,
        ),
        className,
      )}
      {...props}
    />
  )
}

function WaterfallIndicator({ className, children, ...props }: React.ComponentProps<typeof WaterfallIndicatorPrimitivesWaterfall>) {
  return (
    <WaterfallIndicatorPrimitivesWaterfall
      className={withClass("grid size-4 shrink-0 cursor-pointer place-items-center rounded-[5px] text-[color:var(--waterfall-muted,var(--muted-foreground))] hover:bg-foreground/[0.06] hover:text-[color:var(--waterfall-ink,var(--foreground))]", className)}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-3.5">
          <path d="m6 4 4 4-4 4" />
        </svg>
      )}
    </WaterfallIndicatorPrimitivesWaterfall>
  )
}

function WaterfallCell({ className, ...props }: React.ComponentProps<typeof WaterfallCell2>) {
  return (
    <WaterfallCell2
      className={withClass(
        cn(
          "flex h-full items-center whitespace-nowrap text-[color:var(--waterfall-muted,var(--muted-foreground))] tabular-nums", focusRing,
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Top-level spans in the primary colour, nested ones quieter; the selected span takes the ring colour. */
function WaterfallBar({ className, ...props }: React.ComponentProps<typeof WaterfallBarPrimitivesWaterfall>) {
  return (
    <WaterfallBarPrimitivesWaterfall
      className={withClass(
        cn(
          "h-full",
          "before:inset-y-[10px] before:rounded-[3px] before:bg-[color-mix(in_oklab,var(--waterfall-bar,var(--primary))_75%,transparent)]",
          "data-[level=2]:before:bg-[color-mix(in_oklab,var(--waterfall-muted,var(--muted-foreground))_40%,transparent)] data-[level=3]:before:bg-[color-mix(in_oklab,var(--waterfall-muted,var(--muted-foreground))_30%,transparent)]",
          "data-selected:before:bg-[var(--waterfall-marker-color,var(--ring))]",
          focusRing,
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Waterfall, WaterfallAxis, WaterfallBar, WaterfallCell, WaterfallColumnHeader, WaterfallHeaderRow, WaterfallIndicator, WaterfallMark, WaterfallRow, WaterfallRowHeader, WaterfallTick }

export default Waterfall
