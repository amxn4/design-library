"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Toggle as TogglePart, ToggleGroup as ToggleGroupPart } from "@ui-sdk/react/toggle"
import { Toolbar as ToolbarRoot, ToolbarButton as ToolbarButtonPart, ToolbarLink as ToolbarLinkPart, ToolbarGroup as ToolbarGroup2, ToolbarInput as ToolbarInput2, ToolbarSeparator as ToolbarSeparator2, createToolbarController } from "@ui-sdk/react/toolbar"

// ---- inlined from registry/components/keyframery/primitives/toolbar.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesToolbar<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Everything the highlight can rest on. Inputs keep their own field look. */
const ITEM =
  '[data-slot="toolbar-button"],[data-slot="toolbar-link"],[data-slot="toggle"]'
const MARK = "data-kf-toolbar-hl"

/* Colours and shadows ease as the pointer arrives; the press springs back with a pop. The press
   depth scales with --kf-flourish. */
const press = cn(
  "[transition:color_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop)]",
  "not-data-disabled:active:scale-[calc(1-0.08*var(--kf-flourish,1))] not-data-disabled:active:[transition-duration:calc(100ms*var(--kf-speed,1))]",
  "motion-reduce:[transition:none]!",
)

/* Moves the mark to `item`, or hides the highlight where it is (so it can glide on from there). */
function mark(root: HTMLElement, item: Element | null) {
  if (!item || item.hasAttribute("data-disabled")) {
    root.setAttribute("data-kf-idle", "")
    return
  }
  for (const old of root.querySelectorAll(`[${MARK}]`)) if (old !== item) old.removeAttribute(MARK)
  item.setAttribute(MARK, "")
  root.removeAttribute("data-kf-idle")
  /* The first time, the highlight appears in place; from then on it glides. */
  if (!root.hasAttribute("data-kf-glide")) setTimeout(() => root.setAttribute("data-kf-glide", ""), 40)
}

function itemFrom(root: HTMLElement, target: EventTarget | null) {
  const item = target instanceof Element ? target.closest(ITEM) : null
  return item && root.contains(item) ? item : null
}

function ToolbarPrimitivesToolbar({
  className,
  onPointerOver,
  onPointerLeave,
  onFocus,
  onBlur,
  onClick,
  ...props
}: React.ComponentProps<typeof ToolbarRoot>) {
  const hovering = React.useRef(false)
  return (
    <ToolbarRoot
      className={withClassPrimitivesToolbar(
        cn(
          "relative isolate [anchor-scope:--kf-toolbar-hl]",
          "[&_[data-kf-toolbar-hl]]:[anchor-name:--kf-toolbar-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:[position-anchor:--kf-toolbar-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:scale-100 before:opacity-100 before:transition-[opacity,scale] before:duration-[calc(200ms*var(--kf-speed,1))] before:ease-house",
          "data-kf-glide:before:[transition:top_calc(360ms*var(--kf-speed,1))_var(--ease-spring),right_calc(360ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(360ms*var(--kf-speed,1))_var(--ease-spring),left_calc(360ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house),scale_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-kf-idle:before:scale-[calc(1-0.08*var(--kf-flourish,1))] data-kf-idle:before:opacity-0 not-has-[[data-kf-toolbar-hl]]:before:opacity-0",
          "motion-reduce:before:[transition:none]!",
        ),
        className,
      )}
      onPointerOver={(event) => {
        onPointerOver?.(event)
        hovering.current = true
        const item = itemFrom(event.currentTarget, event.target)
        if (item) mark(event.currentTarget, item)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        hovering.current = false
        const root = event.currentTarget
        mark(root, itemFrom(root, root.querySelector(":focus-visible")))
      }}
      onFocus={(event) => {
        onFocus?.(event)
        const target = event.target as Element
        if (target.matches(":focus-visible")) mark(event.currentTarget, itemFrom(event.currentTarget, target))
      }}
      onBlur={(event) => {
        onBlur?.(event)
        const root = event.currentTarget
        if (!hovering.current && !root.contains(event.relatedTarget as Node | null)) mark(root, null)
      }}
      onClick={(event) => {
        onClick?.(event)
        const item = itemFrom(event.currentTarget, event.target)
        if (item) mark(event.currentTarget, item)
      }}
      {...props}
    />
  )
}

function ToolbarButtonPrimitivesToolbar({ className, ...props }: React.ComponentProps<typeof ToolbarButtonPart>) {
  return <ToolbarButtonPart className={withClassPrimitivesToolbar(press, className)} {...props} />
}

function ToolbarLinkPrimitivesToolbar({ className, ...props }: React.ComponentProps<typeof ToolbarLinkPart>) {
  return <ToolbarLinkPart className={withClassPrimitivesToolbar(press, className)} {...props} />
}

