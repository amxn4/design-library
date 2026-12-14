"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { Menu } from "@base-ui/react/menu"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-exit-scale:0.98;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-table")) {
  const style = document.createElement("style")
  style.id = "chatcn-table"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface TableData {
  headers: string[]
  rows: string[][]
}

/* -------------------------------------------------------------------------------------------------
 * Export helpers
 * -----------------------------------------------------------------------------------------------*/

export type TableFormat = "csv" | "tsv" | "markdown"

/* -------------------------------------------------------------------------------------------------
 * Table
 * -----------------------------------------------------------------------------------------------*/

export interface TableProps extends Omit<React.ComponentProps<"figure">, "children" | "onCopy"> {
  /** `thead` and `tbody` elements, as a Markdown renderer or your own JSX produces them. */
  children?: React.ReactNode
  /** Or plain data: one header row and body rows. */
  data?: TableData
  /** Short name, used for the region label and the expanded view title. */
  caption?: string
  /** Max height before the body scrolls under the sticky header. Default 400 px. */
  maxHeight?: number | string
  /** Hide copy and expand. */
  hideActions?: boolean
  onCopy?: (format: TableFormat, text: string) => void
}

/** Columns with sentences in them keep a readable width; the table scrolls instead of stacking words. */
function proseColumns({ headers, rows }: TableData) {
  const width = Math.max(headers.length, ...rows.map((r) => r.length))
  return Array.from({ length: width }, (_, c) => rows.some((r) => (r[c] ?? "").trim().length > 24))
}

const clean = (text: string | null) => (text ?? "").replace(/\s+/g, " ").trim()

/** Reads headers and rows out of a rendered table, so any children can be exported. */
export function readTable(table: HTMLTableElement): TableData {
  const all = Array.from(table.rows)
  const headRows = all.filter((r) => r.parentElement?.tagName === "THEAD")
  const head = headRows.at(-1) ?? (all[0]?.querySelector("th") ? all[0] : undefined)
  const headers = head ? Array.from(head.cells).map((c) => clean(c.textContent)) : []
  const rows = all
    .filter((r) => r !== head && !headRows.includes(r))
    .map((r) => Array.from(r.cells).map((c) => clean(c.textContent)))
  return { headers, rows }
}

/** Numbers, money, percentages and durations: "96 ms", "$4.00", "0.02%", "1.2M", "-3". */
const NUMERIC = /^[-+\u2212]?[$\u20ac\u00a3\u00a5]?\d[\d,.]*\s?(%|[kKMBx]|ms|s|m|h|[kKMGT]?B)?$/

/** Columns where every filled cell is a number line up on the right, the way figures compare. */
function numericColumns({ headers, rows }: TableData) {
  const width = Math.max(headers.length, ...rows.map((r) => r.length))
  return Array.from({ length: width }, (_, c) => {
    const cells = rows.map((r) => (r[c] ?? "").trim()).filter(Boolean)
    return cells.length > 0 && cells.every((cell) => NUMERIC.test(cell))
  })
}

function TableGrid({
  children,
  data,
  tableRef,
}: {
  children?: React.ReactNode
  data?: TableData
  tableRef?: React.Ref<HTMLTableElement>
}) {
  const numeric = React.useMemo(() => (data ? numericColumns(data) : []), [data])
  const prose = React.useMemo(() => (data ? proseColumns(data) : []), [data])
  return (
    <table
      ref={tableRef}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] w-full border-separate border-spacing-0 text-start",
        // Header: sticky, quiet, never wraps.
        "[&_th]:text-[0.8125rem]/[1.25rem] [&_th]:text-(color:--chatcn-fg-muted) [&_th]:h-9 [&_th]:px-3 [&_th]:text-start [&_th]:font-medium [&_th]:whitespace-nowrap",
        "[&_th]:border-(color:--chatcn-border) [&_th]:bg-(color:--chatcn-bg-subtle) [&_th]:border-b",
        "[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-10",
        // Body: hairline rows, numbers line up. Cells are opaque so a pinned column can cover
        // what scrolls under it; hover tints the whole row so a wide row reads across.
        "[&_td]:border-(color:--chatcn-border) [&_td]:bg-(color:--chatcn-bg) [&_td]:border-b [&_td]:px-3 [&_td]:py-2.5 [&_td]:align-top [&_td]:tabular-nums",
        "[@media(hover:hover)]:[&_tbody_tr:hover_td]:bg-[linear-gradient(var(--chatcn-alpha-200),var(--chatcn-alpha-200))]",
        "[&_tbody_tr:last-child_td]:border-b-0 [&_td]:text-pretty",
        // No column narrower than a short phrase: wide tables scroll instead of stacking words.
        "[&_td]:min-w-24 [&_td[data-prose]]:min-w-48",
        "[&_[align=center]]:text-center [&_[align=right]]:text-end",
        "[&_td_code]:text-[0.85em]",
      )}
    >
      {data ? (
        <>
          <thead>
            <tr>
              {data.headers.map((h, i) => (
                <th key={i} scope="col" align={numeric[i] ? "right" : undefined}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td
                    key={c}
                    align={numeric[c] ? "right" : undefined}
                    className={prose[c] ? "min-w-48" : undefined}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </>
      ) : (
        children
      )}
    </table>
  )
}

function toMarkdown({ headers, rows }: TableData) {
  const width = Math.max(headers.length, ...rows.map((r) => r.length))
  const cell = (value = "") => value.replace(/\|/g, "\\|")
  const line = (r: string[]) =>
    `| ${Array.from({ length: width }, (_, i) => cell(r[i])).join(" | ")} |`
  return [
    line(headers),
    `| ${Array.from({ length: width }, () => "---").join(" | ")} |`,
    ...rows.map(line),
  ].join("\n")
}

function toDelimited({ headers, rows }: TableData, delimiter: "," | "\t") {
  const cell = (value: string) =>
    delimiter === "," && /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
  return [headers, ...rows]
    .filter((r) => r.length)
    .map((r) => r.map(cell).join(delimiter))
    .join("\n")
}

/** Serializes table data as CSV, TSV or a Markdown table. */
export function formatTable(data: TableData, format: TableFormat) {
  if (format === "markdown") return toMarkdown(data)
  return toDelimited(data, format === "csv" ? "," : "\t")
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

const iconNode3: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode3)

const menuItem = cn(
  "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) rounded-(--chatcn-radius-sm) flex h-8 cursor-default items-center gap-2 px-2.5 outline-none select-none",
  "data-[highlighted]:bg-(color:--chatcn-fill-hover)",
)

function TableCopyMenu({
  read,
  onCopy,
}: {
  read: () => TableData | undefined
  onCopy?: TableProps["onCopy"]
}) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copied])

  const copy = (format: TableFormat) => {
    const data = read()
    if (!data) return
    const text = formatTable(data, format)
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      onCopy?.(format, text)
    })
  }

  const layer = "absolute transition-[opacity,scale,filter] duration-150 ease-(--chatcn-ease-out)"
  return (
    <Menu.Root>
      <Menu.Trigger className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "ps-1.5 pe-1")}>
        <span className="relative grid size-3.5 place-items-center">
          <CopyIcon
            className={cn(layer, copied ? "scale-75 opacity-0 blur-[2px]" : "opacity-100")}
          />
          <CheckIcon
            className={cn(layer, copied ? "opacity-100" : "scale-75 opacity-0 blur-[2px]")}
          />
        </span>
        {copied ? "Copied" : "Copy"}
        <ChevronDownIcon className="text-(color:--chatcn-fg-subtle)" />
        <span aria-live="polite" className="sr-only">
          {copied ? "Table copied" : ""}
        </span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-50">
          <Menu.Popup
            className={cn(
              "bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-lg) rounded-(--chatcn-radius-lg) min-w-44 origin-(--transform-origin) p-1 outline-none",
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-180",
              "data-[starting-style]:scale-(--chatcn-enter-scale) data-[starting-style]:opacity-0",
              "data-[ending-style]:scale-(--chatcn-exit-scale) data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
              "data-[instant]:transition-none",
            )}
          >
            <Menu.Item className={menuItem} onClick={() => copy("markdown")}>
              Copy as Markdown
            </Menu.Item>
            <Menu.Item className={menuItem} onClick={() => copy("csv")}>
              Copy as CSV
            </Menu.Item>
            <Menu.Item className={menuItem} onClick={() => copy("tsv")}>
              Copy for spreadsheets
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m13.75 10.25 3.21-3.21"}],
  ["path", {"d":"M9.5 20.5H6A2.5 2.5 0 0 1 3.5 18v-3.5"}],
  ["path", {"d":"m10.25 13.75-3.21 3.21"}],
]

