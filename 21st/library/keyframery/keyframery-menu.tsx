"use client"

import { Menu as MenuRoot, MenuCheckboxItem as MenuCheckboxItemPartMenu, MenuContent as MenuContentPartMenu, MenuContextTrigger as MenuContextTriggerPart, MenuGroup as MenuGroupPart, MenuGroupLabel as MenuGroupLabelPart, MenuItem as MenuItemPartMenu, MenuItemIcon as MenuItemIconPart, MenuItemIndicator as MenuItemIndicatorPartMenu, MenuRadioGroup as MenuRadioGroupPart, MenuRadioItem as MenuRadioItemPartMenu, MenuSeparator as MenuSeparatorPart, MenuShortcut as MenuShortcutPart, MenuSub as MenuSubRoot, MenuSubContent as MenuSubContentPartMenu, MenuSubTrigger as MenuSubTriggerPartMenu, MenuTrigger as MenuTriggerPartMenu, type MenuData } from "@ui-sdk/react/menu"
import * as React from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/menu.tsx ----
/* Animated drop-in for `@ui-sdk/react/menu`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours.

   - Content and submenus: Unfold from the trigger (scale 0.86, 6px blur, 8px toward it; spring in, quick out).
     A submenu unfolds sideways, from the rowMenu that opened it.
   - Rows: Cascade in, one after another, as the sheetMenu opens.
   - Glide: one highlight springs from rowMenu to rowMenu (CSS anchor positioning), instead of each rowMenu lighting up.
     Its neutral surface follows the text colour; give `before:bg-…` and `before:rounded-…` to restyle it.
   - Checks: Draw themselves. Trigger: Press.
   - Flourish (scales with --kf-flourish): the unfold below 0.95, the blur, the rowMenu cascade, the chevron
     nudge, the check draw and the press. At 0 the sheetMenu fades and scales in from the trigger as one. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassMenu<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/menu"

/* Unfold + Cascade + Glide, shared by the content and its submenus. The cascade runs on the
   direct children (rows, groups, separators), never on a nested submenu. */
const sheetMenu = cn(
  "group/kf-menu origin-(--transform-origin)",
  "[transition:opacity_calc(380ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(380ms*var(--kf-speed,1))_var(--ease-spring),translate_calc(380ms*var(--kf-speed,1))_var(--ease-spring),filter_calc(380ms*var(--kf-speed,1))_var(--ease-spring)]",
  "data-[side=bottom]:[--kf-from:0_-8px] data-[side=top]:[--kf-from:0_8px] data-[side=left]:[--kf-from:8px_0] data-[side=right]:[--kf-from:-8px_0]",
  "data-[side=inline-end]:[--kf-from:-8px_0] data-[side=inline-start]:[--kf-from:8px_0]",
  "data-starting-style:[translate:var(--kf-from,0_0)] data-starting-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
  /* As a sheetMenu it slides up from the bottom edge instead, so no unfold, blur or nudge toward a trigger. */
  "data-[presentation=sheetMenu]:data-starting-style:scale-100 data-[presentation=sheetMenu]:data-starting-style:blur-none data-[presentation=sheetMenu]:data-starting-style:translate-none data-[presentation=sheetMenu]:data-ending-style:scale-100 data-[presentation=sheetMenu]:data-ending-style:blur-none data-[presentation=sheetMenu]:data-ending-style:translate-none",
  "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--kf-flourish,1))]",
  "data-ending-style:[transition:opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(150ms*var(--kf-speed,1))_var(--ease-house),translate_calc(150ms*var(--kf-speed,1))_var(--ease-house),filter_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
  /* Cascade (scales with --kf-flourish; at 0 the rows arrive with the sheetMenu) */
  "[&>*:not([data-slot=menu-content])]:transition-[opacity,translate,filter] [&>*:not([data-slot=menu-content])]:duration-[calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&>*:not([data-slot=menu-content])]:ease-spring",
  "[&>*:not([data-slot=menu-content])]:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
  "data-starting-style:[&>*:not([data-slot=menu-content])]:translate-y-[calc(0.5rem*var(--kf-flourish,1))] data-starting-style:[&>*:not([data-slot=menu-content])]:opacity-0 data-starting-style:[&>*:not([data-slot=menu-content])]:blur-[calc(4px*var(--kf-flourish,1))]",
  "data-ending-style:[&>*:not([data-slot=menu-content])]:[transition-delay:0ms]",
  "motion-reduce:[&>*:not([data-slot=menu-content])]:[translate:none]! motion-reduce:[&>*:not([data-slot=menu-content])]:[filter:none]! data-starting-style:[&>*:not([data-slot=menu-content])]:[transition:none]",
  /* Glide */
  "relative isolate [anchor-scope:--kf-hl]",
  "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
  "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
  "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
  "has-[[data-highlighted],[data-slot=menu-trigger][data-open]]:before:block starting:before:opacity-0",
  "motion-reduce:[transition:none]! motion-reduce:before:[transition:none]! motion-reduce:[&>*]:[transition:none]",
)

