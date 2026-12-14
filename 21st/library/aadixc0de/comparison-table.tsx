"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-comparison-table")) {
  const style = document.createElement("style")
  style.id = "chatcn-comparison-table"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ComparisonValue = string | number | boolean | null | undefined

export interface ComparisonOption {
  id: string
  name: string
  /** One line under the name: a plan, a vendor, a model id. */
  description?: string
  values?: Record<string, ComparisonValue>
  /** The option the agent recommends. Gets a quiet column fill and a label. */
  recommended?: boolean
}

export interface ComparisonAttribute {
  key: string
  label: string
  /** How values render. `rating` reads as n / 5. Defaults to inferring from the values. */
  type?: "text" | "number" | "currency" | "boolean" | "rating"
  /** Marks the best value in the row. Numbers only. */
  better?: "higher" | "lower"
  unit?: string
  /** A short explanation under the label. */
  hint?: string
}

export interface ComparisonTableProps extends Omit<React.ComponentProps<"div">, "title" | "onSelect"> {
  title?: React.ReactNode
  description?: React.ReactNode
  options?: ComparisonOption[]
  attributes?: ComparisonAttribute[]
  currency?: string
  locale?: string
  /** Mark the best value in rows that set `better`. On by default. */
  markBest?: boolean
  /** Adds a choose button per option. The picked option shows as chosen. */
  onSelect?: (option: ComparisonOption) => void
  selectLabel?: (option: ComparisonOption) => string
  /** The chosen option id, once the user picked one. */
  selectedId?: string
  /** Expected option count while streaming, so columns are reserved. */
  expectedOptions?: number
  loading?: boolean
  streaming?: boolean
  footer?: React.ReactNode
  variant?: "card" | "plain"
}

function bestIds(attr: ComparisonAttribute, options: ComparisonOption[]) {
  if (!attr.better) return new Set<string>()
  const nums = options
    .map((o) => ({ id: o.id, v: o.values?.[attr.key] }))
    .filter((x): x is { id: string; v: number } => typeof x.v === "number")
  if (nums.length < 2) return new Set<string>()
  const target =
    attr.better === "higher" ? Math.max(...nums.map((n) => n.v)) : Math.min(...nums.map((n) => n.v))
  const winners = nums.filter((n) => n.v === target)
  // A tie across every option is no signal.
  return winners.length === nums.length ? new Set<string>() : new Set(winners.map((w) => w.id))
}

function inferType(attr: ComparisonAttribute, options: ComparisonOption[]) {
  if (attr.type) return attr.type
  const sample = options.map((o) => o.values?.[attr.key]).find((v) => v !== undefined && v !== null)
  if (typeof sample === "boolean") return "boolean"
  if (typeof sample === "number") return "number"
  return "text"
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
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M5 12h14"}],
]

const MinusIcon: Icon = /* @__PURE__ */ createIcon("minus", iconNode2)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

function Cell({
  value,
  type,
  unit,
  currency,
  locale,
  pending,
}: {
  pending: boolean
  value: ComparisonValue
  type: NonNullable<ComparisonAttribute["type"]>
  unit?: string
  currency: string
  locale: string
}) {
  if (value === undefined && pending) {
    return (
      <span
        aria-hidden="true"
        className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) inline-block h-3 w-12 align-middle"
      />
    )
  }
  if (value === undefined || value === null || value === "")
    return <span className="text-(color:--chatcn-fg-subtle)">-</span>
  if (type === "boolean" || typeof value === "boolean") {
    return value ? (
      <span className="text-(color:--chatcn-fg) inline-flex items-center">
        <CheckIcon aria-hidden="true" className="size-4" />
        <span className="sr-only">Yes</span>
      </span>
    ) : (
      <span className="text-(color:--chatcn-fg-faint) inline-flex items-center">
        <MinusIcon aria-hidden="true" className="size-4" />
        <span className="sr-only">No</span>
      </span>
    )
  }
  if (typeof value === "number") {
    const text =
      type === "currency"
        ? new Intl.NumberFormat(locale, {
            style: "currency",
            currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          }).format(value)
        : type === "rating"
          ? `${value.toFixed(1)}${NBSP}/${NBSP}5`
          : new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)
    return (
      <span className="tabular-nums">
        {text}
        {unit ? `${NBSP}${unit}` : null}
      </span>
    )
  }
  return <span className="text-pretty">{value}</span>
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
 * ComparisonTable
 * -----------------------------------------------------------------------------------------------*/

/**
 * Options side by side, one column each, attributes as rows. The best value in a row gets a check
 * and a heavier weight, and the recommended option a quiet column fill. On narrow screens the
 * attribute column stays put while options scroll.
 */
