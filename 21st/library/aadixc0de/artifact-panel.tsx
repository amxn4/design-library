"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Dialog } from "@base-ui/react/dialog"
import { Menu } from "@base-ui/react/menu"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-drawer:cubic-bezier(0.32, 0.72, 0, 1);--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-artifact-panel")) {
  const style = document.createElement("style")
  style.id = "chatcn-artifact-panel"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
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

/* -------------------------------------------------------------------------------------------------
 * Small parts
 * -----------------------------------------------------------------------------------------------*/

export interface ArtifactPanelActionProps extends React.ComponentProps<typeof Button> {
  /** Tooltip and accessible name. */
  label: string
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

/** An icon action for the panel header, with a tooltip. */
export function ArtifactPanelAction({ label, children, ...props }: ArtifactPanelActionProps) {
  return (
    <Tooltip content={label} side="bottom">
      <Button size="icon-sm" aria-label={label} {...props}>
        {children}
      </Button>
    </Tooltip>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type ArtifactKind = "code" | "document" | "html" | "image"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface ArtifactVersion {
  id: string
  /** Shown in the list. Defaults to `Version 3`. */
  label?: string
  /** When this version was written. Drives "Edited 2 min ago". */
  createdAt?: Date | number | string
  /** Lines added since the previous version. Computed from `content` when omitted. */
  additions?: number
  /** Lines removed since the previous version. Computed from `content` when omitted. */
  deletions?: number
  /** One line on what changed, for example the user request that produced it. */
  summary?: string
  /** Full content of this version. Only used to compute the diff summary. */
  content?: string
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ArtifactView = "code" | "preview"

export interface ArtifactRenderContext {
  content: string
  language?: string
  streaming: boolean
}

export interface ArtifactPanelProps extends Omit<React.ComponentProps<"section">, "title" | "content"> {
  title: React.ReactNode
  kind?: ArtifactKind
  /** Short type label next to the title, for example `React component`. */
  label?: React.ReactNode
  /** The artifact source: code, markdown or HTML. */
  content: string
  /** Language of `content`, for `renderCode` and the download extension. */
  language?: string
  /** Download file name. Defaults to the title plus an extension from `language`. */
  filename?: string
  /** True while the model is writing. Code shows a caret and follows the end. */
  streaming?: boolean

  versions?: ArtifactVersion[]
  version?: string
  onVersionChange?: (id: string) => void

  view?: ArtifactView
  defaultView?: ArtifactView
  onViewChange?: (view: ArtifactView) => void

  /** A rendered preview, or a function of the content. Use `JsxPreview` for React artifacts. */
  preview?: React.ReactNode | ((context: ArtifactRenderContext) => React.ReactNode)
  /** HTML to preview in a sandboxed iframe. HTML artifacts use `content` by default. */
  previewHtml?: string
  /** URL to preview in a sandboxed iframe. */
  previewSrc?: string
  /** iframe sandbox tokens. Never add `allow-same-origin` next to `allow-scripts`. */
  sandbox?: string
  /** A runtime error from the preview. Shows a bar with `onFixError`. */
  previewError?: React.ReactNode
  onFixError?: () => void

  /** Replace the code view, for example with a highlighted code block. */
  renderCode?: (context: ArtifactRenderContext) => React.ReactNode
  /** Extra header actions, placed before copy. Use `ArtifactPanelAction`. */
  actions?: React.ReactNode
  onClose?: () => void

  fullscreen?: boolean
  defaultFullscreen?: boolean
  onFullscreenChange?: (fullscreen: boolean) => void
}

/* -------------------------------------------------------------------------------------------------
 * Layout context: lets the panel adapt to the side panel or the mobile sheet.
 * -----------------------------------------------------------------------------------------------*/

type Presentation = "side" | "sheet" | "inline"

const LayoutContext = React.createContext<{ presentation: Presentation; titleId?: string }>({
  presentation: "inline",
})

function useControllable<T>(prop: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [state, setState] = React.useState(initial)
  const value = prop ?? state
  const set = React.useCallback(
    (next: T) => {
      if (prop === undefined) setState(next)
      onChange?.(next)
    },
    [prop, onChange],
  )
  return [value, set] as const
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const EXTENSIONS: Record<string, string> = {
  tsx: "tsx",
  jsx: "jsx",
  typescript: "ts",
  ts: "ts",
  javascript: "js",
  js: "js",
  html: "html",
  css: "css",
  markdown: "md",
  md: "md",
  python: "py",
  py: "py",
  json: "json",
  svg: "svg",
  mermaid: "mmd",
}

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "artifact"
  )
}

/** The model is writing here: the same square caret the rest of chatcn uses. */
function Caret() {
  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      className="bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[2px] align-baseline"
    />
  )
}

/**
 * Plain monochrome code with line numbers. While streaming it follows the end, unless the reader
 * has scrolled up, and the caret marks where the model is writing.
 */
export function ArtifactCode({
  content,
  streaming = false,
  className,
}: {
  content: string
  streaming?: boolean
  className?: string
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const pinned = React.useRef(true)
  const lines = React.useMemo(() => {
    const all = content.split("\n")
    if (!streaming && all.length > 1 && all.at(-1) === "") all.pop()
    return all
  }, [content, streaming])
  const digits = String(lines.length).length

  React.useLayoutEffect(() => {
    const el = scrollRef.current
    if (el && streaming && pinned.current) el.scrollTop = el.scrollHeight
  }, [content, streaming])

  return (
    <div
      ref={scrollRef}
      data-slot="artifact-code"
      onScroll={(event) => {
        const el = event.currentTarget
        pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64
      }}
      className={cn(
        "chatcn-scroll size-full overflow-auto [overflow-anchor:none]",
        "text-[0.8125rem]/[1.25rem] font-mono leading-5",
        className,
      )}
    >
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable code must be reachable by keyboard */}
      <pre tabIndex={0} className="chatcn-focus w-max min-w-full py-3 outline-offset-[-2px]">
        <code className="block">
          {lines.map((line, i) => (
            <span key={i} className="flex">
              <span
                aria-hidden="true"
                className="bg-(color:--chatcn-bg) text-(color:--chatcn-fg-subtle) sticky start-0 shrink-0 ps-4 pe-4 text-end tabular-nums select-none"
                style={{ width: `calc(${digits}ch + 2rem)` }}
              >
                {i + 1}
              </span>
              <span className="text-(color:--chatcn-fg) pe-6 whitespace-pre">
                {line}
                {streaming && i === lines.length - 1 ? <Caret /> : null}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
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

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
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
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode2)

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

function downloadText(text: string, name: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const iconNode3: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m7.5 10.5 3.09 3.09a2 2 0 0 0 2.82 0l3.09-3.09"}],
  ["path", {"d":"M12 3.5v7"}],
]

const DownloadIcon: Icon = /* @__PURE__ */ createIcon("download", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M14 4v3.5a2.5 2.5 0 0 0 2.5 2.5H20"}],
  ["path", {"d":"m20.25 3.75-2.71 2.71"}],
  ["path", {"d":"M10 20v-3.5A2.5 2.5 0 0 0 7.5 14H4"}],
  ["path", {"d":"m3.75 20.25 2.71-2.71"}],
]

const Minimize2Icon: Icon = /* @__PURE__ */ createIcon("minimize-2", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m13.75 10.25 3.21-3.21"}],
  ["path", {"d":"M9.5 20.5H6A2.5 2.5 0 0 1 3.5 18v-3.5"}],
  ["path", {"d":"m10.25 13.75-3.21 3.21"}],
]

const Maximize2Icon: Icon = /* @__PURE__ */ createIcon("maximize-2", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode6)

/** Code and Preview. A segmented control with a sliding pill; keyboard switches never animate. */
function ViewToggle({
  value,
  onChange,
  panelId,
  disabledPreview,
}: {
  value: ArtifactView
  onChange: (view: ArtifactView) => void
  panelId: string
  disabledPreview?: boolean
}) {
  const [instant, setInstant] = React.useState(false)
  const views: ArtifactView[] = ["code", "preview"]
  return (
    <div
      role="tablist"
      aria-label="Artifact view"
      data-slot="artifact-view-toggle"
      data-view={value}
      data-instant={instant ? "" : undefined}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
        event.preventDefault()
        setInstant(true)
        const next = value === "code" ? "preview" : "code"
        if (next === "preview" && disabledPreview) return
        onChange(event.key === "Home" ? "code" : event.key === "End" ? "preview" : next)
        const target = event.currentTarget.querySelector<HTMLButtonElement>(
          `[data-view-option="${event.key === "Home" ? "code" : event.key === "End" ? "preview" : next}"]`,
        )
        target?.focus()
      }}
      onPointerDown={() => setInstant(false)}
      className="group/toggle bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) relative grid h-7 grid-cols-2 p-0.5"
    >
      <span
        aria-hidden="true"
        className={cn(
          "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) rounded-(--chatcn-radius-sm) absolute inset-y-0.5 start-0.5 w-[calc(50%-2px)]",
          "ease-(--chatcn-ease-in-out) transition-[translate] duration-200",
          "group-data-[view=preview]/toggle:translate-x-full rtl:group-data-[view=preview]/toggle:-translate-x-full",
          "group-data-[instant]/toggle:transition-none motion-reduce:transition-none",
        )}
      />
      {views.map((view) => {
        const selected = value === view
        return (
          <button
            key={view}
            type="button"
            role="tab"
            data-view-option={view}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            disabled={view === "preview" && disabledPreview}
            onClick={() => onChange(view)}
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] relative z-[1] min-w-16 px-2.5 font-medium",
              "ease-(--chatcn-ease-standard) transition-colors duration-150 disabled:opacity-50",
              selected ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg)",
            )}
          >
            {view === "code" ? "Code" : "Preview"}
          </button>
        )
      })}
    </div>
  )
}

