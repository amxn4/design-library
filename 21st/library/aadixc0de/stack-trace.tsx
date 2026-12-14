"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-stack-trace")) {
  const style = document.createElement("style")
  style.id = "chatcn-stack-trace"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type StackFrameKind = "app" | "dependency" | "internal"

export interface StackFrame {
  /** Function name, `<anonymous>` when there is none. */
  fn?: string
  file?: string
  line?: number
  column?: number
  async?: boolean
  kind: StackFrameKind
  /** Package name for dependency frames, read from the `node_modules` path. */
  pkg?: string
  /** The original line. */
  raw: string
}

export interface StackTraceProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** A raw stack (`error.stack`). V8 (Node, Chrome) and Firefox/Safari formats are parsed. */
  trace: string
  /** Override the error name read from the first line. */
  name?: string
  /** Override the error message read from the first lines. */
  message?: React.ReactNode
  /** Project root, stripped from paths so `src/lib/stripe.ts` reads instead of the full path. */
  appRoot?: string
  /** Decide which frames are yours. Default: anything outside `node_modules` and runtime internals. */
  isAppFrame?: (frame: StackFrame) => boolean
  /** Link for a frame, for example `vscode://file/${file}:${line}:${column}`. */
  getFrameHref?: (frame: StackFrame) => string | undefined
  /** Called when a frame location is clicked. Use instead of links to open an editor panel. */
  onFrameClick?: (frame: StackFrame) => void
  /** Open every folded group of dependency frames. Default false. */
  defaultExpanded?: boolean
  /** `card` has its own surface and header. `compact` is just the frames, for embedding. */
  variant?: "card" | "compact"
}

export interface ParsedStack {
  name?: string
  message?: string
  frames: StackFrame[]
}

/* -------------------------------------------------------------------------------------------------
 * Parsing
 * -----------------------------------------------------------------------------------------------*/

const V8_FRAME = /^\s*at\s+(?:(async)\s+)?(?:(.*?)\s+\((.*)\)|(.*))\s*$/

const LOCATION = /^(.*?):(\d+)(?::(\d+))?$/

function splitLocation(location: string) {
  const clean = location
    .replace(/^file:\/\//, "")
    .replace(/^webpack-internal:\/\/\/(\([^)]*\)\/)?/, "")
  const m = clean.match(LOCATION)
  if (!m) return { file: clean || undefined }
  return { file: m[1], line: Number(m[2]), column: m[3] ? Number(m[3]) : undefined }
}

function classify(file: string | undefined): { kind: StackFrameKind; pkg?: string } {
  if (!file) return { kind: "internal" }
  if (/^(node:|internal\/)/.test(file)) return { kind: "internal", pkg: "node" }
  if (/^(native|<anonymous>)/.test(file)) return { kind: "internal", pkg: "runtime" }
  const nm = file.match(/node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?((?:@[^/]+\/)?[^/]+)/)
  if (nm) return { kind: "dependency", pkg: nm[1] }
  return { kind: "app" }
}

const GECKO_FRAME = /^\s*(.*?)@(.*?)(?::(\d+))?(?::(\d+))?\s*$/

/** Parses `error.stack` text into a name, message and frames. */
export function parseStackTrace(trace: string): ParsedStack {
  const lines = trace.replace(/\r\n/g, "\n").split("\n")
  const frames: StackFrame[] = []
  const head: string[] = []
  for (const raw of lines) {
    const v8 = raw.match(V8_FRAME)
    if (v8) {
      const location = v8[3] ?? v8[4] ?? ""
      const fn = v8[2]?.replace(/^new\s+/, "new ")
      const loc = splitLocation(location)
      frames.push({
        fn: fn || undefined,
        async: v8[1] === "async",
        raw: raw.trim(),
        ...loc,
        ...classify(loc.file),
      })
      continue
    }
    // Firefox and Safari: `fn@url:line:col`, no spaces before the location.
    const gecko = /^[^\s@]*@\S+:\d+/.test(raw.trim()) ? raw.trim().match(GECKO_FRAME) : null
    if (gecko) {
      const loc = splitLocation(
        `${gecko[2]}${gecko[3] ? `:${gecko[3]}` : ""}${gecko[4] ? `:${gecko[4]}` : ""}`,
      )
      frames.push({ fn: gecko[1] || undefined, raw: raw.trim(), ...loc, ...classify(loc.file) })
      continue
    }
    if (frames.length === 0 && raw.trim()) head.push(raw)
  }
  const first = head.join("\n")
  const m = first.match(/^([\w$.]*(?:Error|Exception|Warning)|[A-Z][\w$]*):\s?([\s\S]*)$/)
  return m ? { name: m[1], message: m[2], frames } : { message: first || undefined, frames }
}

