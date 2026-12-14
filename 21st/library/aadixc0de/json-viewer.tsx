"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.530 0.190 300);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.740 0.140 305);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-json-viewer")) {
  const style = document.createElement("style")
  style.id = "chatcn-json-viewer"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface JsonViewerProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: unknown
  /** Containers shallower than this start open. Default 1: the top level is open. */
  defaultExpandDepth?: number
  /** Show the search field and toolbar. On by default. */
  toolbar?: boolean
  /** Strings longer than this are cut with an expand control. Default 120. */
  maxStringLength?: number
  /** Children shown per container before a "Show more" row. Default 100. */
  pageSize?: number
  /** Height of the tree. Number means px. Default 360. */
  maxHeight?: number | string
  /** Accessible name for the tree. */
  label?: string
  /** Initial search, for example to point at one field. */
  defaultQuery?: string
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type JsonPath = (string | number)[]

function entriesOf(value: unknown): [string | number, unknown][] {
  if (Array.isArray(value)) return value.map((v, i) => [i, v])
  if (value && typeof value === "object") return Object.entries(value as Record<string, unknown>)
  return []
}

type Kind = "object" | "array" | "string" | "number" | "boolean" | "null" | "undefined" | "other"

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function kindOf(value: unknown): Kind {
  if (value === null) return "null"
  if (Array.isArray(value)) return "array"
  const t = typeof value
  if (t === "object") return "object"
  if (t === "string" || t === "number" || t === "boolean" || t === "undefined") return t
  return "other"
}

/** JSONPath: `$.items[0].name`, with bracket notation for keys that are not identifiers. */
export function formatPath(path: JsonPath) {
  let out = "$"
  for (const seg of path) {
    if (typeof seg === "number") out += `[${seg}]`
    else if (/^[A-Za-z_$][\w$]*$/.test(seg)) out += `.${seg}`
    else out += `[${JSON.stringify(seg)}]`
  }
  return out
}

/** Ids of every container up to `depth`, for the initial open state. */
function containersTo(data: unknown, depth: number) {
  const ids = new Set<string>()
  const walk = (value: unknown, path: JsonPath, d: number) => {
    if (d >= depth) return
    for (const [k, v] of entriesOf(value)) {
      const child = [...path, k]
      const kind = kindOf(v)
      if (kind === "object" || kind === "array") {
        ids.add(formatPath(child))
        walk(v, child, d + 1)
      }
    }
  }
  walk(data, [], 0)
  return ids
}

/** Paths whose key or primitive value contains `query`, plus every ancestor id of a match. */
function search(data: unknown, query: string) {
  const q = query.toLowerCase()
  const matches: string[] = []
  const ancestors = new Set<string>()
  const walk = (value: unknown, path: JsonPath, chain: string[]) => {
    for (const [k, v] of entriesOf(value)) {
      const child = [...path, k]
      const id = formatPath(child)
      const kind = kindOf(v)
      const keyHit = typeof k === "string" && k.toLowerCase().includes(q)
      const valueHit = kind !== "object" && kind !== "array" && String(v).toLowerCase().includes(q)
      if (keyHit || valueHit) {
        matches.push(id)
        for (const a of chain) ancestors.add(a)
      }
      if (kind === "object" || kind === "array") walk(v, child, [...chain, id])
    }
  }
  walk(data, [], [])
  return { matches, ancestors }
}

interface Row {
  type: "node"
  id: string
  path: JsonPath
  key: string | number | undefined
  value: unknown
  kind: Kind
  depth: number
  size: number
  parentId: string | null
  posinset: number
  setsize: number
}

type Line =
  | Row
  | { type: "close"; id: string; depth: number; kind: "object" | "array" }
  | { type: "more"; id: string; parentId: string; depth: number; remaining: number }

function flatten(
  data: unknown,
  expanded: Set<string>,
  limits: Record<string, number>,
  pageSize: number,
): Line[] {
  const lines: Line[] = []
  const walk = (value: unknown, path: JsonPath, depth: number, parentId: string | null) => {
    const entries = entriesOf(value)
    const limit = parentId ? (limits[parentId] ?? pageSize) : (limits.$ ?? pageSize)
    entries.slice(0, limit).forEach(([k, v], i) => {
      const child = [...path, k]
      const id = formatPath(child)
      const kind = kindOf(v)
      const size = kind === "object" || kind === "array" ? entriesOf(v).length : 0
      lines.push({
        type: "node",
        id,
        path: child,
        key: k,
        value: v,
        kind,
        depth,
        size,
        parentId,
        posinset: i + 1,
        setsize: entries.length,
      })
      if ((kind === "object" || kind === "array") && size > 0 && expanded.has(id)) {
        walk(v, child, depth + 1, id)
        lines.push({ type: "close", id: `${id}:close`, depth, kind })
      }
    })
    if (entries.length > limit) {
      lines.push({
        type: "more",
        id: `${parentId ?? "$"}:more`,
        parentId: parentId ?? "$",
        depth,
        remaining: entries.length - limit,
      })
    }
  }
  const rootKind = kindOf(data)
  if (rootKind === "object" || rootKind === "array") walk(data, [], 0, null)
  else {
    lines.push({
      type: "node",
      id: "$",
      path: [],
      key: undefined,
      value: data,
      kind: rootKind,
      depth: 0,
      size: 0,
      parentId: null,
      posinset: 1,
      setsize: 1,
    })
  }
  return lines
}

function stringify(value: unknown) {
  if (typeof value === "string") return value
  if (value === undefined) return "undefined"
  try {
    return JSON.stringify(value, null, 2) ?? String(value)
  } catch {
    return String(value)
  }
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
  ["path", {"d":"M4 10.75a6.75 6.75 0 1 0 13.5 0 6.75 6.75 0 1 0-13.5 0"}],
  ["path", {"d":"m15.75 15.75 4.5 4.5"}],
]

const SearchIcon: Icon = /* @__PURE__ */ createIcon("search", iconNode)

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

const iconNode2: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode2)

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

