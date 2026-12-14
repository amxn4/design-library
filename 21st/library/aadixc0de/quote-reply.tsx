"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { createPortal } from "react-dom"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-quote-reply")) {
  const style = document.createElement("style")
  style.id = "chatcn-quote-reply"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types and helpers
 * -----------------------------------------------------------------------------------------------*/

export interface ChatcnQuote {
  id: string
  /** The quoted excerpt, whitespace collapsed and capped at `maxLength`. */
  text: string
  /** The message the text came from, for "jump to" links. */
  messageId?: string
  /** How the text was selected. Keyboard quotes appear without animation. */
  source?: "pointer" | "keyboard"
}

/** The text to send to the model: the quote as a Markdown blockquote, then the reply. */
export function withQuote(text: string, quote?: ChatcnQuote | null) {
  if (!quote) return text
  const block = quote.text
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n")
  return `${block}\n\n${text}`
}

/* -------------------------------------------------------------------------------------------------
 * QuoteReplyTrigger
 * -----------------------------------------------------------------------------------------------*/

export interface QuoteReplyTriggerProps extends Omit<React.ComponentProps<"div">, "onCopy"> {
  /** Called with the quote when Reply is chosen. Show a `QuoteReplyChip` and focus the composer. */
  onReply: (quote: ChatcnQuote) => void
  /** Called after the selection is copied. Copy confirms in place. */
  onCopy?: (text: string) => void
  /** Id of the message this text belongs to, carried on the quote. */
  messageId?: string
  /** Show Copy next to Reply. Default true. */
  copy?: boolean
  /** Label of the reply action. Default "Reply". */
  replyLabel?: string
  /** Ignore selections shorter than this. Default 2 characters. */
  minLength?: number
  /** Longest quote kept, in characters. Longer selections end with an ellipsis. Default 1200. */
  maxLength?: number
  disabled?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

interface SelectionToolbarAction {
  id: string
  label: string
  icon?: React.ReactNode
}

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
  ["path", {"d":"M20.25 19v-1.5a5.5 5.5 0 0 0-5.5-5.5h-6"}],
  ["path", {"d":"m9.25 6.5-4.09 4.09a2 2 0 0 0 0 2.82l4.09 4.09"}],
]

const ReplyIcon: Icon = /* @__PURE__ */ createIcon("reply", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M6 3.5h12a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H8.53a1.5 1.5 0 0 0-.94.33l-2.56 2.05A1.25 1.25 0 0 1 3 18.4V6.5a3 3 0 0 1 3-3"}],
]

const MessageSquareIcon: Icon = /* @__PURE__ */ createIcon("message-square", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l7.88-7.89a2.5 2.5 0 0 1 3.54 0 2.5 2.5 0 0 1 0 3.54l-7.89 7.88a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m11.49 8.98 3.53 3.53"}],
  ["path", {"d":"M13.5 20.75h7"}],
]

const PenLineIcon: Icon = /* @__PURE__ */ createIcon("pen-line", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M9.34 9.04a2.75 2.75 0 1 1 4.04 3.09L12 13.5"}],
  ["path", {"d":"M12 16.75h.01"}],
]

const CircleHelpIcon: Icon = /* @__PURE__ */ createIcon("circle-help", iconNode5)

const DEFAULT_ACTIONS: SelectionToolbarAction[] = [
  { id: "ask", label: "Ask", icon: <MessageSquareIcon /> },
  { id: "rewrite", label: "Rewrite", icon: <PenLineIcon /> },
  { id: "explain", label: "Explain", icon: <CircleHelpIcon /> },
  { id: "copy", label: "Copy", icon: <CopyIcon /> },
]

interface ChatcnCanvasSelection {
  /** The selected text, trimmed. */
  text: string
  /** A copy of the selected range. Survives focus moving into a toolbar. */
  range: Range
  /** Viewport rect around the whole selection. Updates on scroll and resize. */
  rect: DOMRect
  /** How the selection was made. Keyboard selections show without animation. */
  source: "pointer" | "keyboard"
}

interface SelectionToolbarProps {
  /** The element whose text selections get the toolbar. */
  target: React.RefObject<HTMLElement | null>
  /**
   * Actions in order. Defaults to Ask, Rewrite, Explain and Copy. `ask` opens a question field
   * when `onAsk` is set; `copy` copies the selection and confirms in place.
   */
  actions?: SelectionToolbarAction[]
  /** Any action except `ask` with `onAsk` set. The toolbar closes afterwards, except for Copy. */
  onAction?: (action: string, selection: ChatcnCanvasSelection) => void
  /** Called with the question typed into the Ask field. */
  onAsk?: (question: string, selection: ChatcnCanvasSelection) => void
  askPlaceholder?: string
  disabled?: boolean
  /** Ignore selections shorter than this. Defaults to 2 characters. */
  minLength?: number
  className?: string
}

interface UseChatcnCanvasSelectionOptions {
  enabled?: boolean
  /** Ignore selections shorter than this many characters. Defaults to 1. */
  minLength?: number
}

interface UseChatcnCanvasSelectionResult {
  selection: ChatcnCanvasSelection | null
  /** Hide until the selection changes, for example after Esc. */
  dismiss: () => void
  /**
   * Hold the current selection while focus is elsewhere, for example in an Ask field, which
   * would otherwise collapse it.
   */
  setFrozen: (frozen: boolean) => void
  /** Put the held range back into the document and focus the target. */
  restore: () => void
}

const rangeKey = (r: Range) =>
  `${r.startOffset}:${r.endOffset}:${r.toString().length}:${r.startContainer.textContent?.length ?? 0}`

/**
 * Tracks a non-empty text selection inside `ref`. Pointer selections report once the button is
 * released, so nothing chases the cursor mid-drag; keyboard selections (Shift plus arrows)
 * report on every change, flagged `keyboard` so the UI can skip animation.
 */
function useChatcnCanvasSelection(
  ref: React.RefObject<HTMLElement | null>,
  { enabled = true, minLength = 1 }: UseChatcnCanvasSelectionOptions = {},
): UseChatcnCanvasSelectionResult {
  const [selection, setSelection] = React.useState<ChatcnCanvasSelection | null>(null)
  const source = React.useRef<"pointer" | "keyboard">("pointer")
  const pointerDown = React.useRef(false)
  const frozen = React.useRef(false)
  const dismissedKey = React.useRef<string | null>(null)
  const current = React.useRef<ChatcnCanvasSelection | null>(null)
  current.current = selection

  React.useEffect(() => {
    if (!enabled) {
      setSelection(null)
      return
    }
    const read = () => {
      if (frozen.current) return
      const target = ref.current
      const sel = document.getSelection()
      if (!target || !sel || sel.rangeCount === 0 || sel.isCollapsed) return setSelection(null)
      const range = sel.getRangeAt(0)
      if (!target.contains(range.commonAncestorContainer)) return setSelection(null)
      const text = sel.toString().trim()
      if (text.length < minLength) return setSelection(null)
      const key = rangeKey(range)
      if (dismissedKey.current === key) return
      dismissedKey.current = null
      setSelection({
        text,
        range: range.cloneRange(),
        rect: range.getBoundingClientRect(),
        source: source.current,
      })
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = ref.current
      if (!target || !(event.target instanceof Node) || !target.contains(event.target)) return
      pointerDown.current = true
      source.current = "pointer"
      if (!frozen.current) setSelection(null)
    }
    const onPointerUp = () => {
      if (!pointerDown.current) return
      pointerDown.current = false
      // The selection settles after pointerup in some browsers.
      requestAnimationFrame(read)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof Node && ref.current?.contains(event.target))
        source.current = "keyboard"
    }
    const onSelectionChange = () => {
      if (pointerDown.current) return
      read()
    }
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const sel = current.current
        if (sel) setSelection({ ...sel, rect: sel.range.getBoundingClientRect() })
      })
    }

    document.addEventListener("pointerdown", onPointerDown, true)
    document.addEventListener("pointerup", onPointerUp, true)
    document.addEventListener("keydown", onKeyDown, true)
    document.addEventListener("selectionchange", onSelectionChange)
    window.addEventListener("scroll", onScroll, { capture: true, passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true)
      document.removeEventListener("pointerup", onPointerUp, true)
      document.removeEventListener("keydown", onKeyDown, true)
      document.removeEventListener("selectionchange", onSelectionChange)
      window.removeEventListener("scroll", onScroll, { capture: true })
      window.removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [ref, enabled, minLength])

  const dismiss = React.useCallback(() => {
    const sel = current.current
    if (sel) dismissedKey.current = rangeKey(sel.range)
    frozen.current = false
    setSelection(null)
  }, [])

  const setFrozen = React.useCallback((value: boolean) => {
    frozen.current = value
  }, [])

  const restore = React.useCallback(() => {
    const sel = current.current
    frozen.current = false
    if (!sel) return
    const target = ref.current
    target?.focus({ preventScroll: true })
    const docSel = document.getSelection()
    docSel?.removeAllRanges()
    docSel?.addRange(sel.range)
  }, [ref])

  return { selection, dismiss, setFrozen, restore }
}

