"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-flight-card")) {
  const style = document.createElement("style")
  style.id = "chatcn-flight-card"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface FlightPlace {
  /** IATA code: "LIS". */
  code: string
  city?: string
  /** Airport name for the details view: "Humberto Delgado". */
  airport?: string
  terminal?: string
  /** Local time at the airport, already formatted: "07:15". */
  time: string
  /** Days after the leg's first departure: 1 shows "+1". */
  dayOffset?: number
}

export interface FlightStop {
  code: string
  city?: string
  /** Layover in minutes. */
  duration: number
  overnight?: boolean
  /** The connection changes airport, for example LHR to LGW. */
  airportChange?: boolean
}

export interface FlightSegment {
  flightNumber: string
  /** Operating carrier when it differs from the leg's. */
  carrier?: string
  aircraft?: string
  from: FlightPlace
  to: FlightPlace
  /** Minutes in the air. */
  duration: number
}

export interface FlightLeg {
  /** "Outbound", "Return". */
  label?: string
  /** "Thu, Nov 12". */
  date?: string
  carrier: string
  /** The carrier's mark. User supplied: the kit ships no airline logos. */
  logo?: React.ReactNode
  departure: FlightPlace
  arrival: FlightPlace
  /** Door to door minutes, layovers included. */
  duration: number
  stops?: FlightStop[]
  /** Each flight with its layovers between, for the details view. */
  segments?: FlightSegment[]
}

export interface FlightBaggage {
  /** Cabin bags included. */
  carryOn?: number
  /** Checked bags included. */
  checked?: number
}

function duration(minutes: number, labels: FlightCardLabels) {
  const m = Math.round(minutes)
  return labels.duration(Math.floor(m / 60), m % 60)
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/** Every word the card shows or announces. Pass any of them through `labels` to translate. */
export interface FlightCardLabels {
  /** "2 h 40 min" */
  duration: (hours: number, minutes: number) => string
  /** "2 hours 40 minutes", read by screen readers. */
  spokenDuration: (hours: number, minutes: number) => string
  nonstop: string
  stops: (count: number) => string
  airportChange: string
  overnight: string
  shortConnection: string
  layover: (duration: string, place: string) => string
  terminal: (terminal: string) => string
  /** The whole leg in one sentence for screen readers. */
  spokenLeg: (leg: {
    label?: string
    carrier: string
    from: string
    departs: string
    to: string
    arrives: string
    dayOffset?: number
    duration: string
    stops: string
  }) => string
  details: string
  toggleDetails: (open: boolean, leg?: string) => string
  checkedBags: (count: number) => string
  carryOnOnly: string
  noBags: string
  seatsLeft: (count: number) => string
  select: string
  selected: string
  unavailable: string
  retry: string
  loading: string
  noFlights: string
  noFlightsHint: string
}

export interface FlightCardProps extends Omit<React.ComponentProps<"div">, "children" | "onSelect"> {
  legs?: FlightLeg[]
  /** Total price in major units. */
  price?: number
  currency?: string
  locale?: string
  /** "Round trip, 1 adult". */
  priceNote?: string
  /** "Economy", "Premium economy", "Business". */
  cabin?: string
  /** Fare family: "Classic", "Basic". */
  fareName?: string
  baggage?: FlightBaggage
  /** Shows "3 seats left" in amber. */
  seatsLeft?: number
  /** "Cheapest", "Fastest". */
  badge?: string
  /** Layovers shorter than this are flagged as short connections. Default 60 minutes. */
  shortConnection?: number
  selected?: boolean
  onSelect?: () => void
  /** Specific verb: "Select flight", "Choose return". */
  selectLabel?: string
  layout?: "full" | "compact"
  loading?: boolean
  error?: React.ReactNode
  onRetry?: () => void
  empty?: React.ReactNode
  /** Translate or reword any text the card shows or announces. */
  labels?: Partial<FlightCardLabels>
}

const DEFAULT_LABELS: FlightCardLabels = {
  duration: (h, m) => (!h ? `${m} min` : m ? `${h} h ${m} min` : `${h} h`),
  spokenDuration: (h, m) =>
    [
      h ? `${h} ${h === 1 ? "hour" : "hours"}` : "",
      m ? `${m} ${m === 1 ? "minute" : "minutes"}` : "",
    ]
      .filter(Boolean)
      .join(" "),
  nonstop: "Nonstop",
  stops: (count) => `${count} ${count === 1 ? "stop" : "stops"}`,
  airportChange: "Change airports",
  overnight: "Overnight layover",
  shortConnection: "Short connection",
  layover: (time, place) => `${time} layover in ${place}`,
  terminal: (t) => `terminal ${t}`,
  spokenLeg: (l) =>
    `${l.label ? `${l.label}, ` : ""}${l.carrier}, departs ${l.from} ${l.departs}, arrives ${l.to} ${l.arrives}${l.dayOffset ? ` plus ${l.dayOffset} day` : ""}, ${l.duration}, ${l.stops}`,
  details: "Details",
  toggleDetails: (open, leg) =>
    `${open ? "Hide" : "Show"} details${leg ? ` for ${leg.toLowerCase()}` : ""}`,
  checkedBags: (count) => `${count} checked ${count === 1 ? "bag" : "bags"}`,
  carryOnOnly: "Carry-on only",
  noBags: "No bags included",
  seatsLeft: (count) => `${count} ${count === 1 ? "seat" : "seats"} left at this price`,
  select: "Select",
  selected: "Selected",
  unavailable: "Flight unavailable",
  retry: "Search again",
  loading: "Loading flight",
  noFlights: "No flights found",
  noFlightsHint: "Nothing flies on those dates. Try a day either side or a nearby airport.",
}

/* -------------------------------------------------------------------------------------------------
 * FlightCard
 * -----------------------------------------------------------------------------------------------*/

const surface =
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex min-w-0 flex-col"

/** When an icon draws itself. */
type IconDraw = "hover" | "parent" | "mount"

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
  /**
   * Draw the icon stroke by stroke (needs `chatcn-icons/draw.css` imported once, or the chatcn
   * theme, which carries the same rules). `"hover"`: when the icon is hovered or focused.
   * `"parent"` (or `true`): when the nearest `button`, `a`, `[role=button]` or
   * `[data-icon-trigger]` is. `"mount"`: once, when it appears. Reduced motion keeps the icon
   * still. Without the prop nothing is added.
   */
  draw?: boolean | IconDraw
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
      draw,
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
    const drawMode = draw === true ? "parent" : draw || undefined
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
        ...(drawMode ? { "data-draw": drawMode } : null),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) =>
        createElement(
          tag,
          drawMode
            ? // Path order is draw order: each path's index staggers it (draw.css caps it at 3).
              { key: i, ...attrs, pathLength: 1, style: { "--ci-i": i } as CSSProperties }
            : { key: i, ...attrs },
        ),
      ),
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
  ["path", {"d":"m18.48 7.42-.04.11a1 1 0 0 1-.24.39l-3.23 3.24a.75.75 0 0 0-.19.74l2.18 7.49a1 1 0 0 1-.25.98l-.14.14a1 1 0 0 1-1.54-.15l-3.23-4.78a.75.75 0 0 0-1.15-.11L8.6 17.52a.75.75 0 0 0-.18.74l.8 2.68a.75.75 0 0 1-.19.75l-.33.33a.75.75 0 0 1-1.11-.06l-2.42-2.98a1 1 0 0 0-.15-.15l-2.98-2.42a.75.75 0 0 1-.06-1.11l.33-.33a.75.75 0 0 1 .75-.19l2.68.8a.75.75 0 0 0 .74-.18l2.05-2.05a.75.75 0 0 0-.11-1.15L3.64 8.97a1 1 0 0 1-.15-1.54l.14-.14a1 1 0 0 1 .98-.25l7.49 2.18a.75.75 0 0 0 .74-.19l3.24-3.23a1 1 0 0 1 .39-.24l.11-.04a1.5 1.5 0 0 1 1.9 1.9"}],
]

