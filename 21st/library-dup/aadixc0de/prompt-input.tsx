"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-prompt-input")) {
  const style = document.createElement("style")
  style.id = "chatcn-prompt-input"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types and context
 * -----------------------------------------------------------------------------------------------*/

export type PromptInputStatus = "idle" | "submitting" | "streaming"

export type PromptInputVariant = "default" | "floating" | "minimal" | "hero"

type SubmitOn = "enter" | "mod-enter" | "auto"

export interface PromptInputContextValue {
  value: string
  setValue: (value: string) => void
  submit: () => void
  stop: () => void
  status: PromptInputStatus
  disabled: boolean
  /** Nothing to send: no text and no `hasContent`. */
  empty: boolean
  variant: PromptInputVariant
  submitOn: SubmitOn
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  openFilePicker: () => void
  /** False when no `onFiles` handler is set. */
  acceptsFiles: boolean
  handlePaste: (event: React.ClipboardEvent<HTMLTextAreaElement>) => void
}

const PromptInputContext = React.createContext<PromptInputContextValue | null>(null)

/** Reads the composer state from inside a `PromptInput`, for custom tools and actions. */
export function usePromptInput() {
  const context = React.useContext(PromptInputContext)
  if (!context) throw new Error("usePromptInput must be used inside <PromptInput>.")
  return context
}

/**
 * Leading group: attach, tools menu, mode chips. It never gets narrower than its controls (mode
 * chips fold to their icons first), so in a tight composer the model name truncates instead of
 * sliding under the chips.
 */
export function PromptInputTools({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tools"
      className={cn("flex min-w-fit flex-1 items-center gap-1", className)}
      {...props}
    />
  )
}

/** The row under the text. Put `PromptInputTools` first and `PromptInputActions` last. */
export function PromptInputToolbar({ className, ...props }: React.ComponentProps<"div">) {
  const { variant } = usePromptInput()
  return (
    <div
      data-slot="prompt-input-toolbar"
      className={cn(
        "flex min-w-0 items-center gap-1",
        variant === "hero" ? "p-3 pt-1" : "p-2 pt-1",
        className,
      )}
      {...props}
    />
  )
}

export interface PromptInputTextareaProps
  extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue"> {}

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

/**
 * Which edges of a scrolled textarea hide text. Read on scroll, on value changes and on resize;
 * the attributes only change when an edge flips, so typing never re-renders for it.
 */
function useScrollEdges(ref: React.RefObject<HTMLTextAreaElement | null>, value: string) {
  const [edges, setEdges] = React.useState({ top: false, bottom: false })
  const update = React.useCallback(() => {
    const el = ref.current
    if (!el) return
    const top = el.scrollTop > 1
    const bottom = el.scrollHeight - el.clientHeight - el.scrollTop > 1
    setEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }))
  }, [ref])
  React.useLayoutEffect(update, [update, value])
  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, update])
  return { ...edges, update }
}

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

/* -------------------------------------------------------------------------------------------------
 * Textarea
 * -----------------------------------------------------------------------------------------------*/

const textareaVariant: Record<PromptInputVariant, string> = {
  default: "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] min-h-12 px-4 pt-3.5 pb-1.5",
  floating: "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] min-h-12 px-4 pt-3.5 pb-1.5",
  minimal: "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] min-h-9 flex-1 px-2.5 py-1.5",
  hero: "text-[1.125rem]/[1.625rem] tracking-[-0.015em] min-h-24 px-5 pt-5 pb-2 tracking-[-0.005em]",
}

/**
 * Grows with its content up to 40% of the viewport, then scrolls. On touch screens the type is
 * at least 16 px so iOS never zooms in on focus.
 */