/* A rowMenu anchors the highlight while it is highlighted. */
const rowMenu = "data-highlighted:[anchor-name:--kf-hl]"

function MenuTriggerMenu({ className, ...props }: React.ComponentProps<typeof MenuTriggerPartMenu>) {
  return (
    <MenuTriggerPartMenu
      className={withClassMenu("transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.04*var(--kf-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

function MenuContentMenu<Payload = unknown>({
  className,
  ...props
}: React.ComponentProps<typeof MenuContentPartMenu<Payload>>) {
  return <MenuContentPartMenu<Payload> className={withClassMenu(sheetMenu, className)} {...props} />
}

/* For a menu opened by a `MenuContextTrigger` (a right-click, a long press or Shift+F10). It has no
   trigger to grow out of: UI SDK anchors it to the press point and puts that point in
   `--transform-origin`. So the sheetMenu starts smaller, does not slide toward a trigger, and grows
   straight out of the pointer (the extra growth and blur scale with --kf-flourish). Add it to the content: `<MenuContentMenu className={contextMenuMotion}>`. */
const contextMenuMotion = cn(
  "data-starting-style:[translate:0_0] data-starting-style:scale-[calc(0.95-0.35*var(--kf-flourish,1))] data-starting-style:blur-[calc(8px*var(--kf-flourish,1))]",
  /* As a sheetMenu it slides up from the bottom edge instead, so no unfold, blur or nudge toward a trigger. */
  "data-[presentation=sheetMenu]:data-starting-style:scale-100 data-[presentation=sheetMenu]:data-starting-style:blur-none data-[presentation=sheetMenu]:data-starting-style:translate-none data-[presentation=sheetMenu]:data-ending-style:scale-100 data-[presentation=sheetMenu]:data-ending-style:blur-none data-[presentation=sheetMenu]:data-ending-style:translate-none",
  "data-ending-style:scale-[calc(0.96-0.02*var(--kf-flourish,1))]",
  /* Reduced motion: appear in place, no scale or blur. */
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-starting-style:blur-none motion-reduce:data-ending-style:scale-100",
)

function MenuSubContentMenu<Payload = unknown>({
  className,
  ...props
}: React.ComponentProps<typeof MenuSubContentPartMenu<Payload>>) {
  return <MenuSubContentPartMenu<Payload> className={withClassMenu(sheetMenu, className)} {...props} />
}

function MenuItemMenu({ className, ...props }: React.ComponentProps<typeof MenuItemPartMenu>) {
  return <MenuItemPartMenu className={withClassMenu(rowMenu, className)} {...props} />
}

function MenuCheckboxItemMenu({ className, ...props }: React.ComponentProps<typeof MenuCheckboxItemPartMenu>) {
  return <MenuCheckboxItemPartMenu className={withClassMenu(rowMenu, className)} {...props} />
}

function MenuRadioItemMenu({ className, ...props }: React.ComponentProps<typeof MenuRadioItemPartMenu>) {
  return <MenuRadioItemPartMenu className={withClassMenu(rowMenu, className)} {...props} />
}

/* Keeps the highlight while its submenu is open; its chevron (the last svg) nudges toward it. */
function MenuSubTriggerMenu({ className, ...props }: React.ComponentProps<typeof MenuSubTriggerPartMenu>) {
  return (
    <MenuSubTriggerPartMenu
      className={withClassMenu(
        cn(
          rowMenu,
          "data-open:[anchor-name:--kf-hl]",
          "[&>svg:last-child]:transition-[translate] [&>svg:last-child]:duration-[calc(380ms*var(--kf-speed,1))] [&>svg:last-child]:ease-spring data-open:[&>svg:last-child]:translate-x-[calc(0.125rem*var(--kf-flourish,1))] rtl:data-open:[&>svg:last-child]:-translate-x-[calc(0.125rem*var(--kf-flourish,1))]",
          "motion-reduce:[&>svg:last-child]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Draw: the check's stroke draws in when its item turns on, and again as the sheetMenu unfolds.
   Works with any check path up to 24 units long (a 16 or 24 unit icon). */
function MenuItemIndicatorMenu({ className, ...props }: React.ComponentProps<typeof MenuItemIndicatorPartMenu>) {
  return (
    <MenuItemIndicatorPartMenu
      className={withClassMenu(
        cn(
          "[&_:is(path,polyline)]:[stroke-dasharray:24] [&_:is(path,polyline)]:[stroke-dashoffset:24]",
          "[&_:is(path,polyline)]:transition-[stroke-dashoffset] [&_:is(path,polyline)]:duration-[calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_:is(path,polyline)]:ease-house",
          "data-checked:[&_:is(path,polyline)]:[stroke-dashoffset:0] data-checked:[&_:is(path,polyline)]:delay-[calc(100ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
          "data-checked:[&_:is(path,polyline)]:starting:[stroke-dashoffset:24]",
          "group-data-starting-style/kf-menu:[&_:is(path,polyline)]:[stroke-dashoffset:24]!",
          "motion-reduce:[&_:is(path,polyline)]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { contextMenuMotion, MenuCheckboxItemMenu, MenuContentMenu, MenuItemMenu, MenuItemIndicatorMenu, MenuRadioItemMenu, MenuSubContentMenu, MenuSubTriggerMenu, MenuTriggerMenu };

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

const MenuCheckboxItemPart = MenuCheckboxItemMenu
const MenuContentPart = MenuContentMenu
const MenuItemPart = MenuItemMenu
const MenuItemIndicatorPart = MenuItemIndicatorMenu
const MenuRadioItemPart = MenuRadioItemMenu
const MenuSubContentPart = MenuSubContentMenu
const MenuSubTriggerPart = MenuSubTriggerMenu
const MenuTriggerPart = MenuTriggerMenu

/* Theming (inherited; each default preserves the original light/dark appearance):
   --menu-surface: Menu sheet (default: --popover)
   --menu-ink: Menu text (default: --popover-foreground)
   --menu-highlight: Row highlight (default: --accent)
   --menu-danger: Destructive text and highlight (default: --destructive)
   --menu-trigger: Trigger surface (default: --background, --accent in dark)
   --menu-radius: Sheet corners (default: 14px)
   --menu-item-radius: Row corners (default: 8px)
   --menu-row-height: Minimum row height (default: 2rem)
*/

/* Styled menu: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The sheet. Its motion (unfold, cascade, the gliding highlight) comes from the primitive;
   here the highlight gets its colour and radius, and turns red under a destructive row. */
const sheet = cn(
  "m-0 max-h-(--available-height) min-w-44 overflow-y-auto overscroll-contain border-0 p-1.5 outline-none",
  "rounded-[var(--menu-radius,14px)] bg-[var(--menu-surface,var(--popover))] text-[color:var(--menu-ink,var(--popover-foreground))]",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
  "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
  "before:rounded-[var(--menu-item-radius,8px)] before:bg-[var(--menu-highlight,var(--accent))]",
  "has-[[data-destructive][data-highlighted]]:before:bg-[color-mix(in_oklab,var(--menu-danger,var(--destructive))_10%,transparent)]",
  "has-[[data-disabled][data-highlighted]]:before:bg-[color-mix(in_oklab,var(--menu-highlight,var(--accent))_50%,transparent)]",
  /* As a sheet (presentation="sheet", or "auto" on small touch screens): UI SDK stretches it across
     the bottom of the screen, so it drops its own width, squares its bottom edge, leaves room for the
     home indicator and shows a grip. */
  "data-[presentation=sheet]:m-0 data-[presentation=sheet]:w-auto! data-[presentation=sheet]:min-w-0! data-[presentation=sheet]:max-w-none! data-[presentation=sheet]:rounded-b-none",
  "data-[presentation=sheet]:pt-6 data-[presentation=sheet]:pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
  "data-[presentation=sheet]:after:pointer-events-none data-[presentation=sheet]:after:absolute data-[presentation=sheet]:after:top-2 data-[presentation=sheet]:after:left-1/2 data-[presentation=sheet]:after:h-1 data-[presentation=sheet]:after:w-9 data-[presentation=sheet]:after:-translate-x-1/2 data-[presentation=sheet]:after:rounded-full data-[presentation=sheet]:after:bg-foreground/15 data-[presentation=sheet]:after:content-['']",
)

/* One row for every kind of item. No background of its own: the sheet's highlight glides under it,
   and that highlight is the focus indicator. */
const row = cn(
  "relative flex min-h-[var(--menu-row-height,2rem)] cursor-default items-center gap-2 rounded-[var(--menu-item-radius,8px)] px-2 py-1.5 text-[13px] leading-4 outline-none select-none",
  "data-highlighted:text-[color:var(--menu-ink,var(--accent-foreground))]",
  "data-disabled:text-muted-foreground/60 data-disabled:data-highlighted:text-muted-foreground/60",
  /* Rows without an icon keep the icon column when another row in the same menu has one. */
  "[[data-has-icons]>&:not([data-has-icon])]:ps-8 [[data-has-icons]>[role=group]>&:not([data-has-icon])]:ps-8",
)

const shortcut = "ms-auto ps-5 text-[12px] leading-4 tracking-[0.04em] text-muted-foreground"

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  )
}

/* The check. The primitive draws its stroke in. */
function Check() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-4"
    >
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

/* What the root shares with its parts: the menu as data, which parts were placed, and whether the
   menu only opens from a right-click area (it then unfolds from the pointer). */
type MenuPartKind = "content" | "trigger" | "context"
type MenuShared = {
  items: MenuData | undefined
  register: (kind: MenuPartKind) => () => void
  fromPointer: boolean
}
const MenuSharedContext = React.createContext<MenuShared | null>(null)

function useMenuPart(kind: MenuPartKind) {
  const shared = React.useContext(MenuSharedContext)
  const register = shared?.register
  React.useLayoutEffect(() => register?.(kind), [register, kind])
  return shared
}

/* Pass `items` to write the menu as data. Like UI SDK, the root then renders the content for you,
   unless you place a MenuContent of your own. */
/* A popover on wide screens and a sheet from the bottom edge on small touch screens (UI SDK's
   presentation="auto"). Pass presentation="popover" to keep it floating everywhere. */
function Menu({ speed, children, presentation = "auto", ...props }: React.ComponentProps<typeof MenuRoot> & SpeedProps) {
  const { items } = props
  const [placed, setPlaced] = React.useState({ content: 0, trigger: 0, context: 0 })
  const register = React.useCallback((kind: MenuPartKind) => {
    setPlaced((now) => ({ ...now, [kind]: now[kind] + 1 }))
    return () => setPlaced((now) => ({ ...now, [kind]: now[kind] - 1 }))
  }, [])
  const fromPointer = placed.context > 0 && placed.trigger === 0
  const shared = React.useMemo(() => ({ items, register, fromPointer }), [items, register, fromPointer])
  const hasContent =
    placed.content > 0 ||
    React.Children.toArray(children).some((child) => React.isValidElement(child) && child.type === MenuContent)
  return (
    <Speed speed={speed}>
      <MenuSharedContext value={shared}>
        <MenuRoot presentation={presentation} {...props}>
          {children}
          {items && !hasContent ? <MenuSheet /> : null}
        </MenuRoot>
      </MenuSharedContext>
    </Speed>
  )
}

/* A key by default. Pass `render` to use a button of your own instead. */
function MenuTrigger({
  className,
  ...props
}: React.ComponentProps<typeof MenuTriggerPart>) {
  useMenuPart("trigger")
  return (
    <MenuTriggerPart
      className={withClass(
        cn(
          "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          !props.render && [
            "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] bg-[var(--menu-trigger,var(--background))] px-3 text-[13px] leading-none font-medium whitespace-nowrap text-foreground select-none [&_svg]:size-4 [&_svg]:shrink-0",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
            "dark:bg-[var(--menu-trigger,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
            "hover:bg-[var(--menu-trigger,var(--muted))] data-open:bg-[var(--menu-trigger,var(--muted))] dark:hover:bg-[color-mix(in_oklab,var(--menu-trigger,var(--accent))_80%,transparent)] dark:data-open:bg-[color-mix(in_oklab,var(--menu-trigger,var(--accent))_80%,transparent)]",
            "active:shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_1px_rgb(0_0_0/0.04)]",
            "dark:active:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.05),0_1px_2px_rgb(0_0_0/0.5)]",
            "data-disabled:cursor-not-allowed data-disabled:opacity-40 data-disabled:active:scale-100",
          ],
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The area a right-click or a long press opens the menu from. It has no look of its own. */
function MenuContextTrigger({
  className,
  ...props
}: React.ComponentProps<typeof MenuContextTriggerPart>) {
  useMenuPart("context")
  return (
    <MenuContextTriggerPart
      className={withClass("outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", className)}
      {...props}
    />
  )
}

/* The sheet itself. With no children it renders the root's `items`. A menu that only opens from a
   right-click area sits right at the pointer and unfolds out of it. */
function MenuSheet<Payload = unknown>({
  className,
  sideOffset,
  style,
  children,
  ...props
}: React.ComponentProps<typeof MenuContentPart<Payload>>) {
  const shared = React.useContext(MenuSharedContext)
  const fromPointer = shared?.fromPointer ?? false
  return (
    <MenuContentPart<Payload>
      sideOffset={sideOffset ?? (fromPointer ? 2 : 6)}
      className={withClass(
        cn(
          sheet, fromPointer && contextMenuMotion,
        ),
        className,
      )}
      {...props}
      style={useSpeedStyle(style)}
    >
      {children ?? (shared?.items ? <MenuItems items={shared.items} /> : undefined)}
    </MenuContentPart>
  )
}

function MenuContent<Payload = unknown>(props: React.ComponentProps<typeof MenuContentPart<Payload>>) {
  useMenuPart("content")
  return <MenuSheet<Payload> {...props} />
}

function MenuItem({
  className,
  ...props
}: React.ComponentProps<typeof MenuItemPart>) {
  return (
    <MenuItemPart
      className={withClass(
        cn(
          row,
          "*:data-[slot=menu-shortcut]:ms-auto *:data-[slot=menu-shortcut]:ps-5 *:data-[slot=menu-shortcut]:text-[12px] *:data-[slot=menu-shortcut]:tracking-[0.04em] *:data-[slot=menu-shortcut]:text-muted-foreground",
          "data-destructive:text-[color:var(--menu-danger,var(--destructive))] data-destructive:data-highlighted:text-[color:var(--menu-danger,var(--destructive))]",
          "data-pending:cursor-progress data-pending:text-muted-foreground",
          "data-pending:after:ms-auto data-pending:after:size-3 data-pending:after:shrink-0 data-pending:after:animate-spin data-pending:after:rounded-full data-pending:after:border-[1.5px] data-pending:after:border-current data-pending:after:border-t-transparent motion-reduce:data-pending:after:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MenuShortcut({
  className,
  ...props
}: React.ComponentProps<typeof MenuShortcutPart>) {
  return <MenuShortcutPart className={withClass(shortcut, className)} {...props} />
}

function MenuCheckboxItem({
  className,
  ...props
}: React.ComponentProps<typeof MenuCheckboxItemPart>) {
  return <MenuCheckboxItemPart className={withClass(row, className)} {...props} />
}

function MenuRadioGroup<T extends string = string>({
  className,
  ...props
}: React.ComponentProps<typeof MenuRadioGroupPart<T>>) {
  return <MenuRadioGroupPart<T> className={className} {...props} />
}

function MenuRadioItem({
  className,
  ...props
}: React.ComponentProps<typeof MenuRadioItemPart>) {
  return <MenuRadioItemPart className={withClass(row, className)} {...props} />
}

/* The check of a checkbox or radio item, at the end of its row. It stays mounted so it can draw in and out. */
function MenuItemIndicator({
  className,
  children,
  keepMounted = true,
  ...props
}: React.ComponentProps<typeof MenuItemIndicatorPart>) {
  return (
    <MenuItemIndicatorPart
      keepMounted={keepMounted}
      className={withClass("order-last ms-auto flex size-4 shrink-0 items-center justify-center ps-0 [&>svg]:size-4", className)}
      {...props}
    >
      {children ?? <Check />}
    </MenuItemIndicatorPart>
  )
}

function MenuItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof MenuItemIconPart>) {
  return (
    <MenuItemIconPart
      className={withClass(
        cn(
          "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-4",
          "in-data-destructive:text-current in-data-highlighted:text-current",
          "rtl:data-mirror:-scale-x-100",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MenuGroup({
  className,
  ...props
}: React.ComponentProps<typeof MenuGroupPart>) {
  return <MenuGroupPart className={className} {...props} />
}

function MenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof MenuGroupLabelPart>) {
  return (
    <MenuGroupLabelPart
      className={withClass(
        cn(
          "px-2 pt-1.5 pb-1 text-[11px] leading-4 font-medium text-muted-foreground select-none",
          /* Lines up with the item text when the rows carry icons. */
          "[[data-has-icons]>&]:ps-8 [[data-has-icons]>[role=group]>&]:ps-8",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuSeparatorPart>) {
  return (
    <MenuSeparatorPart
      className={withClass("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function MenuSub(props: React.ComponentProps<typeof MenuSubRoot>) {
  return <MenuSubRoot {...props} />
}

/* A row that keeps its highlight while its submenu is open, with a chevron that points to it. */
function MenuSubTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuSubTriggerPart>) {
  return (
    <MenuSubTriggerPart
      className={withClass(
        cn(
          row,
          "data-open:text-[color:var(--menu-ink,var(--accent-foreground))]",
        ),
        className,
      )}
      {...props}
    >
      {mapChildren(children, (content) => (
        <>
          {content}
          <Chevron className="ms-auto -me-0.5 size-4 shrink-0 text-muted-foreground rtl:-scale-x-100" />
        </>
      ))}
    </MenuSubTriggerPart>
  )
}

function MenuSubContent<Payload = unknown>({
  className,
  sideOffset = 8,
  style,
  ...props
}: React.ComponentProps<typeof MenuSubContentPart<Payload>>) {
  return (
    <MenuSubContentPart<Payload>
      sideOffset={sideOffset}
      className={withClass(sheet, className)}
      {...props} style={useSpeedStyle(style)}
    />
  )
}

/* Renders a menu written as data with the styled parts above. */
function MenuItems({ items }: { items: MenuData }) {
  return items.map((entry, index) => {
    const item = typeof entry === "string" ? { value: entry, label: entry } : entry
    if (!("type" in item) || item.type === undefined || item.type === "item") {
      return (
        <MenuItem
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          shortcut={item.shortcut}
          closeOnSelect={item.closeOnSelect}
          destructive={item.destructive}
        >
          {item.label}
        </MenuItem>
      )
    }
    switch (item.type) {
      case "separator":
        return <MenuSeparator key={`separator-${index}`} />
      case "group":
        return (
          <MenuGroup key={`group-${index}`}>
            {item.label && <MenuGroupLabel>{item.label}</MenuGroupLabel>}
            <MenuItems items={item.items} />
          </MenuGroup>
        )
      case "checkbox":
        return (
          <MenuCheckboxItem
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            checked={item.checked}
            defaultChecked={item.defaultChecked}
            closeOnSelect={item.closeOnSelect}
          >
            {item.label}
            <MenuItemIndicator />
          </MenuCheckboxItem>
        )
      case "radio-group":
        return (
          <MenuRadioGroup
            key={item.name}
            name={item.name}
            value={item.value}
            defaultValue={item.defaultValue}
          >
            {item.label && <MenuGroupLabel>{item.label}</MenuGroupLabel>}
            {item.items.map((radio) => (
              <MenuRadioItem key={radio.value} value={radio.value} disabled={radio.disabled}>
                {radio.label}
                <MenuItemIndicator />
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        )
      case "submenu":
        return (
          <MenuSub key={`submenu-${index}`}>
            <MenuSubTrigger disabled={item.disabled}>{item.label}</MenuSubTrigger>
            <MenuSubContent>
              <MenuItems items={item.items} />
            </MenuSubContent>
          </MenuSub>
        )
    }
  })
}

export { Menu, MenuCheckboxItem, MenuContent, MenuContextTrigger, MenuGroup, MenuGroupLabel, MenuItem, MenuItemIcon, MenuItemIndicator, MenuItems, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuShortcut, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger };

export default Menu