type Phase = "enter" | "idle" | "exit"

const GAP = 8

const EDGE = 8

/* -------------------------------------------------------------------------------------------------
 * Highlight
 *
 * While the Ask field has focus the real selection is gone, so the range is painted with the CSS
 * Custom Highlight API instead. Browsers without it simply show no highlight.
 * -----------------------------------------------------------------------------------------------*/

const HIGHLIGHT = "chatcn-selection"

function paintHighlight(range: Range | null) {
  const registry = (globalThis.CSS as unknown as { highlights?: Map<string, unknown> } | undefined)
    ?.highlights
  const HighlightCtor = (globalThis as unknown as { Highlight?: new (r: Range) => unknown })
    .Highlight
  if (!registry || !HighlightCtor) return
  if (range) registry.set(HIGHLIGHT, new HighlightCtor(range))
  else registry.delete(HIGHLIGHT)
}

const highlightCss = `::highlight(${HIGHLIGHT}) { background-color: var(--chatcn-alpha-300); color: inherit; }`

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

const iconNode6: IconNode = [
  ["path", {"d":"m18.5 11.5-4.73-4.73a2.5 2.5 0 0 0-3.54 0L5.5 11.5"}],
  ["path", {"d":"M12 19v-9"}],
]

export const ArrowUpIcon: Icon = /* @__PURE__ */ createIcon("arrow-up", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode7)

