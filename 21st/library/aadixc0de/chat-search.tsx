"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-exit-scale:0.98;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-enter { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-chat-search")) {
  const style = document.createElement("style")
  style.id = "chatcn-chat-search"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface ChatSearchMessage {
  id: string
  role: "user" | "assistant"
  text: string
}

export interface ChatSearchChat {
  id: string
  title: string
  updatedAt: Date | number | string
  messages: ChatSearchMessage[]
}

/** `all`, only what the user wrote, or only the assistant's replies. */
export type ChatSearchRole = "all" | "user" | "assistant"

/* -------------------------------------------------------------------------------------------------
 * Matching
 *
 * Two matchers share one result shape, a score and the ranges to emphasize:
 * - `fuzzyMatch` for short labels (command palette, thread titles): the query letters in order,
 *   rewarded for word starts and runs, so "nwc" finds "New chat" and "rspg" finds "Runs page".
 * - `findTerms` for full text (chat search): every word of the query as a substring, so the
 *   snippet shows exactly what matched.
 * -----------------------------------------------------------------------------------------------*/

/** Half-open `[start, end)` character ranges into the searched text. */
type MatchRange = readonly [start: number, end: number]

/* -------------------------------------------------------------------------------------------------
 * Snippets
 * -----------------------------------------------------------------------------------------------*/

interface Snippet {
  text: string
  ranges: MatchRange[]
  /** Text was cut before or after the window. */
  before: boolean
  after: boolean
}

export interface ChatSearchResult {
  /** Unique row key. */
  id: string
  chatId: string
  title: string
  /** Ranges of `title` that matched. */
  titleRanges?: MatchRange[]
  /** The message the snippet comes from, to scroll to it on open. */
  messageId?: string
  role?: "user" | "assistant"
  /** A plain string, or a window with match ranges from `snippetAround`. */
  snippet?: Snippet | string
  /** Matches across the whole chat. Shown when more than one. */
  matchCount?: number
  updatedAt: Date | number | string
}

interface FuzzyResult {
  /** Higher is better. Comparable between items for the same query only. */
  score: number
  ranges: MatchRange[]
}

/** Lowercase and strip accents so "resume" finds "Résumé", only when lengths (and ranges) hold. */
function fold(text: string) {
  const lower = text.toLowerCase()
  const stripped = lower.normalize("NFD").replace(/\p{M}/gu, "")
  return stripped.length === lower.length ? stripped : lower
}

const WORD_BREAK = /[\s\-_/.:,()[\]]/

function mergeRanges(ranges: MatchRange[]): MatchRange[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0])
  const out: [number, number][] = []
  for (const [s, e] of sorted) {
    const last = out[out.length - 1]
    if (last && s <= last[1]) last[1] = Math.max(last[1], e)
    else out.push([s, e])
  }
  return out
}

/**
 * Every whitespace-separated term of the query as a case-insensitive substring of the text.
 * Returns null unless all terms are present. Used for full-text search across messages.
 */
