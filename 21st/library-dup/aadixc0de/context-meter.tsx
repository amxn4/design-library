"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-chart-1:oklch(0.560 0.170 255);--chatcn-chart-2:oklch(0.700 0.150 70);--chatcn-chart-3:oklch(0.600 0.120 170);--chatcn-chart-4:oklch(0.580 0.200 340);--chatcn-chart-5:oklch(0.640 0.170 40);--chatcn-chart-6:oklch(0.540 0.160 295);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-chart-1:oklch(0.700 0.150 252);--chatcn-chart-2:oklch(0.800 0.140 74);--chatcn-chart-3:oklch(0.740 0.120 170);--chatcn-chart-4:oklch(0.720 0.170 345);--chatcn-chart-5:oklch(0.740 0.150 45);--chatcn-chart-6:oklch(0.720 0.140 300);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-context-meter")) {
  const style = document.createElement("style")
  style.id = "chatcn-context-meter"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/** Compact count: 980, 12.4k, 128k, 1.2M. */
export function formatTokensShort(n: number) {
  const v = Math.max(0, n)
  if (v < 1000) return `${Math.round(v)}`
  if (v < 1_000_000) {
    const k = v / 1000
    return `${k < 100 ? Number(k.toFixed(1)) : Math.round(k)}k`
  }
  const m = v / 1_000_000
  return `${m < 100 ? Number(m.toFixed(1)) : Math.round(m)}M`
}

/* -------------------------------------------------------------------------------------------------
 * Numbers
 * -----------------------------------------------------------------------------------------------*/

/** U+202F, a thin space that never breaks: 128 000, not 128,000 or 128.000. */
const THIN = " "

/** Full count with thin-space grouping: 61 000. */
export function formatTokens(n: number) {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, THIN)
}

export interface ContextBreakdown {
  system?: number
  tools?: number
  messages?: number
  files?: number
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface ContextSegment {
  /** Stable key: `system`, `tools`, `messages`, `files` or your own. */
  key: string
  label: string
  tokens: number
}

export interface ContextCompaction {
  /** Tokens freed by the summary. */
  freedTokens?: number
  /** A sentence about what happened. Defaults to "Older messages were summarized." */
  note?: React.ReactNode
}

export interface ContextMeterProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Context window size in tokens: 200000. */
  limit: number
  /** Tokens in use. Defaults to the sum of `breakdown`. */
  used?: number
  /** What fills the window. Order is kept; up to four shades plus free space. */
  breakdown?: ContextBreakdown | ContextSegment[]
  /** `ring` for a toolbar or corner, `bar` for a status line. */
  variant?: "ring" | "bar"
  /** Fraction at which the meter warns that compaction is near. Default 0.8. */
  warnAt?: number
  /** The context was just compacted. Shows a note in the popover and on the trigger. */
  compacted?: boolean | ContextCompaction
  /** Compact now. Shows a button in the warning. */
  onCompact?: () => void
  /** Model name for the popover heading, set in mono. */
  model?: React.ReactNode
  /** Show the percentage next to the ring. Default true. */
  showLabel?: boolean
}

const DEFAULT_LABELS: Record<keyof ContextBreakdown, string> = {
  system: "System",
  tools: "Tools",
  messages: "Messages",
  files: "Files",
}

function toSegments(breakdown: ContextMeterProps["breakdown"]): ContextSegment[] {
  if (!breakdown) return []
  if (Array.isArray(breakdown)) return breakdown
  return (Object.keys(DEFAULT_LABELS) as (keyof ContextBreakdown)[])
    .filter((key) => breakdown[key] !== undefined)
    .map((key) => ({ key, label: DEFAULT_LABELS[key], tokens: breakdown[key] ?? 0 }))
}

type ContextLevel = "ok" | "warn" | "critical"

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

const LEVEL_STROKE: Record<ContextLevel, string> = {
  ok: "stroke-(color:--chatcn-fg-subtle)",
  warn: "stroke-(color:--chatcn-amber)",
  critical: "stroke-(color:--chatcn-red)",
}

/* -------------------------------------------------------------------------------------------------
 * Ring and bar
 * -----------------------------------------------------------------------------------------------*/

/** The pie is drawn as a stroke as wide as the circle, so its dash offset sweeps a sector. */
const PIE_R = 2.75

const PIE_C = 2 * Math.PI * PIE_R

/**
 * A 16 px pie inside a hairline ring. A filled sector reads as a gauge at a glance, never as a
 * spinner. It sweeps over 280 ms when usage changes, so a jump reads as growth. Past the warning
 * line it turns amber, and red when nearly full.
 */
