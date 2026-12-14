"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { CollapsiblePanel as CollapsiblePanelPart, Collapsible, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { announce, createChange, definePrimitive, type ChangeDetails, type StateOf, css } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive, type PrimitiveHandle, createParts } from "@ui-sdk/react/primitive"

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
// ---- inlined from registry/components/keyframery/core/tool-call-core.ts ----
/** Where the call is. `"approval"` waits for a person; `"denied"` is a call a person refused. */
type ToolCallStatus = "pending" | "running" | "approval" | "done" | "error" | "denied"

type ToolCallOpenReason = "trigger-press" | "status-error" | "imperative"

const statuses: ToolCallStatus[] = ["pending", "running", "approval", "done", "error", "denied"]
const statusOf = (status: unknown): ToolCallStatus => (statuses.includes(status as ToolCallStatus) ? (status as ToolCallStatus) : "done")

/** The words each status is read with, for screen readers and agents. */
const statusLabels: Record<ToolCallStatus, string> = {
  pending: "Queued",
  running: "Running",
  approval: "Needs approval",
  done: "Done",
  error: "Failed",
  denied: "Denied",
}

/* ------------------------------------------------------------------ serialising */

/** Pretty JSON for a tool's input or output. Strings stay as they are; cycles, functions and
    bigints never throw. */
function serialize(value: unknown): string {
  if (value === undefined) return ""
  if (typeof value === "string") return value
  const seen = new WeakSet<object>()
  try {
    return (
      JSON.stringify(
        value,
        (_key, next: unknown) => {
          if (typeof next === "bigint") return `${next}n`
          if (typeof next === "function") return `[function ${next.name || "anonymous"}]`
          if (next instanceof Error) return { name: next.name, message: next.message }
          if (next && typeof next === "object") {
            if (seen.has(next)) return "[circular]"
            seen.add(next)
          }
          return next
        },
        2,
      ) ?? String(value)
    )
  } catch {
    return String(value)
  }
}

/** One line, at most `max` characters, for an agent's snapshot or a collapsed preview. */
function summarize(value: unknown, max = 160): string {
  if (value === undefined || value === null || value === "") return ""
  let line: string
  if (typeof value === "string") line = value
  else {
    try {
      line = JSON.stringify(value, (_k, next: unknown) => (typeof next === "bigint" ? `${next}n` : next)) ?? String(value)
    } catch {
      line = serialize(value)
    }
  }
  line = line.replace(/\s+/g, " ").trim()
  return line.length > max ? `${line.slice(0, max - 1)}…` : line
}

/** "420ms", "2.4s", "1m 12s". */
function formatDuration(ms: number | undefined): string {
  if (ms === undefined || !Number.isFinite(ms) || ms < 0) return ""
  if (ms < 1000) return `${Math.round(ms)}ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s`
  const minutes = Math.floor(ms / 60_000)
  return `${minutes}m ${Math.round((ms % 60_000) / 1000)}s`
}

/* ------------------------------------------------------------------ the primitive */

type ToolCallOptions = {
  /** The tool's name, like `"search_orders"`. */
  name?: string
  /** A short human title, like "Looking up order #1048". It names the card. */
  title?: string
  /** Where the call is. @defaultValue "done" */
  status?: ToolCallStatus
  /** The call's arguments. Any value: objects are shown as pretty JSON. */
  input?: unknown
  /** What the tool returned. */
  output?: unknown
  /** Why it failed, with `status="error"`. */
  error?: string
  /** How long it took, in milliseconds. */
  duration?: number
  /** Whether the body is open. Set it to control the card yourself. */
  open?: boolean
  /** Whether the body starts open, when you don't control it. A failed call starts open. */
  defaultOpen?: boolean
  /** Runs when the body opens or closes; `details.reason` is `"status-error"` when a failure opened it. */
  onOpenChange?: (open: boolean, details: ChangeDetails<ToolCallOpenReason>) => void
  /** Open the body on its own when the call fails. @defaultValue true */
  openOnError?: boolean
}

type ToolCallState = {
  name: string
  title: string
  status: ToolCallStatus
  open: boolean
  /** One-line summaries, for agents. The renderer shows the full value. */
  input: string
  output: string
  error: string
  duration: string
  openOnError: boolean
}

const fromOptions = (options: ToolCallOptions) => ({
  name: options.name ?? "",
  title: options.title ?? "",
  status: statusOf(options.status),
  input: summarize(options.input),
  output: summarize(options.output),
  error: options.error ?? "",
  duration: formatDuration(options.duration),
  openOnError: options.openOnError !== false,
})

const toolCall = definePrimitive({
  name: "tool-call",
  options: {
    name: "string",
    title: "string",
    status: "string",
    input: "value",
    output: "value",
    error: "string",
    duration: "number",
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    openOnError: "boolean",
  },
  state: (options: ToolCallOptions): ToolCallState => ({
    ...fromOptions(options),
    open: options.open ?? options.defaultOpen ?? (statusOf(options.status) === "error" && options.openOnError !== false),
  }),
  sync: (options) => ({ ...fromOptions(options), ...(options.open === undefined ? {} : { open: options.open }) }),
  controlled: ["open", "name", "status", "input", "output", "error", "duration"],
  api: (context) => {
    const change = createChange(context)
    return {
      /** Opens or closes the body. */
      setOpen(open: boolean, event?: Event, reason: ToolCallOpenReason = "imperative") {
        if (context.store.get().open === open) return
        change("open", open, { reason, event })
      },
      toggle(event?: Event) {
        change("open", !context.store.get().open, { reason: "trigger-press", event })
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { status: ToolCallStatus; open: boolean }>({
      state: (state) => ({ status: state.status, open: state.open }),
      attrs: (state, part) => ({
        "data-status": state.status,
        "data-open": state.open ? "" : undefined,
        "aria-labelledby": `${part.id}-title`,
        "aria-busy": state.status === "running" ? "true" : undefined,
      }),
      /* A failure opens the body (after the render that set it, so the change is a real one the
         app hears), and the end of a call is read out once. */
      bind: (_el, part) => {
        let was = part.store.get().status
        return part.store.subscribe(() => {
          const { status, title, name, openOnError } = part.store.get()
          if (status === was) return
          const before = was
          was = status
          if (status === "error" && openOnError) part.api.setOpen(true, undefined, "status-error")
          const ended = (before === "running" || before === "approval") && status !== "running"
          if (ended) announce(`${title || name}: ${statusLabels[status]}`, { priority: status === "error" ? "assertive" : "polite" })
        })
      },
    }),
    /* Decorative: the status is also said in words, in the status part. */
    icon: slot({ attrs: () => ({ "aria-hidden": "true" }) }),
    title: slot({ attrs: (_state, part) => ({ id: `${part.id}-title` }) }),
    name: slot({ attrs: () => ({ translate: "no" }) }),
    status: slot<{}, { status: ToolCallStatus }>({
      state: (state) => ({ status: state.status }),
      attrs: (state) => ({ "data-status": state.status }),
    }),
    duration: slot({}),
    /* "Input", "Output" or "Error", and its value. */
    section: slot<{ kind?: string }, { kind: string }>({
      props: { kind: "string" },
      state: (_state, part) => ({ kind: part.props.kind ?? "input" }),
      attrs: (_state, part) => ({ "data-kind": part.props.kind ?? "input" }),
    }),
    /* "Input", "Output" or "Error". Not named `label`: UI SDK would take it as the card's name. */
    caption: slot({}),
  }),
  /* An agent reads the name, status, open state and the summaries. It opens the card through the
     body's own collapsible (its `setOpen`), which hands the change back here: one action, on one
     component, so a step that names the call by its title is never ambiguous. */
  agent: { actions: [] },
})

export { formatDuration, serialize, statusLabels, summarize, toolCall, ToolCallOptions, ToolCallStatus }
// ---- inlined from registry/components/keyframery/primitives/tool-call.tsx ----
type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClassPrimitivesToolCall<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = [
  "@keyframes kf-tool-call-in{from{opacity:0;translate:0 calc(8px*var(--kf-flourish,1));filter:blur(calc(4px*var(--kf-flourish,1)))}}",
  "@keyframes kf-tool-call-shimmer{from{background-position:100% 0}to{background-position:0% 0}}",
  "@keyframes kf-tool-call-tick{from{stroke-dashoffset:1}}",
  "@keyframes kf-tool-call-pop{from{scale:calc(1 - 0.6*var(--kf-flourish,1));opacity:0}}",
  "@keyframes kf-tool-call-label{from{opacity:0;translate:0 calc(6px*var(--kf-flourish,1));filter:blur(calc(3px*var(--kf-flourish,1)))}}",
].join("")

/* The instance, for the parts that hand changes back to it (the collapsible's open). */
const HandleContext = React.createContext<PrimitiveHandle<typeof toolCall> | null>(null)
/** The tool call around this part: its `state` and `api` (`setOpen`, `toggle`). */
function useToolCall() {
  const handle = React.use(HandleContext)
  if (!handle) throw new Error("Tool call parts must be inside <ToolCall>.")
  return handle
}

type RootProps = ToolCallOptions & Omit<PartProps<"div", StateOf<typeof toolCall, "root">>, "title">

/* The card rises in when it arrives. Its body is UI SDK's collapsible, controlled by the tool
   call's `open`: an agent's `setOpen` on the collapsible comes back here through `onOpenChange`. */
function ToolCallPrimitivesToolCall({
  name,
  title,
  status,
  input,
  output,
  error,
  duration,
  open,
  defaultOpen,
  onOpenChange,
  openOnError,
  className,
  children,
  ...props
}: RootProps) {
  const handle = usePrimitive(toolCall, { name, title, status, input, output, error, duration, open, defaultOpen, onOpenChange, openOnError })
  const root = usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClassPrimitivesToolCall(
        "group/tool-call animate-[kf-tool-call-in_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards] motion-reduce:animate-none",
        className,
      ),
      children: (state) => (
        <Collapsible
          open={state.open}
          onOpenChange={(next, details) => handle.api.setOpen(next, details.event, "trigger-press")}
          className="contents"
        >
          {typeof children === "function" ? children(state) : children}
        </Collapsible>
      ),
    },
    "div",
  )
  return (
    <HandleContext value={handle}>
      <style href="kf-tool-call" precedence="default">
        {keyframes}
      </style>
      {root}
    </HandleContext>
  )
}

