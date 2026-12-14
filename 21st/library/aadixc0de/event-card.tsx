"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-event-card")) {
  const style = document.createElement("style")
  style.id = "chatcn-event-card"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type EventRsvp = "accepted" | "tentative" | "declined"

export interface EventAttendee {
  name: string
  email?: string
  avatar?: string
  /** Their reply. Missing means they have not answered. */
  status?: EventRsvp | "pending"
  organizer?: boolean
}

export type EventCardStatus = "confirmed" | "tentative" | "cancelled"

export interface EventConflict {
  title: string
  /** Display time of the other event: "14:30 to 15:00". */
  time?: string
}

type CalendarProvider = "google" | "outlook" | "ics"

/**
 * Calendar helpers for event cards: links that open a prefilled event in Google Calendar or
 * Outlook, and an RFC 5545 .ics file for everything else (Apple Calendar, Fastmail, Thunderbird).
 * Pure functions, no dependencies, safe on the server.
 */

interface CalendarEventInput {
  title: string
  /** ISO string, epoch ms or Date. */
  start: string | number | Date
  /** Defaults to one hour after `start` (or one day for all-day events). */
  end?: string | number | Date
  allDay?: boolean
  location?: string
  /** Plain text. A video link is appended to it when given. */
  description?: string
  videoUrl?: string
  /** Stable id so re-importing the file updates the event instead of duplicating it. */
  uid?: string
  organizer?: { name?: string; email: string }
}

/** Every string the card writes itself, for translation. Dates and times follow `locale`. */
export interface EventCardLabels {
  going: string
  accept: string
  maybe: string
  decline: string
  addToCalendar: string
  overlapsWith: string
  join: string
  /** Joins two times: "14:00 to 14:45". */
  to: string
  allDay: string
  guests: (total: number, going: number) => string
}

export interface EventCardProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  title?: string
  /** ISO string with offset, epoch ms or Date. */
  start?: string | number | Date
  end?: string | number | Date
  allDay?: boolean
  /** IANA zone the times are shown in, for example "Europe/Lisbon". Defaults to the viewer's. */
  timeZone?: string
  /** A second zone to show the same times in, for example the organizer's. */
  secondaryTimeZone?: string
  /** Name for the second zone: "Lisbon". Defaults to the zone's short name. */
  secondaryTimeZoneLabel?: string
  locale?: string
  /** Force a 12 or 24 hour clock. Defaults to the locale's. */
  hour12?: boolean
  location?: string
  /** Opens maps for `location`. */
  locationHref?: string
  videoUrl?: string
  /** "Google Meet", "Zoom". Shown on the join row. */
  videoLabel?: string
  description?: string
  /** The calendar it lands in: "Work". */
  calendar?: string
  attendees?: EventAttendee[]
  /** Avatars before the +N chip. Default 4. */
  maxAvatars?: number
  status?: EventCardStatus
  /** Controlled reply. */
  rsvp?: EventRsvp | null
  defaultRsvp?: EventRsvp | null
  /** Return a promise to show progress; a rejection rolls the reply back and shows an error. */
  onRsvpChange?: (rsvp: EventRsvp) => unknown | Promise<unknown>
  /** Other events in the same slot. Shows the amber overlap note. */
  conflicts?: EventConflict[]
  /** Show the Add to calendar menu. Default true. */
  addToCalendar?: boolean
  /** Runs before the default action. Return `false` to handle it yourself. */
  onAddToCalendar?: (provider: CalendarProvider, event: CalendarEventInput) => undefined | boolean
  onJoin?: () => void
  layout?: "full" | "compact"
  labels?: Partial<EventCardLabels>
  loading?: boolean
  error?: React.ReactNode
  onRetry?: () => void
  /** Shown when there is no event, for example a free slot search that found nothing. */
  empty?: React.ReactNode
}

const DEFAULT_LABELS: EventCardLabels = {
  going: "Going?",
  accept: "Accept",
  maybe: "Maybe",
  decline: "Decline",
  addToCalendar: "Add to calendar",
  overlapsWith: "Overlaps with",
  join: "Join",
  to: "to",
  allDay: "All day",
  guests: (total, going) =>
    `${total} ${total === 1 ? "guest" : "guests"}${going ? `, ${going} going` : ""}`,
}

interface EventTimes {
  tileMonth: string
  tileDay: string
  date: string
  time: string
  duration?: string
  zone?: string
  secondary?: string
}

/* -------------------------------------------------------------------------------------------------
 * Formatting
 * -----------------------------------------------------------------------------------------------*/

const toDate = (v: string | number | Date) => (v instanceof Date ? v : new Date(v))

function zoneName(date: Date, locale: string, timeZone?: string) {
  try {
    return new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "short" })
      .formatToParts(date)
      .find((p) => p.type === "timeZoneName")?.value
  } catch {
    return undefined
  }
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

