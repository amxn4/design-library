"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-on-media:oklch(1 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-on-media:oklch(1 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-text-thread")) {
  const style = document.createElement("style")
  style.id = "chatcn-text-thread"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ThreadSide = "in" | "out"

export interface ThreadCard {
  title: string
  domain: string
  /** The 120 px media slot. A quiet placeholder when left out. */
  media?: React.ReactNode
  href?: string
}

export type ThreadReactionIcon = "thumbs-up" | "heart" | "check"

export type ThreadEvent =
  | { type: ThreadSide; id: string; text?: string; card?: ThreadCard }
  | { type: "typing"; ms: number }
  | { type: "react"; to: string; icon: ThreadReactionIcon; from?: ThreadSide }
  | { type: "receipt"; text: string }
  | { type: "wait"; ms: number }

/* -------------------------------------------------------------------------------------------------
 * useThreadScript
 * -----------------------------------------------------------------------------------------------*/

export interface ThreadScriptOptions {
  loop?: boolean
  paused?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * useFrameScript
 * -----------------------------------------------------------------------------------------------*/

interface FrameScriptStep<S> {
  /** ms after the previous step (or the start). */
  wait: number
  set: Partial<S>
}

interface ThreadScriptState {
  upto: number
  clearing: boolean
}

const lasts = (e: ThreadEvent) => (e.type === "typing" || e.type === "wait" ? e.ms : 0)

interface FrameScriptOptions {
  loop?: boolean
  paused?: boolean
  /** ms between the last step and the restart. Default 1200. */
  loopGap?: number
}

/** True while `node` is on screen. Without IntersectionObserver it always is. */
function useOnScreen(node: Element | null) {
  const [on, setOn] = React.useState(true)
  React.useEffect(() => {
    if (!node || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([entry]) => setOn(entry?.isIntersecting ?? true))
    io.observe(node)
    return () => io.disconnect()
  }, [node])
  return on
}

function usePageVisible() {
  return React.useSyncExternalStore(
    (onChange) => {
      document.addEventListener("visibilitychange", onChange)
      return () => document.removeEventListener("visibilitychange", onChange)
    },
    () => document.visibilityState !== "hidden",
    () => true,
  )
}

/**
 * A timed story for a demo. Each step's `set` merges into the state `wait` ms after the previous
 * step. With `loop`, the state goes back to `initial` `loopGap` ms after the last step and the
 * story plays again. It holds its place (the time already waited is kept) while `paused`, while
 * the element given to `ref` is off screen and while the tab is hidden. Under reduced motion it
 * still runs: components cut their transitions, the story still plays.
 */
function useFrameScript<S extends object>(
  steps: readonly FrameScriptStep<S>[],
  initial: S,
  options: FrameScriptOptions = {},
) {
  const { loop = false, paused = false, loopGap = 1200 } = options
  const [pos, setPos] = React.useState({ step: 0, run: 0 })
  const [node, setNode] = React.useState<Element | null>(null)
  const onScreen = useOnScreen(node)
  const visible = usePageVisible()
  const active = !paused && onScreen && visible
  const left = React.useRef<number | null>(null)
  const stepsRef = React.useRef(steps)
  stepsRef.current = steps

  React.useEffect(() => {
    if (!active) return
    const list = stepsRef.current
    const total =
      pos.step < list.length ? (list[pos.step]?.wait ?? 0) : loop && list.length ? loopGap : null
    if (total === null) return
    const ms = Math.max(0, left.current ?? total)
    const started = Date.now()
    let fired = false
    const id = window.setTimeout(() => {
      fired = true
      left.current = null
      setPos((p) =>
        p.step < list.length ? { ...p, step: p.step + 1 } : { step: 0, run: p.run + 1 },
      )
    }, ms)
    return () => {
      window.clearTimeout(id)
      if (!fired) left.current = Math.max(0, ms - (Date.now() - started))
    }
  }, [active, pos, loop, loopGap])

  const state = React.useMemo(() => {
    let next = initial
    for (const s of steps.slice(0, pos.step)) next = { ...next, ...s.set }
    return next
    // Steps and initial are usually module constants; the step index is what moves.
  }, [pos.step, pos.run])

  const restart = React.useCallback(() => {
    left.current = null
    setPos((p) => ({ step: 0, run: p.run + 1 }))
  }, [])

  return { state, step: pos.step, run: pos.run, restart, ref: setNode, active }
}

const INITIAL: ThreadScriptState = { upto: 0, clearing: false }

export interface ThreadMessage {
  id: string
  from: ThreadSide
  text?: string
  /** A link card, drawn as its own bubble after the text. */
  card?: ThreadCard
  /** Who reacted defaults to the other side. */
  reaction?: { icon: ThreadReactionIcon; from?: ThreadSide }
  /** Under an outgoing message: "Delivered", "Read 9:42". */
  receipt?: string
}

/** The thread after the first `upto` events. */
export function threadAt(events: readonly ThreadEvent[], upto: number) {
  let messages: ThreadMessage[] = []
  let typing = false
  for (const e of events.slice(0, upto)) {
    typing = e.type === "typing"
    if (e.type === "in" || e.type === "out") {
      const { type, ...rest } = e
      // A new outgoing message takes the receipt over from the one before it.
      if (type === "out")
        messages = messages.map((m) => (m.receipt ? { ...m, receipt: undefined } : m))
      messages = [...messages, { ...rest, from: type }]
    } else if (e.type === "react") {
      messages = messages.map((m) =>
        m.id === e.to ? { ...m, reaction: { icon: e.icon, from: e.from } } : m,
      )
    } else if (e.type === "receipt") {
      let last = -1
      messages.forEach((m, i) => {
        if (m.from === "out") last = i
      })
      if (last >= 0) messages = messages.map((m, i) => (i === last ? { ...m, receipt: e.text } : m))
    }
  }
  return { messages, typing }
}

/**
 * Plays a thread: messages in order, typing for its `ms`, then the next event. `wait` holds for
 * `ms`; messages, reactions and receipts take no time of their own. With `loop`, the messages
 * fade out after the last event and the story starts again. Pass `ref` to the thread's root so
 * it waits off screen.
 */
export function useThreadScript(events: readonly ThreadEvent[], options: ThreadScriptOptions = {}) {
  const { loop = false, paused = false } = options
  const steps = React.useMemo(() => {
    const list: FrameScriptStep<ThreadScriptState>[] = events.map((_, i) => ({
      wait: i === 0 ? 0 : lasts(events[i - 1] as ThreadEvent),
      set: { upto: i + 1 },
    }))
    const end = events[events.length - 1]
    if (loop && end) list.push({ wait: lasts(end), set: { clearing: true } })
    return list
  }, [events, loop])
  const script = useFrameScript(steps, INITIAL, { loop, paused, loopGap: 260 })
  const { upto, clearing } = script.state
  const thread = React.useMemo(() => threadAt(events, upto), [events, upto])
  return {
    messages: thread.messages,
    typing: thread.typing && !clearing,
    clearing,
    restart: script.restart,
    ref: script.ref,
    step: script.step,
  }
}

export interface ThreadContact {
  name: string
  initials: string
  verified?: boolean
}

export type ThreadTint = "neutral" | "blue" | "green"

/* -------------------------------------------------------------------------------------------------
 * TextThread
 * -----------------------------------------------------------------------------------------------*/

export interface TextThreadProps extends Omit<React.ComponentProps<"div">, "children"> {
  contact: ThreadContact
  messages?: readonly ThreadMessage[]
  /** The contact is typing: after 300 ms, a bubble with still, shimmering dots. */
  typing?: boolean
  /** Outgoing bubbles: `neutral` (default) is the theme's primary. */
  tint?: ThreadTint
  /** `static` (default) draws the bar, `live` takes input and sends with `onSend`. */
  composer?: "static" | "live" | "none"
  onSend?: (text: string) => void
  /** Default "Text message…". */
  placeholder?: string
  /** The day stamp above the first message, such as "Today 9:41". */
  stamp?: string
  /** One trailing icon in the header. */
  action?: React.ReactNode
  /** Makes the back chevron a button. */
  onBack?: () => void
  /** Fades the messages out, for a looping script just before it starts again. */
  clearing?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Thread context
 * -----------------------------------------------------------------------------------------------*/

interface ThreadRefs {
  /** The size of the typing bubble while it shows, for the message that takes its place. */
  typing: { w: number; h: number } | null
}

/* -------------------------------------------------------------------------------------------------
 * Timing
 * -----------------------------------------------------------------------------------------------*/

/**
 * Delayed presence for loaders: stays hidden for `delay` ms after `active` turns on, and once
 * shown stays for at least `minDuration` ms. A wait shorter than the delay shows nothing at all,
 * so the indicator can never flash.
 */
function useDelayedPresence(active: boolean, delay = 300, minDuration = 400) {
  const [shown, setShown] = React.useState(false)
  const shownAt = React.useRef(0)

  React.useEffect(() => {
    if (active && !shown) {
      const id = window.setTimeout(() => {
        shownAt.current = Date.now()
        setShown(true)
      }, delay)
      return () => window.clearTimeout(id)
    }
    if (!active && shown) {
      const left = minDuration - (Date.now() - shownAt.current)
      if (left <= 0) {
        setShown(false)
        return
      }
      const id = window.setTimeout(() => setShown(false), left)
      return () => window.clearTimeout(id)
    }
  }, [active, shown, delay, minDuration])

  return shown
}

/* -------------------------------------------------------------------------------------------------
 * Bubble
 * -----------------------------------------------------------------------------------------------*/

interface BubbleSpec {
  key: string
  from: ThreadSide
  kind: "text" | "card" | "typing"
  msg?: ThreadMessage
  /** The bubble that carries the message's reaction and receipt. */
  lead: boolean
  last: boolean
}

function reducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  )
}

const TINTS: Record<ThreadTint, string> = {
  neutral: "[--tt-out:var(--chatcn-primary)] [--tt-out-fg:var(--chatcn-primary-fg)]",
  // The status hues are tuned to read on the page; a bubble under white text wants the
  // light theme's depth in both themes, so dark keeps the hue and takes the lightness back down.
  // design-lint-ignore-next-line relative color from the theme's own blue token, lightness only
  blue: "[--tt-out:var(--chatcn-blue)] dark:[--tt-out:oklch(from_var(--chatcn-blue)_0.56_c_h)] [--tt-out-fg:var(--chatcn-on-media)]",
  green:
    // design-lint-ignore-next-line relative color from the theme's own green token, lightness only
    "[--tt-out:var(--chatcn-green)] dark:[--tt-out:oklch(from_var(--chatcn-green)_0.54_calc(c*0.85)_h)] [--tt-out-fg:var(--chatcn-on-media)]",
}

/** When an icon draws itself. */
type IconDraw = "hover" | "parent" | "mount"

interface IconProps extends SVGAttributes<SVGSVGElement> {
  /** Width and height. Number means px. Default 24. */
  size?: number | string
  /** Stroke width in viewBox units (24 grid). Default 1.5. */
  strokeWidth?: number | string
  /** Keep the rendered stroke at `strokeWidth` px at any size. */
  absoluteStrokeWidth?: boolean
  /** Stroke color. Default currentColor. */
  color?: string
  /** Accessible name. Renders <title> and sets role="img"; without it the icon is aria-hidden. */
  title?: string
  /**
   * Draw the icon stroke by stroke (needs `chatcn-icons/draw.css` imported once, or the chatcn
   * theme, which carries the same rules). `"hover"`: when the icon is hovered or focused.
   * `"parent"` (or `true`): when the nearest `button`, `a`, `[role=button]` or
   * `[data-icon-trigger]` is. `"mount"`: once, when it appears. Reduced motion keeps the icon
   * still. Without the prop nothing is added.
   */
  draw?: boolean | IconDraw
}

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
      draw,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const stroke = absoluteStrokeWidth
      ? (Number(strokeWidth) * 24) / Number.parseFloat(String(size))
      : strokeWidth
    const labelled = Boolean(title || rest["aria-label"] || rest["aria-labelledby"])
    const drawMode = draw === true ? "parent" : draw || undefined
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "data-slot": "icon",
        className: className
          ? `chatcn-icon chatcn-icon-${name} ${className}`
          : `chatcn-icon chatcn-icon-${name}`,
        ...(labelled ? { role: "img" } : { "aria-hidden": true }),
        ...(drawMode ? { "data-draw": drawMode } : null),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) =>
        createElement(
          tag,
          drawMode
            ? // Path order is draw order: each path's index staggers it (draw.css caps it at 3).
              { key: i, ...attrs, pathLength: 1, style: { "--ci-i": i } as CSSProperties }
            : { key: i, ...attrs },
        ),
      ),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"m14.75 6-4.23 4.23a2.5 2.5 0 0 0 0 3.54L14.75 18"}],
]