/* The header: a button that opens the body, with a chevron after it that turns as it opens. */
function ToolCallTriggerPrimitivesToolCall({ className, children, ...props }: React.ComponentProps<typeof CollapsibleTrigger>) {
  return (
    <CollapsibleTrigger
      className={withClassPrimitivesToolCall(
        "group/tool-call-trigger transition-[scale,background-color,color] duration-[calc(220ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.01*var(--kf-flourish,1))] motion-reduce:transition-none!",
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <span
            data-slot="tool-call-chevron"
            aria-hidden
            className="inline-grid shrink-0 place-items-center transition-[rotate] duration-[calc(280ms*var(--kf-speed,1))] ease-spring group-data-open/tool-call-trigger:rotate-180 motion-reduce:transition-none!"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </span>
        </>
      )}
    </CollapsibleTrigger>
  )
}

/* The body: opens to its real height, its sections rising in one after another. */
const ToolCallContentPrimitivesToolCall = CollapsiblePanel

/* The mark for each status, when the icon is given no children. All six are there; the card's
   `data-status` shows one. A mark that starts showing replays its animation, so the tick pops in
   and draws itself the moment the call finishes. */
const pop = "animate-[kf-tool-call-pop_calc(380ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none"

function StatusMarks() {
  return (
    <>
      <svg data-mark="pending" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2.2" className={"hidden group-data-[status=pending]/tool-call:block"}>
        <circle cx="8" cy="8" r="5.25" />
      </svg>
      <svg data-mark="running" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={cn("hidden group-data-[status=running]/tool-call:block", "animate-spin [animation-duration:calc(800ms*var(--kf-speed,1))] motion-reduce:[animation-duration:calc(2400ms*var(--kf-speed,1))]")}>
        <circle cx="8" cy="8" r="5.75" opacity="0.22" />
        <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
      </svg>
      <svg data-mark="approval" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={cn("hidden group-data-[status=approval]/tool-call:block", pop)}>
        <circle cx="8" cy="8" r="5.75" />
        <path d="M6.5 6v4M9.5 6v4" />
      </svg>
      <svg data-mark="error" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={cn("hidden group-data-[status=error]/tool-call:block", pop)}>
        <circle cx="8" cy="8" r="5.75" />
        <path d="M8 5v3.25M8 10.75v.01" />
      </svg>
      <svg data-mark="denied" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={cn("hidden group-data-[status=denied]/tool-call:block", pop)}>
        <circle cx="8" cy="8" r="5.75" />
        <path d="m4 4 8 8" />
      </svg>
      <svg data-mark="done" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={cn("hidden group-data-[status=done]/tool-call:block", pop)}>
        <circle cx="8" cy="8" r="5.75" />
        <path
          d="M5.5 8.25 7.25 10l3.25-3.75"
          pathLength={1}
          className="[stroke-dasharray:1] animate-[kf-tool-call-tick_calc(320ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(120ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
        />
      </svg>
    </>
  )
}

/* Decorative. With no children it shows the call's status; pass your own icon to name the tool. */
function ToolCallIconPrimitivesToolCall({ children, ...props }: PartProps<"span", StateOf<typeof toolCall, "icon">>) {
  return usePart(toolCall, "icon", {}, { ...props, children: children ?? <StatusMarks /> }, "span")
}

/* The light runs across a running title. Its colour is the text's own, so it works on any theme. */
function ToolCallTitlePrimitivesToolCall({ className, ...props }: PartProps<"span", StateOf<typeof toolCall, "title">>) {
  return usePart(
    toolCall,
    "title",
    {},
    {
      ...props,
      className: withClassPrimitivesToolCall(
        cn(
          "group-data-[status=running]/tool-call:bg-[linear-gradient(90deg,currentColor_0%,currentColor_38%,color-mix(in_oklch,currentColor_30%,transparent)_50%,currentColor_62%,currentColor_100%)]",
          "group-data-[status=running]/tool-call:bg-[length:250%_100%] group-data-[status=running]/tool-call:bg-clip-text group-data-[status=running]/tool-call:[-webkit-text-fill-color:transparent]",
          "group-data-[status=running]/tool-call:animate-[kf-tool-call-shimmer_calc(1800ms*var(--kf-speed,1))_var(--ease-house)_infinite]",
          "motion-reduce:animate-none! motion-reduce:bg-none! motion-reduce:[-webkit-text-fill-color:currentColor]!",
        ),
        className,
      ),
    },
    "span",
  )
}

function ToolCallNamePrimitivesToolCall(props: PartProps<"code", StateOf<typeof toolCall, "name">>) {
  return usePart(toolCall, "name", {}, props, "code")
}

/* The status in words. With no children it says the status ("Running", "Needs approval"); a new
   label rises into place. */
function ToolCallStatusTextPrimitivesToolCall({ className, children, ...props }: PartProps<"span", StateOf<typeof toolCall, "status">>) {
  return usePart(
    toolCall,
    "status",
    {},
    {
      ...props,
      className: withClassPrimitivesToolCall("inline-grid", className),
      children: (state) => (
        <span
          key={state.status}
          className="col-start-1 row-start-1 animate-[kf-tool-call-label_calc(360ms*var(--kf-speed,1))_var(--ease-spring)_backwards] motion-reduce:animate-none"
        >
          {typeof children === "function" ? children(state) : (children ?? statusLabels[state.status])}
        </span>
      ),
    },
    "span",
  )
}

function ToolCallDurationPrimitivesToolCall(props: PartProps<"span", StateOf<typeof toolCall, "duration">>) {
  return usePart(toolCall, "duration", {}, props, "span")
}

/* "Input", "Output" or "Error": a label and its value. */
function ToolCallSectionPrimitivesToolCall({ kind, ...props }: PartProps<"div", StateOf<typeof toolCall, "section">> & { kind?: "input" | "output" | "error" }) {
  return usePart(toolCall, "section", { kind }, props, "div")
}

