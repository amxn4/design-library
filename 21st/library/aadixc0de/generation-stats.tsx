"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-generation-stats")) {
  const style = document.createElement("style")
  style.id = "chatcn-generation-stats"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** AI SDK finish reasons, plus any string a provider sends. */
export type GenerationFinishReason =
  | "stop"
  | "length"
  | "tool-calls"
  | "content-filter"
  | "error"
  | "other"
  | "unknown"
  | (string & {})

export interface GenerationStatsData {
  /** Model id, set in mono. */
  model?: string
  /** Time to first token in ms. */
  ttftMs?: number
  /** Output tokens per second. */
  tokensPerSecond?: number
  inputTokens?: number
  /** Input tokens served from the prompt cache. Shown under input in the breakdown. */
  cachedInputTokens?: number
  outputTokens?: number
  /** Reasoning tokens. Shown under output in the breakdown. */
  reasoningTokens?: number
  /** Total generation time in ms. */
  durationMs?: number
  /** Cost in `currency`. */
  cost?: number
  finishReason?: GenerationFinishReason
}

const FINISH: Record<string, { label: string; tone?: "amber" | "red"; hint?: string }> = {
  stop: { label: "Complete" },
  "tool-calls": { label: "Tool call" },
  length: {
    label: "Max tokens",
    tone: "amber",
    hint: "The answer was cut off. Raise the output token limit to let it finish.",
  },
  "content-filter": {
    label: "Filtered",
    tone: "amber",
    hint: "The provider's content filter stopped the response. Rephrase the prompt and retry.",
  },
  error: {
    label: "Error",
    tone: "red",
    hint: "The provider returned an error mid-stream. Retry the response.",
  },
  other: { label: "Other" },
  unknown: { label: "Unknown" },
}

function finishInfo(reason: string) {
  return FINISH[reason] ?? { label: reason.charAt(0).toUpperCase() + reason.slice(1) }
}

/* -------------------------------------------------------------------------------------------------
 * Formatting
 * -----------------------------------------------------------------------------------------------*/

const THIN = " "

/** Token count with thin-space grouping: 48 210. */
function formatTokenCount(n: number) {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, THIN)
}

/* -------------------------------------------------------------------------------------------------
 * Breakdown: the full list, in the popover or in a dev panel.
 * -----------------------------------------------------------------------------------------------*/