const ChevronLeftIcon: Icon = /* @__PURE__ */ createIcon("chevron-left", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m13.62 3.88.92.78a1.5 1.5 0 0 0 .85.36l1.2.09a2.5 2.5 0 0 1 2.3 2.3l.09 1.2a1.5 1.5 0 0 0 .36.85l.78.92a2.5 2.5 0 0 1 0 3.24l-.78.92a1.5 1.5 0 0 0-.36.85l-.09 1.2a2.5 2.5 0 0 1-2.3 2.3l-1.2.09a1.5 1.5 0 0 0-.85.36l-.92.78a2.5 2.5 0 0 1-3.24 0l-.92-.78a1.5 1.5 0 0 0-.85-.36l-1.2-.09a2.5 2.5 0 0 1-2.3-2.3l-.09-1.2a1.5 1.5 0 0 0-.36-.85l-.78-.92a2.5 2.5 0 0 1 0-3.24l.78-.92a1.5 1.5 0 0 0 .36-.85l.09-1.2a2.5 2.5 0 0 1 2.3-2.3l1.2-.09a1.5 1.5 0 0 0 .85-.36l.92-.78a2.5 2.5 0 0 1 3.24 0"}],
  ["path", {"d":"m8.25 12.25 1.21 1.21a1.5 1.5 0 0 0 2.1.03l4.19-3.99"}],
]

