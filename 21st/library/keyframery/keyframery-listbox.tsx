"use client"

import { Listbox as ListboxPart, ListboxGroup as ListboxGroupPart, ListboxGroupLabel as ListboxGroupLabelPart, ListboxItem as ListboxItemPartListbox, ListboxItemIcon as ListboxItemIconPart, ListboxItemIndicator as ListboxItemIndicatorPartListbox, ListboxSeparator as ListboxSeparatorPart, createListboxController, type ListData, type ListboxProps } from "@ui-sdk/react/listbox"
import * as React from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/listbox.tsx ----
/* Animated drop-in for `@ui-sdk/react/listbox`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours.

   - Glide: one highlight springs from row to row (CSS anchor positioning): to the row under the
     pointer, or to the focused row while the list has focus. Its neutral surface follows the text
     colour; give `before:bg-…` and `before:rounded-…` to restyle it.
   - Draw: a chosen row's check draws itself and pops in (`ease-pop`, 0.6 to 1). The draw and
     the pop scale with --kf-flourish; at 0 the check is simply there. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassListbox<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/listbox"

function ListboxListbox<T = string, Multiple extends boolean | undefined = false>({
  className,
  ...props
}: ListboxProps<T, Multiple>) {
  /* Ready after the first paint: an indicator that mounts from then on draws in (see ListboxItemIndicatorListbox). */
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(timer)
  }, [])
  return (
    <ListboxPart<T, Multiple>
      {...({
        ...props,
        "data-kf-ready": ready || undefined,
        className: withClassListbox(
          cn(
            "group/kf-lb relative isolate [anchor-scope:--kf-hl]",
            "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
            "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
            "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
            "has-[[data-slot=listbox-item]:hover]:before:block focus-within:has-[[data-highlighted]]:before:block starting:before:opacity-0",
            "motion-reduce:before:[transition:none]!",
          ),
          className,
        ),
      } as ListboxProps<T, Multiple>)}
    />
  )
}