function useEventTimes({
  start,
  end,
  allDay,
  timeZone,
  secondaryTimeZone,
  secondaryTimeZoneLabel,
  locale,
  hour12,
  to = "to",
  allDayLabel = "All day",
}: { to?: string; allDayLabel?: string } & Pick<
  EventCardProps,
  | "start"
  | "end"
  | "allDay"
  | "timeZone"
  | "secondaryTimeZone"
  | "secondaryTimeZoneLabel"
  | "locale"
  | "hour12"
>): EventTimes | null {
  return React.useMemo(() => {
    if (start === undefined) return null
    const s = toDate(start)
    if (Number.isNaN(s.getTime())) return null
    const e = end !== undefined ? toDate(end) : undefined
    const loc = locale ?? "en-US"
    const tz = { timeZone }
    const day = (d: Date) =>
      new Intl.DateTimeFormat(loc, {
        ...tz,
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(d)
    const clock = (d: Date, zone?: string) =>
      new Intl.DateTimeFormat(loc, {
        timeZone: zone ?? timeZone,
        hour: "numeric",
        minute: "2-digit",
        ...(hour12 !== undefined ? { hour12 } : {}),
      }).format(d)
    const sameDay = (a: Date, b: Date) =>
      new Intl.DateTimeFormat("en-CA", { ...tz, dateStyle: "short" }).format(a) ===
      new Intl.DateTimeFormat("en-CA", { ...tz, dateStyle: "short" }).format(b)

    const minutes = e ? Math.round((e.getTime() - s.getTime()) / 60_000) : undefined
    const multiDay = e ? !sameDay(s, allDay ? new Date(e.getTime() - 1) : e) : false
    let time: string
    if (allDay)
      time = multiDay && e ? `${allDayLabel}, ${to} ${day(new Date(e.getTime() - 1))}` : allDayLabel
    else if (e && multiDay) time = `${clock(s)} ${to} ${day(e)}, ${clock(e)}`
    else time = e ? `${clock(s)} ${to} ${clock(e)}` : clock(s)

    let secondary: string | undefined
    if (!allDay && secondaryTimeZone && secondaryTimeZone !== timeZone) {
      const label =
        secondaryTimeZoneLabel ?? zoneName(s, loc, secondaryTimeZone) ?? secondaryTimeZone
      const range = e
        ? `${clock(s, secondaryTimeZone)} ${to} ${clock(e, secondaryTimeZone)}`
        : clock(s, secondaryTimeZone)
      secondary = `${range} in ${label}`
    }

    return {
      tileMonth: new Intl.DateTimeFormat(loc, { ...tz, month: "short" }).format(s),
      tileDay: new Intl.DateTimeFormat(loc, { ...tz, day: "numeric" }).format(s),
      date: day(s),
      time,
      duration:
        !allDay && minutes !== undefined && minutes > 0 && !multiDay
          ? formatDuration(minutes)
          : undefined,
      zone: allDay ? undefined : zoneName(s, loc, timeZone),
      secondary,
    }
  }, [
    start,
    end,
    allDay,
    timeZone,
    secondaryTimeZone,
    secondaryTimeZoneLabel,
    locale,
    hour12,
    to,
    allDayLabel,
  ])
}

/* -------------------------------------------------------------------------------------------------
 * EventCard
 * -----------------------------------------------------------------------------------------------*/

const surface =
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex min-w-0 flex-col"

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
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode)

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

const iconNode2: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M11 4.75h2"}],
  ["path", {"d":"M18.98 4.92A3 3 0 0 1 21 7.75V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.75a3 3 0 0 1 2.02-2.83"}],
  ["path", {"d":"M8 2.5V7"}],
  ["path", {"d":"M16 2.5V7"}],
  ["path", {"d":"M6.25 10.25h11.5"}],
  ["path", {"d":"M9.25 15.5h5.5"}],
  ["path", {"d":"M12 12.75v5.5"}],
]

const CalendarPlusIcon: Icon = /* @__PURE__ */ createIcon("calendar-plus", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"m13.74 4.64 6.95 12.17a2 2 0 0 1-1.74 2.99H5.05a2 2 0 0 1-1.74-2.99l6.95-12.17a2 2 0 0 1 3.48 0"}],
  ["path", {"d":"M12 9.25V13"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const TriangleAlertIcon: Icon = /* @__PURE__ */ createIcon("triangle-alert", iconNode5)

/** A calendar leaf: the month above the day, so the date reads before the title. */
function DateTile({ month, day, compact }: { month: string; day: string; compact?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex shrink-0 flex-col items-center justify-center leading-none",
        compact ? "size-10 gap-0.5" : "size-12 gap-1",
      )}
    >
      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{month}</span>
      <span
        className={cn(
          "text-(color:--chatcn-fg) font-medium tabular-nums",
          compact ? "text-[0.9375rem]/[1.5rem] tracking-[-0.006em]" : "text-[1.125rem]/[1.625rem] tracking-[-0.015em]",
        )}
      >
        {day}
      </span>
    </span>
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M9.34 9.04a2.75 2.75 0 1 1 4.04 3.09L12 13.5"}],
  ["path", {"d":"M12 16.75h.01"}],
]

const CircleHelpIcon: Icon = /* @__PURE__ */ createIcon("circle-help", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode8)

const STATUS_ICON: Record<EventRsvp | "pending", React.ReactNode> = {
  accepted: <CheckIcon aria-hidden="true" className="text-(color:--chatcn-green) size-3.5" />,
  tentative: <CircleHelpIcon aria-hidden="true" className="text-(color:--chatcn-amber) size-3.5" />,
  declined: <XIcon aria-hidden="true" className="text-(color:--chatcn-red) size-3.5" />,
  pending: null,
}

const RSVP_WORDS: Record<EventRsvp | "pending", string> = {
  accepted: "Going",
  tentative: "Maybe",
  declined: "Not going",
  pending: "No reply yet",
}

const iconNode9: IconNode = [
  ["path", {"d":"M5.5 6H12a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H5.5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3"}],
  ["path", {"d":"m18.42 9.95 1.1-.79a1.25 1.25 0 0 1 1.98 1.02v3.64a1.25 1.25 0 0 1-1.98 1.02l-1.1-.79a1 1 0 0 1-.42-.81v-2.48a1 1 0 0 1 .42-.81"}],
]

const VideoIcon: Icon = /* @__PURE__ */ createIcon("video", iconNode9)

const toDate2 = (value: string | number | Date) => (value instanceof Date ? value : new Date(value))

const HOUR = 3_600_000

const DAY = 24 * HOUR

function range(event: CalendarEventInput) {
  const start = toDate2(event.start)
  const end = event.end
    ? toDate2(event.end)
    : new Date(start.getTime() + (event.allDay ? DAY : HOUR))
  return { start, end }
}

const pad = (n: number) => String(n).padStart(2, "0")

/** 20261106T140000Z, the UTC form every provider accepts. */
function utcStamp(d: Date) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
}