function Row({
  label,
  value,
  sub,
}: {
  label: string
  value?: React.ReactNode
  sub?: React.ReactNode
}) {
  return (
    <div
      data-slot="generation-stats-row"
      className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 py-1"
    >
      <dt className="text-(color:--chatcn-fg-muted)">{label}</dt>
      <dd
        className={cn(
          "min-w-0 text-end tabular-nums",
          value === undefined ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)",
        )}
      >
        <span className="block truncate">{value ?? "Not reported"}</span>
        {sub ? <span className="text-(color:--chatcn-fg-subtle) block">{sub}</span> : null}
      </dd>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Formatting
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

function formatMs(ms: number) {
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}${NBSP}ms`
  const s = ms / 1000
  if (s < 10) return `${s.toFixed(2)}${NBSP}s`
  if (s < 60) return `${s.toFixed(1)}${NBSP}s`
  const t = Math.round(s)
  return `${Math.floor(t / 60)}${NBSP}m ${t % 60}${NBSP}s`
}

function formatSpeed(tps: number) {
  return `${tps < 10 ? tps.toFixed(1) : Math.round(tps)}${NBSP}tok/s`
}

/**
 * Money at the precision that matters: `$1.84`, `$0.042`, `$0.0031`, and `<$0.0001` for dust.
 * Small amounts keep two significant figures so per-message costs stay comparable.
 */
function formatCost(value: number, currency = "USD", locale?: string) {
  const make = (digits: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
  if (value === 0) return make(2).format(0)
  if (Math.abs(value) < 0.0001) return `<${make(4).format(0.0001)}`
  if (Math.abs(value) >= 1) return make(2).format(value)
  const digits = Math.min(4, Math.max(2, 1 - Math.floor(Math.log10(Math.abs(value)))))
  return make(digits).format(value)
}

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
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m13.74 4.64 6.95 12.17a2 2 0 0 1-1.74 2.99H5.05a2 2 0 0 1-1.74-2.99l6.95-12.17a2 2 0 0 1 3.48 0"}],
  ["path", {"d":"M12 9.25V13"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const TriangleAlertIcon: Icon = /* @__PURE__ */ createIcon("triangle-alert", iconNode2)

export function GenerationStatsBreakdown({
  data,
  live = false,
  currency = "USD",
  locale,
  className,
  ...props
}: {
  data: GenerationStatsData
  live?: boolean
  currency?: string
  locale?: string
} & Omit<React.ComponentProps<"div">, "children">) {
  const finish = data.finishReason ? finishInfo(data.finishReason) : undefined
  const tokens = (n?: number) => (n !== undefined ? formatTokenCount(n) : undefined)

  return (
    <div
      data-slot="generation-stats-breakdown"
      className={cn("text-[0.75rem]/[1rem] flex min-w-0 flex-col", className)}
      {...props}
    >
      <dl className="flex flex-col">
        <Row
          label="Model"
          value={data.model ? <span className="font-mono">{data.model}</span> : undefined}
        />
        <Row
          label="Time to first token"
          value={data.ttftMs !== undefined ? formatMs(data.ttftMs) : undefined}
        />
        <Row
          label="Total time"
          value={data.durationMs !== undefined ? formatMs(data.durationMs) : undefined}
        />
        <Row
          label="Speed"
          value={data.tokensPerSecond !== undefined ? formatSpeed(data.tokensPerSecond) : undefined}
        />
      </dl>
      <span aria-hidden="true" className="bg-(color:--chatcn-border) my-1.5 h-px" />
      <dl className="flex flex-col">
        <Row
          label="Input tokens"
          value={tokens(data.inputTokens)}
          sub={
            data.cachedInputTokens !== undefined && data.cachedInputTokens > 0
              ? `${formatTokenCount(data.cachedInputTokens)} cached`
              : undefined
          }
        />
        <Row
          label="Output tokens"
          value={tokens(data.outputTokens)}
          sub={
            data.reasoningTokens !== undefined && data.reasoningTokens > 0
              ? `${formatTokenCount(data.reasoningTokens)} reasoning`
              : undefined
          }
        />
        <Row
          label="Cost"
          value={data.cost !== undefined ? formatCost(data.cost, currency, locale) : undefined}
        />
      </dl>
      <span aria-hidden="true" className="bg-(color:--chatcn-border) my-1.5 h-px" />
      <dl className="flex flex-col">
        <Row
          label="Finish reason"
          value={
            live ? (
              <span className="inline-flex items-center gap-1.5">
                <Spinner className="text-(color:--chatcn-blue) size-3" />
                Streaming
              </span>
            ) : finish ? (
              <span className="inline-flex items-center gap-1.5">
                {finish.tone === "red" ? (
                  <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red) size-3.5" />
                ) : finish.tone === "amber" ? (
                  <TriangleAlertIcon aria-hidden="true" className="text-(color:--chatcn-amber) size-3.5" />
                ) : null}
                <span className={cn(finish.tone === "red" && "text-(color:--chatcn-red)")}>
                  {finish.label}
                </span>
                <span className="text-(color:--chatcn-fg-subtle) font-mono">{data.finishReason}</span>
              </span>
            ) : undefined
          }
        />
      </dl>
      {!live && finish?.hint ? (
        <p className="text-(color:--chatcn-fg-muted) mt-1.5 text-pretty">{finish.hint}</p>
      ) : null}
    </div>
  )
}

export type GenerationStatField = "model" | "ttft" | "speed" | "tokens" | "duration" | "cost" | "finish"

const DEFAULT_FIELDS: GenerationStatField[] = ["model", "ttft", "speed", "tokens", "cost", "finish"]

export interface GenerationStatsProps
  extends GenerationStatsData,
    Omit<React.ComponentProps<"div">, "children"> {
  /**
   * `inline`: one quiet line of figures for under a response. `popover`: an info button that opens
   * the full breakdown on hover or click. `panel`: the breakdown in place, for a dev panel.
   */
  variant?: "inline" | "popover" | "panel"
  /**
   * The response is still streaming. TTFT, speed and output tokens reserve their slots from the
   * start and every figure holds a fixed width while it updates, so the line never shifts. The
   * finish reason reads Streaming.
   */
  live?: boolean
  /** Inline fields, in order. Defaults to model, TTFT, speed, tokens, cost and finish reason. */
  fields?: GenerationStatField[]
  /** ISO 4217 code. Default `USD`. */
  currency?: string
  locale?: string
  /** Label of the popover trigger. Default "Generation stats". */
  label?: string
  /** Popover only: start open. */
  defaultOpen?: boolean
}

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

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 11.25v5.25"}],
  ["path", {"d":"M12 7.75h.01"}],
]

const InfoIcon: Icon = /* @__PURE__ */ createIcon("info", iconNode3)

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

/* -------------------------------------------------------------------------------------------------
 * Popover with hover intent
 * -----------------------------------------------------------------------------------------------*/

/**
 * Opens on click, and on hover for a mouse after 300 ms. Hover state is ours, not the primitive's,
 * so the Radix variant behaves the same. Clicking while hover-opened pins it open.
 */
function StatsPopover({
  data,
  live,
  currency,
  locale,
  label,
  defaultOpen = false,
  className,
  ...props
}: {
  data: GenerationStatsData
  live: boolean
  currency: string
  locale?: string
  label: string
  defaultOpen?: boolean
} & Omit<React.ComponentProps<"div">, "children">) {
  const [open, setOpen] = React.useState(defaultOpen)
  const timer = React.useRef<number | undefined>(undefined)
  const byHover = React.useRef(false)
  const pressing = React.useRef(false)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const schedule = (next: boolean, ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (next) byHover.current = true
      else if (!byHover.current) return
      setOpen(next)
    }, ms)
  }
  const onEnter = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return
    if (open) window.clearTimeout(timer.current)
    else schedule(true, 300)
  }
  const onLeave = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return
    if (open) schedule(false, 150)
    else window.clearTimeout(timer.current)
  }

  return (
    <div
      data-slot="generation-stats"
      data-variant="popover"
      className={cn("inline-flex", className)}
      {...props}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          window.clearTimeout(timer.current)
          // A click on a hover-opened popover pins it instead of closing it.
          if (!next && pressing.current && byHover.current) {
            byHover.current = false
            return
          }
          byHover.current = false
          setOpen(next)
        }}
      >
        <PopoverTrigger
          aria-label={label}
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
          onPointerDown={() => {
            pressing.current = true
            window.setTimeout(() => {
              pressing.current = false
            }, 0)
          }}
          className={cn(
            buttonVariants({ size: "icon-xs" }),
            "text-(color:--chatcn-fg-subtle) data-[popup-open]:bg-(color:--chatcn-fill) data-[popup-open]:text-(color:--chatcn-fg) pointer-coarse:size-11",
          )}
        >
          <InfoIcon />
        </PopoverTrigger>
        <PopoverContent
          aria-label="Generation details"
          side="top"
          align="start"
          className="w-64 px-3.5 pt-3 pb-2.5"
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
        >
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) mb-1.5 font-medium">{label}</p>
          <GenerationStatsBreakdown data={data} live={live} currency={currency} locale={locale} />
        </PopoverContent>
      </Popover>
    </div>
  )
}

function Item({
  label,
  field,
  children,
}: {
  label: string
  field: string
  children: React.ReactNode
}) {
  return (
    <div
      data-slot="generation-stats-item"
      data-field={field}
      className={cn(
        "flex min-w-0 items-center gap-1 whitespace-nowrap",
        // Every item leads with its separator; the list is pulled back by one separator and
        // clipped, so whichever item starts a line, its dot falls outside.
        "before:bg-(color:--chatcn-border-strong) before:me-2 before:size-[3px] before:shrink-0 before:rounded-full before:content-['']",
      )}
    >
      <dt className="sr-only">{label}</dt>
      <dd dir="ltr" className="flex min-w-0 items-center gap-1">
        {children}
      </dd>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Inline line
 * -----------------------------------------------------------------------------------------------*/

/**
 * A number that holds its width while live. Tabular digits are 1ch wide, so a min width in ch
 * reserves room for the longest value the field will reach and nothing beside it moves. Units sit
 * outside the slot so the count is exact. Before a value arrives the slot holds a quiet bar at the
 * digits' x-height and width: the line already has its final shape, and the number lands in place.
 */
function Figure({ live, width, text }: { live: boolean; width: number; text?: string }) {
  if (text === undefined) {
    return (
      <span
        data-slot="generation-stats-pending"
        className="inline-flex h-[1lh] items-center justify-end"
        style={{ width: `${width}ch` }}
      >
        <span aria-hidden="true" className="bg-(color:--chatcn-fill-active) h-1.5 w-full rounded-full" />
        <span className="sr-only">Waiting</span>
      </span>
    )
  }
  const cut = text.lastIndexOf(NBSP)
  const value = cut >= 0 ? text.slice(0, cut) : text
  const unit = cut >= 0 ? text.slice(cut + 1) : undefined
  return (
    <span className="inline-flex items-baseline gap-1">
      <span
        className={cn("text-(color:--chatcn-fg-muted) inline-block tabular-nums", live && "text-end")}
        style={live ? { display: "inline-block", minWidth: `${width}ch` } : undefined}
      >
        {value}
      </span>
      {unit ? <span>{unit}</span> : null}
    </span>
  )
}

function InlineStats({
  data,
  fields,
  live,
  currency,
  locale,
  className,
  ...props
}: {
  data: GenerationStatsData
  fields: GenerationStatField[]
  live: boolean
  currency: string
  locale?: string
} & Omit<React.ComponentProps<"div">, "children">) {
  const items: React.ReactNode[] = []
  const unit = (text: string, u: string) => `${text}${NBSP}${u}`
  for (const field of fields) {
    switch (field) {
      case "model":
        if (data.model)
          items.push(
            <Item key={field} field={field} label="Model">
              <span className="text-(color:--chatcn-fg-muted) min-w-0 truncate font-mono">{data.model}</span>
            </Item>,
          )
        break
      case "ttft":
        if (data.ttftMs !== undefined || live)
          items.push(
            <Item key={field} field={field} label="Time to first token">
              <span aria-hidden="true">TTFT</span>
              <Figure
                live={live}
                width={4}
                text={data.ttftMs !== undefined ? formatMs(data.ttftMs) : undefined}
              />
            </Item>,
          )
        break
      case "speed":
        if (data.tokensPerSecond !== undefined || live)
          items.push(
            <Item key={field} field={field} label="Speed">
              <Figure
                live={live}
                width={3}
                text={
                  data.tokensPerSecond !== undefined ? formatSpeed(data.tokensPerSecond) : undefined
                }
              />
              {data.tokensPerSecond === undefined ? <span>tok/s</span> : null}
            </Item>,
          )
        break
      case "tokens":
        if (data.inputTokens !== undefined || data.outputTokens !== undefined || live)
          items.push(
            <Item key={field} field={field} label="Tokens">
              <span className="inline-flex items-center gap-1.5">
                {data.inputTokens !== undefined ? (
                  <Figure
                    live={live}
                    width={5}
                    text={
                      data.inputTokens !== undefined
                        ? unit(formatTokenCount(data.inputTokens), "in")
                        : undefined
                    }
                  />
                ) : null}
                {data.outputTokens !== undefined || live ? (
                  <Figure
                    live={live}
                    width={5}
                    text={
                      data.outputTokens !== undefined
                        ? unit(formatTokenCount(data.outputTokens), "out")
                        : undefined
                    }
                  />
                ) : null}
                {live && data.outputTokens === undefined ? (
                  <span className="-ms-0.5">out</span>
                ) : null}
              </span>
            </Item>,
          )
        break
      case "duration":
        if (data.durationMs !== undefined)
          items.push(
            <Item key={field} field={field} label="Total time">
              <Figure
                live={live}
                width={4}
                text={data.durationMs !== undefined ? formatMs(data.durationMs) : undefined}
              />
            </Item>,
          )
        break
      case "cost":
        if (data.cost !== undefined)
          items.push(
            <Item key={field} field={field} label="Cost">
              <Figure
                live={live}
                width={6}
                text={data.cost !== undefined ? formatCost(data.cost, currency, locale) : undefined}
              />
            </Item>,
          )
        break
      case "finish":
        if (live) {
          items.push(
            <Item key={field} field={field} label="Status">
              <Spinner className="text-(color:--chatcn-blue) size-3" />
              <span>Streaming</span>
            </Item>,
          )
        } else if (data.finishReason) {
          const info = finishInfo(data.finishReason)
          items.push(
            <Item key={field} field={field} label="Finish reason">
              {info.tone === "red" ? (
                <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red) size-3 shrink-0" />
              ) : info.tone === "amber" ? (
                <TriangleAlertIcon
                  aria-hidden="true"
                  className="text-(color:--chatcn-amber) size-3 shrink-0"
                />
              ) : null}
              <span
                className={cn(
                  info.tone === "red" && "text-(color:--chatcn-red)",
                  info.tone === "amber" && "text-(color:--chatcn-fg)",
                )}
              >
                {info.label}
              </span>
            </Item>,
          )
        }
        break
    }
  }

  return (
    <div
      data-slot="generation-stats"
      data-variant="inline"
      data-live={live ? "" : undefined}
      aria-busy={live || undefined}
      className={cn("text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 overflow-hidden", className)}
      {...props}
    >
      <dl className="-ms-[11px] flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        {items.length > 0 ? (
          items
        ) : (
          <div className="ms-[11px]">
            <dt className="sr-only">Generation stats</dt>
            <dd className="text-(color:--chatcn-fg-subtle)">No stats reported</dd>
          </div>
        )}
      </dl>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * GenerationStats
 * -----------------------------------------------------------------------------------------------*/

/**
 * How a response was generated: model, time to first token, speed, tokens, cost and finish
 * reason. A quiet inline line under a message, an info popover, or a breakdown for dev panels.
 * Live figures update in place at fixed widths and never animate.
 */
export function GenerationStats({
  model,
  ttftMs,
  tokensPerSecond,
  inputTokens,
  cachedInputTokens,
  outputTokens,
  reasoningTokens,
  durationMs,
  cost,
  finishReason,
  variant = "inline",
  live = false,
  fields = DEFAULT_FIELDS,
  currency = "USD",
  locale,
  label = "Generation stats",
  defaultOpen,
  className,
  ...props
}: GenerationStatsProps) {
  const data: GenerationStatsData = {
    model,
    ttftMs,
    tokensPerSecond,
    inputTokens,
    cachedInputTokens,
    outputTokens,
    reasoningTokens,
    durationMs,
    cost,
    finishReason,
  }

  if (variant === "popover") {
    return (
      <StatsPopover
        data={data}
        live={live}
        currency={currency}
        locale={locale}
        label={label}
        defaultOpen={defaultOpen}
        className={className}
        {...props}
      />
    )
  }

  if (variant === "panel") {
    return (
      <GenerationStatsBreakdown
        data-variant="panel"
        data={data}
        live={live}
        currency={currency}
        locale={locale}
        aria-busy={live || undefined}
        className={className}
        {...props}
      />
    )
  }

  return (
    <InlineStats
      data={data}
      fields={fields}
      live={live}
      currency={currency}
      locale={locale}
      className={className}
      {...props}
    />
  )
}

export { formatMs as formatGenerationTime }

export default GenerationStats
