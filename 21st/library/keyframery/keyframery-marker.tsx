"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { definePrimitive } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"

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
// ---- inlined from registry/components/keyframery/core/marker-core.ts ----
type MarkerVariant = "default" | "separator" | "border"

type MarkerOptions = {
  /** `"separator"` draws a rule on each side of the content, `"border"` a rule under it. */
  variant?: MarkerVariant
  /** Reads the marker out when its text changes, as a status. */
  live?: boolean
  /** The work the marker names is still going on. */
  pending?: boolean
}

type MarkerState = { variant: MarkerVariant; live: boolean; pending: boolean; content: string }

const marker = definePrimitive({
  name: "marker",
  options: { variant: "string", live: "boolean", pending: "boolean" },
  state: (options: MarkerOptions): MarkerState => ({
    variant: options.variant ?? "default",
    live: options.live ?? false,
    pending: options.pending ?? false,
    content: "",
  }),
  sync: (options) => ({
    variant: options.variant ?? "default",
    live: options.live ?? false,
    pending: options.pending ?? false,
  }),
  controlled: ["pending", "live", "content"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, { variant: MarkerVariant; pending: boolean }>({
      role: (state) => (state.live ? "status" : undefined),
      roles: ["status"],
      state: (state) => ({ variant: state.variant, pending: state.pending }),
      attrs: (state) => ({
        "data-variant": state.variant,
        "data-pending": state.pending ? "" : undefined,
        "aria-busy": state.live && state.pending ? "true" : undefined,
      }),
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
    /* The icon repeats what the words say, so it is hidden from screen readers. */
    icon: slot<{}, { pending: boolean }>({
      state: (state) => ({ pending: state.pending }),
      attrs: (state) => ({ "aria-hidden": "true", "data-pending": state.pending ? "" : undefined }),
    }),
    content: slot<{}, { pending: boolean }>({
      state: (state) => ({ pending: state.pending }),
      attrs: (state) => ({ "data-pending": state.pending ? "" : undefined }),
    }),
  }),
  /* Agents read whether the work is pending; a marker has no actions. */
  agent: { actions: [] },
})

export { marker, MarkerOptions, MarkerVariant }
// ---- inlined from registry/components/keyframery/primitives/marker.tsx ----
const { Root: MarkerRoot, Icon: MarkerIconPart, Content: MarkerContentPart } = createParts(marker, {
  root: "div",
  icon: "span",
  content: "span",
})

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesMarker<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes =
  "@keyframes kf-marker-in{from{opacity:0;translate:0 6px;filter:blur(4px)}}" +
  "@keyframes kf-marker-pop{from{opacity:0;scale:0.5}}" +
  "@keyframes kf-marker-line{from{scale:0 1}}" +
  "@keyframes kf-marker-sweep{from{background-position:100% 0}to{background-position:0 0}}"

function MarkerPrimitivesMarker({ className, ...props }: React.ComponentProps<typeof MarkerRoot>) {
  return (
    <>
      <style href="kf-marker" precedence="default">
        {keyframes}
      </style>
      <MarkerRoot
        className={withClassPrimitivesMarker(
          cn(
            /* Rules draw outward from the words: the one before grows from its inner end. */
            "data-[variant=separator]:before:origin-right data-[variant=separator]:after:origin-left",
            "rtl:data-[variant=separator]:before:origin-left rtl:data-[variant=separator]:after:origin-right",
            "data-[variant=separator]:before:animate-[kf-marker-line_calc(700ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
            "data-[variant=separator]:after:animate-[kf-marker-line_calc(700ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
            /* The border rule draws from where the line starts. */
            "data-[variant=border]:after:origin-left rtl:data-[variant=border]:after:origin-right",
            "data-[variant=border]:after:animate-[kf-marker-line_calc(820ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_backwards]",
            "motion-reduce:before:animate-none! motion-reduce:after:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

/* Pops in once the work it marks is done (a spinner swapped for a check pops on arrival too). */
function MarkerIconPrimitivesMarker({ className, ...props }: React.ComponentProps<typeof MarkerIconPart>) {
  return (
    <MarkerIconPart
      className={withClassPrimitivesMarker(
        cn(
          "inline-flex",
          "not-data-pending:animate-[kf-marker-pop_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_calc(60ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards]",
          "motion-reduce:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The sweep is a gradient of the text's own colour, clipped to the letters. Switching between the
   sweep and the rise restarts the rise, so finished text always arrives with it. */
function MarkerContentPrimitivesMarker({ className, ...props }: React.ComponentProps<typeof MarkerContentPart>) {
  return (
    <MarkerContentPart
      className={withClassPrimitivesMarker(
        cn(
          "not-data-pending:animate-[kf-marker-in_calc(480ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
          "data-pending:bg-[linear-gradient(90deg,currentColor_0_32%,color-mix(in_oklch,currentColor_15%,transparent)_50%,currentColor_68%_100%)]",
          "data-pending:bg-size-[300%_100%] data-pending:bg-clip-text data-pending:[-webkit-text-fill-color:transparent]",
          "data-pending:animate-[kf-marker-sweep_calc(1800ms*var(--kf-speed,1))_var(--ease-house)_infinite]",
          "rtl:data-pending:[animation-direction:reverse]",
          "motion-reduce:animate-none! motion-reduce:data-pending:bg-none! motion-reduce:data-pending:[-webkit-text-fill-color:currentColor]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { MarkerPrimitivesMarker, MarkerContentPrimitivesMarker, MarkerIconPrimitivesMarker }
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

function Marker({ speed, className, ...props }: React.ComponentProps<typeof MarkerPrimitivesMarker> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <MarkerPrimitivesMarker
        className={withClass(
          cn(
            "group/marker relative flex min-h-[var(--marker-height,1rem)] w-full items-center gap-[var(--marker-gap,0.5rem)] text-left text-[length:var(--marker-font,12px)] leading-4 text-[color:var(--marker-ink,var(--muted-foreground))]",
            "[&_svg]:size-[var(--marker-icon-size,0.875rem)] [&_svg]:shrink-0",
            "[&_a]:text-[color:var(--marker-link,var(--foreground))] [&_a]:underline [&_a]:decoration-foreground/25 [&_a]:underline-offset-3 [&_a:hover]:decoration-foreground",
            "data-[variant=separator]:before:h-[var(--marker-line-width,1px)] data-[variant=separator]:before:min-w-0 data-[variant=separator]:before:flex-1 data-[variant=separator]:before:bg-[var(--marker-line,var(--border))] data-[variant=separator]:before:me-1",
            "data-[variant=separator]:after:h-[var(--marker-line-width,1px)] data-[variant=separator]:after:min-w-0 data-[variant=separator]:after:flex-1 data-[variant=separator]:after:bg-[var(--marker-line,var(--border))] data-[variant=separator]:after:ms-1",
            "data-[variant=border]:pb-2.5 data-[variant=border]:after:absolute data-[variant=border]:after:inset-x-0 data-[variant=border]:after:bottom-0 data-[variant=border]:after:h-[var(--marker-line-width,1px)] data-[variant=border]:after:bg-[var(--marker-line,var(--border))]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function MarkerIcon({ className, ...props }: React.ComponentProps<typeof MarkerIconPrimitivesMarker>) {
  return (
    <MarkerIconPrimitivesMarker
      className={withClass("size-[var(--marker-icon-size,0.875rem)] shrink-0 items-center justify-center [&_svg]:size-[var(--marker-icon-size,0.875rem)]", className)}
      {...props}
    />
  )
}

function MarkerContent({ className, ...props }: React.ComponentProps<typeof MarkerContentPrimitivesMarker>) {
  return (
    <MarkerContentPrimitivesMarker
      className={withClass(
        cn(
          "min-w-0 font-medium wrap-break-word",
          "group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Marker, MarkerContent, MarkerIcon }

export default Marker