/** A short stable hash so the default UID does not change between downloads. */
function hash(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (Math.imul(31, h) + value.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

/** 20261106, for all-day events. Uses the UTC date so a midnight ISO string stays on its day. */
function dateStamp(d: Date) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`
}

/** Escapes text values per RFC 5545 section 3.3.11. */
function escapeText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n")
}

function details(event: CalendarEventInput) {
  return [event.description, event.videoUrl ? `Join: ${event.videoUrl}` : undefined]
    .filter(Boolean)
    .join("\n\n")
}

/** Folds content lines at 75 octets, continuing with a leading space (RFC 5545 section 3.1). */
function fold(line: string) {
  const bytes = new TextEncoder()
  if (bytes.encode(line).length <= 75) return line
  const parts: string[] = []
  let current = ""
  for (const char of line) {
    const limit = parts.length === 0 ? 75 : 74
    if (bytes.encode(current + char).length > limit) {
      parts.push(current)
      current = char
    } else {
      current += char
    }
  }
  parts.push(current)
  return parts.join("\r\n ")
}

/** A single-event VCALENDAR document. Times are written in UTC, so no VTIMEZONE is needed. */
function buildIcs(event: CalendarEventInput, now: Date = new Date()) {
  const { start, end } = range(event)
  const uid = event.uid ?? `${utcStamp(start)}-${hash(event.title)}@chatcn`
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//chatcn//event-card//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${utcStamp(now)}`,
    event.allDay ? `DTSTART;VALUE=DATE:${dateStamp(start)}` : `DTSTART:${utcStamp(start)}`,
    event.allDay ? `DTEND;VALUE=DATE:${dateStamp(end)}` : `DTEND:${utcStamp(end)}`,
    `SUMMARY:${escapeText(event.title)}`,
  ]
  const body = details(event)
  if (body) lines.push(`DESCRIPTION:${escapeText(body)}`)
  if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`)
  if (event.videoUrl) lines.push(`URL:${event.videoUrl}`)
  if (event.organizer) {
    const cn = event.organizer.name ? `;CN=${escapeText(event.organizer.name)}` : ""
    lines.push(`ORGANIZER${cn}:mailto:${event.organizer.email}`)
  }
  lines.push("END:VEVENT", "END:VCALENDAR")
  return `${lines.map(fold).join("\r\n")}\r\n`
}

/** A file name that survives every OS: "design-review-2026-11-06.ics". */
function icsFileName(event: CalendarEventInput) {
  const slug =
    event.title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "event"
  return `${slug}-${range(event).start.toISOString().slice(0, 10)}.ics`
}

/** Browser only: saves the .ics file through a temporary object URL. */
function downloadIcs(event: CalendarEventInput) {
  const blob = new Blob([buildIcs(event)], { type: "text/calendar;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = icsFileName(event)
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Opens Google Calendar's new event screen with every field filled in. */
function googleCalendarUrl(event: CalendarEventInput) {
  const { start, end } = range(event)
  const dates = event.allDay
    ? `${dateStamp(start)}/${dateStamp(end)}`
    : `${utcStamp(start)}/${utcStamp(end)}`
  const params = new URLSearchParams({ action: "TEMPLATE", text: event.title, dates })
  const body = details(event)
  if (body) params.set("details", body)
  if (event.location) params.set("location", event.location)
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/** Opens Outlook on the web (personal and work accounts share this deep link). */
function outlookCalendarUrl(event: CalendarEventInput) {
  const { start, end } = range(event)
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: event.title,
    startdt: event.allDay ? start.toISOString().slice(0, 10) : start.toISOString(),
    enddt: event.allDay ? end.toISOString().slice(0, 10) : end.toISOString(),
  })
  if (event.allDay) params.set("allday", "true")
  const body = details(event)
  if (body) params.set("body", body)
  if (event.location) params.set("location", event.location)
  return `https://outlook.live.com/calendar/0/action/compose?${params.toString()}`
}

/* -------------------------------------------------------------------------------------------------
 * Root and trigger
 * -----------------------------------------------------------------------------------------------*/

