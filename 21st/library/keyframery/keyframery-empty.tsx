"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button as ButtonPart } from "@ui-sdk/react/button"
import { animateIn, announce, definePrimitive, elements, prepareAnnouncements } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"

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
// ---- inlined from registry/components/keyframery/core/empty-core.ts ----
type EmptyOptions = {
  /** Reads the title and description to screen readers when the empty state appears. Use it when it replaces results someone was looking at. @defaultValue false */
  announce?: boolean
}

type EmptyMediaVariant = "default" | "icon"

const empty = definePrimitive({
  name: "empty",
  options: { announce: "boolean" },
  state: (_options: EmptyOptions) => ({ content: "" }),
  controlled: ["content"],
  api: (context) => ({
    /** Plays the entrance, and with `announce` reads the title and description once it is in. */
    arrive(el: HTMLElement) {
      const stop = animateIn(el)
      if (!context.options().announce) return stop
      prepareAnnouncements(el.ownerDocument)
      /* After the regions exist, so screen readers that only watch regions already there hear it. */
      const timer = setTimeout(() => {
        const text = [...elements(context, "title"), ...elements(context, "description")]
          .map((part) => part.el.textContent?.trim())
          .filter(Boolean)
          .join(". ")
        if (text) announce(text, { doc: el.ownerDocument })
      }, 150)
      return () => {
        stop()
        clearTimeout(timer)
      }
    },
  }),
  slots: (slot) => ({
    root: slot({
      state: () => ({}),
      bind: (el, part) => {
        const stopEntrance = part.api.arrive(el)
        const stopContent = bindAgentContent(el, (content) => part.store.set({ content }))
        return () => {
          stopEntrance()
          stopContent()
        }
      },
    }),
    header: slot({}),
    media: slot<{ variant?: EmptyMediaVariant }, { variant: EmptyMediaVariant }>({
      props: { variant: "string" },
      state: (_state, part) => ({ variant: part.props.variant ?? "default" }),
      attrs: (_state, part) => ({ "data-variant": part.props.variant ?? "default", "aria-hidden": "true" }),
    }),
    title: slot({}),
    description: slot({}),
    content: slot({}),
  }),
  /* Expose the empty state's title and description; its buttons own their actions. */
  agent: { actions: [] },
})

export { empty, EmptyMediaVariant, EmptyOptions }
// ---- inlined from registry/components/keyframery/primitives/empty.tsx ----
/* `className` may be a string or a function of the part's state: keep both working. */
function withClassPrimitivesEmpty<C>(className: C, ...base: string[]): C {
  return (typeof className === "function"
    ? (state: unknown) => cn(...base, (className as (state: unknown) => string | undefined)(state))
    : cn(...base, className as string | undefined)) as C
}

const {
  Root: EmptyRoot,
  Header: EmptyHeaderPart,
  Media: EmptyMediaPart,
  Title: EmptyTitlePart,
  Description: EmptyDescriptionPart,
  Content: EmptyContentPart,
} = createParts(empty, { root: "div", header: "div", media: "div", title: "div", description: "p", content: "div" })

const keyframes =
  "@keyframes kf-empty-rise{from{opacity:0;translate:0 10px;filter:blur(6px)}}" +
  "@keyframes kf-empty-pop{from{opacity:0;scale:0.6;filter:blur(4px)}}" +
  "@keyframes kf-empty-draw{from{stroke-dasharray:80;stroke-dashoffset:80}to{stroke-dasharray:80;stroke-dashoffset:0}}" +
  "@media (prefers-reduced-motion:reduce){@keyframes kf-empty-rise{from{opacity:0}}@keyframes kf-empty-pop{from{opacity:0}}@keyframes kf-empty-draw{from{opacity:1}}}"

const rise = "animate-[kf-empty-rise_calc(560ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards] motion-reduce:animate-none"

function EmptyPrimitivesEmpty({ className, ...props }: React.ComponentProps<typeof EmptyRoot>) {
  return (
    <>
      <style href="kf-empty" precedence="default">
        {keyframes}
      </style>
      <EmptyRoot
        className={withClassPrimitivesEmpty(className, "transition-opacity duration-[calc(240ms*var(--kf-speed,1))] ease-house data-starting-style:opacity-0 motion-reduce:transition-none")}
        {...props}
      />
    </>
  )
}

const EmptyHeaderPrimitivesEmpty = EmptyHeaderPart

