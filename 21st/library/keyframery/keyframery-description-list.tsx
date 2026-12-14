"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { announce, css, definePrimitive, type StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/core/description-list-core.ts ----
type DescriptionListLayout = "rows" | "stacked" | "grid"

type DescriptionListOptions = {
  /** "rows" (a label column and hairlines, the default), "stacked" (label above value) or "grid". */
  layout?: DescriptionListLayout
  /** For the grid: how many columns, at full width. */
  columns?: number
  /** Long values stay on one line, ending in an ellipsis, with the full text as a title. */
  truncate?: boolean
}

type DescriptionListItemCoreDescriptionListCore = { value: string; label: string }

type DescriptionListState = {
  layout: DescriptionListLayout
  columns: number
  truncate: boolean
  /** Every label with its value, read from the page. */
  items: DescriptionListItemCoreDescriptionListCore[]
}

const fromOptions = (options: DescriptionListOptions) => ({
  layout: options.layout ?? "rows",
  columns: Math.max(1, Math.min(4, options.columns ?? 2)),
  truncate: options.truncate ?? false,
})

/* The text a value part shows, without its actions or anything hidden from readers. */
function readText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ""
  if (!(node instanceof Element)) return ""
  if (node.matches('[aria-hidden="true"], [hidden], [data-agent-hidden], [data-slot="description-list-actions"], .sr-only')) return ""
  if (node.hasAttribute("data-agent-secret")) return "[redacted]"
  return Array.from(node.childNodes, readText).join(" ")
}

const clean = (text: string) => text.replace(/\s+/g, " ").trim()

/** The value of one item element: its value part if it has one, else its details. */
function valueOf(item: Element) {
  const value = item.querySelector('[data-slot="description-list-value"]') ?? item.querySelector('[data-slot="description-list-details"]')
  return value ? clean(readText(value)) : ""
}

function labelOf(item: Element) {
  const term = item.querySelector('[data-slot="description-list-term"]')
  return term ? clean(readText(term)) : ""
}

const descriptionList = definePrimitive({
  name: "description-list",
  options: { layout: "string", columns: "number", truncate: "boolean" },
  state: (options: DescriptionListOptions): DescriptionListState => ({ ...fromOptions(options), items: [] }),
  sync: (options) => fromOptions(options),
  controlled: ["items", "layout"],
  api: (context) => ({
    /** @internal Reads every label and value from the page into `items`. */
    read(el: HTMLElement) {
      const items = Array.from(el.querySelectorAll('[data-slot="description-list-item"]'), (item) => ({
        label: labelOf(item),
        value: valueOf(item),
      })).filter((item) => item.label || item.value)
      const now = context.store.get().items
      if (items.length === now.length && items.every((item, index) => item.label === now[index].label && item.value === now[index].value)) return
      context.store.set({ items })
    },
  }),
  slots: (slot) => ({
    root: slot<{}, { layout: DescriptionListLayout; columns: number; truncate: boolean }>({
      state: (state) => ({ layout: state.layout, columns: state.columns, truncate: state.truncate }),
      attrs: (state) => ({
        "data-layout": state.layout,
        "data-truncate": state.truncate ? "" : undefined,
        style: css({ "--description-list-columns": state.columns }),
      }),
      bind: (el, part) => {
        part.api.read(el)
        const observer = new MutationObserver(() => part.api.read(el))
        observer.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-hidden", "hidden"] })
        return () => observer.disconnect()
      },
    }),
    /* One label with its value. A `div` around a `dt` and its `dd`s is valid inside a `dl`. */
    item: slot<{ value?: string }, { layout: DescriptionListLayout }>({
      props: { value: "string" },
      state: (state) => ({ layout: state.layout }),
      attrs: (state) => ({ "data-layout": state.layout }),
    }),
    term: slot({}),
    details: slot<{}, { truncate: boolean }>({
      state: (state) => ({ truncate: state.truncate }),
      attrs: (state) => ({ "data-truncate": state.truncate ? "" : undefined }),
    }),
    /* The value itself, beside any actions. Truncated, it carries its full text as a title. */
    value: slot<{}, { truncate: boolean }>({
      state: (state) => ({ truncate: state.truncate }),
      attrs: (state) => ({ "data-truncate": state.truncate ? "" : undefined }),
      bind: (el, part) => {
        const title = () => {
          const text = clean(readText(el))
          if (part.store.get().truncate && text) el.setAttribute("title", text)
          else el.removeAttribute("title")
        }
        title()
        const observer = new MutationObserver(title)
        observer.observe(el, { subtree: true, childList: true, characterData: true })
        const stop = part.store.subscribe(title)
        return () => {
          observer.disconnect()
          stop()
        }
      },
    }),
    /* Buttons or links that act on the value: a copy button, an Edit link. */
    actions: slot({}),
  }),
  /* Agents read every label and value; the list itself has no actions. */
  agent: { actions: [] },
})

