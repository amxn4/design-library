"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-sm-hover:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px -1px oklch(0 0 0 / 0.08), 0 2px 4px oklch(0 0 0 / 0.06);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-sm-hover:0 0 0 1px oklch(1 0 0 / 0.12), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-press{transition: transform 150ms var(--chatcn-ease-out);}.chatcn-press:active{transform: scale(var(--chatcn-press-scale)); transition-duration: 100ms;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-suggestions")) {
  const style = document.createElement("style")
  style.id = "chatcn-suggestions"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type SuggestionsVariant = "chips" | "rows" | "cards"

/* -------------------------------------------------------------------------------------------------
 * Suggestions
 * -----------------------------------------------------------------------------------------------*/

export interface SuggestionsProps extends React.ComponentProps<"div"> {
  /** `chips` for starters under a composer, `rows` for follow-ups, `cards` for a richer start. */
  variant?: SuggestionsVariant
  /** Chips only: one line that scrolls sideways, with edges that fade while there is more. */
  scroll?: boolean
  /** Heading above the list, such as "Follow-ups". Also names the group for screen readers. */
  label?: string
  /** Stagger the items in once, on mount. Never replays on re-render. Defaults to true. */
  animate?: boolean
}

const SuggestionsContext = React.createContext<SuggestionsVariant>("chips")

/**
 * Starter prompts and follow-ups. Items stagger in 40 ms apart, once, when the list mounts. Under
 * reduced motion they fade without moving.
 */
export function Suggestions({
  variant = "chips",
  scroll = false,
  label,
  animate = true,
  className,
  children,
  ...props
}: SuggestionsProps) {
  const listRef = React.useRef<HTMLDivElement>(null)
  const labelId = React.useId()
  const [edges, setEdges] = React.useState({ start: false, end: false })

  // One-shot entrance with WAAPI: no keyframe on rapidly changing state, nothing on re-render.
  React.useEffect(() => {
    const list = listRef.current
    if (!animate || !list?.animate) return
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const items = Array.from(list.querySelectorAll<HTMLElement>('[data-slot="suggestion"]'))
    const animations = items.slice(0, 6).map((item, i) =>
      item.animate(
        reduce
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: "translateY(4px)" },
              { opacity: 1, transform: "none" },
            ],
        {
          duration: reduce ? 150 : 200,
          delay: reduce ? 0 : i * 40,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          fill: "backwards",
        },
      ),
    )
    return () => {
      for (const a of animations) a.cancel()
    }
  }, [])

  React.useEffect(() => {
    const list = listRef.current
    if (!scroll || !list) return
    const measure = () => {
      const max = list.scrollWidth - list.clientWidth
      // scrollLeft is negative in right-to-left layouts.
      const pos = Math.abs(list.scrollLeft)
      setEdges({ start: pos > 1, end: pos < max - 1 })
    }
    measure()
    list.addEventListener("scroll", measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(list)
    return () => {
      list.removeEventListener("scroll", measure)
      ro.disconnect()
    }
  }, [scroll])

  return (
    <SuggestionsContext.Provider value={variant}>
      <div
        data-slot="suggestions"
        data-variant={variant}
        className={cn("flex min-w-0 flex-col gap-2", className)}
        {...props}
      >
        {label ? (
          <h3 id={labelId} className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) font-medium">
            {label}
          </h3>
        ) : null}
        {/* biome-ignore lint/a11y/useSemanticElements: a group of buttons, not a form fieldset */}
        <div
          ref={listRef}
          role="group"
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : "Suggestions"}
          data-scroll-start={edges.start ? "" : undefined}
          data-scroll-end={edges.end ? "" : undefined}
          className={cn(
            variant === "chips" &&
              (scroll
                ? cn(
                    "-mx-1 flex [scrollbar-width:none] gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 [&::-webkit-scrollbar]:hidden",
                    // Fade only the edges that hide more chips.
                    "[--fade-end:0px] [--fade-start:0px] data-[scroll-end]:[--fade-end:40px] data-[scroll-start]:[--fade-start:40px]",
                    "[mask-image:linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)]",
                    "rtl:[mask-image:linear-gradient(to_left,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)]",
                  )
                : "flex flex-wrap gap-2"),
            variant === "rows" && "divide-(color:--chatcn-border) flex flex-col divide-y",
            variant === "cards" && "grid grid-cols-1 gap-2 sm:grid-cols-2",
          )}
        >
          {children}
        </div>
      </div>
    </SuggestionsContext.Provider>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Suggestion
 * -----------------------------------------------------------------------------------------------*/

export interface SuggestionProps extends Omit<React.ComponentProps<"button">, "onSelect"> {
  /** Second line for rows and cards. */
  description?: React.ReactNode
  /** A 16 px icon before the label. */
  icon?: React.ReactNode
  /** The prompt this suggestion stands for. Passed to `onSelect`; defaults to the text label. */
  value?: string
  onSelect?: (value: string) => void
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
  ["path", {"d":"m12.5 18.5 4.73-4.73a2.5 2.5 0 0 0 0-3.54L12.5 5.5"}],
  ["path", {"d":"M5 12h9"}],
]

const ArrowRightIcon: Icon = /* @__PURE__ */ createIcon("arrow-right", iconNode)

/** One suggestion. A real button: Enter and Space pick it. */
export function Suggestion({
  description,
  icon,
  value,
  onSelect,
  onClick,
  className,
  children,
  ...props
}: SuggestionProps) {
  const variant = React.useContext(SuggestionsContext)

  const base = cn(
    "chatcn-focus text-start select-none",
    "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  )

  return (
    <button
      type="button"
      data-slot="suggestion"
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        onSelect?.(value ?? (typeof children === "string" ? children : ""))
      }}
      className={cn(
        base,
        variant === "chips" &&
          cn(
            "chatcn-press text-[0.8125rem]/[1.25rem] inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 font-medium whitespace-nowrap",
            "bg-(color:--chatcn-card) text-(color:--chatcn-fg-muted) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
            "[&_svg]:text-(color:--chatcn-fg-subtle) pointer-coarse:h-11 pointer-coarse:px-4 [&_svg]:size-3.5",
          ),
        variant === "rows" &&
          cn(
            "group/suggestion text-[0.875rem]/[1.25rem] tracking-[-0.003em] flex min-h-11 w-full items-center gap-3 py-2.5",
            "text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) focus-visible:outline-offset-0",
            "[&_svg]:text-(color:--chatcn-fg-subtle) [&_svg]:size-4 [&_svg]:shrink-0",
          ),
        variant === "cards" &&
          cn(
            "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) flex min-h-16 flex-col gap-1 p-3",
            "hover:bg-(color:--chatcn-bg-subtle) hover:shadow-(--chatcn-shadow-sm-hover) active:scale-99",
            "[&_svg]:text-(color:--chatcn-fg-subtle) [&_svg]:size-4",
          ),
        className,
      )}
      {...props}
    >
      {variant === "cards" ? (
        <>
          <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex items-center gap-2 font-medium">
            {icon}
            {children}
          </span>
          {description ? (
            // Hangs under the title, not the icon: 16 px icon plus the 8 px gap.
            <span
              className={cn("text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty", icon && "ps-6")}
            >
              {description}
            </span>
          ) : null}
        </>
      ) : variant === "rows" ? (
        <>
          {icon}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-pretty">{children}</span>
            {description ? (
              <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                {description}
              </span>
            ) : null}
          </span>
          <ArrowRightIcon
            aria-hidden="true"
            className="group-hover/suggestion:text-(color:--chatcn-fg) transition-colors duration-150 rtl:-scale-x-100"
          />
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  )
}

export default Suggestions