function EmptyMediaPrimitivesEmpty({ className, ...props }: React.ComponentProps<typeof EmptyMediaPart>) {
  return (
    <EmptyMediaPart
      className={withClassPrimitivesEmpty(className, "animate-[kf-empty-pop_calc(560ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards]",
        "[&_svg_*]:animate-[kf-empty-draw_calc(720ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_backwards] [&_svg_*]:[animation-delay:calc(160ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
        /* Pictures in the media (a stack of photos) pop one after another. */
        "[&>img]:animate-[kf-empty-pop_calc(560ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards] [&>img]:[animation-delay:calc((min(sibling-index(),6)-1)*70ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
        "motion-reduce:animate-none motion-reduce:[&_svg_*]:animate-none motion-reduce:[&>img]:animate-none")}
      {...props}
    />
  )
}

function EmptyTitlePrimitivesEmpty({ className, ...props }: React.ComponentProps<typeof EmptyTitlePart>) {
  return <EmptyTitlePart className={withClassPrimitivesEmpty(className, rise, "[animation-delay:calc(110ms*var(--kf-speed,1)*var(--kf-flourish,1))]")} {...props} />
}

function EmptyDescriptionPrimitivesEmpty({ className, ...props }: React.ComponentProps<typeof EmptyDescriptionPart>) {
  return <EmptyDescriptionPart className={withClassPrimitivesEmpty(className, rise, "[animation-delay:calc(170ms*var(--kf-speed,1)*var(--kf-flourish,1))]")} {...props} />
}

/* Each action rises on its own beat after the description. */
function EmptyContentPrimitivesEmpty({ className, ...props }: React.ComponentProps<typeof EmptyContentPart>) {
  return (
    <EmptyContentPart
      className={withClassPrimitivesEmpty(className, "*:animate-[kf-empty-rise_calc(560ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
        "*:[animation-delay:calc((230ms+(min(sibling-index(),6)-1)*60ms)*var(--kf-speed,1)*var(--kf-flourish,1))]",
        "motion-reduce:*:animate-none")}
      {...props}
    />
  )
}

export { EmptyPrimitivesEmpty, EmptyContentPrimitivesEmpty, EmptyDescriptionPrimitivesEmpty, EmptyHeaderPrimitivesEmpty, EmptyMediaPrimitivesEmpty, EmptyTitlePrimitivesEmpty }
/* `className` may be a string or a function of the part's state: keep both working. */
function withClass<C>(className: C, ...base: string[]): C {
  return (typeof className === "function"
    ? (state: unknown) => cn(...base, (className as (state: unknown) => string | undefined)(state))
    : cn(...base, className as string | undefined)) as C
}

function Empty({ speed, className, ...props }: React.ComponentProps<typeof EmptyPrimitivesEmpty> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <EmptyPrimitivesEmpty
        className={withClass(className, "flex min-w-0 flex-1 flex-col items-center justify-center gap-[var(--empty-gap,1.25rem)] rounded-[16px] p-[var(--empty-padding,2rem)] text-center text-balance")}
        {...props}
      />
    </Speed>
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<typeof EmptyHeaderPrimitivesEmpty>) {
  return <EmptyHeaderPrimitivesEmpty className={withClass(className, "flex max-w-[320px] flex-col items-center gap-1.5")} {...props} />
}

function EmptyMedia({ className, variant = "default", ...props }: React.ComponentProps<typeof EmptyMediaPrimitivesEmpty>) {
  return (
    <EmptyMediaPrimitivesEmpty
      variant={variant}
      className={withClass(className, "mb-2.5 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "data-[variant=icon]:size-[var(--empty-media-size,3rem)] data-[variant=icon]:rounded-[var(--empty-radius,13px)] data-[variant=icon]:bg-[var(--empty-face,var(--background))] data-[variant=icon]:text-[color:var(--empty-ink,var(--foreground))] data-[variant=icon]:[&_svg:not([class*='size-'])]:size-[22px]",
        "data-[variant=icon]:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
        "dark:data-[variant=icon]:bg-[var(--empty-face,var(--accent))] dark:data-[variant=icon]:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]")}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<typeof EmptyTitlePrimitivesEmpty>) {
  return <EmptyTitlePrimitivesEmpty className={withClass(className, "text-[length:var(--empty-font,15px)] leading-tight font-semibold tracking-tight")} {...props} />
}

function EmptyDescription({ className, ...props }: React.ComponentProps<typeof EmptyDescriptionPrimitivesEmpty>) {
  return (
    <EmptyDescriptionPrimitivesEmpty
      className={withClass(className, "text-[13px] leading-[1.55] text-[color:var(--empty-muted,var(--muted-foreground))] [&>a]:font-medium [&>a]:text-[color:var(--empty-ink,var(--foreground))] [&>a]:underline [&>a]:underline-offset-4")}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<typeof EmptyContentPrimitivesEmpty>) {
  return (
    <EmptyContentPrimitivesEmpty
      className={withClass(className, "flex w-full max-w-[320px] min-w-0 flex-wrap items-center justify-center gap-2 text-[13px]")}
      {...props}
    />
  )
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle }

export default Empty
