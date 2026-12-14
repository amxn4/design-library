"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button as ButtonPart } from "@ui-sdk/react/button"
import { definePrimitive } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { Separator as SeparatorPart } from "@ui-sdk/react/separator"

// ---- inlined from registry/components/keyframery/primitives/button.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesButton<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Old content leaves fast and flat; new content arrives on a spring. */
const swap =
  "transition-[opacity,translate,filter] duration-[calc(460ms*var(--kf-speed,1))] ease-spring motion-reduce:transition-none!"

function Spinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className="size-4 animate-spin [animation-duration:calc(700ms*var(--kf-speed,1))] [animation-play-state:paused] group-data-pending/kf-button:[animation-play-state:running] motion-reduce:[animation-duration:calc(1600ms*var(--kf-speed,1))]"
    >
      <circle cx="8" cy="8" r="5.75" opacity="0.28" />
      <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
    </svg>
  )
}

function ButtonPrimitivesButton({
  className,
  children,
  pendingIndicator,
  ...props
}: React.ComponentProps<typeof ButtonPart> & {
  /** What rises in while the button is pending. Defaults to a spinner; pass `null` for none. */
  pendingIndicator?: React.ReactNode
}) {
  return (
    <ButtonPart
      className={withClassPrimitivesButton(
        cn(
          "group/kf-button relative",
          /* Colours and shadows ease as the pointer arrives; the press springs back with a pop. */
          "[transition:color_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop)]",
          "not-data-disabled:not-data-pending:active:scale-[calc(1-0.04*var(--kf-flourish,1))] not-data-disabled:not-data-pending:active:[transition-duration:calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(90ms*var(--kf-speed,1))]",
          "not-data-disabled:hover:[--kf-nudge:1] not-data-disabled:data-hovered:[--kf-nudge:1] focus-visible:[--kf-nudge:1]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          <span
            data-slot="button-label"
            className={cn(
              "inline-flex flex-1 items-center [justify-content:inherit] [gap:inherit]",
              swap,
              "group-data-pending/kf-button:-translate-y-[calc(0.5rem+0.5rem*var(--kf-flourish,1))] group-data-pending/kf-button:opacity-0 group-data-pending/kf-button:blur-[calc(3px*var(--kf-flourish,1))]",
              "group-data-pending/kf-button:duration-[calc(240ms*var(--kf-speed,1))] group-data-pending/kf-button:ease-house",
            )}
          >
            {typeof children === "function" ? children(state) : children}
          </span>
          {pendingIndicator !== null && (
            /* The indicator waits below the label until the button is pending. It rises inside a
               frame clipped to the button, so the waiting indicator never reaches past the button:
               in the last row of a table or at the foot of a dialog it would otherwise make the
               surrounding box scroll by a few pixels and swallow the first turn of the wheel. */
            <span aria-hidden data-slot="button-pending" className="pointer-events-none absolute inset-0 overflow-clip">
              <span
                className={cn(
                  "grid size-full place-items-center",
                  swap,
                  "translate-y-[calc(0.5rem+0.5rem*var(--kf-flourish,1))] opacity-0 blur-[calc(3px*var(--kf-flourish,1))] duration-[calc(200ms*var(--kf-speed,1))] ease-house",
                  "group-data-pending/kf-button:translate-y-0 group-data-pending/kf-button:opacity-100 group-data-pending/kf-button:blur-none",
                  "group-data-pending/kf-button:duration-[calc(460ms*var(--kf-speed,1))] group-data-pending/kf-button:ease-spring",
                )}
              >
                {pendingIndicator ?? <Spinner />}
              </span>
            </span>
          )}
        </>
      )}
    </ButtonPart>
  )
}

/* A trailing arrow for "go on" buttons. At rest it is a chevron; on hover (or keyboard focus)
   it slides forward and its stem draws in behind it. */
function ButtonArrow({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="button-arrow"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("overflow-visible", className)}
      {...props}
    >
      <path
        d="M3.5 8h8"
        pathLength={1}
        className="[stroke-dasharray:1] [stroke-dashoffset:calc(1-var(--kf-nudge,0)*var(--kf-flourish,1))] opacity-[calc(var(--kf-nudge,0)*var(--kf-flourish,1))] [transition:stroke-dashoffset_calc(320ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(120ms*var(--kf-speed,1))_var(--ease-house)] motion-reduce:[transition:none]!"
      />
      <path
        d="M8 4.5 11.5 8 8 11.5"
        className="[translate:calc(var(--kf-nudge,0)*var(--kf-flourish,1)*3px-2.5px)_0] [transition:translate_calc(320ms*var(--kf-speed,1))_var(--ease-spring)] motion-reduce:[transition:none]!"
      />
    </svg>
  )
}

