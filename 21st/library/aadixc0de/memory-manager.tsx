"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-memory-manager")) {
  const style = document.createElement("style")
  style.id = "chatcn-memory-manager"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface Memory {
  id: string
  text: string
  /** Groups memories under a heading: "Work", "Preferences". */
  topic?: string
  /** Where it came from, usually the chat title. */
  source?: React.ReactNode
  /** When it was saved or last edited: "Oct 14". */
  updatedAt?: React.ReactNode
}

export interface MemoryManagerProps extends Omit<React.ComponentProps<"div">, "children"> {
  memories: Memory[]
  /** Save an edit. Omit to make memories read only. */
  onUpdate?: (id: string, text: string) => void
  /**
   * Delete a memory. Called when the 5 second undo window closes (or the manager unmounts), so
   * your store never needs a restore. Omit to hide Delete.
   */
  onDelete?: (id: string) => void
  /** Delete everything. Shows Delete all with an inline confirmation. */
  onDeleteAll?: () => void
  /** Show skeleton rows while memories load. */
  loading?: boolean
  /** Memory is turned off. The list stays manageable and a notice explains what that means. */
  enabled?: boolean
  /** Turn memory back on. Shows Turn on in the off notice. */
  onEnable?: () => void
  /** Managed by an admin: no edits or deletes, with this note. */
  lockedReason?: React.ReactNode
  /** How full memory is, from 0 to 1. Warns at 90%. */
  usage?: number
  query?: string
  defaultQuery?: string
  onQueryChange?: (query: string) => void
  /** Group by `topic` when memories have one. Default true. */
  groupByTopic?: boolean
  /** Replace the empty state. */
  emptyState?: React.ReactNode
}

interface UndoOptions<T> {
  /** Runs when the undo window closes without an undo: this is where the delete really happens. */
  onCommit: (item: T) => void
  /** Undo window in ms. Default 5000. */
  timeout?: number
}

interface UndoQueue<T> {
  /** The item waiting to be committed, if any. */
  pending: T | undefined
  /** Starts an undo window for `item`. A previous pending item commits at once. */
  push: (item: T) => void
  /** Cancels the pending item. Returns it so the caller can put focus back. */
  undo: () => T | undefined
  /** Commits the pending item now, for example when its toast is closed. */
  commit: () => void
  /** Pause the timer while the pointer or focus is on the undo toast. */
  pause: () => void
  resume: () => void
}

/**
 * A timed undo for destructive actions: hide first, commit after the window closes. The server
 * never needs a restore endpoint, and anything still pending commits on unmount, so nothing is lost
 * when the panel closes.
 */
function useChatcnSettingsUndo<T>({ onCommit, timeout = 5000 }: UndoOptions<T>): UndoQueue<T> {
  const [pending, setPending] = React.useState<T>()
  const pendingRef = React.useRef<T | undefined>(undefined)
  const timer = React.useRef(0)
  const startedAt = React.useRef(0)
  const left = React.useRef(timeout)
  const onCommitRef = React.useRef(onCommit)
  onCommitRef.current = onCommit

  const clear = () => window.clearTimeout(timer.current)

  const commit = React.useCallback(() => {
    clear()
    const item = pendingRef.current
    pendingRef.current = undefined
    setPending(undefined)
    if (item !== undefined) onCommitRef.current(item)
  }, [])

  const arm = React.useCallback(
    (ms: number) => {
      clear()
      startedAt.current = Date.now()
      left.current = ms
      timer.current = window.setTimeout(commit, ms)
    },
    [commit],
  )

  const push = React.useCallback(
    (item: T) => {
      if (pendingRef.current !== undefined) commit()
      pendingRef.current = item
      setPending(item)
      arm(timeout)
    },
    [arm, commit, timeout],
  )

  const undo = React.useCallback(() => {
    clear()
    const item = pendingRef.current
    pendingRef.current = undefined
    setPending(undefined)
    return item
  }, [])

  const pause = React.useCallback(() => {
    if (pendingRef.current === undefined) return
    clear()
    left.current = Math.max(1000, left.current - (Date.now() - startedAt.current))
  }, [])

  const resume = React.useCallback(() => {
    if (pendingRef.current !== undefined) arm(left.current)
  }, [arm])

  // Closing the panel mid-window still deletes: the user already asked for it.
  React.useEffect(
    () => () => {
      clear()
      const item = pendingRef.current
      pendingRef.current = undefined
      if (item !== undefined) onCommitRef.current(item)
    },
    [],
  )

  return { pending, push, undo, commit, pause, resume }
}

function matches(memory: Memory, q: string) {
  if (!q) return true
  const needle = q.toLowerCase()
  return (
    memory.text.toLowerCase().includes(needle) ||
    (memory.topic?.toLowerCase().includes(needle) ?? false)
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const FOLD_MS = 160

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
}

type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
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
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"M4 10.75a6.75 6.75 0 1 0 13.5 0 6.75 6.75 0 1 0-13.5 0"}],
  ["path", {"d":"m15.75 15.75 4.5 4.5"}],
]

