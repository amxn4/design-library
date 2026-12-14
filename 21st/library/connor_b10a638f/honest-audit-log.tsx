"use client";

import * as React from "react";

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import {
  Check as CheckIcon,
  ChevronRight as ChevronRightIcon,
  ArrowRight as ArrowRightIcon,
  Bot as BotIcon,
  ChevronDown as ChevronDownIcon,
  Code as CodeIcon,
  History as HistoryIcon,
  Minus as MinusIcon,
  Plus as PlusIcon,
} from "honestui/icons";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

import { cn } from "@/lib/utils";

// --- audit-log-types (Honest UI, audit-log-types.ts) ---
export type AuditLogActorKind = "person" | "system" | "api"

export type AuditLogActor = {
  /** Identifies the actor for filtering. Defaults to `name`. */
  id?: string | undefined
  name: string
  avatarUrl?: string | undefined
  /** `system` and `api` actors show an icon instead of initials. */
  kind?: AuditLogActorKind | undefined
}

export type AuditLogTarget = {
  label: string
  href?: string | undefined
}

export type AuditLogValueChange = {
  kind?: "value" | undefined
  label: string
  before?: unknown
  after?: unknown
  render?: ((value: unknown) => React.ReactNode) | undefined
}

export type AuditLogListChange = {
  kind: "list"
  label: string
  added?: unknown[] | undefined
  removed?: unknown[] | undefined
  itemLabel?: ((item: never) => React.ReactNode) | undefined
}

export type AuditLogChange = AuditLogValueChange | AuditLogListChange

export type AuditLogDetail = {
  label: string
  value: React.ReactNode
  /** Sets the value in the monospace face, for ids, addresses, and keys. */
  mono?: boolean | undefined
}

export type AuditLogEntry = {
  id: string
  actor: AuditLogActor
  /** The verb phrase between the actor and the target, such as "changed the plan of". */
  action: string
  target?: AuditLogTarget | undefined
  /** A Date, an ISO string, or milliseconds since the epoch. */
  timestamp: Date | string | number
  /** A short grouping used by the action filter, such as "Billing" or "Members". */
  category?: string | undefined
  changes?: AuditLogChange[] | undefined
  /** Facts about the event behind a Details disclosure, such as the IP address or request id. */
  details?: AuditLogDetail[] | undefined
  /** Marks an event that removed or revoked something. Adds a danger tint to its icon. */
  tone?: "default" | "danger" | undefined
}

export type AuditLogFilter = {
  /** An actor id, or null for everyone. */
  actor?: string | null | undefined
  /** A category, or null for every category. */
  category?: string | null | undefined
}

export type AuditLogDay = {
  /** `YYYY-MM-DD` in the log's time zone. */
  key: string
  date: Date
  entries: AuditLogEntry[]
}

export type AuditLogLabels = {
  title: string
  count: (count: number) => string
  today: string
  yesterday: string
  justNow: string
  minutesAgo: (minutes: number) => string
  hoursAgo: (hours: number) => string
  notSet: string
  enabled: string
  disabled: string
  was: string
  now: string
  added: string
  removed: string
  details: string
  time: string
  showMoreChanges: (count: number) => string
  showFewerChanges: string
  everyone: string
  people: string
  allActivity: string
  categories: string
  loadMore: string
  loading: string
  /** Shown beside the button when `onLoadMore` rejects. */
  loadFailed: string
  empty: string
  emptyFiltered: string
  clearFilters: string
  system: string
  api: string
}

// --- audit-log-utils (Honest UI, audit-log-utils.ts) ---
export function toDate(value: Date | string | number): Date {
  return value instanceof Date ? value : new Date(value)
}

export function getActorId(actor: AuditLogActor): string {
  return actor.id ?? actor.name
}

/** Up to two initials: "Ana Ruiz" → "AR", "deploy-bot" → "DE". */
export function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean)
  if (words.length === 0) return "?"
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
}

/** The calendar day of `date` in `timeZone`, as `YYYY-MM-DD`, so days group the same way everywhere. */
export function getDayKey(date: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "00"
  return `${part("year")}-${part("month")}-${part("day")}`
}

/** Newest first, grouped by calendar day. Entries with the same time keep their given order. */
export function groupEntriesByDay(entries: AuditLogEntry[], timeZone?: string): AuditLogDay[] {
  const sorted = entries
    .map((entry, index) => ({ entry, index, time: toDate(entry.timestamp).getTime() }))
    .sort((a, b) => b.time - a.time || a.index - b.index)

  const days: AuditLogDay[] = []
  for (const { entry, time } of sorted) {
    const date = new Date(time)
    const key = getDayKey(date, timeZone)
    const last = days[days.length - 1]
    if (last && last.key === key) last.entries.push(entry)
    else days.push({ key, date, entries: [entry] })
  }
  return days
}

/** The day before `key`, as `YYYY-MM-DD`. */
function previousDayKey(key: string): string {
  const [year, month, day] = key.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day - 1))
  return date.toISOString().slice(0, 10)
}