type DescriptionListCopyOptions = {
  /** The text to copy. Leave it out to copy the value the button sits beside. */
  value?: string
  /** What the value is called, for the button's name ("Copy Email"). Read from the item's label when left out. */
  label?: string
  /** Runs after the text was copied. */
  onCopy?: (text: string) => void
}

type DescriptionListCopyState = {
  copied: boolean
  /** What the button copies, read from the page when no `value` is given. */
  text: string
  /** What the value is called. */
  label: string
}

const descriptionListCopy = definePrimitive({
  name: "description-list-copy",
  options: { value: "string", label: "string", onCopy: "callback" },
  state: (options: DescriptionListCopyOptions): DescriptionListCopyState => ({
    copied: false,
    text: options.value ?? "",
    label: options.label ?? "",
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { text: options.value }),
    ...(options.label === undefined ? {} : { label: options.label }),
  }),
  controlled: ["copied", "text"],
  api: (context) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let button: HTMLElement | undefined
    context.onDestroy(() => clearTimeout(timer))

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
      /** @internal Reads the value and label beside the button, when they weren't given. */
      attach(el: HTMLElement) {
        button = el
        const item = el.closest('[data-slot="description-list-item"]')
        if (!item) return () => {}
        const read = () => {
          const options = context.options()
          const next: Partial<DescriptionListCopyState> = {}
          if (options.value === undefined) next.text = valueOf(item)
          if (options.label === undefined) next.label = labelOf(item)
          const now = context.store.get()
          if ((next.text ?? now.text) !== now.text || (next.label ?? now.label) !== now.label) context.store.set(next)
        }
        read()
        const observer = new MutationObserver(read)
        observer.observe(item, { subtree: true, childList: true, characterData: true })
        return () => {
          observer.disconnect()
          button = undefined
        }
      },
      /** Copies the value, says "Copied" on the button for two seconds and tells screen readers. */
      async copy() {
        const { text } = context.store.get()
        await write(text)
        clearTimeout(timer)
        context.store.set({ copied: true })
        announce("Copied")
        context.options().onCopy?.(text)
        const speed = (button && parseFloat(getComputedStyle(button).getPropertyValue("--kf-speed"))) || 1
        timer = setTimeout(() => context.store.set({ copied: false }), 2000 * speed)
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { copied: boolean }>({
      role: "button",
      focus: "native",
      state: (state) => ({ copied: state.copied }),
      attrs: (state) => ({
        type: "button",
        "aria-label": state.copied ? "Copied" : state.label ? `Copy ${state.label}` : "Copy",
        "data-copied": state.copied ? "" : undefined,
      }),
      press: ({ api }) => void api.copy(),
      bind: (el, part) => part.api.attach(el),
    }),
  }),
  agent: { actions: ["copy"] },
})

