"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tabs } from "@base-ui/react/tabs"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { type ThemedToken, type HighlighterCore, type GrammarState, type ThemeRegistration } from "shiki/core"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-diff-add-bg:oklch(0.720 0.170 150 / 0.13);--chatcn-diff-add-fg:oklch(0.500 0.130 150);--chatcn-diff-del-bg:oklch(0.660 0.200 25 / 0.10);--chatcn-diff-del-fg:oklch(0.540 0.200 27);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-syntax-attribute:var(--chatcn-syntax-constant);--chatcn-syntax-comment:oklch(0.525 0 0);--chatcn-syntax-constant:oklch(0.480 0.160 255);--chatcn-syntax-function:oklch(0.500 0.200 300);--chatcn-syntax-keyword:oklch(0.540 0.190 25);--chatcn-syntax-plain:var(--chatcn-fg);--chatcn-syntax-punctuation:var(--chatcn-fg-muted);--chatcn-syntax-string:oklch(0.400 0.120 255);--chatcn-syntax-tag:oklch(0.480 0.120 150);--chatcn-syntax-type:oklch(0.500 0.120 55)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-diff-add-bg:oklch(0.700 0.160 152 / 0.12);--chatcn-diff-add-fg:oklch(0.780 0.150 152);--chatcn-diff-del-bg:oklch(0.640 0.190 22 / 0.13);--chatcn-diff-del-fg:oklch(0.740 0.160 22);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-syntax-attribute:var(--chatcn-syntax-constant);--chatcn-syntax-comment:oklch(0.620 0 0);--chatcn-syntax-constant:oklch(0.790 0.120 245);--chatcn-syntax-function:oklch(0.800 0.120 300);--chatcn-syntax-keyword:oklch(0.740 0.150 22);--chatcn-syntax-plain:var(--chatcn-fg);--chatcn-syntax-punctuation:var(--chatcn-fg-muted);--chatcn-syntax-string:oklch(0.830 0.080 240);--chatcn-syntax-tag:oklch(0.800 0.130 150);--chatcn-syntax-type:oklch(0.800 0.110 65)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-code-block")) {
  const style = document.createElement("style")
  style.id = "chatcn-code-block"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/** `"1,3-5"` or `[1, 3, 4, 5]` to a set of line numbers. */
export function parseLineRanges(value: number[] | string | undefined): Set<number> {
  const out = new Set<number>()
  if (!value) return out
  if (Array.isArray(value)) {
    for (const n of value) out.add(n)
    return out
  }
  for (const part of value.split(",")) {
    const [a, b] = part.split("-").map((s) => Number.parseInt(s.trim(), 10))
    if (a === undefined || Number.isNaN(a)) continue
    const end = b === undefined || Number.isNaN(b) ? a : b
    for (let n = Math.min(a, end); n <= Math.max(a, end); n++) out.add(n)
  }
  return out
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface CodeBlockOptions {
  /** Line numbers in a sticky gutter. */
  showLineNumbers?: boolean
  /** Number of the first line, for excerpts. Defaults to 1. */
  startLine?: number
  /** Lines to mark, by number: `[3, 4]` or `"3-4,9"`. Counted from `startLine`. */
  highlightLines?: number[] | string
  /** Wrap long lines. Horizontal scroll is the default. */
  wrap?: boolean
  defaultWrap?: boolean
  onWrapChange?: (wrap: boolean) => void
  /**
   * Blocks longer than this collapse behind "Show N more lines". Blocks that stream in never
   * collapse, so the reader never loses their place. `false` turns it off. Defaults to 24.
   */
  collapseAfter?: number | false
}

/* -------------------------------------------------------------------------------------------------
 * CodeBlockTabs: several files in one block
 * -----------------------------------------------------------------------------------------------*/

export interface CodeBlockFile {
  /** File name, shown on the tab. Also the tab value. */
  name: string
  code: string
  language?: string
  streaming?: boolean
  highlightLines?: number[] | string
}

export interface CodeBlockTabsProps
  extends Omit<CodeBlockOptions, "highlightLines">,
    Omit<React.ComponentProps<"figure">, "children" | "defaultValue"> {
  files: CodeBlockFile[]
  value?: string
  defaultValue?: string
  onValueChange?: (name: string) => void
  actions?: React.ReactNode
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(defaultValue)
  const current = value ?? inner
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setInner(next)
      onChange?.(next)
    },
    [value, onChange],
  )
  return [current, set] as const
}

/* -------------------------------------------------------------------------------------------------
 * Frame and header
 * -----------------------------------------------------------------------------------------------*/