/** Root. Controlled with `open` and `onOpenChange`, or uncontrolled. Modal by default. */
function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
}

/** The button that opens the menu. Pass `render={<Button />}` to use your own element. */
function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

const iconNode10: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode10)

/* -------------------------------------------------------------------------------------------------
 * Content
 * -----------------------------------------------------------------------------------------------*/

interface MenuContentProps extends MenuPrimitive.Popup.Props {
  /** Default `bottom`. Flips when there is no room. */
  side?: MenuPrimitive.Positioner.Props["side"]
  /** Default `start`, so the menu lines up with the trigger's leading edge. */
  align?: MenuPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
  container?: MenuPrimitive.Portal.Props["container"]
}

/** Surface shared by popovers and menus: 12 px radius, surface fill, medium shadow. */
const popupSurface = cn(
  "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) outline-none",
  "max-h-(--available-height) max-w-(--available-width)",
  // Shadows vanish in forced colors; keep an edge.
  "forced-colors:outline-1 forced-colors:outline-solid",
)

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Enter: opacity, scale from 0.96 and 4 px of travel away from the trigger, 180 ms ease-(--chatcn-ease-out),
 * growing out of the trigger through `--transform-origin`. Exit: 140 ms to scale 0.98, no travel.
 * Opened or dismissed with the keyboard, Base UI sets `data-instant` and nothing animates.
 * Reduced motion keeps the fade and drops scale and travel.
 * -----------------------------------------------------------------------------------------------*/

const popupMotion = cn(
  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale,translate] duration-180",
  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
  "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1",
  "data-[side=left]:data-[starting-style]:translate-x-1 data-[side=right]:data-[starting-style]:-translate-x-1",
  "data-[side=inline-end]:data-[starting-style]:-translate-x-1 data-[side=inline-start]:data-[starting-style]:translate-x-1",
  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
  "data-[instant]:transition-none",
  "motion-reduce:translate-none! motion-reduce:scale-none!",
)

/** The floating list. Portalled, positioned and at least as wide as its trigger. */
function MenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  container,
  className,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            popupSurface,
            popupMotion,
            "chatcn-scroll min-w-[max(11rem,var(--anchor-width))] overflow-y-auto p-1",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Items
 * -----------------------------------------------------------------------------------------------*/

interface MenuItemProps extends MenuPrimitive.Item.Props {
  /** Indent the label to line up with items that have an icon. */
  inset?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Geometry: a 12 px container with 4 px padding holds 8 px items, so the radii stay concentric.
 * Highlight is instant: menus are used too often for an animated hover.
 * -----------------------------------------------------------------------------------------------*/

const item = cn(
  "group/menu-item rounded-(--chatcn-radius-md) relative flex min-h-8 w-full cursor-default items-center gap-2 px-2 py-1.5",
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) text-start outline-none select-none",
  "data-[highlighted]:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill)",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&>svg]:text-(color:--chatcn-fg-subtle) data-[highlighted]:[&>svg]:text-(color:--chatcn-fg) [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  "pointer-coarse:min-h-11",
)

/** An action. Put an icon first and a `MenuShortcut` last; both are styled for you. */
function MenuItem({ className, inset, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      className={cn(item, inset && "ps-8", className)}
      {...props}
    />
  )
}

const iconNode11: IconNode = [
  ["path", {"d":"M10.5 6.5h-4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4"}],
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m10.5 13.5 6.46-6.46"}],
]

const ExternalLinkIcon: Icon = /* @__PURE__ */ createIcon("external-link", iconNode11)

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn("bg-(color:--chatcn-border) -mx-1 my-1 h-px", className)}
      {...props}
    />
  )
}

const iconNode12: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m7.5 10.5 3.09 3.09a2 2 0 0 0 2.82 0l3.09-3.09"}],
  ["path", {"d":"M12 3.5v7"}],
]

const DownloadIcon: Icon = /* @__PURE__ */ createIcon("download", iconNode12)

function AddToCalendar({
  event,
  onAddToCalendar,
  iconOnly,
  label,
}: {
  label: string
  event: CalendarEventInput
  onAddToCalendar?: EventCardProps["onAddToCalendar"]
  iconOnly?: boolean
}) {
  const run = (provider: CalendarProvider) => {
    if (onAddToCalendar?.(provider, event) === false) return
    if (provider === "ics") downloadIcs(event)
    else
      window.open(
        provider === "google" ? googleCalendarUrl(event) : outlookCalendarUrl(event),
        "_blank",
        "noopener,noreferrer",
      )
  }
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            size={iconOnly ? "icon-sm" : "sm"}
            variant={iconOnly ? "ghost" : "outline"}
            aria-label={label}
            className="data-[popup-open]:bg-(color:--chatcn-fill-hover) pointer-coarse:h-11"
          />
        }
      >
        <CalendarPlusIcon />
        {iconOnly ? null : (
          <>
            <span aria-hidden="true" className="hidden @[30rem]:inline">
              {label}
            </span>
            <ChevronDownIcon className="text-(color:--chatcn-fg-subtle) -me-0.5" />
          </>
        )}
      </MenuTrigger>
      <MenuContent align="end" className="min-w-52">
        <MenuItem onClick={() => run("google")}>
          <ExternalLinkIcon />
          Google Calendar
        </MenuItem>
        <MenuItem onClick={() => run("outlook")}>
          <ExternalLinkIcon />
          Outlook
        </MenuItem>
        <MenuSeparator />
        <MenuItem onClick={() => run("ics")}>
          <DownloadIcon />
          Download .ics file
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-h-7 items-center gap-3">
      <span
        aria-hidden="true"
        className="text-(color:--chatcn-fg-subtle) grid w-12 shrink-0 place-items-center [&_svg]:size-4"
      >
        {icon}
      </span>
      <div className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) group-data-[cancelled]/where:text-(color:--chatcn-fg-subtle) flex min-w-0 flex-1 items-center gap-2">
        {children}
      </div>
    </div>
  )
}