interface ArtifactVersionsProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Oldest first. */
  versions: ArtifactVersion[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Show "Edited 2 min ago" and the diff summary next to the switcher. */
  showMeta?: boolean
  disabled?: boolean
}

function toTime(value: ArtifactVersion["createdAt"]) {
  if (value === undefined) return undefined
  const t = value instanceof Date ? value.getTime() : new Date(value).getTime()
  return Number.isNaN(t) ? undefined : t
}

/** Re-renders every 30 seconds so relative times stay true without ticking visibly. */
function useNow(active: boolean, fallback: number) {
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  // Until then times read relative to the newest one, so the first render is stable.
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [active])
  return now ?? fallback
}

/**
 * Line diff counts between two texts. Exact LCS for normal artifact sizes; above about four
 * million cell comparisons it falls back to a multiset count, which is close and never slow.
 */
function diffLines(previous: string, next: string): { additions: number; deletions: number } {
  const a = previous.split("\n")
  const b = next.split("\n")
  // Trim the shared head and tail first: most edits touch a small region.
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++
  let endA = a.length - 1
  let endB = b.length - 1
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA--
    endB--
  }
  const x = a.slice(start, endA + 1)
  const y = b.slice(start, endB + 1)
  if (x.length === 0 || y.length === 0) return { additions: y.length, deletions: x.length }

  let common = 0
  if (x.length * y.length <= 4_000_000) {
    let prev = new Uint32Array(y.length + 1)
    let row = new Uint32Array(y.length + 1)
    for (let i = 1; i <= x.length; i++) {
      for (let j = 1; j <= y.length; j++) {
        row[j] =
          x[i - 1] === y[j - 1]
            ? (prev[j - 1] as number) + 1
            : Math.max(prev[j] as number, row[j - 1] as number)
      }
      ;[prev, row] = [row, prev]
    }
    common = prev[y.length] as number
  } else {
    const counts = new Map<string, number>()
    for (const line of x) counts.set(line, (counts.get(line) ?? 0) + 1)
    for (const line of y) {
      const n = counts.get(line) ?? 0
      if (n > 0) {
        common++
        counts.set(line, n - 1)
      }
    }
  }
  return { additions: y.length - common, deletions: x.length - common }
}

function statsFor(versions: ArtifactVersion[], index: number) {
  const version = versions[index]
  if (!version) return undefined
  if (version.additions !== undefined || version.deletions !== undefined) {
    return { additions: version.additions ?? 0, deletions: version.deletions ?? 0 }
  }
  const previous = versions[index - 1]
  if (index === 0) {
    return version.content !== undefined
      ? { additions: version.content.split("\n").length, deletions: 0 }
      : undefined
  }
  if (version.content === undefined || previous?.content === undefined) return undefined
  return diffLines(previous.content, version.content)
}

const iconNode7: IconNode = [
  ["path", {"d":"m14.75 6-4.23 4.23a2.5 2.5 0 0 0 0 3.54L14.75 18"}],
]

const ChevronLeftIcon: Icon = /* @__PURE__ */ createIcon("chevron-left", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"m7.5 9 3.09-3.09a2 2 0 0 1 2.82 0L16.5 9"}],
  ["path", {"d":"m7.5 15 3.09 3.09a2 2 0 0 0 2.82 0L16.5 15"}],
]

const ChevronsUpDownIcon: Icon = /* @__PURE__ */ createIcon("chevrons-up-down", iconNode8)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = "\u00a0"

/** "just now", "2 min ago", "3 h ago", "yesterday", then a short date. */
function formatRelative(time: number, now: number) {
  const s = Math.max(0, Math.round((now - time) / 1000))
  if (s < 45) return "just now"
  const m = Math.round(s / 60)
  if (m < 60) return `${m}${NBSP}min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}${NBSP}h ago`
  if (h < 48) return "yesterday"
  return new Date(time).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

const MINUS = "\u2212"

function DiffStat({
  additions,
  deletions,
  className,
}: {
  additions: number
  deletions: number
  className?: string
}) {
  return (
    <span
      data-slot="artifact-diff-stat"
      className={cn("text-[0.75rem]/[1rem] inline-flex gap-1.5 font-mono tabular-nums", className)}
    >
      <span className="text-(color:--chatcn-fg-muted)">
        <span className="sr-only">{additions} lines added</span>
        <span aria-hidden="true">+{additions}</span>
      </span>
      <span className="text-(color:--chatcn-fg-subtle)">
        <span className="sr-only">{deletions} lines removed</span>
        <span aria-hidden="true">
          {MINUS}
          {deletions}
        </span>
      </span>
    </span>
  )
}

const iconNode9: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode9)

/* -------------------------------------------------------------------------------------------------
 * ArtifactVersions
 * -----------------------------------------------------------------------------------------------*/