function CodeBlockFrame({ className, ...props }: React.ComponentProps<"figure">) {
  return (
    <figure
      data-slot="code-block"
      className={cn(
        // `clip`, not `hidden`: rounds the corners without becoming a scroll container, so the
        // header can stay pinned while a long block scrolls past.
        "group/code-block rounded-(--chatcn-radius-lg) bg-(color:--chatcn-bg-subtle) shadow-(--chatcn-shadow-border) relative isolate overflow-clip",
        "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Marks the header `data-stuck` while it rides over the code, so it gains a hairline only then.
 * Listens to scrolling only while the block is on screen.
 */
function useStuck(ref: React.RefObject<HTMLDivElement | null>) {
  React.useEffect(() => {
    const header = ref.current
    const frame = header?.parentElement?.closest("[data-slot=code-block]")
    if (!header || !frame || typeof IntersectionObserver === "undefined") return
    let frameId = 0
    const check = () => {
      frameId = 0
      const offset = header.getBoundingClientRect().top - frame.getBoundingClientRect().top
      header.toggleAttribute("data-stuck", offset > 1)
    }
    const onScroll = () => {
      frameId ||= requestAnimationFrame(check)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        document.addEventListener("scroll", onScroll, { capture: true, passive: true })
        check()
      } else {
        document.removeEventListener("scroll", onScroll, { capture: true })
        header.removeAttribute("data-stuck")
      }
    })
    observer.observe(frame)
    return () => {
      observer.disconnect()
      document.removeEventListener("scroll", onScroll, { capture: true })
      cancelAnimationFrame(frameId)
    }
  }, [ref])
}

function CodeBlockHeader({ className, ...props }: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null)
  useStuck(ref)
  return (
    <div
      ref={ref}
      data-slot="code-block-header"
      className={cn(
        // Pinned to the top of the scroll area while the block is in view: Copy is always one
        // click away on a long file. Set `--chatcn-code-sticky-top` under a fixed page header.
        "bg-(color:--chatcn-bg-subtle) sticky top-(--chatcn-code-sticky-top,0px) z-10 flex h-9 min-w-0 items-center gap-2 ps-3.5 pe-1.5",
        "data-[stuck]:shadow-[0_1px_0_var(--chatcn-border)]",
        className,
      )}
      {...props}
    />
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
  ["path", {"d":"M3 6h18"}],
  ["path", {"d":"M3 12h15a3 3 0 0 1 0 6h-1.5"}],
  ["path", {"d":"m15 15.5-1.62 1.62a1.25 1.25 0 0 0 0 1.76L15 20.5"}],
  ["path", {"d":"M3 18h5.5"}],
]

const WrapTextIcon: Icon = /* @__PURE__ */ createIcon("wrap-text", iconNode)

function WrapToggle({ wrap, onChange }: { wrap: boolean; onChange: (wrap: boolean) => void }) {
  return (
    <Tooltip content={wrap ? "Scroll long lines" : "Wrap long lines"}>
      <Button
        size="icon-sm"
        aria-label="Wrap lines"
        aria-pressed={wrap}
        onClick={() => onChange(!wrap)}
        className={cn(wrap && "bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg)")}
      >
        <WrapTextIcon />
      </Button>
    </Tooltip>
  )
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode2: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode3)

/** Copy swaps to a check with a 150 ms blur crossfade, holds for 1.5 s and announces itself. */
function CopyButton({
  value,
  label = "Copy",
  onCopy,
  onClick,
  children,
  size = "icon-sm",
  className,
  ...props
}: CopyButtonProps) {
  // A counter, not a flag: copying again while the check shows restarts the 1.5 s hold.
  const [copies, setCopies] = React.useState(0)
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copies) return
    setCopied(true)
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copies])

  // Reduced motion keeps the crossfade and drops the scale and blur.
  const layer = cn(
    "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
    "motion-reduce:scale-100 motion-reduce:blur-none motion-reduce:transition-opacity",
  )
  return (
    <Button
      {...props}
      size={size}
      aria-label={children ? undefined : copied ? "Copied" : label}
      onClick={(event) => {
        // Compose with handlers injected by wrappers such as Tooltip instead of replacing them.
        onClick?.(event)
        if (event.defaultPrevented) return
        const text = typeof value === "function" ? value() : value
        navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setCopies((n) => n + 1)
            onCopy?.(text)
          })
          // Clipboard access can be denied (insecure context, permissions). Stay quiet and unchanged.
          .catch(() => {})
      }}
      className={cn("relative", className)}
    >
      {children ? (
        <>
          <span className="relative grid size-3.5 place-items-center">
            <CopyIcon
              className={cn(
                layer,
                copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
              )}
            />
            <CheckIcon
              className={cn(
                layer,
                copied ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
              )}
            />
          </span>
          {children}
        </>
      ) : null}
      {children ? null : (
        <>
          <CopyIcon
            className={cn(
              layer,
              copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
            )}
          />
          <CheckIcon
            className={cn(
              layer,
              copied ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
            )}
          />
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </Button>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Body
 * -----------------------------------------------------------------------------------------------*/

interface CodeBlockBodyProps extends CodeBlockOptions {
  code: string
  language?: string
  streaming?: boolean
  wrap: boolean
  label: string
}

/* -------------------------------------------------------------------------------------------------
 * Roles and theme
 * -----------------------------------------------------------------------------------------------*/

type ChatcnTokenRole =
  | "plain"
  | "keyword"
  | "comment"
  | "string"
  | "constant"
  | "function"
  | "type"
  | "tag"
  | "attribute"
  | "punctuation"

interface ChatcnToken {
  content: string
  role: ChatcnTokenRole
}

type ChatcnTokenLine = ChatcnToken[]

/** Return value of `useChatcnHighlight`. */
interface UseChatcnHighlightResult {
  lines: ChatcnTokenLine[]
  /** False while the grammar loads (lines are plain) or for unknown languages. */
  highlighted: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Languages
 * -----------------------------------------------------------------------------------------------*/

const ALIASES: Record<string, string> = {
  ts: "typescript",
  mts: "typescript",
  cts: "typescript",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  shellsession: "bash",
  py: "python",
  rb: "ruby",
  rs: "rust",
  golang: "go",
  yml: "yaml",
  md: "markdown",
  mdx: "mdx",
  "c++": "cpp",
  cs: "csharp",
  "c#": "csharp",
  kt: "kotlin",
  ps1: "powershell",
  dockerfile: "docker",
  tf: "hcl",
  jsonc: "jsonc",
  plaintext: "text",
  txt: "text",
  plain: "text",
}

/** Lower-cases and resolves common aliases: `ts` to `typescript`, `sh` to `bash`. */
function resolveLanguage(lang?: string | null): string {
  const id = (lang ?? "").trim().toLowerCase()
  if (!id) return "text"
  return ALIASES[id] ?? id
}

const PLAIN = new Set(["text", "txt", "plain", "plaintext", "ansi", "log", "output"])

let ready: HighlighterCore | undefined

const loaded = new Set<string>()

/** True once `lang` can be tokenized synchronously. */
function isLanguageReady(lang?: string | null) {
  const id = resolveLanguage(lang)
  return PLAIN.has(id) || (ready !== undefined && loaded.has(id))
}

const missing = new Set<string>()

const pending = new Map<string, Promise<boolean>>()

/* -------------------------------------------------------------------------------------------------
 * Loading
 * -----------------------------------------------------------------------------------------------*/

let core: Promise<HighlighterCore> | undefined

// Shiki needs a color per scope. The "color" is the role name, read back in `toLine`.
const role = (name: ChatcnTokenRole) => `var(--chatcn-code-${name})`

const chatcnTheme: ThemeRegistration = {
  name: "chatcn",
  type: "light",
  colors: { "editor.foreground": role("plain"), "editor.background": "transparent" },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment", "string.quoted.docstring"],
      settings: { foreground: role("comment") },
    },
    {
      scope: [
        "string",
        "string.template",
        "string.regexp",
        "markup.inline.raw",
        "markup.fenced_code",
      ],
      settings: { foreground: role("string") },
    },
    {
      scope: [
        "constant.numeric",
        "constant.language",
        "constant.character",
        "constant.other",
        "support.constant",
        "variable.other.enummember",
      ],
      settings: { foreground: role("constant") },
    },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "variable.language",
        "markup.heading",
        "markup.bold",
      ],
      settings: { foreground: role("keyword") },
    },
    {
      scope: [
        "keyword.operator",
        "keyword.operator.assignment",
        "keyword.operator.arithmetic",
        "storage.type.function.arrow",
      ],
      settings: { foreground: role("punctuation") },
    },
    {
      scope: [
        "keyword.operator.new",
        "keyword.operator.expression",
        "keyword.operator.logical.python",
        "keyword.operator.typeof",
        "keyword.operator.instanceof",
      ],
      settings: { foreground: role("keyword") },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call entity.name.function",
        "entity.name.method",
      ],
      settings: { foreground: role("function") },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.other.inherited-class",
        "support.type",
        "support.class",
        "meta.type.annotation",
        "entity.name.namespace",
      ],
      settings: { foreground: role("type") },
    },
    {
      scope: ["entity.name.tag", "support.class.component", "meta.tag.sgml"],
      settings: { foreground: role("tag") },
    },
    {
      scope: [
        "entity.other.attribute-name",
        "meta.object-literal.key",
        "variable.other.property",
        "variable.parameter",
      ],
      settings: { foreground: role("attribute") },
    },
    {
      scope: [
        "punctuation",
        "meta.brace",
        "punctuation.definition.tag",
        "punctuation.separator",
        "punctuation.terminator",
        "punctuation.accessor",
        "meta.delimiter",
      ],
      settings: { foreground: role("punctuation") },
    },
    {
      scope: ["support.type.property-name", "meta.mapping.key", "string.unquoted.argument"],
      settings: { foreground: role("plain") },
    },
    {
      scope: ["punctuation.definition.string", "punctuation.definition.template-expression"],
      settings: { foreground: role("string") },
    },
    {
      scope: ["markup.deleted", "markup.inserted", "markup.changed"],
      settings: { foreground: role("plain") },
    },
  ],
}

