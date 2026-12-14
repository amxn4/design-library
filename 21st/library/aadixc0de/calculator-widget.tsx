"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-chart-1:oklch(0.560 0.170 255);--chatcn-chart-2:oklch(0.700 0.150 70);--chatcn-chart-3:oklch(0.600 0.120 170);--chatcn-chart-4:oklch(0.580 0.200 340);--chatcn-chart-5:oklch(0.640 0.170 40);--chatcn-chart-6:oklch(0.540 0.160 295);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-chart-1:oklch(0.700 0.150 252);--chatcn-chart-2:oklch(0.800 0.140 74);--chatcn-chart-3:oklch(0.740 0.120 170);--chatcn-chart-4:oklch(0.720 0.170 345);--chatcn-chart-5:oklch(0.740 0.150 45);--chatcn-chart-6:oklch(0.720 0.140 300);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-calculator-widget")) {
  const style = document.createElement("style")
  style.id = "chatcn-calculator-widget"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

type Token = { t: "num"; v: number } | { t: "id"; v: string } | { t: "op"; v: string }

function tokenize(src: string): Token[] {
  const out: Token[] = []
  let i = 0
  while (i < src.length) {
    const c = src[i] as string
    if (/\s/.test(c)) {
      i++
    } else if (/[0-9.]/.test(c)) {
      const m = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(src.slice(i))
      if (!m) throw new Error(`Unexpected "${c}"`)
      out.push({ t: "num", v: Number(m[0]) })
      i += m[0].length
    } else if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i)) as RegExpExecArray
      out.push({ t: "id", v: m[0] })
      i += m[0].length
    } else if ("+-*/%^(),".includes(c)) {
      out.push({ t: "op", v: c })
      i++
    } else {
      throw new Error(`Unexpected "${c}"`)
    }
  }
  return out
}

/* -------------------------------------------------------------------------------------------------
 * Formula evaluation: a small recursive descent parser. No eval, no globals.
 * -----------------------------------------------------------------------------------------------*/

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  min: Math.min,
  max: Math.max,
  round: (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d,
  floor: Math.floor,
  ceil: Math.ceil,
  abs: Math.abs,
  sqrt: Math.sqrt,
  pow: Math.pow,
  log: Math.log,
  exp: Math.exp,
}