function findTerms(query: string, text: string): FuzzyResult | null {
  const terms = fold(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return null
  const t = fold(text)
  const ranges: MatchRange[] = []
  let score = 0
  for (const term of terms) {
    let hits = 0
    for (let i = t.indexOf(term); i !== -1; i = t.indexOf(term, i + term.length)) {
      ranges.push([i, i + term.length])
      hits++
      if (i === 0 || WORD_BREAK.test(t[i - 1] ?? "")) score += 2
    }
    if (!hits) return null
    score += Math.min(hits, 5)
  }
  return { score, ranges: mergeRanges(ranges) }
}

/* -------------------------------------------------------------------------------------------------
 * Search
 * -----------------------------------------------------------------------------------------------*/

function toTime(value: ChatSearchChat["updatedAt"]) {
  return value instanceof Date ? value.getTime() : new Date(value).getTime()
}

/**
 * A window of `radius` characters around the first match, snapped to word boundaries, with the
 * ranges shifted into it. Whitespace runs collapse so a snippet is one clean line.
 */
function snippetAround(text: string, ranges: MatchRange[], radius = 64): Snippet {
  const flat = text.replace(/\s+/g, " ")
  // Collapsing whitespace shifts offsets; recompute ranges against the flat text.
  const map: number[] = []
  let j = 0
  for (let i = 0; i < text.length; i++) {
    const ws = /\s/.test(text[i] ?? "")
    if (ws && i > 0 && /\s/.test(text[i - 1] ?? "")) {
      map.push(j - 1)
      continue
    }
    map.push(j)
    j++
  }
  const shifted = ranges.map(([s, e]) => [map[s] ?? 0, (map[e - 1] ?? 0) + 1] as const)
  const first = shifted[0]
  if (!first) {
    const cut = flat.length > radius * 2
    return {
      text: cut ? flat.slice(0, radius * 2).trimEnd() : flat,
      ranges: [],
      before: false,
      after: cut,
    }
  }
  let start = Math.max(0, first[0] - Math.round(radius * 0.6))
  let end = Math.min(flat.length, first[1] + radius + Math.round(radius * 0.4))
  if (start > 0) {
    const space = flat.indexOf(" ", start)
    if (space !== -1 && space < first[0]) start = space + 1
  }
  if (end < flat.length) {
    const space = flat.lastIndexOf(" ", end)
    if (space > first[1]) end = space
  }
  return {
    text: flat.slice(start, end),
    ranges: shifted
      .filter(([s, e]) => e > start && s < end)
      .map(([s, e]) => [Math.max(0, s - start), Math.min(end, e) - start] as const),
    before: start > 0,
    after: end < flat.length,
  }
}

/**
 * Full-text search across chats. Every word of the query must appear in one message (or the
 * title). One result per chat, with the best message as a word-snapped snippet, ranked by title
 * hits, then match quality, then recency.
 */
export function searchChats(
  chats: readonly ChatSearchChat[],
  query: string,
  { role = "all", limit = 50 }: { role?: ChatSearchRole; limit?: number } = {},
): ChatSearchResult[] {
  if (!query.trim()) return []
  const scored: { result: ChatSearchResult; score: number; time: number }[] = []
  for (const chat of chats) {
    const titleHit = role === "all" ? findTerms(query, chat.title) : null
    let best: { message: ChatSearchMessage; score: number; ranges: MatchRange[] } | null = null
    let count = 0
    for (const message of chat.messages) {
      if (role !== "all" && message.role !== role) continue
      const hit = findTerms(query, message.text)
      if (!hit) continue
      count += hit.ranges.length
      if (!best || hit.score > best.score) best = { message, score: hit.score, ranges: hit.ranges }
    }
    if (!best && !titleHit) continue
    const source = best?.message ?? chat.messages.find((m) => m.role === "user") ?? chat.messages[0]
    scored.push({
      score:
        (titleHit ? titleHit.score * 3 + 10 : 0) + (best?.score ?? 0) + Math.min(count, 10) * 0.5,
      time: toTime(chat.updatedAt),
      result: {
        id: `${chat.id}:${source?.id ?? "title"}`,
        chatId: chat.id,
        title: chat.title,
        titleRanges: titleHit?.ranges,
        messageId: source?.id,
        role: source?.role,
        snippet: source ? snippetAround(source.text, best?.ranges ?? [], 110) : undefined,
        matchCount: count + (titleHit?.ranges.length ?? 0),
        updatedAt: chat.updatedAt,
      },
    })
  }
  return scored
    .sort((a, b) => b.score - a.score || b.time - a.time)
    .slice(0, limit)
    .map((s) => s.result)
}

/* -------------------------------------------------------------------------------------------------
 * Dates
 * -----------------------------------------------------------------------------------------------*/

const DAY = 86_400_000

/** "Today", "Yesterday", a weekday within a week, then "Sep 14", or "Sep 14, 2025" in other years. */
export function formatChatDate(value: ChatSearchChat["updatedAt"], now: number, locale?: string) {
  const time = toTime(value)
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const today = start.getTime()
  if (time >= today) return "Today"
  if (time >= today - DAY) return "Yesterday"
  const date = new Date(time)
  if (time >= today - 6 * DAY)
    return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(date)
  const sameYear = date.getFullYear() === start.getFullYear()
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  }).format(date)
}

/* -------------------------------------------------------------------------------------------------
 * ChatSearch
 * -----------------------------------------------------------------------------------------------*/

export interface ChatSearchProps
  extends Omit<React.ComponentProps<"div">, "onError" | "role" | "results"> {
  /** Chats to search locally. Leave out and pass `results` to search on a server. */
  chats?: ChatSearchChat[]
  /** Server results for the current query. Turns local search off. */
  results?: ChatSearchResult[]
  query?: string
  defaultQuery?: string
  /** Debounced by `debounceMs` in server mode. */
  onQueryChange?: (query: string) => void
  /** Server mode: a request is in flight. Results stay on screen; a spinner shows after 200 ms. */
  loading?: boolean
  /** Shows the error state with Retry. A string replaces the default message. */
  error?: boolean | string | null
  onRetry?: () => void
  /** Enter opens, Cmd/Ctrl+Enter or a middle click opens in a new tab. */
  onOpen?: (result: ChatSearchResult, options: { newTab: boolean }) => void
  /** Who the replies come from, in the snippet and the filter. Default "Assistant". */
  assistantName?: string
  /** Show All, Your messages and replies filters. Default true. */
  roleFilter?: boolean
  role?: ChatSearchRole
  defaultRole?: ChatSearchRole
  onRoleChange?: (role: ChatSearchRole) => void
  /** Recent chats while the query is empty. Default 6; 0 shows nothing. */
  recentLimit?: number
  /** Reference time for dates. Pass a fixed date for stable demos and tests. */
  now?: Date | number
  locale?: string
  /** Delay before `onQueryChange` fires in server mode, and before local results update. */
  debounceMs?: number
  placeholder?: string
  /** Escape clears the query first. Default true; the dialog turns it off so Escape closes. */
  clearOnEscape?: boolean
  autoFocus?: boolean
  inputRef?: React.Ref<HTMLInputElement>
  /** Force Mac or PC labels in the hint row. */
  apple?: boolean
}

type DialogSize = "sm" | "md" | "lg" | "xl" | "full"