function getCore() {
  core ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ])
    const highlighter = await createHighlighterCore({
      themes: [chatcnTheme],
      langs: [],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
    ready = highlighter
    return highlighter
  })()
  return core
}

/**
 * Loads Shiki and one grammar. Resolves `true` when the language can be highlighted, `false`
 * when it is unknown (the block then stays plain, which is the right fallback).
 */
function loadLanguage(lang?: string | null): Promise<boolean> {
  const id = resolveLanguage(lang)
  if (PLAIN.has(id) || missing.has(id)) return Promise.resolve(false)
  if (loaded.has(id) && ready) return Promise.resolve(true)
  const existing = pending.get(id)
  if (existing) return existing
  const task = (async () => {
    try {
      const [highlighter, { bundledLanguages, bundledLanguagesAlias }] = await Promise.all([
        getCore(),
        import("shiki/langs"),
      ])
      const input =
        (bundledLanguages as Record<string, unknown>)[id] ??
        (bundledLanguagesAlias as Record<string, unknown>)[id]
      if (!input) {
        missing.add(id)
        return false
      }
      await highlighter.loadLanguage(input as Parameters<HighlighterCore["loadLanguage"]>[0])
      loaded.add(id)
      return true
    } catch {
      missing.add(id)
      return false
    } finally {
      pending.delete(id)
    }
  })()
  pending.set(id, task)
  return task
}