const BadgeCheckIcon: Icon = /* @__PURE__ */ createIcon("badge-check", iconNode2)

/* -------------------------------------------------------------------------------------------------
 * Header
 * -----------------------------------------------------------------------------------------------*/

function ThreadHeader({
  contact,
  action,
  onBack,
  rtl,
}: {
  contact: ThreadContact
  action?: React.ReactNode
  onBack?: () => void
  rtl: boolean
}) {
  // Mirrored from the thread's own direction, so a left to right screen inside a right to left
  // page keeps its chevron pointing back.
  const chevron = (
    <ChevronLeftIcon size={28} strokeWidth={1.75} className={rtl ? "-scale-x-100" : undefined} />
  )
  return (
    <div
      data-slot="text-thread-header"
      className="border-(color:--chatcn-border) flex shrink-0 items-center gap-2 border-b ps-1.5 pe-4 pt-[var(--chatcn-safe-top,0px)]"
      style={{ height: "calc(56px + var(--chatcn-safe-top, 0px))" }}
    >
      {onBack ? (
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className="chatcn-focus text-(color:--chatcn-fg) grid size-11 shrink-0 place-items-center rounded-full"
        >
          {chevron}
        </button>
      ) : (
        <span
          aria-hidden="true"
          className="text-(color:--chatcn-fg) grid size-11 shrink-0 place-items-center"
        >
          {chevron}
        </span>
      )}
      <span
        aria-hidden="true"
        className="bg-(color:--chatcn-fg) text-(color:--chatcn-bg) text-[0.8125rem]/[1.25rem] grid size-8 shrink-0 place-items-center rounded-full font-medium select-none"
      >
        {contact.initials}
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1">
        <span className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] truncate font-semibold tracking-[-0.01em]">
          {contact.name}
        </span>
        {contact.verified ? (
          <BadgeCheckIcon
            size={16}
            strokeWidth={2}
            title="Verified"
            data-slot="text-thread-verified"
            className="shrink-0 text-(--tt-out)"
          />
        ) : null}
      </span>
      {action ? (
        <span
          data-slot="text-thread-action"
          className="text-(color:--chatcn-fg) flex shrink-0 [&_svg]:size-[22px]"
        >
          {action}
        </span>
      ) : null}
    </div>
  )
}

