"use client"

import { Autocomplete as AutocompleteRoot, AutocompleteArrow as AutocompleteArrowPart, AutocompleteClear as AutocompleteClearPartAutocomplete, AutocompleteContent as AutocompleteContentPartAutocomplete, AutocompleteEmpty as AutocompleteEmptyPart, AutocompleteGroup as AutocompleteGroupPart, AutocompleteGroupLabel as AutocompleteGroupLabelPart, AutocompleteInput as AutocompleteInputPart, AutocompleteItem as AutocompleteItemPartAutocomplete, AutocompleteItemIcon as AutocompleteItemIconPart, AutocompleteItemText as AutocompleteItemTextPart, AutocompleteLabel as AutocompleteLabelPart, AutocompleteList as AutocompleteListPartAutocomplete, AutocompleteSeparator as AutocompleteSeparatorPart, AutocompleteStatus as AutocompleteStatusPart, AutocompleteTrigger as AutocompleteTriggerPartAutocomplete, createAutocompleteController, type ListData } from "@ui-sdk/react/autocomplete"
import * as React from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/primitives/autocomplete.tsx ----
/* Animated drop-in for `@ui-sdk/react/autocomplete`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours.

   - Content: Unfold from the field (scale 0.86, 6px blur, 8px toward the field, spring in, quick out).
     The fade, 8px slide and 0.95 scale are feedback; the deeper scale and the blur scale with --kf-flourish.
   - Cascade, press and the clear button's pop scale with --kf-flourish.
   - Items: Cascade in one after another as the suggestions open.
   - List: Glide, one highlight that springs from row to row (CSS anchor positioning).
   - Clear button: pops in. Trigger and clear: Press. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassAutocomplete<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/autocomplete"

const press =
  "transition-[scale,color,background-color,opacity] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--kf-flourish,1))] motion-reduce:transition-none!"

function AutocompleteContentAutocomplete({ className, ...props }: React.ComponentProps<typeof AutocompleteContentPartAutocomplete>) {
  return (
    <AutocompleteContentPartAutocomplete
      className={withClassAutocomplete(
        cn(
          "group/kf-content origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(380ms*var(--kf-speed,1))] ease-spring",
          "data-starting-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
          "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2",
          "data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2",
          /* As a sheet it slides up from the bottom edge instead, so no unfold, blur or nudge toward a trigger. */
          "data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:blur-none data-[presentation=sheet]:data-starting-style:translate-none data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:blur-none data-[presentation=sheet]:data-ending-style:translate-none",
          "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--kf-flourish,1))] data-ending-style:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The list carries the highlight: a `::before` that follows whichever suggestion is highlighted.
   Its neutral surface follows the text colour; give `before:bg-…` in className to change it. */