export function ComparisonTable({
  title,
  description,
  options: optionsProp,
  attributes: attributesProp,
  currency = "USD",
  locale = "en-US",
  markBest = true,
  onSelect,
  selectLabel = (o) => `Choose ${o.name}`,
  selectedId,
  expectedOptions,
  loading = false,
  streaming = false,
  footer,
  variant = "card",
  className,
  ...props
}: ComparisonTableProps) {
  const options = React.useMemo(
    () => (optionsProp ?? []).filter((o) => o && typeof o.name === "string"),
    [optionsProp],
  )
  const attributes = React.useMemo(
    () => (attributesProp ?? []).filter((a) => a && typeof a.key === "string" && a.label),
    [attributesProp],
  )
  const pending = loading || (options.length === 0 && streaming)
  const placeholders = Math.max(0, (expectedOptions ?? (pending ? 3 : 0)) - options.length)
  const rows = attributes.length > 0 ? attributes : pending ? null : []
  const best = React.useMemo(
    () =>
      Object.fromEntries(
        attributes.map((a) => [a.key, markBest ? bestIds(a, options) : new Set<string>()]),
      ),
    [attributes, options, markBest],
  )
  const recommended = options.find((o) => o.recommended)
  // On a phone the options scroll under the pinned attribute column: the far edge fades while more
  // options hide behind it, and the table joins the tab order only when it actually scrolls.
  const scrollerRef = React.useRef<HTMLElement>(null)
  const [overflow, setOverflow] = React.useState({ scrolls: false, more: false, rtl: false })
  React.useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const measure = () => {
      const x = Math.abs(el.scrollLeft)
      const next = {
        scrolls: el.scrollWidth > el.clientWidth + 1,
        more: x + el.clientWidth < el.scrollWidth - 1,
        rtl: getComputedStyle(el).direction === "rtl",
      }
      setOverflow((prev) =>
        prev.scrolls === next.scrolls && prev.more === next.more && prev.rtl === next.rtl
          ? prev
          : next,
      )
    }
    measure()
    el.addEventListener("scroll", measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", measure)
      ro.disconnect()
    }
  }, [options.length, placeholders])
  const fade = overflow.more
    ? `linear-gradient(to ${overflow.rtl ? "left" : "right"}, black calc(100% - 2rem), transparent)`
    : undefined
  const colClass = (o?: ComparisonOption) =>
    cn(
      "min-w-36 px-3 align-top",
      // The last column mirrors the attribute column's inset so the frame reads even on both sides.
      variant === "card" && "last:pe-4",
      o?.recommended && "bg-(color:--chatcn-alpha-100)",
      o && selectedId === o.id && "bg-(color:--chatcn-alpha-200)",
    )

  return (
    <div
      data-slot="comparison-table"
      aria-busy={pending || streaming || undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col",
        variant === "card" && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden",
        className,
      )}
      {...props}
    >
      {title || description ? (
        <div
          className={cn("flex flex-col gap-0.5", variant === "card" ? "px-4 pt-4 pb-3" : "pb-3")}
        >
          {title ? <h3 className="font-medium text-balance">{title}</h3> : null}
          {description ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">{description}</p>
          ) : null}
        </div>
      ) : null}

      <section
        ref={scrollerRef}
        data-overflow={overflow.more ? "end" : undefined}
        className="chatcn-scroll relative min-w-0 overflow-x-auto overscroll-x-contain"
        style={fade ? { maskImage: fade, WebkitMaskImage: fade } : undefined}
        tabIndex={overflow.scrolls ? 0 : undefined}
        aria-label={typeof title === "string" ? title : "Comparison"}
      >
        <table className="text-[0.8125rem]/[1.25rem] w-full border-separate border-spacing-0">
          {typeof title === "string" ? <caption className="sr-only">{title}</caption> : null}
          <thead>
            <tr>
              <th
                scope="col"
                className={cn(
                  "bg-(color:--chatcn-card) sticky start-0 z-[1] w-40 min-w-32 text-start align-bottom font-normal",
                  variant === "card" ? "ps-4 pe-3" : "pe-3",
                )}
              >
                <span className="sr-only">Attribute</span>
              </th>
              {options.map((o) => (
                <th
                  key={o.id}
                  scope="col"
                  className={cn(
                    colClass(o),
                    "pt-3 pb-3 text-start font-normal",
                    o.recommended && "rounded-t-(--chatcn-radius-md)",
                  )}
                >
                  <span className="flex flex-col gap-0.5">
                    {o.recommended ? (
                      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) font-medium">
                        Recommended
                      </span>
                    ) : recommended ? (
                      // Keeps names on one line across columns when one option carries the label.
                      <span aria-hidden="true" className="text-[0.75rem]/[1rem] invisible">
                        -
                      </span>
                    ) : null}
                    <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">{o.name}</span>
                    {o.description ? (
                      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-normal">
                        {o.description}
                      </span>
                    ) : null}
                  </span>
                </th>
              ))}
              {Array.from({ length: placeholders }, (_, i) => (
                <th key={`p${i}`} className={cn(colClass(), "pt-3 pb-3")}>
                  <span className={cn("flex flex-col gap-1.5", recommended && "pt-[18px]")}>
                    <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3.5 w-20" />
                    <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-14" />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows === null
              ? [0, 1, 2, 3].map((r) => (
                  <tr key={r}>
                    <td
                      className={cn(
                        "border-(color:--chatcn-border) border-t py-3",
                        variant === "card" ? "ps-4 pe-3" : "pe-3",
                      )}
                    >
                      <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3 w-20" />
                    </td>
                    {Array.from({ length: options.length + placeholders }, (_, i) => (
                      <td
                        key={i}
                        className={cn(colClass(options[i]), "border-(color:--chatcn-border) border-t py-3")}
                      >
                        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3 w-14" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((attr) => {
                  const type = inferType(attr, options)
                  const winners = best[attr.key] ?? new Set<string>()
                  return (
                    <tr key={attr.key}>
                      <th
                        scope="row"
                        className={cn(
                          "bg-(color:--chatcn-card) border-(color:--chatcn-border) sticky start-0 z-[1] border-t py-2.5 text-start align-top font-normal",
                          variant === "card" ? "ps-4 pe-3" : "pe-3",
                        )}
                      >
                        <span className="text-(color:--chatcn-fg-muted) block">{attr.label}</span>
                        {attr.hint ? (
                          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) block">
                            {attr.hint}
                          </span>
                        ) : null}
                      </th>
                      {options.map((o) => {
                        const isBest = winners.has(o.id)
                        return (
                          <td
                            key={o.id}
                            className={cn(
                              colClass(o),
                              "border-(color:--chatcn-border) border-t py-2.5",
                              isBest ? "text-(color:--chatcn-fg) font-medium" : "text-(color:--chatcn-fg)",
                            )}
                          >
                            <span className="inline-flex min-h-5 items-center gap-1.5">
                              <Cell
                                value={o.values?.[attr.key]}
                                type={type}
                                unit={attr.unit}
                                currency={currency}
                                locale={locale}
                                pending={streaming || loading}
                              />
                              {isBest ? (
                                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) inline-flex items-center gap-0.5 font-normal">
                                  <CheckIcon
                                    aria-hidden="true"
                                    className="size-3"
                                    strokeWidth={2}
                                  />
                                  {attr.better === "lower" ? "Lowest" : "Highest"}
                                </span>
                              ) : null}
                            </span>
                          </td>
                        )
                      })}
                      {Array.from({ length: placeholders }, (_, i) => (
                        <td
                          key={`p${i}`}
                          aria-hidden="true"
                          className={cn(colClass(), "border-(color:--chatcn-border) border-t py-2.5")}
                        >
                          <span className="flex min-h-5 items-center">
                            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-14" />
                          </span>
                        </td>
                      ))}
                    </tr>
                  )
                })}
            {onSelect && options.length > 0 ? (
              <tr>
                <td
                  className={cn(
                    "bg-(color:--chatcn-card) border-(color:--chatcn-border) sticky start-0 z-[1] border-t",
                    variant === "card" ? "ps-4 pe-3" : "pe-3",
                  )}
                />
                {options.map((o) => {
                  const chosen = selectedId === o.id
                  return (
                    <td
                      key={o.id}
                      className={cn(
                        colClass(o),
                        "border-(color:--chatcn-border) border-t py-3",
                        o.recommended && "rounded-b-(--chatcn-radius-md)",
                      )}
                    >
                      <Button
                        size="sm"
                        variant={chosen || (!selectedId && o.recommended) ? "solid" : "outline"}
                        disabled={selectedId !== undefined && !chosen}
                        aria-pressed={chosen}
                        onClick={() => onSelect(o)}
                        className="w-full pointer-coarse:h-11"
                      >
                        {chosen ? (
                          <>
                            <CheckIcon />
                            Chosen
                          </>
                        ) : (
                          selectLabel(o)
                        )}
                      </Button>
                    </td>
                  )
                })}
                {Array.from({ length: placeholders }, (_, i) => (
                  <td
                    key={`p${i}`}
                    aria-hidden="true"
                    className={cn(colClass(), "border-(color:--chatcn-border) border-t")}
                  />
                ))}
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>

      {footer || recommended ? (
        <p
          className={cn(
            "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty",
            variant === "card" ? "border-(color:--chatcn-border) border-t px-4 py-3" : "pt-3",
          )}
        >
          {footer ?? `Recommended: ${recommended?.name}.`}
        </p>
      ) : null}
    </div>
  )
}

export default ComparisonTable