export function PromptInputTextarea({
  className,
  placeholder = "Ask anything…",
  onChange,
  onKeyDown,
  onPaste,
  onScroll,
  onCompositionStart,
  onCompositionEnd,
  ref,
  ...props
}: PromptInputTextareaProps) {
  const {
    value,
    setValue,
    submit,
    stop,
    status,
    disabled,
    variant,
    submitOn,
    textareaRef,
    handlePaste,
  } = usePromptInput()
  useChatcnAutoResize(textareaRef, { value })
  const edges = useScrollEdges(textareaRef, value)
  const ime = useChatcnImeSubmit({
    onSubmit: () => {
      if (status === "idle") submit()
    },
    onStop: stop,
    streaming: status === "streaming",
    submitOn,
    disabled,
  })

  const setRefs = (node: HTMLTextAreaElement | null) => {
    textareaRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) ref.current = node
  }

  return (
    <textarea
      ref={setRefs}
      data-slot="prompt-input-textarea"
      name="message"
      rows={1}
      aria-label={props["aria-label"] ?? "Message"}
      autoComplete="off"
      placeholder={placeholder}
      disabled={disabled}
      value={value}
      onChange={(event) => {
        onChange?.(event)
        setValue(event.target.value)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        ime.onKeyDown(event)
      }}
      onPaste={(event) => {
        onPaste?.(event)
        if (!event.defaultPrevented) handlePaste(event)
      }}
      onScroll={(event) => {
        onScroll?.(event)
        edges.update()
      }}
      data-fade-top={edges.top ? "" : undefined}
      data-fade-bottom={edges.bottom ? "" : undefined}
      onCompositionStart={(event) => {
        onCompositionStart?.(event)
        ime.onCompositionStart()
      }}
      onCompositionEnd={(event) => {
        onCompositionEnd?.(event)
        ime.onCompositionEnd()
      }}
      className={cn(
        "text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) block w-full resize-none bg-transparent outline-none",
        "chatcn-scroll field-sizing-content max-h-[40vh] overflow-y-auto [overflow-wrap:anywhere]",
        // Past the 40vh cap, the line cut by an edge fades out instead of ending mid-glyph.
        "data-[fade-bottom]:[--chatcn-fade-bottom:20px] data-[fade-top]:[--chatcn-fade-top:20px]",
        "[mask-image:linear-gradient(to_bottom,transparent,#000_var(--chatcn-fade-top,0px),#000_calc(100%-var(--chatcn-fade-bottom,0px)),transparent)]",
        "pointer-coarse:text-[1rem]/[1.5rem] pointer-coarse:tracking-[-0.01em] disabled:cursor-not-allowed disabled:opacity-60",
        textareaVariant[variant],
        className,
      )}
      {...props}
    />
  )
}

type SendButtonStatus = "idle" | "submitting" | "streaming"

interface SendButtonProps extends Omit<React.ComponentProps<"button">, "children"> {
  /**
   * - `idle`: Send. Disabled only when `empty`.
   * - `submitting`: a spinner while the request is on its way (or files are still uploading).
   * - `streaming`: Stop. Clicking calls `onStop`.
   */
  status?: SendButtonStatus
  /** Nothing to send. The one reason Send is ever disabled. */
  empty?: boolean
  onStop?: () => void
  shape?: "round" | "square"
  /** 28, 32 or 36 px. Touch screens get a 44 px hit area either way. */
  size?: "sm" | "md" | "lg"
  /** Accessible names. Defaults: Send message, Stop generating, Sending. */
  labels?: { send?: string; stop?: string; submitting?: string }
}

const sizes = {
  sm: { box: "size-7", icon: "size-3.5", square: "size-2" },
  md: { box: "size-8", icon: "size-4", square: "size-2.5" },
  lg: { box: "size-9", icon: "size-4", square: "size-2.5" },
}

// Each glyph is its own layer; state changes crossfade them with a 2 px blur so the button reads
// as one object changing, never as a swap. Same footprint, so nothing around it moves.
const layer = cn(
  "pointer-events-none absolute grid place-items-center",
  "ease-(--chatcn-ease-out) transition-[opacity,scale,translate,filter] duration-150",
  "motion-reduce:translate-none! motion-reduce:scale-none! motion-reduce:blur-none!",
)

const shown = "opacity-100 blur-0 scale-100 translate-y-0"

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
  ["path", {"d":"m18.5 11.5-4.73-4.73a2.5 2.5 0 0 0-3.54 0L5.5 11.5"}],
  ["path", {"d":"M12 19v-9"}],
]

const ArrowUpIcon: Icon = /* @__PURE__ */ createIcon("arrow-up", iconNode)

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="spinner"
      className={cn("chatcn-spin size-3.5 shrink-0", className)}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path
        d="M8 1.75A6.25 6.25 0 0 1 14.25 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Send that becomes Stop in the same footprint. The arrow lifts away with the message and blurs
 * out while the kit's signature mark settles in: the same rounded square as the streaming caret,
 * so the thing that is writing is the thing you press to stop it. When the turn ends the next
 * arrow rises in from below, never back down from where the last one left. Escape in the composer
 * does the same as clicking Stop.
 */
