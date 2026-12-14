"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button as ButtonPart } from "@ui-sdk/react/button"
import { animateIn, type ChangeDetails, createChange, css, definePrimitive, elements, animateOut, dispatch } from "@ui-sdk/core"
import { createParts, type PartProps } from "@ui-sdk/react/primitive"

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
// ---- inlined from registry/components/keyframery/core/message-scroller-core.ts ----
/** What the scroller reads from the scroll area it follows: UI SDK's scroll-area controller. */
type MessageScrollerScroller = {
  scrollToEnd(options?: { behavior?: "instant" | "smooth" }): void
  isAtEnd(): boolean
  isSticking(): boolean
}

/* None of these is in the shared vocabulary: a message arrived while the reader was away, the
   reader asked for the end, the reader scrolled back down by themselves. */
type MessageScrollerUnreadReason = "item-arrived" | "scroll-to-end" | "scroll"

type MessageScrollerOptions = {
  /** The scroll area's controller, from `createScrollAreaController()`. */
  scroller?: MessageScrollerScroller
  /** How many messages arrived while the reader was away from the end. */
  unread?: number
  defaultUnread?: number
  onUnreadChange?: (unread: number, details: ChangeDetails<MessageScrollerUnreadReason>) => void
}

type MessageScrollerState = {
  unread: number
  /** False until the first frame after the scroller binds: what is there by then is history. */
  ready: boolean
  /** The items that were there when the scroller first showed. */
  history: string[]
}

/* Elements that have played their entrance. A binding can run again for the same element (React's
   strict mode, a re-render with new part props), and the entrance must not replay. */
const entered = new WeakSet<HTMLElement>()

/** Plays a part's entrance (`data-starting-style` for its first frame) once per element, unless it
    sits in a message that was already there when its message scroller first showed. */
function enter(el: HTMLElement) {
  if (entered.has(el)) return
  entered.add(el)
  if (el.closest("[data-history]")) return
  animateIn(el)
}