const iconNode3: IconNode = [
  ["path", {"d":"m7.5 9 3.09-3.09a2 2 0 0 1 2.82 0L16.5 9"}],
  ["path", {"d":"m7.5 15 3.09 3.09a2 2 0 0 0 2.82 0L16.5 15"}],
]

const ChevronsUpDownIcon: Icon = /* @__PURE__ */ createIcon("chevrons-up-down", iconNode3)

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode4: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode5)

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
 * JsonViewer
 * -----------------------------------------------------------------------------------------------*/

const INDENT = 16

const iconNode6: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode6)

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return text
  const lower = text.toLowerCase()
  const q = query.toLowerCase()
  const parts: React.ReactNode[] = []
  let i = 0
  let at = lower.indexOf(q)
  while (at >= 0) {
    if (at > i) parts.push(text.slice(i, at))
    parts.push(
      <mark
        key={at}
        className="bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg) rounded-[2px] shadow-[0_0_0_1px_var(--chatcn-border-strong)]"
      >
        {text.slice(at, at + q.length)}
      </mark>,
    )
    i = at + q.length
    at = lower.indexOf(q, i)
  }
  if (i < text.length) parts.push(text.slice(i))
  return <>{parts}</>
}

const plural = (n: number, one: string, many: string) =>
  `${n.toLocaleString()} ${n === 1 ? one : many}`

/* -------------------------------------------------------------------------------------------------
 * Value
 * -----------------------------------------------------------------------------------------------*/