function SendButton({
  status = "idle",
  empty = false,
  onStop,
  shape = "round",
  size = "md",
  labels,
  type = "submit",
  className,
  onClick,
  disabled,
  ...props
}: SendButtonProps) {
  const s = sizes[size]
  const streaming = status === "streaming"
  const submitting = status === "submitting"
  const inactive = !streaming && !submitting && empty

  // Count returns to idle. The arrow layer remounts on each one, so its @starting-style places the
  // fresh arrow below the centre and it rises into place: the old one left upward with the message.
  const [seen, setSeen] = React.useState(status)
  const [returns, setReturns] = React.useState(0)
  if (seen !== status) {
    setSeen(status)
    if (status === "idle") setReturns((n) => n + 1)
  }

  const label = streaming
    ? (labels?.stop ?? "Stop generating")
    : submitting
      ? (labels?.submitting ?? "Sending")
      : (labels?.send ?? "Send message")

  return (
    <button
      type={streaming ? "button" : type}
      aria-label={label}
      aria-keyshortcuts={streaming ? "Escape" : "Enter"}
      // Empty stays focusable (aria-disabled, not disabled): after Stop the input is often empty,
      // and a disabled button would drop keyboard focus onto the page.
      aria-disabled={submitting || inactive || undefined}
      disabled={disabled}
      data-slot="send-button"
      data-send-state={status}
      data-empty={inactive ? "" : undefined}
      onClick={(event) => {
        if (submitting || inactive) {
          event.preventDefault()
          return
        }
        if (streaming) {
          event.preventDefault()
          onStop?.()
        }
        onClick?.(event)
      }}
      className={cn(
        "chatcn-focus relative grid shrink-0 place-items-center select-none",
        "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150",
        "active:scale-(--chatcn-press-scale-icon) active:duration-100",
        "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover)",
        "data-[empty]:bg-(color:--chatcn-fill-active) data-[empty]:text-(color:--chatcn-fg-faint) data-[empty]:hover:bg-(color:--chatcn-fill-active) data-[empty]:active:scale-100",
        "disabled:cursor-default disabled:opacity-50 aria-disabled:cursor-default data-[send-state=submitting]:cursor-progress",
        // 44 px hit area on touch without changing the visual size.
        "after:absolute after:-inset-1.5 after:content-[''] pointer-fine:after:hidden",
        "forced-colors:border forced-colors:border-[ButtonText]",
        s.box,
        shape === "round" ? "rounded-full" : "rounded-(--chatcn-radius-md)",
        className,
      )}
      {...props}
    >
      <span
        key={returns}
        aria-hidden="true"
        data-send-layer="arrow"
        className={cn(
          layer,
          streaming || submitting ? "-translate-y-1 scale-90 opacity-0 blur-[2px]" : shown,
          returns > 0 &&
            "starting:translate-y-1 starting:scale-90 starting:opacity-0 starting:blur-[2px]",
        )}
      >
        <ArrowUpIcon strokeWidth={2} className={s.icon} />
      </span>
      <span
        aria-hidden="true"
        className={cn(layer, submitting ? shown : "scale-75 opacity-0 blur-[2px]")}
      >
        {submitting ? <Spinner className={s.icon} /> : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(layer, streaming ? shown : "scale-50 opacity-0 blur-[2px]")}
      >
        {/* 22% corners: the streaming caret's ratio (0.12em on 0.55em), at every size. */}
        <span className={cn("rounded-[22%] bg-current", s.square)} />
      </span>
    </button>
  )
}