export { ButtonPrimitivesButton, ButtonArrow }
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

// ---- inlined from registry/components/keyframery/button.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassButton<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

type ButtonVariant = "default" | "primary" | "ghost" | "destructive"
type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm" | "icon-lg"

/* The white key. Shared by the default and destructive variants. */
const key = [
  "bg-[var(--button-face,var(--background))] dark:bg-[var(--button-face,var(--accent))]",
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(0_0_0/0.05),0_0_0_1px_rgb(0_0_0/0.06),0_-1px_2px_rgb(0_0_0/0.025),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
  "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_-1px_0_rgb(0_0_0/0.2),0_0_0_1px_rgb(255_255_255/0.07),0_-1px_2px_rgb(0_0_0/0.1),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
  "not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.12)]",
  "dark:not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(0_0_0/0.2),0_0_0_1px_rgb(255_255_255/0.12),0_-1px_2px_rgb(0_0_0/0.1),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
  "not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_-1px_0_rgb(0_0_0/0.04),0_0_0_1px_rgb(0_0_0/0.1),0_-1px_1px_rgb(0_0_0/0.02),0_1px_2px_-1px_rgb(0_0_0/0.06)]",
  "dark:not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.04),inset_0_-1px_0_rgb(0_0_0/0.14),0_0_0_1px_rgb(255_255_255/0.09),0_-1px_1px_rgb(0_0_0/0.08),0_1px_2px_-1px_rgb(0_0_0/0.6)]",
]

const variants: Record<ButtonVariant, (string | string[])[]> = {
  default: [
    key,
    "text-[color:var(--button-ink,var(--foreground))]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--background)),var(--foreground)_3%)]",
    "dark:not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--foreground)_7%)]",
  ],
  primary: [
    "bg-[var(--button-face,var(--primary))] text-[color:var(--button-ink,var(--primary-foreground))]",
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.14),inset_0_-1px_0_rgb(0_0_0/0.12),0_-1px_2px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.25)]",
    "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.5)]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--primary)),var(--background)_10%)]",
    "not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-1px_0_rgb(0_0_0/0.12),0_-1px_2px_rgb(0_0_0/0.05),0_2px_5px_rgb(0_0_0/0.25)]",
    "dark:not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.12),0_2px_5px_rgb(0_0_0/0.5)]",
    "not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_-1px_0_rgb(0_0_0/0.08),0_-1px_1px_rgb(0_0_0/0.03),0_0_1px_rgb(0_0_0/0.3)]",
    "dark:not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(0_0_0/0.08),0_-1px_1px_rgb(0_0_0/0.08),0_0_1px_rgb(0_0_0/0.5)]",
  ],
  ghost: [
    "bg-[var(--button-face,transparent)] text-[color:var(--button-ink,var(--foreground))]",
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_-1px_0_rgb(0_0_0/0.04),0_-1px_2px_rgb(0_0_0/0.015),0_1px_2px_rgb(0_0_0/0.04)]",
    "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)]",
    "not-data-disabled:hover:bg-[var(--button-face,var(--accent))]",
    "not-data-disabled:not-data-pending:active:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--foreground)_6%)]",
  ],
  destructive: [
    key,
    "text-[color:var(--button-ink,var(--destructive))]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--background)),var(--destructive)_7%)]",
    "dark:not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--destructive)_14%)]",
  ],
}

const sizes: Record<ButtonSize, string> = {
  sm: "h-[var(--button-height,1.75rem)] gap-1.5 rounded-[var(--button-radius,8px)] px-2.5 text-[length:var(--button-font,12px)] [&_svg]:size-3.5",
  md: "h-[var(--button-height,2rem)] gap-1.5 rounded-[var(--button-radius,9px)] px-3 text-[length:var(--button-font,13px)] [&_svg]:size-4",
  lg: "h-[var(--button-height,2.25rem)] gap-2 rounded-[var(--button-radius,10px)] px-4 text-[length:var(--button-font,14px)] [&_svg]:size-4",
  "icon-sm": "size-[var(--button-height,1.75rem)] rounded-[var(--button-radius,8px)] [&_svg]:size-3.5",
  icon: "size-[var(--button-height,2rem)] rounded-[var(--button-radius,9px)] [&_svg]:size-4",
  "icon-lg": "size-[var(--button-height,2.25rem)] rounded-[var(--button-radius,10px)] [&_svg]:size-4",
}