interface BubbleProps {
  spec: BubbleSpec
  name: string
  rtl: boolean
  prevSame: boolean
  nextSame: boolean
  gap: number
  enter: number | false
  morph: { w: number; h: number } | null
  refs: React.RefObject<ThreadRefs>
  receipt: string | undefined
  showReceipt: boolean
}

const R_RUN = 6

/* -------------------------------------------------------------------------------------------------
 * Geometry and motion
 * -----------------------------------------------------------------------------------------------*/

/** Bubble corners: 16 out in the open, 6 where a bubble touches the next one in a run. */
const R = 16

/** The scale an element is drawn at, for frames that scale their screen. */
function drawnScale(el: HTMLElement) {
  return el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 0
}

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)"

/**
 * The only shimmer in chatcn: a status label such as "Thinking". Static under reduced motion.
 * Pass `active={false}` to settle it into plain subtle text.
 */
function ShimmerText({
  active = true,
  className,
  ...props
}: React.ComponentProps<"span"> & { active?: boolean }) {
  return (
    <span
      data-slot="shimmer-text"
      className={cn("font-medium", active ? "chatcn-shimmer" : "text-(color:--chatcn-fg-subtle)", className)}
      {...props}
    />
  )
}

/** Three dots that hold still and take the kit's text shimmer: typing, without the bounce. */
function TypingDots() {
  return (
    <ShimmerText
      aria-hidden="true"
      data-slot="text-thread-typing-dots"
      className="block px-0.5 text-[24px] leading-[22px] font-normal tracking-[0.06em] select-none"
    >
      •••
    </ShimmerText>
  )
}

const iconNode3: IconNode = [
  ["path", {"d":"M13.93 17.44a5.5 5.5 0 1 1-.56-5.77"}],
  ["path", {"d":"M10.07 6.56a5.5 5.5 0 1 1 .56 5.77"}],
]

const LinkIcon: Icon = /* @__PURE__ */ createIcon("link", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Tail
 * -----------------------------------------------------------------------------------------------*/

/**
 * The tail of the last bubble in a run, drawn for the right side and mirrored for the left. One
 * soft hook: it leaves the side wall with the wall's own tangent 16 px up (the corner's full
 * sweep), curls out 6 px to a rounded tip just under the bubble, and its underside settles back
 * into the bottom edge level with it. It covers the bubble's corner and sits under the body in
 * the same fill, so the joins have no edge of their own.
 */
function Tail({
  side,
  shown,
  className,
}: {
  side: "left" | "right"
  shown: boolean
  className?: string
}) {
  return (
    <svg
      aria-hidden="true"
      data-slot="text-thread-tail"
      viewBox="0 0 24 22"
      width={24}
      height={22}
      className={cn(
        "pointer-events-none absolute -bottom-0.5 fill-current transition-opacity duration-150 forced-colors:hidden",
        side === "right" ? "-right-[7px]" : "-left-[7px] -scale-x-100",
        shown ? "opacity-100" : "opacity-0",
        className,
      )}
    >
      <path d="M17 4C17 10 18.9 14.8 22.86 18.84A1.5 1.5 0 0 1 21.8 21.4C17.5 21.4 9.5 20 5 20H1V4Z" />
    </svg>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"M9.5 19.5v-9.06a1 1 0 0 1 .07-.37l1.85-4.71a1.75 1.75 0 0 1 2.66-.78l.14.1a1.5 1.5 0 0 1 .59 1.51l-.57 2.86a1 1 0 0 0 .98 1.2h2.12a2 2 0 0 1 1.97 2.37l-1.26 6.75A2 2 0 0 1 16.09 21H11a1.5 1.5 0 0 1-1.5-1.5"}],
  ["path", {"d":"M4.25 10.25H5a1.5 1.5 0 0 1 1.5 1.5v7.75A1.5 1.5 0 0 1 5 21h-.75a1.5 1.5 0 0 1-1.5-1.5v-7.75a1.5 1.5 0 0 1 1.5-1.5"}],
]