const SearchIcon: Icon = /* @__PURE__ */ createIcon("search", iconNode)

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const base = cn(
  "chatcn-focus inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  "active:scale-(--chatcn-press-scale) active:duration-100 disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
)

const variants: Record<ButtonVariant, string> = {
  solid: "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover)",
  outline: "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover)",
  ghost: "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
  subtle: "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover)",
}

// Heights follow the control scale: 24, 28, 32, 36. Radii stay concentric inside 12 px surfaces.
const sizes: Record<ButtonSize, string> = {
  xs: "h-6 rounded-(--chatcn-radius-sm) px-2 text-[0.75rem]/[1rem] [&_svg]:size-3.5",
  sm: "h-7 rounded-(--chatcn-radius-sm) px-2.5 text-[0.8125rem]/[1.25rem] [&_svg]:size-3.5",
  md: "h-8 rounded-(--chatcn-radius-md) px-3 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  lg: "h-9 rounded-(--chatcn-radius-md) px-3.5 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  "icon-xs": "size-6 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-sm": "size-7 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-md": "size-8 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
  "icon-lg": "size-9 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
}

/** Class names for anything that should look like a button, such as a link. */
function buttonVariants({
  variant = "ghost",
  size = "md",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
} = {}) {
  return cn(base, variants[variant], sizes[size])
}

function Button({
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode2)

/* -------------------------------------------------------------------------------------------------
 * Small parts
 * -----------------------------------------------------------------------------------------------*/

function MemoryNotice({
  icon,
  action,
  children,
}: {
  icon: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div
      data-slot="memory-notice"
      className="bg-(color:--chatcn-bg-subtle) rounded-(--chatcn-radius-md) flex min-h-10 flex-wrap items-center gap-x-3 gap-y-2 py-2 ps-3 pe-2"
    >
      <span
        aria-hidden="true"
        className="text-(color:--chatcn-fg-muted) grid size-4 shrink-0 place-items-center [&_svg]:size-4"
      >
        {icon}
      </span>
      <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) min-w-48 flex-1 text-pretty">{children}</p>
      {action}
    </div>
  )
}

const iconNode3: IconNode = [
  ["path", {"d":"M7 3.5h11a3 3 0 0 1 3 3v11"}],
  ["path", {"d":"M5.5 7h9A2.5 2.5 0 0 1 17 9.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 3 18.5v-9A2.5 2.5 0 0 1 5.5 7"}],
  ["path", {"d":"M7.25 7.5V14l2.5-1.75 2.5 1.75V7.5"}],
]

const MemoryIcon: Icon = /* @__PURE__ */ createIcon("memory", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode5)