function Button({
  speed,
  className,
  variant = "default",
  size = "md",
  ...props
}: React.ComponentProps<typeof ButtonPrimitivesButton> & {
  variant?: ButtonVariant
  size?: ButtonSize
} & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ButtonPrimitivesButton
        data-variant={variant}
        data-size={size}
        className={withClassButton(
          cn(
            "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center leading-none font-medium whitespace-nowrap outline-none select-none",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:cursor-progress",
            /* An image overlay leaves variant and consumer background colours independent. */
            "bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.12),rgb(0_0_0/0.045))] dark:bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.07),rgb(0_0_0/0.1))]",
            /* UI SDK's convention for content that belongs to one state only. */
            "[&:not([data-pending])_[data-show=pending]]:hidden [&[data-pending]_[data-show=idle]]:hidden",
            variants[variant],
            sizes[size],
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

/* Holds a leading icon. While the button is pending it rises out with the label,
   and the primitive's spinner takes the middle. */
function ButtonIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="button-icon"
      aria-hidden
      className={cn("inline-grid shrink-0 place-items-center", className)}
      {...props}
    />
  )
}

export { Button, ButtonIcon }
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
// ---- inlined from registry/components/keyframery/core/item-core.ts ----
type ItemVariant = "default" | "outline" | "muted"
type ItemSize = "default" | "sm"
type ItemMediaVariant = "default" | "icon" | "image"

type ItemOptions = {
  /** The surface: `"default"` is bare, `"outline"` has a hairline, `"muted"` a soft fill. */
  variant?: ItemVariant
  /** `"sm"` tightens the padding and the gap. */
  size?: ItemSize
}

type ItemState = {
  content: string
  variant: ItemVariant
  size: ItemSize
  /** A pointer is over the item. */
  hovered: boolean
  /** The item sits inside an item group, so it is one of its list items. */
  listed: boolean
}

const item = definePrimitive({
  name: "item",
  options: { variant: "string", size: "string" },
  state: (options: ItemOptions): ItemState => ({
    content: "",
    variant: options.variant ?? "default",
    size: options.size ?? "default",
    hovered: false,
    listed: false,
  }),
  sync: (options) => ({ variant: options.variant ?? "default", size: options.size ?? "default" }),
  controlled: ["content"],
  api: (context) => ({
    /** Marks the item hovered or not. A pointer does this; a demo or a test can too. */
    hover(hovered: boolean) {
      if (context.store.get().hovered !== hovered) context.store.set({ hovered })
    },
  }),
  slots: (slot) => ({
    root: slot<{}, { variant: ItemVariant; size: ItemSize; hovered: boolean }>({
      role: (state) => (state.listed ? "listitem" : undefined),
      roles: ["listitem"],
      state: (state) => ({ variant: state.variant, size: state.size, hovered: state.hovered }),
      attrs: (state) => ({
        "data-variant": state.variant,
        "data-size": state.size,
        "data-hovered": state.hovered ? "" : undefined,
      }),
      on: {
        pointerenter: (_event, { api }) => api.hover(true),
        pointerleave: (_event, { api }) => api.hover(false),
      },
      /* Whether it is in a list is a fact of the page, so it is read once the element is there.
         A row rendered as a link or a button keeps its own role: a list item role would hide it. */
      bind: (el, part) => {
        const interactive = el.matches("a[href], button, [role=button], [role=link]")
        const listed = !interactive && !!el.parentElement?.closest('[data-slot="item-group"]')
        if (part.store.get().listed !== listed) part.store.set({ listed })
        return bindAgentContent(el, (content) => part.store.set({ content }))
      },
    }),
    media: slot<{ variant?: ItemMediaVariant }, { variant: ItemMediaVariant }>({
      props: { variant: "string" },
      state: (_state, part) => ({ variant: part.props.variant ?? "default" }),
      attrs: (_state, part) => ({ "data-variant": part.props.variant ?? "default" }),
    }),
    content: slot({}),
    title: slot({}),
    description: slot({}),
    actions: slot({}),
    header: slot({}),
    footer: slot({}),
  }),
  /* Expose the item's title and description; its controls own their actions. */
  agent: { actions: [] },
})

/* A list of items. Its separators are UI SDK's Separator, composed in the renderer. */
const itemGroup = definePrimitive({
  name: "item-group",
  state: () => ({}),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot({ role: "list" }),
  }),
  agent: { actions: [] },
})