const iconNode13: IconNode = [
  ["path", {"d":"M6.23 14.54a7.5 7.5 0 1 1 11.54 0l-3.85 4.64a2.5 2.5 0 0 1-3.84 0z"}],
  ["path", {"d":"M9.25 9.75a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
]

const MapPinIcon: Icon = /* @__PURE__ */ createIcon("map-pin", iconNode13)

const iconNode14: IconNode = [
  ["path", {"d":"M13 7.75a4 4 0 1 1-8 0 4 4 0 1 1 8 0"}],
  ["path", {"d":"M2.5 21v-1.5a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4V21"}],
  ["path", {"d":"M15.52 3.76a3.5 3.5 0 0 1 3.73 3.49 3.5 3.5 0 0 1-3.21 3.49"}],
  ["path", {"d":"M21.25 21v-3.75a3.75 3.75 0 0 0-3.75-3.75"}],
]

const UsersIcon: Icon = /* @__PURE__ */ createIcon("users", iconNode14)

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

/**
 * Root. Controlled with `open` and `onOpenChange`, or uncontrolled with `defaultOpen`.
 * Not modal by default: the page stays scrollable and clickable.
 */
function Popover(props: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root {...props} />
}

/** The button that toggles the popover. Pass `render={<Button />}` to use your own element. */
function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (
    (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")
  ).toUpperCase()
}

function Avatar({ person, className }: { person: EventAttendee; className?: string }) {
  return (
    <span
      className={cn(
        "bg-(color:--chatcn-gray-200) text-(color:--chatcn-fg-muted) ring-(color:--chatcn-card) relative grid size-6 shrink-0 place-items-center overflow-hidden rounded-full font-medium ring-2",
        // 10 px initials keep two letters clear of the next avatar's ring in an overlapped stack.
        "text-[10px] leading-none",
        className,
      )}
    >
      {person.avatar ? (
        <img src={person.avatar} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        initials(person.name)
      )}
    </span>
  )
}

interface PopoverContentProps extends PopoverPrimitive.Popup.Props {
  /** Side of the trigger to open on. Flips when there is no room. Default `bottom`. */
  side?: PopoverPrimitive.Positioner.Props["side"]
  /** Alignment along that side. Default `center`. */
  align?: PopoverPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: PopoverPrimitive.Positioner.Props["alignOffset"]
  /** Element to position against instead of the trigger. */
  anchor?: PopoverPrimitive.Positioner.Props["anchor"]
  /** Portal container. Defaults to `document.body`. */
  container?: PopoverPrimitive.Portal.Props["container"]
}

/**
 * The floating panel. Portalled and positioned for you. Padding defaults to 4 px, the right inset
 * for lists; pass `className="p-3"` for text content.
 */
function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = 6,
  alignOffset = 0,
  anchor,
  container,
  className,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            popupSurface,
            popupMotion,
            "text-[0.875rem]/[1.25rem] tracking-[-0.003em] chatcn-scroll overflow-auto p-1",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

/** Labels the popover for assistive tech. */
function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium", className)}
      {...props}
    />
  )
}