function Value({
  row,
  open,
  query,
  fullString,
  maxStringLength,
  onExpandString,
}: {
  row: Row
  open: boolean
  query: string
  fullString: boolean
  maxStringLength: number
  onExpandString: () => void
}) {
  const { kind, value, size } = row
  if (kind === "object" || kind === "array") {
    const [l, r] = kind === "array" ? ["[", "]"] : ["{", "}"]
    if (size === 0) return <span className="text-(color:--chatcn-fg-subtle)">{`${l}${r}`}</span>
    if (open) return <span className="text-(color:--chatcn-fg-subtle)">{l}</span>
    return (
      <span className="text-(color:--chatcn-fg-subtle)">
        {l}
        <span className="text-[0.75rem]/[1rem] mx-1 font-sans">
          {kind === "array" ? plural(size, "item", "items") : plural(size, "key", "keys")}
        </span>
        {r}
      </span>
    )
  }
  if (kind === "string") {
    const text = value as string
    const cut = !fullString && text.length > maxStringLength
    const shown = cut ? text.slice(0, maxStringLength) : text
    return (
      <span className={cn("text-(color:--chatcn-green)", fullString && "break-all whitespace-pre-wrap")}>
        <Highlight text={JSON.stringify(shown).slice(0, cut ? -1 : undefined)} query={query} />
        {cut ? (
          <>
            <span className="text-(color:--chatcn-fg-subtle)">…"</span>
            <button
              type="button"
              tabIndex={-1}
              onClick={(event) => {
                event.stopPropagation()
                onExpandString()
              }}
              className={cn(
                "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) ms-1.5 px-1 font-sans",
                "hover:bg-(color:--chatcn-fill-hover) ease-(--chatcn-ease-standard) transition-colors duration-150",
              )}
            >
              {`+${(text.length - maxStringLength).toLocaleString()} chars`}
            </button>
          </>
        ) : null}
      </span>
    )
  }
  // Value types in subtle hues, the way browser devtools color them: strings green, numbers blue,
  // booleans purple, null gray. The quotes and literals still say the type without color.
  if (kind === "number" || kind === "boolean") {
    return (
      <span className={kind === "number" ? "text-(color:--chatcn-blue)" : "text-(color:--chatcn-purple)"}>
        <Highlight text={String(value)} query={query} />
      </span>
    )
  }
  return (
    <span className="text-(color:--chatcn-fg-subtle)">
      <Highlight text={kind === "null" ? "null" : String(value)} query={query} />
    </span>
  )
}

const iconNode7: IconNode = [
  ["path", {"d":"M13.93 17.44a5.5 5.5 0 1 1-.56-5.77"}],
  ["path", {"d":"M10.07 6.56a5.5 5.5 0 1 1 .56 5.77"}],
]

const LinkIcon: Icon = /* @__PURE__ */ createIcon("link", iconNode7)