function ArtifactVersions({
  versions,
  value: valueProp,
  defaultValue,
  onValueChange,
  showMeta = false,
  disabled = false,
  className,
  ...props
}: ArtifactVersionsProps) {
  const [valueState, setValueState] = React.useState(
    () => defaultValue ?? versions.at(-1)?.id ?? "",
  )
  const value = valueProp ?? valueState
  const index = Math.max(
    0,
    versions.findIndex((v) => v.id === value),
  )
  const current = versions[index]
  const latestIndex = versions.length - 1
  const hasTimes = versions.some((v) => v.createdAt !== undefined)
  const newest = Math.max(0, ...versions.map((v) => toTime(v.createdAt) ?? 0))
  const now = useNow(hasTimes, newest)

  // A new version arriving moves an uncontrolled switcher to it, the way a fresh edit should.
  const lastLatest = React.useRef(versions.at(-1)?.id)
  React.useEffect(() => {
    const latest = versions.at(-1)?.id
    if (latest === lastLatest.current) return
    const wasOnLatest = valueState === lastLatest.current
    lastLatest.current = latest
    if (valueProp === undefined && latest && wasOnLatest) setValueState(latest)
  }, [versions, valueProp, valueState])

  const select = (id: string) => {
    if (valueProp === undefined) setValueState(id)
    onValueChange?.(id)
  }

  if (!current) return null
  const time = toTime(current.createdAt)
  const stats = statsFor(versions, index)
  const single = versions.length < 2

  return (
    <div
      data-slot="artifact-versions"
      className={cn("flex min-w-0 items-center gap-2", className)}
      {...props}
    >
      <div className="flex shrink-0 items-center">
        <Button
          size="icon-xs"
          aria-label="Previous version"
          disabled={disabled || index === 0}
          onClick={() => select(versions[index - 1]?.id ?? current.id)}
        >
          <ChevronLeftIcon className="rtl:-scale-x-100" />
        </Button>
        <Menu.Root>
          <Menu.Trigger
            disabled={disabled || single}
            aria-label={`v${index + 1} of ${versions.length}, choose a version`}
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] text-(color:--chatcn-fg) inline-flex h-6 items-center gap-1 px-1.5 font-medium whitespace-nowrap tabular-nums select-none",
              "ease-(--chatcn-ease-standard) transition-colors duration-150",
              "hover:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill-hover) disabled:pointer-events-none",
            )}
          >
            {/* The trailing space keeps the computed text "v4 of 4", matching the accessible name. */}
            {`v${index + 1} `}
            {single ? null : (
              <>
                <span className="text-(color:--chatcn-fg-subtle) font-normal @max-[26rem]:hidden">
                  of {versions.length}
                </span>
                <ChevronsUpDownIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3" />
              </>
            )}
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50 outline-none">
              <Menu.Popup
                data-slot="artifact-versions-menu"
                className={cn(
                  "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-lg) chatcn-scroll max-h-(--available-height) w-72 overflow-y-auto p-1 outline-none",
                  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale] duration-180",
                  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
                  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
                  "data-[instant]:transition-none motion-reduce:transition-opacity",
                )}
              >
                <Menu.RadioGroup value={current.id} onValueChange={(id: string) => select(id)}>
                  {versions
                    .map((version, i) => ({ version, i }))
                    .reverse()
                    .map(({ version, i }) => {
                      const t = toTime(version.createdAt)
                      const s = statsFor(versions, i)
                      return (
                        <Menu.RadioItem
                          key={version.id}
                          value={version.id}
                          closeOnClick
                          className={cn(
                            "rounded-(--chatcn-radius-md) grid cursor-default grid-cols-[1rem_minmax(0,1fr)_auto] items-start gap-x-2 px-2 py-1.5 outline-none select-none",
                            "data-[highlighted]:bg-(color:--chatcn-fill-hover)",
                          )}
                        >
                          <span className="grid h-5 place-items-center">
                            <Menu.RadioItemIndicator keepMounted={false}>
                              <CheckIcon className="text-(color:--chatcn-fg) size-3.5" />
                            </Menu.RadioItemIndicator>
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) flex items-baseline gap-1.5 leading-5 font-medium">
                              {version.label ?? `Version ${i + 1}`}
                              {i === latestIndex ? (
                                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-normal">
                                  Latest
                                </span>
                              ) : null}
                            </span>
                            {version.summary ? (
                              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) truncate">
                                {version.summary}
                              </span>
                            ) : null}
                            {t !== undefined ? (
                              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">
                                Edited {formatRelative(t, now)}
                              </span>
                            ) : null}
                          </span>
                          {s ? <DiffStat {...s} className="leading-5" /> : <span />}
                        </Menu.RadioItem>
                      )
                    })}
                </Menu.RadioGroup>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
        <Button
          size="icon-xs"
          aria-label="Next version"
          disabled={disabled || index >= latestIndex}
          onClick={() => select(versions[index + 1]?.id ?? current.id)}
        >
          <ChevronRightIcon className="rtl:-scale-x-100" />
        </Button>
      </div>
      {showMeta && (time !== undefined || stats) ? (
        <span
          data-slot="artifact-versions-meta"
          // Inside a narrow @container (the artifact panel), the switcher keeps the room.
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-2 truncate @max-[28rem]:hidden"
        >
          {time !== undefined ? (
            <span className="truncate">Edited {formatRelative(time, now)}</span>
          ) : null}
          {stats && index > 0 ? <DiffStat {...stats} /> : null}
        </span>
      ) : null}
    </div>
  )
}

const iconNode10: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode10)

/* -------------------------------------------------------------------------------------------------
 * ArtifactPanel
 * -----------------------------------------------------------------------------------------------*/