const Maximize2Icon: Icon = /* @__PURE__ */ createIcon("maximize-2", iconNode4)

type DialogProps = React.ComponentProps<typeof DialogPrimitive.Root>

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Scrim and popup share one duration and curve: 220 ms in, 160 ms out, ease-chatcn-out. The popup
 * grows from 0.96 at the center and leaves at 0.98 (exits travel less). Opened or closed from the
 * keyboard, nothing animates: Enter and Esc should feel instant.
 * -----------------------------------------------------------------------------------------------*/

const InstantContext = React.createContext(false)

/** A keyboard Enter on a button arrives as a click with `detail === 0`. */
function isKeyboardEvent(event: Event | undefined) {
  if (!event) return false
  if (typeof KeyboardEvent !== "undefined" && event instanceof KeyboardEvent) return true
  return event.type === "click" && (event as MouseEvent).detail === 0
}

function Dialog({ onOpenChange, ...props }: DialogProps) {
  const [instant, setInstant] = React.useState(false)
  return (
    <InstantContext.Provider value={instant}>
      <DialogPrimitive.Root
        onOpenChange={(open, details) => {
          setInstant(isKeyboardEvent(details.event))
          onOpenChange?.(open, details)
        }}
        {...props}
      />
    </InstantContext.Provider>
  )
}

