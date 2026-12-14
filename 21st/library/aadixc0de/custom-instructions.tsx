"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-custom-instructions")) {
  const style = document.createElement("style")
  style.id = "chatcn-custom-instructions"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * PersonalityPicker
 * -----------------------------------------------------------------------------------------------*/

export interface Personality {
  id: string
  label: string
  /** One line on how it answers. */
  description: string
  /** A short sample reply, shown under the list for the selected style. */
  sample?: string
}

export const personalities: Personality[] = [
  {
    id: "default",
    label: "Default",
    description: "Balanced and direct. Explains when it helps.",
    sample:
      "The build fails because `next.config.ts` imports a server-only module. Move it into the route handler.",
  },
  {
    id: "concise",
    label: "Concise",
    description: "Short answers. No preamble, no recap.",
    sample: "`next.config.ts` imports a server-only module. Move it to the route handler.",
  },
  {
    id: "explanatory",
    label: "Explanatory",
    description: "Walks through the reasoning and teaches as it goes.",
    sample:
      "Next.js evaluates `next.config.ts` at build time, before any server exists, so a server-only import has nothing to run on. Moving it into the route handler defers it to request time.",
  },
  {
    id: "candid",
    label: "Candid",
    description: "Plain-spoken. Pushes back when something is off.",
    sample:
      "This fails because the config imports server code, and it shouldn't. Move it to the route handler, and drop the dynamic import while you're there: it hides the real error.",
  },
]

export interface PersonalityPickerProps
  extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  options?: Personality[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Show a sample reply for the selected style. Default true. */
  showSample?: boolean
  disabled?: boolean
  label?: string
}

/** Renders `code` spans in samples so they read like real answers. */
function SampleText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code
            key={i}
            className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) px-1 py-px font-mono"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  )
}

/**
 * Response styles as a radio group: name and one line each, plus a sample of how the selected
 * one answers, so the choice is about output, not adjectives. Arrow keys move and select.
 */