const ThumbsUpIcon: Icon = /* @__PURE__ */ createIcon("thumbs-up", iconNode4)

const HeartIcon = createIcon("heart", [
  [
    "path",
    {
      d: "M12 19.5s-7.5-4.4-7.5-9.9a3.9 3.9 0 0 1 7.5-1.6 3.9 3.9 0 0 1 7.5 1.6c0 5.5-7.5 9.9-7.5 9.9",
    },
  ],
])

const iconNode5: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode5)

const REACTION_ICONS = { "thumbs-up": ThumbsUpIcon, heart: HeartIcon, check: CheckIcon }

/**
 * A critically damped spring that leaves with some speed: x = 1 - (1 + 0.4wt) e^-wt. It settles
 * without overshoot, as the kit's springs do, and still reads as a pop.
 */
const SPRING = `linear(${Array.from({ length: 17 }, (_, i) => {
  const t = (i / 16) * 8
  return Number((1 - (1 + 0.4 * t) * Math.exp(-t)).toFixed(4))
}).join(", ")})`

const REACTION_LABELS = { "thumbs-up": "a thumbs up", heart: "a heart", check: "a check" }

/* -------------------------------------------------------------------------------------------------
 * Reaction
 * -----------------------------------------------------------------------------------------------*/

function Reaction({
  icon,
  from,
  target,
}: {
  icon: ThreadReactionIcon
  from?: ThreadSide
  target: ThreadSide
}) {
  const Icon = REACTION_ICONS[icon]
  const mine = (from ?? (target === "in" ? "out" : "in")) === "out"
  return (
    <span
      data-slot="text-thread-reaction"
      data-from={mine ? "out" : "in"}
      className={cn(
        "absolute -top-3 z-10 grid size-[26px] place-items-center rounded-full",
        "shadow-[0_0_0_2px_var(--chatcn-bg)] forced-colors:border forced-colors:border-[CanvasText]",
        target === "in" ? "-end-3" : "-start-3",
        mine ? "bg-(--tt-out) text-(--tt-out-fg)" : "text-(color:--chatcn-fg) bg-(--tt-in)",
        "transition-[scale,opacity] duration-300 starting:scale-60 starting:opacity-0",
        "motion-reduce:starting:scale-100",
      )}
      style={{ transitionTimingFunction: `${SPRING}, ${EASE}` }}
    >
      <Icon size={14} strokeWidth={2.25} />
      <span className="sr-only">{`${mine ? "You" : "They"} reacted with ${REACTION_LABELS[icon]}`}</span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Receipt
 * -----------------------------------------------------------------------------------------------*/

/** "Delivered" or "Read 9:42" under the last outgoing message. Opens and closes its row. */
function Receipt({ text, shown }: { text: string | undefined; shown: boolean }) {
  const kept = React.useRef(text)
  if (text) kept.current = text
  const label = text ?? kept.current
  return (
    <div
      data-slot="text-thread-receipt"
      data-state={shown ? "open" : "closed"}
      className={cn(
        "ease-(--chatcn-ease-out) grid self-end transition-[grid-template-rows,opacity] duration-220",
        shown ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        "motion-reduce:transition-opacity",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <p
          key={label}
          className="text-(color:--chatcn-fg-subtle) pt-1 text-[11px] leading-[14px] font-medium tabular-nums transition-opacity duration-150 starting:opacity-0"
        >
          {label}
        </p>
      </div>
    </div>
  )
}

function Bubble({
  spec,
  name,
  rtl,
  prevSame,
  nextSame,
  gap,
  enter,
  morph,
  refs,
  receipt,
  showReceipt,
}: BubbleProps) {
  const { from, kind, msg } = spec
  const out = from === "out"
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const textRef = React.useRef<HTMLParagraphElement>(null)
  const [ghost, setGhost] = React.useState(morph)
  const tail = !nextSame
  // The sender's side tightens where the bubble meets its neighbours in the run.
  const top = prevSame ? R_RUN : R
  const bottom = nextSame ? R_RUN : R
  const physicalRight = out !== rtl
  const text = kind === "text" ? msg?.text : undefined

  // Tight bubbles: a wrapped message is as wide as its longest line, not the 75% it may take.
  // Measured again once the font has loaded, and on the first frame a scaled screen is drawn.
  React.useLayoutEffect(() => {
    const body = bodyRef.current
    const p = textRef.current
    if (!body || !p || !text) return
    let raf = 0
    let tries = 0
    let alive = true
    const fit = () => {
      const k = drawnScale(body)
      if (!k) {
        if (tries++ < 30) raf = requestAnimationFrame(fit)
        return
      }
      body.style.width = ""
      const range = document.createRange()
      range.selectNodeContents(p)
      const rects = Array.from(range.getClientRects())
      if (new Set(rects.map((r) => Math.round(r.top / k))).size < 2) return
      const widest = Math.max(...rects.map((r) => r.width / k))
      body.style.width = `${Math.ceil(widest + 0.5) + body.offsetWidth - p.offsetWidth}px`
    }
    fit()
    document.fonts?.ready.then(() => alive && fit())
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [text])

  // Typing bubbles report their size, so the message that replaces one grows out of it.
  React.useLayoutEffect(() => {
    if (kind !== "typing") return
    const body = bodyRef.current
    if (!body) return
    const size = { w: body.offsetWidth, h: body.offsetHeight }
    refs.current.typing = size
    return () => {
      // Read by the message rendered in the same commit, then dropped.
      queueMicrotask(() => {
        if (refs.current.typing === size) refs.current.typing = null
      })
    }
  }, [kind, refs])

  // Arrivals: grow out of the typing bubble in place, or enter from the tail corner.
  React.useLayoutEffect(() => {
    const wrap = wrapRef.current
    const body = bodyRef.current
    if (!wrap || !body) return
    const still = reducedMotion()
    if (morph && !still) {
      const W = body.offsetWidth
      const H = body.offsetHeight
      const dx = Math.max(0, W - morph.w)
      const dy = Math.max(0, H - morph.h)
      // Physical corners of this incoming bubble: the sender's side is the start side.
      const s = [top, R, R, bottom]
      const radii = rtl
        ? `${R}px ${top}px ${bottom}px ${R}px`
        : `${s[0]}px ${s[1]}px ${s[2]}px ${s[3]}px`
      const from = rtl
        ? `inset(0 0 ${dy}px ${dx}px round ${radii})`
        : `inset(0 ${dx}px ${dy}px 0 round ${radii})`
      const timing = { duration: 260, easing: EASE }
      body.animate([{ clipPath: from }, { clipPath: `inset(0 0 0 0 round ${radii})` }], timing)
      wrap
        .querySelector<SVGElement>(":scope > [data-slot=text-thread-tail]")
        ?.animate([{ transform: `translateY(${-dy}px)` }, { transform: "none" }], timing)
      body
        .querySelector("[data-slot=text-thread-content]")
        ?.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 160,
          delay: 60,
          easing: EASE,
          fill: "backwards",
        })
      const g = wrap.querySelector<HTMLElement>(":scope > [data-slot=text-thread-ghost]")
      const fade = g?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: EASE })
      if (fade) fade.onfinish = () => setGhost(null)
      else setGhost(null)
      return
    }
    setGhost(null)
    if (enter === false) return
    if (still) {
      wrap.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 120,
        fill: "backwards",
        delay: enter,
      })
      return
    }
    wrap.animate(
      [
        { opacity: 0, transform: "scale(0.9)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 220, easing: EASE, delay: enter, fill: "backwards" },
    )
  }, [])

  const radius: React.CSSProperties = out
    ? {
        borderStartStartRadius: R,
        borderEndStartRadius: R,
        borderStartEndRadius: top,
        borderEndEndRadius: bottom,
      }
    : {
        borderStartStartRadius: top,
        borderEndStartRadius: bottom,
        borderStartEndRadius: R,
        borderEndEndRadius: R,
      }

  const colors = out ? "bg-(--tt-out) text-(--tt-out-fg)" : "bg-(--tt-in) text-(color:--chatcn-fg)"
  const tailColor = out ? "text-(--tt-out)" : "text-(--tt-in)"
  const card = kind === "card" ? msg?.card : undefined
  const reaction = spec.lead ? msg?.reaction : undefined

  let content: React.ReactNode
  if (kind === "typing") {
    content = (
      <span data-slot="text-thread-content" className="flex h-[22px] items-center">
        <span className="sr-only">{`${name} is typing`}</span>
        <TypingDots />
      </span>
    )
  } else if (card) {
    const Root = card.href ? "a" : "div"
    content = (
      <Root
        data-slot="text-thread-content"
        {...(card.href ? { href: card.href } : null)}
        className={cn(
          "flex w-60 max-w-full flex-col",
          // The bubble clips its corners, so the ring sits inside the card's own edge.
          card.href &&
            "focus-visible:outline-(color:--chatcn-accent) rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid",
        )}
      >
        <span
          data-slot="text-thread-card-media"
          className="bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg-faint) relative grid h-[120px] place-items-center overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)]"
          style={{
            borderStartStartRadius: radius.borderStartStartRadius,
            borderStartEndRadius: radius.borderStartEndRadius,
          }}
        >
          {card.media ?? <LinkIcon size={24} />}
        </span>
        <span className="flex flex-col gap-0.5 px-3 pt-2 pb-2.5">
          <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] line-clamp-2 font-semibold tracking-[-0.01em] [overflow-wrap:anywhere]">
            {card.title}
          </span>
          <span
            className={cn("text-[0.75rem]/[1rem] truncate", out ? "opacity-75" : "text-(color:--chatcn-fg-subtle)")}
          >
            {card.domain}
          </span>
        </span>
      </Root>
    )
  } else {
    content = (
      <p
        ref={textRef}
        data-slot="text-thread-content"
        dir="auto"
        className="text-[17px] leading-[22px] tracking-[-0.01em] [overflow-wrap:anywhere] whitespace-pre-wrap"
      >
        {text}
      </p>
    )
  }

  return (
    <>
      <div
        ref={wrapRef}
        data-slot="text-thread-bubble"
        data-from={from}
        data-kind={kind}
        data-tail={tail ? "" : undefined}
        className={cn(
          "relative flex max-w-[75%] min-w-0 flex-col",
          out ? "items-end self-end" : "items-start self-start",
          physicalRight ? "origin-bottom-right" : "origin-bottom-left",
        )}
        style={{ marginTop: gap }}
      >
        {/* Under the body: the corner's antialiased edge falls on the same fill, so no seam. */}
        <Tail side={physicalRight ? "right" : "left"} shown={tail} className={tailColor} />
        <div
          ref={bodyRef}
          data-slot="text-thread-bubble-body"
          className={cn(
            "relative max-w-full min-w-0 overflow-hidden",
            kind !== "card" && "px-3 py-2",
            colors,
            "forced-colors:border forced-colors:border-[CanvasText]",
          )}
          style={radius}
        >
          <span className="sr-only">{out ? "You: " : `${name}: `}</span>
          {content}
        </div>
        {reaction ? <Reaction {...reaction} target={from} /> : null}
        {ghost ? (
          <div
            aria-hidden="true"
            data-slot="text-thread-ghost"
            className="pointer-events-none absolute start-0 top-0"
            style={{ width: ghost.w, height: ghost.h }}
          >
            <Tail side={rtl ? "right" : "left"} shown className="text-(--tt-in)" />
            <div
              className="relative flex size-full items-center bg-(--tt-in) px-3"
              style={{ ...radius, borderEndStartRadius: R }}
            >
              <TypingDots />
            </div>
          </div>
        ) : null}
      </div>
      {out && spec.last ? <Receipt text={receipt} shown={showReceipt} /> : null}
    </>
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]

const PlusIcon: Icon = /* @__PURE__ */ createIcon("plus", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"m18.5 11.5-4.73-4.73a2.5 2.5 0 0 0-3.54 0L5.5 11.5"}],
  ["path", {"d":"M12 19v-9"}],
]

