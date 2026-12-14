"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:var(--card, oklch(1 0 0))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:var(--card, oklch(0.205 0 0))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-home-widgets")) {
  const style = document.createElement("style")
  style.id = "chatcn-home-widgets"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Swap: a crossfade in one footprint
 * -----------------------------------------------------------------------------------------------*/

/**
 * Fades the old content out, then the new one in, in the same grid cell, so a line that changes
 * never reflows what is around it and two texts never show through each other. Content with the
 * same `id` updates in place.
 */
export function WidgetSwap({
  id,
  className,
  children,
}: {
  id: string
  className?: string
  children: React.ReactNode
}) {
  const [cur, setCur] = React.useState(id)
  const [prev, setPrev] = React.useState<{ id: string; node: React.ReactNode } | null>(null)
  const last = React.useRef(children)
  if (id !== cur) {
    setPrev({ id: cur, node: last.current })
    setCur(id)
  }
  React.useEffect(() => {
    last.current = children
  })
  React.useEffect(() => {
    if (!prev) return
    // Dropped once it has faded, so a change in width lands while the new content fades in.
    const t = window.setTimeout(() => setPrev(null), 130)
    return () => window.clearTimeout(t)
  }, [prev])
  const layer = "col-start-1 row-start-1 min-w-0 ease-(--chatcn-ease-out) transition-opacity"
  return (
    <span data-slot="widget-swap" className={cn("grid min-w-0", className)}>
      {prev ? (
        <span
          key={`out:${prev.id}`}
          aria-hidden="true"
          className={cn(layer, "opacity-0 duration-[120ms] starting:opacity-100")}
        >
          {prev.node}
        </span>
      ) : null}
      <span
        key={cur}
        className={cn(layer, prev && "delay-[90ms] duration-[180ms] starting:opacity-0")}
      >
        {children}
      </span>
    </span>
  )
}

export interface WidgetProgressProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The task, such as "Researching your Lisbon trip". Two lines at most. */
  title: string
  step?: number
  steps?: number
  /** What the current step is doing, after the step count. */
  detail?: string
  /** 0 to 1. Default `step / steps`. */
  value?: number
  /** A muted line or two under the title: what has been found so far. */
  children?: React.ReactNode
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** A 4 px bar whose fill slides in from the start side, so its rounded end keeps its shape. */
export function WidgetBar({
  value,
  label,
  className,
}: {
  value: number
  label: string
  className?: string
}) {
  const v = clamp(value, 0, 1)
  return (
    <div
      data-slot="widget-bar"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      className={cn(
        "relative h-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--chatcn-fg)_12%,transparent)] [--hw-dir:1] rtl:[--hw-dir:-1] forced-colors:border forced-colors:border-[CanvasText]",
        className,
      )}
    >
      <div
        className="bg-(color:--chatcn-accent) ease-(--chatcn-ease-out) absolute inset-0 rounded-full transition-transform duration-280 motion-reduce:transition-none forced-colors:bg-[CanvasText]"
        style={{ transform: `translateX(calc(var(--hw-dir) * ${((v - 1) * 100).toFixed(2)}%))` }}
      />
    </div>
  )
}

/** The task name, "Step 3 of 5" with what it is doing, and a 4 px bar under them. */
export function WidgetProgress({
  title,
  step,
  steps,
  detail,
  value,
  className,
  children,
  ...props
}: WidgetProgressProps) {
  const v = value ?? (step !== undefined && steps ? step / steps : 0)
  const count = step !== undefined && steps ? `Step ${step} of ${steps}` : null
  return (
    <div
      data-slot="widget-progress"
      className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)}
      {...props}
    >
      <p
        dir="auto"
        className="line-clamp-2 text-[17px] leading-[22px] font-semibold tracking-[-0.015em] text-balance"
      >
        {title}
      </p>
      {children ? (
        <div className="text-(color:--chatcn-fg-muted) mt-0.5 line-clamp-2 text-[15px] leading-5 text-pretty">
          {children}
        </div>
      ) : null}
      <div className="mt-auto flex flex-col gap-2 pt-2">
        <p className="flex h-4 min-w-0 items-baseline gap-1.5 text-[13px] leading-4">
          {count ? <span className="shrink-0 font-medium tabular-nums">{count}</span> : null}
          {detail ? (
            <WidgetSwap id={detail} className="text-(color:--chatcn-fg-muted)">
              <span dir="auto" className="block truncate">
                {detail}
              </span>
            </WidgetSwap>
          ) : null}
        </p>
        <WidgetBar value={v} label={title} />
      </div>
    </div>
  )
}