export { descriptionList, descriptionListCopy, DescriptionListCopyOptions, DescriptionListItemCoreDescriptionListCore, DescriptionListLayout, DescriptionListOptions }
// ---- inlined from registry/components/keyframery/primitives/description-list.tsx ----
const {
  Root: DescriptionListRoot,
  Item: DescriptionListItemPart,
  Term: DescriptionListTermPrimitivesDescriptionList,
  Details: DescriptionListDetailsPrimitivesDescriptionList,
  Value: DescriptionListValuePrimitivesDescriptionList,
  Actions: DescriptionListActionsPrimitivesDescriptionList,
} = createParts(descriptionList, { root: "dl", item: "div", term: "dt", details: "dd", value: "span", actions: "span" })

/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClassPrimitivesDescriptionList<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Keyframes with a backwards fill, so an item is hidden on its first frame and the delay never slows
   a later change. */
const keyframes =
  "@keyframes kf-dl-in{from{opacity:0;translate:0 6px;filter:blur(4px)}}" +
  "@keyframes kf-dl-tick{from{stroke-dashoffset:1}}" +
  Array.from({ length: 12 }, (_, i) => `[data-slot=description-list]>[data-slot=description-list-item]:nth-of-type(${i + 1}){--kf-dl:${i}}`).join("") +
  "[data-slot=description-list]>[data-slot=description-list-item]:nth-of-type(n+13){--kf-dl:12}"

function DescriptionListPrimitivesDescriptionList({ className, ...props }: React.ComponentProps<typeof DescriptionListRoot>) {
  return (
    <>
      <style href="kf-description-list" precedence="default">
        {keyframes}
      </style>
      <DescriptionListRoot className={className} {...props} />
    </>
  )
}

/* Cascade: each item rises in after the one before it. */
function DescriptionListItemPrimitivesDescriptionList({ className, ...props }: React.ComponentProps<typeof DescriptionListItemPart>) {
  return (
    <DescriptionListItemPart
      className={withClassPrimitivesDescriptionList(
        "animate-[kf-dl-in_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards] [animation-delay:calc((var(--kf-dl,0)*40ms+40ms)*var(--kf-speed,1)*var(--kf-flourish,1))] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9c0 .97.78 1.75 1.75 1.75h.75" />
    </svg>
  )
}

const swapIn = "transition-[opacity,scale,filter] duration-[calc(420ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!"
const swapOut = "transition-[opacity,scale,filter] duration-[calc(160ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!"

/* Copies one value: the `value` you give it, or the value it sits beside. With no children it shows a
   copy icon that turns into a drawn check once copied. */
function DescriptionListCopyPrimitivesDescriptionList({
  value,
  label,
  onCopy,
  className,
  children,
  ...props
}: DescriptionListCopyOptions & PartProps<"button", StateOf<typeof descriptionListCopy, "root">>) {
  const handle = usePrimitive(descriptionListCopy, { value, label, onCopy })
  return usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClassPrimitivesDescriptionList(
        "relative transition-[scale] duration-[calc(260ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--kf-flourish,1))] active:duration-[calc(90ms*var(--kf-speed,1))] motion-reduce:transition-none!",
        className,
      ),
      children:
        children ??
        ((state) => (
          <span className="grid place-items-center *:[grid-area:1/1]">
            <CopyIcon className={cn("size-3.5", state.copied ? cn(swapOut, "scale-[calc(1-0.5*var(--kf-flourish,1))] opacity-0 blur-[calc(3px*var(--kf-flourish,1))]") : swapIn)} />
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className={cn("size-3.5", state.copied ? swapIn : cn(swapOut, "scale-[calc(1-0.4*var(--kf-flourish,1))] opacity-0"))}
            >
              {state.copied && (
                <path
                  d="M3.5 8.5 6.5 11.5 12.5 4.75"
                  pathLength={1}
                  className="[stroke-dasharray:1] animate-[kf-dl-tick_calc(300ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(80ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
                />
              )}
            </svg>
          </span>
        )),
    },
    "button",
  )
}

export { DescriptionListPrimitivesDescriptionList, DescriptionListActionsPrimitivesDescriptionList, DescriptionListCopyPrimitivesDescriptionList, DescriptionListDetailsPrimitivesDescriptionList, DescriptionListItemPrimitivesDescriptionList, DescriptionListTermPrimitivesDescriptionList, DescriptionListValuePrimitivesDescriptionList }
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

