"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-md:8px;--chatcn-radius-xl:16px}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0)}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-streaming-text")) {
  const style = document.createElement("style")
  style.id = "chatcn-streaming-text"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface StreamingTextProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The text so far. Append to it as tokens arrive. */
  text: string
  /** True while more text may arrive. */
  streaming?: boolean
  /**
   * Smooth streaming: releases bursty chunks at a steady pace with bounded lag. Off by default;
   * `true` uses 90 characters per second as the floor, or pass your own pace.
   */
  cadence?: boolean | { charsPerSecond?: number; maxLagMs?: number }
  /** Show the square caret while streaming. On by default. */
  caret?: boolean
  /** Announce the finished text to screen readers once. On by default. */
  announce?: boolean
  /** Shown while streaming before the first token, for example a thinking label. */
  placeholder?: React.ReactNode
}

/** Options for `useChatcnCadence`. */
interface UseChatcnCadenceOptions {
  /** True while more text may arrive. When false, any backlog drains quickly and the hook settles. */
  streaming?: boolean
  /** Turn smoothing on. Off returns the text as is. Defaults to true. */
  enabled?: boolean
  /** Floor speed in characters per second. The reveal speeds up to keep lag bounded. Default 90. */
  charsPerSecond?: number
  /** Most lag the reveal may build before it catches up, in ms. Default 240. */
  maxLagMs?: number
}

/** Return value of `useChatcnCadence`. */
interface UseChatcnCadenceResult {
  /** The part of the text to render now. */
  text: string
  /** True while the reveal is behind the source or the source is still streaming. */
  revealing: boolean
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  )
}

/**
 * Smooth streaming. Network chunks arrive in bursts; this releases them at a steady pace so text
 * flows instead of jumping, without ever falling far behind: the speed scales with the backlog,
 * so lag stays under `maxLagMs`. It reveals whole words where it can, never animates a character,
 * and returns history (text that was complete at mount) immediately.
 */