const PlaneIcon: Icon = /* @__PURE__ */ createIcon("plane", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode4)

/** Spoken form: "2 hours 40 minutes". */
function spokenDuration(minutes: number, labels: FlightCardLabels) {
  const m = Math.round(minutes)
  return labels.spokenDuration(Math.floor(m / 60), m % 60)
}

function stopsSummary(stops: FlightStop[], labels: FlightCardLabels) {
  if (!stops.length) return labels.nonstop
  return `${labels.stops(stops.length)}, ${stops.map((s) => s.code).join(", ")}`
}

function Endpoint({
  place,
  align,
  compact,
}: {
  place: FlightPlace
  align: "start" | "end"
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col gap-0.5",
        // A shared width keeps the route lines of stacked legs the same length.
        !compact && "w-20 sm:w-28",
        align === "end" ? "items-end text-end" : "items-start",
      )}
    >
      <span
        className={cn(
          "text-(color:--chatcn-fg) leading-none font-medium tracking-tight tabular-nums",
          compact ? "text-[0.9375rem]/[1.5rem] tracking-[-0.006em]" : "text-[1.25rem]/[1.75rem] tracking-[-0.018em]",
        )}
      >
        {place.time}
        {place.dayOffset ? (
          <sup className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-0.5 font-normal">
            +{place.dayOffset}
            <span className="sr-only"> day{place.dayOffset > 1 ? "s" : ""}</span>
          </sup>
        ) : null}
      </span>
      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) max-w-full truncate">
        <span className="text-(color:--chatcn-fg-muted) font-medium">{place.code}</span>
        {place.city && !compact ? <span className="hidden sm:inline"> {place.city}</span> : null}
      </span>
    </div>
  )
}