export interface WidgetListItem {
  id: string
  text: string
}

export interface WidgetListProps extends React.ComponentProps<"ol"> {
  items: readonly (string | WidgetListItem)[]
  /** How many are finished, from the top. The next one is in progress. */
  done?: number
}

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
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

export const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode)

/** 18 px: an empty ring, a half filled one in progress, or a filled disc with a check. */
function ListCheck({ state }: { state: "done" | "active" | "todo" }) {
  const on = state === "done"
  return (
    <span
      aria-hidden="true"
      data-slot="widget-list-check"
      className="relative size-[18px] shrink-0"
    >
      <svg aria-hidden="true" viewBox="0 0 18 18" className="absolute inset-0 size-full">
        <circle
          cx="9"
          cy="9"
          r="8.25"
          fill="none"
          strokeWidth="1.5"
          className="stroke-[color-mix(in_oklab,var(--chatcn-fg)_32%,transparent)] forced-colors:stroke-[CanvasText]"
        />
        <path
          d="M9 3.5a5.5 5.5 0 0 1 0 11Z"
          className={cn(
            "fill-(color:--chatcn-fg) transition-opacity duration-150",
            state === "active" ? "opacity-100" : "opacity-0",
          )}
        />
      </svg>
      <span
        className={cn(
          "bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) ease-(--chatcn-ease-out) absolute inset-0 grid place-items-center rounded-full transition-[opacity,scale] duration-200 motion-reduce:transition-opacity forced-colors:bg-[CanvasText] forced-colors:text-[Canvas]",
          on ? "scale-100 opacity-100" : "scale-75 opacity-0",
        )}
      >
        <CheckIcon
          size={12}
          strokeWidth={2.75}
          className={cn(
            "ease-(--chatcn-ease-out) transition-[clip-path] delay-75 duration-200 motion-reduce:transition-none",
            on ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_100%_0_0)]",
          )}
        />
      </span>
    </span>
  )
}

const STATE_WORDS = { done: "Done", active: "In progress", todo: "To do" } as const