export function PersonalityPicker({
  options = personalities,
  value: valueProp,
  defaultValue,
  onValueChange,
  showSample = true,
  disabled,
  label = "Response style",
  className,
  ...props
}: PersonalityPickerProps) {
  const [valueState, setValueState] = React.useState(defaultValue ?? options[0]?.id ?? "")
  const value = valueProp ?? valueState
  const name = React.useId()
  const selected = options.find((o) => o.id === value)

  return (
    <div data-slot="personality-picker" className={cn("flex flex-col gap-3", className)} {...props}>
      <div
        role="radiogroup"
        aria-label={label}
        aria-disabled={disabled || undefined}
        className="grid grid-cols-1 gap-1 sm:grid-cols-2"
      >
        {options.map((option) => {
          const checked = option.id === value
          return (
            <label
              key={option.id}
              data-checked={checked ? "" : undefined}
              className={cn(
                "rounded-(--chatcn-radius-md) relative flex cursor-pointer gap-2.5 px-3 py-2.5 select-none",
                "hover:bg-(color:--chatcn-fill-hover) transition-colors duration-150",
                "data-[checked]:bg-(color:--chatcn-fill) data-[checked]:transition-none",
                "has-[:focus-visible]:outline-(color:--chatcn-accent) has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2",
                "has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50",
                "forced-colors:data-[checked]:outline-1 forced-colors:data-[checked]:outline-solid",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={checked}
                disabled={disabled}
                onChange={() => {
                  if (valueProp === undefined) setValueState(option.id)
                  onValueChange?.(option.id)
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 size-4 shrink-0 rounded-full",
                  "ease-(--chatcn-ease-out) transition-[box-shadow] duration-150",
                  checked
                    ? "shadow-[inset_0_0_0_5px_var(--chatcn-fg)]"
                    : "shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
                )}
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">{option.label}</span>
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">
                  {option.description}
                </span>
              </span>
            </label>
          )
        })}
      </div>
      {showSample && selected?.sample ? (
        <figure
          data-slot="personality-sample"
          className="border-(color:--chatcn-border-strong) flex flex-col gap-1 border-s-2 ps-3"
        >
          <figcaption className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">
            How {selected.label.toLowerCase()} answers “Why does my build fail?”
          </figcaption>
          <p
            key={selected.id}
            className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) text-pretty transition-opacity duration-150 starting:opacity-0"
          >
            <SampleText text={selected.sample} />
          </p>
        </figure>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * InstructionsField
 * -----------------------------------------------------------------------------------------------*/

export interface InstructionsFieldProps
  extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "onChange"> {
  label: React.ReactNode
  description?: React.ReactNode
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Character limit. Default 1500. */
  limit?: number
  /** One-tap lines that append to the text, like "Use metric units". */
  suggestions?: string[]
  /** Cmd/Ctrl+Enter inside the field. Never fires while an IME is composing. */
  onSubmit?: () => void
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

/** Characters as people count them: emoji and accented letters count once. */
function countCharacters(text: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    let n = 0
    for (const _ of new Intl.Segmenter().segment(text)) n += 1
    return n
  }
  return Array.from(text).length
}

/* -------------------------------------------------------------------------------------------------
 * Counting
 * -----------------------------------------------------------------------------------------------*/

type CounterState = "ok" | "warn" | "over"

/** `ok` under the soft limit, `warn` past it, `over` past the hard limit. */
function getCounterState(count: number, limit?: number, softLimit?: number): CounterState {
  if (limit !== undefined && count > limit) return "over"
  const soft = softLimit ?? (limit !== undefined ? Math.floor(limit * 0.9) : undefined)
  if (soft !== undefined && count >= soft) return "warn"
  return "ok"
}

/**
 * Rough token count: about four characters per token for English prose and code. Good enough for
 * a budget hint; pass your tokenizer to `estimateTokens` when you need exact numbers.
 */
function estimateTokens(text: string) {
  return text.length === 0 ? 0 : Math.max(1, Math.round(text.length / 4))
}

/* -------------------------------------------------------------------------------------------------
 * CharacterCounter
 * -----------------------------------------------------------------------------------------------*/

interface CharacterCounterProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The text to count. Or pass `count`. */
  value?: string
  /** A count you computed yourself. Wins over `value`. */
  count?: number
  /** Hard limit. Past it the counter turns red and says by how much. */
  limit?: number
  /** Where the warning starts. Default 90% of `limit`. */
  softLimit?: number
  /** Count characters, or estimate tokens. */
  mode?: "characters" | "tokens"
  /** Your tokenizer, for exact counts in `tokens` mode. */
  estimate?: (text: string) => number
  /** `text`: "3,812 / 4,000". `ring`: a small meter that shows the number only near the limit. */
  variant?: "text" | "ring"
  /** Hide entirely below this count, so short messages stay clean. */
  hideBelow?: number
}

const RADIUS = 6.25

const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Character or token budget for the composer. Quiet under the soft limit, amber with the count
 * left past it, red with the overage past the hard limit. Screen readers hear it only when it
 * crosses a threshold, never on every keystroke.
 */
function CharacterCounter({
  value = "",
  count: countProp,
  limit,
  softLimit,
  mode = "characters",
  estimate = estimateTokens,
  variant = "text",
  hideBelow,
  className,
  ...props
}: CharacterCounterProps) {
  const count = countProp ?? (mode === "tokens" ? estimate(value) : countCharacters(value))
  const state = getCounterState(count, limit, softLimit)
  const format = (n: number) => n.toLocaleString()
  const unit = mode === "tokens" ? "tokens" : "characters"
  const approx = mode === "tokens" && countProp === undefined ? "~" : ""

  // Announce threshold crossings only.
  const [announcement, setAnnouncement] = React.useState("")
  const prev = React.useRef(state)
  React.useEffect(() => {
    if (prev.current === state) return
    prev.current = state
    if (state === "over" && limit !== undefined)
      setAnnouncement(
        `${format(count - limit)} ${unit} over the limit. Shorten the message to send it.`,
      )
    else if (state === "warn" && limit !== undefined)
      setAnnouncement(`${format(limit - count)} ${unit} left.`)
    else setAnnouncement("")
  }, [state])

  const hidden = hideBelow !== undefined && count < hideBelow
  const tone =
    state === "over"
      ? "text-(color:--chatcn-red)"
      : state === "warn"
        ? "text-(color:--chatcn-amber)"
        : "text-(color:--chatcn-fg-subtle)"

  let label: React.ReactNode
  if (variant === "ring") {
    label =
      limit !== undefined && state !== "ok"
        ? state === "over"
          ? `${format(count - limit)} over`
          : format(limit - count)
        : null
  } else if (limit !== undefined) {
    label =
      state === "over" ? (
        <>
          {approx}
          {format(count)} / {format(limit)}
          <span className="sr-only"> {unit}</span>
        </>
      ) : (
        <>
          {approx}
          {format(count)} / {format(limit)}
          {mode === "tokens" ? " tokens" : <span className="sr-only"> {unit}</span>}
        </>
      )
  } else {
    label = `${approx}${format(count)} ${unit}`
  }

  const fraction = limit ? Math.min(1, count / limit) : 0

  return (
    <div
      data-slot="character-counter"
      data-counter-state={state}
      className={cn(
        "text-[0.75rem]/[1rem] inline-flex shrink-0 items-center gap-1.5 tabular-nums select-none",
        "ease-(--chatcn-ease-standard) transition-[color,opacity] duration-150",
        hidden && "pointer-events-none opacity-0",
        tone,
        className,
      )}
      {...props}
    >
      {variant === "ring" && limit !== undefined ? (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="size-4 shrink-0 -rotate-90"
        >
          <circle
            cx="8"
            cy="8"
            r={RADIUS}
            stroke="currentColor"
            strokeOpacity={state === "ok" ? 0.25 : 0.2}
            strokeWidth="1.5"
          />
          <circle
            cx="8"
            cy="8"
            r={RADIUS}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
            className={cn(
              "transition-[stroke-dashoffset,stroke] duration-150 ease-linear motion-reduce:transition-none",
              state === "over"
                ? "stroke-(color:--chatcn-red)"
                : state === "warn"
                  ? "stroke-(color:--chatcn-amber)"
                  : "stroke-(color:--chatcn-fg)",
            )}
          />
        </svg>
      ) : null}
      {label !== null ? (
        <span
          className={cn(
            // The ring's count arrives with the warning: a 150 ms settle beside the ring.
            variant === "ring" &&
              "ease-(--chatcn-ease-out) transition-[opacity,filter] duration-150 starting:opacity-0 starting:blur-[2px] motion-reduce:starting:blur-none",
          )}
        >
          {label}
        </span>
      ) : null}
      {variant === "ring" && label === null && limit !== undefined ? (
        <span className="sr-only">
          {format(count)} of {format(limit)} {unit}
        </span>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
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
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]

const PlusIcon: Icon = /* @__PURE__ */ createIcon("plus", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

export const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode2)

/**
 * A labelled text area with a live character count. Quiet under 90% of the limit, ink past it,
 * red with the overage beyond it. Suggestions append a line and check themselves off.
 */
export function InstructionsField({
  label,
  description,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  limit = 1500,
  suggestions = [],
  onSubmit,
  placeholder,
  disabled,
  className,
  id: idProp,
  ...props
}: InstructionsFieldProps) {
  const [valueState, setValueState] = React.useState(defaultValue)
  const value = valueProp ?? valueState
  const setValue = (next: string) => {
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }
  const ref = React.useRef<HTMLTextAreaElement>(null)
  useChatcnAutoResize(ref, { value })
  const ime = useChatcnImeSubmit({ onSubmit: () => onSubmit?.(), submitOn: "mod-enter" })
  const autoId = React.useId()
  const id = idProp ?? autoId
  const count = countCharacters(value)
  const state = getCounterState(count, limit)

  const has = (line: string) =>
    value
      .split("\n")
      .some(
        (l) =>
          l.trim().replace(/[.]$/, "").toLowerCase() === line.replace(/[.]$/, "").toLowerCase(),
      )

  const append = (line: string) => {
    if (has(line)) return
    const trimmed = value.replace(/\s+$/, "")
    setValue(trimmed ? `${trimmed}\n${line}` : line)
    window.requestAnimationFrame(() => {
      const el = ref.current
      if (!el) return
      el.scrollTop = el.scrollHeight
    })
  }

  return (
    <div
      data-slot="instructions-field"
      data-counter-state={state}
      className={cn("flex flex-col gap-2", className)}
    >
      <div className="flex items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <label htmlFor={id} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
            {label}
          </label>
          {description ? (
            <p id={`${id}-description`} className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">
              {description}
            </p>
          ) : null}
        </div>
        <CharacterCounter count={count} limit={limit} className="pb-0.5" />
      </div>
      <textarea
        ref={ref}
        id={id}
        value={value}
        rows={3}
        disabled={disabled}
        placeholder={placeholder}
        aria-describedby={description ? `${id}-description` : undefined}
        aria-invalid={state === "over" || undefined}
        onChange={(event) => setValue(event.target.value)}
        {...ime}
        className={cn(
          "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) [field-sizing:content] w-full resize-none px-3.5 py-3 leading-[1.6] outline-none",
          "placeholder:text-(color:--chatcn-fg-subtle) shadow-(--chatcn-shadow-xs) chatcn-scroll max-h-80 min-h-28 overflow-y-auto",
          "focus:shadow-[0_0_0_1px_var(--chatcn-gray-900),0_0_0_4px_var(--chatcn-alpha-300)]",
          "aria-[invalid]:shadow-[0_0_0_1px_var(--chatcn-red)]",
          "disabled:opacity-50",
        )}
        {...props}
      />
      {state === "over" ? (
        <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-red)">
          Shorten this by {(count - limit).toLocaleString()} characters to save.
        </p>
      ) : null}
      {suggestions.length > 0 ? (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset would add a legend we don't show
        <div role="group" aria-label="Add a line" className="flex flex-wrap gap-1.5">
          {suggestions.map((line) => {
            const added = has(line)
            return (
              <button
                key={line}
                type="button"
                disabled={disabled}
                aria-pressed={added}
                onClick={() => append(line)}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] inline-flex h-7 items-center gap-1.5 ps-2 pe-2.5 font-medium select-none",
                  "text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover) shadow-[inset_0_0_0_1px_var(--chatcn-border)]",
                  "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100",
                  "aria-pressed:text-(color:--chatcn-fg) aria-pressed:bg-(color:--chatcn-fill) aria-pressed:pointer-events-none aria-pressed:shadow-none",
                  "disabled:opacity-50 pointer-coarse:h-11",
                )}
              >
                <span className="relative grid size-3.5 place-items-center [&_svg]:size-3.5">
                  <PlusIcon
                    aria-hidden="true"
                    className={cn(
                      "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                      added ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
                    )}
                  />
                  <CheckIcon
                    aria-hidden="true"
                    className={cn(
                      "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                      added ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
                    )}
                  />
                </span>
                {line}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * CustomInstructions
 * -----------------------------------------------------------------------------------------------*/

export interface CustomInstructionsValue {
  /** What the assistant should know about you. */
  about: string
  /** How it should respond. */
  style: string
  /** A `Personality` id. */
  personality: string
}

export interface CustomInstructionsProps extends Omit<React.ComponentProps<"div">, "onSubmit"> {
  /** The saved instructions. The editor keeps its own draft until Save. */
  value?: Partial<CustomInstructionsValue>
  /** Save the draft. Return a promise to show Saving and Saved; throw to show the error. */
  onSave?: (value: CustomInstructionsValue) => void | Promise<void>
  personalities?: Personality[]
  /** Character limit for each field. Default 1500. */
  limit?: number
  /** Lines offered under "How should it respond". */
  suggestions?: string[]
  disabled?: boolean
}

type SaveStatus = "idle" | "saving" | "saved" | "error"

function same(a: CustomInstructionsValue, b: CustomInstructionsValue) {
  return a.about === b.about && a.style === b.style && a.personality === b.personality
}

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

export function Button({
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
 * The personalization editor: a response style, what the assistant should know about you, and
 * how it should respond. Keeps a draft, shows Unsaved changes, saves with Cmd/Ctrl+Enter and
 * refuses to save past the limit with a message that says by how much.
 */
export function CustomInstructions({
  value,
  onSave,
  personalities: options = personalities,
  limit = 1500,
  suggestions = [
    "Use metric units",
    "Answer in British English",
    "Show code before explaining it",
    "Cite sources for factual claims",
  ],
  disabled,
  className,
  ...props
}: CustomInstructionsProps) {
  const fallback = options[0]?.id ?? "default"
  const about = value?.about ?? ""
  const style = value?.style ?? ""
  const personality = value?.personality ?? fallback
  // Keyed on content, so a parent passing a fresh object each render does not reset the draft.
  const saved = React.useMemo<CustomInstructionsValue>(
    () => ({ about, style, personality }),
    [about, style, personality],
  )
  const [draft, setDraft] = React.useState<CustomInstructionsValue>(saved)
  const [status, setStatus] = React.useState<SaveStatus>("idle")
  const [baseline, setBaseline] = React.useState(saved)
  const savedTimer = React.useRef(0)

  // A new saved value from outside (another tab, a reset) replaces the draft only when clean.
  const prevSaved = React.useRef(saved)
  React.useEffect(() => {
    if (prevSaved.current === saved) return
    const wasDirty = !same(draft, prevSaved.current)
    prevSaved.current = saved
    setBaseline(saved)
    if (!wasDirty) setDraft(saved)
  }, [saved, draft])
  React.useEffect(() => () => window.clearTimeout(savedTimer.current), [])

  const dirty = !same(draft, baseline)
  const over = countCharacters(draft.about) > limit || countCharacters(draft.style) > limit
  const canSave = dirty && !over && !disabled && status !== "saving"

  const save = async () => {
    if (!canSave) return
    const next = { ...draft, about: draft.about.trim(), style: draft.style.trim() }
    setStatus("saving")
    try {
      await onSave?.(next)
      setBaseline(next)
      setDraft(next)
      setStatus("saved")
      window.clearTimeout(savedTimer.current)
      savedTimer.current = window.setTimeout(() => setStatus("idle"), 2000)
    } catch {
      setStatus("error")
    }
  }

  const update = (patch: Partial<CustomInstructionsValue>) => {
    setDraft((d) => ({ ...d, ...patch }))
    if (status === "saved" || status === "error") setStatus("idle")
  }

  const statusText =
    status === "saving"
      ? "Saving"
      : status === "saved"
        ? "Saved. New chats use these instructions."
        : status === "error"
          ? "Couldn't save. Check your connection and try again."
          : over
            ? "Shorten the highlighted field to save."
            : dirty
              ? "Unsaved changes"
              : "Applies to new chats."

  return (
    <div
      data-slot="custom-instructions"
      data-save-status={status}
      className={cn("flex flex-col gap-8", className)}
      {...props}
    >
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">Response style</h3>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted)">
            Sets the tone. Your instructions below still win when they disagree.
          </p>
        </div>
        <PersonalityPicker
          options={options}
          value={draft.personality}
          onValueChange={(personality) => update({ personality })}
          disabled={disabled}
        />
      </section>

      <InstructionsField
        label="What should the assistant know about you?"
        description="Your role, your stack, what you're working on."
        placeholder="Frontend lead at a payments startup. We use Next.js 16, TypeScript, Drizzle and Postgres, deployed on Vercel…"
        value={draft.about}
        onValueChange={(about) => update({ about })}
        limit={limit}
        disabled={disabled}
        onSubmit={save}
      />

      <InstructionsField
        label="How should it respond?"
        description="Format, length, tone and anything it should always or never do."
        placeholder="Lead with the answer. Prefer pnpm. Keep explanations under five sentences unless I ask for more…"
        value={draft.style}
        onValueChange={(style) => update({ style })}
        limit={limit}
        suggestions={suggestions}
        disabled={disabled}
        onSubmit={save}
      />

      <div
        data-slot="custom-instructions-footer"
        className="border-(color:--chatcn-border) flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-4"
      >
        <p
          aria-live="polite"
          className={cn(
            "text-[0.8125rem]/[1.25rem] flex min-w-0 items-center gap-1.5",
            status === "error" || over
              ? "text-(color:--chatcn-red)"
              : dirty
                ? "text-(color:--chatcn-fg)"
                : "text-(color:--chatcn-fg-subtle)",
          )}
        >
          {status === "saved" ? (
            <CheckIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
            />
          ) : dirty && status === "idle" && !over ? (
            <span aria-hidden="true" className="bg-(color:--chatcn-fg) size-1.5 shrink-0 rounded-full" />
          ) : null}
          <span className="min-w-0">{statusText}</span>
        </p>
        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            size="sm"
            disabled={!dirty || status === "saving"}
            onClick={() => {
              setDraft(baseline)
              setStatus("idle")
            }}
          >
            Discard
          </Button>
          <Button size="sm" variant="solid" disabled={!canSave} onClick={save} className="min-w-16">
            {status === "saving" ? <Spinner /> : null}
            Save
          </Button>
        </div>
      </div>
    </div>
  )
}

export default CustomInstructions