/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function DescriptionList({ speed, className, ...props }: React.ComponentProps<typeof DescriptionListPrimitivesDescriptionList> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <DescriptionListPrimitivesDescriptionList
        className={withClass(
          cn(
            "@container/dl grid w-full min-w-0 text-[length:var(--description-list-font,13px)] leading-[1.45]",
            /* Grid: the given number of columns while each can be at least 11rem wide, fewer below that. */
            "data-[layout=grid]:gap-x-8 data-[layout=grid]:gap-y-1",
            "data-[layout=grid]:grid-cols-[repeat(auto-fill,minmax(max(11rem,calc((100%-(var(--description-list-columns,2)-1)*2rem)/var(--description-list-columns,2))),1fr))]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function DescriptionListItem({ className, ...props }: React.ComponentProps<typeof DescriptionListItemPrimitivesDescriptionList>) {
  return (
    <DescriptionListItemPrimitivesDescriptionList
      className={withClass(
        cn(
          "flex min-w-0 flex-col gap-1 py-[var(--description-list-gap,0.75rem)]",
          /* Rows and stacked: hairlines between items. */
          "not-data-[layout=grid]:border-b not-data-[layout=grid]:border-[color:var(--description-list-rule,var(--border))] not-data-[layout=grid]:last:border-b-0",
          /* Rows: a fixed label column once there is room. */
          "@md/dl:data-[layout=rows]:grid @md/dl:data-[layout=rows]:grid-cols-[var(--description-list-label,10rem)_minmax(0,1fr)] @md/dl:data-[layout=rows]:items-baseline @md/dl:data-[layout=rows]:gap-4",
        ),
        className,
      )}
      {...props}
    />
  )
}

function DescriptionListTerm({ className, ...props }: React.ComponentProps<typeof DescriptionListTermPrimitivesDescriptionList>) {
  return (
    <DescriptionListTermPrimitivesDescriptionList
      className={withClass("text-[12px] leading-[1.45] font-medium text-[color:var(--description-list-term,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

/* The value cell: the value, then any actions at its end. */
function DescriptionListDetails({ className, ...props }: React.ComponentProps<typeof DescriptionListDetailsPrimitivesDescriptionList>) {
  return (
    <DescriptionListDetailsPrimitivesDescriptionList
      className={withClass(
        "flex min-h-7 min-w-0 items-center gap-2 text-[color:var(--description-list-ink,var(--foreground))] tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

function DescriptionListValue({ className, ...props }: React.ComponentProps<typeof DescriptionListValuePrimitivesDescriptionList>) {
  return (
    <DescriptionListValuePrimitivesDescriptionList
      className={withClass("min-w-0 flex-1 [overflow-wrap:anywhere] data-truncate:truncate", className)}
      {...props}
    />
  )
}

function DescriptionListActions({ className, ...props }: React.ComponentProps<typeof DescriptionListActionsPrimitivesDescriptionList>) {
  return (
    <DescriptionListActionsPrimitivesDescriptionList
      className={withClass("-my-1 ml-auto flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  )
}

/* A quiet square key; copied, it turns the success green for as long as it says so. */
function DescriptionListCopy({ className, ...props }: React.ComponentProps<typeof DescriptionListCopyPrimitivesDescriptionList>) {
  return (
    <DescriptionListCopyPrimitivesDescriptionList
      className={withClass(
        cn(
          "grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none",
          "hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] hover:text-foreground",
          "focus-visible:ring-2 focus-visible:ring-ring",
          "data-copied:text-[oklch(0.62_0.16_150)] data-copied:hover:text-[oklch(0.62_0.16_150)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { DescriptionList, DescriptionListActions, DescriptionListCopy, DescriptionListDetails, DescriptionListItem, DescriptionListTerm, DescriptionListValue }

export default DescriptionList