/** Mirrors the row layout so nothing jumps when memories arrive. Static: no shimmer. */
function MemorySkeleton() {
  return (
    <ul
      aria-busy="true"
      aria-label="Loading memories"
      className="divide-(color:--chatcn-border) border-(color:--chatcn-border) flex flex-col divide-y border-t"
    >
      {["w-4/5", "w-3/5", "w-2/3"].map((width) => (
        <li key={width} className="flex flex-col gap-2 py-3.5">
          <span className={cn("bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3.5", width)} />
          <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-2.5 w-28" />
        </li>
      ))}
    </ul>
  )
}

interface UseChatcnAutoResizeOptions {
  /** The controlled value. Pass it so the textarea re-measures when the value changes in code. */
  value?: string
  /** Turn sizing off, for example for a fixed-height variant. Default true. */
  enabled?: boolean
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

let fieldSizing: boolean | undefined

/** True where the browser sizes textareas to their content on its own (`field-sizing: content`). */
function supportsFieldSizing() {
  if (fieldSizing === undefined) {
    fieldSizing = typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content") === true
  }
  return fieldSizing
}

/**
 * Sizes a textarea to its content. Pair it with a CSS `max-height` (chatcn uses 40vh) and
 * `overflow-y: auto`: past the cap the textarea scrolls instead of growing.
 */
function resizeTextarea(el: HTMLTextAreaElement) {
  // Measuring resets the scroll position; put it back so the caret stays where the user is.
  const { scrollTop } = el
  const style = window.getComputedStyle(el)
  const borders =
    Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth)
  el.style.height = "auto"
  el.style.height = `${el.scrollHeight + borders}px`
  el.scrollTop = scrollTop
}

/**
 * Grows a textarea with its content and shrinks it back when cleared. Uses native
 * `field-sizing: content` where supported (no JS, no layout reads) and measures `scrollHeight`
 * elsewhere, on input, on value changes and when the width changes the wrapping.
 */
function useChatcnAutoResize(
  ref: React.RefObject<HTMLTextAreaElement | null>,
  { value, enabled = true }: UseChatcnAutoResizeOptions = {},
) {
  // Value changes made in code (clear after send, insert a transcript).
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || !enabled || supportsFieldSizing()) return
    resizeTextarea(el)
  }, [ref, value, enabled])

  // Typing in uncontrolled mode, and width changes that re-wrap the text.
  React.useEffect(() => {
    const el = ref.current
    if (!el || !enabled || supportsFieldSizing()) return
    const onInput = () => resizeTextarea(el)
    el.addEventListener("input", onInput)
    let width = el.offsetWidth
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth === width) return
      width = el.offsetWidth
      resizeTextarea(el)
    })
    observer.observe(el)
    return () => {
      el.removeEventListener("input", onInput)
      observer.disconnect()
      el.style.height = ""
    }
  }, [ref, enabled])
}

type SubmitOn = "enter" | "mod-enter" | "auto"

interface UseChatcnImeSubmitOptions {
  /** Called on Enter (or Cmd/Ctrl+Enter). Never called while an IME is composing. */
  onSubmit: () => void
  /** Called on Escape while `streaming` is true. */
  onStop?: () => void
  streaming?: boolean
  /**
   * Which key sends.
   * - `enter`: Enter sends, Shift+Enter inserts a newline. Cmd/Ctrl+Enter also sends.
   * - `mod-enter`: Enter inserts a newline, Cmd/Ctrl+Enter sends.
   * - `auto` (default): `enter` on fine pointers, `mod-enter` on touch screens, where the
   *   on-screen keyboard has no Shift+Enter and the send button is right there.
   */
  submitOn?: SubmitOn
  /** Swallow Enter without sending. */
  disabled?: boolean
}

function isCoarsePointer() {
  return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true
}

/**
 * Keyboard handling for chat inputs that is safe with input method editors (Japanese, Chinese,
 * Korean and others). Enter that confirms a composition never sends.
 *
 * Safari fires `compositionend` before the confirming `keydown`, so `isComposing` is already
 * false there. The hook also checks `keyCode === 229` and holds a flag until the next task.
 *
 * Spread the returned handlers on a textarea or input.
 */