interface DialogContentProps extends React.ComponentProps<typeof DialogPrimitive.Popup> {
  size?: DialogSize
  /** Render the close button in the corner. On by default. */
  showClose?: boolean
  /** Classes for the scrim behind the popup. */
  backdropClassName?: string
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Scrim and popup share one duration and curve: 220 ms in, 160 ms out, ease-chatcn-out. The popup
 * grows from 0.96 at the center and leaves at 0.98 (exits travel less). Opened or closed from the
 * keyboard, nothing animates: Enter and Esc should feel instant.
 * -----------------------------------------------------------------------------------------------*/

const InstantContext = React.createContext(false)

const sizes: Record<DialogSize, string> = {
  sm: "w-[min(24rem,calc(100vw-2rem))]",
  md: "w-[min(32rem,calc(100vw-2rem))]",
  lg: "w-[min(44rem,calc(100vw-2rem))]",
  xl: "w-[min(64rem,calc(100vw-2rem))]",
  full: "h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)]",
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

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
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode)

function DialogContent({
  size = "md",
  showClose = true,
  backdropClassName,
  container,
  className,
  children,
  ...props
}: DialogContentProps) {
  const instant = React.useContext(InstantContext)
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-scrim) fixed inset-0 z-50",
          "ease-(--chatcn-ease-out) transition-opacity duration-220",
          "data-[ending-style]:opacity-0 data-[ending-style]:duration-160 data-[starting-style]:opacity-0",
          "data-[dialog-instant]:transition-none",
          backdropClassName,
        )}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-size={size}
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xl) rounded-(--chatcn-radius-xl) fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "flex max-h-[calc(100dvh-2rem)] origin-center flex-col overflow-hidden outline-none",
          sizes[size],
          "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-220",
          "data-[starting-style]:scale-(--chatcn-enter-scale) data-[starting-style]:opacity-0",
          "data-[ending-style]:scale-(--chatcn-exit-scale) data-[ending-style]:opacity-0 data-[ending-style]:duration-160",
          "motion-reduce:data-[ending-style]:scale-100",
          "data-[dialog-instant]:transition-none",
          // Forced colors strip shadows, so the hairline needs a real outline.
          "forced-colors:outline-1 forced-colors:outline-solid",
          className,
        )}
        {...props}
      >
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            aria-label="Close"
            data-slot="dialog-close"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "absolute end-3 top-3 pointer-coarse:size-11",
            )}
          >
            <XIcon />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

/* -------------------------------------------------------------------------------------------------
 * ChatSearchDialog
 * -----------------------------------------------------------------------------------------------*/

export interface ChatSearchDialogProps extends Omit<ChatSearchProps, "clearOnEscape" | "autoFocus"> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Opens the dialog from anywhere, for example `mod+shift+f`. Off by default. */
  hotkey?: string | null
  /** Accessible name. Default "Search chats". */
  title?: string
  container?: React.ComponentProps<typeof DialogContent>["container"]
}

/* -------------------------------------------------------------------------------------------------
 * Hotkey strings
 *
 * A hotkey is a `+` separated combo, case insensitive: `mod+k`, `mod+shift+o`, `mod+/`, `shift+?`,
 * `escape`, `/`. `mod` is Cmd on Apple platforms and Ctrl everywhere else, so one binding works on
 * every keyboard. Several combos can share a handler: `"mod+k, mod+p"`.
 * -----------------------------------------------------------------------------------------------*/

type HotkeyHandler = (event: KeyboardEvent) => void

interface HotkeyOptions {
  /** Skip the binding without unbinding it. */
  enabled?: boolean
  /**
   * Fire while focus is in a text field. Defaults to true for combos with Cmd, Ctrl or Alt and
   * false for bare keys, so typing `/` in the composer never steals focus.
   */
  allowInInput?: boolean
  /** Call `preventDefault` when the combo fires. Default true. */
  preventDefault?: boolean
}

type HotkeyMap = Record<string, HotkeyHandler | ({ handler: HotkeyHandler } & HotkeyOptions)>

/* -------------------------------------------------------------------------------------------------
 * useChatcnHotkeys
 * -----------------------------------------------------------------------------------------------*/

interface UseChatcnHotkeysOptions {
  /** Turn every binding off at once, for example while a dialog owns the keyboard. */
  enabled?: boolean
  /** Listen on this element instead of the window. */
  target?: React.RefObject<HTMLElement | null>
}

interface ParsedHotkey {
  key: string
  mod: boolean
  meta: boolean
  ctrl: boolean
  shift: boolean
  alt: boolean
}

const KEY_ALIASES: Record<string, string> = {
  esc: "escape",
  return: "enter",
  space: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  del: "delete",
  plus: "+",
  // "," separates alternative combos, so the comma key is spelled out: `mod+comma`.
  comma: ",",
}

