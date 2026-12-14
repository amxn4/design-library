"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-sm-hover:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px -1px oklch(0 0 0 / 0.08), 0 2px 4px oklch(0 0 0 / 0.06);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-sm-hover:0 0 0 1px oklch(1 0 0 / 0.12), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-press{transition: transform 150ms var(--chatcn-ease-out);}.chatcn-press:active{transform: scale(var(--chatcn-press-scale)); transition-duration: 100ms;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-empty-state")) {
  const style = document.createElement("style")
  style.id = "chatcn-empty-state"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface EmptyStateSuggestion {
  label: string
  /** The full prompt, when it differs from the label. */
  prompt?: string
  icon?: React.ReactNode
}

export interface EmptyStateProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The greeting: "Good evening, Daniel". */
  title: React.ReactNode
  /** One line under the greeting. */
  description?: React.ReactNode
  /** The composer. Rendered between the greeting and the suggestions. */
  composer?: React.ReactNode
  /** Up to four starters. More are ignored: a long menu is a worse start than a blank field. */
  suggestions?: EmptyStateSuggestion[]
  onSuggestion?: (prompt: string) => void
  /** `center` sits in the middle of the space, `top` starts a third of the way down, aligned to the start. */
  align?: "center" | "top"
}

type SuggestionsVariant = "chips" | "rows" | "cards"

/* -------------------------------------------------------------------------------------------------
 * Suggestions
 * -----------------------------------------------------------------------------------------------*/

interface SuggestionsProps extends React.ComponentProps<"div"> {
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
function Suggestions({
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

interface SuggestionProps extends Omit<React.ComponentProps<"button">, "onSelect"> {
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
function Suggestion({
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

/**
 * The first screen of a chat: a greeting, one line, the composer and up to four suggestions.
 * No illustration and no logo. The greeting fades in once; suggestions stagger once.
 */
export function EmptyState({
  title,
  description,
  composer,
  suggestions = [],
  onSuggestion,
  align = "center",
  className,
  children,
  ...props
}: EmptyStateProps) {
  const centered = align === "center"
  const items = suggestions.slice(0, 4)

  return (
    <div
      data-slot="empty-state"
      data-align={align}
      className={cn(
        "mx-auto flex w-full max-w-[720px] flex-1 flex-col px-4 sm:px-6",
        // Optical center: 24 px above the true middle, where a centered block looks centered.
        centered
          ? "items-center justify-center pt-12 pb-24 text-center"
          : "items-start pt-[14vh] pb-12",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "flex flex-col gap-2",
          centered && "items-center",
          "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-300 starting:translate-y-1 starting:opacity-0",
          "motion-reduce:starting:translate-y-0",
        )}
      >
        <h2 className="text-[1.5rem]/[2rem] tracking-[-0.022em] sm:text-[2rem]/[2.5rem] sm:tracking-[-0.028em] text-(color:--chatcn-fg) font-medium text-balance">
          {title}
        </h2>
        {description ? (
          <p className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg-muted) max-w-[52ch] text-pretty">
            {description}
          </p>
        ) : null}
      </div>

      {composer ? <div className="mt-8 w-full text-start">{composer}</div> : null}

      {items.length > 0 ? (
        <Suggestions
          variant={centered ? "chips" : "rows"}
          className={cn(
            composer ? "mt-4" : "mt-8",
            centered ? "items-center [&>[role=group]]:justify-center" : "w-full",
          )}
        >
          {items.map((item) => (
            <Suggestion
              key={item.label}
              icon={item.icon}
              value={item.prompt ?? item.label}
              onSelect={onSuggestion}
            >
              {item.label}
            </Suggestion>
          ))}
        </Suggestions>
      ) : null}

      {children}
    </div>
  )
}

export default EmptyState