export function JsonViewer({
  data,
  defaultExpandDepth = 1,
  toolbar = true,
  maxStringLength = 120,
  pageSize = 100,
  maxHeight = 360,
  label = "JSON",
  defaultQuery = "",
  className,
  ...props
}: JsonViewerProps) {
  const [expanded, setExpanded] = React.useState(() => {
    const open = containersTo(data, defaultExpandDepth)
    if (defaultQuery) for (const id of search(data, defaultQuery).ancestors) open.add(id)
    return open
  })
  const [limits, setLimits] = React.useState<Record<string, number>>({})
  const [fullStrings, setFullStrings] = React.useState<Set<string>>(() => new Set())
  const [query, setQuery] = React.useState(defaultQuery)
  const [activeMatch, setActiveMatch] = React.useState(0)
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const rowRefs = React.useRef(new Map<string, HTMLDivElement>())
  const treeRef = React.useRef<HTMLDivElement>(null)
  const focusOnRender = React.useRef(false)
  const treeId = React.useId()

  React.useEffect(() => {
    if (!announcement) return
    const id = window.setTimeout(() => setAnnouncement(""), 1500)
    return () => window.clearTimeout(id)
  }, [announcement])

  const lines = React.useMemo(
    () => flatten(data, expanded, limits, pageSize),
    [data, expanded, limits, pageSize],
  )
  const rows = React.useMemo(() => lines.filter((l): l is Row => l.type === "node"), [lines])
  const found = React.useMemo(() => (query ? search(data, query) : null), [data, query])
  const matchSet = React.useMemo(() => new Set(found?.matches), [found])
  const activeId = found?.matches[activeMatch]
  const current = rows.find((r) => r.id === focusedId) ?? rows[0]

  // Move DOM focus only after keyboard navigation, never on pointer or search updates.
  React.useEffect(() => {
    if (!focusOnRender.current || !current) return
    focusOnRender.current = false
    rowRefs.current.get(current.id)?.focus({ preventScroll: true })
  }, [current])

  React.useEffect(() => {
    if (!activeId) return
    // Scroll the tree only, never the page around it.
    const row = rowRefs.current.get(activeId)
    const tree = treeRef.current
    if (!row || !tree) return
    const box = tree.getBoundingClientRect()
    const r = row.getBoundingClientRect()
    if (r.top < box.top) tree.scrollTop += r.top - box.top
    else if (r.bottom > box.bottom) tree.scrollTop += r.bottom - box.bottom
  }, [activeId])

  const toggle = (id: string, open?: boolean) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      const want = open ?? !next.has(id)
      if (want) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const runSearch = (value: string) => {
    setQuery(value)
    setActiveMatch(0)
    if (!value) return
    const { ancestors } = search(data, value)
    // Open the path to every match. The user can still close them afterwards.
    if (ancestors.size) setExpanded((prev) => new Set([...prev, ...ancestors]))
  }

  const copy = (text: string, message: string) => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => setAnnouncement(message))
      .catch(() => setAnnouncement("Copy failed. Allow clipboard access and try again."))
  }

  const focusRow = (row: Row | undefined) => {
    if (!row) return
    focusOnRender.current = true
    setFocusedId(row.id)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!current || event.target !== rowRefs.current.get(current.id)) return
    const index = rows.indexOf(current)
    const isContainer = (current.kind === "object" || current.kind === "array") && current.size > 0
    const open = expanded.has(current.id)
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const inward = rtl ? "ArrowLeft" : "ArrowRight"
    const outward = rtl ? "ArrowRight" : "ArrowLeft"
    let handled = true
    switch (event.key) {
      case "ArrowDown":
        focusRow(rows[index + 1])
        break
      case "ArrowUp":
        focusRow(rows[index - 1])
        break
      case "Home":
        focusRow(rows[0])
        break
      case "End":
        focusRow(rows.at(-1))
        break
      case inward:
        if (isContainer && !open) toggle(current.id, true)
        else if (isContainer) focusRow(rows[index + 1])
        break
      case outward:
        if (isContainer && open) toggle(current.id, false)
        else focusRow(rows.find((r) => r.id === current.parentId))
        break
      case "Enter":
      case " ":
        if (isContainer) toggle(current.id)
        else if (current.kind === "string") {
          setFullStrings((prev) => new Set([...prev, current.id]))
        }
        break
      case "c":
        copy(stringify(current.value), "Copied value")
        break
      case "p":
        copy(formatPath(current.path), `Copied path ${formatPath(current.path)}`)
        break
      default:
        handled = false
    }
    if (handled) event.preventDefault()
  }

  const allOpen = rows.every(
    (r) => !((r.kind === "object" || r.kind === "array") && r.size > 0) || expanded.has(r.id),
  )
  const empty = data === undefined

  return (
    <div
      data-slot="json-viewer"
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-inset) shadow-(--chatcn-shadow-border) text-(color:--chatcn-fg) flex flex-col overflow-hidden",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      {toolbar && !empty ? (
        <div className="border-(color:--chatcn-border)/70 flex h-10 shrink-0 items-center gap-1 border-b ps-3 pe-1.5">
          <SearchIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0" />
          <input
            type="search"
            value={query}
            aria-label="Search keys and values"
            aria-controls={treeId}
            placeholder="Search keys and values…"
            spellCheck={false}
            onChange={(event) => runSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault()
                runSearch("")
              } else if (event.key === "Enter" && found?.matches.length) {
                event.preventDefault()
                const n = found.matches.length
                setActiveMatch((i) => (i + (event.shiftKey ? n - 1 : 1)) % n)
              }
            }}
            className={cn(
              "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) h-8 min-w-0 flex-1 bg-transparent px-1.5",
              "focus:outline-none [&::-webkit-search-cancel-button]:hidden",
            )}
          />
          {query ? (
            <>
              <span
                aria-live="polite"
                className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 px-1 tabular-nums"
              >
                {found?.matches.length
                  ? `${activeMatch + 1} of ${found.matches.length}`
                  : "No matches"}
              </span>
              <Button size="icon-xs" aria-label="Clear search" onClick={() => runSearch("")}>
                <XIcon />
              </Button>
            </>
          ) : null}
          <span aria-hidden="true" className="bg-(color:--chatcn-border) mx-1 h-4 w-px shrink-0" />
          <Tooltip content={allOpen ? "Collapse all" : "Expand all"}>
            <Button
              size="icon-xs"
              aria-label={allOpen ? "Collapse all" : "Expand all"}
              onClick={() =>
                setExpanded(allOpen ? new Set() : containersTo(data, Number.POSITIVE_INFINITY))
              }
              className="pointer-coarse:size-11"
            >
              <ChevronsUpDownIcon />
            </Button>
          </Tooltip>
          <CopyButton
            size="icon-xs"
            label="Copy JSON"
            value={() => stringify(data)}
            className="pointer-coarse:size-11"
          />
        </div>
      ) : null}

      {empty ? (
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-3 py-2.5">No data</p>
      ) : (
        <div
          ref={treeRef}
          id={treeId}
          role="tree"
          aria-label={label}
          onKeyDown={onKeyDown}
          style={{ maxHeight }}
          className="text-[0.8125rem]/[1.25rem] chatcn-scroll overflow-auto p-1.5 font-mono leading-6"
        >
          {lines.map((line) => {
            if (line.type === "close") {
              return (
                <div
                  key={line.id}
                  aria-hidden="true"
                  className="text-(color:--chatcn-fg-subtle) h-6"
                  style={{ paddingInlineStart: line.depth * INDENT + 22 }}
                >
                  {line.kind === "array" ? "]" : "}"}
                </div>
              )
            }
            if (line.type === "more") {
              return (
                <div
                  key={line.id}
                  role="none"
                  style={{ paddingInlineStart: line.depth * INDENT + 22 }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setLimits((prev) => ({
                        ...prev,
                        [line.parentId]: (prev[line.parentId] ?? pageSize) + pageSize,
                      }))
                    }
                    className={cn(
                      "chatcn-focus text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) h-6 px-1 font-sans",
                      "hover:bg-(color:--chatcn-fill-hover) ease-(--chatcn-ease-standard) transition-colors duration-150",
                    )}
                  >
                    Show {Math.min(pageSize, line.remaining).toLocaleString()} more of{" "}
                    {line.remaining.toLocaleString()}
                  </button>
                </div>
              )
            }
            const row = line
            const container = (row.kind === "object" || row.kind === "array") && row.size > 0
            const open = container && expanded.has(row.id)
            const focused = row.id === current?.id
            const isMatch = matchSet.has(row.id)
            return (
              // biome-ignore lint/a11y/useKeyWithClickEvents: the tree handles keys for every row
              <div
                key={row.id}
                ref={(el) => {
                  if (el) rowRefs.current.set(row.id, el)
                  else rowRefs.current.delete(row.id)
                }}
                role="treeitem"
                aria-level={row.depth + 1}
                aria-posinset={row.posinset}
                aria-setsize={row.setsize}
                aria-expanded={container ? open : undefined}
                aria-selected={focused}
                tabIndex={focused ? 0 : -1}
                data-match={isMatch || undefined}
                data-active-match={row.id === activeId || undefined}
                onClick={() => {
                  setFocusedId(row.id)
                  if (container) toggle(row.id)
                }}
                className={cn(
                  "group/row rounded-(--chatcn-radius-xs) relative flex min-h-6 cursor-default items-start pe-1 outline-none",
                  "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-(color:--chatcn-fill)",
                  "focus-visible:shadow-[inset_0_0_0_1.5px_var(--chatcn-accent)]",
                  // The current match: the lightest fill (value hues keep their contrast on it)
                  // and an accent edge at the start.
                  "data-[active-match]:bg-(color:--chatcn-fill)",
                  "data-[active-match]:before:bg-(color:--chatcn-accent) data-[active-match]:before:absolute data-[active-match]:before:inset-y-0.5 data-[active-match]:before:start-0 data-[active-match]:before:w-0.5 data-[active-match]:before:rounded-full data-[active-match]:before:content-['']",
                )}
                style={{ paddingInlineStart: row.depth * INDENT }}
              >
                <span aria-hidden="true" className="grid h-6 w-5.5 shrink-0 place-items-center">
                  {container ? (
                    <ChevronRightIcon
                      className={cn(
                        "text-(color:--chatcn-fg-subtle) size-3.5 rtl:-scale-x-100",
                        open && "rotate-90 rtl:-rotate-90",
                      )}
                    />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1 py-0">
                  {row.key !== undefined ? (
                    <>
                      <span
                        className={
                          typeof row.key === "number"
                            ? "text-(color:--chatcn-fg-subtle)"
                            : "text-(color:--chatcn-fg-muted)"
                        }
                      >
                        {typeof row.key === "number" ? (
                          row.key
                        ) : (
                          <Highlight text={JSON.stringify(row.key)} query={query} />
                        )}
                      </span>
                      <span className="text-(color:--chatcn-fg-subtle)">: </span>
                    </>
                  ) : null}
                  <Value
                    row={row}
                    open={open}
                    query={query}
                    fullString={fullStrings.has(row.id)}
                    maxStringLength={maxStringLength}
                    onExpandString={() => setFullStrings((prev) => new Set([...prev, row.id]))}
                  />
                </span>
                {/* biome-ignore lint/a11y/noStaticElementInteractions: stops row toggling under the actions */}
                {/* biome-ignore lint/a11y/useKeyWithClickEvents: the actions have keyboard shortcuts on the row */}
                <span
                  onClick={(event) => event.stopPropagation()}
                  className={cn(
                    "bg-(color:--chatcn-inset) rounded-(--chatcn-radius-xs) ms-2 flex h-6 shrink-0 items-center gap-0.5 opacity-0",
                    "group-hover/row:opacity-100 group-focus-visible/row:opacity-100 pointer-coarse:opacity-100",
                    "group-hover/row:bg-(color:--chatcn-fill)",
                  )}
                >
                  <Tooltip content="Copy path" shortcut="P">
                    <Button
                      size="icon-xs"
                      tabIndex={-1}
                      aria-label={`Copy path ${formatPath(row.path)}`}
                      onClick={() =>
                        copy(formatPath(row.path), `Copied path ${formatPath(row.path)}`)
                      }
                      className="size-5 [&_svg]:size-3"
                    >
                      <LinkIcon />
                    </Button>
                  </Tooltip>
                  <CopyButton
                    size="icon-xs"
                    tabIndex={-1}
                    label="Copy value"
                    value={() => stringify(row.value)}
                    className="size-5 [&_svg]:size-3"
                  />
                </span>
              </div>
            )
          })}
        </div>
      )}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

export default JsonViewer