function ToolCallLabelPrimitivesToolCall(props: PartProps<"div", StateOf<typeof toolCall, "caption">>) {
  return usePart(toolCall, "caption", {}, props, "div")
}

export { ToolCallPrimitivesToolCall, ToolCallContentPrimitivesToolCall, ToolCallDurationPrimitivesToolCall, ToolCallIconPrimitivesToolCall, ToolCallLabelPrimitivesToolCall, ToolCallNamePrimitivesToolCall, ToolCallSectionPrimitivesToolCall, ToolCallStatusTextPrimitivesToolCall, ToolCallTitlePrimitivesToolCall, ToolCallTriggerPrimitivesToolCall, useToolCall }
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
// ---- inlined from registry/components/keyframery/core/badge-core.ts ----
/** What a count reads as: the number, or `max+` above `max`. */
function countText(count: number, max?: number) {
  return max !== undefined && count > max ? `${max}+` : String(count)
}

type BadgeOptions = {
  /** A number, drawn as rolling digits. */
  count?: number
  /** Above this, the count reads `max+`. */
  max?: number
  /** A leading status dot that pulses once each time what the badge says changes. */
  dot?: boolean
  /** What the badge says, for a badge without `count`: a change pulses the dot. React's `Badge` fills it from its text children. */
  text?: string
}

type BadgeState = {
  /** What the badge says, including capped counts, for read-only agent access. */
  value: string
  count: number | undefined
  max: number | undefined
  dot: boolean
  /** The count as it reads, like "12" or "99+". Empty without a count. */
  countText: string
  /** How many times what the badge says has changed since it mounted. */
  changes: number
}

const said = (options: BadgeOptions) =>
  options.count === undefined ? (options.text ?? "") : countText(options.count, options.max)

const fromOptionsCoreBadgeCore = (options: BadgeOptions) => ({
  value: said(options),
  count: options.count,
  max: options.max,
  dot: options.dot ?? false,
  countText: options.count === undefined ? "" : countText(options.count, options.max),
})

const badge = definePrimitive({
  name: "badge",
  options: { count: "number", max: "number", dot: "boolean", text: "string" },
  state: (options: BadgeOptions): BadgeState => ({ ...fromOptionsCoreBadgeCore(options), changes: 0 }),
  sync: (options) => {
    const next = fromOptionsCoreBadgeCore(options)
    /* Once bound, rendered content owns value, including nested labels beside the count. */
    return { count: next.count, max: next.max, dot: next.dot, countText: next.countText }
  },
  controlled: ["value", "count", "max"],
  api: (context) => {
    /* A change to what it says, from any option, counts once: the dot's pulse follows the count. */
    let last = said(context.options())
    context.onOptions((options) => {
      const now = said(options)
      if (now === last) return
      last = now
      context.store.set({ changes: context.store.get().changes + 1 })
    })
    return {}
  },
  slots: (slot) => ({
    root: slot<{}, { count: number | undefined; countText: string; dot: boolean; changes: number }>({
      state: (state) => ({ count: state.count, countText: state.countText, dot: state.dot, changes: state.changes }),
      attrs: (state) => ({
        "data-dot": state.dot ? "" : undefined,
        "data-count": state.count === undefined ? undefined : String(state.count),
        "data-overflow": state.count !== undefined && state.max !== undefined && state.count > state.max ? "" : undefined,
      }),
      bind: (el, part) => bindAgentContent(el, (value) => part.store.set({ value })),
    }),
    /* The status dot. `data-pulse` flips between "odd" and "even" on each change, so a CSS
       animation keyed on it restarts every time; it is missing until the first change. */
    dot: slot<{}, { changes: number }>({
      present: (state) => state.dot,
      state: (state) => ({ changes: state.changes }),
      attrs: (state) => ({
        "aria-hidden": "true",
        "data-pulse": state.changes === 0 ? undefined : state.changes % 2 ? "odd" : "even",
      }),
    }),
  }),
  /* Agents can read the label and count; a badge has no actions. */
  agent: { actions: [] },
})

type RollOptions = {
  /** The text to draw. Digits roll; anything else ("+", ",") sits still. */
  text?: string
}

/* The places of `text`, counted from the right, so a new leading digit joins on the left while the
   others keep their columns. */
const placesOf = (text: string) => text.split("").map((_, index, all) => String(all.length - index))

const roll = definePrimitive({
  name: "roll",
  options: { text: "string" },
  state: (options: RollOptions) => ({ text: options.text ?? "" }),
  sync: (options) => ({ text: options.text ?? "" }),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, { text: string; places: string[] }>({
      state: (state) => ({ text: state.text, places: placesOf(state.text) }),
      /* The digits are drawn; a reader gets the text from the component around it. */
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    /* One place, keyed by its position from the right ("1" is the units). A digit's column moves
       to `--d`; any other character has no `--d`. */
    digit: slot<{ value: string }, { char: string; digit: number | undefined }>({
      props: { value: "string" },
      state: (state, part) => {
        const char = state.text.charAt(state.text.length - Number(part.key)) || ""
        return { char, digit: /\d/.test(char) ? Number(char) : undefined }
      },
      attrs: (state, part) => {
        const char = state.text.charAt(state.text.length - Number(part.key)) || ""
        const digit = /\d/.test(char)
        return {
          "data-digit": digit ? "" : undefined,
          style: digit ? css({ "--d": Number(char) }) : undefined,
        }
      },
    }),
  }),
  agent: { actions: [] },
})

export { badge, countText, roll, BadgeOptions, RollOptions }
// ---- inlined from registry/components/keyframery/primitives/badge.tsx ----
type BadgeRootState = StateOf<typeof badge, "root">

/* Two copies of each keyframe, one per `data-pulse` value: switching the animation name restarts it. */
const keyframesPrimitivesBadge =
  "@keyframes kf-badge-in{from{opacity:0;scale:.6}}" +
  "@keyframes kf-badge-in-b{from{opacity:0;scale:.6}}" +
  "@keyframes kf-badge-ping{from{opacity:.55;scale:1}to{opacity:0;scale:3.4}}" +
  "@keyframes kf-badge-ping-b{from{opacity:.55;scale:1}to{opacity:0;scale:3.4}}"

/* A class name that may be a function of the part's state, merged after ours. */
function withClassPrimitivesBadge<S>(ours: string, theirs: string | ((state: S) => string | undefined) | undefined) {
  return typeof theirs === "function" ? (state: S) => cn(ours, theirs(state)) : cn(ours, theirs)
}

const { Root: RollRoot, Digit: RollDigit } = createParts(roll, { root: "span", digit: "span" })

/* Roll: each digit is a column of 0 to 9 that slides to its value on a spring. Columns are keyed
   from the right, so a new leading digit rises in from below instead of every digit shifting.
   Exported for other numbers. */
function Roll({ text, className }: { text: string; className?: string }) {
  return (
    <RollRoot
      text={text}
      className={cn(
        "inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums [mask-image:linear-gradient(transparent,black_18%,black_82%,transparent)]",
        className,
      )}
    >
      {(state) =>
        state.places.map((place) => (
          <RollDigit
            key={place}
            value={place}
            className={(digit) =>
              digit.digit === undefined
                ? undefined
                : "flex flex-col transition-[translate] duration-[calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] starting:[translate:0_1lh] motion-reduce:transition-none!"
            }
          >
            {(digit) =>
              digit.digit === undefined
                ? digit.char
                : Array.from({ length: 10 }, (_, d) => (
                    <span key={d} className="h-[1lh]">
                      {d}
                    </span>
                  ))
            }
          </RollDigit>
        ))
      }
    </RollRoot>
  )
}

/* The status dot: a solid core (`before`) and a ring (`after`) that spreads and fades. Both play
   on each change, keyed on `data-pulse`. */
