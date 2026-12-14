"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-radius-lg:12px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-schema-display")) {
  const style = document.createElement("style")
  style.id = "chatcn-schema-display"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** A JSON Schema subset: what tool and API schemas actually use. */
export interface SchemaNode {
  type?: string | string[]
  description?: string
  properties?: Record<string, SchemaNode>
  required?: string[]
  items?: SchemaNode
  enum?: (string | number | boolean | null)[]
  format?: string
  default?: unknown
  example?: unknown
  nullable?: boolean
}

export interface SchemaParameter {
  name: string
  in: "path" | "query" | "header" | "cookie"
  required?: boolean
  schema?: SchemaNode
  description?: string
}

export interface SchemaDisplayLabels {
  parameters: string
  request: string
  response: string
  required: string
  oneOf: string
  defaultValue: string
  expand: (name: string) => string
}

export interface SchemaDisplayProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** For an HTTP endpoint. Leave out for a tool's input schema. */
  method?: HttpMethod
  /** `/v1/invoices/{id}`: path parameters are marked. */
  path?: string
  /** A tool name, shown when there is no method and path. */
  title?: React.ReactNode
  description?: React.ReactNode
  parameters?: SchemaParameter[]
  requestBody?: SchemaNode
  responseBody?: SchemaNode
  /** How many levels open on mount. Default 1. */
  defaultDepth?: number
  labels?: Partial<SchemaDisplayLabels>
}

const defaultLabels: SchemaDisplayLabels = {
  parameters: "Parameters",
  request: "Request body",
  response: "Response",
  required: "required",
  oneOf: "one of",
  defaultValue: "default",
  expand: (name) => `Show the fields of ${name}`,
}

const childrenOf = (node: SchemaNode) => node.properties ?? node.items?.properties ?? {}

const requiredOf = (node: SchemaNode) => node.required ?? node.items?.required ?? []

const typeOf = (node: SchemaNode): string => {
  const t = Array.isArray(node.type) ? node.type.join(" | ") : node.type
  if (t === "array" && node.items) return `${typeOf(node.items)}[]`
  return [t ?? (node.properties ? "object" : "any"), node.nullable ? "null" : null]
    .filter(Boolean)
    .join(" | ")
}

const isBranch = (node: SchemaNode) =>
  Boolean(node.properties && Object.keys(node.properties).length) ||
  Boolean(node.items?.properties && Object.keys(node.items.properties).length)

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
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode)

/* -------------------------------------------------------------------------------------------------
 * Field
 * -----------------------------------------------------------------------------------------------*/