type DialogSize = "sm" | "md" | "lg" | "xl" | "full"

interface DialogContentProps extends React.ComponentProps<typeof DialogPrimitive.Popup> {
  size?: DialogSize
  /** Render the close button in the corner. On by default. */
  showClose?: boolean
  /** Classes for the scrim behind the popup. */
  backdropClassName?: string
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}

const sizes2: Record<DialogSize, string> = {
  sm: "w-[min(24rem,calc(100vw-2rem))]",
  md: "w-[min(32rem,calc(100vw-2rem))]",
  lg: "w-[min(44rem,calc(100vw-2rem))]",
  xl: "w-[min(64rem,calc(100vw-2rem))]",
  full: "h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)]",
}

const iconNode5: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode5)

function DialogContent({
  size = "md",
  showClose = true,
  backdropClassName,
  container,
  className,
  children,
  ...props
}: DialogContentProps) {
  const instant = React.useContext(InstantContext)
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-scrim) fixed inset-0 z-50",
          "ease-(--chatcn-ease-out) transition-opacity duration-220",
          "data-[ending-style]:opacity-0 data-[ending-style]:duration-160 data-[starting-style]:opacity-0",
          "data-[dialog-instant]:transition-none",
          backdropClassName,
        )}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-size={size}
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xl) rounded-(--chatcn-radius-xl) fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "flex max-h-[calc(100dvh-2rem)] origin-center flex-col overflow-hidden outline-none",
          sizes2[size],
          "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-220",
          "data-[starting-style]:scale-(--chatcn-enter-scale) data-[starting-style]:opacity-0",
          "data-[ending-style]:scale-(--chatcn-exit-scale) data-[ending-style]:opacity-0 data-[ending-style]:duration-160",
          "motion-reduce:data-[ending-style]:scale-100",
          "data-[dialog-instant]:transition-none",
          // Forced colors strip shadows, so the hairline needs a real outline.
          "forced-colors:outline-1 forced-colors:outline-solid",
          className,
        )}
        {...props}
      >
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            aria-label="Close"
            data-slot="dialog-close"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "absolute end-3 top-3 pointer-coarse:size-11",
            )}
          >
            <XIcon />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 px-5 pt-5", className)}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-[1rem]/[1.5rem] tracking-[-0.01em] text-(color:--chatcn-fg) pe-8 font-semibold text-balance", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) text-pretty", className)}
      {...props}
    />
  )
}

