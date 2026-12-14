"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4)}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-reasoning")) {
  const style = document.createElement("style")
  style.id = "chatcn-reasoning"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/** Streaming state shared by text and reasoning parts. */
type ChatcnTextState = "streaming" | "done"

/** Model reasoning or thinking text. */
type ChatcnReasoningPart = {
  type: "reasoning"
  text: string
  id?: string
  state?: ChatcnTextState
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ReasoningVariant = "inline" | "card" | "minimal"

export interface ReasoningProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The reasoning text so far. Blank-line paragraphs; `**Heading**` lines become headings. */
  text?: string
  /** `streaming` while the model thinks, `done` afterwards. */
  state?: "streaming" | "done"
  /** Epoch ms when thinking started. Measured from the first streaming render when omitted. */
  startedAt?: number
  /** Final thinking time in ms. Measured automatically when omitted. */
  durationMs?: number
  /**
   * One line about what the model is thinking about right now, shown next to "Thinking". Derived
   * from the latest heading or paragraph when omitted. Pass `null` to hide it.
   */
  summary?: React.ReactNode
  /** The provider hid or encrypted the reasoning. Only the duration and a note are shown. */
  redacted?: boolean
  variant?: ReasoningVariant
  /** Custom body, for example a markdown renderer. Replaces the built-in text view. */
  children?: React.ReactNode
  open?: boolean
  /** Collapsed by default, also while streaming. Nothing ever closes it on a timer. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/* -------------------------------------------------------------------------------------------------
 * From a message part
 * -----------------------------------------------------------------------------------------------*/

/** Maps a reasoning part (chatcn contract or AI SDK) to `Reasoning` props. */
export function reasoningPropsFromPart(
  part: ChatcnReasoningPart,
): Pick<ReasoningProps, "text" | "state" | "redacted"> {
  return {
    text: part.text,
    state: part.state === "streaming" ? "streaming" : "done",
    // Providers that encrypt reasoning send an empty text part once it is done.
    redacted: part.state !== "streaming" && part.text.trim() === "",
  }
}

interface UseChatcnElapsedOptions {
  /** True while the timed work is happening. */
  running: boolean
  /** Epoch ms when the work started. Measured from the first `running` render when omitted. */
  startedAt?: number
  /** Final duration from the runtime. Wins over the measured one once `running` is false. */
  durationMs?: number
}

interface UseChatcnElapsedResult {
  /** Live elapsed ms while running, the final duration afterwards, `undefined` when unknown. */
  ms: number | undefined
  running: boolean
}

/**
 * Elapsed time for a step, a run or a reasoning block.
 *
 * Ticks once per second, aligned to the start time so the counter turns over exactly at 1 s,
 * 2 s and so on, never at random offsets. A counter that changes faster only adds noise.
 */
function useChatcnElapsed({
  running,
  startedAt,
  durationMs,
}: UseChatcnElapsedOptions): UseChatcnElapsedResult {
  const [autoStart, setAutoStart] = React.useState<number>()
  const [measured, setMeasured] = React.useState<number>()
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  const [now, setNow] = React.useState<number | null>(null)
  const start = startedAt ?? autoStart

  // Record our own start when the caller gives none. A new run (running again) starts over.
  React.useEffect(() => {
    if (!running) return
    if (startedAt === undefined) setAutoStart((prev) => prev ?? Date.now())
    setMeasured(undefined)
    setNow(Date.now())
  }, [running, startedAt])

  // Freeze the measured duration when the work stops.
  const wasRunning = React.useRef(running)
  React.useEffect(() => {
    if (wasRunning.current && !running && start !== undefined) {
      setMeasured(Date.now() - start)
      setAutoStart(undefined)
    }
    wasRunning.current = running
  }, [running, start])

  React.useEffect(() => {
    if (!running || start === undefined) return
    let id: number
    const schedule = () => {
      const elapsed = Date.now() - start
      // Next whole-second boundary, plus a few ms so rounding never shows the old second.
      const wait = 1000 - (((elapsed % 1000) + 1000) % 1000) + 8
      id = window.setTimeout(() => {
        setNow(Date.now())
        schedule()
      }, wait)
    }
    schedule()
    return () => window.clearTimeout(id)
  }, [running, start])

  if (running)
    return { ms: start === undefined ? undefined : Math.max(0, (now ?? start) - start), running }
  return { ms: durationMs ?? measured, running }
}

/* -------------------------------------------------------------------------------------------------
 * Text helpers
 * -----------------------------------------------------------------------------------------------*/

const HEADING = /^\s*\*\*(.+?)\*\*\s*$/

/** The latest heading, or else the first sentence of the latest finished paragraph. */
function deriveSummary(text: string): string | undefined {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
  for (let i = blocks.length - 1; i >= 0; i--) {
    const match = HEADING.exec(blocks[i] as string)
    if (match) return match[1]
  }
  // Only use a paragraph once its first sentence is complete, so the line does not churn.
  for (let i = blocks.length - 1; i >= 0; i--) {
    const sentence = /^(.+?[.!?])(\s|$)/.exec(blocks[i] as string)
    if (sentence) return sentence[1]
  }
  return undefined
}

const NBSP = " "

/**
 * Formats a duration the chatcn way: numerals, a non-breaking space before the unit.
 * `precise` (the default) keeps a decimal under 10 s and milliseconds under 1 s, for finished
 * steps. Turn it off for live counters and "Thought for 12 s", which read in whole seconds.
 */
function formatChatcnDuration(ms: number, { precise = true }: { precise?: boolean } = {}) {
  const safe = Math.max(0, ms)
  if (precise && safe < 1000) return `${Math.max(1, Math.round(safe))}${NBSP}ms`
  const s = safe / 1000
  if (precise && s < 10) return `${s.toFixed(1)}${NBSP}s`
  if (s < 60) return `${precise ? Math.round(s) : Math.floor(s)}${NBSP}s`
  const totalS = Math.floor(s)
  const h = Math.floor(totalS / 3600)
  const m = Math.floor((totalS % 3600) / 60)
  const rest = totalS % 60
  if (h > 0) return `${h}${NBSP}h ${m}${NBSP}m`
  return `${m}${NBSP}m ${rest}${NBSP}s`
}

/**
 * Smooth height for content that grows while it streams.
 *
 * Measures the inner element with a ResizeObserver and returns its height for an outer wrapper,
 * which transitions `height` with CSS. Each streamed line then eases in instead of jumping the
 * layout below it. Height is the one layout property worth animating here: it is short, it is
 * bounded by a max height, and it stops changing when the stream ends.
 *
 * Returns a callback ref, so it works for content that mounts later (a panel that opens).
 *
 * ```tsx
 * const { innerRef, height } = useChatcnAutoHeight()
 * <div style={{ height }} className="overflow-hidden transition-[height] duration-200">
 *   <div ref={innerRef}>{text}</div>
 * </div>
 * ```
 */
function useChatcnAutoHeight<T extends HTMLElement = HTMLDivElement>({
  enabled = true,
}: {
  enabled?: boolean
} = {}) {
  const [node, setNode] = React.useState<T | null>(null)
  const [height, setHeight] = React.useState<number>()

  React.useLayoutEffect(() => {
    if (!enabled || !node) {
      setHeight(undefined)
      return
    }
    setHeight(node.getBoundingClientRect().height)
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const box = entry.borderBoxSize?.[0]
      setHeight(box ? box.blockSize : entry.target.getBoundingClientRect().height)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, node])

  return { innerRef: setNode as React.RefCallback<T>, height: enabled ? height : undefined }
}

/**
 * Keeps a scroll container pinned to the bottom while content streams in, and lets go the moment
 * the user scrolls up. Scrolling back to the bottom pins it again. Pass any value that changes
 * when content grows (the text, a line count) as `dep`. Returns a callback ref.
 */
function useChatcnStickToBottom<T extends HTMLElement = HTMLDivElement>(
  dep: unknown,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const [node, setNode] = React.useState<T | null>(null)
  const pinned = React.useRef(true)

  React.useEffect(() => {
    if (!node) return
    pinned.current = true
    const onScroll = () => {
      pinned.current = node.scrollHeight - node.scrollTop - node.clientHeight < 24
    }
    node.addEventListener("scroll", onScroll, { passive: true })
    return () => node.removeEventListener("scroll", onScroll)
  }, [node])

  React.useLayoutEffect(() => {
    if (!enabled || !node || !pinned.current) return
    node.scrollTop = node.scrollHeight
  }, [dep, enabled, node])

  return setNode as React.RefCallback<T>
}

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
  ["path", {"d":"m4 4 16 16"}],
  ["path", {"d":"M14.24 18.25a10.19 10.19 0 0 1-11.47-5.61 1.5 1.5 0 0 1 0-1.28 10.19 10.19 0 0 1 1.7-2.54"}],
  ["path", {"d":"M9.76 5.75a10.19 10.19 0 0 1 11.47 5.61 1.5 1.5 0 0 1 0 1.28 10.19 10.19 0 0 1-1.7 2.54"}],
  ["path", {"d":"M11.36 14.93a3 3 0 0 1-2.29-2.29"}],
  ["path", {"d":"M12.64 9.07a3 3 0 0 1 2.29 2.29"}],
]

const EyeOffIcon: Icon = /* @__PURE__ */ createIcon("eye-off", iconNode)

function ReasoningText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/)
  return (
    <>
      {blocks.map((block, i) => {
        const heading = HEADING.exec(block)
        return heading ? (
          <p key={i} className="text-(color:--chatcn-fg) font-medium">
            {heading[1]}
          </p>
        ) : (
          <p key={i} className="whitespace-pre-wrap">
            {block}
          </p>
        )
      })}
    </>
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"M4 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0"}],
  ["path", {"d":"M9.5 18h4a3 3 0 0 0 0-6h-3a3 3 0 0 1 0-6h4"}],
  ["path", {"d":"M17.25 4h1.5A1.25 1.25 0 0 1 20 5.25v1.5A1.25 1.25 0 0 1 18.75 8h-1.5A1.25 1.25 0 0 1 16 6.75v-1.5A1.25 1.25 0 0 1 17.25 4"}],
]