export function ArtifactPanel({
  title,
  kind = "code",
  label,
  content,
  language,
  filename,
  streaming = false,
  versions,
  version,
  onVersionChange,
  view: viewProp,
  defaultView,
  onViewChange,
  preview,
  previewHtml,
  previewSrc,
  sandbox = "allow-scripts allow-forms allow-popups allow-modals",
  previewError,
  onFixError,
  renderCode,
  actions,
  onClose,
  fullscreen: fullscreenProp,
  defaultFullscreen = false,
  onFullscreenChange,
  className,
  onKeyDown,
  ...props
}: ArtifactPanelProps) {
  const { presentation, titleId: contextTitleId } = React.useContext(LayoutContext)
  const fallbackTitleId = React.useId()
  const titleId = contextTitleId ?? fallbackTitleId
  const bodyId = React.useId()

  const html = previewHtml ?? (kind === "html" ? content : undefined)
  const hasPreview =
    preview !== undefined || html !== undefined || previewSrc !== undefined || kind === "image"
  const hasToolbar = hasPreview || streaming || Boolean(versions?.length)

  // Code while the model writes, then the preview once it is done, unless the reader chose.
  const chose = React.useRef(false)
  const initialView: ArtifactView = defaultView ?? (hasPreview && !streaming ? "preview" : "code")
  const [viewState, setViewState] = React.useState<ArtifactView>(initialView)
  const view = hasPreview ? (viewProp ?? viewState) : "code"
  const setView = (next: ArtifactView) => {
    chose.current = true
    if (viewProp === undefined) setViewState(next)
    onViewChange?.(next)
  }
  const wasStreaming = React.useRef(streaming)
  React.useEffect(() => {
    if (wasStreaming.current === streaming) return
    wasStreaming.current = streaming
    if (chose.current || viewProp !== undefined || !hasPreview) return
    const next = streaming ? "code" : "preview"
    setViewState(next)
    onViewChange?.(next)
  }, [streaming, hasPreview, viewProp, onViewChange])

  const [fullscreen, setFullscreen] = useControllable(
    fullscreenProp,
    defaultFullscreen,
    onFullscreenChange,
  )
  const isFullscreen = fullscreen && presentation !== "sheet"

  // An iframe reloads on every srcDoc change, so it only takes content once writing settles.
  const [settledHtml, setSettledHtml] = React.useState(streaming ? undefined : html)
  React.useEffect(() => {
    if (!streaming) setSettledHtml(html)
  }, [html, streaming])

  const renderContext: ArtifactRenderContext = { content, language, streaming }
  const titleText = typeof title === "string" ? title : "artifact"
  const extension =
    EXTENSIONS[language ?? ""] ?? (kind === "html" ? "html" : kind === "document" ? "md" : "txt")
  const downloadName = filename ?? `${slugify(titleText)}.${extension}`
  const lineCount = content ? content.split("\n").length : 0

  let body: React.ReactNode
  if (view === "code") {
    body = renderCode ? (
      renderCode(renderContext)
    ) : (
      <ArtifactCode content={content} streaming={streaming} />
    )
  } else if (preview !== undefined) {
    body = (
      <div data-slot="artifact-preview" className="chatcn-scroll size-full overflow-auto">
        {typeof preview === "function" ? preview(renderContext) : preview}
      </div>
    )
  } else if (kind === "image" && !html && !previewSrc) {
    body = (
      <div
        data-slot="artifact-preview"
        className="chatcn-scroll grid size-full place-items-center overflow-auto p-6"
      >
        <img
          src={content}
          alt={titleText}
          className="rounded-(--chatcn-radius-md) shadow-(--chatcn-shadow-border) max-h-full max-w-full object-contain"
        />
      </div>
    )
  } else if (previewSrc || settledHtml !== undefined) {
    body = (
      <iframe
        data-slot="artifact-preview"
        title={`${titleText} preview`}
        src={previewSrc}
        srcDoc={previewSrc ? undefined : settledHtml}
        sandbox={sandbox}
        className="bg-(color:--chatcn-bg) size-full border-0"
      />
    )
  } else {
    body = (
      <div className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) flex size-full items-center justify-center gap-2">
        <Spinner />
        Building preview…
      </div>
    )
  }

  return (
    <section
      aria-labelledby={titleId}
      data-slot="artifact-panel"
      data-artifact-view={view}
      data-streaming={streaming ? "" : undefined}
      data-fullscreen={isFullscreen ? "" : undefined}
      data-presentation={presentation}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.key !== "Escape") return
        if (isFullscreen) {
          event.preventDefault()
          setFullscreen(false)
        } else if (onClose && presentation !== "sheet") {
          event.preventDefault()
          onClose()
        }
      }}
      className={cn(
        "bg-(color:--chatcn-bg) text-(color:--chatcn-fg) @container flex size-full min-h-0 min-w-0 flex-col",
        isFullscreen && "fixed inset-0 z-50",
        className,
      )}
      {...props}
    >
      <header
        data-slot="artifact-panel-header"
        className={cn(
          "flex h-12 shrink-0 items-center gap-2 ps-4 pe-2",
          !hasToolbar && "border-(color:--chatcn-border) border-b",
        )}
      >
        <div className="flex min-w-0 flex-1 items-baseline gap-2">
          <h2 id={titleId} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) truncate font-medium">
            {title}
          </h2>
          {label ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 truncate max-sm:hidden">
              {label}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {actions}
          <Tooltip content={kind === "code" ? "Copy code" : "Copy"} side="bottom">
            <CopyButton
              value={() => content}
              label={kind === "code" ? "Copy code" : "Copy"}
              disabled={content.length === 0}
            />
          </Tooltip>
          <ArtifactPanelAction
            label="Download"
            disabled={content.length === 0 || streaming}
            onClick={() =>
              downloadText(content, downloadName, kind === "html" ? "text/html" : "text/plain")
            }
          >
            <DownloadIcon />
          </ArtifactPanelAction>
          {presentation === "sheet" ? null : (
            <ArtifactPanelAction
              label={isFullscreen ? "Exit full screen" : "Full screen"}
              onClick={() => setFullscreen(!isFullscreen)}
            >
              {isFullscreen ? <Minimize2Icon /> : <Maximize2Icon />}
            </ArtifactPanelAction>
          )}
          {onClose ? (
            <>
              <span aria-hidden="true" className="bg-(color:--chatcn-border) mx-1 h-4 w-px" />
              <ArtifactPanelAction label="Close artifact" onClick={onClose}>
                <XIcon />
              </ArtifactPanelAction>
            </>
          ) : null}
        </div>
      </header>

      {/* An empty toolbar is only a gap: it shows when it holds a toggle, progress or versions. */}
      {hasToolbar ? (
        <div
          data-slot="artifact-panel-toolbar"
          className="border-(color:--chatcn-border) flex h-10 shrink-0 items-center gap-3 border-b ps-3 pe-2"
        >
          {hasPreview ? <ViewToggle value={view} onChange={setView} panelId={bodyId} /> : null}
          <div
            aria-live="polite"
            className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1.5"
          >
            {streaming ? (
              <>
                <Spinner className="text-(color:--chatcn-fg)" />
                <span className="text-(color:--chatcn-fg-muted)">Writing…</span>
                <span aria-hidden="true" className="@max-[28rem]:hidden">
                  ·
                </span>
                <span className="tabular-nums @max-[28rem]:hidden">
                  {lineCount}
                  {" "}lines
                </span>
              </>
            ) : null}
          </div>
          {versions && versions.length > 0 ? (
            <ArtifactVersions
              versions={versions}
              value={version}
              onValueChange={onVersionChange}
              showMeta={!streaming}
              disabled={streaming}
              className="ms-auto min-w-0 flex-row-reverse"
            />
          ) : null}
        </div>
      ) : null}

      <div
        id={bodyId}
        {...(hasPreview
          ? { role: "tabpanel", "aria-label": view === "code" ? "Code" : "Preview" }
          : {})}
        data-slot="artifact-panel-body"
        className="relative min-h-0 flex-1"
      >
        {body}
        {previewError && view === "preview" ? (
          <div
            role="alert"
            className="bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) absolute inset-x-3 bottom-3 flex items-start gap-2.5 p-3"
          >
            <CircleAlertIcon className="text-(color:--chatcn-red) mt-0.5 size-4 shrink-0" />
            <div className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 flex-1">
              <p className="font-medium">The preview hit an error</p>
              <p className="text-(color:--chatcn-fg-muted) text-[0.75rem]/[1rem] mt-0.5 font-mono break-words">
                {previewError}
              </p>
            </div>
            {onFixError ? (
              <Button size="sm" variant="solid" onClick={onFixError}>
                Fix error
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}

/** A size: a number is a percentage of the group, a string like `"360px"` is pixels. */
type ResizableSize = number | `${number}px`

/* -------------------------------------------------------------------------------------------------
 * ArtifactLayout: the chat with the panel beside it, or a bottom sheet on small screens.
 * -----------------------------------------------------------------------------------------------*/

export interface ArtifactLayoutProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The conversation. */
  children: React.ReactNode
  /** The panel, usually an `ArtifactPanel`. */
  panel: React.ReactNode
  open: boolean
  onOpenChange?: (open: boolean) => void
  /** `auto` uses the sheet below 768 px. */
  layout?: "auto" | "side" | "sheet"
  /** Panel size on open. Percent of the layout, or pixels like `"640px"`. */
  defaultSize?: ResizableSize
  minSize?: ResizableSize
  maxSize?: ResizableSize
  /** Smallest width the conversation keeps. */
  minContentSize?: ResizableSize
  /** Persist the split in localStorage under this key. */
  autoSaveId?: string
  /** Accessible name for the sheet on small screens. */
  sheetLabel?: string
}

function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query)
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }
}