/** Lines whose checks fill in order: done ones fill and dim, the next is half drawn. */
export function WidgetList({ items, done = 0, className, ...props }: WidgetListProps) {
  return (
    <ol
      data-slot="widget-list"
      className={cn("flex min-w-0 flex-col gap-2.5", className)}
      {...props}
    >
      {items.map((item, i) => {
        const it = typeof item === "string" ? { id: item, text: item } : item
        const state = i < done ? "done" : i === done ? "active" : "todo"
        return (
          <li
            key={it.id}
            data-slot="widget-list-item"
            data-state={state}
            className="flex min-w-0 items-center gap-2.5"
          >
            <ListCheck state={state} />
            <span
              dir="auto"
              className={cn(
                "min-w-0 truncate text-[15px] leading-5",
                state === "done" ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg)",
                state === "active" && "font-medium",
              )}
            >
              <span className="sr-only">{`${STATE_WORDS[state]}: `}</span>
              {it.text}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

/** The quiet line at the top of a home widget: a 14 px icon and who is reporting. */
export function WidgetLabel({
  icon,
  className,
  children,
  ...props
}: React.ComponentProps<"p"> & { icon?: React.ReactNode }) {
  return (
    <p
      data-slot="widget-label"
      className={cn(
        "text-(color:--chatcn-fg-muted) flex h-4 min-w-0 items-center gap-1.5 text-[13px] leading-4 font-medium [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="min-w-0 truncate">{children}</span>
    </p>
  )
}

export interface WidgetGaugeProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** 0 to 100. */
  value: number
  /** The accessible name, such as "Research". */
  label: string
  /** Diameter in viewport px. Default 72, the circular lock size. */
  size?: number
  /** Ring width. Default 6. */
  stroke?: number
  /** Replaces the centre. Default: the percentage, and a check at 100. */
  children?: React.ReactNode
  /** A small word under the number. */
  caption?: string
}

/**
 * A ring that fills clockwise from the top. It is a `progressbar`: the value is real progress, and
 * the fill eases between reports so a stepped feed reads as one calm sweep. The figures are
 * tabular, so the number never shifts as it climbs.
 */
export function WidgetGauge({
  value,
  label,
  size = 72,
  stroke = 6,
  caption,
  children,
  className,
  style,
  ...props
}: WidgetGaugeProps) {
  const v = clamp(value, 0, 100)
  const done = v >= 100
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const centre = children ?? (
    <WidgetSwap id={done ? "done" : "value"} className="place-items-center">
      {done ? (
        <CheckIcon size={Math.round(size * 0.36)} strokeWidth={2.25} />
      ) : (
        <span className="flex flex-col items-center">
          <span
            dir="ltr"
            className="flex items-baseline font-semibold tracking-[-0.02em] tabular-nums"
            style={{ fontSize: Math.round(size * 0.28), lineHeight: 1 }}
          >
            {Math.round(v)}
            <span className="ms-px text-[0.5em] font-medium tracking-normal">%</span>
          </span>
          {caption ? (
            <span className="text-(color:--chatcn-fg-muted) mt-0.5 text-[10px] leading-3 font-medium">
              {caption}
            </span>
          ) : null}
        </span>
      )}
    </WidgetSwap>
  )
  return (
    <div
      data-slot="widget-gauge"
      data-state={done ? "done" : "running"}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      className={cn("relative grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 -rotate-90 overflow-visible"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-[color-mix(in_oklab,var(--chatcn-fg)_14%,transparent)] forced-colors:stroke-[GrayText]"
        />
        <circle
          data-slot="widget-gauge-fill"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          className={cn(
            "stroke-(color:--chatcn-accent) ease-(--chatcn-ease-out) transition-[stroke-dashoffset,opacity] duration-280 motion-reduce:transition-none forced-colors:stroke-[CanvasText]",
            v === 0 && "opacity-0",
          )}
        />
      </svg>
      <span className="relative min-w-0">{centre}</span>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Geometry (viewport px, laid out for a 393 wide phone screen with 48 px corners)
 * -----------------------------------------------------------------------------------------------*/

export type HomeWidgetSize = "small" | "medium" | "large" | "inline" | "circular" | "rectangular"

export type HomeWidgetTone = "default" | "tinted"

/* -------------------------------------------------------------------------------------------------
 * Screens
 * -----------------------------------------------------------------------------------------------*/

export interface ScreenWidget {
  id: string
  size: HomeWidgetSize
  /** The widget's accessible name. */
  label: string
  tone?: HomeWidgetTone
  announce?: string
  /** Home only: the 1 based grid column (1 or 3 for a small) and row. Left out, it flows. */
  col?: number
  row?: number
  content: React.ReactNode
}

export interface LockScreenProps extends React.ComponentProps<"div"> {
  /** Default "9:41". */
  time?: string
  /** The line over the clock, such as "Tuesday 17 November", or "Tue 17" beside an inline widget. */
  date: string
  /** One line beside the date. */
  inline?: Omit<ScreenWidget, "id" | "size" | "col" | "row" | "tone">
  /** Up to four slots under the clock: a circular widget takes one, a rectangular one takes two. */
  widgets?: readonly ScreenWidget[]
  /** The flashlight and camera buttons in the bottom corners. Default `true`. */
  controls?: boolean
}

/** The wallpaper: one flat neutral, a step off the widget cards in each theme. */
const WALL = "[--hw-wall:var(--chatcn-fill)] dark:[--hw-wall:var(--chatcn-bg)] bg-(--hw-wall)"

/* -------------------------------------------------------------------------------------------------
 * HomeWidget
 * -----------------------------------------------------------------------------------------------*/

export interface HomeWidgetProps extends React.ComponentProps<"div"> {
  /** Home: `small`, `medium`, `large`. Lock: `inline`, `circular`, `rectangular`. Default `small`. */
  size?: HomeWidgetSize
  /** Home sizes only. `tinted` puts the content on a muted fill with no hairline. */
  tone?: HomeWidgetTone
  /** The widget's accessible name, such as the task it reports on. */
  label?: string
  /** Read out politely when it changes, such as "2 options ready" on completion. */
  announce?: string
}

const SIZES: Record<HomeWidgetSize, { w?: number; h?: number; span?: [number, number] }> = {
  small: { w: 155, h: 155, span: [2, 2] },
  medium: { w: 345, h: 155, span: [4, 2] },
  large: { w: 345, h: 345, span: [4, 4] },
  circular: { w: 72, h: 72 },
  rectangular: { w: 160, h: 72 },
  inline: {},
}

const isHome = (size: HomeWidgetSize) => Boolean(SIZES[size].span)

/**
 * The dock, the search pill and the lock discs: a light veil of ink over the wallpaper, lighter in
 * dark so the cards above it still read as the raised surface.
 */
const VEIL =
  "bg-[color-mix(in_oklab,var(--chatcn-fg)_6%,transparent)] dark:bg-[color-mix(in_oklab,var(--chatcn-fg)_4%,transparent)]"

/**
 * One widget at a standard phone size. Home sizes are cards with 24 px corners and 16 px padding,
 * so anything inside with a fill takes 8 px corners. Lock sizes have no card: they sit on the
 * wallpaper in one ink, the way lock screen widgets do.
 */
export function HomeWidget({
  size = "small",
  tone = "default",
  label,
  announce,
  className,
  style,
  children,
  ...props
}: HomeWidgetProps) {
  const home = isHome(size)
  const { w, h } = SIZES[size]
  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled group of widget content, not a form
    <div
      data-slot="home-widget"
      data-size={size}
      data-tone={home ? tone : undefined}
      role="group"
      aria-label={label}
      className={cn(
        "text-(color:--chatcn-fg) relative min-w-0 shrink-0",
        home &&
          "rounded-(--chatcn-radius-2xl) flex flex-col overflow-hidden p-4 forced-colors:border forced-colors:border-[CanvasText]",
        home &&
          (tone === "tinted"
            ? "bg-(color:--chatcn-fill-active)"
            : "bg-(color:--chatcn-card) dark:bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-border)"),
        size === "circular" && cn("grid place-items-center rounded-full", VEIL),
        size === "rectangular" && "flex flex-col justify-center",
        size === "inline" && "inline-flex max-w-full items-center gap-1.5",
        className,
      )}
      style={{ width: w, height: h, ...style }}
      {...props}
    >
      {children}
      {announce !== undefined ? (
        <span aria-live="polite" className="sr-only">
          {announce}
        </span>
      ) : null}
    </div>
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"M7.12 3h9.76A1.13 1.13 0 0 1 18 4.12v.81a1 1 0 0 1-.18.58l-2.55 3.6a1.5 1.5 0 0 0-.27.87v9.52a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 19.5V9.98a1.5 1.5 0 0 0-.27-.87l-2.55-3.6A1 1 0 0 1 6 4.93v-.81A1.13 1.13 0 0 1 7.12 3"}],
  ["path", {"d":"M12 12.75v2"}],
]

const FlashlightIcon: Icon = /* @__PURE__ */ createIcon("flashlight", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M5.25 7.5h1.03a1.25 1.25 0 0 0 1.08-.62l1.03-1.76a1.25 1.25 0 0 1 1.08-.62h5.06a1.25 1.25 0 0 1 1.08.62l1.03 1.76a1.25 1.25 0 0 0 1.08.62h1.03a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5H5.25a2.5 2.5 0 0 1-2.5-2.5v-7a2.5 2.5 0 0 1 2.5-2.5"}],
  ["path", {"d":"M8.5 13.25a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0"}],
]

const CameraIcon: Icon = /* @__PURE__ */ createIcon("camera", iconNode3)

/** Forced colours drop the veil, so the shapes it draws keep an outline. */
const VEIL_EDGE = "forced-colors:border forced-colors:border-[CanvasText]"

/**
 * A lock screen: the date line, a large clock and a row of lock widgets under it, on the same flat
 * wallpaper as the home screen. The two buttons at the foot sit on circles that share the screen
 * corners' centres.
 */
export function LockScreen({
  time = "9:41",
  date,
  inline,
  widgets = [],
  controls = true,
  className,
  children,
  ...props
}: LockScreenProps) {
  const dateRef = React.useRef<HTMLDivElement>(null)
  // The date line is centred, so when the inline widget's text changes width the line would jump.
  // It glides to its new place instead, with a transform from where it was.
  React.useEffect(() => {
    const row = dateRef.current
    if (!row || typeof ResizeObserver === "undefined") return
    let left = row.offsetLeft
    const ro = new ResizeObserver(() => {
      const now = row.offsetLeft
      const dx = left - now
      left = now
      if (!dx || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
      row.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], {
        duration: 220,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      })
    })
    ro.observe(row)
    return () => ro.disconnect()
  }, [])
  return (
    <div
      data-slot="lock-screen"
      className={cn("text-(color:--chatcn-fg) relative size-full overflow-hidden", WALL, className)}
      {...props}
    >
      <div className="absolute inset-x-0 top-[66px] flex flex-col items-center">
        <div
          ref={dateRef}
          data-slot="lock-screen-date"
          className="flex h-[22px] max-w-[345px] min-w-0 items-center gap-2 text-[17px] leading-[22px] font-medium tracking-[-0.01em]"
        >
          <span className="shrink-0">{date}</span>
          {inline ? (
            <HomeWidget
              size="inline"
              label={inline.label}
              announce={inline.announce}
              className="text-(color:--chatcn-fg-muted)"
            >
              {inline.content}
            </HomeWidget>
          ) : null}
        </div>
        <p
          data-slot="lock-screen-clock"
          className="mt-0.5 text-[84px] leading-[88px] font-normal tracking-[-0.04em] tabular-nums"
        >
          {time}
        </p>
        {widgets.length ? (
          <div data-slot="lock-screen-widgets" className="mt-3 flex items-center gap-4">
            {widgets.map((w) => (
              <HomeWidget
                key={w.id}
                size={isHome(w.size) || w.size === "inline" ? "circular" : w.size}
                label={w.label}
                announce={w.announce}
              >
                {w.content}
              </HomeWidget>
            ))}
          </div>
        ) : null}
      </div>
      {children}
      {controls ? (
        <div aria-hidden="true" data-slot="lock-screen-controls">
          {[FlashlightIcon, CameraIcon].map((Icon, i) => (
            <span
              key={i ? "camera" : "flashlight"}
              className={cn(
                "absolute bottom-[23px] grid size-[50px] place-items-center rounded-full",
                i === 0 ? "start-[23px]" : "end-[23px]",
                VEIL,
                VEIL_EDGE,
              )}
            >
              <Icon size={22} strokeWidth={1.75} />
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export interface HomeScreenProps extends React.ComponentProps<"div"> {
  widgets?: readonly ScreenWidget[]
  /** Icons for the app squares that fill the free cells, in order. Default: a set of kit icons. */
  apps?: readonly React.ReactNode[]
  /** Four icons for the dock, or `false` for none. */
  dock?: readonly React.ReactNode[] | false
  /** The pill between the grid and the dock. Default "Search"; `false` hides it. */
  search?: string | false
  /** Grid rows. Default 6. */
  rows?: number
}

const iconNode4: IconNode = [
  ["path", {"d":"M5.75 5h12.5a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3"}],
  ["path", {"d":"m3.75 7.5 6.86 4.58a2.5 2.5 0 0 0 2.78 0l6.86-4.58"}],
]

const MailIcon: Icon = /* @__PURE__ */ createIcon("mail", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M11 4.75h2"}],
  ["path", {"d":"M18.98 4.92A3 3 0 0 1 21 7.75V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.75a3 3 0 0 1 2.02-2.83"}],
  ["path", {"d":"M8 2.5V7"}],
  ["path", {"d":"M16 2.5V7"}],
  ["path", {"d":"M6.25 10.25h11.5"}],
]

const CalendarIcon: Icon = /* @__PURE__ */ createIcon("calendar", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"M6.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.5 18 5.59-5.59a2 2 0 0 1 2.82 0L18 15.5"}],
]

const ImageIcon: Icon = /* @__PURE__ */ createIcon("image", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"m3.92 5.12 4.5-1.88a1.5 1.5 0 0 1 1.16 0l4.84 2.02a1.5 1.5 0 0 0 1.16 0l3.34-1.39A1.5 1.5 0 0 1 21 5.25V17.5a1.5 1.5 0 0 1-.92 1.38l-4.5 1.88a1.5 1.5 0 0 1-1.16 0l-4.84-2.02a1.5 1.5 0 0 0-1.16 0l-3.34 1.39A1.5 1.5 0 0 1 3 18.75V6.5a1.5 1.5 0 0 1 .92-1.38"}],
  ["path", {"d":"M9 6v9.5"}],
  ["path", {"d":"M15 8.5V18"}],
]

export const MapIcon: Icon = /* @__PURE__ */ createIcon("map", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 6.75v4.26a1.75 1.75 0 0 0 .85 1.5l2.9 1.74"}],
]

const ClockIcon: Icon = /* @__PURE__ */ createIcon("clock", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M10.25 20.5a3.75 3.75 0 0 1-.22-7.49 4.75 4.75 0 0 1 9.47.57 3.5 3.5 0 0 1-.75 6.92z"}],
  ["path", {"d":"M6.31 11.23a3.5 3.5 0 0 1 4.37-5.47"}],
  ["path", {"d":"m4.43 12.57-1.06 1.06"}],
  ["path", {"d":"M2.75 8.5h-1.5"}],
  ["path", {"d":"M4.43 4.43 3.37 3.37"}],
  ["path", {"d":"M8.5 2.75v-1.5"}],
  ["path", {"d":"m12.57 4.43 1.06-1.06"}],
]

const CloudSunIcon: Icon = /* @__PURE__ */ createIcon("cloud-sun", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"M7.5 2.5H17A2.5 2.5 0 0 1 19.5 5v14a2.5 2.5 0 0 1-2.5 2.5H7.5A2.5 2.5 0 0 1 5 19V5a2.5 2.5 0 0 1 2.5-2.5"}],
  ["path", {"d":"M2.75 7H5"}],
  ["path", {"d":"M2.75 12H5"}],
  ["path", {"d":"M2.75 17H5"}],
  ["path", {"d":"M15.5 2.5v19"}],
]

const NotebookIcon: Icon = /* @__PURE__ */ createIcon("notebook", iconNode10)

const iconNode11: IconNode = [
  ["path", {"d":"M2.75 5.5A1.5 1.5 0 0 1 4.25 4H8a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3.75a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5H15a3 3 0 0 0-3 3 3 3 0 0 0-3-3H4.25a1.5 1.5 0 0 1-1.5-1.5Z"}],
  ["path", {"d":"M12 11v7"}],
]

const BookOpenIcon: Icon = /* @__PURE__ */ createIcon("book-open", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"M5.75 5h12.5a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3"}],
  ["path", {"d":"M21.25 10h-2.5a2.5 2.5 0 0 0-2.5 2.5 2.5 2.5 0 0 0 2.5 2.5h2.5"}],
]

const WalletIcon: Icon = /* @__PURE__ */ createIcon("wallet", iconNode12)

const iconNode13: IconNode = [
  ["path", {"d":"M3.5 15v-3a8.5 8.5 0 0 1 17 0v3"}],
  ["path", {"d":"M5.5 14h.75a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2"}],
  ["path", {"d":"M17.75 14h.75a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-.75a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2"}],
]

const HeadphonesIcon: Icon = /* @__PURE__ */ createIcon("headphones", iconNode13)

const iconNode14: IconNode = [
  ["path", {"d":"M7 2.5h10A2.5 2.5 0 0 1 19.5 5v14a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M8.25 6.75h7.5"}],
  ["path", {"d":"M8.25 11.25h.01"}],
  ["path", {"d":"M12 11.25h.01"}],
  ["path", {"d":"M15.75 11.25h.01"}],
  ["path", {"d":"M8.25 14.25h.01"}],
  ["path", {"d":"M12 14.25h.01"}],
  ["path", {"d":"M8.25 17.25h.01"}],
  ["path", {"d":"M12 17.25h.01"}],
  ["path", {"d":"M15.75 14.25v3"}],
]

const CalculatorIcon: Icon = /* @__PURE__ */ createIcon("calculator", iconNode14)

const iconNode15: IconNode = [
  ["path", {"d":"m9.17 5.26.2-.98a1.5 1.5 0 0 1 1.47-1.21h2.32a1.5 1.5 0 0 1 1.47 1.21l.2.98a1.5 1.5 0 0 0 .72 1.01l-.37-.21a1.5 1.5 0 0 0 1.24.12l.95-.32a1.5 1.5 0 0 1 1.79.67l1.16 2.01a1.5 1.5 0 0 1-.31 1.88l-.76.66a1.5 1.5 0 0 0-.52 1.13v-.42a1.5 1.5 0 0 0 .52 1.13l.76.66a1.5 1.5 0 0 1 .31 1.88l-1.16 2.01a1.5 1.5 0 0 1-1.79.67l-.95-.32a1.5 1.5 0 0 0-1.24.12l.37-.21a1.5 1.5 0 0 0-.72 1.01l-.2.98a1.5 1.5 0 0 1-1.47 1.21h-2.32a1.5 1.5 0 0 1-1.47-1.21l-.2-.98a1.5 1.5 0 0 0-.72-1.01l.37.21a1.5 1.5 0 0 0-1.24-.12l-.95.32a1.5 1.5 0 0 1-1.79-.67l-1.16-2.01a1.5 1.5 0 0 1 .31-1.88l.76-.66a1.5 1.5 0 0 0 .52-1.13v.42a1.5 1.5 0 0 0-.52-1.13l-.76-.66a1.5 1.5 0 0 1-.31-1.88l1.16-2.01a1.5 1.5 0 0 1 1.79-.67l.95.32a1.5 1.5 0 0 0 1.24-.12l-.37.21a1.5 1.5 0 0 0 .72-1.01"}],
  ["path", {"d":"M9.25 12a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
]

const SettingsIcon: Icon = /* @__PURE__ */ createIcon("settings", iconNode15)

const DEFAULT_APPS = [
  MailIcon,
  CalendarIcon,
  ImageIcon,
  CameraIcon,
  MapIcon,
  ClockIcon,
  CloudSunIcon,
  NotebookIcon,
  BookOpenIcon,
  WalletIcon,
  HeadphonesIcon,
  CalculatorIcon,
  SettingsIcon,
]

const draw = (Icon: (typeof DEFAULT_APPS)[number]) => <Icon strokeWidth={1.5} />

const iconNode16: IconNode = [
  ["path", {"d":"M19 21A16 16 0 0 1 3 5a2 2 0 0 1 2-2h2.33a1.5 1.5 0 0 1 1.45 1.14L9.5 7a1.5 1.5 0 0 1-.6 1.59L7.25 9.75a12.67 12.67 0 0 0 7 7l1.16-1.65a1.5 1.5 0 0 1 1.59-.6l2.86.72A1.5 1.5 0 0 1 21 16.67V19a2 2 0 0 1-2 2"}],
]

const PhoneIcon: Icon = /* @__PURE__ */ createIcon("phone", iconNode16)

const iconNode17: IconNode = [
  ["path", {"d":"M4.21 16a9 9 0 1 1 3.29 3.29l-2.6.9a1 1 0 0 1-1.31-1.15z"}],
]

const MessageCircleIcon: Icon = /* @__PURE__ */ createIcon("message-circle", iconNode17)

const iconNode18: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m15.03 10.31-1.38 2.87a1 1 0 0 1-.47.47l-2.87 1.38a1 1 0 0 1-1.34-1.34l1.38-2.87a1 1 0 0 1 .47-.47l2.87-1.38a1 1 0 0 1 1.34 1.34"}],
]

const CompassIcon: Icon = /* @__PURE__ */ createIcon("compass", iconNode18)

const iconNode19: IconNode = [
  ["path", {"d":"M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M15 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M9 18V6.27a1.5 1.5 0 0 1 1.25-1.48l9-1.5A1.5 1.5 0 0 1 21 4.77V16"}],
]

const MusicIcon: Icon = /* @__PURE__ */ createIcon("music", iconNode19)

const DEFAULT_DOCK = [PhoneIcon, MessageCircleIcon, CompassIcon, MusicIcon]

const GRID_TOP = 72

/**
 * The home grid: four 60 px cells with 35 px gaps, 24 px in from each side. Widgets span whole
 * cells, so their edges line up with the app squares, and the 24 px margin under a 24 px widget
 * corner makes it concentric with the 48 px screen corner.
 */
const CELL = 60

const GAP = 35

function AppSquare({ icon }: { icon: React.ReactNode }) {
  return (
    <span
      data-slot="home-screen-app"
      className="rounded-(--chatcn-radius-xl) bg-(color:--chatcn-card) dark:bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-border) text-(color:--chatcn-fg-subtle) grid size-[60px] place-items-center forced-colors:border forced-colors:border-[CanvasText] [&_svg]:size-7"
    >
      {icon}
    </span>
  )
}

/** The dock: inset 8 with 40 px ends, concentric with the screen corners. */
const DOCK_H = 80

const DOCK_INSET = 8

const iconNode20: IconNode = [
  ["path", {"d":"M4 10.75a6.75 6.75 0 1 0 13.5 0 6.75 6.75 0 1 0-13.5 0"}],
  ["path", {"d":"m15.75 15.75 4.5 4.5"}],
]

const SearchIcon: Icon = /* @__PURE__ */ createIcon("search", iconNode20)

/**
 * A home screen: a 4 column grid of 60 px app squares with widgets placed by span, a search pill
 * and a dock of four. Fills its parent (inside `PlainScreen`, a 393 by 852 viewport). The squares
 * are blank with one muted kit icon each; they are decoration, so only the widgets are read out.
 */
export function HomeScreen({
  widgets = [],
  apps,
  dock,
  search = "Search",
  rows = 6,
  className,
  children,
  ...props
}: HomeScreenProps) {
  let used = 0
  for (const w of widgets) {
    const span = SIZES[w.size].span
    if (span) used += span[0] * span[1]
  }
  const free = Math.max(0, rows * 4 - used)
  const icons =
    apps ??
    Array.from({ length: free }, (_, i) => draw(DEFAULT_APPS[i % DEFAULT_APPS.length] ?? MailIcon))
  const dockIcons = dock === false ? [] : (dock ?? DEFAULT_DOCK.map(draw))
  const gridBottom = GRID_TOP + rows * CELL + (rows - 1) * GAP
  return (
    <div
      data-slot="home-screen"
      className={cn("text-(color:--chatcn-fg) relative size-full overflow-hidden", WALL, className)}
      {...props}
    >
      <div
        data-slot="home-screen-grid"
        className="absolute inset-x-0 mx-auto w-fit"
        style={{
          display: "grid",
          gridAutoFlow: "dense",
          top: GRID_TOP,
          gridTemplateColumns: `repeat(4, ${CELL}px)`,
          gridAutoRows: CELL,
          gap: GAP,
        }}
      >
        {widgets.map((w) => {
          const span = SIZES[w.size].span ?? [2, 2]
          return (
            <HomeWidget
              key={w.id}
              size={isHome(w.size) ? w.size : "small"}
              tone={w.tone}
              label={w.label}
              announce={w.announce}
              style={{
                gridColumn: `${w.col ?? "auto"} / span ${span[0]}`,
                gridRow: `${w.row ?? "auto"} / span ${span[1]}`,
              }}
            >
              {w.content}
            </HomeWidget>
          )
        })}
        {icons.slice(0, free).map((icon, i) => (
          // Decorative squares in a fixed order; their place is their identity.
          <span key={i} aria-hidden="true" className="contents">
            <AppSquare icon={icon} />
          </span>
        ))}
      </div>
      {search ? (
        <span
          data-slot="home-screen-search"
          aria-hidden="true"
          className={cn(
            "text-(color:--chatcn-fg-muted) absolute start-1/2 flex h-[30px] -translate-x-1/2 items-center gap-1 rounded-full ps-2.5 pe-3 text-[13px] leading-4 font-medium rtl:translate-x-1/2",
            VEIL,
            VEIL_EDGE,
          )}
          style={{ top: `calc((${gridBottom}px + 100% - ${DOCK_H + DOCK_INSET}px) / 2 - 15px)` }}
        >
          <SearchIcon size={14} strokeWidth={2} />
          {search}
        </span>
      ) : null}
      {dockIcons.length ? (
        <div
          data-slot="home-screen-dock"
          aria-hidden="true"
          className={cn("absolute grid place-content-center rounded-full", VEIL, VEIL_EDGE)}
          style={{
            insetInline: DOCK_INSET,
            bottom: DOCK_INSET,
            height: DOCK_H,
            gridTemplateColumns: `repeat(4, ${CELL}px)`,
            columnGap: GAP,
          }}
        >
          {dockIcons.slice(0, 4).map((icon, i) => (
            <AppSquare key={i} icon={icon} />
          ))}
        </div>
      ) : null}
      {children}
    </div>
  )
}

export default HomeScreen