type Group =
  | { type: "app"; frame: StackFrame; index: number }
  | { type: "folded"; frames: StackFrame[]; key: string }

function groupFrames(frames: StackFrame[]): Group[] {
  const groups: Group[] = []
  frames.forEach((frame, index) => {
    if (frame.kind === "app") {
      groups.push({ type: "app", frame, index })
      return
    }
    const last = groups.at(-1)
    if (last?.type === "folded") last.frames.push(frame)
    else groups.push({ type: "folded", frames: [frame], key: `f${index}` })
  })
  return groups
}

/* -------------------------------------------------------------------------------------------------
 * Frames
 * -----------------------------------------------------------------------------------------------*/

function displayPath(file: string, appRoot?: string) {
  let path = file
  if (appRoot) {
    const root = appRoot.endsWith("/") ? appRoot : `${appRoot}/`
    if (path.startsWith(root)) path = path.slice(root.length)
  }
  // Long dependency paths keep only what follows the package folder.
  const nm = path.lastIndexOf("node_modules/")
  if (nm >= 0) path = path.slice(nm + "node_modules/".length)
  return path
}

function Location({
  frame,
  appRoot,
  getFrameHref,
  onFrameClick,
}: Pick<StackTraceProps, "appRoot" | "getFrameHref" | "onFrameClick"> & { frame: StackFrame }) {
  if (!frame.file) return null
  const path = displayPath(frame.file, appRoot)
  const slash = path.lastIndexOf("/")
  const dir = slash >= 0 ? path.slice(0, slash + 1) : ""
  const base = slash >= 0 ? path.slice(slash + 1) : path
  const position = `${frame.line !== undefined ? `:${frame.line}` : ""}${frame.column !== undefined ? `:${frame.column}` : ""}`
  const text = `${path}${position}`
  // The file and line are what you open, so they never cut: the folder gives way from its start
  // ("…/lib/stripe.ts:42:31"), its inner run isolated so slashes keep their order.
  const parts = (
    <>
      {dir ? (
        <span className="text-(color:--chatcn-fg-subtle) min-w-[2ch] truncate [direction:rtl]">
          <span className="[direction:ltr] [unicode-bidi:isolate]">{dir}</span>
        </span>
      ) : null}
      <span className="flex max-w-full min-w-0 shrink-0">
        <span className="min-w-0 truncate">{base}</span>
        {position ? (
          <span className="text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">{position}</span>
        ) : null}
      </span>
    </>
  )
  const linkClass = cn(
    "chatcn-focus rounded-(--chatcn-radius-xs) flex min-w-0 underline-offset-2",
    "decoration-(color:--chatcn-border-strong) hover:text-(color:--chatcn-fg) hover:underline",
  )
  const link = getFrameHref?.(frame)
  if (link) {
    return (
      <a
        href={link}
        aria-label={text}
        className={linkClass}
        onClick={() => onFrameClick?.(frame)}
        title={frame.file}
      >
        {parts}
      </a>
    )
  }
  if (onFrameClick) {
    return (
      <button
        type="button"
        aria-label={text}
        className={cn(linkClass, "text-start")}
        onClick={() => onFrameClick(frame)}
        title={frame.file}
      >
        {parts}
      </button>
    )
  }
  return (
    <span className="flex min-w-0" title={frame.file}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="flex min-w-0">
        {parts}
      </span>
    </span>
  )
}

function FrameRow({
  frame,
  origin,
  ...rest
}: Pick<StackTraceProps, "appRoot" | "getFrameHref" | "onFrameClick"> & {
  frame: StackFrame
  origin?: boolean
}) {
  const app = frame.kind === "app"
  return (
    <li
      data-slot="stack-trace-frame"
      data-frame-kind={frame.kind}
      data-origin={origin ? "" : undefined}
      className={cn(
        // Frames start on the message's column (14 px inset + 16 px glyph column + 10 px gap).
        "relative flex min-h-7 flex-wrap items-baseline gap-x-3 gap-y-0.5 py-1 ps-10 pe-3.5",
        origin && "bg-(color:--chatcn-fill)",
      )}
    >
      {origin ? (
        <span aria-hidden="true" className="bg-(color:--chatcn-fg) absolute inset-y-0 start-0 w-0.5" />
      ) : null}
      <span
        className={cn(
          "shrink-0 font-mono",
          app ? "text-(color:--chatcn-fg) font-medium" : "text-(color:--chatcn-fg-subtle)",
        )}
      >
        {frame.async ? <span className="text-(color:--chatcn-fg-subtle) font-normal">async </span> : null}
        {frame.fn ?? "<anonymous>"}
      </span>
      <span
        className={cn(
          "flex min-w-0 flex-1 font-mono",
          app ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg-subtle)",
        )}
      >
        <Location frame={frame} {...rest} />
      </span>
      {origin ? <span className="sr-only">Where the error was thrown</span> : null}
    </li>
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
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode)

