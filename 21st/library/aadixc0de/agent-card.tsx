"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-agent-card")) {
  const style = document.createElement("style")
  style.id = "chatcn-agent-card"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type AgentStatus = "idle" | "running" | "waiting" | "done" | "failed" | "offline"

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
  ["path", {"d":"M6.25 14.5V8.25A1.75 1.75 0 0 1 8 6.5a1.75 1.75 0 0 1 1.75 1.75v3.25"}],
  ["path", {"d":"M9.75 11V6a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 13.25 6v5"}],
  ["path", {"d":"M13.25 11V7A1.75 1.75 0 0 1 15 5.25 1.75 1.75 0 0 1 16.75 7v4.5"}],
  ["path", {"d":"M16.75 12v-2a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 20.25 10v6.75a4.5 4.5 0 0 1-4.5 4.5H10.1a3 3 0 0 1-2.25-1.01l-4.32-4.89a1.25 1.25 0 0 1-.2-1.33l.02-.06a1.25 1.25 0 0 1 1.91-.48l.99.77"}],
]

const HandIcon: Icon = /* @__PURE__ */ createIcon("hand", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode3)

const STATUS_TEXT: Record<AgentStatus, string> = {
  idle: "Idle",
  running: "Running",
  waiting: "Waiting for input",
  done: "Done",
  failed: "Failed",
  offline: "Offline",
}

/* -------------------------------------------------------------------------------------------------
 * Status
 * -----------------------------------------------------------------------------------------------*/

/**
 * Status in the kit's shared vocabulary: blue works, amber needs you, green is done, red failed.
 * The glyph carries the hue and the label always says it in words.
 */
export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  let glyph: React.ReactNode
  switch (status) {
    case "running":
      glyph = <Spinner className="text-(color:--chatcn-blue) size-3.5" />
      break
    case "waiting":
      glyph = <HandIcon className="text-(color:--chatcn-amber) size-3.5" />
      break
    case "done":
      glyph = <CheckIcon className="text-(color:--chatcn-green) size-3.5" />
      break
    case "failed":
      glyph = <CircleXIcon className="text-(color:--chatcn-red) size-3.5" />
      break
    case "offline":
      glyph = <span className="bg-(color:--chatcn-fg-faint) size-1.5 rounded-full" />
      break
    default:
      glyph = (
        <span className="size-2 rounded-full shadow-[inset_0_0_0_1.5px_var(--chatcn-border-strong)]" />
      )
  }
  return (
    <span
      data-slot="agent-status"
      data-agent-status={status}
      className={cn(
        "text-[0.75rem]/[1rem] inline-flex shrink-0 items-center gap-1.5",
        status === "running" || status === "waiting" ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle)",
        status === "failed" && "text-(color:--chatcn-red)",
      )}
    >
      <span aria-hidden="true" className="grid size-3.5 place-items-center">
        {glyph}
      </span>
      {STATUS_TEXT[status]}
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Monogram
 * -----------------------------------------------------------------------------------------------*/

function initialsOf(name: string) {
  const words = name
    .replace(/\bagent\b/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const source = words.length > 0 ? words : [name]
  return source
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("")
}

/**
 * A stable, color-free mark for an agent: one or two letters on a neutral disc. Agents stay
 * distinguishable without hue, which is the point in a monochrome kit.
 */
export function AgentMonogram({
  name,
  size = "md",
  className,
}: {
  name: string
  size?: "sm" | "md"
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      data-slot="agent-monogram"
      className={cn(
        "bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) shadow-(--chatcn-shadow-border) grid shrink-0 place-items-center rounded-full font-medium select-none",
        size === "md" ? "text-[0.8125rem]/[1.25rem] size-8" : "text-[0.75rem]/[1rem] size-6",
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  )
}

export interface AgentCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  name: string
  /** What the agent is for, in a sentence or two. */
  description?: React.ReactNode
  /** Model id, set in mono: "claude-sonnet-5-5". */
  model?: React.ReactNode
  /** Tool names the agent may call. */
  tools?: string[]
  /** How many tools show before "+3". Default 4. */
  maxTools?: number
  status?: AgentStatus
  /** Your own mark for the agent. Defaults to a neutral monogram from the name. */
  avatar?: React.ReactNode
  /** `card` for a profile, `row` for a roster or picker. */
  variant?: "card" | "row"
  /** Buttons at the end of the card footer or row. */
  actions?: React.ReactNode
}

const iconNode4: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"m12.88 7.88 3.24 3.24a1.25 1.25 0 0 1 0 1.76l-3.24 3.24a1.25 1.25 0 0 1-1.76 0l-3.24-3.24a1.25 1.25 0 0 1 0-1.76l3.24-3.24a1.25 1.25 0 0 1 1.76 0"}],
]

const ModelIcon: Icon = /* @__PURE__ */ createIcon("model", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M19.76 6.79a5.25 5.25 0 0 1-7.16 6.88l-6.22 6.21a1.6 1.6 0 0 1-2.26-2.26l6.21-6.22a5.25 5.25 0 0 1 6.88-7.16l-2.42 2.43 2.54 2.54Z"}],
]