function parseHotkey(combo: string): ParsedHotkey {
  // A trailing "+" is the plus key itself, so `mod++` is Cmd and plus.
  const parts = combo.trim().toLowerCase().replace(/\+\+$/, "+plus").split("+")
  const parsed: ParsedHotkey = {
    key: "",
    mod: false,
    meta: false,
    ctrl: false,
    shift: false,
    alt: false,
  }
  for (const raw of parts) {
    const part = raw.trim()
    if (part === "mod") parsed.mod = true
    else if (part === "meta" || part === "cmd" || part === "command") parsed.meta = true
    else if (part === "ctrl" || part === "control") parsed.ctrl = true
    else if (part === "shift") parsed.shift = true
    else if (part === "alt" || part === "option") parsed.alt = true
    else parsed.key = KEY_ALIASES[part] ?? part
  }
  return parsed
}

/** True on macOS, iOS and iPadOS, where `mod` means Cmd. */
function isApplePlatform() {
  if (typeof navigator === "undefined") return false
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform ??
    ""
  return /mac|iphone|ipad|ipod/i.test(platform)
}

/** Shifted symbols arrive as their own key on US layouts (`?` for Shift+/), so accept both. */
const SHIFTED: Record<string, string> = { "?": "/", "<": ",", ">": ".", ":": ";", "{": "[" }

function matchesHotkey(event: KeyboardEvent, hotkey: ParsedHotkey, apple = isApplePlatform()) {
  const wantMeta = hotkey.meta || (hotkey.mod && apple)
  const wantCtrl = hotkey.ctrl || (hotkey.mod && !apple)
  if (event.metaKey !== wantMeta || event.ctrlKey !== wantCtrl || event.altKey !== hotkey.alt)
    return false
  const key = event.key?.toLowerCase() ?? ""
  // Shift is implied by symbols like `?`, so only check it for letters, digits and named keys.
  const symbol = key.length === 1 && !/[a-z0-9]/.test(key)
  if (!symbol && event.shiftKey !== hotkey.shift) return false
  if (key === hotkey.key) return true
  if (SHIFTED[key] === hotkey.key && hotkey.shift) return true
  // Alt and Option remap letters on macOS (Option+K is "˚"), so fall back to the physical key.
  const code = event.code?.toLowerCase() ?? ""
  return code === `key${hotkey.key}` || code === `digit${hotkey.key}`
}

function isEditable(target: EventTarget | null) {
  const el = target as HTMLElement | null
  if (!el || typeof el.closest !== "function") return false
  if (el.isContentEditable) return true
  const tag = el.tagName
  if (tag === "TEXTAREA" || tag === "SELECT") return true
  if (tag !== "INPUT") return false
  const type = (el as HTMLInputElement).type
  return !["button", "checkbox", "radio", "range", "submit", "reset", "color", "file"].includes(
    type,
  )
}

/**
 * Global keyboard shortcuts for app chrome. Handlers can change on every render without
 * re-binding. Never fires during IME composition, on auto-repeat for toggles, or for bare keys
 * while the user types in a field.
 *
 *   useChatcnHotkeys({
 *     "mod+k": () => setPaletteOpen((o) => !o),
 *     "mod+shift+o": newChat,
 *     "mod+/": () => setShortcutsOpen(true),
 *   })
 */
function useChatcnHotkeys(
  map: HotkeyMap,
  { enabled = true, target }: UseChatcnHotkeysOptions = {},
) {
  const mapRef = React.useRef(map)
  mapRef.current = map
  const signature = Object.keys(map).join("|")

  React.useEffect(() => {
    if (!enabled) return
    const bindings = signature
      .split("|")
      .filter(Boolean)
      .map((combo) => ({ combo, parsed: combo.split(",").map(parseHotkey) }))
    const apple = isApplePlatform()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229 || event.defaultPrevented) return
      for (const { combo, parsed } of bindings) {
        const entry = mapRef.current[combo]
        if (!entry) continue
        const { handler, ...options } = typeof entry === "function" ? { handler: entry } : entry
        if (options.enabled === false) continue
        const hit = parsed.find((p) => matchesHotkey(event, p, apple))
        if (!hit) continue
        const modified = hit.mod || hit.meta || hit.ctrl || hit.alt
        const allowInInput = options.allowInInput ?? modified
        if (!allowInInput && isEditable(event.target)) continue
        if (event.repeat && modified) {
          event.preventDefault()
          return
        }
        if (options.preventDefault !== false) event.preventDefault()
        handler(event)
        return
      }
    }
    const node: HTMLElement | Window = target?.current ?? window
    node.addEventListener("keydown", onKeyDown as EventListener)
    return () => node.removeEventListener("keydown", onKeyDown as EventListener)
  }, [enabled, signature, target])
}

let lastModality: "keyboard" | "pointer" = "keyboard"

let tracking = false

function trackModality() {
  if (tracking || typeof document === "undefined") return
  tracking = true
  document.addEventListener("keydown", () => (lastModality = "keyboard"), true)
  document.addEventListener("pointerdown", () => (lastModality = "pointer"), true)
}

type DialogProps = React.ComponentProps<typeof DialogPrimitive.Root>

/** A keyboard Enter on a button arrives as a click with `detail === 0`. */
function isKeyboardEvent(event: Event | undefined) {
  if (!event) return false
  if (typeof KeyboardEvent !== "undefined" && event instanceof KeyboardEvent) return true
  return event.type === "click" && (event as MouseEvent).detail === 0
}

