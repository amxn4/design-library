"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-border:oklch(0.880 0.055 255);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-border:oklch(0.690 0.150 252 / 0.36);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-conversation-divider")) {
  const style = document.createElement("style")
  style.id = "chatcn-conversation-divider"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

function startOfDay(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
}

/* -------------------------------------------------------------------------------------------------
 * Date label
 * -----------------------------------------------------------------------------------------------*/

const DAY = 86_400_000

/**
 * "Today", "Yesterday", "Mon 12 Oct", or "Mon 12 Oct 2025" for another year. Commas from the
 * locale are dropped so the label stays as calm as the rule it sits on.
 */
export function formatDividerDate(
  value: Date | number | string,
  { now = Date.now(), locale }: { now?: Date | number; locale?: string } = {},
) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  const today = new Date(now)
  const days = Math.round((startOfDay(today) - startOfDay(date)) / DAY)
  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  const parts = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(date.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}),
  }).formatToParts(date)
  return parts
    .map((p) =>
      p.type === "literal" ? p.value.replace(/[,،]/g, "").replace(/\s+/g, " ") : p.value,
    )
    .join("")
    .replace(/\s+/g, " ")
    .trim()
}

/* -------------------------------------------------------------------------------------------------
 * ConversationDividerAction
 * -----------------------------------------------------------------------------------------------*/

/** A text-sized action inside a divider, such as "Undo", "View summary" or "Jump to latest". */
export function ConversationDividerAction({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="conversation-divider-action"
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) relative font-medium whitespace-nowrap",
        "decoration-(color:--chatcn-border-strong) underline decoration-1 underline-offset-[0.22em] transition-colors duration-150",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ConversationDividerVariant = "date" | "unread" | "event" | "resume"

export interface ConversationDividerProps extends Omit<React.ComponentProps<"div">, "children"> {
  /**
   * - `date`: a day boundary. Pass `date` for Today, Yesterday or Mon 12 Oct, and `sticky` to
   *   keep it pinned while its day scrolls by.
   * - `unread`: where new messages start. Pass `count` for "3 new messages".
   * - `event`: something changed in the thread, such as the model or the context.
   * - `resume`: where the user left off, drawn with a dashed rule.
   */
  variant?: ConversationDividerVariant
  /** The label. Overrides the text derived from `date`, `count` or the variant. */
  children?: React.ReactNode
  /** Day for the `date` variant. Formatted relative to `now`. */
  date?: Date | number | string
  /** Reference time for Today and Yesterday. Defaults to the current time. */
  now?: Date | number
  /** Locale for dates. Defaults to the browser locale. */
  locale?: string
  /** New messages for the `unread` variant. */
  count?: number
  /** A 14 px icon before the label. */
  icon?: React.ReactNode
  /** An action after the label, such as `ConversationDividerAction`. */
  action?: React.ReactNode
  /** Quiet trailing detail, such as a time. Set in tabular figures. */
  meta?: React.ReactNode
  /** `center` (default) puts the label between two rules; `start` leads with it. */
  align?: "center" | "start"
  /**
   * Pin to the top of the scrolling thread. While pinned the rules fade out and the label sits on
   * a small surface so it stays readable over messages. Best for `date`.
   */
  sticky?: boolean
  /** Distance from the top while pinned, in px. Default 8. */
  stickyOffset?: number
}

/* -------------------------------------------------------------------------------------------------
 * Sticky state
 * -----------------------------------------------------------------------------------------------*/

function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p)
    if (overflowY === "auto" || overflowY === "scroll") return p
  }
  return null
}

/**
 * True while the divider is pinned. Watches the divider itself against a root edge 1 px below its
 * sticky offset: pinned, its top sits above that edge, so it is no longer fully inside.
 */