function Attendees({
  attendees,
  max,
  guests,
}: {
  attendees: EventAttendee[]
  max: number
  guests: EventCardLabels["guests"]
}) {
  const shown = attendees.slice(0, max)
  const extra = attendees.length - shown.length
  const accepted = attendees.filter((a) => a.status === "accepted").length
  const summary = guests(attendees.length, accepted)
  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-sm) -mx-1 flex min-w-0 items-center gap-2 px-1 py-0.5 text-start",
          "hover:bg-(color:--chatcn-fill-hover) ease-(--chatcn-ease-standard) transition-colors duration-150",
        )}
      >
        <span className="flex shrink-0 items-center ps-1" aria-hidden="true">
          {shown.map((a) => (
            <Avatar key={a.email ?? a.name} person={a} className="-ms-1" />
          ))}
          {extra > 0 ? (
            <span className="bg-(color:--chatcn-gray-200) text-(color:--chatcn-fg-muted) ring-(color:--chatcn-card) text-[0.75rem]/[1rem] -ms-1 grid h-6 min-w-6 place-items-center rounded-full px-1 font-medium tabular-nums ring-2">
              +{extra}
            </span>
          ) : null}
        </span>
        <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) truncate tabular-nums">{summary}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-1">
        <PopoverTitle className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-2 pt-1.5 pb-1 font-normal">
          {summary}
        </PopoverTitle>
        <ul className="flex flex-col">
          {attendees.map((a) => (
            <li
              key={a.email ?? a.name}
              className="rounded-(--chatcn-radius-md) flex min-h-9 items-center gap-2.5 px-2 py-1.5"
            >
              <Avatar person={a} className="ring-0" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) truncate">
                  {a.name}
                  {a.organizer ? <span className="text-(color:--chatcn-fg-subtle)"> · Organizer</span> : null}
                </span>
                {a.email ? (
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">{a.email}</span>
                ) : null}
              </span>
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 items-center gap-1">
                {STATUS_ICON[a.status ?? "pending"]}
                {RSVP_WORDS[a.status ?? "pending"]}
              </span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Pieces
 * -----------------------------------------------------------------------------------------------*/

const RSVP: {
  value: EventRsvp
  label: "accept" | "maybe" | "decline"
  icon: typeof CheckIcon
  tint: string
}[] = [
  { value: "accepted", label: "accept", icon: CheckIcon, tint: "text-(color:--chatcn-green)" },
  { value: "tentative", label: "maybe", icon: CircleHelpIcon, tint: "text-(color:--chatcn-amber)" },
  { value: "declined", label: "decline", icon: XIcon, tint: "text-(color:--chatcn-red)" },
]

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

/**
 * A calendar event from a tool result: when (in the viewer's zone, with an optional second one),
 * where, who, and a reply. Replies are optimistic and roll back if the call fails. Add to calendar
 * opens Google Calendar or Outlook prefilled, or downloads an .ics file built on the client.
 */
export function EventCard({
  title,
  start,
  end,
  allDay = false,
  timeZone,
  secondaryTimeZone,
  secondaryTimeZoneLabel,
  locale = "en-US",
  hour12,
  location,
  locationHref,
  videoUrl,
  videoLabel = "Video call",
  description,
  calendar,
  attendees,
  maxAvatars = 4,
  status = "confirmed",
  rsvp: rsvpProp,
  defaultRsvp = null,
  onRsvpChange,
  conflicts,
  addToCalendar = true,
  onAddToCalendar,
  onJoin,
  layout = "full",
  labels: labelsProp,
  loading = false,
  error,
  onRetry,
  empty,
  className,
  ...props
}: EventCardProps) {
  const [rsvpState, setRsvpState] = React.useState<EventRsvp | null>(defaultRsvp)
  const [pending, setPending] = React.useState<EventRsvp | null>(null)
  const [rsvpError, setRsvpError] = React.useState<string | null>(null)
  const rsvp = pending ?? (rsvpProp !== undefined ? rsvpProp : rsvpState)
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const times = useEventTimes({
    to: labels.to,
    allDayLabel: labels.allDay,
    start,
    end,
    allDay,
    timeZone,
    secondaryTimeZone,
    secondaryTimeZoneLabel,
    locale,
    hour12,
  })
  const compact = layout === "compact"
  const cancelled = status === "cancelled"
  const people = (attendees ?? []).filter((a) => a?.name)
  const overlaps = (conflicts ?? []).filter((c) => c?.title)

  const reply = async (next: EventRsvp) => {
    if (next === rsvp || pending) return
    const previous = rsvp
    setRsvpError(null)
    setRsvpState(next)
    const result = onRsvpChange?.(next)
    if (!(result instanceof Promise)) return
    setPending(next)
    try {
      await result
    } catch {
      setRsvpState(previous)
      setRsvpError("Your reply was not sent. Check your connection, then choose again.")
    } finally {
      setPending(null)
    }
  }

  if (error) {
    return (
      <div
        data-slot="event-card"
        data-event-state="error"
        role="alert"
        className={cn(surface, "gap-2 p-4", className)}
        {...props}
      >
        <div className="flex items-center gap-2">
          <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-4 shrink-0" />
          <span className="font-medium">Event unavailable</span>
        </div>
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) ps-6 text-pretty">{error}</p>
        {onRetry ? (
          <Button size="sm" variant="outline" className="ms-6 self-start" onClick={onRetry}>
            <RotateCcwIcon />
            Try again
          </Button>
        ) : null}
      </div>
    )
  }

  if (loading) {
    return (
      <div
        data-slot="event-card"
        data-event-state="loading"
        aria-busy="true"
        className={cn(surface, className)}
        {...props}
      >
        <span className="sr-only">Loading event</span>
        <div aria-hidden="true" className={cn("flex items-center gap-3", compact ? "p-3" : "p-4")}>
          <span
            className={cn(
              "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) shrink-0",
              compact ? "size-10" : "size-12",
            )}
          />
          <span className="flex flex-1 flex-col gap-2">
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3.5 w-2/5" />
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-3/5" />
          </span>
        </div>
        {compact ? null : (
          <>
            <div aria-hidden="true" className="flex flex-col gap-3 px-4 pb-4">
              {["w-1/2", "w-1/3", "w-2/5"].map((w) => (
                <span key={w} className="flex items-center gap-3">
                  <span className="grid w-12 place-items-center">
                    <span className="bg-(color:--chatcn-fill) size-4 rounded-full" />
                  </span>
                  <span className={cn("bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3", w)} />
                </span>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="border-(color:--chatcn-border) flex items-center justify-between border-t px-4 py-3"
            >
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) h-8 w-56" />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-sm) h-7 w-32" />
            </div>
          </>
        )}
      </div>
    )
  }

  if (!title || !times) {
    return (
      <div
        data-slot="event-card"
        data-event-state="empty"
        className={cn(surface, "flex-row items-start gap-3 p-4", className)}
        {...props}
      >
        <CalendarPlusIcon
          aria-hidden="true"
          className="text-(color:--chatcn-fg-subtle) mt-0.5 size-4 shrink-0"
        />
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">No event found</span>
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
            {empty ?? "Nothing matched that time. Ask for a different day or a wider window."}
          </span>
        </div>
      </div>
    )
  }

  const calendarEvent: CalendarEventInput = {
    title,
    start: start as string | number | Date,
    end,
    allDay,
    location,
    description,
    videoUrl,
  }
  const organizer = people.find((a) => a.organizer)

  const statusLabel = cancelled ? (
    <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-red) flex shrink-0 items-center gap-1">
      <BanIcon aria-hidden="true" className="size-3.5" />
      Cancelled
    </span>
  ) : status === "tentative" ? (
    <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0">Tentative</span>
  ) : null

  const overlapNote =
    overlaps.length > 0 && !cancelled ? (
      <p
        className={cn(
          "text-[0.8125rem]/[1.25rem] bg-(color:--chatcn-amber-bg) text-(color:--chatcn-amber) rounded-(--chatcn-radius-md) flex items-start gap-2 px-2.5 py-2",
        )}
      >
        <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        <span className="min-w-0 text-pretty">
          {labels.overlapsWith} <span className="font-medium">{overlaps[0]?.title}</span>
          {overlaps[0]?.time ? <span className="tabular-nums">, {overlaps[0].time}</span> : null}
          {overlaps.length > 1 ? ` and ${overlaps.length - 1} more` : null}
        </span>
      </p>
    ) : null

  const timeLine = (
    <span className="tabular-nums">
      {times.date}
      <span aria-hidden="true"> · </span>
      <span className="sr-only">, </span>
      {times.time}
      {times.duration ? (
        // A duration never splits across lines ("45" on one line, "min" on the next).
        <span className="text-(color:--chatcn-fg-subtle) whitespace-nowrap"> ({times.duration})</span>
      ) : null}
      {times.zone ? <span className="text-(color:--chatcn-fg-subtle)"> {times.zone}</span> : null}
    </span>
  )

  if (compact) {
    return (
      <div
        data-slot="event-card"
        data-event-state={cancelled ? "cancelled" : "ready"}
        data-layout="compact"
        className={cn(surface, "flex-row items-center gap-3 p-3", className)}
        {...props}
      >
        <DateTile month={times.tileMonth} day={times.tileDay} compact />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span
              className={cn("min-w-0 truncate font-medium", cancelled && "text-(color:--chatcn-fg-muted)")}
            >
              {title}
            </span>
            {overlaps.length > 0 && !cancelled ? (
              <span className="text-(color:--chatcn-amber) flex shrink-0 items-center gap-1">
                <TriangleAlertIcon aria-hidden="true" className="size-3.5" />
                <span className="text-[0.75rem]/[1rem]">Overlap</span>
              </span>
            ) : null}
            {statusLabel}
          </span>
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) truncate">
            {timeLine}
            {location ? (
              <span className="text-(color:--chatcn-fg-subtle)">
                <span aria-hidden="true"> · </span>
                {location}
              </span>
            ) : null}
          </span>
        </div>
        {rsvp && !cancelled ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hidden shrink-0 items-center gap-1 sm:flex">
            {STATUS_ICON[rsvp]}
            {RSVP_WORDS[rsvp]}
          </span>
        ) : null}
        {videoUrl && !cancelled ? (
          <a
            href={videoUrl}
            target="_blank"
            rel="noreferrer"
            onClick={onJoin}
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) bg-(color:--chatcn-fill) hover:bg-(color:--chatcn-fill-hover) inline-flex h-7 shrink-0 items-center gap-1.5 px-2.5 font-medium",
              "ease-(--chatcn-ease-standard) transition-[background-color,scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100 pointer-coarse:h-11",
            )}
          >
            <VideoIcon aria-hidden="true" className="size-3.5" />
            {labels.join}
          </a>
        ) : null}
        {addToCalendar && !cancelled ? (
          <AddToCalendar
            event={calendarEvent}
            onAddToCalendar={onAddToCalendar}
            label={labels.addToCalendar}
            iconOnly
          />
        ) : null}
      </div>
    )
  }

  return (
    <div
      data-slot="event-card"
      data-event-state={cancelled ? "cancelled" : "ready"}
      data-layout="full"
      className={cn(surface, className)}
      {...props}
    >
      {/* When */}
      <div className="flex items-start gap-3 p-4 pb-3">
        <DateTile month={times.tileMonth} day={times.tileDay} />
        <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
          <div className="flex items-start justify-between gap-3">
            <h3
              className={cn(
                "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] font-medium tracking-tight text-balance",
                cancelled && "text-(color:--chatcn-fg-muted)",
              )}
            >
              {title}
            </h3>
            {statusLabel}
          </div>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted)">{timeLine}</p>
          {times.secondary ? (
            <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">{times.secondary}</p>
          ) : null}
        </div>
      </div>

      {/* Where and who */}
      {location || videoUrl || people.length || calendar || description || overlapNote ? (
        // Cancelled steps the text down the gray ramp and fades only pictures, so every line
        // stays readable.
        <div
          data-cancelled={cancelled ? "" : undefined}
          className={cn(
            "group/where flex flex-col gap-1 px-4 pb-3",
            cancelled && "[&_img]:opacity-60",
          )}
        >
          {videoUrl ? (
            <Row icon={<VideoIcon />}>
              <span className="min-w-0 truncate">
                {videoLabel}
                <span className="text-(color:--chatcn-fg-subtle)">
                  <span aria-hidden="true"> · </span>
                  {videoUrl.replace(/^https?:\/\//, "")}
                </span>
              </span>
              <a
                href={videoUrl}
                target="_blank"
                rel="noreferrer"
                onClick={onJoin}
                tabIndex={cancelled ? -1 : undefined}
                aria-disabled={cancelled || undefined}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] text-(color:--chatcn-fg) bg-(color:--chatcn-fill) hover:bg-(color:--chatcn-fill-hover) ms-auto inline-flex h-6 shrink-0 items-center px-2 font-medium",
                  "ease-(--chatcn-ease-standard) transition-[background-color,scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100 pointer-coarse:h-11",
                  cancelled && "pointer-events-none",
                )}
              >
                {labels.join}
              </a>
            </Row>
          ) : null}
          {location ? (
            <Row icon={<MapPinIcon />}>
              {locationHref ? (
                <a
                  href={locationHref}
                  target="_blank"
                  rel="noreferrer"
                  className="chatcn-focus hover:text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) line-clamp-2 text-pretty underline-offset-2 hover:underline"
                >
                  {location}
                </a>
              ) : (
                <span className="line-clamp-2 text-pretty">{location}</span>
              )}
            </Row>
          ) : null}
          {people.length ? (
            <Row icon={<UsersIcon />}>
              <Attendees attendees={people} max={maxAvatars} guests={labels.guests} />
            </Row>
          ) : null}
          {calendar ? (
            <Row icon={<span className="bg-(color:--chatcn-accent) size-2 rounded-[2px]" />}>
              <span className="truncate">
                {calendar}
                {organizer ? (
                  <span className="text-(color:--chatcn-fg-subtle)"> · Invited by {organizer.name}</span>
                ) : null}
              </span>
            </Row>
          ) : null}
          {description ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) ms-15 line-clamp-3 pt-1 text-pretty">
              {description}
            </p>
          ) : null}
          {overlapNote ? <div className="ms-15 pt-2">{overlapNote}</div> : null}
        </div>
      ) : null}

      {/* Reply */}
      {cancelled ? (
        <p className="border-(color:--chatcn-border) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) border-t px-4 py-3">
          {organizer ? `${organizer.name} cancelled this event.` : "This event was cancelled."}{" "}
          Nothing is needed from you.
        </p>
      ) : onRsvpChange || rsvpProp !== undefined || defaultRsvp || addToCalendar ? (
        <div className="border-(color:--chatcn-border) @container flex flex-wrap items-center gap-x-3 gap-y-2 border-t px-4 py-3">
          {onRsvpChange || rsvpProp !== undefined || defaultRsvp ? (
            // Narrow (a phone): the reply control fills the row and keeps the calendar button
            // beside it; the "Going?" prompt and the glyphs return once there is room.
            <div className="flex min-w-0 flex-1 items-center gap-3 @[26rem]:flex-none">
              <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) hidden @[26rem]:inline">
                {labels.going}
              </span>
              <ToggleGroup
                value={rsvp ? [rsvp] : []}
                onValueChange={(next) => {
                  const picked = next[0] as EventRsvp | undefined
                  if (picked) void reply(picked)
                }}
                aria-label="Your reply"
                className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex h-8 flex-1 items-center gap-0.5 p-0.5 @[26rem]:flex-none pointer-coarse:h-11"
              >
                {RSVP.map((option) => {
                  const Icon = option.icon
                  return (
                    <Toggle
                      key={option.value}
                      value={option.value}
                      disabled={pending !== null && pending !== option.value}
                      className={cn(
                        "group/rsvp chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] inline-flex h-full flex-1 items-center justify-center gap-1.5 px-2.5 font-medium @[26rem]:flex-none",
                        "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-standard) transition-[color,background-color,box-shadow] duration-150",
                        "hover:text-(color:--chatcn-fg) data-[pressed]:bg-(color:--chatcn-card) data-[pressed]:text-(color:--chatcn-fg) data-[pressed]:shadow-(--chatcn-shadow-xs)",
                        "disabled:opacity-50",
                      )}
                    >
                      {pending === option.value ? (
                        <Spinner className="size-3.5" />
                      ) : (
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            "hidden size-3.5 @[26rem]:block",
                            rsvp === option.value && option.tint,
                          )}
                        />
                      )}
                      {labels[option.label]}
                    </Toggle>
                  )
                })}
              </ToggleGroup>
            </div>
          ) : null}
          {addToCalendar ? (
            <div className="ms-auto">
              <AddToCalendar
                event={calendarEvent}
                onAddToCalendar={onAddToCalendar}
                label={labels.addToCalendar}
              />
            </div>
          ) : null}
          <span role="status" className="sr-only">
            {pending ? "Sending your reply" : rsvp ? `Replied ${RSVP_WORDS[rsvp]}` : ""}
          </span>
          {rsvpError ? (
            <p
              role="alert"
              className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-red) flex w-full items-start gap-1.5"
            >
              <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              {rsvpError}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default EventCard
