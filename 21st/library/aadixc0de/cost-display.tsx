"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-chart-1:oklch(0.560 0.170 255);--chatcn-chart-2:oklch(0.700 0.150 70);--chatcn-chart-3:oklch(0.600 0.120 170);--chatcn-chart-4:oklch(0.580 0.200 340);--chatcn-chart-5:oklch(0.640 0.170 40);--chatcn-chart-6:oklch(0.540 0.160 295);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-xs:4px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-chart-1:oklch(0.700 0.150 252);--chatcn-chart-2:oklch(0.800 0.140 74);--chatcn-chart-3:oklch(0.740 0.120 170);--chatcn-chart-4:oklch(0.720 0.170 345);--chatcn-chart-5:oklch(0.740 0.150 45);--chatcn-chart-6:oklch(0.720 0.140 300);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-cost-display")) {
  const style = document.createElement("style")
  style.id = "chatcn-cost-display"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Formatting
 * -----------------------------------------------------------------------------------------------*/

const THIN = " "

/** Token count with thin-space grouping: 48 210. */
export function formatTokenCount(n: number) {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, THIN)
}

/**
 * Money at the precision that matters: `$1.84`, `$0.042`, `$0.0031`, and `<$0.0001` for dust.
 * Small amounts keep two significant figures so per-message costs stay comparable.
 */
