"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-thread-summary")) {
  const style = document.createElement("style")
  style.id = "chatcn-thread-summary"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface ThreadSummaryPoint {
  id?: string
  text: React.ReactNode
  /** The message this point comes from. Shows a Jump to link. */
  messageId?: string
}

export interface ThreadSummaryFile {
  path: string
  status?: "added" | "modified" | "deleted" | "renamed"
  messageId?: string
}

export type ThreadSummaryStatus = "loading" | "streaming" | "done" | "error"

export interface ThreadSummaryProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Heading. Default "Catch up". */
  title?: React.ReactNode
  /** Quiet detail after the title, such as "86 messages since yesterday". */
  meta?: React.ReactNode
  /** What happened, most important first. The first `collapsedCount` show while collapsed. */
  summary?: ThreadSummaryPoint[]
  decisions?: ThreadSummaryPoint[]
  questions?: ThreadSummaryPoint[]
  files?: ThreadSummaryFile[]
  /** Called with a point's `messageId` from its Jump to link. */
  onJump?: (messageId: string) => void
  /**
   * `loading` before the first words arrive, `streaming` while the summary is written, `done`,
   * or `error`. Default `done`.
   */
  status?: ThreadSummaryStatus
  /** What is being read while loading, for example "Reading 86 messages". */
  loadingText?: React.ReactNode
  errorText?: React.ReactNode
  onRetry?: () => void
  /** Shows the regenerate button. */
  onRegenerate?: () => void
  /** Messages since this summary was written. Shows a note with Update. */
  newMessages?: number
  /** Shows a close button. */
  onDismiss?: () => void
  /** Shown when there is nothing to summarize. */
  emptyText?: React.ReactNode
  /** Summary points shown while collapsed. Default 3. */
  collapsedCount?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/* -------------------------------------------------------------------------------------------------
 * Pieces
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

function plural(n: number, one: string, many: string) {
  return `${n}${NBSP}${n === 1 ? one : many}`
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
  ["path", {"d":"M4.37 13.34A7.76 7.76 0 0 1 14.9 4.81"}],
  ["path", {"d":"m13.89 7.95 2.56-1.08a1.88 1.88 0 0 0 .99-2.47l-1.09-2.55"}],
  ["path", {"d":"M19.63 10.66A7.76 7.76 0 0 1 9.1 19.19"}],
  ["path", {"d":"m10.11 16.05-2.56 1.08a1.88 1.88 0 0 0-.99 2.47l1.09 2.55"}],
]

const RefreshCwIcon: Icon = /* @__PURE__ */ createIcon("refresh-cw", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode4)

const dot = <span className="bg-(color:--chatcn-fg-subtle) size-1 rounded-full" />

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

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
  return ""
}

function JumpLink({
  messageId,
  context,
  onJump,
}: {
  messageId?: string
  context: string
  onJump?: (id: string) => void
}) {
  if (!messageId || !onJump) return null
  return (
    <button
      type="button"
      onClick={() => onJump(messageId)}
      aria-label={context ? `Jump to: ${context}` : "Jump to message"}
      className={cn(
        "chatcn-focus text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) relative ms-auto h-5 shrink-0 ps-2 font-medium whitespace-nowrap",
        "transition-colors duration-150",
        // Revealed instantly on row hover or focus, always visible on touch.
        "opacity-0 group-hover/point:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']",
      )}
    >
      Jump to
    </button>
  )
}

function PointRow({
  point,
  marker,
  onJump,
  caret,
}: {
  point: ThreadSummaryPoint
  marker: React.ReactNode
  onJump?: (id: string) => void
  caret?: boolean
}) {
  return (
    <li data-slot="thread-summary-point" className="group/point flex min-w-0 items-start gap-2.5">
      <span aria-hidden="true" className="flex h-5 w-3.5 shrink-0 items-center justify-center">
        {marker}
      </span>
      <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 flex-1 text-pretty">
        {point.text}
        {caret ? <StreamingCaret activity={textOf(point.text)} className="ms-0.5" /> : null}
      </span>
      <JumpLink messageId={point.messageId} context={textOf(point.text)} onJump={onJump} />
    </li>
  )
}