function useMediaQuery(query: string) {
  const subscribe = React.useMemo(() => subscribeMedia(query), [query])
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

const EXIT_MS = 200

/* -------------------------------------------------------------------------------------------------
 * Mobile sheet: 500 ms on the drawer curve, drag the grabber down to dismiss.
 * -----------------------------------------------------------------------------------------------*/

function ArtifactSheet({
  open,
  onOpenChange,
  label,
  children,
}: {
  open: boolean
  onOpenChange?: (open: boolean) => void
  label: string
  children: React.ReactNode
}) {
  const popupRef = React.useRef<HTMLDivElement>(null)
  const titleId = React.useId()
  const drag = React.useRef<{ y: number; t: number; dy: number; v: number } | null>(null)

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { y: event.clientY, t: event.timeStamp, dy: 0, v: 0 }
  }
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    const popup = popupRef.current
    if (!state || !popup) return
    const raw = event.clientY - state.y
    // Dragging up meets resistance; dragging down tracks the finger 1:1.
    const dy = raw < 0 ? -Math.sqrt(-raw) * 2 : raw
    const dt = Math.max(1, event.timeStamp - state.t)
    state.v = (dy - state.dy) / dt
    state.dy = dy
    state.t = event.timeStamp
    popup.style.transition = "none"
    popup.style.translate = `0 ${dy}px`
  }
  const onPointerUp = () => {
    const state = drag.current
    const popup = popupRef.current
    drag.current = null
    if (!state || !popup) return
    popup.style.transition = ""
    const dismiss = state.dy > popup.offsetHeight * 0.25 || state.v > 0.5
    if (dismiss) {
      popup.style.translate = "0 100%"
      onOpenChange?.(false)
    } else popup.style.translate = ""
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => onOpenChange?.(next)}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cn(
            "bg-(color:--chatcn-scrim) fixed inset-0 z-50",
            "ease-(--chatcn-ease-drawer) transition-opacity duration-500",
            "data-[ending-style]:opacity-0 data-[ending-style]:duration-[375ms] data-[starting-style]:opacity-0",
          )}
        />
        <Dialog.Popup
          ref={popupRef}
          // Focus the sheet itself: a focus ring and tooltip on Close would greet every open.
          initialFocus={popupRef}
          aria-labelledby={titleId}
          data-slot="artifact-sheet"
          className={cn(
            "rounded-t-(--chatcn-radius-xl) bg-(color:--chatcn-bg) shadow-(--chatcn-shadow-xl) fixed inset-x-0 bottom-0 z-50 flex h-[88dvh] flex-col overflow-hidden outline-none",
            "overscroll-contain pb-[env(safe-area-inset-bottom)]",
            "ease-(--chatcn-ease-drawer) transition-[translate,opacity] duration-500",
            "data-[ending-style]:translate-y-full data-[ending-style]:duration-[375ms] data-[starting-style]:translate-y-full",
            "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:opacity-0",
            "motion-reduce:duration-150 motion-reduce:data-[ending-style]:translate-y-0 motion-reduce:data-[ending-style]:opacity-0",
          )}
        >
          <Dialog.Title id={titleId} className="sr-only">
            {label}
          </Dialog.Title>
          <div
            aria-hidden="true"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="flex h-5 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
          >
            <span className="bg-(color:--chatcn-border-strong) h-1 w-9 rounded-full" />
          </div>
          <div className="min-h-0 flex-1">
            <LayoutContext.Provider value={{ presentation: "sheet" }}>
              {children}
            </LayoutContext.Provider>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type Direction = "horizontal" | "vertical"

/* -------------------------------------------------------------------------------------------------
 * ResizableGroup
 * -----------------------------------------------------------------------------------------------*/

interface ResizableGroupProps extends React.ComponentProps<"div"> {
  direction?: Direction
  /** Called with panel sizes in percent, in DOM order, after every change. */
  onLayout?: (sizes: number[]) => void
  /** Persist the layout in localStorage under this key. */
  autoSaveId?: string
}

interface PanelConfig {
  id: string
  defaultSize?: ResizableSize
  minSize?: ResizableSize
  maxSize?: ResizableSize
  collapsible?: boolean
  collapsedSize?: ResizableSize
  onCollapsedChange?: (collapsed: boolean) => void
}

function readSaved(key?: string): Record<string, number> | null {
  if (!key || typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(`chatcn-resizable:${key}`)
    return raw ? (JSON.parse(raw) as Record<string, number>) : null
  } catch {
    return null
  }
}

function toPercent(size: ResizableSize | undefined, groupPx: number, fallback: number) {
  if (size === undefined) return fallback
  if (typeof size === "number") return size
  const px = Number.parseFloat(size)
  return groupPx > 0 ? (px / groupPx) * 100 : fallback
}

/* -------------------------------------------------------------------------------------------------
 * Layout math. Everything is stored as percentages that sum to 100.
 * -----------------------------------------------------------------------------------------------*/

const EPS = 0.01

function round(n: number) {
  return Math.round(n * 1000) / 1000
}

/**
 * Clamp every panel into its bounds, then hand the leftover (or the deficit) to panels that still
 * have room, last panel first. Collapsed panels hold their collapsed size.
 */
function settle(
  order: string[],
  sizes: Record<string, number>,
  bounds: (id: string) => { min: number; max: number; collapsed: number },
  collapsed: Record<string, boolean>,
) {
  const next: Record<string, number> = {}
  for (const id of order) {
    const b = bounds(id)
    const value = sizes[id] ?? 100 / order.length
    next[id] = collapsed[id] ? b.collapsed : Math.min(b.max, Math.max(b.min, value))
  }
  let diff = 100 - order.reduce((sum, id) => sum + (next[id] ?? 0), 0)
  for (let pass = 0; pass < 2 && Math.abs(diff) > EPS; pass++) {
    for (const id of [...order].reverse()) {
      if (collapsed[id] && pass === 0) continue
      const b = bounds(id)
      const current = next[id] ?? 0
      const room = diff > 0 ? b.max - current : current - b.min
      if (room <= 0 && pass === 0) continue
      const take = pass === 0 ? Math.sign(diff) * Math.min(Math.abs(diff), room) : diff
      next[id] = current + take
      diff -= take
      if (Math.abs(diff) <= EPS) break
    }
  }
  for (const id of order) next[id] = round(next[id] ?? 0)
  return next
}

function sameSizes(a: Record<string, number>, b: Record<string, number>) {
  const ka = Object.keys(a)
  if (ka.length !== Object.keys(b).length) return false
  return ka.every((k) => Math.abs((a[k] ?? 0) - (b[k] ?? 0)) < EPS)
}

interface GroupContextValue {
  direction: Direction
  register: (config: PanelConfig) => () => void
  update: (config: PanelConfig) => void
  sizes: Record<string, number>
  collapsed: Record<string, boolean>
  dragging: string | null
  /** Bumps whenever panels mount or unmount so handles can find their neighbors. */
  version: number
  api: {
    getGroup: () => HTMLDivElement | null
    getConfig: (id: string) => PanelConfig | undefined
    getSizes: () => Record<string, number>
    bounds: (id: string) => { min: number; max: number; collapsed: number }
    setPair: (a: string, b: string, nextA: number, snap?: boolean) => void
    resetPair: (a: string, b: string) => void
    toggleCollapse: (id: string, partner?: string) => void
    resize: (id: string, size: number) => void
    setDragging: (handleId: string | null) => void
  }
}

const GroupContext = React.createContext<GroupContextValue | null>(null)

