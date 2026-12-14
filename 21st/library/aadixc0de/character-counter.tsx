"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-character-counter")) {
  const style = document.createElement("style")
  style.id = "chatcn-character-counter"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Counting
 * -----------------------------------------------------------------------------------------------*/

export type CounterState = "ok" | "warn" | "over"

/** `ok` under the soft limit, `warn` past it, `over` past the hard limit. */
export function getCounterState(count: number, limit?: number, softLimit?: number): CounterState {
  if (limit !== undefined && count > limit) return "over"
  const soft = softLimit ?? (limit !== undefined ? Math.floor(limit * 0.9) : undefined)
  if (soft !== undefined && count >= soft) return "warn"
  return "ok"
}

/**
 * Rough token count: about four characters per token for English prose and code. Good enough for
 * a budget hint; pass your tokenizer to `estimateTokens` when you need exact numbers.
 */
export function estimateTokens(text: string) {
  return text.length === 0 ? 0 : Math.max(1, Math.round(text.length / 4))
}

/** Characters as people count them: emoji and accented letters count once. */
export function countCharacters(text: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    let n = 0
    for (const _ of new Intl.Segmenter().segment(text)) n += 1
    return n
  }
  return Array.from(text).length
}

/* -------------------------------------------------------------------------------------------------
 * CharacterCounter
 * -----------------------------------------------------------------------------------------------*/

export interface CharacterCounterProps extends Omit<React.ComponentProps<"div">, "children"> {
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
export function CharacterCounter({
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

export default CharacterCounter