function Section({
  title,
  count,
  children,
}: {
  title: string
  count: number
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-1.5">
      <h4
        id={id}
        className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) flex items-center gap-1.5 font-medium"
      >
        {title}
        <span className="text-(color:--chatcn-fg-subtle) tabular-nums">{count}</span>
      </h4>
      <ul className="flex min-w-0 flex-col gap-1.5">{children}</ul>
    </section>
  )
}

const iconNode5: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M9.34 9.04a2.75 2.75 0 1 1 4.04 3.09L12 13.5"}],
  ["path", {"d":"M12 16.75h.01"}],
]

const CircleHelpIcon: Icon = /* @__PURE__ */ createIcon("circle-help", iconNode6)

const FILE_STATUS = {
  added: { letter: "A", word: "Added", tone: "text-(color:--chatcn-green) bg-(color:--chatcn-green-bg)" },
  modified: { letter: "M", word: "Modified", tone: "text-(color:--chatcn-amber) bg-(color:--chatcn-amber-bg)" },
  deleted: { letter: "D", word: "Deleted", tone: "text-(color:--chatcn-red) bg-(color:--chatcn-red-bg)" },
  renamed: { letter: "R", word: "Renamed", tone: "text-(color:--chatcn-blue) bg-(color:--chatcn-blue-bg)" },
} as const

function FileRow({ file, onJump }: { file: ThreadSummaryFile; onJump?: (id: string) => void }) {
  const status = FILE_STATUS[file.status ?? "modified"]
  const slash = file.path.lastIndexOf("/")
  const dir = slash >= 0 ? file.path.slice(0, slash + 1) : ""
  const base = slash >= 0 ? file.path.slice(slash + 1) : file.path
  return (
    <li data-slot="thread-summary-file" className="group/point flex min-w-0 items-center gap-2.5">
      <span
        className={cn(
          "rounded-(--chatcn-radius-xs) grid h-4 w-3.5 shrink-0 place-items-center font-mono text-[10px] leading-none font-medium",
          status.tone,
        )}
      >
        <span aria-hidden="true">{status.letter}</span>
        <span className="sr-only">{status.word}</span>
      </span>
      {/* The directory gives way first: the file name always stays readable. */}
      <span className="text-[0.8125rem]/[1.25rem] flex h-5 min-w-0 flex-1 items-center font-mono" dir="ltr">
        <span className="text-(color:--chatcn-fg-subtle) min-w-0 truncate">{dir}</span>
        <span className="text-(color:--chatcn-fg) shrink-0">{base}</span>
      </span>
      <JumpLink messageId={file.messageId} context={file.path} onJump={onJump} />
    </li>
  )
}

const iconNode7: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode7)

/* -------------------------------------------------------------------------------------------------
 * ThreadSummary
 * -----------------------------------------------------------------------------------------------*/

/**
 * A catch-up card for a long thread or a returning user: summary points, key decisions, open
 * questions and files touched, each with a Jump to link back into the thread. Collapsed, it shows
 * the first few points; expanding reveals the rest with a 200 ms height transition. While the
 * summary streams, points append in place with the caret on the newest one.
 */
