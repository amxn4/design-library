"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { TriggerMenuContent as TriggerMenuContentPart, TriggerMenuItem as TriggerMenuItemPart, TriggerMenuList as TriggerMenuListPart, createTriggerMenuController, textFieldAdapter, TriggerMenu as TriggerMenu2, type TriggerMenuData, TriggerMenuEmpty as TriggerMenuEmpty2, TriggerMenuGroup as TriggerMenuGroup2, TriggerMenuGroupLabel as TriggerMenuGroupLabel2, TriggerMenuHint as TriggerMenuHint2, TriggerMenuInput as TriggerMenuInput2, TriggerMenuItemIcon as TriggerMenuItemIcon2, TriggerMenuProps, TriggerMenuSeparator as TriggerMenuSeparator2, TriggerMenuStatus as TriggerMenuStatus2, TriggerMenuDataItem } from "@ui-sdk/react/trigger-menu"

// ---- inlined from registry/components/keyframery/primitives/trigger-menu.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesTriggerMenu<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function TriggerMenuContentPrimitivesTriggerMenu({ className, ...props }: React.ComponentProps<typeof TriggerMenuContentPart>) {
  return (
    <TriggerMenuContentPart
      className={withClassPrimitivesTriggerMenu(
        cn(
          "group/kf-tm origin-(--transform-origin)",
          "[transition:opacity_calc(380ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(380ms*var(--kf-speed,1))_var(--ease-spring),translate_calc(380ms*var(--kf-speed,1))_var(--ease-spring),filter_calc(380ms*var(--kf-speed,1))_var(--ease-spring)]",
          "data-[side=bottom]:[--kf-from:0_-8px] data-[side=top]:[--kf-from:0_8px] data-[side=left]:[--kf-from:8px_0] data-[side=right]:[--kf-from:-8px_0]",
          "data-starting-style:[translate:var(--kf-from,0_0)] data-starting-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
          "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--kf-flourish,1))]",
          "data-ending-style:[transition:opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(150ms*var(--kf-speed,1))_var(--ease-house),translate_calc(150ms*var(--kf-speed,1))_var(--ease-house),filter_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TriggerMenuListPrimitivesTriggerMenu({ className, ...props }: React.ComponentProps<typeof TriggerMenuListPart>) {
  return (
    <TriggerMenuListPart
      className={withClassPrimitivesTriggerMenu(
        cn(
          /* Cascade: the list's children, one after another, while the content unfolds. */
          "[&>*]:transition-[opacity,translate,filter] [&>*]:duration-[calc(420ms*var(--kf-speed,1))] [&>*]:ease-spring",
          "[&>*]:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
          "group-data-starting-style/kf-tm:[&>*]:translate-y-[calc(0.5rem*var(--kf-flourish,1))] group-data-starting-style/kf-tm:[&>*]:opacity-0 group-data-starting-style/kf-tm:[&>*]:blur-[calc(4px*var(--kf-flourish,1))]",
          "group-data-ending-style/kf-tm:[&>*]:[transition-delay:0ms]",
          "group-data-starting-style/kf-tm:[&>*]:[transition:none]",
          /* Glide */
          "relative isolate [anchor-scope:--kf-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "has-[[data-highlighted]]:before:block starting:before:opacity-0",
          "motion-reduce:[&>*]:[transition:none] motion-reduce:before:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TriggerMenuItemPrimitivesTriggerMenu<T = string>({ className, ...props }: React.ComponentProps<typeof TriggerMenuItemPart<T>>) {
  return <TriggerMenuItemPart<T> className={withClassPrimitivesTriggerMenu("data-highlighted:[anchor-name:--kf-hl]", className)} {...props} />
}

export { TriggerMenuContentPrimitivesTriggerMenu, TriggerMenuItemPrimitivesTriggerMenu, TriggerMenuListPrimitivesTriggerMenu }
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

/* The sheet. Its motion comes from the primitive. */
const sheet = cn(
  "group/content m-0 flex w-[var(--trigger-menu-width,16rem)] flex-col border-0 p-0 outline-none",
  "[--list-height:var(--available-height)]",
  "rounded-[var(--trigger-menu-radius,14px)] bg-[var(--trigger-menu-face,var(--popover))] text-[color:var(--trigger-menu-ink,var(--popover-foreground))]",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
  "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
)

/* One row per suggestion. Focus stays in the field; the list's gliding highlight is the cursor. */
const row = cn(
  "group/item relative flex min-h-8 cursor-default items-center gap-2 rounded-[var(--trigger-menu-item-radius,8px)] px-2 py-1.5 text-[13px] leading-4 outline-none select-none",
  "data-highlighted:text-[color:var(--trigger-menu-ink,var(--accent-foreground))]",
  "data-disabled:text-muted-foreground/60 data-disabled:data-highlighted:text-muted-foreground/60",
  /* Rows without an icon keep the icon column when another row in the list has one. */
  "[[data-has-icons]_&:not([data-has-icon])]:ps-8",
)

function TriggerMenu<T = string>({ speed, ...props }: TriggerMenuProps<T> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <TriggerMenu2<T> {...props} />
    </Speed>
  )
}

/* The field people type in: a textarea by default, an input through `render`. */
function TriggerMenuInput({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuInput2>) {
  return (
    <TriggerMenuInput2
      className={withClass(
        cn(
          "block min-h-9 w-full min-w-0 resize-none rounded-[10px] bg-[var(--trigger-menu-face,var(--background))] px-3 py-2 text-[13px] leading-5 text-[color:var(--trigger-menu-ink,var(--foreground))] outline-none placeholder:text-muted-foreground",
          "[field-sizing:content] [&:is(textarea)]:min-h-[var(--trigger-menu-height,84px)]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
          "transition-shadow duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none!",
          "hover:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
          "focus-visible:shadow-[0_0_0_1px_var(--ring)] focus-visible:ring-[3px] focus-visible:ring-ring/25 dark:focus-visible:shadow-[0_0_0_1px_var(--ring)]",
          "aria-invalid:shadow-[0_0_0_1px_var(--destructive)] aria-invalid:focus-visible:ring-destructive/25 dark:aria-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          "disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-[var(--trigger-menu-face,color-mix(in_oklab,var(--muted)_40%,transparent))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TriggerMenuContent({
  className,
  children,
  sideOffset = 6,
  style,
  ...props
}: React.ComponentProps<typeof TriggerMenuContentPrimitivesTriggerMenu>) {
  return (
    <TriggerMenuContentPrimitivesTriggerMenu
      sideOffset={sideOffset}
      className={withClass(sheet, className)}
      {...props} style={useSpeedStyle(style)}
    >
      {children ?? <TriggerMenuList />}
    </TriggerMenuContentPrimitivesTriggerMenu>
  )
}

function TriggerMenuList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TriggerMenuListPrimitivesTriggerMenu>) {
  return (
    <TriggerMenuListPrimitivesTriggerMenu
      className={withClass(
        cn(
          "max-h-[min(calc(var(--list-height,100vh)-8px),18rem)] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 outline-none",
          "aria-busy:opacity-60 before:rounded-[var(--trigger-menu-item-radius,8px)] before:bg-[var(--trigger-menu-accent,var(--accent))]",
          "has-[[data-disabled][data-highlighted]]:before:bg-[color-mix(in_oklab,var(--trigger-menu-accent,var(--accent))_50%,transparent)]",
          "group-has-[[data-slot=trigger-menu-empty][data-empty]]/content:hidden",
        ),
        className,
      )}
      {...props}
    >
      {children ?? ((state) => <TriggerMenuItems items={state.items} />)}
    </TriggerMenuListPrimitivesTriggerMenu>
  )
}

function TriggerMenuItem<T = string>({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItemPrimitivesTriggerMenu<T>>) {
  return <TriggerMenuItemPrimitivesTriggerMenu<T> className={withClass(row, className)} {...props} />
}

function TriggerMenuItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItemIcon2>) {
  return (
    <TriggerMenuItemIcon2
      className={withClass(
        cn(
          "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-4",
          "group-data-highlighted/item:text-current",
          "rtl:data-mirror:-scale-x-100",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TriggerMenuGroup({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroup2>) {
  return <TriggerMenuGroup2 className={withClass("flex flex-col", className)} {...props} />
}

function TriggerMenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroupLabel2>) {
  return (
    <TriggerMenuGroupLabel2
      className={withClass("px-2 pt-1.5 pb-1 text-[11px] leading-4 font-medium text-muted-foreground select-none", className)}
      {...props}
    />
  )
}

function TriggerMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuSeparator2>) {
  return (
    <TriggerMenuSeparator2
      className={withClass("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

/* Shown while nothing matches. Rendering it keeps the menu open with no matches. */
function TriggerMenuEmpty({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuEmpty2>) {
  return (
    <TriggerMenuEmpty2
      className={withClass("hidden px-3 py-5 text-center text-[13px] text-muted-foreground data-empty:block data-loading:block", className)}
      {...props}
    />
  )
}

/* A polite live region. Hidden from sight by default, heard by screen readers. */
function TriggerMenuStatus({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuStatus2>) {
  return <TriggerMenuStatus2 className={withClass("sr-only", className)} {...props} />
}

/* Ghost text at the caret for the arguments still to type. */
function TriggerMenuHint({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuHint2>) {
  return (
    <TriggerMenuHint2
      className={withClass("pointer-events-none text-[13px] text-muted-foreground/70 select-none", className)}
      {...props}
    />
  )
}

/* Renders suggestions passed as data with the styled parts above. */
function TriggerMenuItems({ items }: { items?: TriggerMenuData<unknown> }) {
  return (items ?? []).map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <TriggerMenuItem key={entry} value={entry} label={entry}>
          {entry}
        </TriggerMenuItem>
      )
    }
    if ("type" in entry && entry.type === "separator") {
      return <TriggerMenuSeparator key={`separator-${index}`} />
    }
    if ("type" in entry && entry.type === "group") {
      return (
        <TriggerMenuGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <TriggerMenuGroupLabel>{entry.label}</TriggerMenuGroupLabel>}
          <TriggerMenuItems items={entry.items} />
        </TriggerMenuGroup>
      )
    }
    const { value, label, disabled, keywords } = entry
    return (
      <TriggerMenuItem<unknown>
        key={typeof value === "string" ? value : index}
        value={value}
        label={label}
        disabled={disabled}
        keywords={keywords}
      >
        {label}
      </TriggerMenuItem>
    )
  })
}

export type { TriggerMenuData, TriggerMenuDataItem }
export { createTriggerMenuController, textFieldAdapter, TriggerMenu, TriggerMenuContent, TriggerMenuEmpty, TriggerMenuGroup, TriggerMenuGroupLabel, TriggerMenuHint, TriggerMenuInput, TriggerMenuItem, TriggerMenuItemIcon, TriggerMenuItems, TriggerMenuList, TriggerMenuSeparator, TriggerMenuStatus }

export default TriggerMenu
