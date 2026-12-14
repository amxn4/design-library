"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-md:8px;--chatcn-radius-xl:16px}.dark{--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0)}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-message-skeleton")) {
  const style = document.createElement("style")
  style.id = "chatcn-message-skeleton"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type SkeletonRole = "user" | "assistant"

export interface MessageSkeletonItemProps extends Omit<React.ComponentProps<"div">, "children"> {
  from: SkeletonRole
  /** Lines of text. Defaults to 1 for users and 3 for assistants. */
  lines?: number
  avatar?: boolean
  layout?: "auto" | "compact"
  /** Varies the line lengths. */
  seed?: number
  /** Bubble width for a user message, as a CSS length. Defaults to a varied share of the row. */
  width?: string
}

/* -------------------------------------------------------------------------------------------------
 * Shapes
 *
 * The skeleton renders through the real `Message` and `MessageContent`, so bubble padding, the
 * 68ch measure, the avatar gutter and the 24 px prose line all come from the same classes as the
 * content that replaces it. Swapping in history causes no layout shift.
 * -----------------------------------------------------------------------------------------------*/

/** Deterministic 0..1 values, so server and client draw the same lengths. */
function random(seed: number) {
  let s = (seed * 9301 + 49297) % 233280
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

/* -------------------------------------------------------------------------------------------------
 * Types and context
 * -----------------------------------------------------------------------------------------------*/

type MessageRole = "user" | "assistant" | "system"

type MessageLayout = "auto" | "bubble" | "flat" | "compact"

type MessageState = "streaming" | "done" | "edited" | "error" | "stopped" | "queued"

/* -------------------------------------------------------------------------------------------------
 * Message
 * -----------------------------------------------------------------------------------------------*/

interface MessageProps extends React.ComponentProps<"div"> {
  /** Who wrote it. Named `from` so the ARIA `role` attribute stays free. */
  from: MessageRole
  /**
   * `auto` gives users a subtle bubble and assistants a flat, document-style block. `compact`
   * is the dense log style for agent traces and side panels. Defaults to `auto`.
   */
  layout?: MessageLayout
  /** Lifecycle state. Defaults to `done`. */
  state?: MessageState
  /** Follows a message from the same author: tightens the gap and hides the avatar. */
  grouped?: boolean
  /** The newest message. Keeps its actions visible instead of revealing them on hover. */
  latest?: boolean
  /**
   * Enter animation. Defaults to animating only messages that arrive after the conversation
   * mounted, so restored history appears at once.
   */
  animate?: boolean
  /** Announce the text to screen readers when streaming finishes. Defaults to true. */
  announce?: boolean
}

/** Scroll behavior for imperative calls. `smooth` falls back to instant under reduced motion. */
type ChatcnScrollBehavior = "smooth" | "instant"

/* -------------------------------------------------------------------------------------------------
 * Context
 * -----------------------------------------------------------------------------------------------*/

interface ConversationContextValue {
  scrollRef: (element: HTMLElement | null) => void
  contentRef: (element: HTMLElement | null) => void
  spacerRef: (element: HTMLElement | null) => void
  /** Within the threshold of the bottom. */
  isAtBottom: boolean
  /** Following new content. */
  isSticky: boolean
  /** More than one viewport from the bottom. */
  isFar: boolean
  /** Messages that arrived below while the reader was scrolled up. */
  unread: number
  scrollToBottom: (options?: { behavior?: ChatcnScrollBehavior }) => void
  scrollToTurn: (element: HTMLElement, options?: { behavior?: ChatcnScrollBehavior }) => void
  /** Read text to screen readers through the conversation's polite live region. */
  announce: (text: string) => void
  /** False during the first render, so restored history does not animate in. */
  ready: boolean
}

const ConversationContext = React.createContext<ConversationContextValue | null>(null)

/** Scroll state and controls of the nearest `Conversation`. Returns null outside one. */
function useConversation() {
  return React.useContext(ConversationContext)
}

interface MessageContextValue {
  from: MessageRole
  /** Resolved layout: `auto` becomes `bubble` for users and `flat` for everyone else. */
  layout: Exclude<MessageLayout, "auto">
  state: MessageState
  /** The newest message: its actions stay visible. */
  latest: boolean
}

const MessageContext = React.createContext<MessageContextValue | null>(null)

/**
 * One turn in the conversation. Compose `MessageAvatar`, `MessageContent`, `MessageMeta`,
 * `MessageStatus` and `MessageActions` inside it.
 */
export function Message({
  from,
  layout: layoutProp = "auto",
  state = "done",
  grouped = false,
  latest = false,
  animate,
  announce = true,
  className,
  children,
  ...props
}: MessageProps) {
  const conversation = useConversation()
  const layout: MessageContextValue["layout"] =
    layoutProp === "auto" ? (from === "user" ? "bubble" : "flat") : layoutProp
  const [enter] = React.useState(() => animate ?? conversation?.ready ?? false)
  const ref = React.useRef<HTMLDivElement>(null)

  // Screen readers hear the finished reply once, never token by token.
  const previous = React.useRef(state)
  React.useEffect(() => {
    const was = previous.current
    previous.current = state
    if (!announce || was !== "streaming" || state === "streaming") return
    const text = ref.current?.querySelector('[data-slot="message-content"]')?.textContent?.trim()
    if (text) conversation?.announce(text)
  }, [state, announce, conversation])

  const value = React.useMemo(
    () => ({ from, layout, state, latest }),
    [from, layout, state, latest],
  )

  return (
    <MessageContext.Provider value={value}>
      <div
        ref={ref}
        data-slot="message"
        data-role={from}
        data-layout={layout}
        data-message-state={state}
        data-grouped={grouped ? "" : undefined}
        data-latest={latest ? "" : undefined}
        aria-busy={state === "streaming" || undefined}
        className={cn(
          "group/message relative flex min-w-0 flex-col",
          layout === "compact" ? "gap-1" : "gap-2",
          layout === "bubble" ? "items-end" : "items-start",
          from === "system" && layout !== "compact" && "items-center text-center",
          grouped && (layout === "compact" ? "-mt-2" : "-mt-4"),
          // An avatar sits in the start gutter (the end gutter for bubbles).
          layout === "bubble"
            ? "has-[>[data-slot=message-avatar]]:pe-9"
            : "has-[>[data-slot=message-avatar]]:ps-9",
          enter &&
            (from === "user"
              ? "ease-(--chatcn-ease-out-soft) transition-[opacity,translate] duration-200 starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0"
              : "ease-(--chatcn-ease-out-soft) transition-opacity duration-150 starting:opacity-0"),
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </MessageContext.Provider>
  )
}

/* -------------------------------------------------------------------------------------------------
 * MessageAvatar
 * -----------------------------------------------------------------------------------------------*/

interface MessageAvatarProps extends React.ComponentProps<"span"> {
  /** Image URL. Falls back to initials, then to the role default. */
  src?: string
  /** Name used for initials and the image alt text. */
  name?: string
  /**
   * `motif` is the kit's square mark, the default for assistants. `initials` is the default for
   * users. Pass children for a provider mark.
   */
  variant?: "motif" | "initials"
}

/** Role, layout and state of the nearest `Message`. Returns null outside one. */
function useMessage() {
  return React.useContext(MessageContext)
}

function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? (words.at(-1)?.[0] ?? "") : ""))
    .toUpperCase()
    .slice(0, 2)
}

/** Avatar in the message gutter. Hidden, but still spaced, on grouped messages. */
function MessageAvatar({ src, name, variant, className, children, ...props }: MessageAvatarProps) {
  const ctx = useMessage()
  const [failed, setFailed] = React.useState(false)
  const kind = variant ?? (ctx?.from === "assistant" ? "motif" : "initials")
  const compact = ctx?.layout === "compact"

  let body: React.ReactNode
  if (children) body = children
  else if (src && !failed)
    body = (
      <img
        src={src}
        alt={name ?? ""}
        onError={() => setFailed(true)}
        className="size-full object-cover"
      />
    )
  else if (kind === "motif")
    body = <span aria-hidden="true" className="bg-(color:--chatcn-fg) size-2.5 rounded-[3px]" />
  // Two letters do not fit the 20 px compact avatar: it shows the first initial only.
  else
    body = <span aria-hidden="true">{name ? initialsOf(name).slice(0, compact ? 1 : 2) : "Y"}</span>

  return (
    <span
      data-slot="message-avatar"
      title={name}
      className={cn(
        "absolute top-0 grid shrink-0 place-items-center overflow-hidden rounded-full select-none",
        compact ? "text-[0.75rem]/[1rem] size-5" : "text-[0.75rem]/[1rem] size-6",
        // Centered on the first line of text: bubbles and compact user turns are padded.
        ctx?.layout === "bubble"
          ? "end-0 top-2.5"
          : compact && ctx?.from === "user"
            ? "start-0 top-1.5"
            : "start-0",
        kind === "motif" && !children && !src
          ? "bg-transparent"
          : "bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) font-medium shadow-[inset_0_0_0_1px_var(--chatcn-alpha-200)]",
        "group-data-[grouped]/message:invisible",
        className,
      )}
      {...props}
    >
      {body}
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * MessageContent
 * -----------------------------------------------------------------------------------------------*/

/**
 * The text of a message, capped at a 68ch measure. Plain text keeps its line breaks. Markdown
 * renderers drop in as children and inherit the 15/24 prose size.
 */
export function MessageContent({ className, children, ...props }: React.ComponentProps<"div">) {
  const ctx = useMessage()
  const layout = ctx?.layout ?? "flat"
  const from = ctx?.from ?? "assistant"
  const state = ctx?.state ?? "done"
  const plain = typeof children === "string"

  return (
    <div
      data-slot="message-content"
      className={cn(
        "text-(color:--chatcn-fg) min-w-0 [overflow-wrap:anywhere]",
        // Bubbles fill their lines: pretty wrapping would leave a wide, half-empty bubble.
        layout !== "bubble" && "text-pretty",
        plain && "whitespace-pre-wrap",
        layout === "bubble" &&
          "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] rounded-(--chatcn-radius-xl) bg-(color:--chatcn-fill) max-w-[80%] px-4 py-2.5 text-start",
        layout === "flat" && "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] w-full max-w-[68ch]",
        layout === "compact" &&
          (from === "user"
            ? "text-[0.875rem]/[1.25rem] tracking-[-0.003em] rounded-(--chatcn-radius-md) bg-(color:--chatcn-fill) max-w-full px-3 py-1.5"
            : "text-[0.875rem]/[1.25rem] tracking-[-0.003em] w-full max-w-[68ch]"),
        from === "system" && "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) max-w-[60ch]",
        // Queued turns are not sent yet: an outline instead of a fill says "pending".
        state === "queued" &&
          from === "user" &&
          "text-(color:--chatcn-fg-muted) border-(color:--chatcn-border-strong) border border-dashed bg-transparent",
        state === "error" && from === "user" && "text-(color:--chatcn-fg-muted)",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function MessageSkeletonItem({
  from,
  lines,
  avatar = false,
  layout = "auto",
  seed = 1,
  width: widthProp,
  className,
  ...props
}: MessageSkeletonItemProps) {
  const rand = random(seed)
  const compact = layout === "compact"
  const row = compact ? "h-5" : "h-6"
  const count = Math.max(1, lines ?? (from === "user" ? 1 : 3))

  if (from === "user") {
    // A bubble is a filled shape already: its width says "short question", lines set its height.
    const width = widthProp ?? `${(count > 1 ? 58 + rand() * 20 : 26 + rand() * 30).toFixed(1)}%`
    return (
      <Message
        from="user"
        layout={compact ? "compact" : "auto"}
        animate={false}
        announce={false}
        data-skeleton=""
        className={className}
        {...props}
      >
        {avatar ? (
          <MessageAvatar aria-hidden="true">
            <span />
          </MessageAvatar>
        ) : null}
        <MessageContent aria-hidden="true" style={{ width }}>
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className={cn("block", row)} />
          ))}
        </MessageContent>
      </Message>
    )
  }

  const widths = Array.from({ length: count }, (_, i) =>
    i === count - 1 && count > 1 ? 34 + rand() * 36 : 82 + rand() * 18,
  )
  return (
    <Message
      from="assistant"
      layout={compact ? "compact" : "auto"}
      animate={false}
      announce={false}
      data-skeleton=""
      className={className}
      {...props}
    >
      {avatar ? (
        <MessageAvatar aria-hidden="true">
          <span />
        </MessageAvatar>
      ) : null}
      <MessageContent aria-hidden="true">
        {widths.map((w, i) => (
          <span key={i} className={cn("flex items-center", row)}>
            <span
              style={{ width: `${w.toFixed(1)}%` }}
              className={cn("bg-(color:--chatcn-fill) block rounded-full", compact ? "h-2" : "h-2.5")}
            />
          </span>
        ))}
      </MessageContent>
    </Message>
  )
}

export interface MessageSkeletonShape {
  from: SkeletonRole
  /** Lines of text in the message that will replace it. Wins over `chars`. */
  lines?: number
  /**
   * Length of the message text, in characters. The skeleton measures its column and the prose
   * font and works out the lines (and a short bubble's width) at the current width, so the shape
   * still matches on a phone.
   */
  chars?: number
}

export interface MessageSkeletonProps extends Omit<React.ComponentProps<"div">, "children"> {
  /**
   * The exact shape of the thread when you know it (from cached metadata): one entry per
   * message with its role and its line count or text length. Overrides `count` and `startWith`,
   * so the swap to the real messages moves next to nothing.
   */
  items?: MessageSkeletonShape[]
  /** How many messages to sketch. Default 4. */
  count?: number
  /** Who wrote the first one. Turns alternate from there. Default `user`. */
  startWith?: SkeletonRole
  /** Reserve the avatar gutter, matching messages that show avatars. */
  avatar?: boolean
  /** Match `Message` layout: `auto` (bubble and flat) or the dense `compact` log. */
  layout?: "auto" | "compact"
  /** Changes the line lengths. Use a different seed per page so threads do not look stamped. */
  seed?: number
  /** Slow opacity pulse while loading. Off under reduced motion. Default true. */
  pulse?: boolean
  /**
   * Wait before showing, in ms, so fast loads never flash a skeleton. The space is reserved from
   * the first frame, so nothing moves when it appears. Default 200.
   */
  delay?: number
  /** Announced to screen readers. Default "Loading earlier messages". */
  label?: string
}

/* -------------------------------------------------------------------------------------------------
 * Fitting a known text length to the current width
 * -----------------------------------------------------------------------------------------------*/

interface TextMetrics {
  /** Width of the skeleton column, in px. */
  width: number
  /** Average width of one character of prose, in px. */
  char: number
  /** Width of "0" in the prose font, for the 68ch measure. */
  ch: number
}

const SAMPLE = "Moved the cleanup job to 03:30 so it no longer overlaps the backup."

/**
 * Measures the column and the prose font once, and again when the column resizes. Off (and
 * free) unless an item gives `chars`. Server render and first paint fall back to line counts.
 */
function useTextMetrics(enabled: boolean) {
  const ref = React.useRef<HTMLDivElement>(null)
  const probeRef = React.useRef<HTMLSpanElement>(null)
  const [metrics, setMetrics] = React.useState<TextMetrics | null>(null)
  React.useLayoutEffect(() => {
    const root = ref.current
    const probe = probeRef.current
    if (!enabled || !root || !probe) return
    const measure = () => {
      const zero = probe.firstElementChild as HTMLElement | null
      const sample = probe.lastElementChild as HTMLElement | null
      if (!zero || !sample) return
      const next = {
        width: root.clientWidth,
        char: sample.getBoundingClientRect().width / SAMPLE.length,
        ch: zero.getBoundingClientRect().width / 10,
      }
      setMetrics((prev) =>
        prev && prev.width === next.width && prev.char === next.char ? prev : next,
      )
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
  }, [enabled])
  const probe = enabled ? (
    <span
      ref={probeRef}
      aria-hidden="true"
      className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] invisible absolute start-0 top-0 flex whitespace-pre"
    >
      <span>0000000000</span>
      <span>{SAMPLE}</span>
    </span>
  ) : null
  return { ref, probe, metrics }
}

// Lines rarely fill to the edge: words that do not fit wrap early.
const WRAP_SLACK = 1.08

function fit(
  item: MessageSkeletonShape,
  metrics: TextMetrics | null,
  { avatar, compact }: { avatar: boolean; compact: boolean },
): { lines: number; width?: string } {
  const fallback = item.from === "user" ? 1 : 3
  if (item.lines !== undefined || item.chars === undefined || !metrics)
    return { lines: item.lines ?? fallback }
  // Compact prose is 14 px against the 15 px probe.
  const scale = compact ? 14 / 15 : 1
  const char = metrics.char * scale
  const row = metrics.width - (avatar ? 36 : 0)
  const text = item.chars * char
  if (item.from === "user") {
    if (compact) {
      const inner = row - 24
      return { lines: Math.max(1, Math.ceil((text * WRAP_SLACK) / inner)) }
    }
    // Bubbles: 80% of the row at most, 16 px of padding a side.
    const inner = row * 0.8 - 32
    if (text <= inner) return { lines: 1, width: `${Math.ceil(text + 32)}px` }
    return { lines: Math.ceil((text * WRAP_SLACK) / inner), width: "80%" }
  }
  const measure = Math.min(row, 68 * metrics.ch * scale)
  return { lines: Math.max(1, Math.ceil((text * WRAP_SLACK) / measure)) }
}

const css = `
@keyframes chatcn-skeleton-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes chatcn-skeleton-pulse { from { opacity: 1 } to { opacity: 0.6 } }
`

/* -------------------------------------------------------------------------------------------------
 * MessageSkeleton
 * -----------------------------------------------------------------------------------------------*/

/**
 * Placeholder for thread history while it loads: alternating user bubbles and assistant
 * paragraphs with varied line lengths. No shimmer (that is reserved for Thinking): a slow
 * 2 s opacity pulse that stops under reduced motion. Put it where the messages will render,
 * with the same gap, for example inside `ConversationContent`.
 */
export function MessageSkeleton({
  items: shape,
  count = 4,
  startWith = "user",
  avatar = false,
  layout = "auto",
  seed = 7,
  pulse = true,
  delay = 200,
  label = "Loading earlier messages",
  className,
  style,
  ...props
}: MessageSkeletonProps) {
  const rand = random(seed)
  const other: SkeletonRole = startWith === "user" ? "assistant" : "user"
  const measured = useTextMetrics(Boolean(shape?.some((item) => item.chars !== undefined)))
  const items = shape
    ? shape.map((item, i) => ({
        from: item.from,
        ...fit(item, measured.metrics, { avatar, compact: layout === "compact" }),
        seed: seed * 31 + i * 7,
      }))
    : Array.from({ length: Math.max(0, count) }, (_, i) => {
        const from = i % 2 === 0 ? startWith : other
        const r = rand()
        // Mostly one-line questions; answers run 2 to 5 lines.
        const lines = from === "user" ? (r > 0.75 ? 2 : 1) : 2 + Math.floor(r * 4)
        return { from, lines, width: undefined as string | undefined, seed: seed * 31 + i * 7 }
      })

  return (
    <div
      ref={measured.ref}
      role="status"
      aria-live="polite"
      data-slot="message-skeleton"
      data-pulse={pulse ? "" : undefined}
      style={
        {
          animation:
            delay > 0
              ? `chatcn-skeleton-in 150ms var(--chatcn-ease-out) ${delay}ms backwards`
              : undefined,
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "relative flex w-full min-w-0 flex-col",
        layout === "compact" ? "gap-4" : "gap-6",
        className,
      )}
      {...props}
    >
      <style href="chatcn-message-skeleton" precedence="default">
        {css}
      </style>
      <span className="sr-only">{label}</span>
      {measured.probe}
      {items.map((item, i) => (
        <MessageSkeletonItem
          key={i}
          from={item.from}
          lines={item.lines}
          width={item.width}
          avatar={avatar}
          layout={layout}
          seed={item.seed}
          className={cn(
            pulse &&
              "motion-safe:animate-[chatcn-skeleton-pulse_2s_var(--chatcn-ease-in-out)_infinite_alternate]",
          )}
        />
      ))}
    </div>
  )
}

export default MessageSkeleton