function Field({
  name,
  node,
  required,
  depth,
  openDepth,
  labels,
  tag,
}: {
  name: string
  node: SchemaNode
  required: boolean
  /** Where a parameter goes: path, query, header. */
  tag?: string
  depth: number
  openDepth: number
  labels: SchemaDisplayLabels
}) {
  const branch = isBranch(node)
  const [open, setOpen] = React.useState(depth < openDepth)
  const id = React.useId()
  const kids = childrenOf(node)
  const req = requiredOf(node)

  const head = (
    <>
      <span className="text-(color:--chatcn-fg) font-mono font-medium">{name}</span>
      <span className="text-(color:--chatcn-fg-subtle) font-mono">{typeOf(node)}</span>
      {node.format ? (
        <span className="text-(color:--chatcn-fg-subtle) font-mono">({node.format})</span>
      ) : null}
      {tag ? <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{tag}</span> : null}
      {required ? (
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-amber) font-medium">{labels.required}</span>
      ) : null}
    </>
  )

  return (
    <li className="flex min-w-0 flex-col">
      <div className="flex min-w-0 flex-col gap-1 py-2">
        {branch ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((o) => !o)}
            className="chatcn-focus rounded-(--chatcn-radius-xs) text-[0.8125rem]/[1.25rem] -ms-5 flex min-w-0 flex-wrap items-baseline gap-x-2 text-start"
          >
            <ChevronRightIcon
              aria-hidden="true"
              className={cn(
                "text-(color:--chatcn-fg-subtle) size-3.5 shrink-0 translate-y-0.5 transition-transform duration-150 rtl:-scale-x-100",
                open && "rotate-90 rtl:-rotate-90",
              )}
            />
            {head}
          </button>
        ) : (
          <div className="text-[0.8125rem]/[1.25rem] flex min-w-0 flex-wrap items-baseline gap-x-2">{head}</div>
        )}
        {node.description ? (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{node.description}</p>
        ) : null}
        {node.enum?.length ? (
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex flex-wrap items-center gap-1.5">
            <span>{labels.oneOf}</span>
            {node.enum.map((v) => (
              <code
                key={String(v)}
                className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg) px-1 font-mono"
              >
                {JSON.stringify(v)}
              </code>
            ))}
          </p>
        ) : null}
        {node.default !== undefined ? (
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">
            {labels.defaultValue}{" "}
            <code className="text-(color:--chatcn-fg) font-mono">{JSON.stringify(node.default)}</code>
          </p>
        ) : null}
      </div>
      {branch && open ? (
        <ul id={id} className="border-(color:--chatcn-border) ms-[-0.6rem] flex flex-col border-s ps-5">
          {Object.entries(kids).map(([k, v]) => (
            <Field
              key={k}
              name={k}
              node={v}
              required={req.includes(k)}
              depth={depth + 1}
              openDepth={openDepth}
              labels={labels}
            />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

const methodTone: Record<HttpMethod, string> = {
  GET: "text-(color:--chatcn-blue)",
  HEAD: "text-(color:--chatcn-blue)",
  OPTIONS: "text-(color:--chatcn-fg-muted)",
  POST: "text-(color:--chatcn-green)",
  PUT: "text-(color:--chatcn-amber)",
  PATCH: "text-(color:--chatcn-amber)",
  DELETE: "text-(color:--chatcn-red)",
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-(color:--chatcn-border) flex flex-col border-t px-4 pt-3 pb-2">
      <h4 className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-medium">{title}</h4>
      {children}
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * SchemaDisplay
 * -----------------------------------------------------------------------------------------------*/

/**
 * An API endpoint or a tool's input, readable. The method and path come first, with path
 * parameters marked; then the parameters and the request and response bodies as a typed tree:
 * every field with its type, format, whether it is required, the values it allows and its
 * default. Nested objects fold, so a large schema opens at the top level and you go as deep as
 * you need.
 */
export function SchemaDisplay({
  method,
  path,
  title,
  description,
  parameters = [],
  requestBody,
  responseBody,
  defaultDepth = 1,
  labels: labelsProp,
  className,
  ...props
}: SchemaDisplayProps) {
  const labels = { ...defaultLabels, ...labelsProp }

  const tree = (node: SchemaNode) => {
    const kids = childrenOf(node)
    const req = requiredOf(node)
    const entries = Object.entries(kids)
    if (entries.length === 0) {
      return <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) py-2 font-mono">{typeOf(node)}</p>
    }
    return (
      <ul className="flex flex-col ps-5">
        {entries.map(([k, v]) => (
          <Field
            key={k}
            name={k}
            node={v}
            required={req.includes(k)}
            depth={1}
            openDepth={defaultDepth}
            labels={labels}
          />
        ))}
      </ul>
    )
  }

  return (
    <div
      data-slot="schema-display"
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) w-full overflow-hidden",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-1.5 px-4 py-3">
        <div className="flex min-w-0 items-baseline gap-2.5 font-mono">
          {method ? (
            <span className={cn("text-[0.8125rem]/[1.25rem] shrink-0 font-semibold", methodTone[method])}>
              {method}
            </span>
          ) : null}
          {path ? (
            <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0 [overflow-wrap:anywhere]">
              {path.split(/(\{[^}]+\})/g).map((part, i) =>
                part.startsWith("{") ? (
                  <span key={i} className="text-(color:--chatcn-accent)">
                    {part}
                  </span>
                ) : (
                  part.split("/").map((seg, j) => (
                    <React.Fragment key={`${i}-${j}`}>
                      {j > 0 ? (
                        <>
                          /<wbr />
                        </>
                      ) : null}
                      {seg}
                    </React.Fragment>
                  ))
                ),
              )}
            </span>
          ) : (
            <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] font-medium">{title}</span>
          )}
        </div>
        {description ? (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{description}</p>
        ) : null}
      </div>

      {parameters.length ? (
        <Section title={labels.parameters}>
          <ul className="flex flex-col ps-5">
            {parameters.map((p) => (
              <Field
                key={`${p.in}-${p.name}`}
                name={p.name}
                node={{ ...(p.schema ?? {}), description: p.description ?? p.schema?.description }}
                tag={`in ${p.in}`}
                required={Boolean(p.required)}
                depth={1}
                openDepth={defaultDepth}
                labels={labels}
              />
            ))}
          </ul>
        </Section>
      ) : null}
      {requestBody ? <Section title={labels.request}>{tree(requestBody)}</Section> : null}
      {responseBody ? <Section title={labels.response}>{tree(responseBody)}</Section> : null}
    </div>
  )
}

export default SchemaDisplay