function useChatcnImeSubmit(options: UseChatcnImeSubmitOptions) {
  const optionsRef = React.useRef(options)
  optionsRef.current = options
  const composing = React.useRef(false)

  const onCompositionStart = React.useCallback(() => {
    composing.current = true
  }, [])

  const onCompositionEnd = React.useCallback(() => {
    window.setTimeout(() => {
      composing.current = false
    }, 0)
  }, [])

  const onKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
      if (event.defaultPrevented) return
      const native = event.nativeEvent
      // biome-ignore lint/suspicious/noExplicitAny: keyCode 229 is the only Safari IME signal
      if (native.isComposing || composing.current || (native as any).keyCode === 229) return

      const { onSubmit, onStop, streaming, submitOn = "auto", disabled } = optionsRef.current

      if (event.key === "Escape" && streaming && onStop) {
        event.preventDefault()
        onStop()
        return
      }
      if (event.key !== "Enter" || event.shiftKey || event.altKey) return

      const mod = event.metaKey || event.ctrlKey
      const mode = submitOn === "auto" ? (isCoarsePointer() ? "mod-enter" : "enter") : submitOn
      if (mode === "mod-enter" && !mod) return

      event.preventDefault()
      if (disabled) return
      onSubmit()
    },
    [],
  )

  return { onKeyDown, onCompositionStart, onCompositionEnd }
}

function MemoryEditor({
  initial,
  onCancel,
  onSave,
}: {
  initial: string
  onCancel: () => void
  onSave: (text: string) => void
}) {
  const [text, setText] = React.useState(initial)
  const ref = React.useRef<HTMLTextAreaElement>(null)
  useChatcnAutoResize(ref, { value: text })
  const trimmed = text.trim()
  const save = () => {
    if (!trimmed) return
    if (trimmed === initial.trim()) onCancel()
    else onSave(trimmed)
  }
  const ime = useChatcnImeSubmit({ onSubmit: save, submitOn: "enter" })

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    el.focus({ preventScroll: true })
    el.setSelectionRange(el.value.length, el.value.length)
  }, [])

  return (
    <div data-slot="memory-editor" className="flex flex-col gap-2 py-2.5">
      <textarea
        ref={ref}
        value={text}
        rows={1}
        aria-label="Memory"
        onChange={(event) => setText(event.target.value)}
        {...ime}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault()
            event.stopPropagation()
            onCancel()
            return
          }
          ime.onKeyDown(event)
        }}
        className={cn(
          "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) [field-sizing:content] w-full resize-none px-3 py-2 outline-none",
          "shadow-(--chatcn-shadow-border) focus:shadow-[0_0_0_1px_var(--chatcn-gray-900),0_0_0_4px_var(--chatcn-alpha-300)]",
          "chatcn-scroll max-h-48 overflow-y-auto",
        )}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate">
          {trimmed ? "Enter to save, Esc to cancel" : "Write something, or delete this memory"}
        </p>
        <div className="flex shrink-0 gap-1.5">
          <Button size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="sm" variant="solid" disabled={!trimmed} onClick={save}>
            Save
          </Button>
        </div>
      </div>
    </div>
  )
}