function stopIssue(stop: FlightStop, short: number, labels: FlightCardLabels) {
  if (stop.airportChange) return labels.airportChange
  if (stop.overnight) return labels.overnight
  if (stop.duration < short) return labels.shortConnection
  return undefined
}

/* -------------------------------------------------------------------------------------------------
 * Route line
 * -----------------------------------------------------------------------------------------------*/

/**
 * The trip as a line: a solid square at each end (the kit's mark), a hollow square for every
 * stop, duration above and stops below. Mirrors itself in RTL through logical positioning.
 */
function RouteLine({
  leg,
  short,
  compact,
  labels,
}: {
  leg: FlightLeg
  short: number
  compact?: boolean
  labels: FlightCardLabels
}) {
  const stops = leg.stops ?? []
  const flagged = stops.some((s) => stopIssue(s, short, labels))
  return (
    <div
      className={cn("flex min-w-14 flex-1 flex-col items-center", compact ? "gap-1" : "gap-1.5")}
    >
      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">
        <bdi>{duration(leg.duration, labels)}</bdi>
      </span>
      <span aria-hidden="true" className="relative flex h-2 w-full items-center">
        <span className="bg-(color:--chatcn-border-strong) absolute inset-x-1 top-1/2 h-px -translate-y-1/2" />
        <span className="bg-(color:--chatcn-fg) relative size-1.5 shrink-0 rounded-[2px]" />
        {stops.map((s, i) => (
          <span
            key={`${s.code}-${i}`}
            className={cn(
              "bg-(color:--chatcn-card) absolute top-1/2 size-2 -translate-y-1/2 rounded-[2px] shadow-[inset_0_0_0_1.5px_currentColor] ltr:-translate-x-1/2 rtl:translate-x-1/2",
              stopIssue(s, short, labels) ? "text-(color:--chatcn-amber)" : "text-(color:--chatcn-fg-subtle)",
            )}
            style={{ insetInlineStart: `${((i + 1) / (stops.length + 1)) * 100}%` }}
          />
        ))}
        <span className="bg-(color:--chatcn-fg) relative ms-auto size-1.5 shrink-0 rounded-[2px]" />
      </span>
      <span
        className={cn(
          "text-[0.75rem]/[1rem] max-w-full truncate",
          flagged ? "text-(color:--chatcn-amber)" : "text-(color:--chatcn-fg-subtle)",
        )}
      >
        {compact && stops.length ? labels.stops(stops.length) : stopsSummary(stops, labels)}
      </span>
    </div>
  )
}

