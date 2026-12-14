"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04)}.dark{--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4)}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-inline-suggestion")) {
  const style = document.createElement("style")
  style.id = "chatcn-inline-suggestion"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface InlineSuggestionProps
  extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "onChange"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /**
   * Completion for the text as it is now. Shown as ghost text after the caret when the caret is
   * at the end. Typing the next characters of it keeps the rest visible until a new one arrives.
   */
  suggestion?: string
  /** Called with the accepted text after Tab. */
  onAccept?: (accepted: string) => void
  /** Called on Esc while a suggestion shows. */
  onDismiss?: () => void
  /** Show a small Tab hint after the ghost text. On by default. */
  hint?: boolean
  /** Classes for the wrapper, which also scrolls when you cap its height. */
  containerClassName?: string
}

// Text and box metrics shared by the textarea and its mirror, so the ghost lines up exactly.
const field = cn(
  "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] col-start-1 row-start-1 m-0 w-full border-0 px-3.5 py-3 font-sans",
  "[overflow-wrap:break-word] whitespace-pre-wrap",
)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/**
 * Inserts text the way typing does, so Cmd+Z undoes an accepted suggestion. Falls back to
 * setRangeText where execCommand is gone.
 */
function insertAtCaret(el: HTMLTextAreaElement, text: string) {
  el.focus()
  const ok =
    typeof document.execCommand === "function" && document.execCommand("insertText", false, text)
  if (!ok) {
    el.setRangeText(text, el.selectionStart, el.selectionEnd, "end")
    el.dispatchEvent(new Event("input", { bubbles: true }))
  }
}

/* -------------------------------------------------------------------------------------------------
 * InlineSuggestion
 * -----------------------------------------------------------------------------------------------*/

/**
 * A textarea with ghost text completion after the caret. Tab accepts, Esc dismisses, and typing
 * the next characters of the suggestion keeps the rest in place. The ghost renders in a mirror
 * behind the transparent textarea with identical metrics, which also lets the field grow with
 * its content. Hidden during IME composition.
 */
export function InlineSuggestion({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  suggestion,
  onAccept,
  onDismiss,
  hint = true,
  className,
  containerClassName,
  onKeyDown,
  onSelect,
  onFocus,
  onBlur,
  onCompositionStart,
  onCompositionEnd,
  disabled,
  ...props
}: InlineSuggestionProps) {
  const [valueState, setValueState] = React.useState(defaultValue)
  const value = valueProp ?? valueState
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const [focused, setFocused] = React.useState(false)
  const [atEnd, setAtEnd] = React.useState(true)
  const [composing, setComposing] = React.useState(false)
  const [dismissedFor, setDismissedFor] = React.useState<string | null>(null)

  // The suggestion belongs to the text it was made for. Typing through it trims the front.
  const [anchor, setAnchor] = React.useState({ base: value, text: suggestion ?? "" })
  if ((suggestion ?? "") !== anchor.text) setAnchor({ base: value, text: suggestion ?? "" })

  let ghost = ""
  if (anchor.text && value.startsWith(anchor.base)) {
    const typed = value.slice(anchor.base.length)
    if (anchor.text.startsWith(typed)) ghost = anchor.text.slice(typed.length)
  }
  const visible =
    ghost.length > 0 &&
    focused &&
    atEnd &&
    !composing &&
    !disabled &&
    dismissedFor !== `${value}|${ghost}`

  const setValue = (next: string) => {
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }

  const syncCaret = () => {
    const el = ref.current
    if (!el) return
    setAtEnd(el.selectionStart === el.selectionEnd && el.selectionEnd === el.value.length)
  }

  React.useLayoutEffect(syncCaret, [value])

  // Arrow keys, clicks and programmatic selection all move the caret; follow them while focused.
  React.useEffect(() => {
    if (!focused) return
    document.addEventListener("selectionchange", syncCaret)
    return () => document.removeEventListener("selectionchange", syncCaret)
  }, [focused])

  const live = visible ? `Suggestion: ${ghost.trim()}. Press Tab to accept.` : ""

  return (
    <div
      data-slot="inline-suggestion"
      data-suggesting={visible || undefined}
      className={cn("relative grid min-w-0", containerClassName)}
    >
      <div
        aria-hidden="true"
        className={cn(field, "pointer-events-none text-transparent select-none")}
      >
        {value}
        {visible ? (
          <span data-slot="inline-suggestion-ghost" className="text-(color:--chatcn-fg-subtle)">
            {ghost}
            {hint ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) rounded-(--chatcn-radius-xs) ms-1.5 inline-block px-1 align-[0.0625rem] leading-4 shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]">
                Tab
              </span>
            ) : null}
          </span>
        ) : null}
        {/* Keeps a trailing newline measurable. */}
        {"​"}
      </div>
      <textarea
        ref={ref}
        value={value}
        disabled={disabled}
        rows={1}
        onChange={(event) => setValue(event.target.value)}
        onSelect={(event) => {
          syncCaret()
          onSelect?.(event)
        }}
        onFocus={(event) => {
          setFocused(true)
          syncCaret()
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        onCompositionStart={(event) => {
          setComposing(true)
          onCompositionStart?.(event)
        }}
        onCompositionEnd={(event) => {
          setComposing(false)
          onCompositionEnd?.(event)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || !visible || event.nativeEvent.isComposing) return
          if (
            event.key === "Tab" &&
            !event.shiftKey &&
            !event.altKey &&
            !event.metaKey &&
            !event.ctrlKey
          ) {
            event.preventDefault()
            const el = ref.current
            if (!el) return
            insertAtCaret(el, ghost)
            onAccept?.(ghost)
          } else if (event.key === "Escape") {
            event.preventDefault()
            event.stopPropagation()
            setDismissedFor(`${value}|${ghost}`)
            onDismiss?.()
          }
        }}
        aria-describedby={props["aria-describedby"]}
        className={cn(
          field,
          "text-(color:--chatcn-fg) caret-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) resize-none overflow-hidden bg-transparent outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
      <span aria-live="polite" className="sr-only">
        {live}
      </span>
    </div>
  )
}

export default InlineSuggestion
