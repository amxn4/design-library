"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:var(--card, oklch(1 0 0))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:var(--card, oklch(0.205 0 0))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-takeover-banner")) {
  const style = document.createElement("style")
  style.id = "chatcn-takeover-banner"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/**
 * Who drives the browser.
 * - `agent`: the agent is clicking and typing. The banner inverts so it is impossible to miss.
 * - `paused`: the agent stopped and waits. Nothing moves until someone resumes or takes over.
 * - `user`: you are in control. The agent watches nothing; screenshots are paused.
 */
export type TakeoverMode = "agent" | "paused" | "user"

export interface TakeoverBannerProps extends Omit<React.ComponentProps<"section">, "title"> {
  mode: TakeoverMode
  /** Who is driving in `agent` mode, for example "Claude" or "Research agent". Default "The agent". */
  agentName?: string
  /** Site or app being controlled, set in mono. */
  target?: React.ReactNode
  /** Replace the main line. */
  title?: React.ReactNode
  /** Replace the secondary line. */
  description?: React.ReactNode
  onTakeOver?: () => void
  onPause?: () => void
  onResume?: () => void
  onStop?: () => void
  /** Give control back to the agent from `user` mode. */
  onHandBack?: () => void
  /** `bar` spans its container. `floating` is a pill for the top of a live view. */
  variant?: "bar" | "floating"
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
  ["path", {"d":"M5.75 3.5h12.5a3 3 0 0 1 3 3v6.75a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 20.25h8"}],
  ["path", {"d":"m10.1 7.35 4.5 1.8a.75.75 0 0 1 0 1.4l-1.6.65a.75.75 0 0 0-.4.4l-.65 1.6a.75.75 0 0 1-1.4 0l-1.8-4.5a.75.75 0 0 1 1.35-1.35"}],
]

const ComputerUseIcon: Icon = /* @__PURE__ */ createIcon("computer-use", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M8.5 5v14"}],
  ["path", {"d":"M15.5 5v14"}],
]

const PauseIcon: Icon = /* @__PURE__ */ createIcon("pause", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m7.23 5.6 9.96 4.02a1.25 1.25 0 0 1 .02 2.31l-3.24 1.37a1.25 1.25 0 0 0-.67.67l-1.37 3.24a1.25 1.25 0 0 1-2.31-.02L5.6 7.23A1.25 1.25 0 0 1 7.23 5.6"}],
]

const MousePointer2Icon: Icon = /* @__PURE__ */ createIcon("mouse-pointer-2", iconNode3)

function defaults(mode: TakeoverMode, agentName: string) {
  switch (mode) {
    case "agent":
      return {
        icon: <ComputerUseIcon />,
        title: `${agentName} is controlling the browser`,
        description: "Take over at any time. Your input stops the agent.",
      }
    case "paused":
      return {
        icon: <PauseIcon />,
        title: `${agentName} is paused`,
        description: "Nothing happens until you resume or take over.",
      }
    case "user":
      return {
        icon: <MousePointer2Icon />,
        title: "You are in control",
        description: "Screenshots are paused while you drive. Hand back when you are done.",
      }
  }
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

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

/** Buttons drawn for the inverted surface: the ghost and solid variants, flipped. */
const invertedGhost = cn(
  buttonVariants({ variant: "ghost", size: "sm" }),
  "text-(color:--chatcn-bg)/75 hover:bg-(color:--chatcn-bg)/12 hover:text-(color:--chatcn-bg) pointer-coarse:h-11",
)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode4)

const invertedSolid = cn(
  buttonVariants({ variant: "solid", size: "sm" }),
  "bg-(color:--chatcn-bg) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-bg)/88 pointer-coarse:h-11",
)

const iconNode5: IconNode = [
  ["path", {"d":"M6.25 14.5V8.25A1.75 1.75 0 0 1 8 6.5a1.75 1.75 0 0 1 1.75 1.75v3.25"}],
  ["path", {"d":"M9.75 11V6a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 13.25 6v5"}],
  ["path", {"d":"M13.25 11V7A1.75 1.75 0 0 1 15 5.25 1.75 1.75 0 0 1 16.75 7v4.5"}],
  ["path", {"d":"M16.75 12v-2a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 20.25 10v6.75a4.5 4.5 0 0 1-4.5 4.5H10.1a3 3 0 0 1-2.25-1.01l-4.32-4.89a1.25 1.25 0 0 1-.2-1.33l.02-.06a1.25 1.25 0 0 1 1.91-.48l.99.77"}],
]

const HandIcon: Icon = /* @__PURE__ */ createIcon("hand", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode6)

/* -------------------------------------------------------------------------------------------------
 * TakeoverBanner
 * -----------------------------------------------------------------------------------------------*/

/**
 * "The agent is controlling the browser", with Take over, Pause and Stop, and the reverse
 * "You are in control" with Hand back. The agent state inverts the surface: in a monochrome UI,
 * ink on paper is the loudest signal available, and this is the one moment that deserves it.
 */
export function TakeoverBanner({
  mode,
  agentName = "The agent",
  target,
  title,
  description,
  onTakeOver,
  onPause,
  onResume,
  onStop,
  onHandBack,
  variant = "bar",
  className,
  ...props
}: TakeoverBannerProps) {
  const copy = defaults(mode, agentName)
  const inverted = mode === "agent"
  // Skip the swap on first paint; play it only when control changes hands.
  const first = React.useRef(mode)
  const changed = React.useRef(false)
  if (mode !== first.current) changed.current = true

  return (
    <section
      aria-label="Browser control"
      data-slot="takeover-banner"
      data-takeover-mode={mode}
      data-variant={variant}
      className={cn(
        // Bar: the end inset matches the space above and below the buttons. Pill: concentric.
        "flex max-w-full min-w-0 items-center",
        // Bar: when the text would drop under 12 rem, the actions wrap to their own row instead.
        variant === "bar" ? "flex-wrap gap-x-3 gap-y-1 ps-4 pe-3.5" : "gap-3 ps-3 pe-1.5",
        "ease-(--chatcn-ease-out) transition-[background-color,color,box-shadow] duration-200 motion-reduce:transition-none",
        variant === "bar" ? "rounded-(--chatcn-radius-lg) min-h-12 py-1.5" : "min-h-10 rounded-full py-1",
        inverted
          ? "bg-(color:--chatcn-fg) text-(color:--chatcn-bg) shadow-(--chatcn-shadow-md)"
          : "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md)",
        // Shadows vanish in forced colors; keep an edge.
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <span
        key={mode}
        aria-hidden="true"
        className={cn(
          "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
          inverted ? "text-(color:--chatcn-bg)" : "text-(color:--chatcn-fg)",
          changed.current && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
        )}
      >
        {copy.icon}
      </span>

      <div
        className={cn(
          "flex min-w-0 flex-col justify-center gap-px py-1",
          variant === "bar" ? "flex-[1_1_12rem]" : "flex-1",
        )}
      >
        {/* A short title stays whole; a long one stops at 70%, so the target always keeps a slice. */}
        <div aria-live="polite" className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] flex min-w-0 items-baseline font-medium">
          <span className="max-w-[70%] shrink-0 truncate">{title ?? copy.title}</span>
          {target ? (
            <span
              className={cn(
                "text-[0.75rem]/[1rem] ms-2 min-w-0 truncate font-mono font-normal",
                inverted ? "text-(color:--chatcn-bg)/65" : "text-(color:--chatcn-fg-subtle)",
              )}
            >
              {target}
            </span>
          ) : null}
        </div>
        {variant === "bar" ? (
          <div
            className={cn(
              "text-[0.75rem]/[1rem] line-clamp-2 text-pretty",
              inverted ? "text-(color:--chatcn-bg)/65" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            {description ?? copy.description}
          </div>
        ) : null}
      </div>

      <div className="ms-auto flex shrink-0 items-center gap-1">
        {mode === "agent" ? (
          <>
            {onPause ? (
              <button type="button" className={invertedGhost} onClick={onPause}>
                <PauseIcon aria-hidden="true" />
                <span className="max-sm:sr-only">Pause</span>
              </button>
            ) : null}
            {onStop ? (
              <button type="button" className={invertedGhost} onClick={onStop}>
                <CircleStopIcon aria-hidden="true" />
                <span className="max-sm:sr-only">Stop</span>
              </button>
            ) : null}
            {onTakeOver ? (
              <button type="button" className={invertedSolid} onClick={onTakeOver}>
                <HandIcon aria-hidden="true" />
                Take over
              </button>
            ) : null}
          </>
        ) : mode === "paused" ? (
          <>
            {onStop ? (
              <button
                type="button"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
                onClick={onStop}
              >
                <CircleStopIcon aria-hidden="true" />
                <span className="max-sm:sr-only">Stop</span>
              </button>
            ) : null}
            {onTakeOver ? (
              <button
                type="button"
                className={buttonVariants({ variant: "outline", size: "sm" })}
                onClick={onTakeOver}
              >
                <HandIcon aria-hidden="true" />
                Take over
              </button>
            ) : null}
            {onResume ? (
              <button
                type="button"
                className={buttonVariants({ variant: "solid", size: "sm" })}
                onClick={onResume}
              >
                <PlayIcon aria-hidden="true" />
                Resume
              </button>
            ) : null}
          </>
        ) : onHandBack ? (
          <button
            type="button"
            className={buttonVariants({ variant: "solid", size: "sm" })}
            onClick={onHandBack}
          >
            <ComputerUseIcon aria-hidden="true" />
            Hand back
          </button>
        ) : null}
      </div>
    </section>
  )
}

export default TakeoverBanner