/** The send button, wired to the composer: disabled while empty, Stop while streaming. */
export function PromptInputSubmit(props: Omit<SendButtonProps, "status" | "empty" | "onStop">) {
  const { status, empty, stop, disabled, variant } = usePromptInput()
  return (
    <SendButton
      status={status}
      empty={empty}
      onStop={stop}
      disabled={disabled}
      size={variant === "hero" ? "lg" : "md"}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Slots
 * -----------------------------------------------------------------------------------------------*/

function hasChildren(children: React.ReactNode) {
  return React.Children.toArray(children).length > 0
}

/**
 * Header, attachments and toolbar share one inset, so chips, cards and toolbar buttons line up on
 * the same edge, and 8 px chips sit concentric inside the 16 px frame.
 */
function slotInset(variant: PromptInputVariant) {
  return variant === "hero" ? "px-3 pt-3" : "px-2 pt-2"
}

/** Slot above the text for context chips: files, a selection, a URL. Renders nothing while empty. */
export function PromptInputHeader({ className, children, ...props }: React.ComponentProps<"div">) {
  const { variant } = usePromptInput()
  if (!hasChildren(children)) return null
  return (
    <div
      data-slot="prompt-input-header"
      className={cn("flex min-w-0 items-center gap-1", slotInset(variant), className)}
      {...props}
    >
      {children}
    </div>
  )
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

/* -------------------------------------------------------------------------------------------------
 * Controls
 * -----------------------------------------------------------------------------------------------*/

export interface PromptInputButtonProps extends ButtonProps {
  /** Accessible name and tooltip for icon-only buttons. */
  tooltip?: string
  /** Shortcut shown in the tooltip, for example `⌘U`. */
  shortcut?: string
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
const sizes2: Record<ButtonSize, string> = {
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
  return cn(base, variants[variant], sizes2[size])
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

/** A quiet toolbar button. Icon-only by default; pass text children for a labelled one. */
export function PromptInputButton({
  tooltip,
  shortcut,
  size = "icon-md",
  variant = "ghost",
  className,
  ...props
}: PromptInputButtonProps) {
  const button = (
    <Button
      data-slot="prompt-input-button"
      aria-label={props["aria-label"] ?? tooltip}
      size={size}
      variant={variant}
      className={cn(
        size.startsWith("icon") ? "pointer-coarse:size-11" : "pointer-coarse:h-11",
        className,
      )}
      {...props}
    />
  )
  return tooltip ? (
    <Tooltip content={tooltip} shortcut={shortcut}>
      {button}
    </Tooltip>
  ) : (
    button
  )
}

/** Slot above the text for an `AttachmentList`. Renders nothing while empty. */
export function PromptInputAttachments({ className, children, ...props }: React.ComponentProps<"div">) {
  const { variant } = usePromptInput()
  if (!hasChildren(children)) return null
  return (
    <div
      data-slot="prompt-input-attachments"
      className={cn(slotInset(variant), className)}
      {...props}
    >
      {children}
    </div>
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"m14.81 7.92-6.36 6.36a1.75 1.75 0 0 0 0 2.47 1.75 1.75 0 0 0 2.47 0l7.07-7.07a3.5 3.5 0 0 0 0-4.95 3.5 3.5 0 0 0-4.95 0L5.97 11.8a5.25 5.25 0 0 0 0 7.43 5.25 5.25 0 0 0 7.43 0l4.95-4.95"}],
]

const PaperclipIcon: Icon = /* @__PURE__ */ createIcon("paperclip", iconNode2)

/** Opens the file picker. Results go to `onFiles` on the `PromptInput`. */
export function PromptInputAttachButton({
  tooltip = "Attach files",
  children,
  ...props
}: PromptInputButtonProps) {
  const { openFilePicker, acceptsFiles, disabled } = usePromptInput()
  if (!acceptsFiles) return null
  return (
    <PromptInputButton
      tooltip={tooltip}
      disabled={disabled}
      onClick={openFilePicker}
      data-slot="prompt-input-attach"
      {...props}
    >
      {children ?? <PaperclipIcon />}
    </PromptInputButton>
  )
}

/** Trailing group: model picker, dictation, send. Only a truncating model name ever shrinks. */
export function PromptInputActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-actions"
      className={cn("ms-auto flex min-w-0 items-center gap-1", className)}
      {...props}
    />
  )
}

export type FileSource = "paste" | "drop" | "picker"

interface FileRejection {
  file: File
  reason: "type" | "size" | "count"
}

/* -------------------------------------------------------------------------------------------------
 * PromptInput
 * -----------------------------------------------------------------------------------------------*/

export interface PromptInputProps
  extends Omit<React.ComponentProps<"form">, "onSubmit" | "onChange" | "defaultValue"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Enter, Cmd/Ctrl+Enter or the send button. Not called while empty, disabled or busy. */
  onSubmit?: (message: { text: string }) => void
  /** `streaming` turns Send into Stop and makes Escape call `onStop`. */
  status?: PromptInputStatus
  onStop?: () => void
  disabled?: boolean
  /**
   * - `default`: card with a toolbar row under the text.
   * - `floating`: translucent with a background blur, for composers over content.
   * - `minimal`: one row, text and actions inline.
   * - `hero`: larger type and padding for empty states.
   */
  variant?: PromptInputVariant
  /** Files from paste, drop or the attach button, already filtered by `accept` and limits. */
  onFiles?: (files: File[], source: FileSource) => void
  /** Files refused by `accept`, `maxFileSize` or `maxFiles`, with the reason. */
  onFilesRejected?: (rejections: FileRejection[]) => void
  /** Same syntax as `<input accept>`. */
  accept?: string
  maxFileSize?: number
  maxFiles?: number
  /** Pasted text this long or longer becomes a `Pasted text.txt` file. Off by default. */
  pasteTextAsFileAt?: number
  /** Allow sending with empty text, for example when files are attached. */
  hasContent?: boolean
  submitOn?: SubmitOn
  /** Clear the text after sending in uncontrolled mode. Default true. */
  clearOnSubmit?: boolean
  /** Drop overlay copy. */
  dropLabel?: React.ReactNode
  dropHint?: React.ReactNode
}

interface UseChatcnFileDropOptions {
  /** Same syntax as `<input accept>`: `image/*,.pdf,application/json`. Empty accepts anything. */
  accept?: string
  /** Largest file in bytes. */
  maxSize?: number
  /** Most files in one drop. */
  maxFiles?: number
  disabled?: boolean
  onFiles?: (files: File[]) => void
  onReject?: (rejections: FileRejection[]) => void
  /**
   * `element` (default): spread `rootProps` on the drop target.
   * `window`: listen on the whole page, for a full-page overlay.
   */
  target?: "element" | "window"
}

/** Extensions mapped to MIME types, so `.pdf` can be judged while dragging, before names exist. */
const EXT_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".csv": "text/csv",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".json": "application/json",
  ".zip": "application/zip",
}