function CarrierMark({ leg }: { leg: FlightLeg }) {
  return leg.logo ? (
    <span
      aria-hidden="true"
      className="rounded-(--chatcn-radius-sm) grid size-5 shrink-0 place-items-center overflow-hidden [&>img]:size-full [&>img]:object-contain [&>svg]:size-full"
    >
      {leg.logo}
    </span>
  ) : null
}

const iconNode5: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * Details
 * -----------------------------------------------------------------------------------------------*/

function Node({ hollow }: { hollow?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative z-10 mt-[5px] size-2 shrink-0 rounded-[2px]",
        hollow
          ? "bg-(color:--chatcn-card) shadow-[inset_0_0_0_1.5px_var(--chatcn-fg-subtle)]"
          : "bg-(color:--chatcn-fg)",
      )}
    />
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"m13.74 4.64 6.95 12.17a2 2 0 0 1-1.74 2.99H5.05a2 2 0 0 1-1.74-2.99l6.95-12.17a2 2 0 0 1 3.48 0"}],
  ["path", {"d":"M12 9.25V13"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const TriangleAlertIcon: Icon = /* @__PURE__ */ createIcon("triangle-alert", iconNode6)

function LegDetails({
  leg,
  short,
  labels,
}: {
  leg: FlightLeg
  short: number
  labels: FlightCardLabels
}) {
  const segments = leg.segments ?? []
  const stops = leg.stops ?? []
  return (
    <ol className="flex flex-col">
      {segments.map((seg, i) => {
        const stop = stops[i]
        const issue = stop ? stopIssue(stop, short, labels) : undefined
        const last = i === segments.length - 1
        return (
          <React.Fragment key={`${seg.flightNumber}-${i}`}>
            <li className="relative flex flex-col">
              {/* Departure */}
              <div className="flex gap-3">
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) w-11 shrink-0 font-medium tabular-nums">
                  {seg.from.time}
                </span>
                <Node />
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0">
                  {seg.from.code}
                  <span className="text-(color:--chatcn-fg-subtle)">
                    {seg.from.airport
                      ? ` ${seg.from.airport}`
                      : seg.from.city
                        ? ` ${seg.from.city}`
                        : ""}
                    {seg.from.terminal ? `, ${labels.terminal(seg.from.terminal)}` : ""}
                  </span>
                </span>
              </div>
              {/* In the air */}
              <div className="flex gap-3">
                <span className="w-11 shrink-0" />
                <span aria-hidden="true" className="flex w-2 shrink-0 justify-center">
                  <span className="bg-(color:--chatcn-border-strong) w-px" />
                </span>
                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) py-2 tabular-nums">
                  {seg.carrier ?? leg.carrier} {seg.flightNumber}
                  {seg.aircraft ? ` · ${seg.aircraft}` : ""} · {duration(seg.duration, labels)}
                </span>
              </div>
              {/* Arrival */}
              <div className="flex gap-3">
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) w-11 shrink-0 font-medium tabular-nums">
                  {seg.to.time}
                  {seg.to.dayOffset ? (
                    <sup className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-0.5 font-normal">
                      +{seg.to.dayOffset}
                    </sup>
                  ) : null}
                </span>
                <Node />
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0">
                  {seg.to.code}
                  <span className="text-(color:--chatcn-fg-subtle)">
                    {seg.to.airport ? ` ${seg.to.airport}` : seg.to.city ? ` ${seg.to.city}` : ""}
                    {seg.to.terminal ? `, ${labels.terminal(seg.to.terminal)}` : ""}
                  </span>
                </span>
              </div>
            </li>
            {stop && !last ? (
              <li className="flex gap-3">
                <span className="w-11 shrink-0" />
                <span aria-hidden="true" className="flex w-2 shrink-0 justify-center">
                  <span className="border-(color:--chatcn-border-strong) w-0 border-s border-dashed" />
                </span>
                <span
                  className={cn(
                    "text-[0.75rem]/[1rem] flex items-center gap-1.5 py-2.5",
                    issue ? "text-(color:--chatcn-amber)" : "text-(color:--chatcn-fg-subtle)",
                  )}
                >
                  {issue ? (
                    <TriangleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
                  ) : null}
                  <span className="tabular-nums">
                    {labels.layover(duration(stop.duration, labels), stop.city ?? stop.code)}
                    {issue ? `, ${issue.toLowerCase()}` : ""}
                  </span>
                </span>
              </li>
            ) : null}
          </React.Fragment>
        )
      })}
    </ol>
  )
}