export function formatDayHeading(
  day: Pick<AuditLogDay, "key" | "date">,
  now: Date,
  labels: Pick<AuditLogLabels, "today" | "yesterday">,
  options: { locale?: string | undefined; timeZone?: string | undefined } = {}
): string {
  const today = getDayKey(now, options.timeZone)
  if (day.key === today) return labels.today
  if (day.key === previousDayKey(today)) return labels.yesterday
  const sameYear = day.key.slice(0, 4) === today.slice(0, 4)
  return new Intl.DateTimeFormat(options.locale, {
    timeZone: options.timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(day.date)
}

/**
 * The short time beside an entry. Today's entries read as relative time
 * ("5 min ago"); older ones read as a clock time, because the day heading
 * already says which day.
 */
export function formatEntryTime(
  date: Date,
  now: Date,
  labels: Pick<AuditLogLabels, "justNow" | "minutesAgo" | "hoursAgo">,
  options: { locale?: string | undefined; timeZone?: string | undefined } = {}
): string {
  const sameDay = getDayKey(date, options.timeZone) === getDayKey(now, options.timeZone)
  const elapsed = now.getTime() - date.getTime()
  if (sameDay && elapsed >= 0) {
    const minutes = Math.floor(elapsed / 60_000)
    if (minutes < 1) return labels.justNow
    if (minutes < 60) return labels.minutesAgo(minutes)
    return labels.hoursAgo(Math.floor(minutes / 60))
  }
  return new Intl.DateTimeFormat(options.locale, {
    timeZone: options.timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

export function formatAbsoluteTime(
  date: Date,
  options: { locale?: string | undefined; timeZone?: string | undefined } = {}
): string {
  return new Intl.DateTimeFormat(options.locale, {
    timeZone: options.timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export function filterEntries(entries: AuditLogEntry[], filter: AuditLogFilter): AuditLogEntry[] {
  return entries.filter(
    (entry) =>
      (filter.actor == null || getActorId(entry.actor) === filter.actor) &&
      (filter.category == null || entry.category === filter.category)
  )
}

/** Each actor once, in order of first appearance. */
export function getActors(entries: AuditLogEntry[]): AuditLogActor[] {
  const seen = new Map<string, AuditLogActor>()
  for (const entry of entries) {
    const id = getActorId(entry.actor)
    if (!seen.has(id)) seen.set(id, entry.actor)
  }
  return [...seen.values()]
}

/** Each category once, sorted by name. */
export function getCategories(entries: AuditLogEntry[]): string[] {
  return [...new Set(entries.flatMap((entry) => (entry.category ? [entry.category] : [])))].sort(
    (a, b) => a.localeCompare(b)
  )
}

export const defaultAuditLogLabels: AuditLogLabels = {
  title: "Activity",
  count: (count) => `${count} ${count === 1 ? "event" : "events"}`,
  today: "Today",
  yesterday: "Yesterday",
  justNow: "Just now",
  minutesAgo: (minutes) => `${minutes} min ago`,
  hoursAgo: (hours) => `${hours} hr ago`,
  notSet: "Not set",
  enabled: "On",
  disabled: "Off",
  was: "Was",
  now: "now",
  added: "Added",
  removed: "Removed",
  details: "Details",
  time: "Time",
  showMoreChanges: (count) => `${count} more ${count === 1 ? "change" : "changes"}`,
  showFewerChanges: "Show fewer",
  everyone: "Everyone",
  people: "People",
  allActivity: "All activity",
  categories: "Activity type",
  loadMore: "Load older activity",
  loading: "Loading…",
  loadFailed: "Older activity could not be loaded. Try again.",
  empty: "No activity yet.",
  emptyFiltered: "No activity matches these filters.",
  clearFilters: "Clear filters",
  system: "System",
  api: "API",
}

// --- avatar (Honest UI, avatar.tsx) ---
const avatarVariants = cva(
  "relative flex shrink-0 items-center justify-center overflow-hidden has-data-[slot=avatar-badge]:overflow-visible bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)] [--fallback-font-size:calc(var(--hui-space-9,32px)*0.4)] [--fallback-letter-spacing:0.03em] outline-[0.5px] outline-[var(--hui-color-overlay-base-a2)] outline-offset-[-0.5px] select-none",
  {
    variants: {
      variant: {
        solid: "[--avatar-opacity:1]",
        soft: "text-[var(--hui-color-foreground-base-primary)] [--avatar-opacity:0.2]",
      },
      color: {
        indigo:
          "[--avatar-hue:var(--hui-color-background-accent-emphasis)] [--avatar-color:var(--hui-color-foreground-accent-emphasis)]",
        orange:
          "[--avatar-hue:var(--hui-color-background-attention-emphasis)] [--avatar-color:var(--hui-color-foreground-attention-emphasis)]",
        mint: "[--avatar-hue:var(--hui-color-background-success-emphasis)] [--avatar-color:var(--hui-color-foreground-success-emphasis)]",
        neutral:
          "[--avatar-hue:var(--hui-color-background-neutral-emphasis)] [--avatar-color:var(--hui-color-foreground-base-emphasis)]",
        sky: "[--avatar-hue:var(--hui-color-viz-sky-9)] [--avatar-color:var(--hui-color-viz-sky-11)]",
        lime: "[--avatar-hue:var(--hui-color-viz-lime-9)] [--avatar-color:var(--hui-color-viz-lime-11)]",
        grass:
          "[--avatar-hue:var(--hui-color-viz-grass-9)] [--avatar-color:var(--hui-color-viz-grass-11)]",
        cyan: "[--avatar-hue:var(--hui-color-viz-cyan-9)] [--avatar-color:var(--hui-color-viz-cyan-11)]",
        iris: "[--avatar-hue:var(--hui-color-viz-iris-9)] [--avatar-color:var(--hui-color-viz-iris-11)]",
        purple:
          "[--avatar-hue:var(--hui-color-viz-purple-9)] [--avatar-color:var(--hui-color-viz-purple-11)]",
        pink: "[--avatar-hue:var(--hui-color-viz-pink-9)] [--avatar-color:var(--hui-color-viz-pink-11)]",
        crimson:
          "[--avatar-hue:var(--hui-color-viz-crimson-9)] [--avatar-color:var(--hui-color-viz-crimson-11)]",
        gold: "[--avatar-hue:var(--hui-color-viz-gold-9)] [--avatar-color:var(--hui-color-viz-gold-11)]",
      },
      size: {
        "1": "size-[var(--hui-space-5,16px)] [--fallback-font-size:calc(var(--hui-space-5,16px)*0.4)] [--fallback-letter-spacing:0.05em]",
        "2": "size-[var(--hui-space-6,20px)] [--fallback-font-size:calc(var(--hui-space-6,20px)*0.4)] [--fallback-letter-spacing:0.05em]",
        "3": "size-[var(--hui-space-7,24px)] [--fallback-font-size:calc(var(--hui-space-7,24px)*0.4)] [--fallback-letter-spacing:0.04em]",
        "4": "size-[var(--hui-space-8,28px)] [--fallback-font-size:calc(var(--hui-space-8,28px)*0.35)] [--fallback-letter-spacing:0.04em]",
        "5": "size-[var(--hui-space-9,32px)] [--fallback-font-size:calc(var(--hui-space-9,32px)*0.4)] [--fallback-letter-spacing:0.03em]",
        "6": "size-[var(--hui-space-10,40px)] [--fallback-font-size:calc(var(--hui-space-10,40px)*0.35)] [--fallback-letter-spacing:0.02em]",
        "7": "size-[var(--hui-space-11,48px)] [--fallback-font-size:calc(var(--hui-space-11,48px)*0.35)] [--fallback-letter-spacing:0.01em]",
        "8": "size-[var(--hui-space-12,56px)] [--fallback-font-size:calc(var(--hui-space-12,56px)*0.3)] [--fallback-letter-spacing:0.01em]",
        "9": "size-[var(--hui-space-13,64px)] [--fallback-font-size:calc(var(--hui-space-13,64px)*0.3)] [--fallback-letter-spacing:0em]",
        "10": "size-[var(--hui-space-14,72px)] [--fallback-font-size:calc(var(--hui-space-14,72px)*0.3)] [--fallback-letter-spacing:0em]",
        "11": "size-[var(--hui-space-15,80px)] [--fallback-font-size:calc(var(--hui-space-15,80px)*0.3)] [--fallback-letter-spacing:0em]",
        "12": "size-[var(--hui-space-16,96px)] [--fallback-font-size:calc(var(--hui-space-16,96px)*0.3)] [--fallback-letter-spacing:-0.005em]",
        "13": "size-[var(--hui-space-17,120px)] [--fallback-font-size:calc(var(--hui-space-17,120px)*0.3)] [--fallback-letter-spacing:-0.01em]",
      },
      shape: {
        // A percentage keeps the corner proportional at every size.
        rounded: "rounded-[25%]",
        full: "rounded-[var(--hui-radius-full)]",
      },
      disabled: {
        true: "opacity-50",
        false: null,
      },
    },
    compoundVariants: [
      {
        variant: "solid",
        color: "indigo",
        className:
          "bg-[var(--hui-color-background-accent-emphasis)] text-[var(--hui-color-foreground-accent-emphasis)]",
      },
      {
        variant: "solid",
        color: "orange",
        className:
          "bg-[var(--hui-color-background-attention-emphasis)] text-[var(--hui-color-foreground-attention-emphasis)]",
      },
      {
        variant: "solid",
        color: "mint",
        className:
          "bg-[var(--hui-color-background-success-emphasis)] text-[var(--hui-color-foreground-success-emphasis)]",
      },
      {
        variant: "solid",
        color: "neutral",
        className:
          "bg-[var(--hui-color-background-neutral-emphasis)] text-[var(--hui-color-foreground-base-emphasis)]",
      },
      // Viz 9 fills are mid-lightness in both themes, so the label is a fixed
      // near-black or white chosen per hue for at least 4.5:1.
      {
        variant: "solid",
        color: "sky",
        className:
          "bg-[var(--hui-color-viz-sky-9)] text-[oklch(0.2435_0_0)]",
      },
      {
        variant: "solid",
        color: "lime",
        className:
          "bg-[var(--hui-color-viz-lime-9)] text-[oklch(0.2435_0_0)]",
      },
      {
        variant: "solid",
        color: "grass",
        className:
          "bg-[var(--hui-color-viz-grass-9)] text-[oklch(0.2435_0_0)]",
      },
      {
        variant: "solid",
        color: "cyan",
        className:
          "bg-[var(--hui-color-viz-cyan-9)] text-[oklch(0.2435_0_0)]",
      },
      {
        variant: "solid",
        color: "iris",
        className:
          "bg-[var(--hui-color-viz-iris-9)] text-white",
      },
      {
        variant: "solid",
        color: "purple",
        className:
          "bg-[var(--hui-color-viz-purple-9)] text-white",
      },
      {
        variant: "solid",
        color: "pink",
        className:
          "bg-[var(--hui-color-viz-pink-9)] text-[oklch(0.17_0_0)]",
      },
      {
        variant: "solid",
        color: "crimson",
        className:
          "bg-[var(--hui-color-viz-crimson-9)] text-[oklch(0.2_0_0)]",
      },
      {
        variant: "solid",
        color: "gold",
        className:
          "bg-[var(--hui-color-viz-gold-9)] text-[oklch(0.2_0_0)]",
      },
      {
        variant: "soft",
        color: "indigo",
        className: "bg-[var(--hui-color-background-accent-primary)]",
      },
      {
        variant: "soft",
        color: "orange",
        className: "bg-[var(--hui-color-background-attention-primary)]",
      },
      {
        variant: "soft",
        color: "mint",
        className: "bg-[var(--hui-color-background-success-primary)]",
      },
      {
        variant: "soft",
        color: "neutral",
        className: "bg-[var(--hui-color-background-neutral-secondary)]",
      },
      {
        variant: "soft",
        color: "sky",
        className: "bg-[var(--hui-color-viz-sky-6)]",
      },
      {
        variant: "soft",
        color: "lime",
        className: "bg-[var(--hui-color-viz-lime-6)]",
      },
      {
        variant: "soft",
        color: "grass",
        className: "bg-[var(--hui-color-viz-grass-6)]",
      },
      {
        variant: "soft",
        color: "cyan",
        className: "bg-[var(--hui-color-viz-cyan-6)]",
      },
      {
        variant: "soft",
        color: "iris",
        className: "bg-[var(--hui-color-viz-iris-6)]",
      },
      {
        variant: "soft",
        color: "purple",
        className: "bg-[var(--hui-color-viz-purple-6)]",
      },
      {
        variant: "soft",
        color: "pink",
        className: "bg-[var(--hui-color-viz-pink-6)]",
      },
      {
        variant: "soft",
        color: "crimson",
        className: "bg-[var(--hui-color-viz-crimson-6)]",
      },
      {
        variant: "soft",
        color: "gold",
        className: "bg-[var(--hui-color-viz-gold-6)]",
      },
    ],
    defaultVariants: {
      variant: "soft",
      color: "neutral",
      size: "5",
      shape: "full",
      disabled: false,
    },
  }
)

type AvatarProps = Omit<AvatarPrimitive.Root.Props, "color" | "size"> &
  VariantProps<typeof avatarVariants>

function Avatar({
  className,
  variant,
  color,
  size,
  shape,
  disabled,
  ...props
}: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      aria-disabled={disabled || undefined}
      className={cn(
        avatarVariants({ variant, color, size, shape, disabled }),
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "flex size-full box-border rounded-[inherit] object-cover align-middle motion-safe:animate-in motion-safe:fade-in-0 motion-safe:[animation-duration:var(--hui-duration-fast)] motion-safe:[animation-timing-function:var(--hui-ease-out)]",
        className
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-[inherit] [font-size:var(--fallback-font-size)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--fallback-letter-spacing,0.03em)] leading-none",
        className
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute end-0 bottom-0 flex size-3.5 items-center justify-center rounded-full border-2 border-[var(--hui-color-background-base-primary)] bg-[var(--hui-color-background-accent-emphasis)] text-[0.5rem] text-[var(--hui-color-foreground-accent-emphasis)] [&_svg]:size-2.5",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "flex flex-row items-center [--avatar-overlap:1.2em] [&>*:not(:first-child)]:-ms-[calc(0.5*var(--avatar-overlap))] [&>[data-slot=avatar]]:box-content [&>[data-slot=avatar]]:border [&>[data-slot=avatar]]:border-[var(--hui-color-background-base-primary)] [&>[data-slot=avatar]]:![outline:none]",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-group-count"
      className={cn(
        "relative inline-flex size-[var(--hui-space-9,32px)] shrink-0 items-center justify-center rounded-[var(--hui-radius-full)] border border-[var(--hui-color-background-base-primary)] bg-[var(--hui-color-background-neutral-secondary)] [font-size:calc(var(--hui-space-9,32px)*0.4)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:0.03em] leading-none text-[var(--hui-color-foreground-base-primary)] [&_svg]:size-4",
        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
  avatarVariants,
}

// --- button (Honest UI, button.tsx) ---
// Buttons are flat. A filled variant sets --button-fill and --button-hover;
// the shared classes paint the fill, add the short contact shadow every
// raised control has, and flatten the button when it is disabled.
const FILLED = [
  "bg-[var(--button-fill)] shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))]",
  "not-disabled:hover:bg-[var(--button-hover)] not-disabled:active:bg-[var(--button-hover)] data-popup-open:bg-[var(--button-hover)]",
  // Lighter than the secondary fill, so a disabled filled button does not
  // read as a secondary button.
  "disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:hover:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:active:bg-[var(--hui-color-background-neutral-primary)]",
]

const buttonVariants = cva(
  [
    // Layout
    "relative inline-flex w-fit shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border-0 bg-transparent outline-none select-none",
    // Label
    "[font-weight:var(--hui-font-weight-medium)]",
    // Motion: colors ease over 200ms, the press acknowledges within 100ms.
    "motion-safe:[transition:var(--hui-transition-interactive)] motion-safe:active:[transition:var(--hui-transition-pressed)] motion-safe:not-disabled:active:scale-[var(--hui-scale-pressed)] data-disabled:not-disabled:active:scale-100",
    // Focus: an accent ring, offset so it clears a filled button.
    "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
    // Disabled: stays focusable for tooltips, drops its elevation. Base UI parts
    // such as ToolbarButton mark it with data-disabled, not `disabled`.
    "disabled:pointer-events-auto data-disabled:pointer-events-auto disabled:cursor-not-allowed data-disabled:cursor-not-allowed disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:text-[var(--hui-color-foreground-base-tertiary)] disabled:shadow-none data-disabled:shadow-none",
    // Forced colors replace fills, so the shape needs a real border.
    "forced-colors:border forced-colors:border-[ButtonText] forced-colors:disabled:border-[GrayText] forced-colors:data-disabled:border-[GrayText]",
    // Touch: an invisible layer brings every size up to a 44px target.
    "pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11",
    // Icons
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        // The primary action is neutral ink: near-black on the light page and
        // near-white on the dark one. It leads a dense screen without adding a
        // color. The hover tone moves 14% toward the page background, which is
        // lighter in light mode and darker in dark mode.
        default: [
          "[--button-fill:var(--hui-color-background-neutral-emphasis)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-neutral-emphasis)_86%,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-emphasis)]",
          ...FILLED,
        ],
        // The theme accent. Use it for the one action on a screen that should
        // stand out in color, such as a marketing call to action.
        accent: [
          "[--button-fill:var(--hui-color-background-accent-emphasis)] [--button-hover:var(--hui-color-background-accent-emphasis-hover)] text-[var(--hui-color-foreground-accent-emphasis)]",
          ...FILLED,
        ],
        // The danger fill is darkened 10% so the white label reaches 4.5:1
        // (it is 3.9:1 on the raw token).
        destructive: [
          "[--button-fill:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_90%,black)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_80%,black)] text-[var(--hui-color-foreground-danger-emphasis)]",
          ...FILLED,
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
        ],
        // A flat tint with no elevation: one step below the outline button in
        // a row of actions.
        secondary: [
          "bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:bg-[var(--hui-color-background-neutral-secondary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary-hover)] data-popup-open:bg-[var(--hui-color-background-neutral-secondary-hover)]",
          "disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:hover:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:active:bg-[var(--hui-color-background-neutral-primary)]",
        ],
        // The everyday button: a hairline edge on the page surface, with the
        // same edge and shadow as an input so the two line up in a toolbar.
        outline: [
          "border-[0.5px] border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-feather)]",
          "not-disabled:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-base-focus))] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-base-primary-hover)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "disabled:border-[var(--hui-color-border-base-primary)] data-disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-transparent data-disabled:bg-transparent data-disabled:not-disabled:hover:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:active:bg-transparent",
        ],
        // A soft red edge at rest; the strong edge and the tint arrive on
        // hover, so the button warns without shouting in a quiet toolbar.
        "destructive-outline": [
          "border-[0.5px] border-[var(--hui-color-border-danger-primary)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-danger-primary)] shadow-[var(--hui-shadow-feather)]",
          "not-disabled:hover:border-[var(--hui-color-border-danger-emphasis)] not-disabled:hover:bg-[var(--hui-danger-3)] not-disabled:active:border-[var(--hui-color-border-danger-emphasis)] not-disabled:active:bg-[var(--hui-danger-3)] data-popup-open:bg-[var(--hui-danger-3)]",
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
          "disabled:border-[var(--hui-color-border-base-primary)] data-disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-transparent data-disabled:bg-transparent data-disabled:not-disabled:hover:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:active:bg-transparent",
        ],
        ghost: [
          "border-[0.5px] border-[var(--hui-color-border-ghost,var(--hui-color-border-base-primary))] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:border-[var(--hui-color-border-ghost-hover,var(--hui-color-border-base-secondary))] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "data-disabled:not-disabled:hover:border-[var(--hui-color-border-ghost,var(--hui-color-border-base-primary))] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:bg-transparent",
        ],
        link: [
          "text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:bg-transparent",
        ],
      },
      // Each size sets its own height, inline padding, corner radius, label
      // size, and icon size. The radius grows with the height so the corner
      // keeps the same proportion from 24px to 48px.
      size: {
        xs: "min-h-6 gap-[var(--hui-space-2)] rounded-[var(--hui-radius-1)] px-[var(--hui-space-3)] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-xs,var(--hui-font-size-micro))] [letter-spacing:var(--hui-letter-spacing-micro)] [line-height:var(--hui-line-height-control-xs,var(--hui-line-height-micro))] [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-[var(--hui-control-height-sm,var(--hui-space-8))] gap-[var(--hui-space-2)] rounded-[calc(var(--hui-radius-2)-2px)] px-2.5 py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-sm,var(--hui-font-size-mini))] [letter-spacing:var(--hui-letter-spacing-mini)] [line-height:var(--hui-line-height-control-sm,var(--hui-line-height-mini))] [&_svg:not([class*='size-'])]:size-3.5",
        default:
          "min-h-[var(--hui-density-control-height,36px)] gap-1.5 rounded-[var(--hui-radius-2)] px-[var(--hui-density-control-padding-inline,var(--hui-space-4))] py-[calc(var(--hui-density-control-padding-block,var(--hui-space-3))-1px)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [&_svg:not([class*='size-'])]:size-4",
        lg: "min-h-[var(--hui-control-height-lg,44px)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[var(--hui-space-6)] py-[calc(var(--hui-space-3)-1px)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)] [&_svg:not([class*='size-'])]:size-4",
        xl: "min-h-[var(--hui-space-11)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[var(--hui-space-7)] py-[var(--hui-space-4)] [font-size:var(--hui-font-size-large)] [letter-spacing:var(--hui-letter-spacing-large)] [line-height:var(--hui-line-height-large)] [&_svg:not([class*='size-'])]:size-4.5",
        icon: "size-[var(--hui-density-control-height,36px)] rounded-[var(--hui-radius-2)] p-0 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-[var(--hui-control-height-sm,var(--hui-space-8))] rounded-[calc(var(--hui-radius-2)-2px)] p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg":
          "size-[var(--hui-control-height-lg,44px)] rounded-[var(--hui-radius-3)] p-0 [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"]
  size?: VariantProps<typeof buttonVariants>["size"]
  asChild?: boolean
}

function Button({
  className,
  variant,
  size,
  render,
  asChild = false,
  children,
  ...props
}: ButtonProps) {
  const renderValue = asChild
    ? (React.Children.only(children) as React.ReactElement<
        Record<string, unknown>
      >)
    : render

  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    renderValue ? undefined : "button"

  const defaultProps = {
    "data-slot": "button",
    className: cn(buttonVariants({ variant, size, className })),
    type: typeValue,
  }

  return useRender({
    defaultTagName: "button",
    render: renderValue,
    props: mergeProps<"button">(defaultProps, asChild ? props : { ...props, children }),
  })
}

export { Button, buttonVariants }

// --- density (Honest UI, density.tsx) ---
type Density = "compact" | "default" | "comfortable"

const DensityContext = React.createContext<Density | undefined>(undefined)

/**
 * The density of the nearest `DensityScope` or `DensityProvider`, or
 * `undefined` outside one. A bare `data-density` attribute is CSS-only and is
 * not visible here.
 */
function useDensity(): Density | undefined {
  return React.useContext(DensityContext)
}

/**
 * Shares a density with descendants without rendering an element. Use it when
 * the element that carries `data-density` is rendered elsewhere.
 */
function DensityProvider({
  density,
  children,
}: {
  density: Density
  children: React.ReactNode
}) {
  return (
    <DensityContext.Provider value={density}>{children}</DensityContext.Provider>
  )
}

/**
 * Sets the density for a section. Popups such as menus and select lists are
 * portaled out of the section's DOM subtree, so they read the density from
 * this component rather than from CSS inheritance.
 */
function DensityScope({
  density,
  children,
  ...props
}: React.ComponentPropsWithRef<"div"> & { density: Density }) {
  return (
    <div data-slot="density-scope" data-density={density} {...props}>
      <DensityProvider density={density}>{children}</DensityProvider>
    </div>
  )
}

export { DensityProvider, DensityScope, useDensity, type Density }

// --- menu (Honest UI, menu.tsx) ---
const Menu = MenuPrimitive.Root

const MenuPortal = MenuPrimitive.Portal

function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  // No injected className: Base UI merges props before it unwraps a server
  // component's lazy render element, so a className here would replace the
  // rendered element's own classes. Button styles its open state instead.
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

function MenuPopup({
  className,
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  ...props
}: MenuPrimitive.Popup.Props & {
  align?: MenuPrimitive.Positioner.Props["align"]
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
}) {
  const density = useDensity()

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        data-slot="menu-positioner"
        className="z-[var(--hui-z-index-portal)]"
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
      >
        <MenuPrimitive.Popup
          data-slot="menu-popup"
          data-density={density}
          className={cn(
            "box-border max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] p-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] focus:outline-none focus-visible:outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-starting-style:scale-[0.97] will-change-[opacity]",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />
}

function MenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "relative flex items-center min-h-[var(--hui-density-item-min-height,0px)] gap-[var(--hui-space-3)] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none select-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-inset:ps-8 data-[variant=destructive]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:bg-[var(--hui-color-background-danger-primary)] data-[variant=destructive]:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-tertiary)] aria-disabled:[&_svg]:text-[var(--hui-color-foreground-base-tertiary)] [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function MenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: MenuPrimitive.CheckboxItem.Props) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menu-checkbox-item"
      className={cn(
        "relative grid grid-cols-[1rem_1fr] items-center min-h-[var(--hui-density-item-min-height,0px)] gap-[var(--hui-space-3)] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <MenuPrimitive.CheckboxItemIndicator className="col-start-1">
        <CheckIcon className="text-[var(--hui-color-foreground-base-primary)] in-data-disabled:text-[var(--hui-color-foreground-base-tertiary)]" />
      </MenuPrimitive.CheckboxItemIndicator>
      <span className="col-start-2">{children}</span>
    </MenuPrimitive.CheckboxItem>
  )
}

function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
}

function MenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menu-radio-item"
      className={cn(
        "relative grid grid-cols-[1rem_1fr] items-center min-h-[var(--hui-density-item-min-height,0px)] gap-[var(--hui-space-3)] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MenuPrimitive.RadioItemIndicator className="col-start-1">
        <CheckIcon className="text-[var(--hui-color-foreground-base-primary)] in-data-disabled:text-[var(--hui-color-foreground-base-tertiary)]" />
      </MenuPrimitive.RadioItemIndicator>
      <span className="col-start-2">{children}</span>
    </MenuPrimitive.RadioItem>
  )
}

function MenuGroupLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-label"
      data-inset={inset}
      className={cn(
        "px-[var(--hui-space-3)] py-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-secondary)] data-inset:ps-8",
        className
      )}
      {...props}
    />
  )
}

function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn(
        "my-[var(--hui-space-2)] h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] [margin-inline:calc(var(--hui-space-2)*-1)]",
        className
      )}
      {...props}
    />
  )
}

function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      className={cn(
        "ms-auto flex items-center ps-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

function MenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="menu-sub" {...props} />
}

function MenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "relative flex items-center min-h-[var(--hui-density-item-min-height,0px)] gap-[var(--hui-space-3)] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-popup-open:cursor-pointer data-popup-open:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-popup-open:bg-[var(--hui-color-background-overlay-hover)] data-inset:ps-8 [&_svg]:pointer-events-none [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-tertiary)] aria-disabled:[&_svg]:text-[var(--hui-color-foreground-base-tertiary)] [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto rtl:rotate-180" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function MenuSubPopup({
  className,
  sideOffset = 0,
  alignOffset = -4,
  align = "start",
  ...props
}: MenuPrimitive.Popup.Props & {
  align?: MenuPrimitive.Positioner.Props["align"]
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
}) {
  return (
    <MenuPopup
      className={className}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      data-slot="menu-sub-content"
      {...props}
    />
  )
}

export {
  Menu,
  Menu as DropdownMenu,
  MenuPortal,
  MenuPortal as DropdownMenuPortal,
  MenuTrigger,
  MenuTrigger as DropdownMenuTrigger,
  MenuPopup,
  MenuPopup as DropdownMenuContent,
  MenuGroup,
  MenuGroup as DropdownMenuGroup,
  MenuItem,
  MenuItem as DropdownMenuItem,
  MenuCheckboxItem,
  MenuCheckboxItem as DropdownMenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuRadioItem,
  MenuRadioItem as DropdownMenuRadioItem,
  MenuGroupLabel,
  MenuGroupLabel as DropdownMenuLabel,
  MenuSeparator,
  MenuSeparator as DropdownMenuSeparator,
  MenuShortcut,
  MenuShortcut as DropdownMenuShortcut,
  MenuSub,
  MenuSub as DropdownMenuSub,
  MenuSubTrigger,
  MenuSubTrigger as DropdownMenuSubTrigger,
  MenuSubPopup,
  MenuSubPopup as DropdownMenuSubContent,
}

// --- tooltip (Honest UI, tooltip.tsx) ---
const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipPopup({
  className,
  arrowClassName,
  align = "center",
  sideOffset,
  side = "top",
  showArrow = true,
  children,
  ...props
}: TooltipPrimitive.Popup.Props & {
  align?: TooltipPrimitive.Positioner.Props["align"]
  side?: TooltipPrimitive.Positioner.Props["side"]
  sideOffset?: TooltipPrimitive.Positioner.Props["sideOffset"]
  arrowClassName?: string
  showArrow?: boolean
}) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        data-slot="tooltip-positioner"
        className="z-[var(--hui-z-index-portal)]"
        // The arrow needs room between the trigger and the popup.
        sideOffset={sideOffset ?? (showArrow ? 14 : 4)}
        align={align}
        side={side}
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "relative box-border w-fit max-w-[min(400px,var(--available-width))] rounded-[var(--hui-radius-1)] border-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] px-[var(--hui-space-3)] py-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:opacity-0 data-instant:[transition-duration:0ms] data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),transform_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:[&[data-side=top][data-starting-style]]:[transform:translateY(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-ending-style]]:[transform:translateY(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=right][data-starting-style]]:[transform:translateX(var(--hui-space-1))] motion-safe:[&[data-side=right][data-ending-style]]:[transform:translateX(var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-starting-style]]:[transform:translateY(var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-ending-style]]:[transform:translateY(var(--hui-space-1))] motion-safe:[&[data-side=left][data-starting-style]]:[transform:translateX(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=left][data-ending-style]]:[transform:translateX(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=start][data-starting-style]]:[transform:translate(calc(-1*var(--hui-space-1)),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=start][data-ending-style]]:[transform:translate(calc(-1*var(--hui-space-1)),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=end][data-starting-style]]:[transform:translate(var(--hui-space-1),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=end][data-ending-style]]:[transform:translate(var(--hui-space-1),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=bottom][data-align=start][data-starting-style]]:[transform:translate(calc(-1*var(--hui-space-1)),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=start][data-ending-style]]:[transform:translate(calc(-1*var(--hui-space-1)),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=end][data-starting-style]]:[transform:translate(var(--hui-space-1),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=end][data-ending-style]]:[transform:translate(var(--hui-space-1),var(--hui-space-1))]",
            className
          )}
          {...props}
        >
          {children}
          {/* Inside the popup so the arrow fades and moves with it. */}
          {showArrow && <TooltipArrow className={arrowClassName} />}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

function TooltipArrow({
  className,
  children,
  ...props
}: TooltipPrimitive.Arrow.Props) {
  return (
    <TooltipPrimitive.Arrow
      data-slot="tooltip-arrow"
      className={cn(
        "z-[var(--hui-z-index-portal)] flex data-[side=top]:bottom-[-10.5px] data-[side=bottom]:top-[-10.5px] data-[side=bottom]:rotate-180 data-[side=left]:right-[-15px] data-[side=left]:-rotate-90 data-[side=inline-start]:right-[-15px] data-[side=inline-start]:-rotate-90 data-[side=right]:left-[-15px] data-[side=right]:rotate-90 data-[side=inline-end]:left-[-15px] data-[side=inline-end]:rotate-90 [&_svg]:text-[var(--hui-color-background-overlay)]",
        className
      )}
      {...props}
    >
      {children ?? (
        // The top strip covers the popup's border under the arrow's base, so the
        // two slanted edges continue the border without a seam.
        <svg width="20" height="11" viewBox="0 -1 20 11" fill="none" aria-hidden="true">
          <path d="M0 -1H20V0L10 10L0 0Z" fill="currentColor" />
          <path
            d="M0 0L10 10L20 0"
            stroke="var(--hui-color-border-overlay)"
            strokeWidth="0.5"
          />
        </svg>
      )}
    </TooltipPrimitive.Arrow>
  )
}

export {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipArrow,
  TooltipPopup,
  TooltipPopup as TooltipContent,
}

// --- audit-log (Honest UI, audit-log.tsx) ---
/** 12px meta. */
const metaText =
  "[font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"
const secondaryText = cn("text-[var(--hui-color-foreground-base-secondary)]", metaText)
/** 13px: headings, diffs, the entry sentence. */
const labelText =
  "[font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:20px]"
const hairline = "border-[var(--hui-color-border-base-primary)]"
const quietButton =
  "h-6 px-[var(--hui-space-2)] shadow-none [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-secondary)] not-disabled:hover:text-[var(--hui-color-foreground-base-primary)]"

type TimeOptions = { locale?: string | undefined; timeZone?: string | undefined }

type AuditLogContextValue = {
  labels: AuditLogLabels
  now: Date
  timeOptions: TimeOptions
  maxInlineChanges: number
  renderValue: ((value: unknown, change: AuditLogValueChange) => React.ReactNode) | undefined
}

const AuditLogContext = React.createContext<AuditLogContextValue | null>(null)

function useAuditLog() {
  const context = React.useContext(AuditLogContext)
  if (!context) throw new Error("Audit Log parts must be used inside <AuditLog>.")
  return context
}

export type AuditLogProps = Omit<React.ComponentProps<"section">, "title"> & {
  entries: AuditLogEntry[]
  /** The time relative times count from. Defaults to the time the log mounted, refreshed each minute. */
  now?: Date | number | undefined
  locale?: string | undefined
  /** Groups days and formats times in this zone, such as "UTC". Defaults to the viewer's zone. */
  timeZone?: string | undefined
  /** Shows the people and activity-type filters. */
  filterable?: boolean | undefined
  filter?: AuditLogFilter | undefined
  defaultFilter?: AuditLogFilter | undefined
  onFilterChange?: ((filter: AuditLogFilter) => void) | undefined
  /** Shows "Load older activity" when true. */
  hasMore?: boolean | undefined
  /** Fetch the next page. Returning a promise shows a loading state until it settles. */
  onLoadMore?: (() => void | Promise<void>) | undefined
  /** Field changes shown before the rest fold behind a button. */
  maxInlineChanges?: number | undefined
  /** Replaces the header. Pass `null` to remove it. */
  header?: React.ReactNode
  renderValue?: ((value: unknown, change: AuditLogValueChange) => React.ReactNode) | undefined
  labels?: Partial<AuditLogLabels> | undefined
}

/** The current minute, refreshed each minute. Null during server rendering, which has no viewer clock. */
function subscribeToMinutes(onChange: () => void) {
  const timer = window.setInterval(onChange, 15_000)
  return () => window.clearInterval(timer)
}
const getMinute = () => Math.floor(Date.now() / 60_000) * 60_000
const getServerMinute = () => null

function useNow(nowProp: Date | number | undefined) {
  const minute = React.useSyncExternalStore(subscribeToMinutes, getMinute, getServerMinute)
  if (nowProp !== undefined) return toDate(nowProp)
  return minute === null ? null : new Date(minute)
}

function AuditLog({
  entries,
  now: nowProp,
  locale,
  timeZone,
  filterable = false,
  filter: filterProp,
  defaultFilter,
  onFilterChange,
  hasMore = false,
  onLoadMore,
  maxInlineChanges = 3,
  header,
  renderValue,
  labels: labelsProp,
  className,
  ...props
}: AuditLogProps) {
  const labels = React.useMemo(() => ({ ...defaultAuditLogLabels, ...labelsProp }), [labelsProp])
  const now = useNow(nowProp)

  const [internalFilter, setInternalFilter] = React.useState<AuditLogFilter>(defaultFilter ?? {})
  const filter = filterProp ?? internalFilter
  const setFilter = (next: AuditLogFilter) => {
    setInternalFilter(next)
    onFilterChange?.(next)
  }

  const visible = React.useMemo(() => filterEntries(entries, filter), [entries, filter])
  const days = React.useMemo(() => groupEntriesByDay(visible, timeZone), [visible, timeZone])
  const filtered = filter.actor != null || filter.category != null

  const [loadingMore, setLoadingMore] = React.useState(false)
  const [loadFailed, setLoadFailed] = React.useState(false)
  const loadMore = async () => {
    if (!onLoadMore || loadingMore) return
    setLoadingMore(true)
    setLoadFailed(false)
    try {
      await onLoadMore()
    } catch {
      setLoadFailed(true)
    } finally {
      setLoadingMore(false)
    }
  }

  const context = React.useMemo(
    (): AuditLogContextValue | null =>
      now
        ? { labels, now, timeOptions: { locale, timeZone }, maxInlineChanges, renderValue }
        : null,
    [labels, now, locale, timeZone, maxInlineChanges, renderValue]
  )

  return (
    <section
      data-slot="audit-log"
      aria-label={props["aria-labelledby"] ? undefined : labels.title}
      className={cn(
        "@container flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--hui-radius-2)] border-[0.5px] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)]",
        hairline,
        "[&>*+*]:border-t-[0.5px] [&>*+*]:border-t-[var(--hui-color-border-base-primary)]",
        className
      )}
      {...props}
    >
      {header === undefined ? (
        <div
          data-slot="audit-log-header"
          className="flex min-h-12 flex-wrap items-center justify-between gap-x-[var(--hui-space-5)] gap-y-[var(--hui-space-2)] px-[var(--hui-space-5)] py-[var(--hui-space-2)]"
        >
          <p
            className={cn(
              "m-0 flex items-baseline gap-x-[var(--hui-space-3)] [font-weight:var(--hui-font-weight-medium)]",
              labelText
            )}
          >
            {labels.title}
            <span
              role="status"
              className={cn(
                "tabular-nums [font-weight:var(--hui-font-weight-regular)]",
                secondaryText
              )}
            >
              {labels.count(visible.length)}
            </span>
          </p>
          {filterable && (
            <div className="-me-[var(--hui-space-2)] flex flex-wrap items-center">
              <FilterMenu
                label={labels.people}
                allLabel={labels.everyone}
                value={filter.actor ?? null}
                options={getActors(entries).map((actor) => ({
                  value: getActorId(actor),
                  label: actor.name,
                }))}
                onValueChange={(actor) => setFilter({ ...filter, actor })}
              />
              {getCategories(entries).length > 0 && (
                <FilterMenu
                  label={labels.categories}
                  allLabel={labels.allActivity}
                  value={filter.category ?? null}
                  options={getCategories(entries).map((category) => ({
                    value: category,
                    label: category,
                  }))}
                  onValueChange={(category) => setFilter({ ...filter, category })}
                />
              )}
            </div>
          )}
        </div>
      ) : (
        header
      )}

      {days.length === 0 ? (
        <div
          data-slot="audit-log-empty"
          className={cn(
            "flex flex-col items-center justify-center gap-[var(--hui-space-3)] px-[var(--hui-space-5)] py-[var(--hui-space-8,32px)] text-center text-[var(--hui-color-foreground-base-secondary)]",
            labelText
          )}
        >
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-[var(--hui-radius-1)] border-[0.5px] border-[var(--hui-color-border-base-primary)]"
          >
            <HistoryIcon className="size-4" />
          </span>
          {filtered ? labels.emptyFiltered : labels.empty}
          {filtered && (
            <Button variant="link" size="sm" className={quietButton} onClick={() => setFilter({})}>
              {labels.clearFilters}
            </Button>
          )}
        </div>
      ) : context ? (
        <AuditLogContext.Provider value={context}>
          <div
            data-slot="audit-log-days"
            className="pb-[var(--hui-space-2)]"
          >
            {days.map((day) => (
              <AuditLogDayGroup key={day.key} day={day} />
            ))}
          </div>
        </AuditLogContext.Provider>
      ) : (
        // Times depend on the viewer's clock, so they wait for the client.
        <div aria-hidden="true" className="h-40" />
      )}

      {hasMore && onLoadMore && (
        <div className="flex flex-wrap items-center justify-center gap-x-[var(--hui-space-3)] px-[var(--hui-space-5)] py-[var(--hui-space-3)]">
          {loadFailed && (
            <p
              role="alert"
              data-slot="audit-log-load-failed"
              className={cn("m-0 text-[var(--hui-color-foreground-danger-primary)]", metaText)}
            >
              {labels.loadFailed}
            </p>
          )}
          <Button
            variant="link"
            size="sm"
            className={quietButton}
            disabled={loadingMore}
            aria-busy={loadingMore || undefined}
            onClick={loadMore}
          >
            {loadingMore ? labels.loading : labels.loadMore}
          </Button>
        </div>
      )}
    </section>
  )
}

function FilterMenu({
  label,
  allLabel,
  value,
  options,
  onValueChange,
}: {
  label: string
  allLabel: string
  value: string | null
  options: { value: string; label: string }[]
  onValueChange: (value: string | null) => void
}) {
  const ALL = "\u0000all"
  const current = options.find((option) => option.value === value)
  return (
    <Menu>
      <MenuTrigger
        aria-label={`${label}: ${current?.label ?? allLabel}`}
        render={
          <Button
            variant="ghost"
            size="sm"
            data-slot="audit-log-filter"
            className="gap-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-secondary)] shadow-none [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] hover:text-[var(--hui-color-foreground-base-primary)]"
          />
        }
      >
        <span className={cn(current && "[font-weight:var(--hui-font-weight-medium)]")}>
          {current?.label ?? allLabel}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-3 text-[var(--hui-color-foreground-base-secondary)]"
        />
      </MenuTrigger>
      <MenuPopup align="end" className="min-w-44">
        <MenuGroup>
          <MenuGroupLabel>{label}</MenuGroupLabel>
          <MenuRadioGroup
            value={value ?? ALL}
            onValueChange={(next: string) => onValueChange(next === ALL ? null : next)}
          >
            <MenuRadioItem value={ALL} closeOnClick>
              {allLabel}
            </MenuRadioItem>
            {options.map((option) => (
              <MenuRadioItem key={option.value} value={option.value} closeOnClick>
                {option.label}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
      </MenuPopup>
    </Menu>
  )
}

function AuditLogDayGroup({ day }: { day: ReturnType<typeof groupEntriesByDay>[number] }) {
  const { labels, now, timeOptions } = useAuditLog()
  const headingId = React.useId()
  return (
    <div role="group" aria-labelledby={headingId} data-slot="audit-log-day">
      <div
        id={headingId}
        className={cn(
          "sticky top-0 z-[1] m-0 bg-[var(--hui-color-background-base-primary)] px-[var(--hui-space-5)] pt-[var(--hui-space-5)] pb-[var(--hui-space-1)] [font-weight:var(--hui-font-weight-medium)]",
          secondaryText
        )}
      >
        {formatDayHeading(day, now, labels, timeOptions)}
      </div>
      <ol className="m-0 list-none px-[var(--hui-space-5)] [&>li+li]:border-t-[0.5px] [&>li+li]:border-t-[var(--hui-color-border-base-primary)]">
        {day.entries.map((entry) => (
          <AuditLogItem key={entry.id} entry={entry} />
        ))}
      </ol>
    </div>
  )
}

function ActorAvatar({ actor, tone }: { actor: AuditLogActor; tone: AuditLogEntry["tone"] }) {
  const { labels } = useAuditLog()
  if (actor.kind === "system" || actor.kind === "api") {
    const Icon = actor.kind === "api" ? CodeIcon : BotIcon
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] text-[var(--hui-color-foreground-base-secondary)]",
          tone === "danger" && "text-[var(--hui-color-foreground-danger-primary)]"
        )}
        title={actor.kind === "api" ? labels.api : labels.system}
      >
        <Icon className="size-3.5" />
      </span>
    )
  }
  return (
    <Avatar size="3" aria-hidden="true" className="shrink-0">
      {actor.avatarUrl && <AvatarImage src={actor.avatarUrl} alt="" />}
      <AvatarFallback>{getInitials(actor.name)}</AvatarFallback>
    </Avatar>
  )
}

function AuditLogItem({ entry }: { entry: AuditLogEntry }) {
  const { labels, now, timeOptions, maxInlineChanges } = useAuditLog()
  const [showAllChanges, setShowAllChanges] = React.useState(false)
  const [detailsOpen, setDetailsOpen] = React.useState(false)
  const changesId = React.useId()
  const detailsId = React.useId()

  const date = toDate(entry.timestamp)
  const changes = entry.changes ?? []
  const overflow = changes.length - maxInlineChanges
  const shownChanges =
    showAllChanges || overflow <= 1 ? changes : changes.slice(0, maxInlineChanges)
  const hidden = changes.length - shownChanges.length
  const details = entry.details ?? []
  const absolute = formatAbsoluteTime(date, timeOptions)

  return (
    <li
      data-slot="audit-log-entry"
      data-tone={entry.tone ?? "default"}
      className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-[var(--hui-space-4)] py-[var(--hui-space-4)]"
    >
      <ActorAvatar actor={entry.actor} tone={entry.tone} />
      <div className="flex min-w-0 flex-col gap-[var(--hui-space-3)]">
        <div className="flex min-w-0 items-start justify-between gap-x-[var(--hui-space-4)]">
          <p
            className={cn(
              "m-0 min-w-0 pt-[2px] text-[var(--hui-color-foreground-base-secondary)]",
              labelText
            )}
          >
            <span className="text-[var(--hui-color-foreground-base-primary)] [font-weight:var(--hui-font-weight-medium)]">
              {entry.actor.name}
            </span>{" "}
            {entry.action}
            {entry.target && (
              <>
                {" "}
                {entry.target.href ? (
                  <a
                    href={entry.target.href}
                    className="rounded-[2px] text-[var(--hui-color-foreground-base-primary)] underline decoration-[var(--hui-color-border-base-secondary)] underline-offset-2 [font-weight:var(--hui-font-weight-medium)] hover:decoration-[var(--hui-color-foreground-base-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hui-color-border-accent-emphasis)]"
                  >
                    {entry.target.label}
                  </a>
                ) : (
                  <span className="text-[var(--hui-color-foreground-base-primary)] [font-weight:var(--hui-font-weight-medium)]">
                    {entry.target.label}
                  </span>
                )}
              </>
            )}
          </p>
          <Tooltip>
            <TooltipTrigger
              render={
                <time
                  dateTime={date.toISOString()}
                  data-slot="audit-log-time"
                  className={cn("shrink-0 pt-[3px] whitespace-nowrap tabular-nums", secondaryText)}
                />
              }
            >
              <span aria-hidden="true">{formatEntryTime(date, now, labels, timeOptions)}</span>
              <span className="sr-only">{absolute}</span>
            </TooltipTrigger>
            <TooltipPopup>{absolute}</TooltipPopup>
          </Tooltip>
        </div>

        {changes.length > 0 && (
          <ul
            id={changesId}
            data-slot="audit-log-changes"
            className="m-0 grid list-none grid-cols-[max-content_minmax(0,1fr)] gap-x-[var(--hui-space-5)] gap-y-[var(--hui-space-2)] p-0"
          >
            {shownChanges.map((change, index) => (
              <ChangeLine key={`${change.label}-${index}`} change={change} />
            ))}
          </ul>
        )}

        {(hidden > 0 || (showAllChanges && overflow > 1) || details.length > 0) && (
          <div className="-my-[var(--hui-space-1)] -ms-[var(--hui-space-2)] flex flex-wrap items-center gap-[var(--hui-space-1)]">
            {(hidden > 0 || (showAllChanges && overflow > 1)) && (
              <Button
                variant="link"
                size="sm"
                className={quietButton}
                aria-expanded={showAllChanges}
                aria-controls={changesId}
                onClick={() => setShowAllChanges((current) => !current)}
              >
                {showAllChanges ? labels.showFewerChanges : labels.showMoreChanges(hidden)}
              </Button>
            )}
            {details.length > 0 && (
              <Button
                variant="link"
                size="sm"
                className={quietButton}
                aria-expanded={detailsOpen}
                aria-controls={detailsId}
                onClick={() => setDetailsOpen((current) => !current)}
              >
                {labels.details}
                <ChevronDownIcon
                  aria-hidden="true"
                  className={cn(
                    "size-3 motion-safe:[transition:transform_var(--hui-duration-fast)_var(--hui-ease-out)]",
                    detailsOpen && "rotate-180"
                  )}
                />
              </Button>
            )}
          </div>
        )}

        {details.length > 0 && (
          <dl
            id={detailsId}
            hidden={!detailsOpen}
            data-slot="audit-log-details"
            className={cn(
              "m-0 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-[var(--hui-space-5)] gap-y-[var(--hui-space-2)] rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-base-secondary)] px-[var(--hui-space-4)] py-[var(--hui-space-3)]",
              metaText
            )}
          >
            <dt className="text-[var(--hui-color-foreground-base-secondary)]">{labels.time}</dt>
            <dd className="m-0 tabular-nums">{absolute}</dd>
            {details.map((detail) => (
              <React.Fragment key={detail.label}>
                <dt className="text-[var(--hui-color-foreground-base-secondary)]">
                  {detail.label}
                </dt>
                <dd className={cn("m-0 min-w-0 break-all", detail.mono && "font-mono")}>
                  {detail.value}
                </dd>
              </React.Fragment>
            ))}
          </dl>
        )}
      </div>
    </li>
  )
}

function DisplayValue({ change, value }: { change: AuditLogValueChange; value: unknown }) {
  const { labels, renderValue } = useAuditLog()
  if (value === null || value === undefined || value === "") {
    return (
      <span className="text-[var(--hui-color-foreground-base-secondary)] italic">
        {labels.notSet}
      </span>
    )
  }
  if (change.render) return <>{change.render(value)}</>
  if (renderValue) return <>{renderValue(value, change)}</>
  if (typeof value === "boolean") return <>{value ? labels.enabled : labels.disabled}</>
  if (typeof value === "number") return <>{value.toLocaleString()}</>
  if (value instanceof Date) return <>{value.toLocaleDateString()}</>
  if (Array.isArray(value)) return <>{value.map(String).join(", ")}</>
  if (typeof value === "object") return <code className="break-all">{JSON.stringify(value)}</code>
  return <>{String(value)}</>
}

function ChangeLine({ change }: { change: AuditLogChange }) {
  return (
    <li
      data-slot="audit-log-change"
      className={cn(
        "col-span-2 grid min-w-0 grid-cols-subgrid items-baseline",
        metaText
      )}
    >
      <span className="min-w-0 break-words text-[var(--hui-color-foreground-base-secondary)]">
        {change.label}
      </span>
      {change.kind === "list" ? (
        <ListChangeValue change={change} />
      ) : (
        <ValueChange change={change} />
      )}
    </li>
  )
}

function ValueChange({ change }: { change: AuditLogValueChange }) {
  const { labels } = useAuditLog()
  const hadValue = !(change.before === null || change.before === undefined || change.before === "")
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-[var(--hui-space-2)] tabular-nums">
      <span className="sr-only">{labels.was} </span>
      <span
        data-slot="audit-log-before"
        className={cn(
          "min-w-0 break-words text-[var(--hui-color-foreground-base-secondary)]",
          hadValue && "line-through decoration-1"
        )}
      >
        <DisplayValue change={change} value={change.before} />
      </span>
      <span className="inline-flex min-w-0 items-center gap-x-[var(--hui-space-2)]">
        <ArrowRightIcon
          aria-hidden="true"
          className="size-3 shrink-0 text-[var(--hui-color-foreground-base-tertiary)] rtl:rotate-180"
        />
        <span className="sr-only">, {labels.now} </span>
        <span
          data-slot="audit-log-after"
          className="min-w-0 break-words text-[var(--hui-color-foreground-base-primary)]"
        >
          <DisplayValue change={change} value={change.after} />
        </span>
      </span>
    </span>
  )
}

const listTone = {
  added: { Icon: PlusIcon },
  removed: { Icon: MinusIcon },
}

function ListChangeValue({ change }: { change: AuditLogListChange }) {
  const { labels } = useAuditLog()
  const itemLabel = change.itemLabel as ((item: unknown) => React.ReactNode) | undefined
  const items = [
    ...(change.added ?? []).map((item) => ({ tone: "added" as const, item })),
    ...(change.removed ?? []).map((item) => ({ tone: "removed" as const, item })),
  ]
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-[var(--hui-space-4)] gap-y-[var(--hui-space-1)]">
      {items.map(({ tone, item }, index) => {
        const { Icon } = listTone[tone]
        return (
          <span
            key={index}
            data-change={tone}
            className="inline-flex min-w-0 items-baseline gap-[var(--hui-space-1)]"
          >
            <Icon aria-hidden="true" className="size-3 shrink-0 translate-y-[1px] self-center text-[var(--hui-color-foreground-base-secondary)]" />
            <span className="sr-only">{labels[tone]}: </span>
            <span
              className={cn(
                "min-w-0 break-words",
                tone === "removed"
                  ? "text-[var(--hui-color-foreground-base-secondary)] line-through"
                  : "text-[var(--hui-color-foreground-base-primary)]"
              )}
            >
              {itemLabel ? itemLabel(item) : String(item)}
            </span>
          </span>
        )
      })}
    </span>
  )
}

export { AuditLog }

export default AuditLog;