function BadgeDot({ className, ...props }: PartProps<"span", StateOf<typeof badge, "dot">>) {
  return usePart(
    badge,
    "dot",
    {},
    {
      ...props,
      className: withClassPrimitivesBadge(
        cn(
          "relative inline-block size-1.5 shrink-0",
          "before:absolute before:inset-0 before:rounded-full before:bg-current",
          "after:absolute after:inset-0 after:rounded-full after:bg-current after:opacity-0",
          "data-[pulse=odd]:before:animate-[kf-badge-in_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards]",
          "data-[pulse=even]:before:animate-[kf-badge-in-b_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards]",
          "data-[pulse=odd]:after:animate-[kf-badge-ping_calc(800ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)]",
          "data-[pulse=even]:after:animate-[kf-badge-ping-b_calc(800ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)]",
          "motion-reduce:before:animate-none! motion-reduce:after:animate-none!",
        ),
        className,
      ),
    },
    "span",
  )
}

function textOf(node: unknown): string {
  return typeof node === "string" || typeof node === "number" ? String(node) : ""
}

function Badge({
  className,
  count,
  max,
  dot,
  children,
  ...props
}: Omit<PartProps<"span", BadgeRootState>, "children"> & {
  /** Renders the number as rolling digits that roll up or down when it changes. */
  count?: number
  /** Above this, shows `max+`. */
  max?: number
  /** A leading status dot that pulses once whenever the badge's value (count or text) changes. */
  dot?: boolean
  children?: React.ReactNode | ((state: BadgeRootState) => React.ReactNode)
}) {
  const handle = usePrimitive(badge, { count, max, dot, text: textOf(children) })
  return (
    <>
      <style href="kf-badge" precedence="default">
        {keyframesPrimitivesBadge}
      </style>
      {usePart(
        handle,
        "root",
        {},
        {
          ...props,
          className: withClassPrimitivesBadge(
            "animate-[kf-badge-in_calc(380ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none!",
            className,
          ),
          children: (state: BadgeRootState) => (
            <>
              {state.dot && <BadgeDot />}
              {state.count !== undefined && (
                <>
                  <Roll text={state.countText} />
                  <span className="sr-only">{state.countText}</span>
                </>
              )}
              {typeof children === "function" ? children(state) : children}
            </>
          ),
        },
        "span",
      )}
    </>
  )
}

export { Badge, BadgeDot, Roll }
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

// ---- inlined from registry/components/keyframery/badge.tsx ----
const variants = {
  default: "bg-[var(--badge-face,var(--primary))] text-[color:var(--badge-ink,var(--primary-foreground))] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.18)]",
  secondary:
    "bg-[var(--badge-face,var(--secondary))] text-[color:var(--badge-ink,var(--secondary-foreground))] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]",
  outline: "bg-[var(--badge-face,transparent)] text-[color:var(--badge-ink,var(--foreground))] shadow-[inset_0_0_0_1px_var(--badge-border,var(--input))]",
  destructive: "bg-[var(--badge-face,color-mix(in_oklab,var(--destructive)_12%,transparent))] text-[color:var(--badge-ink,var(--destructive))] dark:bg-[var(--badge-face,color-mix(in_oklab,var(--destructive)_18%,transparent))]",
  success:
    "bg-[var(--badge-face,color-mix(in_oklch,oklch(0.62_0.16_150)_14%,transparent))] text-[color:var(--badge-ink,color-mix(in_oklch,oklch(0.62_0.16_150)_82%,var(--foreground)))] dark:text-[color:var(--badge-ink,oklch(0.62_0.16_150))] dark:bg-[var(--badge-face,color-mix(in_oklch,oklch(0.62_0.16_150)_18%,transparent))]",
} as const

type BadgeProps = React.ComponentProps<typeof Badge>

function BadgeBadge({
  speed,
  className,
  variant = "default",
  ...props
}: BadgeProps & { variant?: keyof typeof variants } & SpeedProps) {
  const look = cn(
    "inline-flex h-[var(--badge-height,1.25rem)] w-fit shrink-0 items-center justify-center gap-[var(--badge-gap,0.375rem)] rounded-[var(--badge-radius,calc(infinity*1px))] px-[var(--badge-padding,0.5rem)] text-[length:var(--badge-font,11px)] leading-none font-medium whitespace-nowrap tabular-nums",
    "transition-[background-color,color,box-shadow] duration-[calc(200ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
    "[&>svg]:size-3 [&>svg]:shrink-0 [&_[data-slot=roll]]:leading-[15px] has-data-[slot=roll]:min-w-5 has-data-[slot=roll]:px-1.5",
    variants[variant],
  )
  return (
    <Speed speed={speed}>
      <Badge
        data-variant={variant}
        className={typeof className === "function" ? (state) => cn(look, className(state)) : cn(look, className)}
        {...props}
      />
    </Speed>
  )
}

export { BadgeBadge }
// ---- inlined from registry/components/keyframery/core/code-block-core.ts ----
/** What a piece of a line is, for colouring it. */
type CodeTokenKind =
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "function"
  | "type"
  | "property"
  | "tag"
  | "attribute"
  | "punctuation"
  | "variable"

type CodeToken = { text: string; kind?: CodeTokenKind }

/** The languages the tokenizer knows. Anything else shows as plain text. */
type CodeBlockLanguage = "ts" | "tsx" | "js" | "jsx" | "json" | "css" | "html" | "bash" | "text"

type Rule = [RegExp, CodeTokenKind | ((match: string, rest: string) => CodeTokenKind | undefined) | undefined]

const jsKeywords =
  "import|export|from|as|default|const|let|var|function|return|if|else|for|while|of|in|new|class|extends|async|await|try|catch|finally|throw|type|interface|enum|typeof|instanceof|void|null|undefined|true|false|this|switch|case|break|continue|satisfies|keyof|readonly"