function LegRow({
  leg,
  short,
  compact,
  index,
  total,
  labels,
}: {
  leg: FlightLeg
  short: number
  compact?: boolean
  index: number
  total: number
  labels: FlightCardLabels
}) {
  const [open, setOpen] = React.useState(false)
  const stops = leg.stops ?? []
  const canExpand = !compact && (leg.segments?.length ?? 0) > 0
  const spoken = labels.spokenLeg({
    label: leg.label,
    carrier: leg.carrier,
    from: leg.departure.code,
    departs: leg.departure.time,
    to: leg.arrival.code,
    arrives: leg.arrival.time,
    dayOffset: leg.arrival.dayOffset,
    duration: spokenDuration(leg.duration, labels),
    stops: stopsSummary(stops, labels),
  })

  const route = (
    <div className={cn("flex items-center", compact ? "gap-3" : "gap-4")} aria-hidden="true">
      <Endpoint place={leg.departure} align="start" compact={compact} />
      <RouteLine leg={leg} short={short} compact={compact} labels={labels} />
      <Endpoint place={leg.arrival} align="end" compact={compact} />
    </div>
  )

  if (compact) {
    return (
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="sr-only">{spoken}</span>
        <span
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1.5"
          aria-hidden="true"
        >
          <CarrierMark leg={leg} />
          <span className="text-(color:--chatcn-fg-muted) truncate">{leg.carrier}</span>
          {leg.date ? <span className="shrink-0">· {leg.date}</span> : null}
        </span>
        {route}
      </div>
    )
  }

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setOpen}
      className={cn("flex flex-col", index > 0 && "border-(color:--chatcn-border) border-t")}
      data-leg={index}
    >
      <div className="flex flex-col gap-3 px-4 pt-4 pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <CarrierMark leg={leg} />
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 truncate font-medium">
            {leg.carrier}
          </span>
          {leg.label || leg.date ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate">
              <span aria-hidden="true">· </span>
              {[leg.label, leg.date].filter(Boolean).join(", ")}
            </span>
          ) : null}
          {canExpand ? (
            <Collapsible.Trigger
              className={cn(
                "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto -me-1.5 inline-flex h-6 shrink-0 items-center gap-1 px-1.5",
                "hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150 pointer-coarse:h-11",
              )}
              aria-label={labels.toggleDetails(open, total > 1 ? leg.label : undefined)}
            >
              {labels.details}
              <ChevronDownIcon
                aria-hidden="true"
                className={cn(
                  "ease-(--chatcn-ease-out) size-3.5 transition-transform duration-200 motion-reduce:transition-none",
                  open && "rotate-180",
                )}
              />
            </Collapsible.Trigger>
          ) : null}
        </div>
        <span className="sr-only">{spoken}</span>
        {route}
      </div>
      {canExpand ? (
        <Collapsible.Panel
          className={cn(
            "h-(--collapsible-panel-height) overflow-hidden",
            "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
            "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
          )}
        >
          <div className="px-4 pt-1 pb-4">
            <LegDetails leg={leg} short={short} labels={labels} />
          </div>
        </Collapsible.Panel>
      ) : null}
    </Collapsible.Root>
  )
}