/* -------------------------------------------------------------------------------------------------
 * SelectionToolbar
 * -----------------------------------------------------------------------------------------------*/

/**
 * A floating toolbar over selected text: Ask, Rewrite, Explain and Copy. A pointer selection
 * brings it in over 150 ms (opacity and 4 px toward the text); a keyboard selection shows it
 * instantly, and it follows Shift plus arrow keys without animating. Tab moves into it, Esc
 * hands focus and the selection back to the text.
 */
function SelectionToolbar({
  target,
  actions = DEFAULT_ACTIONS,
  onAction,
  onAsk,
  askPlaceholder = "Ask about this…",
  disabled = false,
  minLength = 2,
  className,
}: SelectionToolbarProps) {
  const { selection, dismiss, setFrozen, restore } = useChatcnCanvasSelection(target, {
    enabled: !disabled,
    minLength,
  })
  const [shown, setShown] = React.useState<ChatcnCanvasSelection | null>(null)
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [asking, setAsking] = React.useState(false)
  const [question, setQuestion] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [pos, setPos] = React.useState<{ top: number; left: number; side: "top" | "bottom" }>()
  const [mounted, setMounted] = React.useState(false)
  const barRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const instant = React.useRef(false)
  const shownRef = React.useRef(shown)
  shownRef.current = shown

  React.useEffect(() => setMounted(true), [])

  // Show, follow and hide. Entering animates only for pointer selections.
  React.useEffect(() => {
    if (selection) {
      const appearing = !shownRef.current
      setShown(selection)
      if (!appearing) return setPhase("idle")
      if (selection.source === "keyboard") return setPhase("idle")
      setPhase("enter")
      let inner = 0
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setPhase("idle"))
      })
      return () => {
        cancelAnimationFrame(outer)
        cancelAnimationFrame(inner)
      }
    }
    if (!shownRef.current || asking) return
    if (instant.current) {
      instant.current = false
      setShown(null)
      setPhase("idle")
      return
    }
    setPhase("exit")
    const id = window.setTimeout(() => {
      setShown(null)
      setPhase("idle")
    }, 110)
    return () => window.clearTimeout(id)
  }, [selection, asking])

  // Measure and place: above the selection, centered, flipped below when there is no room.
  React.useLayoutEffect(() => {
    const bar = barRef.current
    if (!shown || !bar) return
    const { width, height } = bar.getBoundingClientRect()
    const r = shown.rect
    const side = r.top - height - GAP < EDGE ? "bottom" : "top"
    const top = side === "top" ? r.top - height - GAP : r.bottom + GAP
    const left = Math.min(
      Math.max(EDGE, r.left + r.width / 2 - width / 2),
      window.innerWidth - width - EDGE,
    )
    setPos({ top, left, side })
  }, [shown, asking])

  React.useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copied])

  React.useEffect(() => {
    paintHighlight(asking && shown ? shown.range : null)
    if (asking) inputRef.current?.focus({ preventScroll: true })
    return () => paintHighlight(null)
  }, [asking, shown])

  // Tab from the text moves into the toolbar, which works as a single tab stop.
  React.useEffect(() => {
    const el = target.current
    if (!el || !shown || asking) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey)
        return
      const first = barRef.current?.querySelector<HTMLElement>("button")
      if (!first) return
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
    el.addEventListener("keydown", onKey)
    return () => el.removeEventListener("keydown", onKey)
  }, [target, shown, asking])

  const close = (viaKeyboard: boolean) => {
    instant.current = viaKeyboard
    setAsking(false)
    setQuestion("")
    dismiss()
  }

  const backToText = () => {
    instant.current = true
    setAsking(false)
    setQuestion("")
    dismiss()
    restore()
  }

  const run = (action: SelectionToolbarAction, event: React.MouseEvent) => {
    if (!shown) return
    const keyboard = event.detail === 0
    if (action.id === "ask" && onAsk) {
      setFrozen(true)
      setAsking(true)
      return
    }
    if (action.id === "copy") {
      void navigator.clipboard?.writeText(shown.text).then(() => setCopied(true))
      onAction?.("copy", shown)
      return
    }
    onAction?.(action.id, shown)
    close(keyboard)
  }

  const submit = () => {
    const q = question.trim()
    if (!q || !shown) return
    onAsk?.(q, shown)
    setFrozen(false)
    close(true)
  }

  if (!mounted || !shown) return null

  const offsetIn = pos?.side === "bottom" ? "-translate-y-1" : "translate-y-1"

  return createPortal(
    <>
      <style href="chatcn-selection-toolbar" precedence="default">
        {highlightCss}
      </style>
      <div
        ref={barRef}
        role="toolbar"
        aria-label="Selection actions"
        aria-orientation="horizontal"
        data-slot="selection-toolbar"
        data-side={pos?.side}
        data-phase={phase}
        data-source={shown.source}
        onMouseDown={(event) => {
          // Keep the text selection alive while clicking buttons.
          if (!(event.target instanceof HTMLInputElement)) event.preventDefault()
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault()
            event.stopPropagation()
            backToText()
            return
          }
          if (asking) return
          const buttons = Array.from(barRef.current?.querySelectorAll<HTMLElement>("button") ?? [])
          const i = buttons.indexOf(document.activeElement as HTMLElement)
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
          const step: Record<string, number> = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }
          if (event.key in step) {
            event.preventDefault()
            buttons[(i + (step[event.key] as number) + buttons.length) % buttons.length]?.focus()
          } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault()
            buttons[event.key === "Home" ? 0 : buttons.length - 1]?.focus()
          } else if (event.key === "Tab") {
            event.preventDefault()
            backToText()
          }
        }}
        style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
        className={cn(
          "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) fixed z-50 flex items-center gap-0.5 p-1",
          "forced-colors:outline-1 forced-colors:outline-solid",
          "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-150 motion-reduce:translate-none",
          phase === "enter" && cn("opacity-0", offsetIn),
          phase === "exit" && "opacity-0 duration-110",
          shown.source === "keyboard" && phase !== "exit" && "transition-none",
          !pos && "invisible",
          className,
        )}
      >
        {asking ? (
          <form
            className="flex w-80 max-w-[calc(100vw-2rem)] items-center gap-1 ps-2"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <MessageSquareIcon
              aria-hidden="true"
              className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0"
            />
            <input
              ref={inputRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                // Enter during IME composition picks a candidate; it never sends.
                if (event.key === "Enter" && event.nativeEvent.isComposing) event.preventDefault()
              }}
              placeholder={askPlaceholder}
              aria-label="Ask about the selected text"
              className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) h-7 min-w-0 flex-1 bg-transparent outline-none"
            />
            <Button
              type="submit"
              size="icon-sm"
              variant="solid"
              aria-label="Ask"
              disabled={!question.trim()}
              className="pointer-coarse:size-11"
            >
              <ArrowUpIcon />
            </Button>
          </form>
        ) : (
          actions.map((action, i) => {
            const isCopy = action.id === "copy"
            return (
              <React.Fragment key={action.id}>
                {isCopy && i > 0 ? (
                  <span aria-hidden="true" className="bg-(color:--chatcn-border) mx-0.5 h-4 w-px shrink-0" />
                ) : null}
                <button
                  type="button"
                  tabIndex={i === 0 ? 0 : -1}
                  onClick={(event) => run(action, event)}
                  aria-label={isCopy && copied ? "Copied" : undefined}
                  className={cn(
                    "chatcn-focus rounded-(--chatcn-radius-md) inline-flex h-7 shrink-0 items-center gap-1.5 px-2 select-none",
                    "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) font-medium",
                    "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100",
                    "pointer-coarse:h-11 [&_svg]:size-3.5 [&_svg]:shrink-0",
                  )}
                >
                  {isCopy ? (
                    <span className="relative grid size-3.5 place-items-center" aria-hidden="true">
                      <CopyIcon
                        className={cn(
                          "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                          copied ? "scale-75 opacity-0 blur-[2px]" : "opacity-100",
                        )}
                      />
                      <CheckIcon
                        className={cn(
                          "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                          copied ? "opacity-100" : "scale-75 opacity-0 blur-[2px]",
                        )}
                      />
                    </span>
                  ) : (
                    <span aria-hidden="true" className="grid">
                      {action.icon}
                    </span>
                  )}
                  {action.label}
                </button>
              </React.Fragment>
            )
          })
        )}
        <span aria-live="polite" className="sr-only">
          {copied
            ? "Copied"
            : shown.source === "keyboard" && !asking
              ? "Text selected. Press Tab for actions."
              : ""}
        </span>
      </div>
    </>,
    document.body,
  )
}