function Dialog({ onOpenChange, ...props }: DialogProps) {
  const [instant, setInstant] = React.useState(false)
  return (
    <InstantContext.Provider value={instant}>
      <DialogPrimitive.Root
        onOpenChange={(open, details) => {
          setInstant(isKeyboardEvent(details.event))
          onOpenChange?.(open, details)
        }}
        {...props}
      />
    </InstantContext.Provider>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-[1rem]/[1.5rem] tracking-[-0.01em] text-(color:--chatcn-fg) pe-8 font-semibold text-balance", className)}
      {...props}
    />
  )
}

function noopSubscribe() {
  return () => {}
}

/** Client-side platform check that renders the same on the server and the first client pass. */
function useApplePlatform() {
  return React.useSyncExternalStore(noopSubscribe, isApplePlatform, () => true)
}

/** Debounces a fast-changing value, for queries that hit a server. */
function useChatcnShellDebounced<T>(value: T, delayMs = 150) {
  const [debounced, setDebounced] = React.useState(value)
  React.useEffect(() => {
    if (delayMs <= 0) {
      setDebounced(value)
      return
    }
    const id = window.setTimeout(() => setDebounced(value), delayMs)
    return () => window.clearTimeout(id)
  }, [value, delayMs])
  return debounced
}

/** The latest chats as results, for the idle state. The snippet is the latest message. */
function recentChats(chats: readonly ChatSearchChat[], limit: number): ChatSearchResult[] {
  return [...chats]
    .sort((a, b) => toTime(b.updatedAt) - toTime(a.updatedAt))
    .slice(0, limit)
    .map((chat) => {
      const last = chat.messages[chat.messages.length - 1]
      return {
        id: `${chat.id}:recent`,
        chatId: chat.id,
        title: chat.title,
        messageId: last?.id,
        role: last?.role,
        // The whole message: the row clamps it to two lines.
        snippet: last ? snippetAround(last.text, [], 300) : undefined,
        updatedAt: chat.updatedAt,
      }
    })
}

function useDelayed(active: boolean, delay = 200) {
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => {
    if (!active) {
      setShown(false)
      return
    }
    const id = window.setTimeout(() => setShown(true), delay)
    return () => window.clearTimeout(id)
  }, [active, delay])
  return shown
}

const iconNode2: IconNode = [
  ["path", {"d":"M4 10.75a6.75 6.75 0 1 0 13.5 0 6.75 6.75 0 1 0-13.5 0"}],
  ["path", {"d":"m15.75 15.75 4.5 4.5"}],
]

const SearchIcon: Icon = /* @__PURE__ */ createIcon("search", iconNode2)

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
function Spinner({ className, label }: { className?: string; label?: string }) {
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

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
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

const ROLE_FILTERS: { value: ChatSearchRole; label: (assistant: string) => string }[] = [
  { value: "all", label: () => "All" },
  { value: "user", label: () => "Your messages" },
  { value: "assistant", label: (assistant) => `${assistant} replies` },
]

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M6 3.5h12a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H8.53a1.5 1.5 0 0 0-.94.33l-2.56 2.05A1.25 1.25 0 0 1 3 18.4V6.5a3 3 0 0 1 3-3"}],
]

const MessageSquareIcon: Icon = /* @__PURE__ */ createIcon("message-square", iconNode4)

/** Splits text into plain and matched segments, for rendering `<mark>` around the matches. */
function splitByRanges(text: string, ranges: readonly MatchRange[]) {
  const out: { text: string; match: boolean }[] = []
  let at = 0
  for (const [s, e] of ranges) {
    if (s > at) out.push({ text: text.slice(at, s), match: false })
    if (e > s) out.push({ text: text.slice(s, e), match: true })
    at = Math.max(at, e)
  }
  if (at < text.length) out.push({ text: text.slice(at), match: false })
  return out
}

/* -------------------------------------------------------------------------------------------------
 * Rendering helpers
 * -----------------------------------------------------------------------------------------------*/

function Marked({
  text,
  ranges,
  variant,
}: {
  text: string
  ranges?: readonly MatchRange[]
  variant: "title" | "snippet"
}) {
  if (!ranges?.length) return <>{text}</>
  return (
    <>
      {splitByRanges(text, ranges).map((segment, i) =>
        segment.match ? (
          <mark
            key={i}
            className={
              variant === "title"
                ? "text-(color:--chatcn-fg) bg-transparent font-medium"
                : "bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) -mx-0.5 box-decoration-clone px-0.5 py-px"
            }
          >
            {segment.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{segment.text}</React.Fragment>
        ),
      )}
    </>
  )
}

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) inline-flex h-5 min-w-5 items-center justify-center px-1 font-sans tabular-nums shadow-[inset_0_-1px_0_var(--chatcn-alpha-300)]",
        className,
      )}
      {...props}
    />
  )
}

const SYMBOLS_APPLE: Record<string, string> = {
  mod: "⌘",
  ctrl: "⌃",
  shift: "⇧",
  alt: "⌥",
}

const NAMES_OTHER: Record<string, string> = {
  meta: "Win",
  ctrl: "Ctrl",
  shift: "Shift",
  alt: "Alt",
}