export { item, itemGroup, ItemMediaVariant, ItemOptions, ItemSize, ItemVariant }
// ---- inlined from registry/components/keyframery/primitives/item.tsx ----
const {
  Root: ItemRoot,
  Media: ItemMediaPart,
  Content: ItemContentPrimitivesItem,
  Title: ItemTitlePrimitivesItem,
  Description: ItemDescriptionPrimitivesItem,
  Actions: ItemActionsPart,
  Header: ItemHeaderPrimitivesItem,
  Footer: ItemFooterPrimitivesItem,
} = createParts(item, {
  root: "div",
  media: "div",
  content: "div",
  title: "div",
  description: "p",
  actions: "div",
  header: "div",
  footer: "div",
})
const { Root: ItemGroupRoot } = createParts(itemGroup, { root: "div" })

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesItem<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes =
  "@keyframes kf-item-in{from{opacity:0;translate:0 10px;filter:blur(5px)}}" +
  "@keyframes kf-item-image{from{opacity:0;scale:1.12;filter:blur(8px)}}" +
  "@keyframes kf-item-line{from{scale:0 1}}"

function Keyframes() {
  return (
    <style href="kf-item" precedence="default">
      {keyframes}
    </style>
  )
}

function ItemPrimitivesItem({ className, ...props }: React.ComponentProps<typeof ItemRoot>) {
  return (
    <>
      <Keyframes />
      <ItemRoot
        className={withClassPrimitivesItem(
          cn(
            "group/item",
            /* Cascade on mount: each row a beat after the one before it. */
            "animate-[kf-item-in_calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
            "[animation-delay:calc((min(sibling-index(),10)-1)*calc(45ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
            /* Press, for a row that does something. */
            "[&:is(a,button)]:transition-[scale,background-color] [&:is(a,button)]:duration-[calc(220ms*var(--kf-speed,1))] [&:is(a,button)]:ease-pop",
            "[&:is(a,button)]:active:scale-[calc(1-0.015*var(--kf-flourish,1))] [&:is(a,button)]:active:duration-[calc(90ms*var(--kf-speed,1))] [&:is(a,button)]:active:ease-house",
            /* Glide: the hovered or focused row in a group names the anchor the highlight follows. */
            "in-data-[slot=item-group]:[&:is(a,button)]:data-hovered:[anchor-name:--kf-item] in-data-[slot=item-group]:[&:is(a,button)]:focus-visible:[anchor-name:--kf-item]",
            "in-data-[slot=item-group]:first:[anchor-name:--kf-item-rest]",
            "in-data-[slot=item-group]:first:[&:is(a,button)]:data-hovered:[anchor-name:--kf-item,--kf-item-rest] in-data-[slot=item-group]:first:[&:is(a,button)]:focus-visible:[anchor-name:--kf-item,--kf-item-rest]",
            "motion-reduce:animate-none! motion-reduce:transition-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

/* The highlight is the group's own `before:`, anchored to whichever row names `--kf-item`. With no
   row named for a moment (the pointer between rows), it rests on the first row instead of jumping. */
function ItemGroupPrimitivesItem({ className, ...props }: React.ComponentProps<typeof ItemGroupRoot>) {
  return (
    <ItemGroupRoot
      className={withClassPrimitivesItem(
        cn(
          "relative isolate [anchor-scope:--kf-item,--kf-item-rest]",
          "before:pointer-events-none before:absolute before:-z-10 before:rounded-[inherit] before:opacity-0",
          "before:bg-[color-mix(in_oklch,currentColor_6%,transparent)]",
          "before:[position-anchor:--kf-item]",
          "before:top-[anchor(--kf-item_top,anchor(--kf-item-rest_top))] before:right-[anchor(--kf-item_right,anchor(--kf-item-rest_right))]",
          "before:bottom-[anchor(--kf-item_bottom,anchor(--kf-item-rest_bottom))] before:left-[anchor(--kf-item_left,anchor(--kf-item-rest_left))]",
          "before:[transition:top_calc(300ms*var(--kf-speed,1))_var(--ease-spring),right_calc(300ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(300ms*var(--kf-speed,1))_var(--ease-spring),left_calc(300ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(180ms*var(--kf-speed,1))_var(--ease-house)]",
          "has-[[data-slot=item]:is(a,button)[data-hovered],[data-slot=item]:is(a,button):focus-visible]:before:opacity-100",
          "motion-reduce:before:[transition:opacity_0s]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* UI SDK's Separator, drawn out from its centre as it arrives, in step with the rows around it. */
function ItemSeparatorPrimitivesItem({ className, ...props }: React.ComponentProps<typeof SeparatorPart>) {
  return (
    <>
      <Keyframes />
      <SeparatorPart
        orientation="horizontal"
        className={withClassPrimitivesItem(
          cn(
            "origin-center animate-[kf-item-line_calc(640ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
            "[animation-delay:calc((min(sibling-index(),10)-1)*calc(45ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
            /* The highlight covers the row; the lines on either side of it step out of its way. */
            "transition-opacity duration-[calc(200ms*var(--kf-speed,1))] ease-house",
            "[[data-slot=item]:is(a,button):is([data-hovered],:focus-visible)+&]:opacity-0 [&:has(+[data-slot=item]:is(a,button):is([data-hovered],:focus-visible))]:opacity-0",
            "motion-reduce:animate-none! motion-reduce:transition-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function ItemMediaPrimitivesItem({ className, ...props }: React.ComponentProps<typeof ItemMediaPart>) {
  return (
    <ItemMediaPart
      className={withClassPrimitivesItem(
        cn(
          "data-[variant=image]:[&_img]:animate-[kf-item-image_calc(700ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_backwards]",
          "data-[variant=image]:[&_img]:[animation-delay:calc(60ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
          "motion-reduce:[&_img]:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* An icon placed straight in the actions (a chevron, an arrow) leans 2px toward where the row
   leads while it is hovered or focused; in right to left it leans the other way. */
function ItemActionsPrimitivesItem({ className, ...props }: React.ComponentProps<typeof ItemActionsPart>) {
  return (
    <ItemActionsPart
      className={withClassPrimitivesItem(
        cn(
          "[&>svg]:transition-[translate] [&>svg]:duration-[calc(320ms*var(--kf-speed,1))] [&>svg]:ease-spring",
          "group-data-hovered/item:[&>svg]:translate-x-[calc(0.125rem*var(--kf-flourish,1))] group-focus-visible/item:[&>svg]:translate-x-[calc(0.125rem*var(--kf-flourish,1))]",
          "rtl:group-data-hovered/item:[&>svg]:-translate-x-[calc(0.125rem*var(--kf-flourish,1))] rtl:group-focus-visible/item:[&>svg]:-translate-x-[calc(0.125rem*var(--kf-flourish,1))]",
          "motion-reduce:[&>svg]:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { ItemPrimitivesItem, ItemActionsPrimitivesItem, ItemContentPrimitivesItem, ItemDescriptionPrimitivesItem, ItemFooterPrimitivesItem, ItemGroupPrimitivesItem, ItemHeaderPrimitivesItem, ItemMediaPrimitivesItem, ItemSeparatorPrimitivesItem, ItemTitlePrimitivesItem }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Item({ speed, className, ...props }: React.ComponentProps<typeof ItemPrimitivesItem> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ItemPrimitivesItem
        className={withClass(
          cn(
            "flex flex-wrap items-center rounded-[var(--item-radius,12px)] text-[13px] text-[color:var(--item-ink,var(--foreground))] outline-none",
            "data-[size=default]:gap-[var(--item-gap,0.875rem)] data-[size=default]:p-[var(--item-padding,0.875rem)] data-[size=sm]:gap-3 data-[size=sm]:px-3 data-[size=sm]:py-2.5",
            "data-[variant=outline]:shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.04)] dark:data-[variant=outline]:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
            "data-[variant=muted]:bg-[var(--item-face,color-mix(in_oklab,var(--muted)_60%,transparent))] data-[variant=default]:bg-[var(--item-face,transparent)] data-[variant=outline]:bg-[var(--item-face,transparent)]",
            /* A row that is a link or a button. Alone it lights up under the pointer; in a group the
               group's gliding highlight does that instead. */
            "[&:is(a,button)]:cursor-pointer [&:is(a,button)]:text-left [&:is(a,button)]:data-hovered:bg-foreground/[0.035]",
            "in-data-[slot=item-group]:[&:is(a,button)]:data-hovered:bg-[var(--item-face,transparent)]",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "aria-disabled:pointer-events-none aria-disabled:opacity-50",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function ItemGroup({ className, ...props }: React.ComponentProps<typeof ItemGroupPrimitivesItem>) {
  return (
    <ItemGroupPrimitivesItem
      className={withClass(
        cn(
          "flex flex-col rounded-[var(--item-radius,12px)]",
          "before:bg-foreground/[0.045] dark:before:bg-foreground/[0.06]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ItemSeparator({ className, ...props }: React.ComponentProps<typeof ItemSeparatorPrimitivesItem>) {
  return <ItemSeparatorPrimitivesItem className={withClass("mx-3.5 h-px shrink-0 bg-border", className)} {...props} />
}

/* Media sits level with the title; with a description under the title it rides up to the top. */
function ItemMedia({ className, ...props }: React.ComponentProps<typeof ItemMediaPrimitivesItem>) {
  return (
    <ItemMediaPrimitivesItem
      className={withClass(
        cn(
          "flex shrink-0 items-center justify-center gap-2 [&_svg]:pointer-events-none",
          "group-has-[[data-slot=item-description]]/item:self-start",
          "data-[variant=icon]:size-9 data-[variant=icon]:rounded-[10px] data-[variant=icon]:bg-muted data-[variant=icon]:text-[color:var(--item-ink,var(--foreground))] data-[variant=icon]:[&_svg]:size-4",
          "data-[variant=icon]:shadow-[inset_0_1px_2px_rgb(0_0_0/0.06),inset_0_0_0_1px_rgb(0_0_0/0.035)] dark:data-[variant=icon]:shadow-[inset_0_1px_2px_rgb(0_0_0/0.45),inset_0_0_0_1px_rgb(255_255_255/0.05)]",
          "data-[variant=image]:size-10 data-[variant=image]:overflow-hidden data-[variant=image]:rounded-[10px] data-[variant=image]:bg-muted data-[variant=image]:[&_img]:size-full data-[variant=image]:[&_img]:object-cover",
          "data-[variant=image]:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] dark:data-[variant=image]:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<typeof ItemContentPrimitivesItem>) {
  return (
    <ItemContentPrimitivesItem
      className={withClass("flex min-w-0 flex-1 flex-col gap-1 [&+[data-slot=item-content]]:flex-none", className)}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<typeof ItemTitlePrimitivesItem>) {
  return (
    <ItemTitlePrimitivesItem
      className={withClass("flex w-fit items-center gap-2 text-[length:var(--item-font,13.5px)] leading-[1.3] font-medium tracking-[-0.005em]", className)}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<typeof ItemDescriptionPrimitivesItem>) {
  return (
    <ItemDescriptionPrimitivesItem
      className={withClass(
        cn(
          "line-clamp-2 text-[12.5px] leading-[1.45] text-[color:var(--item-muted,var(--muted-foreground))]",
          "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-[color:var(--item-ink,var(--foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<typeof ItemActionsPrimitivesItem>) {
  return (
    <ItemActionsPrimitivesItem
      className={withClass("flex items-center gap-2 [&>svg]:size-4 [&>svg]:text-[color:var(--item-muted,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

function ItemHeader({ className, ...props }: React.ComponentProps<typeof ItemHeaderPrimitivesItem>) {
  return (
    <ItemHeaderPrimitivesItem
      className={withClass("flex basis-full items-center justify-between gap-2", className)}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: React.ComponentProps<typeof ItemFooterPrimitivesItem>) {
  return (
    <ItemFooterPrimitivesItem
      className={withClass("flex basis-full items-center justify-between gap-2", className)}
      {...props}
    />
  )
}

export { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemGroup, ItemHeader, ItemMedia, ItemSeparator, ItemTitle }

export default Item