/**
 * Whether a file (or a dragged item, which has a type but no name yet) matches an accept string.
 * Unknown types pass while dragging and are judged again by name on drop.
 */
function matchesAccept(file: { type: string; name?: string }, accept?: string) {
  if (!accept) return true
  const rules = accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean)
  if (rules.length === 0) return true
  const type = file.type.toLowerCase()
  const name = file.name?.toLowerCase()
  if (!type && !name) return true
  return rules.some((rule) => {
    if (rule.startsWith(".")) {
      if (name) return name.endsWith(rule)
      return EXT_MIME[rule] === type
    }
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1))
    return type === rule
  })
}

/** Splits dropped or pasted files into accepted and rejected, with a reason for each rejection. */
function sortFiles(
  files: File[],
  { accept, maxSize, maxFiles }: Pick<UseChatcnFileDropOptions, "accept" | "maxSize" | "maxFiles">,
) {
  const accepted: File[] = []
  const rejected: FileRejection[] = []
  for (const file of files) {
    if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" })
    else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: "size" })
    else if (maxFiles !== undefined && accepted.length >= maxFiles)
      rejected.push({ file, reason: "count" })
    else accepted.push(file)
  }
  return { accepted, rejected }
}

type DropState = "idle" | "accept" | "reject"

function hasFiles(event: DragEvent | React.DragEvent) {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files")
}

/** Judges the drag from what the browser exposes before the drop: item kinds and MIME types. */
function judgeDrag(event: DragEvent | React.DragEvent, accept?: string, maxFiles?: number) {
  const items = Array.from(event.dataTransfer?.items ?? []).filter((i) => i.kind === "file")
  if (maxFiles !== undefined && items.length > maxFiles) return "reject" as const
  return items.every((i) => matchesAccept({ type: i.type }, accept)) ? "accept" : "reject"
}

/**
 * Drag and drop for files. Tracks whether files are over the target and whether they would be
 * accepted, so the overlay can say so before the drop. Text drags pass through untouched, so
 * dragging a snippet into a textarea still works.
 */