/** Evaluates an arithmetic formula against named values. Throws on syntax errors or unknown names. */
export function evaluateFormula(formula: string, scope: Record<string, number>): number {
  const tokens = tokenize(formula)
  let pos = 0
  const peek = () => tokens[pos]
  const take = (v?: string) => {
    const tok = tokens[pos]
    if (!tok || (v !== undefined && tok.v !== v)) throw new Error(`Expected "${v ?? "value"}"`)
    pos++
    return tok
  }
  const expr = (): number => {
    let left = term()
    while (peek()?.t === "op" && (peek()?.v === "+" || peek()?.v === "-")) {
      const op = take().v
      const right = term()
      left = op === "+" ? left + right : left - right
    }
    return left
  }
  const term = (): number => {
    let left = unary()
    while (peek()?.t === "op" && ["*", "/", "%"].includes(peek()?.v as string)) {
      const op = take().v
      const right = unary()
      left = op === "*" ? left * right : op === "/" ? left / right : left % right
    }
    return left
  }
  const unary = (): number => {
    if (peek()?.t === "op" && peek()?.v === "-") {
      take()
      return -unary()
    }
    if (peek()?.t === "op" && peek()?.v === "+") {
      take()
      return unary()
    }
    return power()
  }
  const power = (): number => {
    const base = atom()
    if (peek()?.t === "op" && peek()?.v === "^") {
      take()
      return base ** unary()
    }
    return base
  }
  const atom = (): number => {
    const tok = take()
    if (tok.t === "num") return tok.v
    if (tok.t === "id") {
      if (peek()?.t === "op" && peek()?.v === "(") {
        const fn = FUNCTIONS[tok.v]
        if (!fn) throw new Error(`Unknown function "${tok.v}"`)
        take("(")
        const args: number[] = []
        if (peek()?.v !== ")") {
          args.push(expr())
          while (peek()?.v === ",") {
            take(",")
            args.push(expr())
          }
        }
        take(")")
        return fn(...args)
      }
      if (tok.v === "PI") return Math.PI
      if (!(tok.v in scope)) throw new Error(`Unknown name "${tok.v}"`)
      return scope[tok.v] as number
    }
    if (tok.v === "(") {
      const v = expr()
      take(")")
      return v
    }
    throw new Error(`Unexpected "${tok.v}"`)
  }
  const value = expr()
  if (pos < tokens.length) throw new Error(`Unexpected "${tokens[pos]?.v}"`)
  return value
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type CalculatorFormat = "number" | "currency" | "percent" | "integer"

export interface CalculatorInput {
  name: string
  label: string
  min: number
  max: number
  step?: number
  defaultValue?: number
  /** `percent` shows the raw number with a % sign: 4.5 reads 4.5%. */
  format?: CalculatorFormat
  unit?: string
  hint?: string
}

export interface CalculatorOutput {
  name: string
  label: string
  /**
   * Arithmetic over input names and earlier outputs: `principal * (1 + rate / 100) ^ years`.
   * Supports + - * / % ^, parentheses and min, max, round, floor, ceil, abs, sqrt, pow, log, exp.
   */
  formula?: string
  format?: CalculatorFormat
  unit?: string
  /** The headline result. The first output is primary when none is marked. */
  primary?: boolean
  hint?: string
  /** Computed for later formulas and the breakdown, but not listed (avoids showing a part twice). */
  hidden?: boolean
}

export interface CalculatorBreakdown {
  label: string
  formula: string
}

export type CalculatorValues = Record<string, number>

export interface CalculatorWidgetProps extends Omit<React.ComponentProps<"div">, "title" | "onSubmit"> {
  title?: React.ReactNode
  description?: React.ReactNode
  inputs?: CalculatorInput[]
  outputs?: CalculatorOutput[]
  /** Parts of a whole, drawn as a proportion bar under the results. */
  breakdown?: CalculatorBreakdown[]
  /** Compute results in code instead of formulas. Wins over `formula` for the keys it returns. */
  compute?: (values: CalculatorValues) => CalculatorValues
  values?: CalculatorValues
  defaultValues?: CalculatorValues
  onValuesChange?: (values: CalculatorValues) => void
  /** Adds a button that sends the current numbers back to the agent. */
  onSubmit?: (values: CalculatorValues, results: CalculatorValues) => void
  submitLabel?: string
  currency?: string
  locale?: string
  streaming?: boolean
  loading?: boolean
  variant?: "card" | "plain"
}

/* -------------------------------------------------------------------------------------------------
 * CalculatorWidget
 * -----------------------------------------------------------------------------------------------*/

function useResults(
  inputs: CalculatorInput[],
  outputs: CalculatorOutput[],
  breakdown: CalculatorBreakdown[],
  values: CalculatorValues,
  compute?: CalculatorWidgetProps["compute"],
) {
  return React.useMemo(() => {
    const scope: Record<string, number> = {}
    for (const input of inputs)
      scope[input.name] = values[input.name] ?? input.defaultValue ?? input.min
    const computed = compute ? compute({ ...scope }) : {}
    const results: CalculatorValues = {}
    const errors: Record<string, string> = {}
    // Outputs may reference each other in any order (a total listed before its parts), so
    // evaluate in passes until nothing new resolves.
    let pending = outputs
    for (let pass = 0; pass <= outputs.length && pending.length > 0; pass++) {
      const next: CalculatorOutput[] = []
      for (const out of pending) {
        if (out.name in computed) {
          results[out.name] = computed[out.name] as number
        } else if (out.formula) {
          try {
            results[out.name] = evaluateFormula(out.formula, scope)
            delete errors[out.name]
          } catch (err) {
            errors[out.name] = err instanceof Error ? err.message : "Invalid formula"
            next.push(out)
          }
        }
        if (out.name in results) scope[out.name] = results[out.name] as number
      }
      if (next.length === pending.length) break
      pending = next
    }
    const parts = breakdown.flatMap((b) => {
      try {
        return [{ label: b.label, value: evaluateFormula(b.formula, scope) }]
      } catch {
        return []
      }
    })
    return { results, errors, parts }
  }, [inputs, outputs, breakdown, values, compute])
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

function formatNumber(
  value: number,
  format: CalculatorFormat = "number",
  {
    currency = "USD",
    locale = "en-US",
    unit,
  }: { currency?: string; locale?: string; unit?: string } = {},
) {
  if (!Number.isFinite(value)) return "-"
  let text: string
  if (format === "currency") {
    text = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: Math.abs(value) >= 1000 ? 0 : 2,
    }).format(value)
  } else if (format === "percent") {
    text = `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)}%`
  } else if (format === "integer") {
    text = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value)
  } else {
    text = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)
  }
  return unit ? `${text}${NBSP}${unit}` : text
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
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode)