function AutocompleteListAutocomplete({ className, ...props }: React.ComponentProps<typeof AutocompleteListPartAutocomplete>) {
  return (
    <AutocompleteListPartAutocomplete
      className={withClassAutocomplete(
        cn(
          "relative isolate [anchor-scope:--kf-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:bg-[color-mix(in_oklch,currentColor_9%,transparent)] before:opacity-0",
          "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:transition-[top,right,bottom,left,opacity] before:duration-[calc(260ms*var(--kf-speed,1))] before:ease-spring",
          "has-[[data-highlighted]]:before:opacity-100",
          "motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Suggestions cascade while the content has its starting style, and anchor the highlight.
   Only opacity, translate and filter carry the delay, so hovering is never slowed. */
function AutocompleteItemAutocomplete({ className, ...props }: React.ComponentProps<typeof AutocompleteItemPartAutocomplete>) {
  return (
    <AutocompleteItemPartAutocomplete
      className={withClassAutocomplete(
        cn(
          "transition-[opacity,translate,filter] duration-[calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
          "group-data-starting-style/kf-content:translate-y-[calc(0.5rem*var(--kf-flourish,1))] group-data-starting-style/kf-content:opacity-0 group-data-starting-style/kf-content:blur-[calc(4px*var(--kf-flourish,1))]",
          "group-data-ending-style/kf-content:[transition-delay:0ms]",
          "group-data-starting-style/kf-content:transition-none",
          "data-highlighted:[anchor-name:--kf-hl]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AutocompleteTriggerAutocomplete({ className, ...props }: React.ComponentProps<typeof AutocompleteTriggerPartAutocomplete>) {
  return (
    <AutocompleteTriggerPartAutocomplete
      className={withClassAutocomplete(
        cn(
          press,
          "[&_svg]:transition-[rotate] [&_svg]:duration-[calc(420ms*var(--kf-speed,1))] [&_svg]:ease-spring data-open:[&_svg]:rotate-180 motion-reduce:[&_svg]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Only in the page while there is text, so it pops in from its starting style. */
function AutocompleteClearAutocomplete({ className, ...props }: React.ComponentProps<typeof AutocompleteClearPartAutocomplete>) {
  return (
    <AutocompleteClearPartAutocomplete
      className={withClassAutocomplete(
        cn(
          press, "duration-[calc(360ms*var(--kf-speed,1))] starting:scale-[calc(1-0.5*var(--kf-flourish,1))] starting:opacity-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { AutocompleteClearAutocomplete, AutocompleteContentAutocomplete, AutocompleteItemAutocomplete, AutocompleteListAutocomplete, AutocompleteTriggerAutocomplete };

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
   --autocomplete-face: Input and popup surfaces (default: --background / --popover).
   --autocomplete-ink: Input, label, matched and popup text (default: --foreground / --popover-foreground).
   --autocomplete-accent: Highlighted suggestion surface (default: --accent).
   --autocomplete-radius: Popup corners (default: 14px).
   --autocomplete-height: Input height (default: 2.25rem).
 */

/* Styled autocomplete: the animated primitive plus the Keyframery look. */


/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4 6 4 4 4-4" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  )
}

/* Renders no element of its own. */
/* A popover on wide screens and a sheet from the bottom edge on small touch screens (UI SDK's
   presentation="auto"). Pass presentation="popover" to keep it floating everywhere. */
function Autocomplete({ speed, presentation = "auto", ...props }: React.ComponentProps<typeof AutocompleteRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <AutocompleteRoot presentation={presentation} {...props} />
    </Speed>
  )
}

function AutocompleteLabel({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteLabelPart>) {
  return (
    <AutocompleteLabelPart
      className={withClass("text-[13px] leading-none font-medium text-[color:var(--autocomplete-ink,var(--foreground))] data-disabled:opacity-50", className)}
      {...props}
    />
  )
}

/* The row that holds the input, with the clear button and the trigger laid over its right
   edge. A leading svg sits over its left edge. */
function AutocompleteControl({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="autocomplete-control"
      className={cn(
        "group/control relative flex w-full items-center",
        "[&>svg]:pointer-events-none [&>svg]:absolute [&>svg]:top-2.5 [&>svg]:left-3 [&>svg]:size-4 [&>svg]:text-muted-foreground",
        "[&>svg]:transition-colors [&>svg]:duration-[calc(150ms*var(--kf-speed,1))] has-[input:focus-visible]:[&>svg]:text-[color:var(--autocomplete-ink,var(--foreground))] motion-reduce:[&>svg]:transition-none",
        className,
      )}
      {...props}
    />
  )
}

function AutocompleteInput({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteInputPart>) {
  return (
    <AutocompleteInputPart
      className={withClass(
        cn(
          "h-[var(--autocomplete-height,2.25rem)] w-full min-w-0 rounded-[10px] bg-[var(--autocomplete-face,var(--background))] px-3 text-[13px] text-[color:var(--autocomplete-ink,var(--foreground))] outline-none placeholder:text-muted-foreground",
          "[&::-webkit-search-cancel-button]:appearance-none",
          "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)]",
          "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)]",
          "transition-[box-shadow] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
          "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]",
          "focus-visible:ring-[3px] focus-visible:ring-ring/25 focus-visible:[--field-line:var(--ring)] dark:focus-visible:[--field-line:var(--ring)]",
          "aria-invalid:ring-destructive/25 aria-invalid:[--field-line:var(--destructive)] dark:aria-invalid:[--field-line:var(--destructive)]",
          "data-readonly:bg-muted/50",
          "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:text-muted-foreground",
          /* Room for what the control lays over it. */
          "group-has-[>svg]/control:pl-9",
          "group-has-[[data-slot=autocomplete-trigger]]/control:pr-9 group-has-[[data-slot=autocomplete-clear]]/control:pr-9",
          "group-has-[[data-slot=autocomplete-trigger]]/control:group-has-[[data-slot=autocomplete-clear]]/control:pr-16",
        ),
        className,
      )}
      {...props}
    />
  )
}

const controlButton =
  "absolute top-1 grid size-7 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none hover:bg-foreground/[0.06] hover:text-[color:var(--autocomplete-ink,var(--foreground))] focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-40 [&_svg]:size-4"

function AutocompleteTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AutocompleteTriggerPart>) {
  return (
    <AutocompleteTriggerPart
      className={withClass(
        cn(
          controlButton,
          "right-1",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <ChevronIcon />}
    </AutocompleteTriggerPart>
  )
}

/* Only in the page while there is text, so it enters from its starting style. */
function AutocompleteClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AutocompleteClearPart>) {
  return (
    <AutocompleteClearPart
      className={withClass(
        cn(
          controlButton,
          "right-1 group-has-[[data-slot=autocomplete-trigger]]/control:right-8 [&_svg]:size-3.5",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <XIcon />}
    </AutocompleteClearPart>
  )
}

function AutocompleteContent({
  className,
  children,
  sideOffset = 6,
  style,
  ...props
}: React.ComponentProps<typeof AutocompleteContentPart>) {
  return (
    <AutocompleteContentPart
      sideOffset={sideOffset}
      className={withClass(
        cn(
          "group/content flex w-(--anchor-width) min-w-[200px] flex-col rounded-[var(--autocomplete-radius,14px)] bg-[var(--autocomplete-face,var(--popover))] text-[color:var(--autocomplete-ink,var(--popover-foreground))] outline-none",
          "[--list-height:var(--available-height)]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
          "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
    /* As a sheet (presentation="sheet", or "auto" on small touch screens): UI SDK stretches it across
       the bottom of the screen, so it drops its own width, squares its bottom edge, leaves room for the
       home indicator and shows a grip. */
    "data-[presentation=sheet]:m-0 data-[presentation=sheet]:w-auto! data-[presentation=sheet]:min-w-0! data-[presentation=sheet]:max-w-none! data-[presentation=sheet]:rounded-b-none",
    "data-[presentation=sheet]:pt-6 data-[presentation=sheet]:pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
    /* UI SDK moves the input into a header at the top of the sheet; inset it like the list rows. */
    "data-[presentation=sheet]:[&>[data-slot=autocomplete-header]]:px-3 data-[presentation=sheet]:[&>[data-slot=autocomplete-header]]:pb-1",
    "data-[presentation=sheet]:after:pointer-events-none data-[presentation=sheet]:after:absolute data-[presentation=sheet]:after:top-2 data-[presentation=sheet]:after:left-1/2 data-[presentation=sheet]:after:h-1 data-[presentation=sheet]:after:w-9 data-[presentation=sheet]:after:-translate-x-1/2 data-[presentation=sheet]:after:rounded-full data-[presentation=sheet]:after:bg-foreground/15 data-[presentation=sheet]:after:content-['']",
        ),
        className,
      )}
      {...props} style={useSpeedStyle(style)}
    >
      {children ?? <AutocompleteList />}
    </AutocompleteContentPart>
  )
}

function AutocompleteArrow({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteArrowPart>) {
  return (
    <AutocompleteArrowPart
      className={withClass("size-2.5 rotate-45 rounded-[2px] bg-[var(--autocomplete-face,var(--popover))]", className)}
      {...props}
    />
  )
}

function AutocompleteList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AutocompleteListPart>) {
  return (
    <AutocompleteListPart
      className={withClass(
        cn(
          "max-h-[min(calc(var(--list-height,100vh)-8px),18rem)] scroll-py-1.5 overflow-y-auto overscroll-contain rounded-[var(--autocomplete-radius,14px)] p-1.5 outline-none",
          "group-has-[[data-slot=autocomplete-empty][data-empty]]/content:hidden",
          /* The gliding highlight, in the row's shape and colour. */
          "before:rounded-[8px] before:bg-[var(--autocomplete-accent,var(--accent))]",
        ),
        className,
      )}
      {...props}
    >
      {children ?? ((state) => <AutocompleteItems items={state.items as ListData<string>} />)}
    </AutocompleteListPart>
  )
}

function AutocompleteItem({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteItemPart>) {
  return (
    <AutocompleteItemPart
      className={withClass(
        cn(
          "group/item relative flex min-h-8 cursor-default items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-[13px] leading-[1.3] outline-none select-none",
          "data-highlighted:text-accent-foreground",
          "data-disabled:pointer-events-none data-disabled:opacity-40",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The matched part of the suggestion reads stronger; the rest steps back slightly. */
function AutocompleteItemText({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteItemTextPart>) {
  return (
    <AutocompleteItemTextPart
      className={withClass(
        cn(
          "min-w-0 flex-1 truncate",
          "data-matched:text-[color:color-mix(in_oklab,var(--autocomplete-ink,var(--foreground))_70%,transparent)] [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-[color:var(--autocomplete-ink,var(--foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AutocompleteItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteItemIconPart>) {
  return (
    <AutocompleteItemIconPart
      className={withClass("grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors duration-[calc(100ms*var(--kf-speed,1))] group-data-highlighted/item:text-[color:var(--autocomplete-ink,var(--foreground))] data-mirror:rtl:-scale-x-100 motion-reduce:transition-none! [&_svg]:size-4", className)}
      {...props}
    />
  )
}

function AutocompleteGroup({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteGroupPart>) {
  return <AutocompleteGroupPart className={withClass("flex flex-col", className)} {...props} />
}

function AutocompleteGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteGroupLabelPart>) {
  return (
    <AutocompleteGroupLabelPart
      className={withClass("px-2.5 pt-2 pb-1.5 text-[11px] leading-none font-medium text-muted-foreground select-none", className)}
      {...props}
    />
  )
}

function AutocompleteSeparator({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteSeparatorPart>) {
  return (
    <AutocompleteSeparatorPart
      className={withClass("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function AutocompleteEmpty({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteEmptyPart>) {
  return (
    <AutocompleteEmptyPart
      className={withClass("hidden px-3 py-6 text-center text-[13px] text-muted-foreground data-empty:block data-loading:block", className)}
      {...props}
    />
  )
}

function AutocompleteStatus({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteStatusPart>) {
  return (
    <AutocompleteStatusPart
      className={withClass("px-4 pt-3 pb-1 text-[12px] text-muted-foreground tabular-nums empty:hidden", className)}
      {...props}
    />
  )
}

/* Renders suggestions passed as data with the styled parts above. */
function AutocompleteItems({ items }: { items?: ListData<string> }) {
  return (items ?? []).map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <AutocompleteItem key={entry} value={entry}>
          <AutocompleteItemText />
        </AutocompleteItem>
      )
    }
    if ("type" in entry && entry.type === "separator") {
      return <AutocompleteSeparator key={`separator-${index}`} />
    }
    if ("type" in entry && entry.type === "group") {
      return (
        <AutocompleteGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <AutocompleteGroupLabel>{entry.label}</AutocompleteGroupLabel>}
          <AutocompleteItems items={entry.items} />
        </AutocompleteGroup>
      )
    }
    const { value, label, disabled, keywords } = entry
    return (
      <AutocompleteItem
        key={value}
        value={value}
        label={label}
        disabled={disabled}
        keywords={keywords}
      >
        <AutocompleteItemText />
      </AutocompleteItem>
    )
  })
}

export { Autocomplete, AutocompleteArrow, AutocompleteClear, AutocompleteContent, AutocompleteControl, AutocompleteEmpty, AutocompleteGroup, AutocompleteGroupLabel, AutocompleteInput, AutocompleteItem, AutocompleteItemIcon, AutocompleteItems, AutocompleteItemText, AutocompleteLabel, AutocompleteList, AutocompleteSeparator, AutocompleteStatus, AutocompleteTrigger, createAutocompleteController };

const AutocompleteClearPart = AutocompleteClearAutocomplete
const AutocompleteContentPart = AutocompleteContentAutocomplete
const AutocompleteItemPart = AutocompleteItemAutocomplete
const AutocompleteListPart = AutocompleteListAutocomplete
const AutocompleteTriggerPart = AutocompleteTriggerAutocomplete

export default Autocomplete