function useChatcnFileDrop(options: UseChatcnFileDropOptions = {}) {
  const optionsRef = React.useRef(options)
  optionsRef.current = options
  const [state, setState] = React.useState<DropState>("idle")
  const depth = React.useRef(0)

  const handlers = React.useMemo(() => {
    const enter = (event: DragEvent | React.DragEvent) => {
      const { disabled, accept, maxFiles } = optionsRef.current
      if (disabled || !hasFiles(event)) return
      event.preventDefault()
      depth.current += 1
      setState(judgeDrag(event, accept, maxFiles))
    }
    const over = (event: DragEvent | React.DragEvent) => {
      if (optionsRef.current.disabled || !hasFiles(event)) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy"
    }
    const leave = (event: DragEvent | React.DragEvent) => {
      if (optionsRef.current.disabled || !hasFiles(event)) return
      depth.current = Math.max(0, depth.current - 1)
      if (depth.current === 0) setState("idle")
    }
    const drop = (event: DragEvent | React.DragEvent) => {
      const { disabled, onFiles, onReject } = optionsRef.current
      if (disabled || !hasFiles(event)) return
      event.preventDefault()
      depth.current = 0
      setState("idle")
      const files = Array.from(event.dataTransfer?.files ?? [])
      const { accepted, rejected } = sortFiles(files, optionsRef.current)
      if (accepted.length) onFiles?.(accepted)
      if (rejected.length) onReject?.(rejected)
    }
    return { enter, over, leave, drop }
  }, [])

  const target = options.target ?? "element"
  React.useEffect(() => {
    if (target !== "window") return
    const { enter, over, leave, drop } = handlers
    window.addEventListener("dragenter", enter)
    window.addEventListener("dragover", over)
    window.addEventListener("dragleave", leave)
    window.addEventListener("drop", drop)
    return () => {
      window.removeEventListener("dragenter", enter)
      window.removeEventListener("dragover", over)
      window.removeEventListener("dragleave", leave)
      window.removeEventListener("drop", drop)
    }
  }, [target, handlers])

  React.useEffect(() => {
    if (options.disabled) {
      depth.current = 0
      setState("idle")
    }
  }, [options.disabled])

  const rootProps = React.useMemo(
    () => ({
      onDragEnter: handlers.enter as (event: React.DragEvent) => void,
      onDragOver: handlers.over as (event: React.DragEvent) => void,
      onDragLeave: handlers.leave as (event: React.DragEvent) => void,
      onDrop: handlers.drop as (event: React.DragEvent) => void,
    }),
    [handlers],
  )

  return { state, rootProps }
}

const surface: Record<PromptInputVariant, string> = {
  default: "rounded-(--chatcn-radius-xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm)",
  // Floating chrome is the one place translucency is allowed. Solid where blur is unsupported.
  floating: cn(
    "rounded-(--chatcn-radius-xl) shadow-(--chatcn-shadow-lg) bg-(color:--chatcn-card)",
    "supports-[backdrop-filter:blur(0)]:bg-[color-mix(in_oklch,var(--chatcn-card)_80%,transparent)] supports-[backdrop-filter:blur(0)]:backdrop-blur-lg",
  ),
  minimal: "rounded-(--chatcn-radius-2xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex-row items-end gap-1 p-1.5",
  hero: "rounded-(--chatcn-radius-2xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm)",
}

/** The input-focus ring from the spec: 1 px ink edge plus a 3 px soft halo. Never animated. */
const focusRing =
  "focus-within:shadow-[0_0_0_1px_var(--chatcn-gray-900),0_0_0_4px_var(--chatcn-alpha-300)]"

/* -------------------------------------------------------------------------------------------------
 * Overlay
 * -----------------------------------------------------------------------------------------------*/