// Separated facts: each fact carries its dot in the gap before it, and the row clips the dot of
// whichever fact starts a line, so a wrapped row never starts or ends on a separator.
const factRow = "flex flex-wrap overflow-hidden gap-x-3"

const fact =
  "relative -ms-3 ps-3 before:absolute before:start-0 before:w-3 before:text-center before:text-(color:--chatcn-fg-subtle) before:content-['·']"

const iconNode7: IconNode = [
  ["path", {"d":"M5.5 7h13a3 3 0 0 1 3 3v7.5a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8.5 7V5A1.5 1.5 0 0 1 10 3.5h4A1.5 1.5 0 0 1 15.5 5v2"}],
]

const BriefcaseIcon: Icon = /* @__PURE__ */ createIcon("briefcase", iconNode7)

/**
 * A flight option from a travel agent: carrier (name in text, logo through a slot), times and
 * airports on a drawn route line, stops with their layovers, then price, cabin, bags and one
 * select action. Return trips stack their legs; each leg opens to show every flight and
 * connection.
 */
export function FlightCard({
  legs,
  price,
  currency = "USD",
  locale = "en-US",
  priceNote,
  cabin,
  fareName,
  baggage,
  seatsLeft,
  badge,
  shortConnection = 60,
  selected = false,
  onSelect,
  selectLabel,
  layout = "full",
  loading = false,
  error,
  onRetry,
  empty,
  labels: labelsProp,
  className,
  ...props
}: FlightCardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const compact = layout === "compact"
  const list = (legs ?? []).filter((l) => l?.departure && l.arrival)
  const money = React.useMemo(() => {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      })
    } catch {
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 })
    }
  }, [locale, currency])

  if (error) {
    return (
      <div
        data-slot="flight-card"
        data-flight-state="error"
        role="alert"
        className={cn(surface, "gap-2 p-4", className)}
        {...props}
      >
        <div className="flex items-center gap-2">
          <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-4 shrink-0" />
          <span className="font-medium">{labels.unavailable}</span>
        </div>
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) ps-6 text-pretty">{error}</p>
        {onRetry ? (
          <Button size="sm" variant="outline" className="ms-6 self-start" onClick={onRetry}>
            <RotateCcwIcon />
            {labels.retry}
          </Button>
        ) : null}
      </div>
    )
  }

  if (loading) {
    const rows = compact ? 1 : 2
    return (
      <div
        data-slot="flight-card"
        data-flight-state="loading"
        data-layout={layout}
        aria-busy="true"
        className={cn(surface, compact && "flex-row items-center gap-4 p-3", className)}
        {...props}
      >
        <span className="sr-only">{labels.loading}</span>
        {Array.from({ length: rows }, (_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className={cn(
              "flex flex-1 flex-col gap-3",
              !compact && "px-4 pt-4 pb-3",
              i > 0 && "border-(color:--chatcn-border) border-t",
            )}
          >
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-32" />
            <span className="flex items-center gap-4">
              <span className="flex flex-col gap-1.5">
                <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-5 w-14" />
                <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-8" />
              </span>
              <span className="bg-(color:--chatcn-fill) h-px flex-1" />
              <span className="flex flex-col items-end gap-1.5">
                <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-5 w-14" />
                <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-8" />
              </span>
            </span>
          </div>
        ))}
        {compact ? (
          <span aria-hidden="true" className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-sm) h-7 w-20" />
        ) : (
          <div
            aria-hidden="true"
            className="border-(color:--chatcn-border) flex items-center justify-between border-t px-4 py-3"
          >
            <span className="flex flex-col gap-1.5">
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-5 w-20" />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-28" />
            </span>
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) h-8 w-24" />
          </div>
        )}
      </div>
    )
  }

  if (!list.length) {
    return (
      <div
        data-slot="flight-card"
        data-flight-state="empty"
        className={cn(surface, "flex-row items-start gap-3 p-4", className)}
        {...props}
      >
        <PlaneIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) mt-0.5 size-4 shrink-0" />
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">{labels.noFlights}</span>
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
            {empty ?? labels.noFlightsHint}
          </span>
        </div>
      </div>
    )
  }

  const bags =
    baggage && (baggage.checked !== undefined || baggage.carryOn !== undefined)
      ? baggage.checked
        ? labels.checkedBags(baggage.checked)
        : baggage.carryOn
          ? labels.carryOnOnly
          : labels.noBags
      : undefined
  const fare = [cabin, fareName].filter(Boolean).join(", ")

  const selectButton = onSelect ? (
    <Button
      size={compact ? "sm" : "md"}
      variant={selected ? "subtle" : "solid"}
      aria-pressed={selected}
      onClick={onSelect}
      className="pointer-coarse:h-11"
    >
      {selected ? (
        <span
          key="on"
          className="inline-flex items-center gap-1.5 motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
        >
          <CheckIcon />
          {labels.selected}
        </span>
      ) : (
        (selectLabel ?? labels.select)
      )}
    </Button>
  ) : null

  const priceBlock =
    price !== undefined ? (
      <div
        className={cn("flex min-w-0 flex-col", compact ? "items-end gap-0.5 text-end" : "gap-0.5")}
      >
        <span
          className={cn(
            "text-(color:--chatcn-fg) font-medium tracking-tight tabular-nums",
            compact ? "text-[0.9375rem]/[1.5rem] tracking-[-0.006em]" : "text-[1.25rem]/[1.75rem] tracking-[-0.018em]",
          )}
        >
          {money.format(price)}
        </span>
        {priceNote ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">{priceNote}</span>
        ) : null}
      </div>
    ) : null

  if (compact) {
    return (
      <div
        data-slot="flight-card"
        data-flight-state={selected ? "selected" : "ready"}
        data-layout="compact"
        className={cn(
          surface,
          "flex-row items-center gap-4 p-3 ps-4",
          selected && "shadow-[0_0_0_1.5px_var(--chatcn-accent)]",
          className,
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {list.map((leg, i) => (
            <LegRow
              key={i}
              leg={leg}
              short={shortConnection}
              compact
              index={i}
              total={list.length}
              labels={labels}
            />
          ))}
        </div>
        <div className="border-(color:--chatcn-border) flex shrink-0 flex-col items-end justify-center gap-2 self-stretch border-s ps-4">
          {badge ? <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted)">{badge}</span> : null}
          {priceBlock}
          {selectButton}
        </div>
      </div>
    )
  }

  return (
    <div
      data-slot="flight-card"
      data-flight-state={selected ? "selected" : "ready"}
      data-layout="full"
      className={cn(surface, selected && "shadow-[0_0_0_1.5px_var(--chatcn-accent)]", className)}
      {...props}
    >
      {list.map((leg, i) => (
        <LegRow
          key={i}
          leg={leg}
          short={shortConnection}
          index={i}
          total={list.length}
          labels={labels}
        />
      ))}
      <div className="border-(color:--chatcn-border) flex flex-wrap items-end gap-x-4 gap-y-3 border-t px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-baseline gap-2">
            {priceBlock}
            {badge ? (
              <span className="bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) text-[0.75rem]/[1rem] rounded-(--chatcn-radius-xs) self-center px-1.5 py-0.5 font-medium">
                {badge}
              </span>
            ) : null}
          </div>
          {fare || bags || seatsLeft !== undefined ? (
            <p className={cn(factRow, "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) items-center gap-y-1")}>
              {fare ? <span className={fact}>{fare}</span> : null}
              {bags ? (
                <span className={cn(fact, "inline-flex items-center gap-1")}>
                  <BriefcaseIcon aria-hidden="true" className="size-3.5" />
                  <bdi>{bags}</bdi>
                </span>
              ) : null}
              {seatsLeft !== undefined ? (
                <span className={cn(fact, "text-(color:--chatcn-amber) inline-flex items-center gap-1")}>
                  {labels.seatsLeft(seatsLeft)}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>
        {selectButton}
      </div>
    </div>
  )
}

export default FlightCard
