"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Toggle } from "@base-ui/react/toggle"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-reasoning-effort")) {
  const style = document.createElement("style")
  style.id = "chatcn-reasoning-effort"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * ThinkToggle
 * -----------------------------------------------------------------------------------------------*/

export interface ThinkToggleProps extends React.ComponentProps<typeof Toggle> {
  /** Visible label. Default "Think". */
  label?: string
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
  ["path", {"d":"M4 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0"}],
  ["path", {"d":"M9.5 18h4a3 3 0 0 0 0-6h-3a3 3 0 0 1 0-6h4"}],
  ["path", {"d":"M17.25 4h1.5A1.25 1.25 0 0 1 20 5.25v1.5A1.25 1.25 0 0 1 18.75 8h-1.5A1.25 1.25 0 0 1 16 6.75v-1.5A1.25 1.25 0 0 1 17.25 4"}],
]

const ReasoningIcon: Icon = /* @__PURE__ */ createIcon("reasoning", iconNode)

/**
 * The compact form: one toggle that asks for extended thinking. Pressed reads as a filled pill
 * with a hairline, so the state never depends on color alone.
 */
export function ThinkToggle({ label = "Think", className, children, ...props }: ThinkToggleProps) {
  return (
    <Toggle
      data-slot="think-toggle"
      className={cn(
        "chatcn-focus inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full ps-2.5 pe-3 font-medium whitespace-nowrap select-none",
        "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
        "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100",
        "data-[pressed]:bg-(color:--chatcn-fill) data-[pressed]:text-(color:--chatcn-fg) data-[pressed]:shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
        "data-[pressed]:hover:bg-(color:--chatcn-fill-hover)",
        "disabled:pointer-events-none disabled:opacity-50 pointer-coarse:h-11",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <ReasoningIcon aria-hidden="true" />
          {label}
        </>
      )}
    </Toggle>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface EffortOption {
  value: string
  label: string
  /** Read by screen readers after the label, for example "Fastest, for simple questions". */
  description?: string
}

const defaultOptions: EffortOption[] = [
  { value: "low", label: "Low", description: "Fastest answers" },
  { value: "medium", label: "Medium", description: "Balanced" },
  { value: "high", label: "High", description: "Thinks longest, for hard problems" },
]

/* -------------------------------------------------------------------------------------------------
 * ReasoningEffort
 * -----------------------------------------------------------------------------------------------*/

export interface ReasoningEffortProps
  extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Default Low, Medium, High. Two to five options read best. */
  options?: EffortOption[]
  size?: "sm" | "md"
  disabled?: boolean
  /** Accessible name of the group. Default "Reasoning effort". */
  label?: string
  /** Show the reasoning glyph before the segments. */
  icon?: boolean
}

/**
 * spring-snappy (critically damped, 300 ms) sampled into `linear()`, so the indicator moves like
 * the Motion spring without shipping a physics engine. No overshoot.
 */
const springSnappy =
  "ease-[linear(0,0.06,0.186,0.329,0.466,0.584,0.682,0.76,0.821,0.868,0.903,0.929,0.949,0.963,0.973,0.981,1)] duration-300"

/**
 * Segmented control for how hard the model thinks. The indicator slides on a critically damped
 * spring when clicked and snaps when moved with the arrow keys, because keyboard-driven UI never
 * animates. It is a radio group: one tab stop, arrows move and select.
 */
export function ReasoningEffort({
  value: valueProp,
  defaultValue,
  onValueChange,
  options = defaultOptions,
  size = "md",
  disabled = false,
  label = "Reasoning effort",
  icon = false,
  className,
  ...props
}: ReasoningEffortProps) {
  const [valueState, setValueState] = React.useState(defaultValue ?? options[1]?.value)
  const value = valueProp ?? valueState
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )
  const [instant, setInstant] = React.useState(false)
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])

  const select = (next: number, via: "pointer" | "keyboard") => {
    const option = options[next]
    if (!option || disabled) return
    setInstant(via === "keyboard")
    if (valueProp === undefined) setValueState(option.value)
    onValueChange?.(option.value)
    if (via === "keyboard") refs.current[next]?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const forward = rtl ? "ArrowLeft" : "ArrowRight"
    const back = rtl ? "ArrowRight" : "ArrowLeft"
    let next: number | undefined
    if (event.key === forward || event.key === "ArrowDown") next = (index + 1) % options.length
    else if (event.key === back || event.key === "ArrowUp")
      next = (index - 1 + options.length) % options.length
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = options.length - 1
    if (next === undefined) return
    event.preventDefault()
    select(next, "keyboard")
  }

  const sm = size === "sm"

  return (
    <div
      data-slot="reasoning-effort"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    >
      {icon ? (
        <ReasoningIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-4 shrink-0" />
      ) : null}
      <div
        role="radiogroup"
        aria-label={label}
        aria-disabled={disabled || undefined}
        // Equal columns, sized by the longest label, so the indicator can move by its own width.
        style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
        className={cn(
          "bg-(color:--chatcn-inset) relative inline-grid p-0.5",
          "shadow-[inset_0_0_0_1px_var(--chatcn-alpha-200)]",
          sm ? "rounded-(--chatcn-radius-sm) h-7" : "rounded-(--chatcn-radius-md) h-8",
          disabled && "opacity-50",
        )}
      >
        <span
          aria-hidden="true"
          data-slot="reasoning-effort-indicator"
          data-instant={instant ? "" : undefined}
          style={
            {
              width: `calc((100% - 4px) / ${options.length})`,
              "--i": index,
            } as React.CSSProperties
          }
          className={cn(
            "bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-xs) absolute inset-y-0.5 start-0.5",
            sm ? "rounded-(--chatcn-radius-xs)" : "rounded-(--chatcn-radius-sm)",
            "translate-x-[calc(var(--i)*100%)] rtl:translate-x-[calc(var(--i)*-100%)]",
            "transition-[translate]",
            springSnappy,
            "data-[instant]:transition-none motion-reduce:transition-none",
          )}
        />
        {options.map((option, i) => {
          const checked = i === index
          return (
            // biome-ignore lint/a11y/useSemanticElements: styled segments with roving focus
            <button
              key={option.value}
              ref={(node) => {
                refs.current[i] = node
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-description={option.description}
              tabIndex={checked ? 0 : -1}
              disabled={disabled}
              data-slot="reasoning-effort-option"
              onClick={() => select(i, "pointer")}
              onKeyDown={onKeyDown}
              className={cn(
                "chatcn-focus relative z-10 flex items-center justify-center font-medium whitespace-nowrap select-none",
                "ease-(--chatcn-ease-standard) transition-colors duration-150",
                sm
                  ? "text-[0.75rem]/[1rem] rounded-(--chatcn-radius-xs) px-2.5"
                  : "text-[0.8125rem]/[1.25rem] rounded-(--chatcn-radius-sm) px-3",
                checked ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg-muted)",
                "pointer-coarse:min-h-11",
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default ReasoningEffort
