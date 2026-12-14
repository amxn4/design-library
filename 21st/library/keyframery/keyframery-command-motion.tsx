"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Command as CommandPart, CommandGroupLabel as CommandGroupLabelPart, CommandItem as CommandItemPart, CommandList as CommandListPart, CommandData, CommandEmpty as CommandEmpty2, CommandGroup as CommandGroup2, CommandInput as CommandInput2, CommandItemIcon as CommandItemIcon2, CommandItemText as CommandItemText2, CommandPage as CommandPage2, CommandSeparator as CommandSeparator2, CommandShortcut as CommandShortcut2, CommandStatus as CommandStatus2, createCommandController } from "@ui-sdk/react/command"

// ---- inlined from registry/components/keyframery/primitives/command.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCommand<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* With `items`, UI SDK's Command draws a list of its own unless it finds its CommandList among the children.
   A wrapped list like the one below is found only once it mounts, and in UI SDK beta.23 (vercel-labs/ui#1282, still open at beta.24) the brief second list
   leaves the highlight following a list that is gone: arrow keys, hover and search stop highlighting. Children
   passed as a function tell UI SDK the list is already placed, so only the list you wrote renders. */
const listMark = Symbol.for("keyframery.command-list")

function hasList(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some(
    (child) =>
      React.isValidElement<{ children?: React.ReactNode }>(child) &&
      (child.type === CommandListPart ||
        (typeof child.type !== "string" && listMark in child.type) ||
        hasList(child.props.children)),
  )
}

function CommandPrimitivesCommand({ children, ...props }: React.ComponentProps<typeof CommandPart>) {
  const placed = props.items !== undefined && typeof children !== "function" && hasList(children as React.ReactNode)
  return <CommandPart {...props}>{placed ? () => children as React.ReactNode : children}</CommandPart>
}

/* Only opacity, translate and filter transition here, so the delay never slows a hover. */
const arrive = cn(
  "transition-[opacity,translate,filter] duration-[calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
  "starting:translate-x-[calc(1.5rem*var(--kf-flourish,1))] starting:opacity-0 starting:blur-[calc(6px*var(--kf-flourish,1))]",
  "motion-reduce:transition-none!",
)

/* The list carries the highlight: a `::before` that follows the highlighted command. Its neutral
   surface follows the text colour; give `before:bg-…` in className to change it. */
function CommandListPrimitivesCommand({ className, ...props }: React.ComponentProps<typeof CommandListPart>) {
  return (
    <CommandListPart
      className={withClassPrimitivesCommand(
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

function CommandItemPrimitivesCommand({ className, ...props }: React.ComponentProps<typeof CommandItemPart>) {
  return (
    <CommandItemPart className={withClassPrimitivesCommand(
      cn(
        arrive, "data-highlighted:[anchor-name:--kf-hl]",
      ),
      className,
    )} {...props} />
  )
}

function CommandGroupLabelPrimitivesCommand({ className, ...props }: React.ComponentProps<typeof CommandGroupLabelPart>) {
  return <CommandGroupLabelPart className={withClassPrimitivesCommand(arrive, className)} {...props} />
}

/* The list renders the command's items, so Command knows it is placed. */
Object.assign(CommandListPrimitivesCommand, { [listMark]: true })

export { CommandPrimitivesCommand, CommandGroupLabelPrimitivesCommand, CommandItemPrimitivesCommand, CommandListPrimitivesCommand }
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

/* The palette is a sheet: the search row on top, the commands below. */
function Command({ speed, className, ...props }: React.ComponentProps<typeof CommandPrimitivesCommand> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <CommandPrimitivesCommand
        className={withClass(
          cn(
            "group/command flex w-full flex-col overflow-hidden rounded-[var(--command-radius,14px)] bg-[var(--command-face,var(--popover))] text-[color:var(--command-ink,var(--popover-foreground))]",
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

/* The search row: a leading svg, the input, and anything after it, over a hairline. */
function CommandSearch({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-search"
      className={cn(
        "flex h-12 shrink-0 items-center gap-[var(--command-gap,0.625rem)] border-b border-border px-4 text-muted-foreground",
        "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:transition-colors [&>svg]:duration-[calc(150ms*var(--kf-speed,1))] has-[input:focus-visible]:[&>svg]:text-[color:var(--command-ink,var(--foreground))] motion-reduce:[&>svg]:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/* Bare text in the search row: the sheet is the field, so focus shows on the row's icon
   and the caret, not as a ring around the whole palette. */
function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandInput2>) {
  return (
    <CommandInput2
      className={withClass(
        cn(
          "h-full min-w-0 flex-1 bg-transparent text-[14px] text-[color:var(--command-ink,var(--foreground))] outline-none placeholder:text-muted-foreground",
          "[&::-webkit-search-cancel-button]:appearance-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* With no children it renders the commands passed to `<Command items>` as styled rows. */
function CommandList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandListPrimitivesCommand>) {
  return (
    <CommandListPrimitivesCommand
      className={withClass(
        cn(
          "max-h-[320px] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 outline-none",
          "group-has-[[data-slot=command-empty][data-empty]]/command:hidden",
          /* The gliding highlight, in the row's shape and colour. */
          "before:rounded-[8px] before:bg-[var(--command-accent,var(--accent))]",
        ),
        className,
      )}
      {...props}
    >
      {children ?? ((state) => (state.items ? <CommandItems items={state.items} /> : null))}
    </CommandListPrimitivesCommand>
  )
}

/* Renders no element. Its commands arrive by the primitive's cascade. */
function CommandPage(props: React.ComponentProps<typeof CommandPage2>) {
  return <CommandPage2 {...props} />
}

function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemPrimitivesCommand>) {
  return (
    <CommandItemPrimitivesCommand
      className={withClass(
        cn(
          "group/item relative flex h-[var(--command-row-height,2.25rem)] cursor-default items-center gap-[var(--command-gap,0.625rem)] rounded-[8px] px-2.5 text-[13px] leading-none outline-none select-none",
          "data-highlighted:text-accent-foreground",
          "data-disabled:pointer-events-none data-disabled:opacity-40",
          "data-pending:cursor-progress data-pending:opacity-60",
        ),
        className,
      )}
      {...props}
    />
  )
}

function CommandItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemIcon2>) {
  return (
    <CommandItemIcon2
      className={withClass("grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors duration-[calc(100ms*var(--kf-speed,1))] group-data-highlighted/item:text-[color:var(--command-ink,var(--foreground))] data-mirror:rtl:-scale-x-100 motion-reduce:transition-none! [&_svg]:size-4", className)}
      {...props}
    />
  )
}

/* The matched part reads stronger; the rest steps back. */
function CommandItemText({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemText2>) {
  return (
    <CommandItemText2
      className={withClass(
        cn(
          "min-w-0 flex-1 truncate leading-[1.3]",
          "data-matched:text-[color:color-mix(in_oklab,var(--command-ink,var(--foreground))_70%,transparent)] [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-[color:var(--command-ink,var(--foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<typeof CommandShortcut2>) {
  return (
    <CommandShortcut2
      className={withClass("ml-auto shrink-0 pl-3 text-[12px] tracking-[0.08em] text-muted-foreground tabular-nums", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandGroup2>) {
  return <CommandGroup2 className={withClass("flex flex-col", className)} {...props} />
}

function CommandGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof CommandGroupLabelPrimitivesCommand>) {
  return (
    <CommandGroupLabelPrimitivesCommand
      className={withClass("px-2.5 pt-2.5 pb-1.5 text-[11px] leading-none font-medium text-muted-foreground select-none", className)}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandSeparator2>) {
  return (
    <CommandSeparator2
      className={withClass("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandEmpty2>) {
  return (
    <CommandEmpty2
      className={withClass("hidden px-4 py-10 text-center text-[13px] text-muted-foreground data-empty:block data-loading:block", className)}
      {...props}
    />
  )
}

function CommandStatus({
  className,
  ...props
}: React.ComponentProps<typeof CommandStatus2>) {
  return (
    <CommandStatus2
      className={withClass("px-4 pt-3 pb-1 text-[12px] text-muted-foreground tabular-nums empty:hidden", className)}
      {...props}
    />
  )
}

/* A quiet strip under the list for hints such as which keys do what. */
function CommandFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-footer"
      className={cn(
        "flex h-10 shrink-0 items-center gap-4 border-t border-border bg-muted/40 px-4 text-[12px] text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

/* Renders commands written as data with the styled parts above: plain strings, commands, groups
   and separators. A command with `items` opens a page of its own, as in UI SDK. */
function CommandItems({ items }: { items: CommandData }) {
  return items.map((entry, index) => {
    if (typeof entry !== "string" && "type" in entry) {
      if (entry.type === "separator") return <CommandSeparator key={`separator-${index}`} />
      return (
        <CommandGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <CommandGroupLabel>{entry.label}</CommandGroupLabel>}
          <CommandItems items={entry.items} />
        </CommandGroup>
      )
    }
    const command = typeof entry === "string" ? { value: entry, label: entry } : entry
    return (
      <CommandItem
        key={command.value}
        value={command.value}
        label={command.label}
        keywords={command.keywords}
        disabled={command.disabled}
        shortcut={command.shortcut}
      >
        <CommandItemText>{command.label}</CommandItemText>
        {command.shortcut && <CommandShortcut />}
      </CommandItem>
    )
  })
}

/* The styled list renders the command's items too (see the primitive's Command). */
Object.assign(CommandList, { [Symbol.for("keyframery.command-list")]: true })

export type { CommandData }
export { Command, CommandEmpty, CommandFooter, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandItemIcon, CommandItems, CommandItemText, CommandList, CommandPage, CommandSearch, CommandSeparator, CommandShortcut, CommandStatus, createCommandController }

export default Command