function ResizableGroup({
  direction = "horizontal",
  onLayout,
  autoSaveId,
  className,
  style,
  children,
  ref,
  ...props
}: ResizableGroupProps) {
  const groupRef = React.useRef<HTMLDivElement>(null)
  const configs = React.useRef(new Map<string, PanelConfig>())
  const [order, setOrder] = React.useState<string[]>([])
  const [sizes, setSizes] = React.useState<Record<string, number>>({})
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({})
  const [groupPx, setGroupPx] = React.useState(0)
  const [dragging, setDragging] = React.useState<string | null>(null)
  const [version, setVersion] = React.useState(0)
  const saved = React.useRef(readSaved(autoSaveId))

  // Latest values for event handlers, which outlive renders.
  const live = React.useRef({ order, sizes, collapsed, groupPx })
  live.current = { order, sizes, collapsed, groupPx }

  const bounds = React.useCallback((id: string) => {
    const config = configs.current.get(id)
    const px = live.current.groupPx
    const min = toPercent(config?.minSize, px, 0)
    const max = toPercent(config?.maxSize, px, 100)
    return {
      min: Math.min(min, 100),
      max: Math.max(min, max),
      collapsed: toPercent(config?.collapsedSize, px, 0),
    }
  }, [])

  const commit = React.useCallback(
    (nextSizes: Record<string, number>) => {
      const settled = settle(live.current.order, nextSizes, bounds, live.current.collapsed)
      setSizes((prev) => (sameSizes(prev, settled) ? prev : settled))
      return settled
    },
    [bounds],
  )

  const setCollapsedFor = React.useCallback((id: string, value: boolean) => {
    if (Boolean(live.current.collapsed[id]) === value) return
    live.current.collapsed = { ...live.current.collapsed, [id]: value }
    setCollapsed(live.current.collapsed)
    configs.current.get(id)?.onCollapsedChange?.(value)
  }, [])

  // Measure the group so pixel constraints can be turned into percentages.
  React.useLayoutEffect(() => {
    const el = groupRef.current
    if (!el) return
    const measure = () => {
      const rect = el.getBoundingClientRect()
      setGroupPx(direction === "horizontal" ? rect.width : rect.height)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [direction])

  // Re-settle when panels change or the group resizes: pixel minimums shift in percent terms.
  React.useLayoutEffect(() => {
    if (order.length === 0) return
    const current = live.current.sizes
    const known = order.filter((id) => current[id] !== undefined)
    const fresh = order.filter((id) => current[id] === undefined)
    const next: Record<string, number> = {}
    // New panels take their default (or saved) size; existing panels share what is left.
    let freshTotal = 0
    for (const id of fresh) {
      const config = configs.current.get(id)
      const stored = saved.current?.[id]
      const value =
        stored ?? toPercent(config?.defaultSize, groupPx, 100 / Math.max(order.length, 1))
      next[id] = value
      freshTotal += value
    }
    const knownTotal = known.reduce((sum, id) => sum + (current[id] ?? 0), 0)
    const room = Math.max(0, 100 - freshTotal)
    for (const id of known) {
      next[id] = knownTotal > 0 ? ((current[id] ?? 0) / knownTotal) * room : room / known.length
    }
    commit(next)
  }, [order, groupPx])

  React.useEffect(() => {
    if (order.length === 0 || order.some((id) => sizes[id] === undefined)) return
    onLayout?.(order.map((id) => sizes[id] ?? 0))
    // Remember sizes of panels that unmount, so a reopened panel comes back at its last width.
    saved.current = { ...saved.current, ...sizes }
    if (autoSaveId) {
      try {
        window.localStorage.setItem(`chatcn-resizable:${autoSaveId}`, JSON.stringify(saved.current))
      } catch {
        // Storage can be unavailable (private mode). The layout still works.
      }
    }
  }, [sizes, order, onLayout, autoSaveId])

  // Panels are ordered by DOM position, so conditional panels slot in where they render.
  const sort = React.useCallback(() => {
    const el = groupRef.current
    if (!el) return
    const ids = Array.from(
      el.querySelectorAll<HTMLElement>(":scope > [data-slot='resizable-panel']"),
    ).map((node) => node.dataset.panelId as string)
    setOrder((prev) => (prev.join() === ids.join() ? prev : ids))
    setVersion((v) => v + 1)
  }, [])

  // Child layout effects run before this group's ref attaches, so the first sort happens here.
  React.useLayoutEffect(() => sort(), [sort])

  const register = React.useCallback(
    (config: PanelConfig) => {
      configs.current.set(config.id, config)
      sort()
      return () => {
        configs.current.delete(config.id)
        setSizes((prev) => {
          if (!(config.id in prev)) return prev
          const { [config.id]: _removed, ...rest } = prev
          return rest
        })
        // Wait for the node to leave the DOM before re-reading the order.
        queueMicrotask(sort)
      }
    },
    [sort],
  )

  const update = React.useCallback((config: PanelConfig) => {
    configs.current.set(config.id, config)
  }, [])

  const api = React.useMemo<GroupContextValue["api"]>(
    () => ({
      getGroup: () => groupRef.current,
      getConfig: (id) => configs.current.get(id),
      getSizes: () => live.current.sizes,
      bounds,
      setPair(a, b, nextA, snap = true) {
        const current = live.current.sizes
        const total = (current[a] ?? 0) + (current[b] ?? 0)
        const ba = bounds(a)
        const bb = bounds(b)
        const clampA = (v: number) => Math.min(ba.max, Math.max(ba.min, v))
        const clampB = (v: number) => Math.min(bb.max, Math.max(bb.min, v))
        // Collapsible panels snap shut once dragged past half their minimum.
        const shut = (id: string, value: number, b0: { min: number; collapsed: number }) =>
          snap &&
          Boolean(configs.current.get(id)?.collapsible) &&
          value < (b0.min + b0.collapsed) / 2
        let valueA = nextA
        const collapseA = shut(a, valueA, ba)
        const collapseB = !collapseA && shut(b, total - valueA, bb)
        if (collapseA) valueA = ba.collapsed
        else if (collapseB) valueA = total - bb.collapsed
        else valueA = clampA(total - clampB(total - clampA(valueA)))
        setCollapsedFor(a, collapseA)
        setCollapsedFor(b, collapseB)
        live.current.sizes = commit({ ...current, [a]: valueA, [b]: total - valueA })
      },
      resetPair(a, b) {
        const { sizes: current, groupPx: px } = live.current
        const total = (current[a] ?? 0) + (current[b] ?? 0)
        const da = toPercent(configs.current.get(a)?.defaultSize, px, total / 2)
        setCollapsedFor(a, false)
        setCollapsedFor(b, false)
        commit({ ...current, [a]: da, [b]: total - da })
      },
      toggleCollapse(id, partner) {
        const { sizes: current, collapsed: isCollapsed, order: ids, groupPx: px } = live.current
        const config = configs.current.get(id)
        if (!config?.collapsible) return
        const other = partner ?? ids[ids.indexOf(id) + 1] ?? ids[ids.indexOf(id) - 1]
        if (!other) return
        const b = bounds(id)
        const willCollapse = !isCollapsed[id]
        const total = (current[id] ?? 0) + (current[other] ?? 0)
        const target = willCollapse
          ? b.collapsed
          : Math.max(b.min, toPercent(config.defaultSize, px, b.min))
        setCollapsedFor(id, willCollapse)
        commit({ ...current, [id]: target, [other]: total - target })
      },
      resize(id, size) {
        const { sizes: current, order: ids } = live.current
        const other = ids[ids.indexOf(id) + 1] ?? ids[ids.indexOf(id) - 1]
        if (!other) return
        const total = (current[id] ?? 0) + (current[other] ?? 0)
        const value = Math.min(total, Math.max(0, size))
        commit({ ...current, [id]: value, [other]: total - value })
      },
      setDragging,
    }),
    [bounds, commit, setCollapsedFor],
  )

  const value = React.useMemo<GroupContextValue>(
    () => ({ direction, register, update, sizes, collapsed, dragging, version, api }),
    [direction, register, update, sizes, collapsed, dragging, version, api],
  )

  return (
    <GroupContext.Provider value={value}>
      <div
        ref={(node) => {
          groupRef.current = node
          if (typeof ref === "function") ref(node)
          else if (ref) ref.current = node
        }}
        data-slot="resizable-group"
        data-direction={direction}
        className={cn(
          "flex size-full min-h-0 min-w-0 overflow-hidden",
          direction === "vertical" ? "flex-col" : "flex-row",
          className,
        )}
        style={style}
        {...props}
      >
        {children}
      </div>
    </GroupContext.Provider>
  )
}

interface ResizablePanelHandle {
  collapse: () => void
  expand: () => void
  /** Resize to a percentage or pixel size. */
  resize: (size: ResizableSize) => void
  isCollapsed: () => boolean
  getSize: () => number
}

/* -------------------------------------------------------------------------------------------------
 * ResizablePanel
 * -----------------------------------------------------------------------------------------------*/

interface ResizablePanelProps
  extends Omit<React.ComponentProps<"div">, "id">,
    Omit<PanelConfig, "id"> {
  /** Stable id, used for persistence and `aria-controls`. Generated when omitted. */
  id?: string
  /** Imperative handle: collapse, expand, resize. */
  panelRef?: React.Ref<ResizablePanelHandle>
}

function useGroup(part: string) {
  const ctx = React.useContext(GroupContext)
  if (!ctx) throw new Error(`<${part}> must be used inside <ResizableGroup>.`)
  return ctx
}

function ResizablePanel({
  id: idProp,
  defaultSize,
  minSize,
  maxSize,
  collapsible,
  collapsedSize,
  onCollapsedChange,
  panelRef,
  className,
  style,
  children,
  ...props
}: ResizablePanelProps) {
  const generated = React.useId()
  const id = idProp ?? generated
  const { register, update, sizes, collapsed, api } = useGroup("ResizablePanel")
  const config: PanelConfig = {
    id,
    defaultSize,
    minSize,
    maxSize,
    collapsible,
    collapsedSize,
    onCollapsedChange,
  }
  const configRef = React.useRef(config)
  configRef.current = config

  React.useLayoutEffect(() => register(configRef.current), [id, register])
  React.useLayoutEffect(() => update(configRef.current))

  React.useImperativeHandle(
    panelRef,
    () => ({
      collapse: () => {
        if (!collapsed[id]) api.toggleCollapse(id)
      },
      expand: () => {
        if (collapsed[id]) api.toggleCollapse(id)
      },
      resize: (size) => {
        const group = api.getGroup()
        const px = group
          ? group.dataset.direction === "vertical"
            ? group.clientHeight
            : group.clientWidth
          : 0
        api.resize(id, toPercent(size, px, 0))
      },
      isCollapsed: () => Boolean(collapsed[id]),
      getSize: () => api.getSizes()[id] ?? 0,
    }),
    [api, collapsed, id],
  )

  const size = sizes[id]
  const fallback = typeof defaultSize === "number" ? defaultSize : 1
  const isCollapsed = Boolean(collapsed[id])

  return (
    <div
      id={id}
      data-slot="resizable-panel"
      data-panel-id={id}
      data-collapsed={isCollapsed ? "" : undefined}
      className={cn("relative min-h-0 min-w-0 overflow-hidden", className)}
      style={{ flex: `${size ?? fallback} 1 0px`, ...style }}
      {...props}
    >
      {children}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * ResizableHandle
 * -----------------------------------------------------------------------------------------------*/

interface ResizableHandleProps extends React.ComponentProps<"div"> {
  /** Shows a small grip in the middle of the hairline. */
  withGrip?: boolean
  /** Percentage moved per arrow key press. Shift moves ten times as far. */
  keyboardStep?: number
  disabled?: boolean
}

function neighborIds(handle: HTMLElement | null): [string | undefined, string | undefined] {
  if (!handle) return [undefined, undefined]
  const find = (dir: "previousElementSibling" | "nextElementSibling") => {
    let node = handle[dir]
    while (node && (node as HTMLElement).dataset?.slot !== "resizable-panel") node = node[dir]
    return (node as HTMLElement | null)?.dataset.panelId
  }
  return [find("previousElementSibling"), find("nextElementSibling")]
}

/* -------------------------------------------------------------------------------------------------
 * Global drag style: one cursor everywhere and no iframe stealing the pointer.
 * -----------------------------------------------------------------------------------------------*/

let dragStyle: HTMLStyleElement | null = null

function setGlobalCursor(cursor: string | null) {
  if (typeof document === "undefined") return
  if (cursor === null) {
    dragStyle?.remove()
    dragStyle = null
    return
  }
  if (!dragStyle) {
    dragStyle = document.createElement("style")
    document.head.appendChild(dragStyle)
  }
  dragStyle.textContent = `*{cursor:${cursor}!important;user-select:none!important}iframe{pointer-events:none!important}`
}

function ResizableHandle({
  withGrip = false,
  keyboardStep = 2,
  disabled = false,
  className,
  onPointerDown,
  onKeyDown,
  onDoubleClick,
  "aria-label": ariaLabel = "Resize panels",
  ...props
}: ResizableHandleProps) {
  const { direction, sizes, collapsed, dragging, version, api } = useGroup("ResizableHandle")
  const handleId = React.useId()
  const ref = React.useRef<HTMLDivElement>(null)
  const [pair, setPair] = React.useState<[string | undefined, string | undefined]>([
    undefined,
    undefined,
  ])
  const horizontal = direction === "horizontal"

  React.useLayoutEffect(() => {
    const next = neighborIds(ref.current)
    setPair((prev) => (prev[0] === next[0] && prev[1] === next[1] ? prev : next))
  }, [version])

  const [a, b] = pair
  const sizeA = a ? (sizes[a] ?? 0) : 0
  // The real range of this handle also depends on what the panel across it allows.
  const range = (() => {
    if (!a || !b) return { min: 0, max: 100 }
    const ba = api.bounds(a)
    const bb = api.bounds(b)
    const total = (sizes[a] ?? 0) + (sizes[b] ?? 0)
    return { min: Math.max(ba.min, total - bb.max), max: Math.min(ba.max, total - bb.min) }
  })()
  const isDragging = dragging === handleId

  const cursorFor = () => {
    if (!a || !b) return horizontal ? "col-resize" : "row-resize"
    const current = api.getSizes()
    const ba = api.bounds(a)
    const bb = api.bounds(b)
    const atMinA = (current[a] ?? 0) <= ba.min + EPS || collapsed[a]
    const atMaxA = (current[a] ?? 0) >= ba.max - EPS || (current[b] ?? 0) <= bb.min + EPS
    const rtl = horizontal && getComputedStyle(ref.current as Element).direction === "rtl"
    if (atMinA && atMaxA) return "not-allowed"
    if (atMinA) return horizontal ? (rtl ? "w-resize" : "e-resize") : "s-resize"
    if (atMaxA) return horizontal ? (rtl ? "e-resize" : "w-resize") : "n-resize"
    return horizontal ? "col-resize" : "row-resize"
  }

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event)
    if (event.defaultPrevented || disabled || !a || !b || event.button !== 0) return
    const group = api.getGroup()
    if (!group) return
    event.preventDefault()
    const target = event.currentTarget
    target.setPointerCapture(event.pointerId)
    target.focus({ preventScroll: true })
    const rect = group.getBoundingClientRect()
    const total = horizontal ? rect.width : rect.height
    const rtl = horizontal && getComputedStyle(group).direction === "rtl"
    const start = horizontal ? event.clientX : event.clientY
    const startA = api.getSizes()[a] ?? 0
    api.setDragging(handleId)
    setGlobalCursor(cursorFor())

    const move = (e: PointerEvent) => {
      const pos = horizontal ? e.clientX : e.clientY
      const deltaPx = (pos - start) * (rtl ? -1 : 1)
      api.setPair(a, b, startA + (deltaPx / total) * 100)
      setGlobalCursor(cursorFor())
    }
    const end = () => {
      target.removeEventListener("pointermove", move)
      target.removeEventListener("pointerup", end)
      target.removeEventListener("pointercancel", end)
      api.setDragging(null)
      setGlobalCursor(null)
    }
    target.addEventListener("pointermove", move)
    target.addEventListener("pointerup", end)
    target.addEventListener("pointercancel", end)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || disabled || !a || !b) return
    const rtl = horizontal && getComputedStyle(event.currentTarget).direction === "rtl"
    const step = keyboardStep * (event.shiftKey ? 5 : 1)
    const current = api.getSizes()[a] ?? 0
    const ba = api.bounds(a)
    let next: number | null = null
    const grow = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown"
    const shrink = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp"
    if (event.key === grow) next = current + step
    else if (event.key === shrink) next = current - step
    else if (event.key === "Home") next = ba.min
    else if (event.key === "End") next = ba.max
    else if (event.key === "Enter") {
      event.preventDefault()
      const target = api.getConfig(a)?.collapsible ? a : api.getConfig(b)?.collapsible ? b : null
      if (target) api.toggleCollapse(target, target === a ? b : a)
      return
    }
    if (next === null) return
    event.preventDefault()
    // Keyboard moves never snap a panel shut: only Enter collapses.
    api.setPair(a, b, Math.max(next, ba.min), false)
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a focusable separator is the APG window splitter pattern
    <div
      ref={ref}
      role="separator"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-controls={a}
      aria-valuenow={Math.round(sizeA)}
      aria-valuemin={Math.round(range.min)}
      aria-valuemax={Math.round(range.max)}
      aria-disabled={disabled || undefined}
      data-slot="resizable-handle"
      data-resize-handle-state={isDragging ? "drag" : "idle"}
      data-direction={direction}
      onPointerDown={startDrag}
      onKeyDown={handleKeyDown}
      onDoubleClick={(event) => {
        onDoubleClick?.(event)
        if (!event.defaultPrevented && !disabled && a && b) api.resetPair(a, b)
      }}
      className={cn(
        "group/handle bg-(color:--chatcn-border) relative z-10 flex shrink-0 touch-none items-center justify-center outline-none select-none",
        horizontal ? "w-px cursor-col-resize" : "h-px cursor-row-resize",
        disabled && "pointer-events-none",
        // The hit area is wider than the hairline: 9 px with a mouse, 24 px with a finger.
        "before:absolute before:content-['']",
        horizontal
          ? "before:inset-y-0 before:-right-1 before:-left-1 pointer-coarse:before:-right-3 pointer-coarse:before:-left-3"
          : "before:inset-x-0 before:-top-1 before:-bottom-1 pointer-coarse:before:-top-3 pointer-coarse:before:-bottom-3",
        className,
      )}
      {...props}
    >
      {/* The hairline thickens to 3 px on hover (after a short intent delay), drag and focus. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute opacity-0",
          "ease-(--chatcn-ease-out) transition-[opacity,scale,background-color] duration-150",
          horizontal
            ? "inset-y-0 left-1/2 w-[3px] -translate-x-1/2 scale-x-[0.34]"
            : "inset-x-0 top-1/2 h-[3px] -translate-y-1/2 scale-y-[0.34]",
          "bg-(color:--chatcn-border-strong)",
          "[@media(hover:hover)]:group-hover/handle:opacity-100 [@media(hover:hover)]:group-hover/handle:delay-100",
          horizontal
            ? "[@media(hover:hover)]:group-hover/handle:scale-x-100"
            : "[@media(hover:hover)]:group-hover/handle:scale-y-100",
          "group-focus-visible/handle:bg-(color:--chatcn-accent) group-focus-visible/handle:opacity-100 group-focus-visible/handle:delay-0",
          horizontal
            ? "group-focus-visible/handle:scale-x-100"
            : "group-focus-visible/handle:scale-y-100",
          "group-data-[resize-handle-state=drag]/handle:bg-(color:--chatcn-fg) group-data-[resize-handle-state=drag]/handle:opacity-100 group-data-[resize-handle-state=drag]/handle:delay-0",
          horizontal
            ? "group-data-[resize-handle-state=drag]/handle:scale-x-100"
            : "group-data-[resize-handle-state=drag]/handle:scale-y-100",
          "motion-reduce:transition-opacity",
        )}
      />
      {withGrip ? (
        <span
          aria-hidden="true"
          className={cn(
            "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) relative rounded-full",
            "group-data-[resize-handle-state=drag]/handle:bg-(color:--chatcn-fg) transition-colors duration-150",
            horizontal ? "h-6 w-1.5" : "h-1.5 w-6",
          )}
        />
      ) : null}
    </div>
  )
}

export function ArtifactLayout({
  children,
  panel,
  open,
  onOpenChange,
  layout = "auto",
  defaultSize = 45,
  minSize = "360px",
  maxSize = 75,
  minContentSize = "320px",
  autoSaveId,
  sheetLabel = "Artifact",
  className,
  ...props
}: ArtifactLayoutProps) {
  const small = useMediaQuery("(max-width: 767px)")
  const sheet = layout === "sheet" || (layout === "auto" && small)

  // Keep the side panel mounted for its exit, then let the conversation take the space back.
  const [mounted, setMounted] = React.useState(open)
  const [closing, setClosing] = React.useState(false)
  React.useEffect(() => {
    if (open) {
      setMounted(true)
      setClosing(false)
      return
    }
    if (!mounted) return
    setClosing(true)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const id = window.setTimeout(
      () => {
        setMounted(false)
        setClosing(false)
      },
      reduce ? 0 : EXIT_MS,
    )
    return () => window.clearTimeout(id)
  }, [open, mounted])

  if (sheet) {
    return (
      <div
        data-slot="artifact-layout"
        data-presentation="sheet"
        className={cn("relative size-full min-h-0", className)}
        {...props}
      >
        {children}
        <ArtifactSheet open={open} onOpenChange={onOpenChange} label={sheetLabel}>
          {panel}
        </ArtifactSheet>
      </div>
    )
  }

  return (
    <div
      data-slot="artifact-layout"
      data-presentation="side"
      className={cn("size-full min-h-0", className)}
      {...props}
    >
      <ResizableGroup direction="horizontal" autoSaveId={autoSaveId}>
        <ResizablePanel id="chatcn-artifact-content" minSize={minContentSize}>
          {children}
        </ResizablePanel>
        {mounted ? (
          <>
            <ResizableHandle aria-label="Resize artifact panel" />
            <ResizablePanel
              id="chatcn-artifact-panel"
              defaultSize={defaultSize}
              minSize={minSize}
              maxSize={maxSize}
            >
              <div
                data-slot="artifact-layout-panel"
                data-closing={closing ? "" : undefined}
                className={cn(
                  "size-full",
                  // Enter: 16 px from the side plus opacity, 280 ms. Exit is shorter and quieter.
                  "ease-(--chatcn-ease-out) transition-[translate,opacity] duration-280",
                  "starting:translate-x-4 starting:opacity-0 rtl:starting:-translate-x-4",
                  "data-[closing]:translate-x-4 data-[closing]:opacity-0 data-[closing]:duration-200 rtl:data-[closing]:-translate-x-4",
                  "motion-reduce:transition-opacity motion-reduce:data-[closing]:translate-x-0 motion-reduce:starting:translate-x-0",
                )}
              >
                <LayoutContext.Provider value={{ presentation: "side" }}>
                  {panel}
                </LayoutContext.Provider>
              </div>
            </ResizablePanel>
          </>
        ) : null}
      </ResizableGroup>
    </div>
  )
}

export default ArtifactPanel