function ContextRing({ fraction, level }: { fraction: number; level: ContextLevel }) {
  const f = Math.max(0, Math.min(1, fraction))
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      data-slot="context-ring"
      className="size-4 shrink-0 -rotate-90 rtl:scale-x-[-1]"
    >
      <circle
        cx="8"
        cy="8"
        r="6.75"
        strokeWidth="1.25"
        className={cn(
          "transition-[stroke] duration-280 motion-reduce:transition-none",
          level === "ok" ? "stroke-(color:--chatcn-border-strong)" : LEVEL_STROKE[level],
        )}
      />
      <circle
        cx="8"
        cy="8"
        r={PIE_R}
        strokeWidth={PIE_R * 2}
        strokeDasharray={PIE_C}
        strokeDashoffset={PIE_C * (1 - f)}
        className={cn(
          "ease-(--chatcn-ease-out) transition-[stroke-dashoffset,stroke] duration-280 motion-reduce:transition-none",
          LEVEL_STROKE[level],
        )}
      />
    </svg>
  )
}

/** Ok is quiet gray, near compaction is amber, almost full is red. */
const LEVEL_FILL: Record<ContextLevel, string> = {
  ok: "bg-(color:--chatcn-fg-subtle)",
  warn: "bg-(color:--chatcn-amber)",
  critical: "bg-(color:--chatcn-red)",
}