const ArrowUpIcon: Icon = /* @__PURE__ */ createIcon("arrow-up", iconNode7)

/* -------------------------------------------------------------------------------------------------
 * Composer
 * -----------------------------------------------------------------------------------------------*/

function Composer({
  mode,
  placeholder,
  onSend,
}: {
  mode: "static" | "live"
  placeholder: string
  onSend?: (text: string) => void
}) {
  const [value, setValue] = React.useState("")
  const live = mode === "live"
  const send = () => {
    const text = value.trim()
    if (!text) return
    onSend?.(text)
    setValue("")
  }
  return (
    <div
      data-slot="text-thread-composer"
      data-composer={mode}
      aria-hidden={live ? undefined : true}
      inert={!live}
      className="flex shrink-0 items-end gap-2 px-3 pt-2 pb-[calc(8px+var(--chatcn-safe-bottom,0px))]"
    >
      <span
        aria-hidden="true"
        className="bg-(color:--chatcn-fill-hover) text-(color:--chatcn-fg-muted) mb-px grid size-[34px] shrink-0 place-items-center rounded-full"
      >
        <PlusIcon size={20} />
      </span>
      <div className="shadow-(--chatcn-shadow-border) focus-within:shadow-(--chatcn-shadow-input-focus) flex min-h-9 min-w-0 flex-1 items-end rounded-[18px] py-[3px] ps-3.5 pe-[3px] transition-shadow duration-150 forced-colors:border forced-colors:border-[CanvasText] forced-colors:focus-within:outline-2 forced-colors:focus-within:outline-[Highlight] forced-colors:focus-within:outline-solid">
        {live ? (
          <textarea
            data-slot="text-thread-input"
            rows={1}
            value={value}
            aria-label="Message"
            placeholder={placeholder}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229)
                return
              e.preventDefault()
              send()
            }}
            className="placeholder:text-(color:--chatcn-fg-subtle) field-sizing-content max-h-[110px] min-w-0 flex-1 resize-none bg-transparent py-[4px] text-[17px] leading-[22px] outline-none"
          />
        ) : (
          <span className="text-(color:--chatcn-fg-subtle) min-w-0 flex-1 truncate py-[4px] text-[17px] leading-[22px]">
            <bdi>{placeholder}</bdi>
          </span>
        )}
        <button
          type="button"
          tabIndex={live && value.trim() ? undefined : -1}
          aria-label="Send message"
          onClick={send}
          className={cn(
            "chatcn-focus relative ms-2 grid size-[30px] shrink-0 place-items-center rounded-full bg-(--tt-out) text-(--tt-out-fg)",
            // A 44 px hit area around the 30 px button.
            "after:absolute after:-inset-[7px] after:rounded-full",
            "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-150",
            value.trim() ? "opacity-100" : "pointer-events-none scale-90 opacity-0",
          )}
        >
          <ArrowUpIcon size={18} strokeWidth={2} />
        </button>
      </div>
    </div>
  )
}

