"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { CollapsiblePanel as CollapsiblePanelPart, Collapsible as Collapsible2, CollapsibleTrigger as CollapsibleTrigger2 } from "@ui-sdk/react/collapsible"
import { announce, definePrimitive } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/primitives/collapsible.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCollapsible<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Height: the panel grows to its measured height over 380ms. Cascade: each direct child
   rises 8px out of a 4px blur, 32ms after the one before, so the content arrives as the space
   opens (the children jump to their start while the panel has data-starting-style, otherwise
   their own delay would hold them visible through that first frame). On close everything
   leaves together, quickly. Only opacity, translate and filter
   transition on the children, so the stagger never slows their own hover states. The rise, blur and
   stagger scale with --kf-flourish; at 0 the content only fades in as the height opens. */
function CollapsiblePanel({ className, ...props }: React.ComponentProps<typeof CollapsiblePanelPart>) {
  return (
    <CollapsiblePanelPart
      className={withClassPrimitivesCollapsible(
        cn(
          "h-(--collapsible-panel-height) overflow-hidden",
          "transition-[height] duration-[calc(380ms*var(--kf-speed,1))] ease-house",
          "data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-[calc(260ms*var(--kf-speed,1))]",
          "*:transition-[opacity,translate,filter] *:duration-[calc(420ms*var(--kf-speed,1))] *:ease-spring",
          "*:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1)*var(--kf-flourish,1))+calc(40ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
          "data-starting-style:*:translate-y-[calc(0.5rem*var(--kf-flourish,1))] data-starting-style:*:opacity-0 data-starting-style:*:blur-[calc(4px*var(--kf-flourish,1))] data-starting-style:*:transition-none",
          "data-ending-style:*:opacity-0 data-ending-style:*:blur-[calc(4px*var(--kf-flourish,1))] data-ending-style:*:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:*:ease-house data-ending-style:*:[transition-delay:0ms]",
          "motion-reduce:transition-none! motion-reduce:*:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { CollapsiblePanel }
// ---- inlined from registry/components/keyframery/core/agent-content-core.ts ----
/* Read-only content for the agent bridge. Field values belong to their own SDK components;
   decorative, hidden and secret descendants must not leak through a parent's readable content. */
const omitted = 'script, style, template, input, textarea, select, [aria-hidden="true"], [hidden], [inert], [data-agent-hidden]'

function readAgentContent(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ""
  if (!(node instanceof Element) || node.matches(omitted)) return ""
  const style = node.ownerDocument.defaultView?.getComputedStyle(node)
  if (style?.display === "none" || style?.visibility === "hidden" || style?.visibility === "collapse") return ""
  if (node.hasAttribute("data-agent-secret")) return "[redacted]"
  /* Inline pieces join as written ("€1,284, so"), block-level ones on their own, so a sentence with a
     <strong> or a link inside reads as one sentence and separate blocks don't run together. */
  let text = ""
  let previousBlock = false
  for (const child of Array.from(node.childNodes)) {
    const part = readAgentContent(child)
    if (!part) continue
    const block = child instanceof Element && !(child.ownerDocument.defaultView?.getComputedStyle(child).display ?? "inline").startsWith("inline")
    text += text && (block || previousBlock) ? ` ${part}` : part
    previousBlock = block
  }
  return text
}

/** Keep rendered content in primitive state without adding a writable agent action. */
function bindAgentContent(el: HTMLElement, write: (content: string) => void) {
  let previous: string | undefined
  const update = () => {
    const content = readAgentContent(el).replace(/\s+/g, " ").trim()
    if (content === previous) return
    previous = content
    write(content)
  }
  update()
  const observer = new MutationObserver(update)
  observer.observe(el, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-hidden", "hidden", "inert", "data-agent-hidden", "data-agent-secret", "class", "style"],
  })
  return () => observer.disconnect()
}

export { bindAgentContent }
// ---- inlined from registry/components/keyframery/core/trace-core.ts ----
/** A line's state. Leave it out for a step that finished. */
type TraceStatus = "running" | "error" | "pending"

const statusAttr = (status: string | undefined) => (status === "running" || status === "error" || status === "pending" ? status : undefined)

const trace = definePrimitive({
  name: "trace",
  options: {},
  state: () => ({ content: "" }),
  controlled: ["content"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot({
      state: () => ({}),
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
    line: slot<{ status?: TraceStatus }, { status: TraceStatus | undefined }>({
      props: { status: "string" },
      state: (_state, part) => ({ status: statusAttr(part.props.status) as TraceStatus | undefined }),
      attrs: (_state, part) => ({
        "data-status": statusAttr(part.props.status),
        "data-done": statusAttr(part.props.status) ? undefined : "",
      }),
      /* Reads the title out once when the step stops running or fails. */
      bind: (el) => {
        let was = el.getAttribute("data-status")
        const observer = new MutationObserver(() => {
          const now = el.getAttribute("data-status")
          if (now === was) return
          const ended = was === "running" && now !== "running"
          was = now
          if (!ended) return
          const title = el.querySelector("[data-slot=trace-title]")?.textContent?.trim()
          if (title) announce(title, { priority: now === "error" ? "assertive" : "polite" })
        })
        observer.observe(el, { attributes: true, attributeFilter: ["data-status"] })
        return () => observer.disconnect()
      },
    }),
    /* Decorative: the title is the line's name. */
    icon: slot({
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    title: slot({}),
    description: slot({}),
  }),
  /* Expose the trace's titles and descriptions; expanding rows are separate collapsibles. */
  agent: { actions: [] },
})

export { trace, TraceStatus }
// ---- inlined from registry/components/keyframery/primitives/trace.tsx ----
const parts = createParts(trace, { root: "div", line: "span", icon: "span", title: "span", description: "span" })

type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClassPrimitivesTrace<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = [
  "@keyframes kf-trace-row{from{opacity:0;translate:0 8px;filter:blur(4px)}}",
  "@keyframes kf-trace-shimmer{from{background-position:100% 0}to{background-position:0% 0}}",
  "@keyframes kf-trace-tick{from{stroke-dashoffset:1}}",
  "@keyframes kf-trace-pop{from{scale:0.4;opacity:0}}",
].join("")

/* Each direct child (a line, a link, a row that expands) rises in a beat after the one above it. */
function TracePrimitivesTrace({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return (
    <>
      <style href="kf-trace" precedence="default">
        {keyframes}
      </style>
      <parts.Root
        className={withClassPrimitivesTrace(
          cn(
            "*:animate-[kf-trace-row_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
            "*:[animation-delay:calc((min(sibling-index(),10)-1)*calc(55ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
            "motion-reduce:*:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function TraceLinePrimitivesTrace({ className, ...props }: React.ComponentProps<typeof parts.Line>) {
  return <parts.Line className={withClassPrimitivesTrace("group/trace-line", className)} {...props} />
}

/* The light runs across the text of a running title. Its colour is the text's own, so it works on
   any theme. */
function TraceTitlePrimitivesTrace({ className, ...props }: React.ComponentProps<typeof parts.Title>) {
  return (
    <parts.Title
      className={withClassPrimitivesTrace(
        cn(
          "group-data-[status=running]/trace-line:bg-[linear-gradient(90deg,currentColor_0%,currentColor_38%,color-mix(in_oklch,currentColor_25%,transparent)_50%,currentColor_62%,currentColor_100%)]",
          "group-data-[status=running]/trace-line:bg-[length:250%_100%] group-data-[status=running]/trace-line:bg-clip-text group-data-[status=running]/trace-line:[-webkit-text-fill-color:transparent]",
          "group-data-[status=running]/trace-line:animate-[kf-trace-shimmer_calc(1800ms*var(--kf-speed,1))_var(--ease-house)_infinite]",
          "motion-reduce:animate-none! motion-reduce:bg-none! motion-reduce:[-webkit-text-fill-color:currentColor]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

const TraceDescriptionPrimitivesTrace = parts.Description

/* The mark for each status, when the icon is given no children. All four are there; the line's
   `data-status` shows one. A mark that starts showing replays its animation, so the tick pops in and
   draws itself the moment a step finishes. */
const pop = "animate-[kf-trace-pop_calc(380ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none"

function StatusMarks() {
  return (
    <>
      <svg data-mark="running" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="hidden animate-spin [animation-duration:calc(800ms*var(--kf-speed,1))] group-data-[status=running]/trace-line:block motion-reduce:[animation-duration:calc(2400ms*var(--kf-speed,1))]">
        <circle cx="8" cy="8" r="5.75" opacity="0.25" />
        <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
      </svg>
      <svg data-mark="pending" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2.2" className="hidden group-data-[status=pending]/trace-line:block">
        <circle cx="8" cy="8" r="5.25" />
      </svg>
      <svg data-mark="error" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={cn("hidden group-data-[status=error]/trace-line:block", pop)}>
        <circle cx="8" cy="8" r="5.75" />
        <path d="M8 5v3.25M8 10.75v.01" />
      </svg>
      <svg data-mark="done" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={cn("hidden group-data-done/trace-line:block", pop)}>
        <circle cx="8" cy="8" r="5.75" />
        <path
          d="M5.5 8.25 7.25 10l3.25-3.75"
          pathLength={1}
          className="[stroke-dasharray:1] animate-[kf-trace-tick_calc(320ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(120ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
        />
      </svg>
    </>
  )
}

/* Decorative. With no children it shows its line's status; pass your own icon to name the action. */
function TraceIconPrimitivesTrace({ children, ...props }: React.ComponentProps<typeof parts.Icon>) {
  return <parts.Icon {...props}>{children ?? <StatusMarks />}</parts.Icon>
}

/* A row that expands: UI SDK's collapsible. */
const TraceCollapsiblePrimitivesTrace = Collapsible2

/* The button around a line. It adds a chevron after the line that turns down on a spring as the row opens. */
function TraceCollapsibleTriggerPrimitivesTrace({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger2>) {
  return (
    <CollapsibleTrigger2
      className={withClassPrimitivesTrace("group/trace-trigger transition-[scale] duration-[calc(220ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.02*var(--kf-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <span
            data-slot="trace-chevron"
            aria-hidden
            className="inline-grid shrink-0 place-items-center transition-[rotate] duration-[calc(280ms*var(--kf-speed,1))] ease-spring group-data-open/trace-trigger:rotate-90 rtl:-scale-x-100 motion-reduce:transition-none!"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
              <path d="m6 4 4 4-4 4" />
            </svg>
          </span>
        </>
      )}
    </CollapsibleTrigger2>
  )
}

/* The detail: opens to its real height, and its children rise in one after another (from the
   collapsible primitive). */
const TraceCollapsibleContentPrimitivesTrace = CollapsiblePanel

export { TracePrimitivesTrace, TraceCollapsiblePrimitivesTrace, TraceCollapsibleContentPrimitivesTrace, TraceCollapsibleTriggerPrimitivesTrace, TraceDescriptionPrimitivesTrace, TraceIconPrimitivesTrace, TraceLinePrimitivesTrace, TraceTitlePrimitivesTrace }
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

// ---- inlined from registry/components/keyframery/collapsible.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassCollapsible<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Collapsible({ speed, className, ...props }: React.ComponentProps<typeof Collapsible2> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Collapsible2 className={withClassCollapsible("flex w-full flex-col", className)} {...props} />
    </Speed>
  )
}

/* A quiet row: muted text that wakes up on hover, with a chevron that turns when the panel opens. */
function CollapsibleTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger2>) {
  return (
    <CollapsibleTrigger2
      className={withClassCollapsible(
        cn(
          "group/collapsible-trigger flex h-[var(--collapsible-height,2.25rem)] w-full cursor-pointer items-center gap-[var(--collapsible-gap,0.75rem)] rounded-[var(--collapsible-radius,9px)] bg-[var(--collapsible-face,transparent)] px-2.5 text-left text-[length:var(--collapsible-font,13px)] leading-none font-medium text-[color:var(--collapsible-muted,var(--muted-foreground))] outline-none select-none",
          "[transition:color_calc(150ms*var(--kf-speed,1)),background-color_calc(150ms*var(--kf-speed,1)),scale_calc(220ms*var(--kf-speed,1))_var(--ease-pop)] motion-reduce:transition-none!",
          "not-data-disabled:hover:bg-[var(--collapsible-face,color-mix(in_oklab,var(--foreground)_4.5%,transparent))] not-data-disabled:hover:text-[color:var(--collapsible-ink,var(--foreground))]",
          "not-data-disabled:active:scale-[calc(1-0.02*var(--kf-flourish,1))] not-data-disabled:active:bg-[color-mix(in_oklab,var(--collapsible-face,transparent),var(--foreground)_7%)]",
          "data-open:text-[color:var(--collapsible-ink,var(--foreground))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-disabled:cursor-not-allowed data-disabled:opacity-40",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          <span className="min-w-0 flex-1 truncate">
            {typeof children === "function" ? children(state) : children}
          </span>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0 transition-[rotate] duration-[calc(280ms*var(--kf-speed,1))] ease-spring group-data-open/collapsible-trigger:rotate-180 motion-reduce:transition-none!"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </>
      )}
    </CollapsibleTrigger2>
  )
}

/* Height and the cascade of the content come from the primitive: put rows straight inside. */
function CollapsiblePanelCollapsible({ className, ...props }: React.ComponentProps<typeof CollapsiblePanel>) {
  return <CollapsiblePanel className={className} {...props} />
}

export { Collapsible, CollapsiblePanelCollapsible, CollapsibleTrigger }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Also styles any link or button that wraps a line directly, as the trigger is styled. */
function Trace({ speed, className, ...props }: React.ComponentProps<typeof TracePrimitivesTrace> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <TracePrimitivesTrace
        className={withClass(
          cn(
            "flex w-full min-w-0 flex-col gap-[var(--trace-gap,0.625rem)] text-[length:var(--trace-font,13px)]",
            "*:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:rounded-[6px] *:has-[>[data-slot=trace-line]]:outline-none",
            "*:has-[>[data-slot=trace-line]]:focus-visible:ring-2 *:has-[>[data-slot=trace-line]]:focus-visible:ring-ring *:has-[>[data-slot=trace-line]]:focus-visible:ring-offset-2 *:has-[>[data-slot=trace-line]]:focus-visible:ring-offset-background",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function TraceLine({ className, ...props }: React.ComponentProps<typeof TraceLinePrimitivesTrace>) {
  return (
    <TraceLinePrimitivesTrace
      className={withClass(
        cn(
          "flex w-fit max-w-full min-w-0 items-center gap-2 leading-[1.35] text-[color:var(--trace-ink,var(--muted-foreground))]",
          "transition-[color,opacity] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none",
          "in-[a:hover,button:hover]:text-foreground in-[a,button]:cursor-pointer",
          "data-[status=running]:text-foreground",
          "data-[status=error]:text-[color:var(--trace-error,var(--destructive))] in-[a:hover,button:hover]:data-[status=error]:text-[color:var(--trace-error,var(--destructive))]",
          "data-[status=pending]:opacity-55",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* 16px. Before the title it names the action; with no children it shows the line's status. Done
   steps take the payoff green. */
function TraceIcon({ className, ...props }: React.ComponentProps<typeof TraceIconPrimitivesTrace>) {
  return (
    <TraceIconPrimitivesTrace
      className={withClass(
        cn(
          "grid size-[var(--trace-icon-size,1rem)] shrink-0 place-items-center [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-[var(--trace-icon-size,1rem)]",
          "[&_[data-mark=done]]:text-[oklch(0.62_0.16_150)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TraceTitle({ className, ...props }: React.ComponentProps<typeof TraceTitlePrimitivesTrace>) {
  return <TraceTitlePrimitivesTrace className={withClass("min-w-0 truncate", className)} {...props} />
}

/* A count or a duration after the title. It never truncates. */
function TraceDescription({ className, ...props }: React.ComponentProps<typeof TraceDescriptionPrimitivesTrace>) {
  return (
    <TraceDescriptionPrimitivesTrace
      className={withClass("shrink-0 text-[12px] text-muted-foreground/70 tabular-nums", className)}
      {...props}
    />
  )
}

/* A row that expands. It takes the props of Collapsible. */
function TraceCollapsible({ className, ...props }: React.ComponentProps<typeof Collapsible>) {
  return <Collapsible data-trace="" className={withClass("w-full min-w-0", className)} {...props} />
}

function TraceCollapsibleTrigger({ className, ...props }: React.ComponentProps<typeof TraceCollapsibleTriggerPrimitivesTrace>) {
  return (
    <TraceCollapsibleTriggerPrimitivesTrace
      className={withClass(
        cn(
          "flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-[6px] text-start text-[color:var(--trace-ink,var(--muted-foreground))] outline-none",
          "hover:text-foreground data-open:text-foreground",
          "has-[[data-status=error]]:text-[color:var(--trace-error,var(--destructive))]",
          "*:data-[slot=trace-chevron]:text-muted-foreground/70 data-disabled:cursor-default data-disabled:*:data-[slot=trace-chevron]:opacity-0",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The detail hangs off a hairline under the line's icon. Its children rise in one after another, so
   pass rows or blocks straight inside. */
function TraceCollapsibleContent({ className, ...props }: React.ComponentProps<typeof CollapsiblePanelCollapsible>) {
  return (
    <CollapsiblePanelCollapsible
      className={withClass(
        cn(
          "ms-[7.5px] min-w-0 border-s border-border ps-[var(--trace-indent,1rem)] text-[length:var(--trace-detail-font,12.5px)] leading-relaxed text-[color:var(--trace-ink,var(--muted-foreground))]",
          "flex flex-col gap-2 *:first:mt-2.5 *:last:mb-1",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle }


export default Trace