function useStuck(enabled: boolean, offset: number) {
  const node = React.useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = React.useState(false)
  React.useEffect(() => {
    const el = node.current
    if (!enabled || !el || typeof IntersectionObserver === "undefined") return
    const root = scrollParent(el)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        const top = entry.rootBounds?.top ?? 0
        setStuck(entry.intersectionRatio < 1 && entry.boundingClientRect.top < top)
      },
      { root, rootMargin: `-${offset + 1}px 0px 0px 0px`, threshold: [1] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [enabled, offset])
  return { node, stuck: enabled && stuck }
}

function defaultLabel(variant: ConversationDividerVariant, count?: number) {
  if (variant === "unread")
    return count === undefined
      ? "New messages"
      : `${count.toLocaleString()} new ${count === 1 ? "message" : "messages"}`
  if (variant === "resume") return "You left off here"
  return null
}

/* -------------------------------------------------------------------------------------------------
 * ConversationDivider
 * -----------------------------------------------------------------------------------------------*/

/**
 * A hairline inside the thread with a short label: a day boundary, where unread messages start,
 * a change of model or context, or where the user left off. It is part of the transcript, so it
 * stays quiet: 12 px text, one gray step, no box. Unread uses the blue info tone with its label
 * as the non-color backup.
 */
export function ConversationDivider({
  variant = "event",
  children,
  date,
  now,
  locale,
  count,
  icon,
  action,
  meta,
  align = "center",
  sticky = false,
  stickyOffset = 8,
  className,
  style,
  ...props
}: ConversationDividerProps) {
  const { node, stuck } = useStuck(sticky, stickyOffset)
  const label =
    children ??
    (variant === "date" && date !== undefined
      ? formatDividerDate(date, { now, locale })
      : defaultLabel(variant, count))

  const unread = variant === "unread"
  const resume = variant === "resume"
  const rule = cn(
    "h-px min-w-6 flex-1 transition-opacity duration-150",
    resume
      ? "bg-[repeating-linear-gradient(to_right,var(--chatcn-border-strong)_0_4px,transparent_4px_8px)] rtl:bg-[repeating-linear-gradient(to_left,var(--chatcn-border-strong)_0_4px,transparent_4px_8px)]"
      : unread
        ? "bg-(color:--chatcn-blue-border)"
        : "bg-(color:--chatcn-border)",
    stuck && "opacity-0",
  )

  const body = (
    <div
      data-slot="conversation-divider-label"
      className={cn(
        "flex min-w-0 shrink items-center gap-x-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0",
        align === "center" ? "max-w-[85%] justify-center text-center" : "max-w-full",
        // While pinned the label floats over messages: give it a small surface.
        // The padding is always there and cancelled by a negative margin, so pinning only fades
        // a surface in under the text: nothing moves.
        sticky &&
          "ease-(--chatcn-ease-out) -mx-2.5 h-6 rounded-full px-2.5 transition-[background-color,box-shadow] duration-150",
        sticky && (stuck ? "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm)" : "bg-transparent shadow-none"),
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="grid place-items-center">
          {icon}
        </span>
      ) : unread ? (
        <span aria-hidden="true" className="bg-(color:--chatcn-blue) size-1.5 shrink-0 rounded-full" />
      ) : null}
      {label && variant === "date" ? (
        // A heading, so screen reader users can move between days.
        <h3 className="text-(color:--chatcn-fg-muted) min-w-0 truncate font-medium">{label}</h3>
      ) : label ? (
        <span className={cn("min-w-0 truncate", unread && "text-(color:--chatcn-blue) font-medium")}>
          {label}
        </span>
      ) : null}
      {meta ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="shrink-0 whitespace-nowrap tabular-nums">{meta}</span>
        </>
      ) : null}
      {action ? <span className="ms-1 flex shrink-0 items-center">{action}</span> : null}
    </div>
  )

  return (
    <div
      ref={node}
      data-slot="conversation-divider"
      data-variant={variant}
      data-align={align}
      data-stuck={stuck ? "" : undefined}
      style={sticky ? { top: stickyOffset, ...style } : style}
      className={cn(
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex w-full min-w-0 items-center gap-3",
        sticky && "pointer-events-none sticky z-10 *:pointer-events-auto",
        className,
      )}
      {...props}
    >
      {align === "center" ? <span aria-hidden="true" className={rule} /> : null}
      {body}
      <span aria-hidden="true" className={rule} />
    </div>
  )
}

export default ConversationDivider