function foldedLabel(frames: StackFrame[]) {
  const pkgs = [...new Set(frames.map((f) => f.pkg).filter(Boolean))]
  const count = `${frames.length} ${frames.length === 1 ? "frame" : "frames"}`
  if (pkgs.length === 0) return count
  const names =
    pkgs.length > 2 ? `${pkgs.slice(0, 2).join(", ")} and ${pkgs.length - 2} more` : pkgs.join(", ")
  return `${count} from ${names}`
}

function FoldedFrames({
  frames,
  defaultOpen,
  ...rest
}: Pick<StackTraceProps, "appRoot" | "getFrameHref" | "onFrameClick"> & {
  frames: StackFrame[]
  defaultOpen: boolean
}) {
  const [open, setOpen] = React.useState(defaultOpen)
  const id = React.useId()
  return (
    <li data-slot="stack-trace-folded">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg-muted) flex h-7 w-full items-center gap-2.5 ps-3.5 pe-3.5 text-start",
          "focus-visible:outline-(color:--chatcn-accent) outline-none focus-visible:outline-2 focus-visible:-outline-offset-2",
        )}
      >
        {/* The chevron sits in the same 16 px column as the error glyph above. */}
        <span className="grid size-4 shrink-0 place-items-center">
          <ChevronRightIcon
            aria-hidden="true"
            className={cn("size-3.5 rtl:-scale-x-100", open && "rotate-90 rtl:-rotate-90")}
          />
        </span>
        <span className="truncate">{foldedLabel(frames)}</span>
      </button>
      {open ? (
        <ul id={id} className="text-[0.75rem]/[1rem]">
          {frames.map((frame, i) => (
            <FrameRow key={i} frame={frame} {...rest} />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode2)

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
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

const iconNode3: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode4)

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
 * StackTrace
 * -----------------------------------------------------------------------------------------------*/

export function StackTrace({
  trace,
  name: nameProp,
  message: messageProp,
  appRoot,
  isAppFrame,
  getFrameHref,
  onFrameClick,
  defaultExpanded = false,
  variant = "card",
  className,
  ...props
}: StackTraceProps) {
  const parsed = React.useMemo(() => {
    const p = parseStackTrace(trace)
    if (!isAppFrame) return p
    return {
      ...p,
      frames: p.frames.map((f) => ({
        ...f,
        kind: isAppFrame(f)
          ? ("app" as const)
          : f.kind === "app"
            ? ("dependency" as const)
            : f.kind,
      })),
    }
  }, [trace, isAppFrame])

  const name = nameProp ?? parsed.name
  const message = messageProp ?? parsed.message
  const groups = groupFrames(parsed.frames)
  const origin = parsed.frames.findIndex((f) => f.kind === "app")
  const shared = { appRoot, getFrameHref, onFrameClick }
  const card = variant === "card"

  const list =
    parsed.frames.length === 0 ? (
      <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) py-2 ps-10 pe-3.5">No stack frames</p>
    ) : (
      <ol aria-label="Stack frames" className="text-[0.75rem]/[1rem] py-1">
        {groups.map((group) =>
          group.type === "app" ? (
            <FrameRow
              key={`a${group.index}`}
              frame={group.frame}
              origin={group.index === origin}
              {...shared}
            />
          ) : (
            <FoldedFrames
              key={group.key}
              frames={group.frames}
              defaultOpen={defaultExpanded || origin < 0}
              {...shared}
            />
          ),
        )}
      </ol>
    )

  if (!card) {
    return (
      <div
        data-slot="stack-trace"
        data-variant="compact"
        className={cn("min-w-0", className)}
        {...props}
      >
        {list}
      </div>
    )
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls
    <div
      data-slot="stack-trace"
      data-variant="card"
      role="group"
      aria-label={name ? `${name} stack trace` : "Stack trace"}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <div className="border-(color:--chatcn-border)/70 flex items-start gap-2.5 border-b py-3 ps-3.5 pe-2">
        <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red) mt-0.5 size-4 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {name ? <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-red) font-medium">{name}</span> : null}
          {message ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-mono [overflow-wrap:anywhere] whitespace-pre-wrap">
              {message}
            </p>
          ) : null}
        </div>
        <CopyButton
          size="icon-xs"
          label="Copy stack trace"
          value={trace}
          className="-mt-0.5 pointer-coarse:size-11"
        />
      </div>
      {list}
    </div>
  )
}

export default StackTrace