const messageScroller = definePrimitive({
  name: "message-scroller",
  options: { scroller: "value", unread: "number", defaultUnread: "number", onUnreadChange: "callback" },
  controlled: ["unread"],
  state: (options: MessageScrollerOptions): MessageScrollerState => ({
    unread: options.unread ?? options.defaultUnread ?? 0,
    ready: false,
    history: [],
  }),
  sync: (options) => (options.unread === undefined ? {} : { unread: options.unread }),
  api: (context) => {
    const change = createChange(context)
    /* Items already counted or followed, so a binding that runs twice (React's strict mode, a
       remount) never counts a message twice. */
    const arrived = new Set<string>()
    const scroller = () => context.options().scroller
    /* With `stickToEnd` the view follows growth after it happens, so "at the end" right after a
       message is added reads as sticking, not as the scroll position. */
    const following = () => {
      const s = scroller()
      return s ? s.isSticking() || s.isAtEnd() : true
    }

    return {
      /** Brings the view down to the newest message and clears the unread count. */
      scrollToEnd(event?: Event) {
        scroller()?.scrollToEnd({ behavior: "smooth" })
        if (context.store.get().unread) change("unread", 0, { reason: "scroll-to-end", event })
      },
      /** The root's binding: marks the history once the first frame is out, and clears the count
          when the reader scrolls back to the end. Scroll events do not bubble, so it listens in
          the capture phase. */
      watch(el: HTMLElement) {
        const frame = requestAnimationFrame(() => {
          context.store.set({ ready: true, history: elements(context, "item").map((item) => item.key) })
        })
        const onScroll = (event: Event) => {
          if (context.store.get().unread && scroller()?.isAtEnd()) change("unread", 0, { reason: "scroll", event })
        }
        el.addEventListener("scroll", onScroll, { capture: true, passive: true })
        return () => {
          cancelAnimationFrame(frame)
          el.removeEventListener("scroll", onScroll, { capture: true })
        }
      },
      /** An item's binding: a message that arrives after the first frame plays its entrance, counts
          as unread while the reader is away, or brings the view down when it is the person's own. */
      arrive(el: HTMLElement, key: string, follow: boolean | undefined) {
        if (!context.store.get().ready) {
          /* History: remembered, so a later binding of the same item never counts it. */
          arrived.add(key)
          entered.add(el)
        } else if (!arrived.has(key)) {
          arrived.add(key)
          if (follow) scroller()?.scrollToEnd({ behavior: "smooth" })
          else if (!following()) change("unread", context.store.get().unread + 1, { reason: "item-arrived" })
        }
        enter(el)
        return () => {
          /* Forget it once it has really left, so the same message can arrive again later. */
          requestAnimationFrame(() => {
            if (!el.isConnected) arrived.delete(key)
          })
        }
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { unread: number }>({
      state: (state) => ({ unread: state.unread }),
      attrs: (state) => ({
        "data-unread": state.unread ? String(state.unread) : undefined,
        style: css({ "--message-scroller-unread": String(state.unread) }),
      }),
      bind: (el, part) => part.api.watch(el),
    }),
    item: slot<{ value: string; follow?: boolean }, { history: boolean }>({
      props: { value: "string", follow: "boolean" },
      state: (state, part) => ({ history: !state.ready || state.history.includes(part.key) }),
      attrs: (state, part) => ({
        "data-history": !state.ready || state.history.includes(part.key) ? "" : undefined,
      }),
      bind: (el, part) => part.api.arrive(el, part.key, part.props.follow),
    }),
    /* The words on the jump-to-latest button. */
    label: slot<{}, { unread: number }>({
      state: (state) => ({ unread: state.unread }),
      attrs: (state) => ({ "data-unread": state.unread ? String(state.unread) : undefined }),
    }),
  }),
  /* Keep the unread count readable even at zero; an agent can bring the view to the end. */
  agent: { actions: ["scrollToEnd"] },
})

export { enter, messageScroller, MessageScrollerOptions, MessageScrollerScroller, MessageScrollerUnreadReason }
// ---- inlined from registry/components/keyframery/core/attachment-core.ts ----
type AttachmentStatus = "idle" | "uploading" | "processing" | "error" | "done"

/* Not in the shared vocabulary: the person pressed the attachment's remove action. */
type AttachmentRemoveReason = "remove-press" | "imperative"

type AttachmentOptions = {
  /** Where the file is: `"idle"` (not sent yet), `"uploading"`, `"processing"`, `"error"` or `"done"`. */
  status?: AttachmentStatus
  /** How much of the upload is done, from 0 to 100. Drawn while uploading. */
  progress?: number
  /** `"default"`, `"sm"` or `"xs"`. */
  size?: "default" | "sm" | "xs"
  /** `"horizontal"`: a chip with the media at the start. `"vertical"`: a tile with the media on top. */
  orientation?: "horizontal" | "vertical"
  /** What `onRemove` reports, like the file's id. */
  value?: string
  /** Called once the attachment has left, so the app can drop it. Cancel to keep it. */
  onRemove?: (value: string | undefined, details: { reason: AttachmentRemoveReason; event?: Event; cancel(): void }) => void
}

type AttachmentState = {
  status: AttachmentStatus
  progress: number
  size: "default" | "sm" | "xs"
  orientation: "horizontal" | "vertical"
  removing: boolean
}

const focusable = "button:not([disabled]), a[href], input, [tabindex]:not([tabindex='-1'])"

const attachment = definePrimitive({
  name: "attachment",
  options: {
    status: "string",
    progress: "number",
    size: "string",
    orientation: "string",
    value: "string",
    onRemove: "callback",
  },
  state: (options: AttachmentOptions): AttachmentState => ({
    status: options.status ?? "done",
    progress: options.progress ?? 0,
    size: options.size ?? "default",
    orientation: options.orientation ?? "horizontal",
    removing: false,
  }),
  sync: (options) => ({
    status: options.status ?? "done",
    progress: options.progress ?? 0,
    size: options.size ?? "default",
    orientation: options.orientation ?? "horizontal",
  }),
  controlled: ["status", "progress", "removing"],
  api: (context) => {
    let stop: (() => void) | undefined
    context.onDestroy(() => stop?.())

    /* When focus is inside the attachment that leaves, hand it to the next one in its group (or
       the one before), so a keyboard user can keep removing. */
    const recoverFocus = (el: HTMLElement) => {
      if (!el.contains(document.activeElement)) return
      const group = el.closest("[data-slot='attachment-group']")
      const all = group ? Array.from(group.querySelectorAll<HTMLElement>("[data-slot='attachment']:not([data-removing])")) : []
      const at = all.indexOf(el)
      const next = all.slice(at + 1).find((other) => other !== el) ?? all.slice(0, Math.max(at, 0)).reverse()[0]
      const target = next?.querySelector<HTMLElement>(focusable)
      if (target) target.focus()
      else (document.activeElement as HTMLElement | null)?.blur()
    }

    return {
      /** Plays the exit, then calls `onRemove`. */
      remove(event?: Event) {
        if (context.store.get().removing) return
        const finish = () => {
          const canceled = dispatch(context, "onRemove", context.options().value, {
            reason: event ? "remove-press" : "imperative",
            event,
          })
          if (canceled) context.store.set({ removing: false })
        }
        const el = context.element("root")
        context.store.set({ removing: true })
        if (!el) return finish()
        recoverFocus(el)
        stop?.()
        stop = animateOut(el, finish)
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, AttachmentState>({
      role: "group",
      state: (state) => ({ ...state }),
      attrs: (state, part) => ({
        "aria-labelledby": `${part.id}-title`,
        "aria-describedby": `${part.id}-description`,
        "aria-busy": state.status === "uploading" || state.status === "processing" ? "true" : undefined,
        "data-status": state.status,
        "data-size": state.size,
        "data-orientation": state.orientation,
        "data-removing": state.removing ? "" : undefined,
        style: css({ "--attachment-progress": String(Math.min(100, Math.max(0, state.progress)) / 100) }),
      }),
      /* Entrance, and the size the exit collapses from (so the ones after it slide over). */
      bind: (el) => {
        enter(el)
        const measure = () => {
          el.style.setProperty("--attachment-width", `${el.offsetWidth}px`)
          el.style.setProperty("--attachment-height", `${el.offsetHeight}px`)
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(el)
        return () => {
          observer.disconnect()
        }
      },
    }),
    media: slot<{ variant?: "icon" | "image" }>({
      props: { variant: "string" },
      attrs: (_state, part) => ({ "data-variant": part.props.variant ?? "icon" }),
    }),
    content: slot({}),
    title: slot({
      attrs: (_state, part) => ({ id: `${part.id}-title` }),
    }),
    description: slot({
      attrs: (_state, part) => ({ id: `${part.id}-description` }),
    }),
    /* The upload line. Screen readers hear `aria-busy` on the group instead. */
    progress: slot({
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    actions: slot({
      on: {
        click: (event, { api }) => {
          if ((event.target as HTMLElement | null)?.closest("[data-action='remove']")) api.remove(event)
        },
      },
    }),
    /* A button over the whole attachment, to open or preview it. */
    trigger: slot({
      attrs: () => ({ type: "button" }),
    }),
  }),
  agent: { actions: ["remove"] },
})

const attachmentGroup = definePrimitive({
  name: "attachment-group",
  state: () => ({}),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot({}),
  }),
  agent: { actions: [] },
})

export { attachment, attachmentGroup, AttachmentOptions, AttachmentStatus }
// ---- inlined from registry/components/keyframery/primitives/attachment.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesAttachment<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const {
  Root: AttachmentRoot,
  Media: AttachmentMediaPart,
  Content: AttachmentContentPart,
  Title: AttachmentTitlePart,
  Description: AttachmentDescriptionPart,
  Progress: AttachmentProgressPart,
  Actions: AttachmentActionsPart,
  Trigger: AttachmentTriggerPart,
} = createParts(attachment, {
  root: "div",
  media: "div",
  content: "div",
  title: "span",
  description: "span",
  progress: "span",
  actions: "div",
  trigger: "button",
})
const { Root: AttachmentGroupRoot } = createParts(attachmentGroup, { root: "div" })

function AttachmentPrimitivesAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentRoot>) {
  return (
    <AttachmentRoot
      className={withClassPrimitivesAttachment(
        cn(
          "group/attachment origin-center",
          "[transition:scale_calc(520ms*var(--kf-speed,1))_var(--ease-pop),translate_calc(520ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(220ms*var(--kf-speed,1))_var(--ease-house),filter_calc(300ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-starting-style:scale-[calc(0.95-0.15*var(--kf-flourish,1))] data-starting-style:translate-y-1.5 data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))] data-starting-style:transition-none",
          /* Leave: shrink and fade, then give its room back. */
          "data-ending-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-ending-style:opacity-0 data-ending-style:blur-[calc(4px*var(--kf-flourish,1))]",
          "data-ending-style:[margin-inline-end:calc((var(--attachment-width,0px)+var(--attachment-gap,0px))*-1*var(--attachment-collapse-x,1))]",
          "data-ending-style:[margin-block-end:calc((var(--attachment-height,0px)+var(--attachment-gap,0px))*-1*var(--attachment-collapse-y,0))]",
          "data-ending-style:[transition:scale_calc(200ms*var(--kf-speed,1))_var(--ease-house),opacity_calc(180ms*var(--kf-speed,1))_var(--ease-house),filter_calc(180ms*var(--kf-speed,1))_var(--ease-house),margin-inline-end_calc(320ms*var(--kf-speed,1))_var(--ease-house)_calc(90ms*var(--kf-speed,1)),margin-block-end_calc(320ms*var(--kf-speed,1))_var(--ease-house)_calc(90ms*var(--kf-speed,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* An image dims and softens while its file uploads, and clears when it is done. */
function AttachmentMediaPrimitivesAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentMediaPart>) {
  return (
    <AttachmentMediaPart
      className={withClassPrimitivesAttachment(
        cn(
          "data-[variant=image]:[&_img]:transition-[opacity,filter] data-[variant=image]:[&_img]:duration-[calc(420ms*var(--kf-speed,1))] data-[variant=image]:[&_img]:ease-house",
          "group-data-[status=uploading]/attachment:data-[variant=image]:[&_img]:opacity-60 group-data-[status=uploading]/attachment:data-[variant=image]:[&_img]:blur-[2px]",
          "group-data-[status=processing]/attachment:data-[variant=image]:[&_img]:opacity-75",
          "motion-reduce:[&_img]:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AttachmentContentPrimitivesAttachment(props: React.ComponentProps<typeof AttachmentContentPart>) {
  return <AttachmentContentPart {...props} />
}

function AttachmentTitlePrimitivesAttachment(props: React.ComponentProps<typeof AttachmentTitlePart>) {
  return <AttachmentTitlePart {...props} />
}

function AttachmentDescriptionPrimitivesAttachment(props: React.ComponentProps<typeof AttachmentDescriptionPart>) {
  return <AttachmentDescriptionPart {...props} />
}

/* The upload line: fills on a spring to `progress`, fades once the upload is over. */
function AttachmentProgressPrimitivesAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentProgressPart>) {
  return (
    <AttachmentProgressPart
      className={withClassPrimitivesAttachment(
        cn(
          "origin-left rtl:origin-right [scale:var(--attachment-progress,0)_1]",
          "[transition:scale_calc(620ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(260ms*var(--kf-speed,1))_var(--ease-house)_calc(200ms*var(--kf-speed,1))]",
          "opacity-0 group-data-[status=uploading]/attachment:opacity-100",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AttachmentActionsPrimitivesAttachment(props: React.ComponentProps<typeof AttachmentActionsPart>) {
  return <AttachmentActionsPart {...props} />
}

/* One action: a UI SDK button. Mark it `data-action="remove"` to remove the attachment with it,
   or use `AttachmentRemove`. */
function AttachmentActionPrimitivesAttachment(props: React.ComponentProps<typeof ButtonPrimitivesButton>) {
  return <ButtonPrimitivesButton data-slot="attachment-action" {...props} />
}

function XIconPrimitivesAttachment() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  )
}

/* The remove action: plays the attachment's exit, then calls its `onRemove`. */
function AttachmentRemovePrimitivesAttachment({ children, ...props }: React.ComponentProps<typeof ButtonPrimitivesButton>) {
  return (
    <AttachmentActionPrimitivesAttachment data-action="remove" aria-label="Remove" {...props}>
      {children ?? <XIconPrimitivesAttachment />}
    </AttachmentActionPrimitivesAttachment>
  )
}

function AttachmentTriggerPrimitivesAttachment(props: PartProps<"button">) {
  return <AttachmentTriggerPart {...props} />
}

function AttachmentGroupPrimitivesAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentGroupRoot>) {
  return <AttachmentGroupRoot className={className} {...props} />
}

export { AttachmentPrimitivesAttachment, AttachmentActionPrimitivesAttachment, AttachmentActionsPrimitivesAttachment, AttachmentContentPrimitivesAttachment, AttachmentDescriptionPrimitivesAttachment, AttachmentGroupPrimitivesAttachment, AttachmentMediaPrimitivesAttachment, AttachmentProgressPrimitivesAttachment, AttachmentRemovePrimitivesAttachment, AttachmentTitlePrimitivesAttachment, AttachmentTriggerPrimitivesAttachment }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Attachment({ speed, className, children, ...props }: React.ComponentProps<typeof AttachmentPrimitivesAttachment> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <AttachmentPrimitivesAttachment
        className={withClass(
          cn(
            "relative isolate flex w-fit max-w-full min-w-0 shrink-0 overflow-hidden rounded-[var(--attachment-radius,12px)] bg-[var(--attachment-face,var(--background))] text-[color:var(--attachment-ink,var(--foreground))]",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-[var(--attachment-face,color-mix(in_oklab,var(--accent)_40%,transparent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
            "has-[>[data-slot=attachment-trigger]:hover]:bg-[color-mix(in_oklab,var(--background),var(--foreground)_3%)]",
            "has-[>[data-slot=attachment-trigger]:focus-visible]:ring-2 has-[>[data-slot=attachment-trigger]:focus-visible]:ring-ring has-[>[data-slot=attachment-trigger]:focus-visible]:ring-offset-2 has-[>[data-slot=attachment-trigger]:focus-visible]:ring-offset-background",
            /* Not sent yet: a dashed line instead of the hairline. */
            "data-[status=idle]:bg-transparent data-[status=idle]:shadow-none data-[status=idle]:outline data-[status=idle]:outline-1 data-[status=idle]:-outline-offset-1 data-[status=idle]:outline-dashed data-[status=idle]:outline-foreground/20",
            "data-[status=error]:shadow-[0_0_0_1px_color-mix(in_oklab,var(--destructive)_45%,transparent),0_1px_2px_rgb(0_0_0/0.05)]",
            /* Sizes and the two shapes. */
            "data-[orientation=horizontal]:min-w-44 data-[orientation=horizontal]:items-center",
            "data-[orientation=horizontal]:data-[size=default]:gap-[var(--attachment-gap,0.625rem)] data-[orientation=horizontal]:data-[size=default]:p-[var(--attachment-padding,0.375rem)] data-[orientation=horizontal]:data-[size=default]:pe-2",
            "data-[orientation=horizontal]:data-[size=sm]:gap-2 data-[orientation=horizontal]:data-[size=sm]:p-1 data-[orientation=horizontal]:data-[size=sm]:pe-1.5",
            "data-[size=xs]:min-w-0 data-[size=xs]:gap-1.5 data-[size=xs]:rounded-[9px] data-[size=xs]:p-1 data-[size=xs]:pe-1.5",
            "data-[orientation=vertical]:w-40 data-[orientation=vertical]:data-[size=sm]:w-34 data-[orientation=vertical]:data-[size=xs]:w-28 data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-2 data-[orientation=vertical]:p-[var(--attachment-padding,0.375rem)] data-[orientation=vertical]:pb-2",
          ),
          className,
        )}
        {...props}
      >
        {children}
      </AttachmentPrimitivesAttachment>
    </Speed>
  )
}

/* The picture or the file-type icon, in a well. */
function AttachmentMedia({ className, ...props }: React.ComponentProps<typeof AttachmentMediaPrimitivesAttachment>) {
  return (
    <AttachmentMediaPrimitivesAttachment
      className={withClass(
        cn(
          "relative flex aspect-square size-[var(--attachment-media-size,2.5rem)] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-muted text-[color:var(--attachment-muted,var(--muted-foreground))]",
          "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]",
          "group-data-[orientation=horizontal]/attachment:group-data-[size=sm]/attachment:size-8 group-data-[size=sm]/attachment:rounded-[7px]",
          "group-data-[orientation=horizontal]/attachment:group-data-[size=xs]/attachment:size-6 group-data-[size=xs]/attachment:rounded-[6px]",
          "group-data-[orientation=vertical]/attachment:size-auto group-data-[orientation=vertical]/attachment:w-full",
          "group-data-[status=error]/attachment:bg-destructive/10 group-data-[status=error]/attachment:text-destructive",
          "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5",
          "data-[variant=image]:[&_img]:size-full data-[variant=image]:[&_img]:object-cover",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AttachmentContent({ className, ...props }: React.ComponentProps<typeof AttachmentContentPrimitivesAttachment>) {
  return (
    <AttachmentContentPrimitivesAttachment
      className={withClass("flex max-w-full min-w-0 flex-1 flex-col gap-1 group-data-[orientation=vertical]/attachment:px-1", className)}
      {...props}
    />
  )
}

function AttachmentTitle({ className, ...props }: React.ComponentProps<typeof AttachmentTitlePrimitivesAttachment>) {
  return (
    <AttachmentTitlePrimitivesAttachment
      className={withClass(
        cn(
          "block max-w-full min-w-0 truncate text-[length:var(--attachment-font,13px)] leading-none font-medium",
          "group-data-[size=xs]/attachment:text-[12px]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AttachmentDescription({ className, ...props }: React.ComponentProps<typeof AttachmentDescriptionPrimitivesAttachment>) {
  return (
    <AttachmentDescriptionPrimitivesAttachment
      className={withClass(
        cn(
          "block max-w-full min-w-0 truncate text-[11.5px] leading-none text-[color:var(--attachment-muted,var(--muted-foreground))] tabular-nums",
          "group-data-[status=error]/attachment:text-destructive group-data-[size=xs]/attachment:hidden",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The upload line along the foot. Put it anywhere inside the attachment. */
function AttachmentProgress({ className, ...props }: React.ComponentProps<typeof AttachmentProgressPrimitivesAttachment>) {
  return (
    <AttachmentProgressPrimitivesAttachment
      className={withClass("pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-foreground/70", className)}
      {...props}
    />
  )
}

function AttachmentActions({ className, ...props }: React.ComponentProps<typeof AttachmentActionsPrimitivesAttachment>) {
  return (
    <AttachmentActionsPrimitivesAttachment
      className={withClass(
        cn(
          "relative z-20 flex shrink-0 items-center gap-0.5",
          "group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:top-2.5 group-data-[orientation=vertical]/attachment:right-2.5",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A Keyframery button, ghost and small unless you say otherwise. On a picture tile it sits on a
   key so it reads over the image. */
function AttachmentAction({
  variant,
  size = "icon-sm",
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="attachment-action"
      variant={variant ?? "ghost"}
      size={size}
      className={withClass(
        cn(
          "text-[color:var(--attachment-muted,var(--muted-foreground))] hover:text-[color:var(--attachment-ink,var(--foreground))]",
          "group-data-[orientation=vertical]/attachment:bg-background/90 group-data-[orientation=vertical]/attachment:text-[color:var(--attachment-ink,var(--foreground))] group-data-[orientation=vertical]/attachment:backdrop-blur-sm",
          "group-data-[orientation=vertical]/attachment:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.2)]",
          "group-data-[size=xs]/attachment:size-5 group-data-[size=xs]/attachment:rounded-[6px]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  )
}

/* The remove action: the attachment leaves, then calls its `onRemove`. */
function AttachmentRemove({ children, ...props }: React.ComponentProps<typeof AttachmentAction>) {
  return (
    <AttachmentAction data-action="remove" aria-label="Remove" {...props}>
      {children ?? <XIcon />}
    </AttachmentAction>
  )
}

/* A button over the whole attachment, to open or preview the file. */
function AttachmentTrigger({ className, ...props }: React.ComponentProps<typeof AttachmentTriggerPrimitivesAttachment>) {
  return <AttachmentTriggerPrimitivesAttachment className={withClass("absolute inset-0 z-10 cursor-pointer rounded-[inherit] outline-none", className)} {...props} />
}

/* A row that scrolls sideways when the files do not fit. */
function AttachmentGroup({ speed, className, ...props }: React.ComponentProps<typeof AttachmentGroupPrimitivesAttachment> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <AttachmentGroupPrimitivesAttachment
        className={withClass(
          cn(
            "flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain p-1 [--attachment-gap:0.5rem] [scrollbar-width:none]",
            "*:data-[slot=attachment]:flex-none",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

export { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentProgress, AttachmentRemove, AttachmentTitle, AttachmentTrigger }

export default Attachment