function useChatcnCadence(
  source: string,
  {
    streaming = false,
    enabled = true,
    charsPerSecond = 90,
    maxLagMs = 240,
  }: UseChatcnCadenceOptions = {},
): UseChatcnCadenceResult {
  // Text already present when the component mounts is history: show it at once.
  const [shown, setShown] = React.useState(() => source.length)
  const shownRef = React.useRef(shown)
  const sourceRef = React.useRef(source)
  const streamingRef = React.useRef(streaming)
  sourceRef.current = source
  streamingRef.current = streaming

  const active = enabled && !prefersReducedMotion()

  // A replaced (not appended) source starts over from its full length.
  const previous = React.useRef(source)
  if (!source.startsWith(previous.current.slice(0, shownRef.current))) {
    shownRef.current = source.length
  }
  previous.current = source

  const behind = active && shownRef.current < source.length

  React.useEffect(() => {
    if (!behind) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const target = sourceRef.current
      const backlog = target.length - shownRef.current
      if (backlog <= 0) return
      // Floor speed, or fast enough to clear the backlog within maxLag (faster once the stream ends).
      const windowMs = streamingRef.current ? maxLagMs : maxLagMs / 2
      const perMs = Math.max(charsPerSecond / 1000, backlog / windowMs)
      let next = Math.min(target.length, shownRef.current + Math.max(1, Math.round(perMs * dt)))
      // Finish the current word rather than cutting it, when the word end is close.
      const space = target.slice(next, next + 12).search(/\s/)
      if (space > 0) next += space
      shownRef.current = Math.min(next, target.length)
      setShown(shownRef.current)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [behind, charsPerSecond, maxLagMs])

  if (!active) {
    shownRef.current = source.length
    return { text: source, revealing: streaming }
  }
  const visible = Math.min(Math.max(shown, shownRef.current), source.length)
  return {
    text: source.slice(0, visible),
    revealing: streaming || visible < source.length,
  }
}

/**
 * Screen reader announcement for streamed content: silent while it streams, one polite message
 * when it completes. Render the returned `message` in an `aria-live="polite"` element.
 *
 * `read` is called once, at completion, so it can pull text from the DOM. The message clears
 * after a few seconds so the copy does not linger next to the visible content.
 */
function useChatcnAnnounce(
  streaming: boolean,
  read: () => string | null | undefined,
  { enabled = true, clearAfterMs = 6000 }: { enabled?: boolean; clearAfterMs?: number } = {},
): string {
  const [message, setMessage] = React.useState("")
  const was = React.useRef(streaming)
  const readRef = React.useRef(read)
  readRef.current = read

  React.useEffect(() => {
    const started = streaming && !was.current
    const finished = !streaming && was.current
    was.current = streaming
    if (started) setMessage("")
    if (!finished || !enabled) return
    setMessage(readRef.current()?.trim() ?? "")
    const id = window.setTimeout(() => setMessage(""), clearAfterMs)
    return () => window.clearTimeout(id)
  }, [streaming, enabled, clearAfterMs])

  return message
}

type StreamingCaretStatus = "streaming" | "waiting" | "done"

interface StreamingCaretProps extends Omit<React.ComponentProps<"span">, "children"> {
  /**
   * `streaming` is solid, `waiting` blinks slowly, `done` removes the caret. Defaults to
   * `streaming`.
   */
  status?: StreamingCaretStatus
  /**
   * Pass the streamed text (or anything that changes with each token). While it keeps changing
   * the caret stays solid; once it holds still for `idleMs` the caret starts to blink.
   */
  activity?: unknown
  /** Quiet time before the caret switches to blinking. Defaults to 600 ms. */
  idleMs?: number
}

/**
 * The signature mark: a small rounded square that means "the model is writing here". It sits on
 * the text baseline at 0.55em, so it scales with whatever text it follows. Solid while tokens flow,
 * a slow 1.2 s blink only while waiting, gone when done. Static under reduced motion.
 */
function StreamingCaret({
  status = "streaming",
  activity,
  idleMs = 600,
  className,
  ...props
}: StreamingCaretProps) {
  const [idle, setIdle] = React.useState(false)
  const tracking = activity !== undefined && status === "streaming"

  React.useEffect(() => {
    if (!tracking) return
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), idleMs)
    return () => window.clearTimeout(id)
  }, [activity, tracking, idleMs])

  if (status === "done") return null
  const blinking = status === "waiting" || (tracking && idle)

  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      data-caret-state={blinking ? "waiting" : "streaming"}
      className={cn(
        "bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[0.12em] align-baseline forced-colors:bg-[CanvasText]",
        blinking &&
          "animate-[chatcn-caret-blink_1.2s_steps(1,end)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Plain text that streams in. Tokens append with no per-character effects; the optional cadence
 * buffer smooths network bursts. Whitespace and line breaks are kept as written.
 */
export function StreamingText({
  text,
  streaming = false,
  cadence = false,
  caret = true,
  announce = true,
  placeholder,
  className,
  ...props
}: StreamingTextProps) {
  const options = typeof cadence === "object" ? cadence : {}
  const shown = useChatcnCadence(text, { streaming, enabled: cadence !== false, ...options })
  const live = shown.revealing
  const message = useChatcnAnnounce(live, () => text, { enabled: announce })

  return (
    <div
      data-slot="streaming-text"
      data-streaming={live ? "" : undefined}
      aria-busy={live || undefined}
      className={cn(
        "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg) [overflow-wrap:anywhere] break-words whitespace-pre-wrap",
        className,
      )}
      {...props}
    >
      {shown.text.length === 0 && live && placeholder ? (
        placeholder
      ) : (
        <>
          {shown.text}
          {live && caret ? <StreamingCaret activity={shown.text} /> : null}
        </>
      )}
      <span aria-live="polite" aria-atomic="true" className="sr-only">
        {message}
      </span>
    </div>
  )
}

export default StreamingText