interface DropZoneOverlayProps extends React.ComponentProps<"div"> {
  state: DropState
  /** Accept title. Default "Drop files to attach". */
  label?: React.ReactNode
  /** Second line under the title, for example the accepted types and size limit. */
  hint?: React.ReactNode
  /** Reject title. Default says which types are accepted, built from `accept`. */
  rejectLabel?: React.ReactNode
  accept?: string
  /** Files in the drag, so the default copy can count them: "Drop 3 files to attach". */
  count?: number
  /** The most files one drop takes. With `count` above it, the reject copy says so. */
  maxFiles?: number
  /** `contained` fills its positioned parent; `page` covers the viewport. */
  variant?: "contained" | "page"
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const KINDS: [RegExp, string][] = [
  [/^image\/\*$/, "images"],
  [/^(\.pdf|application\/pdf)$/, "PDFs"],
  [/^video\/\*$/, "videos"],
  [/^audio\/\*$/, "audio"],
  [/^text\/\*$/, "text files"],
  [/^(\.csv|text\/csv)$/, "CSV files"],
  [/^(\.md|text\/markdown)$/, "Markdown files"],
  [/^(\.txt|text\/plain)$/, "text files"],
  [/^(\.json|application\/json)$/, "JSON files"],
]

function joinWords(words: string[]) {
  if (words.length <= 1) return words[0] ?? ""
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
}

/** Readable list from an accept string: `image/*,.pdf` becomes "images and PDFs". */
function describeAccept(accept?: string) {
  if (!accept) return ""
  const words: string[] = []
  for (const raw of accept.split(",")) {
    const rule = raw.trim().toLowerCase()
    if (!rule) continue
    const kind =
      KINDS.find(([re]) => re.test(rule))?.[1] ??
      (rule.startsWith(".") ? `${rule.slice(1).toUpperCase()} files` : rule)
    if (!words.includes(kind)) words.push(kind)
  }
  return joinWords(words)
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m16.5 8-3.09-3.09a2 2 0 0 0-2.82 0L7.5 8"}],
  ["path", {"d":"M12 15.5V8"}],
]

const UploadIcon: Icon = /* @__PURE__ */ createIcon("upload", iconNode4)

/**
 * What the user sees while dragging files. Fades in over 150 ms with the content settling from
 * scale 0.98; says before the drop what will happen, counted ("Drop 3 files to attach"), or that
 * the files will be refused, and why: the wrong type, or more than one drop takes.
 */
function DropZoneOverlay({
  state,
  label,
  hint,
  rejectLabel,
  accept,
  count,
  maxFiles,
  variant = "contained",
  className,
  ...props
}: DropZoneOverlayProps) {
  const visible = state !== "idle"
  const reject = state === "reject"
  const types = describeAccept(accept)
  const page = variant === "page"
  const tooMany = count !== undefined && maxFiles !== undefined && count > maxFiles
  const what = !count ? "files" : count === 1 ? "the file" : `${count.toLocaleString()} files`
  const title = reject
    ? (rejectLabel ??
      (tooMany
        ? `Attach up to ${maxFiles} ${maxFiles === 1 ? "file" : "files"} at a time`
        : types
          ? `Only ${types} can be attached`
          : "These files can’t be attached"))
    : (label ?? `Drop ${what} ${page ? "anywhere " : ""}to attach`)
  const sub = reject
    ? tooMany && !rejectLabel
      ? `You’re dragging ${count?.toLocaleString()}.`
      : null
    : (hint ?? (types ? capitalize(types) : null))

  return (
    <div
      aria-hidden="true"
      data-slot="drop-zone-overlay"
      data-drop-state={state}
      data-variant={variant}
      className={cn(
        "pointer-events-none grid place-items-center",
        page ? "fixed inset-0 z-50 p-3" : "absolute inset-0 z-10 rounded-[inherit] p-2",
        page
          ? "bg-[color-mix(in_oklch,var(--chatcn-bg)_88%,transparent)]"
          : "bg-[color-mix(in_oklch,var(--chatcn-card)_94%,transparent)]",
        "ease-(--chatcn-ease-out) transition-[opacity,visibility] duration-150 motion-reduce:duration-100",
        visible ? "visible opacity-100" : "invisible opacity-0",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "border-(color:--chatcn-border-strong) grid size-full place-items-center border border-dashed",
          // Concentric: 12 px inset plus 12 px radius fits a 24 px window corner; 8 plus 8 fits 16.
          page ? "rounded-(--chatcn-radius-lg) border-2" : "rounded-(--chatcn-radius-md)",
          reject && "border-solid",
        )}
      >
        <div
          className={cn(
            "flex flex-col items-center gap-1.5 px-4 text-center",
            "ease-(--chatcn-ease-out) transition-[scale] duration-150 motion-reduce:scale-none!",
            visible ? "scale-100" : "scale-98",
          )}
        >
          <span
            key={reject ? "reject" : "accept"}
            className={cn(
              "grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
              page ? "mb-1 [&_svg]:size-6" : "[&_svg]:size-5",
              reject ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg)",
            )}
          >
            {reject ? <BanIcon /> : <UploadIcon />}
          </span>
          <p
            className={cn(
              "text-(color:--chatcn-fg) font-medium text-balance!",
              page ? "text-[1.25rem]/[1.75rem] tracking-[-0.018em]" : "text-[0.875rem]/[1.25rem] tracking-[-0.003em]",
            )}
          >
            {title}
          </p>
          {sub ? (
            <p
              className={cn(
                "text-(color:--chatcn-fg-subtle) tabular-nums",
                page ? "text-[0.875rem]/[1.25rem] tracking-[-0.003em]" : "text-[0.8125rem]/[1.25rem]",
              )}
            >
              {sub}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/**
 * The composer. A form with a growing textarea, slots for attachments and tools, and the send
 * button. Enter sends, Shift+Enter adds a line, Cmd/Ctrl+Enter also sends, IME composition never
 * sends, Escape stops a streaming response. Images pasted or dropped become files, never a lost
 * paste.
 */
export function PromptInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  status = "idle",
  onStop,
  disabled = false,
  variant = "default",
  onFiles,
  onFilesRejected,
  accept,
  maxFileSize,
  maxFiles,
  pasteTextAsFileAt,
  hasContent = false,
  submitOn = "auto",
  clearOnSubmit = true,
  dropLabel,
  dropHint,
  className,
  children,
  onKeyDown,
  onPointerDown,
  ...props
}: PromptInputProps) {
  const [valueState, setValueState] = React.useState(defaultValue)
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : valueState
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const setValue = React.useCallback(
    (next: string) => {
      if (!controlled) setValueState(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange],
  )

  const empty = value.trim().length === 0 && !hasContent

  const submit = () => {
    if (disabled || status !== "idle" || empty) return
    onSubmit?.({ text: value })
    if (!controlled && clearOnSubmit) setValueState("")
  }

  const stop = () => {
    if (status === "streaming") onStop?.()
  }

  const limits = { accept, maxSize: maxFileSize, maxFiles }
  const deliver = (files: File[], source: FileSource) => {
    const { accepted, rejected } = sortFiles(files, limits)
    if (accepted.length) onFiles?.(accepted, source)
    if (rejected.length) onFilesRejected?.(rejected)
  }

  const drop = useChatcnFileDrop({
    ...limits,
    disabled: disabled || !onFiles,
    onFiles: (files) => onFiles?.(files, "drop"),
    onReject: onFilesRejected,
  })

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!onFiles) return
    const data = event.clipboardData
    const files = Array.from(data.files)
    const text = data.getData("text/plain")
    // Only take over when the paste would otherwise be lost (files, no text) or when the text is
    // long enough to be a document. Ordinary text pastes are never blocked.
    if (files.length > 0 && text.length === 0) {
      event.preventDefault()
      deliver(files, "paste")
    } else if (pasteTextAsFileAt !== undefined && text.length >= pasteTextAsFileAt) {
      event.preventDefault()
      deliver([new File([text], "Pasted text.txt", { type: "text/plain" })], "paste")
    }
  }

  const context: PromptInputContextValue = {
    value,
    setValue,
    submit,
    stop,
    status,
    disabled,
    empty,
    variant,
    submitOn,
    textareaRef,
    openFilePicker: () => fileInputRef.current?.click(),
    acceptsFiles: Boolean(onFiles),
    handlePaste,
  }

  // Announce the switch to Stop once, not every token.
  const [announcement, setAnnouncement] = React.useState("")
  const prevStatus = React.useRef(status)
  React.useEffect(() => {
    if (prevStatus.current === status) return
    if (status === "streaming") setAnnouncement("Generating. Press Escape to stop.")
    else if (prevStatus.current === "streaming") setAnnouncement("")
    prevStatus.current = status
  }, [status])

  return (
    <PromptInputContext.Provider value={context}>
      <form
        data-slot="prompt-input"
        data-variant={variant}
        data-prompt-state={status}
        data-disabled={disabled ? "" : undefined}
        aria-disabled={disabled || undefined}
        className={cn(
          "group/prompt-input @container/prompt-input relative flex w-full min-w-0 cursor-text flex-col",
          "forced-colors:border forced-colors:border-[CanvasText]",
          surface[variant],
          !disabled && focusRing,
          disabled && "bg-(color:--chatcn-bg-subtle) shadow-(--chatcn-shadow-border) cursor-not-allowed",
          className,
        )}
        onSubmit={(event) => {
          event.preventDefault()
          if (status === "streaming") return
          submit()
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // Escape from anywhere in the composer (not from portalled menus) stops the response.
          if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            status === "streaming" &&
            event.currentTarget.contains(event.target as Node)
          ) {
            event.preventDefault()
            stop()
          }
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          // A click on the surface (not a control or editable text) puts the caret in the textarea.
          const target = event.target as HTMLElement
          if (
            event.button === 0 &&
            !disabled &&
            !target.closest(
              "button,a,input,textarea,select,[role=button],[data-slot=attachment],[contenteditable=true]",
            )
          ) {
            event.preventDefault()
            textareaRef.current?.focus()
          }
        }}
        {...drop.rootProps}
        {...props}
      >
        {children}
        {onFiles ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              multiple={maxFiles !== 1}
              accept={accept}
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
              onChange={(event) => {
                deliver(Array.from(event.target.files ?? []), "picker")
                event.target.value = ""
              }}
            />
            <DropZoneOverlay state={drop.state} accept={accept} label={dropLabel} hint={dropHint} />
          </>
        ) : null}
        <span aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </form>
    </PromptInputContext.Provider>
  )
}

export default PromptInput