/* The highlight follows the pointer; without one, the focused row. */
function ListboxItemListbox<T = string>({ className, ...props }: React.ComponentProps<typeof ListboxItemPartListbox<T>>) {
  return (
    <ListboxItemPartListbox<T>
      className={withClassListbox(
        cn(
          "hover:[anchor-name:--kf-hl] data-highlighted:[anchor-name:--kf-hl]",
          "group-has-[[data-slot=listbox-item]:hover]/kf-lb:data-highlighted:not-hover:[anchor-name:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Draw: the check's stroke draws in as its row is chosen, and the check pops.
   Works with any check path up to 24 units long. */
function ListboxItemIndicatorListbox({ className, ...props }: React.ComponentProps<typeof ListboxItemIndicatorPartListbox>) {
  return (
    <ListboxItemIndicatorPartListbox
      className={withClassListbox(
        cn(
          "[&_:is(path,polyline)]:[stroke-dasharray:24] [&_:is(path,polyline)]:[stroke-dashoffset:24]",
          "[&_:is(path,polyline)]:transition-[stroke-dashoffset] [&_:is(path,polyline)]:duration-[calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_:is(path,polyline)]:ease-house",
          "data-selected:[&_:is(path,polyline)]:[stroke-dashoffset:0] data-selected:[&_:is(path,polyline)]:delay-[calc(75ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
          /* An indicator that mounts already chosen draws in too, but only once the list is ready, so rows chosen
             when the page loads show their check as it is. */
          "group-data-kf-ready/kf-lb:data-selected:[&_:is(path,polyline)]:starting:[stroke-dashoffset:24]",
          /* The pop is a transition, not an animation: it runs when a row is chosen, never on load. */
          "[&_svg]:[scale:calc(1_-_0.4*var(--kf-flourish,1))] [&_svg]:[transition:scale_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-selected:[&_svg]:[scale:1] data-selected:[&_svg]:[transition:scale_calc(380ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)]",
          "group-data-kf-ready/kf-lb:data-selected:[&_svg]:starting:[scale:calc(1_-_0.4*var(--kf-flourish,1))]",
          "motion-reduce:[&_:is(path,polyline)]:transition-none motion-reduce:[&_svg]:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { ListboxListbox, ListboxItemListbox, ListboxItemIndicatorListbox };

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

const ListboxRoot = ListboxListbox
const ListboxItemPart = ListboxItemListbox
const ListboxItemIndicatorPart = ListboxItemIndicatorListbox

/* Theming (inherited; each default preserves the original light/dark appearance):
   --listbox-surface: List frame (default: --background)
   --listbox-ink: Option text and check (default: --foreground)
   --listbox-highlight: Gliding highlight (default: --accent)
   --listbox-selected: Multiple-selection box (default: --primary)
   --listbox-radius: Frame corners (default: 12px)
   --listbox-item-radius: Option corners (default: 8px)
   --listbox-row-height: Minimum option height (default: 2rem)
*/

/* Styled listbox: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

/* The frame is a field that holds rows. It takes the field's focus ring while a row inside
   has keyboard focus. */
function Listbox<T = string, Multiple extends boolean | undefined = false>({
  speed,
  className,
  ...props
}: ListboxProps<T, Multiple> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ListboxRoot<T, Multiple>
        {...({
          ...props,
          /* With no children, the root's `items` render as styled rows. */
          children:
            props.children ??
            (props.items ? (state: { items?: ListData<unknown> }) => <ListboxItems items={state.items} /> : undefined),
          className: withClass(
            cn(
              "group/listbox flex max-h-72 flex-col gap-px overflow-y-auto overscroll-contain rounded-[var(--listbox-radius,12px)] bg-[var(--listbox-surface,var(--background))] p-1.5 text-[13px] outline-none scroll-py-1.5",
              "data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overflow-y-hidden",
              "shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
              "transition-shadow duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none!",
              "before:rounded-[var(--listbox-item-radius,8px)] before:bg-[var(--listbox-highlight,var(--accent))]",
              "hover:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
              "has-focus-visible:shadow-[0_0_0_1px_var(--ring)] has-focus-visible:ring-[3px] has-focus-visible:ring-ring/25 dark:has-focus-visible:shadow-[0_0_0_1px_var(--ring)]",
              "focus-visible:shadow-[0_0_0_1px_var(--ring)] focus-visible:ring-[3px] focus-visible:ring-ring/25 dark:focus-visible:shadow-[0_0_0_1px_var(--ring)]",
              "aria-invalid:shadow-[0_0_0_1px_var(--destructive)] dark:aria-invalid:shadow-[0_0_0_1px_var(--destructive)]",
              "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:bg-muted/40",
            ),
            className,
          ),
        } as ListboxProps<T, Multiple>)}
      />
    </Speed>
  )
}

/* A row. No background of its own: the primitive's highlight glides under it. */
function ListboxItem<T = string>({
  className,
  ...props
}: React.ComponentProps<typeof ListboxItemPart<T>>) {
  return (
    <ListboxItemPart<T>
      className={withClass(
        cn(
          "group/item relative flex min-h-[var(--listbox-row-height,2rem)] shrink-0 cursor-default items-center gap-2 rounded-[var(--listbox-item-radius,8px)] px-2 py-1.5 leading-4 text-[color:var(--listbox-ink,var(--foreground))] outline-none select-none",
          "data-disabled:cursor-not-allowed data-disabled:text-muted-foreground/60",
          "group-data-readonly/listbox:cursor-default",
          "[[data-has-icons]_&:not([data-has-icon])]:ps-8",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The selection mark. A single list shows a check; a multiple list a small box that fills.
   The primitive draws the check and pops the mark in. */
function ListboxItemIndicator({
  className,
  children,
  keepMounted = true,
  ...props
}: React.ComponentProps<typeof ListboxItemIndicatorPart>) {
  return (
    <ListboxItemIndicatorPart
      keepMounted={keepMounted}
      className={withClass(
        cn(
          "ms-auto grid size-4 shrink-0 place-items-center text-[color:var(--listbox-ink,var(--foreground))] [&_svg]:size-4",
          /* Multiple: a small box, empty until chosen. */
          "group-aria-multiselectable/listbox:rounded-[5px] group-aria-multiselectable/listbox:text-primary-foreground group-aria-multiselectable/listbox:[&_svg]:size-3",
          "group-aria-multiselectable/listbox:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.18)] dark:group-aria-multiselectable/listbox:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]",
          "group-aria-multiselectable/listbox:transition-[background-color,box-shadow] group-aria-multiselectable/listbox:duration-[calc(150ms*var(--kf-speed,1))]",
          "group-aria-multiselectable/listbox:data-selected:bg-[var(--listbox-selected,var(--primary))] group-aria-multiselectable/listbox:data-selected:shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.2)]",
          "dark:group-aria-multiselectable/listbox:data-selected:shadow-[inset_0_1px_0_rgb(255_255_255/0.6)]",
          "group-aria-multiselectable/listbox:[&_svg]:[stroke-width:2] group-data-disabled/item:opacity-50",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <CheckIcon />}
    </ListboxItemIndicatorPart>
  )
}

function ListboxItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof ListboxItemIconPart>) {
  return (
    <ListboxItemIconPart
      className={withClass(
        cn(
          "grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors duration-[calc(150ms*var(--kf-speed,1))] [&_svg]:size-4",
          "group-data-highlighted/item:text-current group-data-highlighted/item:duration-0 group-data-selected/item:text-[color:var(--listbox-ink,var(--foreground))]",
          "rtl:data-mirror:-scale-x-100 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ListboxGroup({
  className,
  ...props
}: React.ComponentProps<typeof ListboxGroupPart>) {
  return <ListboxGroupPart className={withClass("flex flex-col gap-px", className)} {...props} />
}

function ListboxGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof ListboxGroupLabelPart>) {
  return (
    <ListboxGroupLabelPart
      className={withClass(
        cn(
          "px-2 pt-1.5 pb-1 text-[11px] leading-4 font-medium text-muted-foreground select-none",
          "[[data-has-icons]_&]:ps-8",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ListboxSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ListboxSeparatorPart>) {
  return (
    <ListboxSeparatorPart
      className={withClass(
        cn(
          "-mx-1.5 my-1 h-px shrink-0 bg-border",
          "group-data-[orientation=horizontal]/listbox:mx-1 group-data-[orientation=horizontal]/listbox:my-0 group-data-[orientation=horizontal]/listbox:h-auto group-data-[orientation=horizontal]/listbox:w-px",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Renders items passed as data with the styled parts above. */
function ListboxItems({ items }: { items?: ListData<unknown> }) {
  return (items ?? []).map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <ListboxItem key={entry} value={entry}>
          {entry}
          <ListboxItemIndicator />
        </ListboxItem>
      )
    }
    if ("type" in entry && entry.type === "separator") {
      return <ListboxSeparator key={`separator-${index}`} />
    }
    if ("type" in entry && entry.type === "group") {
      return (
        <ListboxGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <ListboxGroupLabel>{entry.label}</ListboxGroupLabel>}
          <ListboxItems items={entry.items} />
        </ListboxGroup>
      )
    }
    const { value, label, disabled } = entry
    return (
      <ListboxItem<unknown>
        key={typeof value === "string" ? value : index}
        value={value}
        label={label}
        disabled={disabled}
      >
        {label}
        <ListboxItemIndicator />
      </ListboxItem>
    )
  })
}

export { createListboxController, Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIcon, ListboxItemIndicator, ListboxItems, ListboxSeparator };

export default Listbox