function ContextBar({ fraction, level }: { fraction: number; level: ContextLevel }) {
  const f = Math.max(0, Math.min(1, fraction))
  return (
    <span
      aria-hidden="true"
      data-slot="context-bar"
      className="bg-(color:--chatcn-fill-active) block h-1 w-16 shrink-0 overflow-hidden rounded-full"
    >
      <span
        className={cn(
          "block h-full origin-left rounded-full rtl:origin-right",
          "ease-(--chatcn-ease-out) transition-[transform,background-color] duration-280 motion-reduce:transition-none",
          LEVEL_FILL[level],
        )}
        style={{ transform: `scaleX(${f})` }}
      />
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

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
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
  ["path", {"d":"M7 4.5H6a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h1"}],
  ["path", {"d":"M17 4.5h1a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-1"}],
  ["path", {"d":"M8 9h8"}],
  ["path", {"d":"M8 12h8"}],
  ["path", {"d":"M8 15h4.5"}],
]

const ContextWindowIcon: Icon = /* @__PURE__ */ createIcon("context-window", iconNode)

/**
 * One chart hue per source, in the categorical order, so the stack and its legend pair up at a
 * glance. The legend names each source, so the hue is never the only cue. Free space is the track.
 */
const SHADES = [
  "bg-(color:--chatcn-chart-1)",
  "bg-(color:--chatcn-chart-2)",
  "bg-(color:--chatcn-chart-3)",
  "bg-(color:--chatcn-chart-4)",
  "bg-(color:--chatcn-chart-5)",
  "bg-(color:--chatcn-chart-6)",
]

/** The stacked breakdown: one chart hue per source, hairline gaps, free space last. */
function ContextStack({ segments, limit }: { segments: ContextSegment[]; limit: number }) {
  return (
    <span
      aria-hidden="true"
      data-slot="context-stack"
      className="bg-(color:--chatcn-fill-active) flex h-2 w-full gap-px overflow-hidden rounded-full"
    >
      {segments.map((segment, i) => (
        <span
          key={segment.key}
          className={cn("h-full shrink-0", SHADES[i % SHADES.length])}
          style={{ width: `${(segment.tokens / limit) * 100}%` }}
        />
      ))}
    </span>
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode2)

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

/* -------------------------------------------------------------------------------------------------
 * ContextMeter
 * -----------------------------------------------------------------------------------------------*/

/**
 * How full the context window is, as a ring or a bar, with a breakdown on click: system prompt,
 * tool definitions, messages, files and what is left. Warns before automatic compaction and
 * says so when it happened. Token counts use tabular figures and thin-space grouping.
 */
export function ContextMeter({
  limit,
  used: usedProp,
  breakdown,
  variant = "ring",
  warnAt = 0.8,
  compacted,
  onCompact,
  model,
  showLabel = true,
  className,
  ...props
}: ContextMeterProps) {
  const segments = toSegments(breakdown)
  const used = usedProp ?? segments.reduce((sum, s) => sum + s.tokens, 0)
  const fraction = limit > 0 ? used / limit : 0
  const percent = Math.min(100, Math.round(fraction * 100))
  const warn = fraction >= warnAt
  const critical = fraction >= 0.95
  const level: ContextLevel = critical ? "critical" : warn ? "warn" : "ok"
  const free = Math.max(0, limit - used)
  const compaction = compacted ? (compacted === true ? {} : compacted) : undefined

  return (
    <Popover>
      <PopoverTrigger
        data-slot="context-meter"
        data-variant={variant}
        data-context-level={level}
        // The name starts with the visible text (WCAG 2.5.3), then says what it measures.
        aria-label={`${variant === "bar" ? `${formatTokensShort(used)} / ${formatTokensShort(limit)}` : `${percent}%`}${compaction ? " Compacted" : ""}, context window used: ${formatTokensShort(used)} of ${formatTokensShort(limit)} tokens`}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] inline-flex h-7 shrink-0 items-center gap-1.5 px-1.5 tabular-nums select-none",
          "text-(color:--chatcn-fg-subtle) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150",
          "data-[popup-open]:bg-(color:--chatcn-fill) data-[popup-open]:text-(color:--chatcn-fg)",
          warn && "text-(color:--chatcn-fg)",
          "pointer-coarse:h-11",
          className,
        )}
        {...props}
      >
        {variant === "ring" ? (
          <ContextRing fraction={fraction} level={level} />
        ) : (
          <ContextBar fraction={fraction} level={level} />
        )}
        {showLabel ? (
          <span className={cn(critical && "text-(color:--chatcn-red) font-medium")}>
            {variant === "bar"
              ? `${formatTokensShort(used)} / ${formatTokensShort(limit)}`
              : `${percent}%`}
          </span>
        ) : null}
        {compaction ? <span className="text-(color:--chatcn-fg-subtle)">Compacted</span> : null}
      </PopoverTrigger>

      <PopoverContent aria-label="Context window" side="bottom" align="end" className="w-72 p-0">
        <div className="flex flex-col gap-3 p-3.5">
          <div className="flex items-start gap-2.5">
            <ContextWindowIcon
              aria-hidden="true"
              className="text-(color:--chatcn-fg-subtle) mt-0.5 size-4 shrink-0"
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">Context window</span>
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">
                {formatTokens(used)} of {formatTokens(limit)} tokens
              </span>
              {model ? (
                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate font-mono">
                  {model}
                </span>
              ) : null}
            </div>
            <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium tabular-nums">
              {percent}%
            </span>
          </div>

          {segments.length > 0 ? (
            <>
              <ContextStack segments={segments} limit={limit} />
              <dl className="text-[0.8125rem]/[1.25rem] flex flex-col gap-1">
                {segments.map((segment, i) => (
                  <div key={segment.key} className="flex h-5 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn("size-2 shrink-0 rounded-[2px]", SHADES[i % SHADES.length])}
                    />
                    <dt className="text-(color:--chatcn-fg-muted) flex-1">{segment.label}</dt>
                    <dd className="text-(color:--chatcn-fg) tabular-nums">{formatTokens(segment.tokens)}</dd>
                  </div>
                ))}
                <div className="flex h-5 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="bg-(color:--chatcn-fill-active) size-2 shrink-0 rounded-[2px] shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]"
                  />
                  <dt className="text-(color:--chatcn-fg-subtle) flex-1">Free</dt>
                  <dd className="text-(color:--chatcn-fg-subtle) tabular-nums">{formatTokens(free)}</dd>
                </div>
              </dl>
            </>
          ) : null}
        </div>

        {compaction ? (
          <div className="border-(color:--chatcn-border)/70 text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) flex gap-2.5 border-t px-3.5 py-3">
            <ContextWindowIcon
              aria-hidden="true"
              className="text-(color:--chatcn-fg-subtle) mt-0.5 size-4 shrink-0"
            />
            <p className="text-pretty">
              <span className="text-(color:--chatcn-fg) font-medium">Context compacted. </span>
              {compaction.note ?? "Older messages were summarized."}
              {compaction.freedTokens ? (
                <span className="tabular-nums">
                  {" "}
                  {formatTokensShort(compaction.freedTokens)} tokens freed.
                </span>
              ) : null}
            </p>
          </div>
        ) : warn ? (
          <div className="border-(color:--chatcn-border)/70 text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) flex flex-col gap-2.5 border-t px-3.5 py-3">
            <p className="flex gap-2.5 text-pretty">
              <CircleAlertIcon
                aria-hidden="true"
                className="text-(color:--chatcn-fg) mt-0.5 size-4 shrink-0"
              />
              <span>
                <span className="text-(color:--chatcn-fg) font-medium">{percent}% full. </span>
                Older messages will be summarized soon to make room. Compact now to choose the
                moment.
              </span>
            </p>
            {onCompact ? (
              <Button size="sm" variant="outline" onClick={onCompact} className="self-end">
                Compact now
              </Button>
            ) : null}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

/**
 * The divider a transcript shows where compaction happened, so the user knows why the agent may
 * have forgotten details from before it.
 */
export function ContextCompactionDivider({
  freedTokens,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { freedTokens?: number }) {
  return (
    <div
      role="note"
      data-slot="context-compaction"
      className={cn(
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-h-8 items-center gap-3 tabular-nums",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="bg-(color:--chatcn-border) h-px flex-1" />
      <span className="flex items-center gap-1.5">
        <ContextWindowIcon aria-hidden="true" className="size-3.5" />
        {children ?? (
          <>
            Context compacted
            {freedTokens ? <> · {formatTokensShort(freedTokens)} tokens summarized</> : null}
          </>
        )}
      </span>
      <span aria-hidden="true" className="bg-(color:--chatcn-border) h-px flex-1" />
    </div>
  )
}

export default ContextMeter