const KEY_LABELS: Record<string, string> = {
  enter: "↵",
  escape: "Esc",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  backspace: "⌫",
  delete: "Del",
  tab: "Tab",
  " ": "Space",
  space: "Space",
  pageup: "Page Up",
  pagedown: "Page Down",
  home: "Home",
  end: "End",
  insert: "Ins",
  capslock: "Caps Lock",
}

/**
 * The keys of a combo as display labels, one per `Kbd`: `["⌘", "K"]` on a Mac and
 * `["Ctrl", "K"]` elsewhere. Pass `apple` to render one platform on the server.
 */
function hotkeyKeys(combo: string, apple = isApplePlatform()): string[] {
  const parsed = parseHotkey(combo.split(",")[0] ?? combo)
  const out: string[] = []
  if (apple) {
    // Apple order: Control, Option, Shift, Command.
    if (parsed.ctrl) out.push(SYMBOLS_APPLE.ctrl as string)
    if (parsed.alt) out.push(SYMBOLS_APPLE.alt as string)
    if (parsed.shift) out.push(SYMBOLS_APPLE.shift as string)
    if (parsed.mod || parsed.meta) out.push(SYMBOLS_APPLE.mod as string)
  } else {
    // Everywhere else: Ctrl, Win, Alt, Shift.
    if (parsed.ctrl || parsed.mod) out.push(NAMES_OTHER.ctrl as string)
    if (parsed.meta) out.push(NAMES_OTHER.meta as string)
    if (parsed.alt) out.push(NAMES_OTHER.alt as string)
    if (parsed.shift) out.push(NAMES_OTHER.shift as string)
  }
  const key = parsed.key
  out.push(
    KEY_LABELS[key] ??
      (key.length === 1 ? key.toUpperCase() : key[0]?.toUpperCase() + key.slice(1)),
  )
  return out
}

/**
 * Full-text search across chats: a field, optional role filters, and results with the matched
 * words marked in the title and in a snippet of the message that matched. A combobox: arrows move,
 * Enter opens, Cmd/Ctrl+Enter opens in a new tab.
 */