/**
 * Incremental tokenizer for streaming code. Finished lines are tokenized once and kept (same
 * array identity, so memoized line components never re-render); only the line being written is
 * re-tokenized on each update, continuing from the saved grammar state.
 */
interface ChatcnLineTokenizer {
  update(code: string): ChatcnTokenLine[] | null
  reset(): void
}

/** Plain lines, used before the grammar loads and for unknown languages. */
function plainLines(code: string): ChatcnTokenLine[] {
  return code.split("\n").map((content) => (content ? [{ content, role: "plain" as const }] : []))
}

const ROLE = /--chatcn-code-([a-z]+)/

/* -------------------------------------------------------------------------------------------------
 * Tokenizing
 * -----------------------------------------------------------------------------------------------*/

function toLine(tokens: ThemedToken[] | undefined): ChatcnTokenLine {
  const line: ChatcnTokenLine = []
  for (const token of tokens ?? []) {
    const match = token.color ? ROLE.exec(token.color) : null
    const tokenRole = (match?.[1] as ChatcnTokenRole | undefined) ?? "plain"
    const last = line.at(-1)
    // Merge neighbours with the same role: fewer spans, same look.
    if (last && last.role === tokenRole) last.content += token.content
    else line.push({ content: token.content, role: tokenRole })
  }
  return line
}

function createLineTokenizer(lang?: string | null): ChatcnLineTokenizer {
  const id = resolveLanguage(lang)
  let stableCode = ""
  let stable: ChatcnTokenLine[] = []
  let state: GrammarState | undefined

  const reset = () => {
    stableCode = ""
    stable = []
    state = undefined
  }

  const run = (code: string) => {
    if (!ready) return { tokens: [] as ThemedToken[][], grammarState: undefined }
    return ready.codeToTokens(code, {
      lang: id,
      theme: "chatcn",
      ...(state ? { grammarState: state } : {}),
    })
  }

  return {
    reset,
    update(code) {
      if (PLAIN.has(id) || missing.has(id)) return plainLines(code)
      if (!ready || !loaded.has(id)) return null
      try {
        if (!code.startsWith(stableCode)) reset()
        const rest = code.slice(stableCode.length)
        const lastBreak = rest.lastIndexOf("\n")
        if (lastBreak >= 0) {
          const done = rest.slice(0, lastBreak)
          const result = run(done)
          stable = [...stable, ...result.tokens.map(toLine)]
          state = result.grammarState
          stableCode += rest.slice(0, lastBreak + 1)
        }
        const tail = code.slice(stableCode.length)
        const tailLine = tail ? toLine(run(tail).tokens[0]) : []
        return [...stable, tailLine]
      } catch {
        return plainLines(code)
      }
    },
  }
}