const ToolIcon: Icon = /* @__PURE__ */ createIcon("tool", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * Tools
 * -----------------------------------------------------------------------------------------------*/

function ToolChip({ children, enter }: { children: React.ReactNode; enter?: boolean }) {
  return (
    <li
      className={cn(
        "rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) inline-flex h-5 items-center px-1.5 font-mono",
        enter && "ease-(--chatcn-ease-out) transition-opacity duration-150 starting:opacity-0",
      )}
    >
      {children}
    </li>
  )
}

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "rounded-(--chatcn-radius-sm) bg-(color:--chatcn-fg) text-[0.75rem]/[1rem] text-(color:--chatcn-bg) shadow-(--chatcn-shadow-md) flex max-w-xs origin-(--transform-origin) items-center gap-2 px-2 py-1 font-medium text-pretty",
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-125",
              "data-[ending-style]:scale-97 data-[ending-style]:opacity-0 data-[ending-style]:duration-100 data-[starting-style]:scale-97 data-[starting-style]:opacity-0",
              // Once one tooltip is open, the next appears without animation. Reduced motion keeps
              // only the fade.
              "data-[instant]:transition-none motion-reduce:transition-opacity motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100",
            )}
          >
            {content}
            {shortcut ? <span className="font-normal opacity-60">{shortcut}</span> : null}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

/**
 * Tool chips past `max` fold behind +N. The tooltip previews them; a click opens the rest in place,
 * fading in where they belong, and the same button folds them again.
 */
function AgentTools({ tools, max }: { tools: string[]; max: number }) {
  const [expanded, setExpanded] = React.useState(false)
  const shown = expanded ? tools : tools.slice(0, max)
  const rest = tools.slice(max)
  const toggle = (
    <button
      type="button"
      aria-expanded={expanded}
      aria-label={
        expanded ? "Show fewer tools" : `Show ${rest.length} more tools: ${rest.join(", ")}`
      }
      onClick={() => setExpanded((v) => !v)}
      className="chatcn-focus rounded-(--chatcn-radius-xs) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover) ease-(--chatcn-ease-standard) inline-flex h-5 items-center px-1.5 tabular-nums transition-colors duration-150 pointer-coarse:h-8"
    >
      {expanded ? "Fewer" : `+${rest.length}`}
    </button>
  )
  return (
    <ul aria-label="Tools" className="flex min-w-0 flex-wrap gap-1">
      {shown.map((tool, i) => (
        <ToolChip key={tool} enter={i >= max}>
          {tool}
        </ToolChip>
      ))}
      {rest.length > 0 ? (
        <li className="inline-flex">
          {expanded ? toggle : <Tooltip content={rest.join(", ")}>{toggle}</Tooltip>}
        </li>
      ) : null}
    </ul>
  )
}

/* -------------------------------------------------------------------------------------------------
 * AgentCard
 * -----------------------------------------------------------------------------------------------*/

/**
 * Who an agent is: name, what it does, the model behind it, the tools it may call and what it is
 * doing now. `card` for a profile or a picker grid, `row` for a roster.
 */
export function AgentCard({
  name,
  description,
  model,
  tools,
  maxTools = 4,
  status,
  avatar,
  variant = "card",
  actions,
  className,
  ...props
}: AgentCardProps) {
  const id = React.useId()
  const mark = avatar ?? <AgentMonogram name={name} size={variant === "row" ? "sm" : "md"} />

  if (variant === "row") {
    return (
      // biome-ignore lint/a11y/useSemanticElements: a labelled group of agent details, not a form
      <div
        role="group"
        aria-labelledby={`${id}-name`}
        data-slot="agent-card"
        data-variant="row"
        className={cn(
          "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-h-11 min-w-0 items-center gap-3 px-2 py-1.5",
          className,
        )}
        {...props}
      >
        {mark}
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span id={`${id}-name`} className="shrink-0 truncate font-medium">
            {name}
          </span>
          {model ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate font-mono">
              {model}
            </span>
          ) : null}
        </span>
        {status ? <AgentStatusBadge status={status} /> : null}
        {actions ? <span className="flex shrink-0 items-center gap-1">{actions}</span> : null}
      </div>
    )
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled group of agent details, not a form
    <div
      role="group"
      aria-labelledby={`${id}-name`}
      data-slot="agent-card"
      data-variant="card"
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex min-w-0 flex-col gap-3 p-4",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-start gap-3">
        {mark}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex min-h-5 min-w-0 items-center gap-2">
            <h3 id={`${id}-name`} className="min-w-0 flex-1 truncate font-medium">
              {name}
            </h3>
            {status ? <AgentStatusBadge status={status} /> : null}
          </div>
          {description ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) line-clamp-3 text-pretty">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      {model || (tools && tools.length > 0) ? (
        <dl className="text-[0.8125rem]/[1.25rem] grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-2 ps-11">
          {model ? (
            <>
              <dt className="text-(color:--chatcn-fg-subtle) flex h-5 items-center gap-1.5">
                <ModelIcon aria-hidden="true" className="size-3.5" />
                Model
              </dt>
              <dd className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg) flex min-h-5 min-w-0 items-center truncate font-mono">
                {model}
              </dd>
            </>
          ) : null}
          {tools && tools.length > 0 ? (
            <>
              <dt className="text-(color:--chatcn-fg-subtle) flex h-5 items-center gap-1.5">
                <ToolIcon aria-hidden="true" className="size-3.5" />
                Tools
              </dt>
              <dd className="min-w-0">
                <AgentTools tools={tools} max={maxTools} />
              </dd>
            </>
          ) : null}
        </dl>
      ) : null}

      {actions ? (
        <div className="flex items-center justify-end gap-1.5 ps-11">{actions}</div>
      ) : null}
    </div>
  )
}

export default AgentCard