export function ThreadSummary({
  title = "Catch up",
  meta,
  summary = [],
  decisions = [],
  questions = [],
  files = [],
  onJump,
  status = "done",
  loadingText = "Reading the thread",
  errorText,
  onRetry,
  onRegenerate,
  newMessages,
  onDismiss,
  emptyText = "Nothing to catch up on yet. A summary appears once the thread gets long.",
  collapsedCount = 3,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: ThreadSummaryProps) {
  const [inner, setInner] = React.useState(defaultOpen)
  const open = openProp ?? inner
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next)
    onOpenChange?.(next)
  }
  const titleId = React.useId()
  const streaming = status === "streaming"
  const loading = status === "loading"
  const error = status === "error"

  const head = summary.slice(0, collapsedCount)
  const rest = summary.slice(collapsedCount)
  const hiddenCount = rest.length + decisions.length + questions.length + files.length
  const empty =
    status === "done" && summary.length + decisions.length + questions.length + files.length === 0

  // The caret follows whatever was written last.
  const lastSection = files.length
    ? "files"
    : questions.length
      ? "questions"
      : decisions.length
        ? "decisions"
        : "summary"
  const caretOn = (section: string, index: number, length: number) =>
    streaming && section === lastSection && index === length - 1

  const hiddenParts = [
    rest.length ? plural(rest.length, "more point", "more points") : null,
    decisions.length ? plural(decisions.length, "decision", "decisions") : null,
    questions.length ? plural(questions.length, "open question", "open questions") : null,
    files.length ? plural(files.length, "file", "files") : null,
  ].filter(Boolean)

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setOpen}
      render={<section aria-labelledby={titleId} />}
      data-slot="thread-summary"
      data-summary-state={status}
      className={cn(
        "rounded-(--chatcn-radius-xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex w-full max-w-[68ch] min-w-0 flex-col",
        className,
      )}
      {...props}
    >
      {/* Header */}
      <div className="flex min-h-12 items-center gap-2 ps-4 pe-2 pt-2">
        <div className="flex min-w-0 flex-1 items-baseline gap-2">
          <h3 id={titleId} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) shrink-0 font-medium">
            {title}
          </h3>
          {loading || streaming ? (
            <span
              role="status"
              className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1.5 self-center"
            >
              <Spinner className="size-3 shrink-0" />
              <span className="truncate">{streaming ? "Writing summary" : loadingText}</span>
            </span>
          ) : meta ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate tabular-nums">
              {meta}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {onRegenerate && !error ? (
            <Tooltip content="Regenerate summary">
              <Button
                size="icon-sm"
                aria-label="Regenerate summary"
                disabled={loading || streaming}
                onClick={onRegenerate}
                className="text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) pointer-coarse:size-11"
              >
                <RefreshCwIcon />
              </Button>
            </Tooltip>
          ) : null}
          {onDismiss ? (
            <Button
              size="icon-sm"
              aria-label="Close summary"
              onClick={onDismiss}
              className="text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) pointer-coarse:size-11"
            >
              <XIcon />
            </Button>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="flex min-w-0 flex-col gap-4 px-4 pt-1.5 pb-4">
        {newMessages && status === "done" ? (
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) -mt-1.5 flex flex-wrap items-center gap-x-1.5">
            <span className="tabular-nums">
              {plural(newMessages, "new message", "new messages")} since this summary
            </span>
            {onRegenerate ? (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onRegenerate}
                  className="chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) decoration-(color:--chatcn-border-strong) font-medium underline decoration-1 underline-offset-[0.22em] transition-colors duration-150"
                >
                  Update
                </button>
              </>
            ) : null}
          </p>
        ) : null}

        {error ? (
          <div role="alert" className="flex min-w-0 items-start gap-2.5">
            <span className="flex h-5 shrink-0 items-center">
              <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-4" />
            </span>
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) min-w-0 flex-1 text-pretty">
              {errorText ?? "The summary could not be written. Try again in a moment."}
            </p>
            {onRetry ? (
              <Button size="xs" variant="outline" onClick={onRetry} className="shrink-0">
                <RotateCcwIcon />
                Retry
              </Button>
            ) : null}
          </div>
        ) : loading && summary.length === 0 ? (
          // Static bars at the size of three summary points: no shimmer, no pulse.
          <ul aria-hidden="true" className="flex flex-col gap-1.5">
            {[92, 78, 64].map((w) => (
              <li key={w} className="flex items-center gap-2.5">
                <span className="flex h-5 w-3.5 shrink-0 items-center justify-center">{dot}</span>
                <span
                  className="bg-(color:--chatcn-fill) block h-2.5 rounded-full"
                  style={{ width: `${w}%` }}
                />
              </li>
            ))}
          </ul>
        ) : empty ? (
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) text-pretty">{emptyText}</p>
        ) : (
          <ul className="flex min-w-0 flex-col gap-1.5" aria-label="Summary">
            {head.map((p, i) => (
              <PointRow
                key={p.id ?? i}
                point={p}
                marker={dot}
                onJump={onJump}
                caret={caretOn("summary", i, summary.length)}
              />
            ))}
          </ul>
        )}

        {!error && hiddenCount > 0 ? (
          <Collapsible.Panel
            className={cn(
              "-mt-4 h-(--collapsible-panel-height) overflow-hidden",
              "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
              "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
              streaming && "h-auto transition-none",
            )}
          >
            <div className="flex min-w-0 flex-col gap-4 pt-1.5">
              {rest.length ? (
                <ul className="flex min-w-0 flex-col gap-1.5">
                  {rest.map((p, i) => (
                    <PointRow
                      key={p.id ?? i}
                      point={p}
                      marker={dot}
                      onJump={onJump}
                      caret={caretOn("summary", i + head.length, summary.length)}
                    />
                  ))}
                </ul>
              ) : null}
              {decisions.length ? (
                <Section title="Decisions" count={decisions.length}>
                  {decisions.map((p, i) => (
                    <PointRow
                      key={p.id ?? i}
                      point={p}
                      marker={<CheckIcon className="text-(color:--chatcn-fg-subtle) size-3.5" />}
                      onJump={onJump}
                      caret={caretOn("decisions", i, decisions.length)}
                    />
                  ))}
                </Section>
              ) : null}
              {questions.length ? (
                <Section title="Open questions" count={questions.length}>
                  {questions.map((p, i) => (
                    <PointRow
                      key={p.id ?? i}
                      point={p}
                      marker={<CircleHelpIcon className="text-(color:--chatcn-amber) size-3.5" />}
                      onJump={onJump}
                      caret={caretOn("questions", i, questions.length)}
                    />
                  ))}
                </Section>
              ) : null}
              {files.length ? (
                <Section title="Files touched" count={files.length}>
                  {files.map((f) => (
                    <FileRow key={f.path} file={f} onJump={onJump} />
                  ))}
                </Section>
              ) : null}
            </div>
          </Collapsible.Panel>
        ) : null}
      </div>

      {/* Footer toggle */}
      {!error && hiddenCount > 0 ? (
        <Collapsible.Trigger
          className={cn(
            "group/toggle border-(color:--chatcn-border) flex min-h-10 w-full min-w-0 items-center gap-2 border-t ps-4 pe-3 text-start",
            "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) hover:bg-(color:--chatcn-alpha-100) rounded-b-(--chatcn-radius-xl)",
            "ease-(--chatcn-ease-standard) transition-colors duration-150 outline-none select-none",
            "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
            "pointer-coarse:min-h-11",
          )}
        >
          <span className="font-medium">{open ? "Show less" : "Show more"}</span>
          {!open && hiddenParts.length ? (
            <span className="text-(color:--chatcn-fg-subtle) min-w-0 truncate tabular-nums">
              {hiddenParts.join(" · ")}
            </span>
          ) : null}
          <ChevronDownIcon
            aria-hidden="true"
            className="text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) ms-auto size-4 shrink-0 transition-transform duration-200 group-data-[panel-open]/toggle:rotate-180 motion-reduce:transition-none"
          />
        </Collapsible.Trigger>
      ) : null}
    </Collapsible.Root>
  )
}

export default ThreadSummary