/* A toggle joins the toolbar's arrow keys on its own. Pressed, its surface pops in. */
function ToolbarTogglePrimitivesToolbar({ className, ...props }: React.ComponentProps<typeof TogglePart>) {
  return <TogglePart className={withClassPrimitivesToolbar(press, className)} {...props} />
}

function ToolbarToggleGroupPrimitivesToolbar<T extends string = string>({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPart<T>>) {
  return <ToggleGroupPart className={className} {...props} />
}

export { ToolbarPrimitivesToolbar, ToolbarButtonPrimitivesToolbar, ToolbarLinkPrimitivesToolbar, ToolbarTogglePrimitivesToolbar, ToolbarToggleGroupPrimitivesToolbar }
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

/* One box for everything you can press in the bar: buttons, links and toggles. */
const item = cn(
  "relative inline-flex h-[var(--toolbar-height,1.75rem)] min-w-[var(--toolbar-height,1.75rem)] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--toolbar-item-radius,8px)] px-1.5",
  "text-[13px] leading-none font-medium whitespace-nowrap text-[color:var(--toolbar-ink,var(--muted-foreground))] outline-none select-none",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  "not-data-disabled:hover:text-[color:var(--toolbar-ink,var(--foreground))] data-kf-toolbar-hl:not-data-disabled:text-[color:var(--toolbar-ink,var(--foreground))]",
  "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
  "data-disabled:cursor-not-allowed data-disabled:opacity-40",
)

const row =
  "flex items-center gap-[var(--toolbar-gap,0.125rem)] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch"

function Toolbar({
  speed,
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitivesToolbar> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ToolbarPrimitivesToolbar
        className={withClass(
          cn(
            row,
            "w-fit rounded-[var(--toolbar-radius,12px)] bg-[var(--toolbar-face,var(--popover))] p-1 text-[color:var(--toolbar-ink,var(--popover-foreground))]",
            /* The gliding highlight. */
            "before:rounded-[var(--toolbar-item-radius,8px)] before:bg-[var(--toolbar-accent,var(--accent))] dark:before:bg-[color-mix(in_oklab,var(--toolbar-accent,var(--accent))_70%,transparent)]",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
            "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function ToolbarButton({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarButtonPrimitivesToolbar>) {
  return (
    <ToolbarButtonPrimitivesToolbar
      className={withClass(item, className)}
      {...props}
    />
  )
}

function ToolbarLink({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarLinkPrimitivesToolbar>) {
  return (
    <ToolbarLinkPrimitivesToolbar
      className={withClass(
        cn(
          item, "px-2",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A toggle joins the bar's arrow keys on its own. Pressed, it becomes a key. */
function ToolbarToggle({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarTogglePrimitivesToolbar>) {
  return (
    <ToolbarTogglePrimitivesToolbar
      className={withClass(
        cn(
          item,
          "data-pressed:bg-[var(--toolbar-key,var(--background))] data-pressed:text-[color:var(--toolbar-ink,var(--foreground))]",
          "data-pressed:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
          "dark:data-pressed:bg-[var(--toolbar-key,var(--accent))] dark:data-pressed:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolbarToggleGroup<T extends string = string>({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarToggleGroupPrimitivesToolbar<T>>) {
  return <ToolbarToggleGroupPrimitivesToolbar className={withClass(row, className)} {...props} />
}

function ToolbarGroup({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarGroup2>) {
  return <ToolbarGroup2 className={withClass(row, className)} {...props} />
}

function ToolbarInput({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarInput2>) {
  return (
    <ToolbarInput2
      className={withClass(
        cn(
          "h-[var(--toolbar-height,1.75rem)] min-w-0 rounded-[var(--toolbar-item-radius,8px)] bg-[var(--toolbar-key,var(--background))] px-2 text-[13px] text-[color:var(--toolbar-ink,var(--foreground))] outline-none placeholder:text-[color:var(--toolbar-ink,var(--muted-foreground))]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
          "transition-shadow duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none!",
          "not-data-disabled:hover:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:not-data-disabled:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.18)]",
          "focus-visible:shadow-[0_0_0_1px_var(--ring)] focus-visible:ring-[3px] focus-visible:ring-ring/25",
          "dark:focus-visible:shadow-[0_0_0_1px_var(--ring)]",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The line runs across the bar, so it stands upright in a horizontal one. */
function ToolbarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarSeparator2>) {
  return (
    <ToolbarSeparator2
      className={withClass(
        cn(
          "shrink-0 bg-border",
          "data-[orientation=vertical]:mx-1 data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px",
          "data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-4 data-[orientation=horizontal]:self-center",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Toolbar, ToolbarButton, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarSeparator, ToolbarToggle, ToolbarToggleGroup }
/* UI SDK's helpers for this component, passed through. */
export { createToolbarController }

export default Toolbar