export function formatCost(value: number, currency = "USD", locale?: string) {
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

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface CostLine {
  /** Stable key: `input`, `cached`, `output`, `reasoning`, `tools`. */
  key: string
  label: string
  /** Token count, when the line is token priced. */
  tokens?: number
  /** Count of something else: 3 searches, 12 tool calls. */
  count?: number
  /** Cost of this line in `currency`. */
  cost: number
}

export interface CostDisplayProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Total cost in `currency`. Defaults to the sum of `breakdown`. */
  cost?: number
  breakdown?: CostLine[]
  /** ISO 4217 code. Default `USD`. */
  currency?: string
  locale?: string
  /** `message`: a quiet inline figure for message meta. `run`: a summary block for a whole agent run. */
  variant?: "message" | "run"
  /** Model id for the popover heading, set in mono. */
  model?: React.ReactNode
  /** Price note under the breakdown: "$3 / M input, $15 / M output". */
  pricing?: React.ReactNode
  /** The run is still going: the total reads "so far" and keeps updating in place. */
  live?: boolean
  /** Extra facts for the run summary: steps, duration, tokens. */
  stats?: { label: string; value: React.ReactNode }[]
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

/* -------------------------------------------------------------------------------------------------
 * Breakdown
 * -----------------------------------------------------------------------------------------------*/

/** The chart palette in order, matching the context meter. Each row also carries its label. */
const SHADES = [
  "bg-(color:--chatcn-chart-1)",
  "bg-(color:--chatcn-chart-2)",
  "bg-(color:--chatcn-chart-3)",
  "bg-(color:--chatcn-chart-4)",
  "bg-(color:--chatcn-chart-5)",
  "bg-(color:--chatcn-chart-6)",
]

function CostBreakdown({
  lines,
  total,
  currency,
  locale,
  model,
  pricing,
}: {
  lines: CostLine[]
  total: number
  currency: string
  locale?: string
  model?: React.ReactNode
  pricing?: React.ReactNode
}) {
  return (
    <div data-slot="cost-breakdown" className="flex flex-col gap-3 p-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-medium">Cost breakdown</p>
        {model ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate font-mono">{model}</span>
        ) : null}
      </div>
      {total > 0 ? (
        <span
          aria-hidden="true"
          className="bg-(color:--chatcn-fill-active) flex h-1.5 w-full gap-px overflow-hidden rounded-full"
        >
          {lines.map((line, i) => (
            <span
              key={line.key}
              className={cn("h-full shrink-0", SHADES[i % SHADES.length])}
              style={{ width: `${(line.cost / total) * 100}%` }}
            />
          ))}
        </span>
      ) : null}
      <table className="text-[0.75rem]/[1rem] w-full tabular-nums">
        <thead className="sr-only">
          <tr>
            <th>Item</th>
            <th>Usage</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, i) => (
            <tr key={line.key} className="h-6">
              <td className="text-(color:--chatcn-fg-muted)">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 shrink-0 rounded-full", SHADES[i % SHADES.length])}
                  />
                  {line.label}
                </span>
              </td>
              <td className="text-(color:--chatcn-fg-subtle) text-end">
                {line.tokens !== undefined
                  ? formatTokenCount(line.tokens)
                  : line.count !== undefined
                    ? `${line.count}×`
                    : ""}
              </td>
              <td className="text-(color:--chatcn-fg) w-20 text-end">
                {formatCost(line.cost, currency, locale)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-(color:--chatcn-border) h-8 border-t">
            <th scope="row" className="text-(color:--chatcn-fg) text-start font-medium">
              Total
            </th>
            <td />
            <td className="text-(color:--chatcn-fg) text-end font-medium">
              {formatCost(total, currency, locale)}
            </td>
          </tr>
        </tfoot>
      </table>
      {pricing ? (
        <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">{pricing}</p>
      ) : null}
    </div>
  )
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

/* -------------------------------------------------------------------------------------------------
 * CostDisplay
 * -----------------------------------------------------------------------------------------------*/

/**
 * What a message or a run cost, in tabular figures, with the breakdown one click away: input,
 * cached input, output, reasoning and tool calls, each with tokens and cost. Updates in place
 * while a run is live; numbers never count up.
 */
export function CostDisplay({
  cost,
  breakdown = [],
  currency = "USD",
  locale,
  variant = "message",
  model,
  pricing,
  live = false,
  stats = [],
  className,
  ...props
}: CostDisplayProps) {
  const total = cost ?? breakdown.reduce((sum, line) => sum + line.cost, 0)
  const text = formatCost(total, currency, locale)
  const hasBreakdown = breakdown.length > 0

  const panel = hasBreakdown ? (
    <PopoverContent
      aria-label="Cost breakdown"
      side={variant === "run" ? "bottom" : "top"}
      align="start"
      className="w-72 p-0"
    >
      <CostBreakdown
        lines={breakdown}
        total={total}
        currency={currency}
        locale={locale}
        model={model}
        pricing={pricing}
      />
    </PopoverContent>
  ) : null

  if (variant === "run") {
    return (
      <div
        data-slot="cost-display"
        data-variant="run"
        data-live={live ? "" : undefined}
        // Two shared rows: every caption sits on one baseline and every figure on another, and each
        // column holds a minimum width so live values never push their neighbours.
        className={cn(
          "grid min-w-0 grid-flow-col grid-rows-[auto_auto] items-baseline justify-start gap-x-6 gap-y-0.5 sm:gap-x-8",
          className,
        )}
      >
        <Popover>
          <PopoverTrigger
            disabled={!hasBreakdown}
            // Starts with the visible caption and amount, so voice control can say what it sees.
            aria-label={`${live ? "Cost so far" : "Run cost"} ${text}. Show breakdown`}
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-md) group/cost row-span-2 -mx-2 -my-1 grid grid-rows-subgrid items-baseline justify-items-start px-2 py-1 text-start",
              "hover:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill) transition-colors duration-150",
              "disabled:pointer-events-none",
            )}
            {...props}
          >
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">
              {live ? "Cost so far" : "Run cost"}
            </span>
            <span className="text-[1.5rem]/[2rem] tracking-[-0.022em] text-(color:--chatcn-fg) font-medium tracking-[-0.01em] tabular-nums">
              {text}
            </span>
          </PopoverTrigger>
          {panel}
        </Popover>
        {stats.map((stat) => (
          <div
            key={stat.label}
            data-slot="cost-display-stat"
            className="row-span-2 grid min-w-16 grid-rows-subgrid items-baseline"
          >
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{stat.label}</span>
            <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) whitespace-nowrap tabular-nums">
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    )
  }

  if (!hasBreakdown) {
    return (
      <span
        data-slot="cost-display"
        data-variant="message"
        className={cn("text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums", className)}
      >
        {text}
      </span>
    )
  }

  return (
    <Popover>
      <PopoverTrigger
        data-slot="cost-display"
        data-variant="message"
        aria-label={`${text}, message cost. Show breakdown`}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-xs) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) relative -mx-1 inline-flex h-5 items-center px-1 tabular-nums",
          "hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) data-[popup-open]:bg-(color:--chatcn-fill) data-[popup-open]:text-(color:--chatcn-fg) transition-colors duration-150",
          "pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']",
          className,
        )}
        {...props}
      >
        {text}
      </PopoverTrigger>
      {panel}
    </Popover>
  )
}

export default CostDisplay