let counter = 0

/** Builds a quote from raw selected text: trims, collapses runs of whitespace, caps the length. */
export function createQuote(
  text: string,
  {
    messageId,
    maxLength = 1200,
    source,
  }: Partial<Omit<ChatcnQuote, "text" | "id">> & {
    maxLength?: number
  } = {},
): ChatcnQuote {
  const flat = text
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim()
  const capped = flat.length > maxLength ? `${flat.slice(0, maxLength - 1).trimEnd()}…` : flat
  counter += 1
  return { id: `quote-${counter}`, text: capped, messageId, source }
}

/**
 * Wrap an assistant message. Selecting text inside it brings up a small Reply and Copy toolbar
 * over the selection: animated in for a pointer selection, instant for a keyboard one (Shift and
 * the arrow keys with caret browsing, or a screen reader's selection). Tab moves into the
 * toolbar, the arrow keys move between actions, Esc returns to the text.
 */
export function QuoteReplyTrigger({
  onReply,
  onCopy,
  messageId,
  copy = true,
  replyLabel = "Reply",
  minLength = 2,
  maxLength = 1200,
  disabled = false,
  className,
  children,
  ...props
}: QuoteReplyTriggerProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const actions = React.useMemo<SelectionToolbarAction[]>(
    () => [
      { id: "reply", label: replyLabel, icon: <ReplyIcon /> },
      ...(copy ? [{ id: "copy", label: "Copy", icon: <CopyIcon /> }] : []),
    ],
    [copy, replyLabel],
  )

  return (
    <div ref={ref} data-slot="quote-reply-trigger" className={cn("min-w-0", className)} {...props}>
      {children}
      <SelectionToolbar
        target={ref}
        actions={actions}
        disabled={disabled}
        minLength={minLength}
        onAction={(id, selection) => {
          if (id === "copy") return onCopy?.(selection.text)
          if (id !== "reply") return
          onReply(createQuote(selection.text, { messageId, maxLength, source: selection.source }))
          // The quote now lives in the composer; drop the highlight so it does not linger.
          document.getSelection()?.removeAllRanges()
        }}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * QuoteReplyChip
 * -----------------------------------------------------------------------------------------------*/

export interface QuoteReplyChipProps extends Omit<React.ComponentProps<"div">, "children"> {
  quote: ChatcnQuote | string
  /** Shows the remove button. Backspace in an empty composer is a good second way to call it. */
  onRemove?: () => void
  /** Lines shown before Show more. Default 2. */
  lines?: 1 | 2 | 3
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
}

const iconNode8: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode9)

/**
 * The quote above the composer, in the composer's header. The excerpt is clamped to two lines
 * with a toggle when it runs longer, and a remove button at the end. Put it in
 * `PromptInputHeader` with 8 px padding so its 8 px radius sits concentric in the 16 px card.
 */
export function QuoteReplyChip({
  quote,
  onRemove,
  lines = 2,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  className,
  ...props
}: QuoteReplyChipProps) {
  const text = typeof quote === "string" ? quote : quote.text
  const source = typeof quote === "string" ? undefined : quote.source
  const [inner, setInner] = React.useState(defaultExpanded)
  const expanded = expandedProp ?? inner
  const setExpanded = (next: boolean) => {
    if (expandedProp === undefined) setInner(next)
    onExpandedChange?.(next)
  }
  const textRef = React.useRef<HTMLParagraphElement>(null)
  const [overflows, setOverflows] = React.useState(false)
  const textId = React.useId()

  React.useLayoutEffect(() => {
    const el = textRef.current
    if (!el) return
    const measure = () => {
      if (expanded) return
      setOverflows(el.scrollHeight > el.clientHeight + 1)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [text, expanded])

  const clamp = lines === 1 ? "line-clamp-1" : lines === 3 ? "line-clamp-3" : "line-clamp-2"

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would bring form semantics to a chip
    <div
      role="group"
      aria-label="Replying to"
      data-slot="quote-reply-chip"
      data-expanded={expanded ? "" : undefined}
      className={cn(
        "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex w-full min-w-0 items-start gap-2 py-1 ps-2.5 pe-1",
        // Pointer replies ease in; keyboard ones appear at once.
        source !== "keyboard" &&
          "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-150 starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="text-(color:--chatcn-fg-subtle) flex h-6 shrink-0 items-center">
        <ReplyIcon className="size-3.5 rtl:-scale-x-100" />
      </span>
      <p
        ref={textRef}
        id={textId}
        className={cn(
          "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) min-w-0 flex-1 py-0.5 break-words whitespace-pre-line",
          expanded ? "chatcn-scroll max-h-40 overflow-y-auto pe-1" : clamp,
        )}
      >
        {text}
      </p>
      <span className="flex shrink-0 items-center">
        {overflows || expanded ? (
          <Button
            size="icon-xs"
            aria-label={expanded ? "Show less of the quote" : "Show the whole quote"}
            aria-expanded={expanded}
            aria-controls={textId}
            onClick={() => setExpanded(!expanded)}
            className="text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']"
          >
            <ChevronDownIcon
              className={cn(
                "ease-(--chatcn-ease-out) transition-transform duration-150",
                expanded && "rotate-180",
              )}
            />
          </Button>
        ) : null}
        {onRemove ? (
          <Button
            size="icon-xs"
            aria-label="Remove quote"
            onClick={onRemove}
            className="text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']"
          >
            <XIcon />
          </Button>
        ) : null}
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * QuoteReplyBlock
 * -----------------------------------------------------------------------------------------------*/

export interface QuoteReplyBlockProps extends Omit<React.ComponentProps<"div">, "children" | "onSelect"> {
  quote: ChatcnQuote | string
  /** Makes the block a button that jumps to the quoted message. */
  onSelect?: (quote: ChatcnQuote | string) => void
  /** Lines shown. The full text stays readable to screen readers. Default 2. */
  lines?: 1 | 2 | 3
}

/**
 * The quote on a sent message: one quiet line or two above the text, in the next gray step down,
 * aligned with the message (end for user bubbles). Pass `onSelect` to jump to the source.
 */
export function QuoteReplyBlock({
  quote,
  onSelect,
  lines = 2,
  className,
  ...props
}: QuoteReplyBlockProps) {
  const text = typeof quote === "string" ? quote : quote.text
  const clamp = lines === 1 ? "line-clamp-1" : lines === 3 ? "line-clamp-3" : "line-clamp-2"
  const body = (
    <>
      <span aria-hidden="true" className="flex h-5 shrink-0 items-center">
        <ReplyIcon className="size-3.5 rtl:-scale-x-100" />
      </span>
      <span className="sr-only">Replying to: </span>
      <span className={cn("min-w-0 text-start break-words whitespace-pre-line", clamp)}>
        {text}
      </span>
    </>
  )
  const base = cn(
    "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) flex max-w-[80%] min-w-0 items-start gap-1.5",
    className,
  )

  if (onSelect)
    return (
      <div data-slot="quote-reply-block" className={base} {...props}>
        <button
          type="button"
          onClick={() => onSelect(quote)}
          aria-label={`Jump to quoted message: ${text}`}
          className={cn(
            "chatcn-focus rounded-(--chatcn-radius-xs) flex min-w-0 items-start gap-1.5 text-start",
            "hover:text-(color:--chatcn-fg-muted) transition-colors duration-150",
          )}
        >
          {body}
        </button>
      </div>
    )

  return (
    <div data-slot="quote-reply-block" className={base} {...props}>
      {body}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Namespace
 * -----------------------------------------------------------------------------------------------*/

/** The three pieces under one name: `QuoteReply.Trigger`, `QuoteReply.Chip`, `QuoteReply.Block`. */
export const QuoteReply = {
  Trigger: QuoteReplyTrigger,
  Chip: QuoteReplyChip,
  Block: QuoteReplyBlock,
}

export default QuoteReply