function clamp(v: number, input: CalculatorInput) {
  const step = input.step ?? 1
  const snapped = Math.round((v - input.min) / step) * step + input.min
  return Math.min(input.max, Math.max(input.min, Number(snapped.toFixed(10))))
}

/** Exact entry next to the slider. Commits on blur or Enter and snaps to the step and range. */
function NumberField({
  input,
  value,
  onCommit,
  label,
  currency = "USD",
  locale = "en-US",
}: {
  input: CalculatorInput
  value: number
  onCommit: (v: number) => void
  label: string
  currency?: string
  locale?: string
}) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const prefix =
    input.format === "currency"
      ? (new Intl.NumberFormat(locale, { style: "currency", currency })
          .formatToParts(0)
          .find((p) => p.type === "currency")?.value ?? "")
      : ""
  const suffix = input.format === "percent" ? "%" : input.unit ? input.unit : ""
  const commit = () => {
    if (draft === null) return
    const n = Number(draft.replace(/[^0-9.-]/g, ""))
    if (draft.trim() !== "" && Number.isFinite(n)) onCommit(n)
    setDraft(null)
  }
  return (
    <span
      className={cn(
        // One width for every field, with or without a prefix or suffix, so the column lines up.
        "rounded-(--chatcn-radius-sm) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) inline-flex h-7 w-24 shrink-0 items-center gap-0.5 px-2 pointer-coarse:h-11",
        "focus-within:shadow-(--chatcn-shadow-input-focus) ease-(--chatcn-ease-standard) transition-shadow duration-150",
      )}
    >
      {prefix ? <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">{prefix}</span> : null}
      <input
        aria-label={label}
        inputMode="decimal"
        value={draft ?? new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format(value)}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) commit()
          if (e.key === "Escape") setDraft(null)
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault()
            onCommit(clamp(value + (e.key === "ArrowUp" ? 1 : -1) * (input.step ?? 1), input))
          }
        }}
        className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 flex-1 bg-transparent text-end font-medium tabular-nums outline-none"
      />
      {suffix ? <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">{suffix}</span> : null}
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Slider: a native range input over a drawn track, so keyboard, touch and RTL stay native.
 * -----------------------------------------------------------------------------------------------*/

function CalculatorSlider({
  input,
  value,
  id,
  onChange,
  valueText,
  disabled,
}: {
  input: CalculatorInput
  value: number
  id: string
  onChange: (v: number) => void
  valueText: string
  disabled?: boolean
}) {
  const pct = ((value - input.min) / (input.max - input.min || 1)) * 100
  return (
    <span className="group/slider relative flex h-6 items-center pointer-coarse:h-11">
      <span aria-hidden="true" className="bg-(color:--chatcn-gray-300) absolute inset-x-0 h-1 rounded-full" />
      <span
        aria-hidden="true"
        className="bg-(color:--chatcn-accent) absolute start-0 h-1 rounded-full"
        style={{ width: `${pct}%` }}
      />
      <span
        aria-hidden="true"
        className={cn(
          "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) absolute size-4 rounded-full",
          "ease-(--chatcn-ease-out) transition-[scale,box-shadow] duration-150",
          "group-has-[:focus-visible]/slider:outline-(color:--chatcn-accent) group-has-[:active]/slider:scale-110 group-has-[:focus-visible]/slider:outline-2 group-has-[:focus-visible]/slider:outline-offset-2",
          "dark:shadow-(--chatcn-shadow-border) dark:bg-(color:--chatcn-fg)",
        )}
        style={{ insetInlineStart: `calc(${pct}% - ${(pct / 100) * 16}px)` }}
      />
      <input
        id={id}
        type="range"
        min={input.min}
        max={input.max}
        step={input.step ?? 1}
        value={value}
        disabled={disabled}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 m-0 w-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
      />
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Proportion bar: the pie alternative. One 100% bar, 2 px gaps, labelled rows underneath.
 * -----------------------------------------------------------------------------------------------*/

interface ProportionItem {
  label: string
  value: number
}

interface ProportionBarProps extends React.ComponentProps<"div"> {
  items: ProportionItem[]
  format?: (value: number) => string
  /** Bar thickness in px. */
  size?: number
  /** Hide the labelled rows under the bar. */
  hideLabels?: boolean
  streaming?: boolean
  highlight?: string
}

/* -------------------------------------------------------------------------------------------------
 * Encodings
 *
 * Series take the categorical chart palette (`--chatcn-chart-1` to `-6`): hues picked to stay
 * distinct for the common color blindness types. Lines also keep distinct dash patterns and end
 * markers, and every chart has a legend and a data table, so no series depends on hue alone.
 * -----------------------------------------------------------------------------------------------*/

type Fill =
  | { kind: "solid"; color: string }
  | { kind: "hatch" | "dots"; color: string; ground: string; angle: number }

const FILLS: Fill[] = [
  { kind: "solid", color: "var(--chatcn-chart-1)" },
  { kind: "solid", color: "var(--chatcn-chart-2)" },
  { kind: "solid", color: "var(--chatcn-chart-3)" },
  { kind: "solid", color: "var(--chatcn-chart-4)" },
  { kind: "solid", color: "var(--chatcn-chart-5)" },
  { kind: "solid", color: "var(--chatcn-chart-6)" },
]

/* -------------------------------------------------------------------------------------------------
 * Swatches and patterns
 * -----------------------------------------------------------------------------------------------*/

function PatternDefs({ id }: { id: string }) {
  return (
    <defs>
      {FILLS.map((fill, i) =>
        fill.kind === "solid" ? null : (
          <pattern
            key={i}
            id={`${id}-p${i}`}
            patternUnits="userSpaceOnUse"
            width={fill.kind === "dots" ? 4 : 5}
            height={fill.kind === "dots" ? 4 : 5}
            patternTransform={fill.kind === "hatch" ? `rotate(${fill.angle})` : undefined}
          >
            <rect width="5" height="5" fill={fill.ground} />
            {fill.kind === "hatch" ? (
              <line x1="0" y1="0" x2="0" y2="5" stroke={fill.color} strokeWidth="2" />
            ) : (
              <circle cx="2" cy="2" r="0.9" fill={fill.color} />
            )}
          </pattern>
        ),
      )}
    </defs>
  )
}

function fillFor(id: string, index: number) {
  const fill = FILLS[index % FILLS.length] as Fill
  return fill.kind === "solid" ? fill.color : `url(#${id}-p${index % FILLS.length})`
}

type Marker = "circle" | "square" | "diamond" | "triangle"

const STROKES: { color: string; dash?: string; marker: Marker }[] = [
  { color: "var(--chatcn-chart-1)", marker: "circle" },
  { color: "var(--chatcn-chart-2)", marker: "square" },
  { color: "var(--chatcn-chart-3)", dash: "6 4", marker: "diamond" },
  { color: "var(--chatcn-chart-4)", dash: "2 4", marker: "triangle" },
  { color: "var(--chatcn-chart-5)", marker: "circle" },
  { color: "var(--chatcn-chart-6)", dash: "6 4", marker: "square" },
]

/** Legend and tooltip key. Mirrors the mark: a filled square for bars, a short stroke for lines. */
function SeriesKey({ index, kind }: { index: number; kind: "fill" | "line" }) {
  const id = React.useId()
  if (kind === "line") {
    const stroke = STROKES[index % STROKES.length] as (typeof STROKES)[number]
    return (
      <svg aria-hidden="true" width="14" height="8" className="shrink-0 overflow-visible">
        <line
          x1="1"
          y1="4"
          x2="13"
          y2="4"
          stroke={stroke.color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={stroke.dash ? stroke.dash.replace("6 4", "4 3") : undefined}
        />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" width="10" height="10" className="shrink-0">
      <PatternDefs id={id} />
      <rect width="10" height="10" rx="2.5" fill={fillFor(id, index)} />
    </svg>
  )
}

function ProportionBar({
  items,
  format = (v) => String(v),
  size = 12,
  hideLabels,
  streaming,
  highlight,
  className,
  ...props
}: ProportionBarProps) {
  const id = React.useId()
  const positive = items.filter((it) => it.value > 0)
  const total = positive.reduce((n, it) => n + it.value, 0)
  const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })
  return (
    <div data-slot="proportion-bar" className={cn("flex flex-col gap-3", className)} {...props}>
      <div className="flex w-full gap-0.5 overflow-hidden" style={{ height: size }}>
        {total === 0 ? (
          <div className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-full flex-1" />
        ) : (
          positive.map((it, _i) => (
            <svg
              key={it.label}
              aria-hidden="true"
              data-slot="chart-mark"
              data-enter={streaming ? "fade" : undefined}
              className={cn(
                "h-full min-w-0.5 shrink-0 first:rounded-s-[4px] last:rounded-e-[4px]",
                "ease-(--chatcn-ease-out) transition-[opacity] duration-150",
                highlight !== undefined && highlight !== it.label && "opacity-40",
              )}
              style={{ flexBasis: `calc(${(it.value / total) * 100}% - 2px)`, flexGrow: 1 }}
            >
              <PatternDefs id={id} />
              <rect width="100%" height="100%" fill={fillFor(id, items.indexOf(it))} />
            </svg>
          ))
        )}
      </div>
      {hideLabels ? null : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-4 gap-y-1.5">
          {items.map((it, i) => (
            <li key={it.label} className="text-[0.8125rem]/[1.25rem] flex min-w-0 items-center gap-2">
              <SeriesKey index={i} kind="fill" />
              <span className="text-(color:--chatcn-fg-muted) min-w-0 truncate">{it.label}</span>
              <span className="text-(color:--chatcn-fg) ms-auto shrink-0 font-medium tabular-nums">
                {total > 0 ? percent.format(Math.max(0, it.value) / total) : "-"}
              </span>
              <span className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] shrink-0 tabular-nums">
                {format(it.value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"m19.9 5.69-3.91 11.26a1.5 1.5 0 0 1-2.79.12l-1.72-3.8a1.5 1.5 0 0 0-.75-.75l-3.8-1.72a1.5 1.5 0 0 1 .12-2.79L18.31 4.1a1.25 1.25 0 0 1 1.59 1.59"}],
  ["path", {"d":"m11.25 12.75 5-5"}],
]

const SendIcon: Icon = /* @__PURE__ */ createIcon("send", iconNode2)

/**
 * A small interactive tool inside an answer: sliders and number fields on one side, live results
 * on the other. Formulas come from the spec and run through a tiny arithmetic parser.
 */
export function CalculatorWidget({
  title,
  description,
  inputs: inputsProp,
  outputs: outputsProp,
  breakdown: breakdownProp,
  compute,
  values: valuesProp,
  defaultValues,
  onValuesChange,
  onSubmit,
  submitLabel = "Use these numbers",
  currency,
  locale,
  streaming = false,
  loading = false,
  variant = "card",
  className,
  ...props
}: CalculatorWidgetProps) {
  const inputs = React.useMemo(
    () =>
      (inputsProp ?? []).filter(
        (i) =>
          i && typeof i.name === "string" && typeof i.min === "number" && typeof i.max === "number",
      ),
    [inputsProp],
  )
  const outputs = React.useMemo(
    () => (outputsProp ?? []).filter((o) => o && typeof o.name === "string" && o.label),
    [outputsProp],
  )
  const breakdown = React.useMemo(
    () => (breakdownProp ?? []).filter((b) => b?.label && typeof b.formula === "string"),
    [breakdownProp],
  )
  const [state, setState] = React.useState<CalculatorValues>(() => ({ ...defaultValues }))
  const values = valuesProp ?? state
  const inputValue = (input: CalculatorInput) =>
    values[input.name] ?? input.defaultValue ?? input.min
  const set = (name: string, v: number) => {
    const next = { ...values, [name]: v }
    if (valuesProp === undefined) setState(next)
    onValuesChange?.(next)
  }
  const { results, errors, parts } = useResults(inputs, outputs, breakdown, values, compute)
  const primary = outputs.find((o) => o.primary) ?? outputs[0]
  const rest = outputs.filter((o) => o !== primary && !o.hidden)
  const id = React.useId()
  const pending = loading || (streaming && inputs.length === 0)
  const fmt = (v: number, f?: CalculatorFormat, unit?: string) =>
    formatNumber(v, f, { currency, locale, unit })
  const changed = inputs.some(
    (i) =>
      values[i.name] !== undefined &&
      values[i.name] !== (defaultValues?.[i.name] ?? i.defaultValue),
  )

  // Announce the headline once the user stops adjusting, not on every slider step.
  const [announced, setAnnounced] = React.useState("")
  const primaryText =
    primary && primary.name in results
      ? fmt(results[primary.name] as number, primary.format, primary.unit)
      : ""
  React.useEffect(() => {
    if (!primary || !primaryText) return
    const t = window.setTimeout(() => setAnnounced(`${primary.label}: ${primaryText}`), 700)
    return () => window.clearTimeout(t)
  }, [primary, primaryText])

  const isCard = variant === "card"

  return (
    <div
      data-slot="calculator-widget"
      aria-busy={pending || streaming || undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col",
        isCard && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm)",
        className,
      )}
      {...props}
    >
      {title || description ? (
        <div className={cn("flex items-start gap-3", isCard ? "px-4 pt-4" : "")}>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {title ? <h3 className="font-medium text-balance">{title}</h3> : null}
            {description ? (
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">{description}</p>
            ) : null}
          </div>
          {changed ? (
            <Button
              size="xs"
              onClick={() => {
                const next = { ...defaultValues }
                if (valuesProp === undefined) setState(next)
                onValuesChange?.(next)
              }}
              className="-me-1 shrink-0 pointer-coarse:h-11"
            >
              <RotateCcwIcon />
              Reset
            </Button>
          ) : null}
        </div>
      ) : null}

      <div
        className={cn(
          "grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]",
          isCard ? "p-4" : "py-4",
        )}
      >
        <div className="flex min-w-0 flex-col gap-4">
          {pending
            ? [0, 1, 2].map((i) => (
                <div key={i} aria-hidden="true" className="flex flex-col gap-2.5">
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-28" />
                  <span className="bg-(color:--chatcn-fill) h-1 w-full rounded-full" />
                </div>
              ))
            : inputs.map((input) => {
                const value = inputValue(input)
                const text = fmt(value, input.format, input.unit)
                return (
                  <div
                    key={input.name}
                    data-slot="calculator-input"
                    className="flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor={`${id}-${input.name}`}
                        className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) font-medium"
                      >
                        {input.label}
                      </label>
                      <NumberField
                        input={input}
                        value={value}
                        onCommit={(v) => set(input.name, clamp(v, input))}
                        label={input.label}
                        currency={currency}
                        locale={locale}
                      />
                    </div>
                    <CalculatorSlider
                      id={`${id}-${input.name}`}
                      input={input}
                      value={value}
                      valueText={text}
                      onChange={(v) => set(input.name, v)}
                    />
                    <div
                      className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex justify-between tabular-nums"
                      aria-hidden="true"
                    >
                      <span>{fmt(input.min, input.format, input.unit)}</span>
                      {input.hint ? <span className="truncate px-2">{input.hint}</span> : null}
                      <span>{fmt(input.max, input.format, input.unit)}</span>
                    </div>
                  </div>
                )
              })}
        </div>

        <div
          className="bg-(color:--chatcn-inset) rounded-(--chatcn-radius-md) flex min-w-0 flex-col gap-4 p-4"
          data-slot="calculator-results"
        >
          {primary ? (
            <div className="flex flex-col gap-0.5">
              <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">{primary.label}</span>
              {primary.name in results ? (
                <span className="text-[2rem]/[2.5rem] tracking-[-0.028em] text-(color:--chatcn-fg) font-semibold tracking-tight tabular-nums">
                  {primaryText}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) my-2 block h-7 w-36"
                />
              )}
              {errors[primary.name] ? (
                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-red)">
                  Formula error: {errors[primary.name]}
                </span>
              ) : primary.hint ? (
                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">
                  {primary.hint}
                </span>
              ) : null}
            </div>
          ) : (
            <span aria-hidden="true" className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-16 w-40" />
          )}

          {rest.length > 0 ? (
            <dl className="border-(color:--chatcn-border) flex flex-col gap-1.5 border-t pt-3">
              {rest.map((o) => (
                <div
                  key={o.name}
                  className="text-[0.8125rem]/[1.25rem] flex items-baseline justify-between gap-3"
                >
                  <dt className="text-(color:--chatcn-fg-subtle)">{o.label}</dt>
                  <dd className="text-(color:--chatcn-fg) font-medium tabular-nums">
                    {o.name in results ? (
                      fmt(results[o.name] as number, o.format, o.unit)
                    ) : errors[o.name] ? (
                      <span className="text-(color:--chatcn-red) font-normal">Formula error</span>
                    ) : (
                      <span className="text-(color:--chatcn-fg-subtle)">-</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {parts.length > 1 ? (
            <ProportionBar
              items={parts}
              size={8}
              format={(v) => fmt(v, primary?.format === "currency" ? "currency" : "number")}
              className="mt-auto [&_ul]:grid-cols-1"
            />
          ) : null}
        </div>
      </div>

      {onSubmit ? (
        <div
          className={cn(
            "flex justify-end",
            isCard ? "border-(color:--chatcn-border) border-t px-4 py-3" : "",
          )}
        >
          <Button
            size="sm"
            variant="outline"
            disabled={streaming || pending}
            onClick={() =>
              onSubmit(
                { ...Object.fromEntries(inputs.map((i) => [i.name, inputValue(i)])) },
                results,
              )
            }
            className="pointer-coarse:h-11"
          >
            <SendIcon />
            {submitLabel}
          </Button>
        </div>
      ) : null}

      <span aria-live="polite" aria-atomic="true" className="sr-only">
        {announced}
      </span>
    </div>
  )
}

export default CalculatorWidget