const ReasoningIcon: Icon = /* @__PURE__ */ createIcon("reasoning", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode4)

/** Spoken form for live regions: "12 seconds", "2 minutes 4 seconds". */
function speakChatcnDuration(ms: number) {
  const totalS = Math.max(1, Math.round(ms / 1000))
  const m = Math.floor(totalS / 60)
  const s = totalS % 60
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`
  if (m === 0) return part(s, "second")
  return s === 0 ? part(m, "minute") : `${part(m, "minute")} ${part(s, "second")}`
}

/* -------------------------------------------------------------------------------------------------
 * Reasoning
 * -----------------------------------------------------------------------------------------------*/

/**
 * Model reasoning behind one quiet line: "Thinking" with a live timer while it streams, then
 * "Thought for 12 s". Collapsed by default and never closed on a timer: if the user opens it while
 * the model thinks, it stays open. The body grows with smooth height so streamed lines ease in.
 */
export function Reasoning({
  text = "",
  state = "done",
  startedAt,
  durationMs,
  summary,
  redacted = false,
  variant = "inline",
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: ReasoningProps) {
  const streaming = state === "streaming"
  const { ms } = useChatcnElapsed({ running: streaming, startedAt, durationMs })
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const shownSummary = React.useMemo(() => {
    if (summary !== undefined) return summary
    if (redacted || !streaming) return undefined
    return deriveSummary(text)
  }, [summary, redacted, streaming, text])

  const seconds = ms === undefined ? undefined : formatChatcnDuration(ms, { precise: false })
  const doneLabel =
    ms === undefined
      ? "Thought for a few seconds"
      : `Thought for ${formatChatcnDuration(Math.max(ms, 1000), { precise: false })}`

  const { innerRef, height } = useChatcnAutoHeight({ enabled: streaming && open })
  const scrollRef = useChatcnStickToBottom(text, { enabled: streaming })

  const isCard = variant === "card"
  const isMinimal = variant === "minimal"

  const header = streaming ? (
    <>
      <ShimmerText className={cn("shrink-0 whitespace-nowrap", isMinimal && "font-normal")}>
        Thinking
      </ShimmerText>
      {seconds && ms !== undefined && ms >= 1000 ? (
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
          {seconds}
        </span>
      ) : null}
      {shownSummary && !isMinimal ? (
        <span
          data-slot="reasoning-summary"
          className="text-(color:--chatcn-fg-subtle) min-w-0 truncate font-normal"
        >
          {shownSummary}
        </span>
      ) : null}
    </>
  ) : (
    <>
      <span
        className={cn(
          "shrink-0 tabular-nums",
          isMinimal ? "font-normal" : "font-medium",
          "text-(color:--chatcn-fg-muted) group-hover/reasoning-trigger:text-(color:--chatcn-fg) transition-colors duration-150",
        )}
      >
        {doneLabel}
      </span>
      {redacted ? (
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1 [&_svg]:size-3.5">
          <EyeOffIcon aria-hidden="true" className="shrink-0" />
          <span className="truncate">Hidden by the provider</span>
        </span>
      ) : null}
    </>
  )

  const body = redacted ? (
    <p className="text-pretty">
      Reasoning hidden by the provider. It stays encrypted and goes back to the model with the next
      turn, so the answer still builds on it.
    </p>
  ) : (
    (children ??
    (text ? (
      <ReasoningText text={text} />
    ) : (
      <p className="text-(color:--chatcn-fg-subtle)">Starting to think…</p>
    )))
  )

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setOpen}
      render={<div />}
      data-slot="reasoning"
      data-reasoning-state={streaming ? "streaming" : "done"}
      data-variant={variant}
      className={cn(
        "group/reasoning text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0",
        isCard && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden",
        className,
      )}
      {...props}
    >
      <Collapsible.Trigger
        className={cn(
          "group/reasoning-trigger flex min-w-0 items-center text-start outline-none select-none",
          "ease-(--chatcn-ease-standard) transition-colors duration-150",
          "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
          isCard && "hover:bg-(color:--chatcn-alpha-100) h-10 w-full gap-2.5 px-3.5",
          variant === "inline" &&
            "rounded-(--chatcn-radius-md) hover:bg-(color:--chatcn-fill-hover) h-8 w-full gap-2.5 px-2",
          isMinimal &&
            "rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) inline-flex h-7 max-w-full gap-1.5 focus-visible:outline-offset-2",
        )}
      >
        {isMinimal ? null : (
          <span
            aria-hidden="true"
            className={cn(
              "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
              streaming ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            <ReasoningIcon />
          </span>
        )}
        <span className="flex min-w-0 flex-1 items-baseline gap-2">{header}</span>
        {isMinimal ? (
          <ChevronRightIcon
            aria-hidden="true"
            className={cn(
              "ease-(--chatcn-ease-out) size-3.5 shrink-0 transition-[rotate] duration-200 rtl:-scale-x-100",
              "group-data-[open]/reasoning:rotate-90 motion-reduce:transition-none",
            )}
          />
        ) : (
          <ChevronDownIcon
            aria-hidden="true"
            className={cn(
              "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) size-4 shrink-0 transition-[rotate] duration-200",
              "group-data-[open]/reasoning:rotate-180 motion-reduce:transition-none",
            )}
          />
        )}
      </Collapsible.Trigger>

      <Collapsible.Panel
        className={cn(
          "h-(--collapsible-panel-height) overflow-hidden",
          "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
          "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-150",
          "data-[starting-style]:h-0 data-[starting-style]:opacity-0",
        )}
      >
        {/* Smooth height while streaming: the outer box eases to the measured inner height. */}
        <div
          style={{ height }}
          className="ease-(--chatcn-ease-out) overflow-hidden transition-[height] duration-200 motion-reduce:transition-none"
        >
          <div ref={innerRef}>
            <div
              ref={scrollRef}
              data-slot="reasoning-content"
              className={cn(
                "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) chatcn-scroll flex max-h-72 flex-col gap-2 overflow-y-auto text-pretty",
                isCard && "px-3.5 pt-0.5 pb-3.5",
                variant === "inline" &&
                  "border-(color:--chatcn-border) ms-[15.5px] mt-1 mb-2 border-s ps-[17.5px]",
                isMinimal && "border-(color:--chatcn-border) mt-1 mb-2 border-s ps-3",
              )}
            >
              {body}
            </div>
          </div>
        </div>
      </Collapsible.Panel>

      {/* Announce once, when thinking ends. Never every second. */}
      <span aria-live="polite" className="sr-only">
        {!streaming && ms !== undefined ? `Thought for ${speakChatcnDuration(ms)}` : ""}
      </span>
    </Collapsible.Root>
  )
}

export default Reasoning