/** Tokenizes a whole snippet. Returns `null` until the language is ready. */
function tokenize(code: string, lang?: string | null): ChatcnTokenLine[] | null {
  const id = resolveLanguage(lang)
  if (PLAIN.has(id) || missing.has(id)) return plainLines(code)
  if (!ready || !loaded.has(id)) return null
  try {
    return ready.codeToTokens(code, { lang: id, theme: "chatcn" }).tokens.map(toLine)
  } catch {
    return plainLines(code)
  }
}

/**
 * Tokenizes code with the shared lazy Shiki. Renders plain lines first, then swaps to highlighted
 * lines on the frame the grammar is ready. Same text, same metrics: the swap never moves layout.
 * While `streaming`, only the line being written is re-tokenized on each update.
 */
function useChatcnHighlight(
  code: string,
  language?: string,
  { streaming = false }: { streaming?: boolean } = {},
): UseChatcnHighlightResult {
  const lang = resolveLanguage(language)
  const [, setVersion] = React.useState(0)
  const ready = isLanguageReady(lang)

  React.useEffect(() => {
    if (ready) return
    let alive = true
    void loadLanguage(lang).then(() => {
      if (alive) setVersion((v) => v + 1)
    })
    return () => {
      alive = false
    }
  }, [lang, ready])

  // One incremental tokenizer per language, kept across renders.
  const tokenizer = React.useMemo(() => createLineTokenizer(lang), [lang])

  return React.useMemo(() => {
    const lines = streaming ? tokenizer.update(code) : tokenize(code, lang)
    if (lines) return { lines, highlighted: ready }
    return { lines: plainLines(code), highlighted: false }
    // `ready` re-runs this once the grammar arrives.
  }, [code, lang, streaming, tokenizer, ready])
}

/* -------------------------------------------------------------------------------------------------
 * Lines
 * -----------------------------------------------------------------------------------------------*/

interface LineProps {
  tokens: ChatcnTokenLine
  number: number
  numbered: boolean
  marked: boolean
  caret: boolean
  /** Added or removed line in a `diff` fence. The +/- glyph stays as the non-color backup. */
  diff?: "add" | "del"
}

/** Each role reads one syntax variable. Keywords lead in red, comments and punctuation recede. */
const chatcnTokenClass: Record<ChatcnTokenRole, string> = {
  plain: "text-(color:--chatcn-syntax-plain)",
  keyword: "text-(color:--chatcn-syntax-keyword)",
  comment: "text-(color:--chatcn-syntax-comment)",
  string: "text-(color:--chatcn-syntax-string)",
  constant: "text-(color:--chatcn-syntax-constant)",
  function: "text-(color:--chatcn-syntax-function)",
  type: "text-(color:--chatcn-syntax-type)",
  tag: "text-(color:--chatcn-syntax-tag)",
  attribute: "text-(color:--chatcn-syntax-attribute)",
  punctuation: "text-(color:--chatcn-syntax-punctuation)",
}

type StreamingCaretStatus = "streaming" | "waiting" | "done"

interface StreamingCaretProps extends Omit<React.ComponentProps<"span">, "children"> {
  /**
   * `streaming` is solid, `waiting` blinks slowly, `done` removes the caret. Defaults to
   * `streaming`.
   */
  status?: StreamingCaretStatus
  /**
   * Pass the streamed text (or anything that changes with each token). While it keeps changing
   * the caret stays solid; once it holds still for `idleMs` the caret starts to blink.
   */
  activity?: unknown
  /** Quiet time before the caret switches to blinking. Defaults to 600 ms. */
  idleMs?: number
}

/**
 * The signature mark: a small rounded square that means "the model is writing here". It sits on
 * the text baseline at 0.55em, so it scales with whatever text it follows. Solid while tokens flow,
 * a slow 1.2 s blink only while waiting, gone when done. Static under reduced motion.
 */