export function ChatSearch({
  chats,
  results: resultsProp,
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  loading = false,
  error,
  onRetry,
  onOpen,
  assistantName = "Assistant",
  roleFilter = true,
  role: roleProp,
  defaultRole = "all",
  onRoleChange,
  recentLimit = 6,
  now: nowProp,
  locale,
  debounceMs = 150,
  placeholder = "Search chats…",
  clearOnEscape = true,
  autoFocus = false,
  inputRef: inputRefProp,
  apple: appleProp,
  className,
  ...props
}: ChatSearchProps) {
  const detectedApple = useApplePlatform()
  const apple = appleProp ?? detectedApple
  const [queryState, setQueryState] = React.useState(defaultQuery)
  const query = queryProp ?? queryState
  const [roleState, setRoleState] = React.useState<ChatSearchRole>(defaultRole)
  const role = roleProp ?? roleState
  const server = resultsProp !== undefined
  const baseId = React.useId()
  const listboxId = `${baseId}-results`
  const localInput = React.useRef<HTMLInputElement>(null)
  // The clock is read after mount, never during render (Next.js prerender).
  const [mountTime, setMountTime] = React.useState<number | null>(null)
  React.useEffect(() => setMountTime(Date.now()), [])
  const nowTime =
    nowProp === undefined ? mountTime : typeof nowProp === "number" ? nowProp : nowProp.getTime()

  const setQuery = (next: string) => {
    if (queryProp === undefined) setQueryState(next)
    if (!server || debounceMs <= 0) onQueryChange?.(next)
  }
  const debounced = useChatcnShellDebounced(query, debounceMs)
  // Server mode: tell the caller once typing settles.
  const notified = React.useRef(query)
  React.useEffect(() => {
    if (!server || debounceMs <= 0 || notified.current === debounced) return
    notified.current = debounced
    onQueryChange?.(debounced)
  }, [server, debounced, debounceMs, onQueryChange])

  const setRole = (next: ChatSearchRole) => {
    if (roleProp === undefined) setRoleState(next)
    onRoleChange?.(next)
  }

  const searching = query.trim().length > 0
  const settledQuery = server ? query : debounced
  const results = React.useMemo(() => {
    if (server) return resultsProp ?? []
    if (!settledQuery.trim()) return recentChats(chats ?? [], recentLimit)
    return searchChats(chats ?? [], settledQuery, { role })
  }, [server, resultsProp, chats, settledQuery, role, recentLimit])
  const showingRecent = !server && !settledQuery.trim()
  const pending = loading || (!server && query !== debounced)
  const showSpinner = useDelayed(pending && searching)

  const [cursor, setCursor] = React.useState({ key: "", index: 0 })
  const listKey = `${settledQuery}|${role}`
  const active = results.length
    ? cursor.key === listKey
      ? Math.min(cursor.index, results.length - 1)
      : 0
    : -1
  const optionId = (i: number) => `${baseId}-result-${i}`

  const move = (index: number) => {
    setCursor({ key: listKey, index })
    document.getElementById(optionId(index))?.scrollIntoView({ block: "nearest" })
  }

  const open = (index: number, newTab: boolean) => {
    const result = results[index]
    if (result) onOpen?.(result, { newTab })
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    const count = results.length
    if (event.key === "ArrowDown" && count) {
      event.preventDefault()
      move((active + 1) % count)
    } else if (event.key === "ArrowUp" && count) {
      event.preventDefault()
      move((active - 1 + count) % count)
    } else if (event.key === "Enter" && active !== -1) {
      event.preventDefault()
      open(active, event.metaKey || event.ctrlKey)
    } else if (event.key === "Escape" && clearOnEscape && query) {
      event.preventDefault()
      event.stopPropagation()
      setQuery("")
    }
  }

  const setInputRef = (node: HTMLInputElement | null) => {
    localInput.current = node
    if (typeof inputRefProp === "function") inputRefProp(node)
    else if (inputRefProp) inputRefProp.current = node
  }

  React.useEffect(() => {
    if (autoFocus) localInput.current?.focus({ preventScroll: true })
  }, [autoFocus])

  const hasError = Boolean(error)
  const count = results.length
  const announcement =
    !searching || pending
      ? ""
      : hasError
        ? "Search failed"
        : count === 0
          ? "No chats match"
          : `${count} ${count === 1 ? "chat" : "chats"} found`

  return (
    <div
      data-slot="chat-search"
      data-search-state={
        hasError ? "error" : pending ? "searching" : searching ? "results" : "idle"
      }
      className={cn("flex min-h-0 flex-col", className)}
      {...props}
    >
      {/* Field */}
      <div className="flex h-12 shrink-0 items-center gap-3 px-4 pointer-coarse:h-14">
        <SearchIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-4.5 shrink-0" />
        <input
          ref={setInputRef}
          role="combobox"
          aria-expanded={count > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={active !== -1 ? optionId(active) : undefined}
          aria-label="Search chats"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          data-slot="chat-search-input"
          value={query}
          placeholder={placeholder}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) pointer-coarse:text-[1rem]/[1.5rem] pointer-coarse:tracking-[-0.01em] h-full min-w-0 flex-1 bg-transparent outline-none"
        />
        {showSpinner ? (
          <Spinner label="Searching" className="text-(color:--chatcn-fg-subtle) size-4" />
        ) : null}
        {query ? (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Clear search"
            onClick={() => {
              setQuery("")
              localInput.current?.focus()
            }}
            className="-me-1 pointer-coarse:size-11"
          >
            <XIcon />
          </Button>
        ) : null}
      </div>

      {/* Filters */}
      {roleFilter && !server ? (
        <div className="flex shrink-0 items-center gap-1 px-3 pb-2.5">
          <div role="radiogroup" aria-label="Search in" className="flex items-center gap-1">
            {ROLE_FILTERS.map((f) => {
              const checked = role === f.value
              return (
                // biome-ignore lint/a11y/useSemanticElements: a pill radio, not a native input
                <button
                  key={f.value}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  onClick={() => setRole(f.value)}
                  onKeyDown={(event) => {
                    const i = ROLE_FILTERS.findIndex((x) => x.value === role)
                    const dir = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
                    if (!dir) return
                    event.preventDefault()
                    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
                    const next =
                      ROLE_FILTERS[
                        (i + (rtl ? -dir : dir) + ROLE_FILTERS.length) % ROLE_FILTERS.length
                      ]
                    if (!next) return
                    setRole(next.value)
                    const group = event.currentTarget.parentElement
                    group?.querySelector<HTMLElement>(`[data-role-filter="${next.value}"]`)?.focus()
                  }}
                  data-role-filter={f.value}
                  className={cn(
                    "chatcn-focus text-[0.8125rem]/[1.25rem] h-7 rounded-full px-3 whitespace-nowrap select-none",
                    "ease-(--chatcn-ease-standard) transition-[background-color,color] duration-150",
                    checked
                      ? "bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg)"
                      : "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill) hover:text-(color:--chatcn-fg)",
                    "pointer-coarse:h-9",
                  )}
                >
                  {f.label(assistantName)}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      {/* Results */}
      <div className="border-(color:--chatcn-border) chatcn-scroll min-h-0 flex-auto overflow-y-auto overscroll-contain border-t">
        {hasError ? (
          <div role="alert" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-5" />
            <div className="flex flex-col gap-1">
              <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg)">Search is unavailable right now</p>
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                {typeof error === "string" ? error : "Check your connection, then retry."}
              </p>
            </div>
            {onRetry ? (
              <Button variant="outline" size="sm" onClick={onRetry} className="pointer-coarse:h-11">
                Retry search
              </Button>
            ) : null}
          </div>
        ) : count === 0 && searching && !pending ? (
          <div className="flex flex-col items-center gap-1 px-6 py-12 text-center">
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) text-balance">
              No chats match “{query.trim()}”
            </p>
            {role !== "all" && !server ? (
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">
                Only {role === "user" ? "your messages" : `${assistantName} replies`} are searched.{" "}
                <button
                  type="button"
                  onClick={() => setRole("all")}
                  className="chatcn-focus text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) decoration-(color:--chatcn-border-strong) underline underline-offset-2 hover:decoration-current"
                >
                  Search all messages
                </button>
              </p>
            ) : (
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                Check the spelling, or search for fewer words.
              </p>
            )}
          </div>
        ) : count === 0 && !searching ? (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-6 py-12 text-center">
            {pending ? "Searching…" : "Your chats show up here."}
          </p>
        ) : (
          <div className="p-2">
            {showingRecent ? (
              <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-8 items-center px-2 font-medium">
                Recent
              </div>
            ) : null}
            <div
              id={listboxId}
              role="listbox"
              aria-label={showingRecent ? "Recent chats" : "Results"}
              className={cn("flex flex-col gap-px", pending && searching && "opacity-60")}
            >
              {results.map((result, i) => {
                const isActive = i === active
                const snippet =
                  typeof result.snippet === "string"
                    ? { text: result.snippet, ranges: [], before: false, after: false }
                    : result.snippet
                return (
                  // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/useFocusableInteractive: focus stays on the combobox, which handles the keys (aria-activedescendant)
                  <div
                    key={result.id}
                    id={optionId(i)}
                    role="option"
                    aria-selected={isActive}
                    data-slot="chat-search-result"
                    data-active={isActive ? "" : undefined}
                    onPointerMove={() => {
                      if (!isActive) setCursor({ key: listKey, index: i })
                    }}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={(event) => open(i, event.metaKey || event.ctrlKey)}
                    onAuxClick={(event) => {
                      if (event.button === 1) open(i, true)
                    }}
                    className={cn(
                      "rounded-(--chatcn-radius-md) flex cursor-default gap-3 px-2.5 py-2.5 select-none",
                      "data-[active]:bg-(color:--chatcn-fill-hover)",
                    )}
                  >
                    <MessageSquareIcon
                      aria-hidden="true"
                      className={cn(
                        "text-(color:--chatcn-fg-subtle) mt-0.5 size-4 shrink-0",
                        isActive && "text-(color:--chatcn-fg)",
                      )}
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex min-w-0 items-baseline gap-3">
                        <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 flex-1 truncate">
                          <Marked text={result.title} ranges={result.titleRanges} variant="title" />
                        </span>
                        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 items-center gap-2 tabular-nums">
                          {result.matchCount && result.matchCount > 1 ? (
                            <span>{result.matchCount} matches</span>
                          ) : null}
                          <span>
                            {formatChatDate(
                              result.updatedAt,
                              nowTime ?? toTime(result.updatedAt),
                              locale,
                            )}
                          </span>
                        </span>
                      </div>
                      {snippet?.text ? (
                        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) line-clamp-2 text-pretty [overflow-wrap:anywhere]">
                          {result.role ? (
                            <span className="text-(color:--chatcn-fg-subtle)">
                              {result.role === "user" ? "You" : assistantName}:{" "}
                            </span>
                          ) : null}
                          {snippet.before ? "…" : null}
                          <Marked text={snippet.text} ranges={snippet.ranges} variant="snippet" />
                          {snippet.after ? "…" : null}
                        </p>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Hints */}
      <div className="border-(color:--chatcn-border) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-10 shrink-0 items-center gap-4 border-t px-4 pointer-coarse:hidden">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="flex gap-0.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
          </span>
          Navigate
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd aria-hidden="true">↵</Kbd>
          Open
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="flex gap-0.5">
            {hotkeyKeys("mod+enter", apple).map((k) => (
              <Kbd key={k}>{k}</Kbd>
            ))}
          </span>
          Open in new tab
        </span>
      </div>

      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

/** `ChatSearch` in a dialog near the top of the screen. Opening a result closes it. */
export function ChatSearchDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  hotkey = null,
  title = "Search chats",
  container,
  onOpen,
  className,
  ...props
}: ChatSearchDialogProps) {
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const inputRef = React.useRef<HTMLInputElement>(null)
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }
  const openRef = React.useRef(open)
  openRef.current = open
  useChatcnHotkeys(
    hotkey
      ? {
          [hotkey]: () => {
            lastModality = "keyboard"
            setOpen(!openRef.current)
          },
        }
      : {},
  )

  // Opened or closed from the keyboard (the hotkey, Enter on a trigger, Escape): no animation.
  React.useEffect(trackModality, [])
  const [instant, setInstant] = React.useState(true)
  const [prevOpen, setPrevOpen] = React.useState(open)
  if (prevOpen !== open) {
    setPrevOpen(open)
    setInstant(lastModality === "keyboard")
  }

  return (
    <Dialog open={open} onOpenChange={(next) => setOpen(next)}>
      <DialogContent
        size="lg"
        showClose={false}
        container={container}
        initialFocus={inputRef}
        className={cn(
          "top-[12dvh] max-h-[min(36rem,calc(100dvh-14dvh-1rem))] translate-y-0",
          instant && "transition-none",
          className,
        )}
        backdropClassName={instant ? "transition-none" : undefined}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <ChatSearch
          {...props}
          inputRef={inputRef}
          clearOnEscape={false}
          className="min-h-0 flex-auto"
          onOpen={(result, options) => {
            onOpen?.(result, options)
            if (!options.newTab) setOpen(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

export default ChatSearch