/** Marks every match of `query` in `text`, case-insensitively, without regex escaping pitfalls. */
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const lower = text.toLowerCase()
  const needle = query.toLowerCase()
  const parts: React.ReactNode[] = []
  let from = 0
  let at = lower.indexOf(needle)
  while (at !== -1) {
    if (at > from) parts.push(text.slice(from, at))
    parts.push(
      <mark key={at} className="bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg) rounded-[2px]">
        {text.slice(at, at + needle.length)}
      </mark>,
    )
    from = at + needle.length
    at = lower.indexOf(needle, from)
  }
  if (from < text.length) parts.push(text.slice(from))
  return <>{parts}</>
}

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "rounded-(--chatcn-radius-sm) bg-(color:--chatcn-fg) text-[0.75rem]/[1rem] text-(color:--chatcn-bg) shadow-(--chatcn-shadow-md) flex max-w-xs origin-(--transform-origin) items-center gap-2 px-2 py-1 font-medium text-pretty",
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-125",
              "data-[ending-style]:scale-97 data-[ending-style]:opacity-0 data-[ending-style]:duration-100 data-[starting-style]:scale-97 data-[starting-style]:opacity-0",
              // Once one tooltip is open, the next appears without animation. Reduced motion keeps
              // only the fade.
              "data-[instant]:transition-none motion-reduce:transition-opacity motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100",
            )}
          >
            {content}
            {shortcut ? <span className="font-normal opacity-60">{shortcut}</span> : null}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l9.65-9.65a2.5 2.5 0 0 1 3.53 0 2.5 2.5 0 0 1 0 3.53l-9.65 9.65a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m13.25 7.21 3.54 3.54"}],
]

const PencilIcon: Icon = /* @__PURE__ */ createIcon("pencil", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M3.5 6h17"}],
  ["path", {"d":"M10 3h4"}],
  ["path", {"d":"m5.75 9.25.6 9.41A2.5 2.5 0 0 0 8.85 21h6.3a2.5 2.5 0 0 0 2.5-2.34l.6-9.41"}],
  ["path", {"d":"M10 11.5V17"}],
  ["path", {"d":"M14 11.5V17"}],
]

const Trash2Icon: Icon = /* @__PURE__ */ createIcon("trash-2", iconNode7)

/* -------------------------------------------------------------------------------------------------
 * Row
 * -----------------------------------------------------------------------------------------------*/