function StreamingCaret({
  status = "streaming",
  activity,
  idleMs = 600,
  className,
  ...props
}: StreamingCaretProps) {
  const [idle, setIdle] = React.useState(false)
  const tracking = activity !== undefined && status === "streaming"

  React.useEffect(() => {
    if (!tracking) return
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), idleMs)
    return () => window.clearTimeout(id)
  }, [activity, tracking, idleMs])

  if (status === "done") return null
  const blinking = status === "waiting" || (tracking && idle)

  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      data-caret-state={blinking ? "waiting" : "streaming"}
      className={cn(
        "bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[0.12em] align-baseline forced-colors:bg-[CanvasText]",
        blinking &&
          "animate-[chatcn-caret-blink_1.2s_steps(1,end)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

const sameLine = (a: ChatcnTokenLine, b: ChatcnTokenLine) =>
  a === b ||
  (a.length === b.length && a.every((t, i) => t.content === b[i]?.content && t.role === b[i]?.role))

// Finished lines keep their props, so a streaming block only re-renders the line being written.
const Line = React.memo(
  function Line({ tokens, number, numbered, marked, caret, diff }: LineProps) {
    return (
      <span
        data-line={number}
        data-highlighted={marked ? "" : undefined}
        data-diff={diff}
        className={cn(
          // The block's surface is inherited all the way down and tints are painted over it, so
          // the sticky gutter is opaque and code never shows through it when scrolled sideways.
          "flex min-h-5 bg-inherit",
          (diff || marked) && "bg-[linear-gradient(var(--row),var(--row))]",
          diff === "add" && "[&_span]:text-(color:--chatcn-diff-add-fg) [--row:var(--chatcn-diff-add-bg)]",
          diff === "del" && "[&_span]:text-(color:--chatcn-diff-del-fg) [--row:var(--chatcn-diff-del-bg)]",
          marked && "shadow-[inset_2px_0_0_var(--chatcn-fg-subtle)] [--row:var(--chatcn-fill)]",
        )}
      >
        {numbered ? (
          <span
            aria-hidden="true"
            className={cn(
              "sticky start-0 shrink-0 bg-inherit [background-image:inherit] ps-4 pe-4 text-end tabular-nums [box-shadow:inherit] select-none",
              "w-[calc(var(--chatcn-code-digits)*1ch+2rem)]",
              marked ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            {number}
          </span>
        ) : null}
        <span className={cn("min-w-0 flex-1 pe-4", !numbered && "ps-4")}>
          {tokens.map((token, i) => (
            <span key={i} className={chatcnTokenClass[token.role]}>
              {token.content}
            </span>
          ))}
          {caret ? <StreamingCaret /> : null}
        </span>
      </span>
    )
  },
  (a, b) =>
    a.number === b.number &&
    a.numbered === b.numbered &&
    a.marked === b.marked &&
    a.caret === b.caret &&
    a.diff === b.diff &&
    sameLine(a.tokens, b.tokens),
)

/** In a `diff` fence, `+` and `-` lines (not the `+++` and `---` file headers) get a tint. */
function diffKind(tokens: ChatcnTokenLine): LineProps["diff"] {
  const text = tokens.map((t) => t.content).join("")
  if (text.startsWith("+") && !text.startsWith("+++")) return "add"
  if (text.startsWith("-") && !text.startsWith("---")) return "del"
  return undefined
}

const iconNode4: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"m18 14.75-4.23-4.23a2.5 2.5 0 0 0-3.54 0L6 14.75"}],
]

const ChevronUpIcon: Icon = /* @__PURE__ */ createIcon("chevron-up", iconNode5)

function CodeBlockBody({
  code,
  language,
  streaming = false,
  wrap,
  label,
  showLineNumbers = false,
  startLine = 1,
  highlightLines,
  collapseAfter = 24,
}: CodeBlockBodyProps) {
  // A trailing newline is a fence artifact, not a line the reader should see.
  const source = code.endsWith("\n") ? code.slice(0, -1) : code
  const { lines } = useChatcnHighlight(source, language, { streaming })
  const marked = React.useMemo(() => parseLineRanges(highlightLines), [highlightLines])

  // Decide once, at mount: a block that arrived streaming stays open when it finishes.
  const [streamedIn] = React.useState(streaming)
  const limit = collapseAfter === false ? Number.POSITIVE_INFINITY : collapseAfter
  const collapsible = !streamedIn && !streaming && lines.length > limit + 3
  const [expanded, setExpanded] = React.useState(false)
  const collapsed = collapsible && !expanded
  const visible = collapsed ? lines.slice(0, limit) : lines
  const hidden = lines.length - visible.length
  const lastNumber = startLine + lines.length - 1
  const isDiff = language !== undefined && /^(diff|patch)$/i.test(language)

  // Long lines fade at the edge they continue past, so the reader can tell there is more.
  // Attributes, not state: scrolling never re-renders the lines.
  const preRef = React.useRef<HTMLPreElement>(null)
  const measureEdges = React.useCallback(() => {
    const el = preRef.current
    if (!el) return
    el.toggleAttribute("data-scroll-start", el.scrollLeft > 1)
    el.toggleAttribute("data-scroll-end", el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])
  React.useEffect(() => {
    const el = preRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    measureEdges()
    const observer = new ResizeObserver(measureEdges)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [measureEdges])

  return (
    <div data-slot="code-block-body" className="relative bg-inherit">
      <section aria-label={`${label} code`} className="bg-inherit">
        <pre
          ref={preRef}
          onScroll={measureEdges}
          dir="ltr"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be reachable by keyboard
          tabIndex={0}
          data-wrap={wrap ? "" : undefined}
          className={cn(
            "chatcn-scroll overflow-x-auto overscroll-x-contain bg-inherit pt-0.5 pb-3.5 font-mono outline-none",
            "focus-visible:shadow-[inset_0_0_0_2px_var(--chatcn-accent)]",
            wrap ? "[overflow-wrap:anywhere] break-words whitespace-pre-wrap" : "whitespace-pre",
            // Side fades start after the line-number gutter, so numbers never fade.
            "[--edge-end:black] [--edge-start:black] [--fade-end:0px] [--fade-start:0px]",
            "data-[scroll-start]:[--edge-start:transparent] data-[scroll-start]:[--fade-start:2rem]",
            "data-[scroll-end]:[--edge-end:transparent] data-[scroll-end]:[--fade-end:2rem]",
            showLineNumbers
              ? "[--gutter:calc(var(--chatcn-code-digits)*1ch+2rem)]"
              : "[--gutter:0px]",
            "[--sides:linear-gradient(to_right,black_var(--gutter),var(--edge-start)_var(--gutter),black_calc(var(--gutter)+var(--fade-start)),black_calc(100%-var(--fade-end)),var(--edge-end))]",
            collapsed
              ? "[mask-image:var(--sides),linear-gradient(to_bottom,black_62%,transparent)] pb-0"
              : "[mask-image:var(--sides)]",
            // The focus ring is inset, so the side fades step aside while the block has focus.
            "[mask-composite:intersect]",
            collapsed
              ? "focus-visible:[mask-image:linear-gradient(to_bottom,black_62%,transparent)]"
              : "focus-visible:[mask-image:none]",
          )}
          style={{ "--chatcn-code-digits": String(lastNumber).length } as React.CSSProperties}
        >
          <code className={cn("flex min-w-full flex-col bg-inherit", !wrap && "w-max")}>
            {visible.map((tokens, i) => (
              <Line
                key={i}
                tokens={tokens}
                number={startLine + i}
                numbered={showLineNumbers}
                marked={marked.has(startLine + i)}
                caret={streaming && i === lines.length - 1}
                diff={isDiff ? diffKind(tokens) : undefined}
              />
            ))}
          </code>
        </pre>
      </section>
      {collapsible ? (
        <div
          className={cn(
            "flex justify-center pb-2.5",
            collapsed ? "absolute inset-x-0 bottom-0" : "pt-1",
          )}
        >
          <Button
            size="xs"
            variant="outline"
            aria-expanded={!collapsed}
            onClick={() => setExpanded((v) => !v)}
            className="rounded-full ps-2.5 pe-2"
          >
            {collapsed ? (
              <>
                Show {hidden} more {hidden === 1 ? "line" : "lines"}
                <ChevronDownIcon />
              </>
            ) : (
              <>
                Show fewer lines
                <ChevronUpIcon />
              </>
            )}
          </Button>
        </div>
      ) : null}
    </div>
  )
}

/** Infers a language from a file name: `route.ts` to `typescript`. */
function languageFromName(name: string) {
  const ext = name.split(".").pop()?.toLowerCase()
  return ext && ext !== name.toLowerCase() ? ext : undefined
}

export function CodeBlockTabs({
  files,
  value: valueProp,
  defaultValue,
  onValueChange,
  actions,
  wrap: wrapProp,
  defaultWrap = false,
  onWrapChange,
  showLineNumbers,
  startLine,
  collapseAfter,
  className,
  ...props
}: CodeBlockTabsProps) {
  const [wrap, setWrap] = useControllable(wrapProp, defaultWrap, onWrapChange)
  const [value, setValue] = useControllable(
    valueProp,
    defaultValue ?? files[0]?.name ?? "",
    onValueChange,
  )
  const active = files.find((f) => f.name === value) ?? files[0]

  return (
    <CodeBlockFrame
      data-variant="tabs"
      aria-busy={active?.streaming || undefined}
      className={className}
      {...props}
    >
      <Tabs.Root value={value} onValueChange={(v) => setValue(String(v))} className="bg-inherit">
        {/* 6 px around the tabs, so the active tab sits concentric in the 12 px frame. */}
        <CodeBlockHeader className="h-10 ps-1.5">
          <Tabs.List
            aria-label="Files"
            className="flex min-w-0 flex-1 [scrollbar-width:none] items-center gap-0.5 overflow-x-auto"
          >
            {files.map((file) => (
              <Tabs.Tab
                key={file.name}
                value={file.name}
                className={cn(
                  "chatcn-focus text-[0.75rem]/[1rem] rounded-(--chatcn-radius-sm) text-(color:--chatcn-fg-subtle) h-7 shrink-0 px-2.5 font-mono whitespace-nowrap",
                  "ease-(--chatcn-ease-standard) transition-colors duration-150",
                  "hover:text-(color:--chatcn-fg) data-[active]:bg-(color:--chatcn-fill-active) data-[active]:text-(color:--chatcn-fg)",
                )}
              >
                {file.name}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <div className="flex shrink-0 items-center gap-0.5">
            {actions}
            <WrapToggle wrap={wrap} onChange={setWrap} />
            <CopyButton value={() => active?.code.replace(/\n$/, "") ?? ""} label="Copy code" />
          </div>
        </CodeBlockHeader>
        {files.map((file) => (
          <Tabs.Panel key={file.name} value={file.name} className="bg-inherit outline-none">
            <CodeBlockBody
              code={file.code}
              language={file.language ?? languageFromName(file.name)}
              streaming={file.streaming}
              wrap={wrap}
              label={file.name}
              showLineNumbers={showLineNumbers}
              startLine={startLine}
              highlightLines={file.highlightLines}
              collapseAfter={collapseAfter}
            />
          </Tabs.Panel>
        ))}
      </Tabs.Root>
    </CodeBlockFrame>
  )
}

export interface CodeBlockProps
  extends CodeBlockOptions,
    Omit<React.ComponentProps<"figure">, "children"> {
  code: string
  /** Fence language: `tsx`, `bash`, `python`. Aliases such as `ts` and `sh` resolve. */
  language?: string
  /** Shown instead of the language in the header. */
  filename?: string
  /** True while the model is writing this block: highlights incrementally and shows the caret. */
  streaming?: boolean
  /** Extra header actions, placed before Copy. */
  actions?: React.ReactNode
  /** Hide the header row (language, wrap and copy). */
  hideHeader?: boolean
}

const LABELS: Record<string, string> = {
  typescript: "TypeScript",
  tsx: "TSX",
  javascript: "JavaScript",
  jsx: "JSX",
  json: "JSON",
  jsonc: "JSON",
  bash: "Bash",
  python: "Python",
  rust: "Rust",
  go: "Go",
  ruby: "Ruby",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  sql: "SQL",
  yaml: "YAML",
  toml: "TOML",
  markdown: "Markdown",
  mdx: "MDX",
  diff: "Diff",
  docker: "Dockerfile",
  graphql: "GraphQL",
  swift: "Swift",
  kotlin: "Kotlin",
  java: "Java",
  cpp: "C++",
  c: "C",
  csharp: "C#",
  php: "PHP",
  powershell: "PowerShell",
  hcl: "HCL",
  prisma: "Prisma",
  vue: "Vue",
  svelte: "Svelte",
  text: "Plain text",
}

/** A readable label for a header: `TypeScript`, `Bash`, or the id as written. */
function languageLabel(lang?: string | null): string {
  const id = resolveLanguage(lang)
  return LABELS[id] ?? id
}

/* -------------------------------------------------------------------------------------------------
 * CodeBlock
 * -----------------------------------------------------------------------------------------------*/

export function CodeBlock({
  code,
  language,
  filename,
  streaming = false,
  actions,
  hideHeader = false,
  wrap: wrapProp,
  defaultWrap = false,
  onWrapChange,
  showLineNumbers,
  startLine,
  highlightLines,
  collapseAfter,
  className,
  ...props
}: CodeBlockProps) {
  const [wrap, setWrap] = useControllable(wrapProp, defaultWrap, onWrapChange)
  const label = languageLabel(language)

  return (
    <CodeBlockFrame
      data-language={language}
      data-streaming={streaming ? "" : undefined}
      aria-busy={streaming || undefined}
      className={className}
      {...props}
    >
      {hideHeader ? null : (
        <CodeBlockHeader>
          <figcaption
            className={cn(
              "min-w-0 flex-1 truncate",
              filename
                ? "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) font-mono"
                : "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)",
            )}
          >
            {filename ?? label}
          </figcaption>
          <div className="flex shrink-0 items-center gap-0.5">
            {actions}
            <WrapToggle wrap={wrap} onChange={setWrap} />
            <CopyButton value={code.replace(/\n$/, "")} label="Copy code" />
          </div>
        </CodeBlockHeader>
      )}
      <CodeBlockBody
        code={code}
        language={language}
        streaming={streaming}
        wrap={wrap}
        label={filename ?? label}
        showLineNumbers={showLineNumbers}
        startLine={startLine}
        highlightLines={highlightLines}
        collapseAfter={collapseAfter}
      />
    </CodeBlockFrame>
  )
}

export default CodeBlock