const js: Rule[] = [
  [/\/\*[\s\S]*?(?:\*\/|$)/y, "comment"],
  [/\/\/[^\n]*/y, "comment"],
  [/`(?:\\.|[^`\\])*`?/y, "string"],
  [/"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y, "string"],
  [/<\/?[A-Za-z][\w.]*/y, "tag"],
  [/\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b/iy, "number"],
  [new RegExp(`\\b(?:${jsKeywords})\\b`, "y"), "keyword"],
  [/[A-Za-z_$][\w$]*/y, (word, rest) => {
    if (/^\s*\(/.test(rest)) return "function"
    if (/^\s*=(?!=)/.test(rest) && /^[a-z]/.test(word)) return undefined
    if (/^[A-Z]/.test(word)) return "type"
    return undefined
  }],
  [/\.(?=[A-Za-z_$])/y, "punctuation"],
  [/=>|[{}()[\];,.:?<>=+\-*/!&|%]/y, "punctuation"],
]

const rules: Record<Exclude<CodeBlockLanguage, "text">, Rule[]> = {
  ts: js,
  tsx: js,
  js,
  jsx: js,
  json: [
    [/"(?:\\.|[^"\\\n])*"(?=\s*:)/y, "property"],
    [/"(?:\\.|[^"\\\n])*"?/y, "string"],
    [/-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/iy, "number"],
    [/\b(?:true|false|null)\b/y, "keyword"],
    [/[{}[\]:,]/y, "punctuation"],
  ],
  css: [
    [/\/\*[\s\S]*?(?:\*\/|$)/y, "comment"],
    [/@[\w-]+/y, "keyword"],
    [/--[\w-]+/y, "variable"],
    [/[\w-]+(?=\s*:(?!:))/y, "property"],
    [/"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y, "string"],
    [/#[0-9a-f]{3,8}\b/iy, "number"],
    [/-?\b\d*\.?\d+(?:px|rem|em|ms|s|%|deg|vh|vw|fr)?\b/y, "number"],
    [/[\w-]+(?=\()/y, "function"],
    [/[{}();:,>+~]/y, "punctuation"],
  ],
  html: [
    [/<!--[\s\S]*?(?:-->|$)/y, "comment"],
    [/<\/?[\w-]+/y, "tag"],
    [/[\w-:]+(?==)/y, "attribute"],
    [/"[^"\n]*"?|'[^'\n]*'?/y, "string"],
    [/\/?>/y, "tag"],
  ],
  bash: [
    [/#[^\n]*/y, "comment"],
    [/"(?:\\.|[^"\\\n])*"?|'[^'\n]*'?/y, "string"],
    [/\$\{?[\w]+\}?/y, "variable"],
    [/(?<=^|\n|&&\s*|\|\s*|;\s*)[\w./-]+/y, "function"],
    [/(?<=\s)--?[\w-]+/y, "attribute"],
    [/[|&;><]+/y, "punctuation"],
  ],
}

/* Splits code into lines of tokens. Multi-line comments and strings keep their kind on every line
   they cross. */
function tokenize(code: string, language: CodeBlockLanguage): CodeToken[][] {
  const source = code.replace(/\n$/, "")
  const list = language === "text" ? undefined : rules[language]
  const tokens: CodeToken[] = []
  if (!list) tokens.push({ text: source })
  else {
    let at = 0
    let plain = ""
    while (at < source.length) {
      let matched = false
      for (const [pattern, kind] of list) {
        pattern.lastIndex = at
        const found = pattern.exec(source)
        if (!found || found[0].length === 0) continue
        const text = found[0]
        if (plain) tokens.push({ text: plain }), (plain = "")
        tokens.push({ text, kind: typeof kind === "function" ? kind(text, source.slice(at + text.length)) : kind })
        at += text.length
        matched = true
        break
      }
      if (!matched) plain += source[at++]
    }
    if (plain) tokens.push({ text: plain })
  }
  const lines: CodeToken[][] = [[]]
  for (const token of tokens) {
    const parts = token.text.split("\n")
    parts.forEach((text, index) => {
      if (index > 0) lines.push([])
      if (text) lines[lines.length - 1].push({ text, kind: token.kind })
    })
  }
  return lines
}

/* Options arrive on every render: tokenize again only when the code or language changed, so the
   state keeps the same lines and nothing re-renders for nothing. */
let lastTokens: { code: string; language: CodeBlockLanguage; lines: CodeToken[][] } | undefined
function linesOf(code: string, language: CodeBlockLanguage) {
  if (lastTokens?.code !== code || lastTokens.language !== language) lastTokens = { code, language, lines: tokenize(code, language) }
  return lastTokens.lines
}

type CodeBlockOptions = {
  /** The code to show and to copy. A trailing newline is ignored. */
  code?: string
  /** Which tokenizer colours it: "ts", "tsx", "js", "jsx", "json", "css", "html", "bash" or "text". */
  language?: CodeBlockLanguage
  /** Numbers each line. */
  lineNumbers?: boolean
  /** The number of the first line. */
  startLine?: number
  /** Line numbers (counting from `startLine`) to mark as highlighted. */
  highlight?: number[]
  /** Line numbers to mark as added, for a diff. */
  added?: number[]
  /** Line numbers to mark as removed, for a diff. */
  removed?: number[]
  /** Wraps long lines instead of scrolling them. */
  wrap?: boolean
  /** Called after the copy button copied the code. */
  onCopy?: (code: string) => void
}

type CodeBlockState = {
  code: string
  language: CodeBlockLanguage
  lines: CodeToken[][]
  lineNumbers: boolean
  startLine: number
  highlight: number[]
  added: number[]
  removed: number[]
  wrap: boolean
  copied: boolean
}

type LineVariant = "default" | "highlighted" | "added" | "removed"

const fromOptionsCoreCodeBlockCore = (options: CodeBlockOptions) => {
  const code = options.code ?? ""
  const language = options.language ?? "text"
  return {
    code,
    language,
    lines: linesOf(code, language),
    lineNumbers: options.lineNumbers ?? false,
    startLine: options.startLine ?? 1,
    highlight: options.highlight ?? [],
    added: options.added ?? [],
    removed: options.removed ?? [],
    wrap: options.wrap ?? false,
  }
}

const variantOf = (state: CodeBlockState, number: number): LineVariant =>
  state.added.includes(number)
    ? "added"
    : state.removed.includes(number)
      ? "removed"
      : state.highlight.includes(number)
        ? "highlighted"
        : "default"

const codeBlock = definePrimitive({
  name: "code-block",
  options: {
    code: "string",
    language: "string",
    lineNumbers: "boolean",
    startLine: "number",
    highlight: "value",
    added: "value",
    removed: "value",
    wrap: "boolean",
    onCopy: "callback",
  },
  controlled: ["code", "language", "copied"],
  state: (options: CodeBlockOptions): CodeBlockState => ({ ...fromOptionsCoreCodeBlockCore(options), copied: false }),
  sync: (options) => fromOptionsCoreCodeBlockCore(options),
  api: (context) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    context.onDestroy(() => clearTimeout(timer))

    /* New code clears an earlier "Copied". */
    let code = context.options().code
    context.onOptions((options) => {
      if (options.code === code) return
      code = options.code
      clearTimeout(timer)
      context.store.set({ copied: false })
    })

    const write = async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        /* No clipboard permission (an insecure page, an embedded frame): the old way still works. */
        const area = document.createElement("textarea")
        area.value = text
        area.setAttribute("readonly", "")
        area.style.position = "fixed"
        area.style.opacity = "0"
        document.body.append(area)
        area.select()
        document.execCommand("copy")
        area.remove()
      }
    }

    return {
      /** Copies the code, shows "Copied" for two seconds and tells screen readers. */
      async copy() {
        const text = context.store.get().code
        await write(text)
        clearTimeout(timer)
        context.store.set({ copied: true })
        announce("Copied")
        context.options().onCopy?.(text)
        const el = context.element("copy")
        const speed = (el && parseFloat(getComputedStyle(el).getPropertyValue("--kf-speed"))) || 1
        timer = setTimeout(() => context.store.set({ copied: false }), 2000 * speed)
      },
      /** The numbers of the lines, as keys for the line parts. */
      numbers(state: CodeBlockState) {
        return state.lines.map((_, index) => String(state.startLine + index))
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { copied: boolean; wrap: boolean; lineNumbers: boolean }>({
      state: (state) => ({ copied: state.copied, wrap: state.wrap, lineNumbers: state.lineNumbers }),
      attrs: (state) => ({
        "data-language": state.language,
        "data-wrap": state.wrap ? "" : undefined,
        "data-numbered": state.lineNumbers ? "" : undefined,
        "data-copied": state.copied ? "" : undefined,
      }),
    }),
    header: slot({}),
    title: slot({}),
    actions: slot({}),
    footer: slot({}),
    copy: slot<{}, { copied: boolean }>({
      role: "button",
      focus: "native",
      state: (state) => ({ copied: state.copied }),
      attrs: (state) => ({
        type: "button",
        "aria-label": state.copied ? "Copied" : "Copy code",
        "data-copied": state.copied ? "" : undefined,
      }),
      press: ({ api }) => void api.copy(),
    }),
    content: slot<{}, { numbers: string[]; wrap: boolean }>({
      state: (state, part) => ({ numbers: part.api.numbers(state), wrap: state.wrap }),
      attrs: (state) => ({
        tabindex: "0",
        dir: "ltr",
        "data-wrap": state.wrap ? "" : undefined,
        "data-numbered": state.lineNumbers ? "" : undefined,
      }),
    }),
    line: slot<{ value: string }, { tokens: CodeToken[]; number: number; variant: LineVariant; lineNumbers: boolean }>({
      props: { value: "string" },
      state: (state, part) => {
        const number = Number(part.key)
        return {
          tokens: state.lines[number - state.startLine] ?? [],
          number,
          variant: variantOf(state, number),
          lineNumbers: state.lineNumbers,
        }
      },
      attrs: (state, part) => {
        const number = Number(part.key)
        const variant = variantOf(state, number)
        return {
          "data-variant": variant,
          "data-highlighted": variant === "highlighted" ? "" : undefined,
          "data-line": part.key,
          /* Its place among the lines, for a stagger. */
          style: css({ "--code-line-index": number - state.startLine }),
        }
      },
    }),
  }),
  agent: { actions: ["copy"] },
})

export { codeBlock, tokenize, CodeBlockLanguage, CodeBlockOptions, CodeToken, CodeTokenKind }
// ---- inlined from registry/components/keyframery/primitives/code-block.tsx ----
const parts = createParts(codeBlock, { root: "div", header: "div", title: "div", actions: "div", footer: "div" })

type ClassNamePrimitivesCodeBlock<S> = string | ((state: S) => string | undefined) | undefined
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCodeBlock<S>(base: string, className: ClassNamePrimitivesCodeBlock<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframesPrimitivesCodeBlock = [
  "@keyframes kf-code-line{from{opacity:0;translate:-10px 0;filter:blur(3px)}}",
  "@keyframes kf-code-tick{from{stroke-dashoffset:1}}",
].join("")

function CodeBlock({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return (
    <>
      <style href="kf-code-block" precedence="default">
        {keyframesPrimitivesCodeBlock}
      </style>
      <parts.Root className={withClassPrimitivesCodeBlock("group/code-block relative", className)} {...props} />
    </>
  )
}

const CodeBlockHeader = parts.Header
const CodeBlockTitle = parts.Title
const CodeBlockActions = parts.Actions
const CodeBlockFooter = parts.Footer

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9c0 .97.78 1.75 1.75 1.75h.75" />
    </svg>
  )
}

/* The two icons share one cell. Copied: the copy icon shrinks into a blur, the tick pops in from 60%
   and its stroke draws. Back: the tick fades, the copy icon returns. */
const swapIn = "transition-[opacity,scale,filter] duration-[calc(420ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!"
const swapOut = "transition-[opacity,scale,filter] duration-[calc(160ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!"

function CodeBlockCopyButton({
  className,
  children,
  ...props
}: PartProps<"button", StateOf<typeof codeBlock, "copy">>) {
  return usePart(
    codeBlock,
    "copy",
    {},
    {
      ...props,
      className: withClassPrimitivesCodeBlock(
        "relative transition-[scale] duration-[calc(260ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.08*var(--kf-flourish,1))] active:duration-[calc(90ms*var(--kf-speed,1))] motion-reduce:transition-none!",
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            <span className="grid place-items-center *:[grid-area:1/1]">
              <CopyIcon className={cn("size-4", state.copied ? cn(swapOut, "scale-[calc(1-0.5*var(--kf-flourish,1))] opacity-0 blur-[calc(3px*var(--kf-flourish,1))]") : swapIn)} />
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className={cn("size-4", state.copied ? swapIn : cn(swapOut, "scale-[calc(1-0.4*var(--kf-flourish,1))] opacity-0"))}
              >
                {state.copied && (
                  <path
                    d="M3.5 8.5 6.5 11.5 12.5 4.75"
                    pathLength={1}
                    className="[stroke-dasharray:1] animate-[kf-code-tick_calc(300ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(80ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
                  />
                )}
              </svg>
            </span>
          </>
        )),
    },
    "button",
  )
}

/* One line. With no children it renders its tokens, each a span with `data-token` set to its kind. */
function CodeBlockLine({
  value,
  className,
  children,
  ...props
}: { value: string } & Omit<PartProps<"span", StateOf<typeof codeBlock, "line">>, "value">) {
  return usePart(
    codeBlock,
    "line",
    { value },
    {
      ...props,
      className: withClassPrimitivesCodeBlock(
        cn(
          "relative block",
          /* Cascade: each line a beat after the one above it, the first 16 staggered. */
          "animate-[kf-code-line_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
          "[animation-delay:calc((min(var(--code-line-index,0),16)*calc(22ms*var(--kf-speed,1))+calc(60ms*var(--kf-speed,1)))*var(--kf-flourish,1))]",
          /* Draw: the band sweeps in from the left. Its surface follows the text colour; restyle it with before:. */
          "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_7%,transparent)]",
          "before:transition-[scale] before:duration-[calc(180ms*var(--kf-speed,1))] before:ease-house",
          "data-[variant=highlighted]:before:scale-x-100 data-[variant=added]:before:scale-x-100 data-[variant=removed]:before:scale-x-100",
          "data-[variant=highlighted]:before:duration-[calc(560ms*var(--kf-speed,1))] data-[variant=highlighted]:before:ease-spring",
          "data-[variant=highlighted]:before:[transition-delay:calc(min(var(--code-line-index,0),16)*calc(18ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
          "motion-reduce:animate-none! motion-reduce:before:transition-none!",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            {state.lineNumbers && (
              <span data-slot="code-block-line-number" aria-hidden className="select-none">
                {state.number}
              </span>
            )}
            <span data-slot="code-block-line-content">
              {state.tokens.length === 0
                ? "\n"
                : state.tokens.map((token, index) => (
                    <span key={index} data-token={token.kind}>
                      {token.text}
                    </span>
                  ))}
            </span>
          </>
        )),
    },
    "span",
  )
}

/* The scrolling `pre`. With no children it renders a line part for every line of `code`. */
function CodeBlockContent({
  className,
  children,
  ...props
}: PartProps<"pre", StateOf<typeof codeBlock, "content">>) {
  return usePart(
    codeBlock,
    "content",
    {},
    {
      ...props,
      className: withClassPrimitivesCodeBlock("isolate", className),
      children:
        children ??
        ((state) => (
          <code data-slot="code-block-code" className="block min-w-max in-data-wrap:min-w-0">
            {state.numbers.map((number) => (
              <CodeBlockLine key={number} value={number} />
            ))}
          </code>
        )),
    },
    "pre",
  )
}

export { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle }
// ---- inlined from registry/components/keyframery/code-block.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassCodeBlock<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Token colours, all from theme tokens. */
const tokens = cn(
  "[&_[data-token=keyword]]:text-ring",
  "[&_[data-token=tag]]:text-ring",
  "[&_[data-token=string]]:text-[color-mix(in_oklab,var(--destructive)_72%,var(--foreground))]",
  "[&_[data-token=number]]:text-[color-mix(in_oklab,var(--destructive)_55%,var(--ring))]",
  "[&_[data-token=comment]]:text-[color:var(--code-block-muted,var(--muted-foreground))] [&_[data-token=comment]]:italic",
  "[&_[data-token=function]]:text-foreground [&_[data-token=function]]:font-medium",
  "[&_[data-token=type]]:text-[color-mix(in_oklab,var(--ring)_55%,var(--foreground))]",
  "[&_[data-token=property]]:text-[color-mix(in_oklab,var(--ring)_40%,var(--foreground))]",
  "[&_[data-token=attribute]]:text-[color-mix(in_oklab,var(--ring)_55%,var(--foreground))]",
  "[&_[data-token=variable]]:text-[color-mix(in_oklab,var(--destructive)_55%,var(--ring))]",
  "[&_[data-token=punctuation]]:text-[color:var(--code-block-muted,var(--muted-foreground))]",
)

function CodeBlockCodeBlock({
  speed,
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof CodeBlock> &
  SpeedProps & {
    /** `"destructive"` for an error or failed output. */
    variant?: "default" | "destructive"
    /** `"sm"` has tighter padding and 12px code, for tool output. */
    size?: "default" | "sm"
  }) {
  return (
    <Speed speed={speed}>
      <CodeBlock
        data-variant={variant}
        data-size={size}
        className={withClassCodeBlock(
          cn(
            "flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--code-block-radius,14px)] bg-[var(--code-block-face,var(--card))] text-[13px] text-[color:var(--code-block-ink,var(--card-foreground))]",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)]",
            "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_8px_24px_-12px_rgb(0_0_0/0.7)]",
            "has-[>[data-slot=code-block-content]:focus-visible]:ring-2 has-[>[data-slot=code-block-content]:focus-visible]:ring-ring",
            "data-[size=sm]:rounded-[12px] data-[size=sm]:text-[12px]",
            "data-[variant=destructive]:shadow-[0_0_0_1px_color-mix(in_oklab,var(--destructive)_35%,transparent)]",
            tokens,
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function CodeBlockHeaderCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockHeader>) {
  return (
    <CodeBlockHeader
      className={withClassCodeBlock(
        cn(
          "flex h-10 min-w-0 shrink-0 items-center gap-2 border-b border-border/70 ps-3.5 pe-1.5 text-[color:var(--code-block-muted,var(--muted-foreground))]",
          "group-data-[size=sm]/code-block:h-8 group-data-[size=sm]/code-block:ps-3",
          "group-data-[variant=destructive]/code-block:text-destructive",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A filename or a label, with an optional 14px icon before it. It truncates. */
function CodeBlockTitleCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockTitle>) {
  return (
    <CodeBlockTitle
      className={withClassCodeBlock(
        cn(
          "flex min-w-0 items-center gap-1.5 truncate text-[length:var(--code-block-font,12.5px)] leading-none font-medium text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-[color:var(--code-block-muted,var(--muted-foreground))]",
          "group-data-[variant=destructive]/code-block:text-destructive",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Buttons at the end of the header. As a direct child of CodeBlock it floats over the code's corner
   and shows on hover or focus. */
function CodeBlockActionsCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockActions>) {
  return (
    <CodeBlockActions
      className={withClassCodeBlock(
        cn(
          "ms-auto flex shrink-0 items-center gap-1",
          "[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:z-10",
          "[[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:duration-[calc(150ms*var(--kf-speed,1))]",
          "group-hover/code-block:[[data-slot=code-block]>&]:opacity-100 group-focus-within/code-block:[[data-slot=code-block]>&]:opacity-100 group-data-copied/code-block:[[data-slot=code-block]>&]:opacity-100",
          "pointer-coarse:[[data-slot=code-block]>&]:opacity-100 motion-reduce:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A small key. Copied, the tick takes the payoff green. */
function CodeBlockCopyButtonCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockCopyButton>) {
  return (
    <CodeBlockCopyButton
      className={withClassCodeBlock(
        cn(
          "grid size-7 shrink-0 cursor-pointer place-items-center rounded-[8px] text-[color:var(--code-block-muted,var(--muted-foreground))] outline-none",
          "hover:bg-foreground/[0.06] hover:text-foreground",
          "[[data-slot=code-block]>[data-slot=code-block-actions]>&]:bg-background [[data-slot=code-block]>[data-slot=code-block-actions]>&]:shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.06)]",
          "dark:[[data-slot=code-block]>[data-slot=code-block-actions]>&]:bg-accent dark:[[data-slot=code-block]>[data-slot=code-block-actions]>&]:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
          "data-copied:text-[oklch(0.62_0.16_150)] data-copied:hover:text-[oklch(0.62_0.16_150)]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* With no children it renders a styled line for every line of the code. */
function CodeBlockContentCodeBlock({ className, children, ...props }: React.ComponentProps<typeof CodeBlockContent>) {
  return (
    <CodeBlockContent
      className={withClassCodeBlock(
        cn(
          "min-h-0 min-w-0 overflow-auto py-[var(--code-block-inset-y,0.75rem)] font-mono text-[length:var(--code-block-font,12.5px)] leading-[1.7] outline-none [scrollbar-width:thin]",
          "bg-[color-mix(in_oklab,var(--muted)_45%,var(--card))] dark:bg-[color-mix(in_oklab,var(--muted)_35%,var(--card))]",
          "group-data-[size=sm]/code-block:py-2 group-data-[size=sm]/code-block:text-[11.5px]",
          "data-wrap:whitespace-pre-wrap data-wrap:break-words",
        ),
        className,
      )}
      {...props}
    >
      {children ??
        ((state) => (
          <code data-slot="code-block-code" className="block min-w-max in-data-wrap:min-w-0">
            {state.numbers.map((number) => (
              <CodeBlockLineCodeBlock key={number} value={number} />
            ))}
          </code>
        ))}
    </CodeBlockContent>
  )
}

/* A line: gutter number, then the code. Highlighted lines get a band and a ring-coloured edge;
   added and removed lines a tint and a + or − in the gutter, so a diff doesn't rest on colour. */
function CodeBlockLineCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockLine>) {
  return (
    <CodeBlockLine
      className={withClassCodeBlock(
        cn(
          "grid grid-cols-[1fr] px-[var(--code-block-inset-x,0.875rem)] group-data-[size=sm]/code-block:px-3",
          "in-data-numbered:grid-cols-[2.25rem_1fr] in-data-numbered:ps-1",
          "*:data-[slot=code-block-line-number]:pe-3 *:data-[slot=code-block-line-number]:text-end *:data-[slot=code-block-line-number]:text-muted-foreground/60 *:data-[slot=code-block-line-number]:tabular-nums",
          "*:data-[slot=code-block-line-number]:transition-colors *:data-[slot=code-block-line-number]:duration-[calc(200ms*var(--kf-speed,1))]",
          "data-[variant=highlighted]:*:data-[slot=code-block-line-number]:text-foreground",
          "before:bg-[color-mix(in_oklab,var(--ring)_9%,transparent)] dark:before:bg-[color-mix(in_oklab,var(--ring)_14%,transparent)]",
          "before:shadow-[inset_2px_0_0_var(--ring)]",
          "data-[variant=added]:before:bg-[oklch(0.62_0.16_150/0.1)] data-[variant=added]:before:shadow-[inset_2px_0_0_oklch(0.62_0.16_150)]",
          "data-[variant=removed]:before:bg-[color-mix(in_oklab,var(--destructive)_9%,transparent)] data-[variant=removed]:before:shadow-[inset_2px_0_0_var(--destructive)]",
          "after:absolute after:start-1.5 after:top-0 after:text-[color:var(--code-block-muted,var(--muted-foreground))] after:select-none",
          "data-[variant=added]:after:content-['+'] data-[variant=removed]:after:text-destructive data-[variant=removed]:after:content-['−']",
          "in-data-wrap:*:data-[slot=code-block-line-content]:min-w-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

function CodeBlockFooterCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockFooter>) {
  return (
    <CodeBlockFooter
      className={withClassCodeBlock("flex min-w-0 shrink-0 items-center gap-2 border-t border-border/70 px-[var(--code-block-inset-x,0.875rem)] py-2 text-[12px] text-[color:var(--code-block-muted,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

export { CodeBlockCodeBlock, CodeBlockActionsCodeBlock, CodeBlockContentCodeBlock, CodeBlockCopyButtonCodeBlock, CodeBlockFooterCodeBlock, CodeBlockHeaderCodeBlock, CodeBlockLineCodeBlock, CodeBlockTitleCodeBlock }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The time since `from`, ticking while `live`. A clock, not an animation. */
function useElapsed(from: number | undefined, live: boolean) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (!live || from === undefined) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(timer)
  }, [from, live])
  return from === undefined ? undefined : Math.max(0, now - from)
}

type ToolCallProps = React.ComponentProps<typeof ToolCallPrimitivesToolCall> &
  SpeedProps & {
    /** When the call started (epoch ms): a running call shows the time since. */
    startedAt?: number
  }

/* With no children it renders the whole card from its props; pass parts to compose your own. */
function ToolCall({ speed, className, children, startedAt, ...props }: ToolCallProps) {
  return (
    <Speed speed={speed}>
      <ToolCallPrimitivesToolCall
        className={withClass(
          cn(
            "@container w-full min-w-0 overflow-hidden rounded-[var(--tool-call-radius,12px)] bg-[var(--tool-call-face,var(--card))] text-[length:var(--tool-call-font,13px)] text-card-foreground",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
            "has-[[data-slot=collapsible-trigger]:focus-visible]:ring-2 has-[[data-slot=collapsible-trigger]:focus-visible]:ring-ring has-[[data-slot=collapsible-trigger]:focus-visible]:ring-offset-2 has-[[data-slot=collapsible-trigger]:focus-visible]:ring-offset-background",
          ),
          className,
        )}
        {...props}
      >
        {children ?? <ToolCallCard {...props} startedAt={startedAt} />}
      </ToolCallPrimitivesToolCall>
    </Speed>
  )
}

/* The card the props describe: header, then input and output (or the error). */
function ToolCallCard({
  name,
  title,
  status = "done",
  input,
  output,
  error,
  duration,
  startedAt,
}: Pick<ToolCallProps, "name" | "title" | "status" | "input" | "output" | "error" | "duration" | "startedAt">) {
  const elapsed = useElapsed(startedAt, status === "running")
  const time = status === "running" ? formatDuration(elapsed) : formatDuration(duration)
  const hasOutput = output !== undefined && output !== null && output !== ""
  return (
    <>
      <ToolCallTrigger>
        <ToolCallIcon />
        <ToolCallTitle>{title || name}</ToolCallTitle>
        {title && name && <ToolCallName>{name}</ToolCallName>}
        <span className="ms-auto flex shrink-0 items-center gap-2 ps-1">
          {status === "approval" ? (
            <BadgeBadge variant="outline"><ToolCallStatusText /></BadgeBadge>
          ) : (
            status !== "done" && status !== "running" && <ToolCallStatusText />
          )}
          {status === "running" && <span className="sr-only"><ToolCallStatusText /></span>}
          {time && (status === "done" || status === "running") && <ToolCallDuration>{time}</ToolCallDuration>}
        </span>
      </ToolCallTrigger>
      <ToolCallContent>
        {input !== undefined && (
          <ToolCallSection kind="input">
            <ToolCallLabel>Input</ToolCallLabel>
            <ToolCallValue value={input} />
          </ToolCallSection>
        )}
        {status === "error" && error ? (
          <ToolCallSection kind="error">
            <ToolCallLabel>Error</ToolCallLabel>
            <ToolCallError>{error}</ToolCallError>
          </ToolCallSection>
        ) : hasOutput ? (
          <ToolCallSection kind="output">
            <ToolCallLabel>Output</ToolCallLabel>
            <ToolCallValue value={output} />
          </ToolCallSection>
        ) : status === "running" || status === "pending" || status === "approval" ? (
          <ToolCallSection kind="output">
            <ToolCallLabel>Output</ToolCallLabel>
            <p className="text-[12.5px] text-[color:var(--tool-call-muted,var(--muted-foreground))]">
              {status === "approval" ? "Waits for your approval." : status === "pending" ? "Not started yet." : "Waiting for the tool…"}
            </p>
          </ToolCallSection>
        ) : null}
      </ToolCallContent>
    </>
  )
}

/* The header row: a full-width button with the chevron at the end. */
function ToolCallTrigger({ className, ...props }: React.ComponentProps<typeof ToolCallTriggerPrimitivesToolCall>) {
  return (
    <ToolCallTriggerPrimitivesToolCall
      className={withClass(
        cn(
          "flex h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 ps-3 pe-3 text-start outline-none select-none",
          "hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)] active:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]",
          "*:data-[slot=tool-call-chevron]:text-[color:var(--tool-call-muted,var(--muted-foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* 16px. Done takes the payoff green, a failure the destructive colour. */
function ToolCallIcon({ className, ...props }: React.ComponentProps<typeof ToolCallIconPrimitivesToolCall>) {
  return (
    <ToolCallIconPrimitivesToolCall
      className={withClass(
        cn(
          "grid size-4 shrink-0 place-items-center text-[color:var(--tool-call-ink,var(--foreground))] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          "[&_[data-mark=done]]:text-[color:var(--tool-call-success,oklch(0.62_0.16_150))]",
          "[&_[data-mark=error]]:text-[color:var(--tool-call-error,var(--destructive))]",
          "[&_[data-mark=denied]]:text-[color:var(--tool-call-muted,var(--muted-foreground))] [&_[data-mark=pending]]:text-[color:var(--tool-call-muted,var(--muted-foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolCallTitle({ className, ...props }: React.ComponentProps<typeof ToolCallTitlePrimitivesToolCall>) {
  return (
    <ToolCallTitlePrimitivesToolCall
      className={withClass(
        cn(
          "min-w-0 truncate leading-[1.35] font-medium text-[color:var(--tool-call-ink,var(--foreground))]",
          "group-data-[status=pending]/tool-call:text-[color:var(--tool-call-muted,var(--muted-foreground))] group-data-[status=denied]/tool-call:text-[color:var(--tool-call-muted,var(--muted-foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The tool's own name, in a small mono chip. It gives way first when the row is narrow. */
function ToolCallName({ className, ...props }: React.ComponentProps<typeof ToolCallNamePrimitivesToolCall>) {
  return (
    <ToolCallNamePrimitivesToolCall
      className={withClass(
        "min-w-0 shrink-[2] truncate rounded-[5px] @max-[24rem]:hidden bg-[color-mix(in_oklab,var(--muted)_80%,transparent)] px-1.5 py-[3px] font-mono text-[11px] leading-none text-[color:var(--tool-call-muted,var(--muted-foreground))]",
        className,
      )}
      {...props}
    />
  )
}

/* The status in words; red when it failed. In the card it sits in an outline badge while it waits for a person. */
function ToolCallStatusText({ className, ...props }: React.ComponentProps<typeof ToolCallStatusTextPrimitivesToolCall>) {
  return (
    <ToolCallStatusTextPrimitivesToolCall
      className={withClass(
        cn(
          "text-[12px] leading-none font-medium whitespace-nowrap text-[color:var(--tool-call-muted,var(--muted-foreground))]",
          "data-[status=error]:text-[color:var(--tool-call-error,var(--destructive))]",
          "in-data-[slot=badge]:text-[length:inherit] in-data-[slot=badge]:text-[color:inherit]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolCallDuration({ className, ...props }: React.ComponentProps<typeof ToolCallDurationPrimitivesToolCall>) {
  return (
    <ToolCallDurationPrimitivesToolCall
      className={withClass("text-[12px] leading-none whitespace-nowrap text-[color:var(--tool-call-muted,var(--muted-foreground))] tabular-nums", className)}
      {...props}
    />
  )
}

/* The body sits under a hairline; its sections rise in one after another as it opens. */
function ToolCallContent({ className, ...props }: React.ComponentProps<typeof ToolCallContentPrimitivesToolCall>) {
  return (
    <ToolCallContentPrimitivesToolCall
      className={withClass(
        cn(
          "min-w-0 shadow-[inset_0_1px_0_rgb(0_0_0/0.06)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.07)]",
          "flex flex-col gap-3 *:first:mt-3 *:last:mb-3",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolCallSection({ className, ...props }: React.ComponentProps<typeof ToolCallSectionPrimitivesToolCall>) {
  return <ToolCallSectionPrimitivesToolCall className={withClass("flex min-w-0 flex-col gap-1.5 px-3", className)} {...props} />
}

function ToolCallLabel({ className, ...props }: React.ComponentProps<typeof ToolCallLabelPrimitivesToolCall>) {
  return (
    <ToolCallLabelPrimitivesToolCall
      className={withClass("text-[11.5px] leading-none font-medium text-[color:var(--tool-call-muted,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

/* A value as a small code block: objects as pretty JSON, strings as they are. */
function ToolCallValue({ value, className }: { value: unknown; className?: string }) {
  const code = serialize(value)
  return (
    <CodeBlockCodeBlock code={code} language={typeof value === "string" ? "text" : "json"} wrap size="sm" className={cn("shadow-[0_0_0_1px_rgb(0_0_0/0.06)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07)]", className)}>
      <CodeBlockContentCodeBlock className="max-h-[var(--tool-call-code-height,220px)]" />
    </CodeBlockCodeBlock>
  )
}

function ToolCallError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="tool-call-error"
      className={cn(
        "rounded-[10px] px-3 py-2 text-[12.5px] leading-relaxed text-[color:var(--tool-call-error,var(--destructive))]",
        "bg-[color-mix(in_oklab,var(--tool-call-error,var(--destructive))_7%,transparent)] dark:bg-[color-mix(in_oklab,var(--tool-call-error,var(--destructive))_12%,transparent)]",
        className,
      )}
      {...props}
    />
  )
}

export { ToolCall, ToolCallContent, ToolCallDuration, ToolCallError, ToolCallTrigger, ToolCallIcon, ToolCallLabel, ToolCallName, ToolCallSection, ToolCallStatusText, ToolCallTitle, ToolCallValue }


export default ToolCall