/**
 * A table that stays readable at any width: the body scrolls in both directions under a sticky
 * header, and the whole table copies as Markdown, CSV or TSV, or opens in a larger view.
 */
export function Table({
  children,
  data,
  caption,
  maxHeight = 400,
  hideActions = false,
  onCopy,
  className,
  ...props
}: TableProps) {
  const tableRef = React.useRef<HTMLTableElement>(null)
  const scrollRef = React.useRef<HTMLElement>(null)
  const [expanded, setExpanded] = React.useState(false)

  // Tables built from children (Markdown, your own JSX) get the same rule as `data` tables:
  // sentence columns keep a readable width and the table scrolls instead of stacking words.
  React.useLayoutEffect(() => {
    const table = tableRef.current
    if (data || !table) return
    const prose = proseColumns(readTable(table))
    for (const body of Array.from(table.tBodies))
      for (const row of Array.from(body.rows))
        Array.from(row.cells).forEach((cell, c) => {
          cell.toggleAttribute("data-prose", prose[c] === true)
        })
  })

  // Soft edges only on the sides that have more to scroll to, and at the bottom while rows
  // continue below, so a row is never cut mid-height without a cue. Attributes, not state:
  // scrolling never re-renders the table.
  const measureEdges = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const start = Math.abs(el.scrollLeft)
    el.toggleAttribute("data-scroll-start", start > 1)
    el.toggleAttribute("data-scroll-end", start + el.clientWidth < el.scrollWidth - 1)
    el.toggleAttribute("data-scroll-bottom", el.scrollTop + el.clientHeight < el.scrollHeight - 1)
  }, [])
  // A table wider than its frame pins its first column, so each row keeps its name while the
  // figures scroll past. Only when that column is narrow enough to leave room for the rest.
  const measure = React.useCallback(() => {
    const el = scrollRef.current
    const first = tableRef.current?.rows[0]?.cells[0]
    if (!el) return
    const wide = el.scrollWidth > el.clientWidth + 1
    const pin = wide && first !== undefined && first.offsetWidth <= el.clientWidth * 0.4
    el.toggleAttribute("data-pin", pin)
    el.style.setProperty("--pin-w", pin && first ? `${first.offsetWidth}px` : "0px")
    measureEdges()
  }, [measureEdges])
  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    if (tableRef.current) observer.observe(tableRef.current)
    return () => observer.disconnect()
  }, [measure])
  const [size, setSize] = React.useState<{ rows: number; columns: number }>()
  const read = React.useCallback(
    () => data ?? (tableRef.current ? readTable(tableRef.current) : undefined),
    [data],
  )

  const open = () => {
    const d = read()
    if (d)
      setSize({ rows: d.rows.length, columns: Math.max(d.headers.length, d.rows[0]?.length ?? 0) })
    setExpanded(true)
  }

  const label = caption ?? "Table"
  return (
    <figure data-slot="table" className={cn("group/table relative min-w-0", className)} {...props}>
      {/* The focus ring lives on this frame, outside the scroll area, so the sticky header can
          never paint over it. */}
      <div className="rounded-(--chatcn-radius-lg) bg-(color:--chatcn-bg) shadow-(--chatcn-shadow-border) has-[>section:focus-visible]:outline-(color:--chatcn-accent) overflow-hidden has-[>section:focus-visible]:outline-2 has-[>section:focus-visible]:outline-offset-2 has-[>section:focus-visible]:outline-solid forced-colors:outline-1 forced-colors:outline-solid">
        <section
          aria-label={label}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be reachable by keyboard
          tabIndex={0}
          ref={scrollRef}
          onScroll={measureEdges}
          className={cn(
            "chatcn-scroll overflow-auto overscroll-x-contain outline-none [--pin-w:0px]",
            "[--edge-bottom:black] [--edge-end:black] [--edge-start:black] [--fade-bottom:0px] [--fade-end:0px] [--fade-start:0px]",
            "data-[scroll-start]:[--edge-start:transparent] data-[scroll-start]:[--fade-start:32px]",
            "data-[scroll-end]:[--edge-end:transparent] data-[scroll-end]:[--fade-end:32px]",
            "data-[scroll-bottom]:[--edge-bottom:transparent] data-[scroll-bottom]:[--fade-bottom:32px]",
            // The start fade begins after a pinned column, so rows slide out from under it.
            "[--sides:linear-gradient(to_right,black_var(--pin-w),var(--edge-start)_var(--pin-w),black_calc(var(--pin-w)+var(--fade-start)),black_calc(100%-var(--fade-end)),var(--edge-end))]",
            "rtl:[--sides:linear-gradient(to_left,black_var(--pin-w),var(--edge-start)_var(--pin-w),black_calc(var(--pin-w)+var(--fade-start)),black_calc(100%-var(--fade-end)),var(--edge-end))]",
            "[mask-image:var(--sides),linear-gradient(to_bottom,black_calc(100%-var(--fade-bottom)),var(--edge-bottom))] [mask-composite:intersect]",
            "focus-visible:[mask-image:none]",
            // Pinned first column: covers what scrolls under it, a hairline only once scrolled.
            "data-[pin]:[&_tr>:first-child]:sticky data-[pin]:[&_tr>:first-child]:start-0 data-[pin]:[&_tr>:first-child]:z-[5]",
            "data-[pin]:[&_thead_tr>:first-child]:z-20",
            "data-[pin]:data-[scroll-start]:[&_tr>:first-child]:shadow-[inset_-1px_0_0_var(--chatcn-border)]",
            "rtl:data-[pin]:data-[scroll-start]:[&_tr>:first-child]:shadow-[inset_1px_0_0_var(--chatcn-border)]",
          )}
          style={{ maxHeight: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight }}
        >
          <TableGrid tableRef={tableRef} data={data}>
            {children}
          </TableGrid>
        </section>
      </div>
      {hideActions ? null : (
        <div
          data-slot="table-actions"
          className={cn(
            // Touch: a row under the table, always there.
            "flex h-8 items-center justify-end gap-0.5 pt-1",
            // Desktop: floats in the header row on hover or focus, instantly, so it costs no space.
            "pointer-fine:bg-(color:--chatcn-bg-subtle) pointer-fine:rounded-(--chatcn-radius-md) pointer-fine:absolute pointer-fine:end-1.5 pointer-fine:top-1.5 pointer-fine:z-20 pointer-fine:h-auto pointer-fine:p-0 pointer-fine:ps-2",
            "pointer-fine:opacity-0 pointer-fine:group-focus-within/table:opacity-100 pointer-fine:group-hover/table:opacity-100",
            "has-[[data-popup-open]]:opacity-100",
          )}
        >
          <TableCopyMenu read={read} onCopy={onCopy} />
          <button
            type="button"
            onClick={open}
            className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "ps-1.5")}
          >
            <Maximize2Icon />
            Expand
          </button>
        </div>
      )}
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent size="xl" className="max-h-[calc(100dvh-4rem)]">
          <DialogHeader className="pb-4">
            <DialogTitle>{label}</DialogTitle>
            {size ? (
              <DialogDescription className="tabular-nums">
                {size.rows} {size.rows === 1 ? "row" : "rows"}, {size.columns}{" "}
                {size.columns === 1 ? "column" : "columns"}
              </DialogDescription>
            ) : null}
          </DialogHeader>
          <div className="flex min-h-0 flex-1 flex-col px-5 pb-5">
            <div className="rounded-(--chatcn-radius-lg) shadow-(--chatcn-shadow-border) chatcn-scroll min-h-0 overflow-auto">
              <TableGrid data={data}>{children}</TableGrid>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </figure>
  )
}

export default Table