/**
 * A phone text conversation with an assistant: the contact header, runs of bubbles with tails,
 * a typing bubble that grows into the reply, reactions, link cards, receipts and the composer
 * bar. It fills its parent; inside `PlainScreen` it reads the safe areas.
 */
export function TextThread({
  contact,
  messages = [],
  typing = false,
  tint = "neutral",
  composer = "static",
  onSend,
  placeholder = "Text message…",
  stamp,
  action,
  onBack,
  clearing = false,
  className,
  ...props
}: TextThreadProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const logRef = React.useRef<HTMLDivElement>(null)
  const refs = React.useRef<ThreadRefs>({ typing: null })
  const seen = React.useRef<Set<string> | null>(null)
  const atBottom = React.useRef(true)
  const [rtl, setRtl] = React.useState(false)
  const shown = useDelayedPresence(typing, 300, 0)
  const typingShown = typing && shown

  React.useLayoutEffect(() => {
    const el = rootRef.current
    if (el) setRtl(getComputedStyle(el).direction === "rtl")
  }, [])

  const bubbles: BubbleSpec[] = []
  for (const m of messages) {
    const parts: BubbleSpec["kind"][] = []
    if (m.text) parts.push("text")
    if (m.card) parts.push("card")
    parts.forEach((kind, i) => {
      bubbles.push({
        key: `${m.id}:${kind}`,
        from: m.from,
        kind,
        msg: m,
        lead: i === 0,
        last: i === parts.length - 1,
      })
    })
  }
  if (typingShown)
    bubbles.push({ key: "typing", from: "in", kind: "typing", lead: true, last: true })

  // Which bubbles are new since the last commit; the first render enters nothing.
  const prior = seen.current
  const fresh = bubbles.filter((b) => prior && !prior.has(b.key))
  const morphKey =
    fresh[0] && fresh[0].from === "in" && fresh[0].kind !== "typing" && refs.current.typing
      ? fresh[0].key
      : null
  React.useLayoutEffect(() => {
    seen.current = new Set(bubbles.map((b) => b.key))
  })

  // The receipt shows under the last outgoing message that has one.
  let receiptId: string | undefined
  for (const m of messages) if (m.from === "out") receiptId = m.receipt ? m.id : undefined

  // Keep the newest message in view while the reader is at the bottom of the thread.
  React.useEffect(() => {
    const body = bodyRef.current
    const log = logRef.current
    if (!body || !log || typeof ResizeObserver === "undefined") return
    // A new message glides into view; the thread itself shrinking (a keyboard rising under it)
    // keeps the bottom pinned as it goes.
    const ro = new ResizeObserver((entries) => {
      if (!atBottom.current) return
      const grew = entries.some((e) => e.target === log)
      body.scrollTo({
        top: body.scrollHeight,
        behavior: grew && !reducedMotion() ? "smooth" : "auto",
      })
    })
    ro.observe(log)
    ro.observe(body)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={rootRef}
      data-slot="text-thread"
      data-tint={tint}
      className={cn(
        "bg-(color:--chatcn-bg) text-(color:--chatcn-fg) flex size-full min-h-0 flex-col [--tt-in:var(--chatcn-fill-hover)]",
        TINTS[tint],
        className,
      )}
      {...props}
    >
      <ThreadHeader contact={contact} action={action} onBack={onBack} rtl={rtl} />
      <div
        ref={bodyRef}
        data-slot="text-thread-body"
        onScroll={(e) => {
          const el = e.currentTarget
          atBottom.current = el.scrollHeight - el.clientHeight - el.scrollTop < 24
        }}
        className="chatcn-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div
          ref={logRef}
          role="log"
          aria-label={`Conversation with ${contact.name}`}
          data-slot="text-thread-log"
          data-state={clearing ? "clearing" : undefined}
          className={cn(
            "ease-(--chatcn-ease-out) flex flex-col px-5 pt-3 pb-3 transition-opacity duration-200",
            clearing && "opacity-0",
          )}
        >
          {stamp ? (
            <p
              data-slot="text-thread-stamp"
              className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) mb-3 text-center tabular-nums"
            >
              {stamp}
            </p>
          ) : null}
          {bubbles.map((b, i) => {
            const prevSame = bubbles[i - 1]?.from === b.from
            const nextSame = bubbles[i + 1]?.from === b.from
            const reacted = b.lead && b.msg?.reaction
            // A reaction needs room above it, unless a receipt row already gives it.
            const prev = bubbles[i - 1]
            const roomy = prev?.last && prev.msg?.id === receiptId
            // The first bubble's reaction clears the stamp or the header the same way.
            const gap = reacted && !roomy ? 14 : i === 0 ? 0 : prevSame ? 2 : 10
            const freshIndex = fresh.indexOf(b)
            return (
              <Bubble
                key={b.key}
                spec={b}
                name={contact.name}
                rtl={rtl}
                prevSame={prevSame}
                nextSame={nextSame}
                gap={gap}
                enter={
                  freshIndex < 0
                    ? false
                    : (freshIndex - (morphKey ? 1 : 0)) * 70 + (morphKey ? 120 : 0)
                }
                morph={b.key === morphKey ? refs.current.typing : null}
                refs={refs}
                receipt={b.msg?.receipt}
                showReceipt={b.msg?.id === receiptId}
              />
            )
          })}
        </div>
      </div>
      {composer === "none" ? null : (
        <Composer mode={composer} placeholder={placeholder} onSend={onSend} />
      )}
    </div>
  )
}

export default TextThread