function MemoryRow({
  memory,
  query,
  leaving,
  editing,
  onEdit,
  onCancelEdit,
  onSave,
  onDelete,
}: {
  memory: Memory
  query: string
  leaving: boolean
  editing: boolean
  onEdit?: () => void
  onCancelEdit: () => void
  onSave: (text: string) => void
  onDelete?: (from: HTMLElement) => void
}) {
  const editRef = React.useRef<HTMLButtonElement>(null)
  const wasEditing = React.useRef(editing)
  React.useEffect(() => {
    // Back to the Edit button after saving or cancelling, so keyboard users stay in place.
    if (wasEditing.current && !editing) editRef.current?.focus({ preventScroll: true })
    wasEditing.current = editing
  }, [editing])

  return (
    <li
      data-slot="memory-row"
      data-memory-id={memory.id}
      className={cn(
        "ease-(--chatcn-ease-out) grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-160",
        "starting:opacity-0",
        leaving && "grid-rows-[0fr] opacity-0",
        "motion-reduce:transition-opacity",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        {editing ? (
          <MemoryEditor initial={memory.text} onCancel={onCancelEdit} onSave={onSave} />
        ) : (
          <div className="group/memory flex items-start gap-3 py-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) group-data-[paused]/memories:text-(color:--chatcn-fg-muted) text-pretty [overflow-wrap:anywhere]">
                <Highlight text={memory.text} query={query} />
              </p>
              {memory.source || memory.updatedAt ? (
                <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1.5">
                  {memory.source ? <span className="min-w-0 truncate">{memory.source}</span> : null}
                  {memory.source && memory.updatedAt ? <span aria-hidden="true">·</span> : null}
                  {memory.updatedAt ? (
                    <span className="shrink-0 tabular-nums">{memory.updatedAt}</span>
                  ) : null}
                </p>
              ) : null}
            </div>
            {onEdit || onDelete ? (
              <div
                className={cn(
                  "-my-0.5 flex shrink-0 items-center gap-0.5",
                  // Revealed instantly: this is used constantly while tidying a list.
                  "opacity-0 group-focus-within/memory:opacity-100 group-hover/memory:opacity-100 pointer-coarse:opacity-100",
                )}
              >
                {onEdit ? (
                  <Tooltip content="Edit">
                    <Button
                      ref={editRef}
                      size="icon-sm"
                      data-memory-action=""
                      aria-label="Edit memory"
                      onClick={onEdit}
                      className="pointer-coarse:size-11"
                    >
                      <PencilIcon />
                    </Button>
                  </Tooltip>
                ) : null}
                {onDelete ? (
                  <Tooltip content="Delete">
                    <Button
                      size="icon-sm"
                      data-memory-action=""
                      aria-label="Delete memory"
                      onClick={(event) => onDelete(event.currentTarget)}
                      className="pointer-coarse:size-11"
                    >
                      <Trash2Icon />
                    </Button>
                  </Tooltip>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </li>
  )
}

function DeleteAllConfirm({
  count,
  onCancel,
  onConfirm,
}: {
  count: number
  onCancel: () => void
  onConfirm: () => void
}) {
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => cancelRef.current?.focus({ preventScroll: true }), [])
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset implies form submission semantics here
    <div
      role="group"
      aria-label="Confirm delete all"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation()
          onCancel()
        }
      }}
      className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2"
    >
      <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) min-w-48 flex-1 text-pretty">
        Delete all {count} memories? This can't be undone, and new chats start from nothing.
      </p>
      <div className="flex shrink-0 gap-1.5">
        <Button ref={cancelRef} size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" variant="solid" onClick={onConfirm}>
          Delete all
        </Button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * MemoryManager
 * -----------------------------------------------------------------------------------------------*/

/**
 * Everything the assistant remembers, searchable and editable in place. Delete hides a memory at
 * once and offers Undo for 5 seconds before it is really gone. Covers loading, empty, no results,
 * memory off, nearly full and admin-locked states.
 */
export function MemoryManager({
  memories,
  onUpdate,
  onDelete,
  onDeleteAll,
  loading = false,
  enabled = true,
  onEnable,
  lockedReason,
  usage,
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  groupByTopic = true,
  emptyState,
  className,
  ...props
}: MemoryManagerProps) {
  const [queryState, setQueryState] = React.useState(defaultQuery)
  const query = queryProp ?? queryState
  const setQuery = (next: string) => {
    if (queryProp === undefined) setQueryState(next)
    onQueryChange?.(next)
  }
  const q = query.trim()
  const locked = lockedReason !== undefined && lockedReason !== null && lockedReason !== false
  const rootRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)

  const [editing, setEditing] = React.useState<string>()
  const [leaving, setLeaving] = React.useState<Set<string>>(() => new Set())
  const [confirmAll, setConfirmAll] = React.useState(false)
  const undo = useChatcnSettingsUndo<Memory>({ onCommit: (memory) => onDelete?.(memory.id) })
  const timers = React.useRef<number[]>([])
  React.useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t)
    },
    [],
  )

  const hidden = (id: string) => undo.pending?.id === id
  const visible = memories.filter((m) => !hidden(m.id))
  const shown = visible.filter((m) => matches(m, q))

  const remove = (memory: Memory, from: HTMLElement) => {
    // Keep keyboard focus in the list: the next row's actions, or the search field.
    const rows = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>("[data-slot=memory-row]") ?? [],
    )
    const row = from.closest<HTMLElement>("[data-slot=memory-row]")
    const i = row ? rows.indexOf(row) : -1
    const next = rows[i + 1] ?? rows[i - 1]
    const hadFocus = row?.contains(document.activeElement) ?? false
    setLeaving((prev) => new Set(prev).add(memory.id))
    timers.current.push(
      window.setTimeout(() => {
        undo.push(memory)
        setLeaving((prev) => {
          const nextSet = new Set(prev)
          nextSet.delete(memory.id)
          return nextSet
        })
        if (hadFocus) {
          const target = next?.querySelector<HTMLElement>("[data-memory-action]")
          ;(target ?? searchRef.current)?.focus({ preventScroll: true })
        }
      }, FOLD_MS),
    )
  }

  const groups = React.useMemo(() => {
    const useTopics = groupByTopic && shown.some((m) => m.topic)
    if (!useTopics) return [{ topic: undefined as string | undefined, items: shown }]
    const map = new Map<string, Memory[]>()
    for (const m of shown) {
      const key = m.topic ?? "Other"
      map.set(key, [...(map.get(key) ?? []), m])
    }
    return Array.from(map, ([topic, items]) => ({ topic, items }))
  }, [shown, groupByTopic])

  const full = usage !== undefined && usage >= 0.9
  const percent = usage !== undefined ? Math.min(100, Math.round(usage * 100)) : undefined

  return (
    <div
      ref={rootRef}
      data-slot="memory-manager"
      data-memory-enabled={enabled ? "" : undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) relative flex min-w-0 flex-col gap-3",
        className,
      )}
      {...props}
    >
      {/* Toolbar: search, count and capacity. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div
          className={cn(
            "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) relative flex h-8 min-w-48 flex-1 items-center gap-2 ps-2.5 pe-1",
            "has-[input:focus-visible]:shadow-[0_0_0_1px_var(--chatcn-gray-900),0_0_0_4px_var(--chatcn-alpha-300)]",
            "pointer-coarse:h-11",
          )}
        >
          <SearchIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-4 shrink-0" />
          <input
            ref={searchRef}
            type="search"
            aria-label="Search memories"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.stopPropagation()
                setQuery("")
              }
            }}
            placeholder="Search memories, like “pnpm”…"
            disabled={loading}
            className={cn(
              "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) h-full min-w-0 flex-1 bg-transparent outline-none",
              "[&::-webkit-search-cancel-button]:hidden",
            )}
          />
          {query ? (
            <Button
              size="icon-xs"
              aria-label="Clear search"
              onClick={() => {
                setQuery("")
                searchRef.current?.focus()
              }}
            >
              <XIcon />
            </Button>
          ) : null}
        </div>
        {!loading ? (
          <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 items-center gap-3 tabular-nums">
            <span>
              {visible.length} {visible.length === 1 ? "memory" : "memories"}
            </span>
            {percent !== undefined ? (
              <span className="flex items-center gap-2">
                {/* biome-ignore lint/a11y/useSemanticElements: native <meter> cannot be styled consistently across browsers */}
                <span
                  role="meter"
                  aria-label="Memory used"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                  aria-valuetext={`${percent}% full`}
                  className="bg-(color:--chatcn-fill-active) block h-1 w-12 overflow-hidden rounded-full"
                >
                  <span
                    className={cn(
                      "block h-full origin-left rounded-full rtl:origin-right",
                      "ease-(--chatcn-ease-out) transition-transform duration-280 motion-reduce:transition-none",
                      full ? "bg-(color:--chatcn-fg)" : "bg-(color:--chatcn-fg-subtle)",
                    )}
                    style={{ transform: `scaleX(${percent / 100})` }}
                  />
                </span>
                <span className={cn(full && "text-(color:--chatcn-fg)")}>{percent}% full</span>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Notices: off, full, locked. One line each, never stacked into a wall. */}
      {!enabled ? (
        <MemoryNotice
          icon={<MemoryIcon />}
          action={
            onEnable ? (
              <Button size="sm" variant="outline" onClick={onEnable}>
                Turn on
              </Button>
            ) : null
          }
        >
          Memory is off. Saved memories are kept, but new chats don't use or update them.
        </MemoryNotice>
      ) : full ? (
        <MemoryNotice icon={<CircleAlertIcon />}>
          Memory is {percent}% full. Delete memories you no longer need so new ones can be saved.
        </MemoryNotice>
      ) : null}
      {locked ? <MemoryNotice icon={<LockIcon />}>{lockedReason}</MemoryNotice> : null}

      {/* List */}
      {loading ? (
        <MemorySkeleton />
      ) : visible.length === 0 ? (
        (emptyState ?? (
          <div className="flex flex-col items-start gap-1 py-8">
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">Nothing saved yet</p>
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) max-w-md text-pretty">
              As you chat, the assistant saves details worth keeping, like your stack or how you
              like answers. You can also say “remember that…” at any time.
            </p>
          </div>
        ))
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-start gap-1 py-8">
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">No memories match “{q}”</p>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted)">
            Try a shorter word, or{" "}
            <button
              type="button"
              onClick={() => {
                setQuery("")
                searchRef.current?.focus()
              }}
              className="chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg) decoration-(color:--chatcn-border-strong) underline decoration-1 underline-offset-[0.22em]"
            >
              clear the search
            </button>
            .
          </p>
        </div>
      ) : (
        // Memory off steps the list down the gray ramp instead of fading it: still readable.
        <div data-paused={enabled ? undefined : ""} className="group/memories flex flex-col gap-5">
          {groups.map((group) => (
            <section key={group.topic ?? "all"} aria-label={group.topic} className="flex flex-col">
              {group.topic ? (
                <h4 className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-7 items-center gap-1.5 font-medium">
                  {group.topic}
                  <span className="font-normal tabular-nums">{group.items.length}</span>
                </h4>
              ) : null}
              <ul className="divide-(color:--chatcn-border) border-(color:--chatcn-border) flex flex-col divide-y border-t">
                {group.items.map((memory) => (
                  <MemoryRow
                    key={memory.id}
                    memory={memory}
                    query={q}
                    leaving={leaving.has(memory.id)}
                    editing={editing === memory.id}
                    onEdit={!locked && onUpdate ? () => setEditing(memory.id) : undefined}
                    onCancelEdit={() => setEditing(undefined)}
                    onSave={(text) => {
                      onUpdate?.(memory.id, text)
                      setEditing(undefined)
                    }}
                    onDelete={!locked && onDelete ? (el) => remove(memory, el) : undefined}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {/* Delete all */}
      {onDeleteAll && !locked && !loading && visible.length > 1 ? (
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
          {confirmAll ? (
            <DeleteAllConfirm
              count={visible.length}
              onCancel={() => setConfirmAll(false)}
              onConfirm={() => {
                setConfirmAll(false)
                undo.commit()
                onDeleteAll()
              }}
            />
          ) : (
            <Button size="sm" className="-ms-2.5" onClick={() => setConfirmAll(true)}>
              Delete all memories…
            </Button>
          )}
        </div>
      ) : null}

      {/* Undo toast: sticks to the bottom of the scroll area while the window is open. */}
      <div
        aria-live="polite"
        className="pointer-events-none sticky bottom-3 z-10 flex justify-center"
      >
        {undo.pending ? (
          // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics to a toast
          <div
            key={undo.pending.id}
            role="group"
            aria-label="Deleted memory"
            data-slot="memory-undo"
            onPointerEnter={undo.pause}
            onPointerLeave={undo.resume}
            onFocus={undo.pause}
            onBlur={undo.resume}
            className={cn(
              "bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) pointer-events-auto flex items-center gap-3 py-1.5 ps-3.5 pe-1.5",
              "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-200 starting:translate-y-2 starting:opacity-0",
              "motion-reduce:starting:translate-y-0 forced-colors:outline-1 forced-colors:outline-solid",
            )}
          >
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg)">Memory deleted</span>
            <Button
              size="sm"
              variant="subtle"
              onClick={() => {
                const restored = undo.undo()
                if (!restored) return
                window.requestAnimationFrame(() =>
                  rootRef.current
                    ?.querySelector<HTMLElement>(
                      `[data-memory-id="${CSS.escape(restored.id)}"] [data-memory-action]`,
                    )
                    ?.focus({ preventScroll: true }),
                )
              }}
            >
              Undo
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default MemoryManager
