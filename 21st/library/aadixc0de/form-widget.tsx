"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-form-widget")) {
  const style = document.createElement("style")
  style.id = "chatcn-form-widget"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type FormFieldType =
  | "text"
  | "email"
  | "url"
  | "tel"
  | "number"
  | "date"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox"

export interface FormFieldOption {
  value: string
  label: string
  description?: string
}

export type FormValue = string | number | boolean | undefined

export interface FormField {
  name: string
  label: string
  type?: FormFieldType
  required?: boolean
  placeholder?: string
  /** Help under the control. */
  hint?: string
  options?: FormFieldOption[]
  min?: number
  max?: number
  step?: number
  minLength?: number
  maxLength?: number
  /** A regular expression the whole value must match. */
  pattern?: string
  /** Message when `pattern` fails. Say how to fix it. */
  patternMessage?: string
  defaultValue?: FormValue
  /** `half` pairs two fields on one row from the small breakpoint up. */
  width?: "full" | "half"
  autoComplete?: string
}

function lowerFirst(text: string) {
  return /^[A-Z][a-z]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text
}

/* -------------------------------------------------------------------------------------------------
 * Validation
 * -----------------------------------------------------------------------------------------------*/

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Returns a message that says how to fix the value, or null when it is valid. */
export function validateField(field: FormField, value: FormValue): string | null {
  const type = field.type ?? "text"
  const label = lowerFirst(field.label)
  const empty = value === undefined || value === "" || (type === "checkbox" && value !== true)
  if (empty) {
    if (!field.required) return null
    if (type === "checkbox") return "Check this box to continue."
    if (type === "select" || type === "radio") return `Choose ${label}.`
    return `Enter ${label}.`
  }
  const text = String(value)
  if (type === "email" && !EMAIL.test(text)) return "Enter an email address like ada@example.com."
  if (type === "url") {
    try {
      new URL(text)
    } catch {
      return "Enter a full address that starts with https://."
    }
  }
  if (type === "number") {
    const n = Number(text)
    if (!Number.isFinite(n)) return "Enter a number."
    if (field.min !== undefined && field.max !== undefined && (n < field.min || n > field.max))
      return `Enter a number from ${field.min} to ${field.max}.`
    if (field.min !== undefined && n < field.min) return `Enter ${field.min} or more.`
    if (field.max !== undefined && n > field.max) return `Enter ${field.max} or less.`
  }
  if (field.minLength !== undefined && text.length < field.minLength)
    return `Use at least ${field.minLength} characters.`
  if (field.maxLength !== undefined && text.length > field.maxLength)
    return `Use ${field.maxLength} characters or fewer.`
  if (field.pattern) {
    let ok = true
    try {
      ok = new RegExp(`^(?:${field.pattern})$`).test(text)
    } catch {
      ok = true
    }
    if (!ok) return field.patternMessage ?? `Check the format of ${label}.`
  }
  return null
}

export type FormValues = Record<string, FormValue>

export type FormWidgetStatus = "idle" | "submitting" | "submitted" | "error" | "cancelled"

export interface FormWidgetProps extends Omit<React.ComponentProps<"div">, "title" | "onSubmit"> {
  title?: React.ReactNode
  /** Why the agent is asking. One or two lines. */
  description?: React.ReactNode
  fields?: FormField[]
  /** Specific verb: "Send details", "Request quote". */
  submitLabel?: string
  cancelLabel?: string
  /** Called with valid values. Throw or reject to show an error and keep the form editable. */
  onSubmit?: (values: FormValues) => void | Promise<void>
  onCancel?: () => void
  /** Controlled status, for forms restored from history. */
  status?: FormWidgetStatus
  /** Values to show when `status` is `submitted`, or to prefill. */
  values?: FormValues
  error?: React.ReactNode
  /** Fields still streaming in: reserves rows and holds the submit button. */
  streaming?: boolean
  expectedFields?: number
  disabled?: boolean
  variant?: "card" | "plain"
}

/* -------------------------------------------------------------------------------------------------
 * FormWidget
 * -----------------------------------------------------------------------------------------------*/

function initialValues(fields: FormField[], values?: FormValues): FormValues {
  const out: FormValues = {}
  for (const f of fields) out[f.name] = values?.[f.name] ?? f.defaultValue
  return out
}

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
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode2)

function displayValue(field: FormField, value: FormValue) {
  if (value === undefined || value === "") return "Not given"
  if (field.type === "checkbox") return value ? "Yes" : "No"
  const option = field.options?.find((o) => o.value === String(value))
  return option ? option.label : String(value)
}

/* -------------------------------------------------------------------------------------------------
 * Controls
 * -----------------------------------------------------------------------------------------------*/

const control = cn(
  "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) w-full min-w-0 px-3 outline-none",
  "placeholder:text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-standard) transition-shadow duration-150",
  "focus-visible:shadow-(--chatcn-shadow-input-focus) disabled:opacity-50",
  "aria-invalid:shadow-[0_0_0_1px_var(--chatcn-red)] aria-invalid:focus-visible:shadow-[0_0_0_1px_var(--chatcn-red),0_0_0_4px_var(--chatcn-alpha-300)]",
)

const iconNode3: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode3)

/** Enter commits an IME composition; it must never submit the form at the same time. */
function guardComposition(event: React.KeyboardEvent) {
  if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) {
    event.preventDefault()
  }
}

function FieldControl({
  field,
  id,
  value,
  invalid,
  describedBy,
  disabled,
  onChange,
  onBlur,
}: {
  field: FormField
  id: string
  value: FormValue
  invalid: boolean
  describedBy?: string
  disabled?: boolean
  onChange: (value: FormValue) => void
  onBlur: () => void
}) {
  const type = field.type ?? "text"
  const common = {
    id,
    name: field.name,
    disabled,
    "aria-invalid": invalid || undefined,
    "aria-describedby": describedBy,
    "aria-required": field.required || undefined,
    onBlur,
  }

  if (type === "textarea") {
    return (
      <textarea
        {...common}
        value={String(value ?? "")}
        placeholder={field.placeholder}
        maxLength={field.maxLength}
        rows={3}
        onChange={(e) => onChange(e.target.value)}
        className={cn(control, "field-sizing-content min-h-20 resize-none py-2 leading-5")}
      />
    )
  }

  if (type === "select") {
    return (
      <span className="relative block">
        <select
          {...common}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            control,
            "h-9 appearance-none pe-9 pointer-coarse:h-11",
            value ? "" : "text-(color:--chatcn-fg-subtle)",
          )}
        >
          <option value="" disabled>
            {field.placeholder ?? "Choose one…"}
          </option>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          className="text-(color:--chatcn-fg-subtle) pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2"
        />
      </span>
    )
  }

  if (type === "radio") {
    return (
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-required={field.required || undefined}
        className="flex flex-col gap-1"
      >
        {field.options?.map((o) => {
          const checked = String(value ?? "") === o.value
          return (
            <label
              key={o.value}
              className={cn(
                "rounded-(--chatcn-radius-md) -mx-2.5 flex cursor-pointer items-start gap-2.5 px-2.5 py-2",
                "ease-(--chatcn-ease-standard) hover:bg-(color:--chatcn-fill-hover) transition-colors duration-150",
                "has-[:focus-visible]:outline-(color:--chatcn-accent) has-[:focus-visible]:outline-2",
                disabled && "pointer-events-none opacity-50",
              )}
            >
              <input
                type="radio"
                name={field.name}
                value={o.value}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(o.value)}
                onBlur={onBlur}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
                  "ease-(--chatcn-ease-out) transition-[box-shadow] duration-150",
                  checked && "shadow-[inset_0_0_0_5px_var(--chatcn-fg)]",
                )}
              />
              <span className="flex min-w-0 flex-col">
                <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg)">{o.label}</span>
                {o.description ? (
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{o.description}</span>
                ) : null}
              </span>
            </label>
          )
        })}
      </div>
    )
  }

  if (type === "checkbox") {
    const checked = value === true
    return (
      <label
        className={cn(
          "group/check flex cursor-pointer items-start gap-2.5",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <input
          {...common}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 grid size-4 shrink-0 place-items-center rounded-[4px] shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
            "ease-(--chatcn-ease-out) transition-[background-color,box-shadow] duration-150 [&_svg]:size-3",
            "peer-focus-visible:outline-(color:--chatcn-accent) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2",
            checked && "bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) shadow-none",
            invalid && !checked && "shadow-[inset_0_0_0_1px_var(--chatcn-red)]",
          )}
        >
          <CheckIcon
            strokeWidth={2}
            className={cn(
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-150",
              checked ? "scale-100 opacity-100" : "scale-50 opacity-0",
            )}
          />
        </span>
        <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg)">{field.label}</span>
      </label>
    )
  }

  return (
    <input
      {...common}
      type={type}
      value={value === undefined ? "" : String(value)}
      placeholder={field.placeholder}
      min={field.min}
      max={field.max}
      step={field.step}
      maxLength={field.maxLength}
      autoComplete={field.autoComplete}
      inputMode={type === "number" ? "decimal" : undefined}
      onKeyDown={guardComposition}
      onChange={(e) => onChange(e.target.value)}
      className={cn(control, "h-9 pointer-coarse:h-11", type === "number" && "tabular-nums")}
    />
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode4)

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

/**
 * A form the agent asks the user to fill in. Validates on blur and on submit with messages that
 * say how to fix the value, hands valid values to `onSubmit`, then collapses into a read-only
 * summary of what was sent.
 */
export function FormWidget({
  title,
  description,
  fields: fieldsProp,
  submitLabel = "Send to agent",
  cancelLabel = "Not now",
  onSubmit,
  onCancel,
  status: statusProp,
  values: valuesProp,
  error: errorProp,
  streaming = false,
  expectedFields,
  disabled = false,
  variant = "card",
  className,
  ...props
}: FormWidgetProps) {
  const fields = React.useMemo(
    () => (fieldsProp ?? []).filter((f) => f && typeof f.name === "string" && f.label),
    [fieldsProp],
  )
  const formId = React.useId()
  const [values, setValues] = React.useState<FormValues>(() => initialValues(fields, valuesProp))
  const [touched, setTouched] = React.useState<Record<string, boolean>>({})
  const [attempted, setAttempted] = React.useState(false)
  const [statusState, setStatusState] = React.useState<FormWidgetStatus>("idle")
  const [submitError, setSubmitError] = React.useState<React.ReactNode>(null)
  const status = statusProp ?? statusState
  const formRef = React.useRef<HTMLFormElement>(null)

  // Fields that stream in later pick up their defaults without wiping what the user typed.
  React.useEffect(() => {
    setValues((prev) => {
      let changed = false
      const next = { ...prev }
      for (const f of fields) {
        if (!(f.name in next)) {
          next[f.name] = valuesProp?.[f.name] ?? f.defaultValue
          changed = true
        }
      }
      return changed ? next : prev
    })
  }, [fields, valuesProp])

  const errors = React.useMemo(() => {
    const out: Record<string, string> = {}
    for (const f of fields) {
      const message = validateField(f, values[f.name])
      if (message) out[f.name] = message
    }
    return out
  }, [fields, values])

  const locked =
    disabled || status === "submitting" || status === "submitted" || status === "cancelled"
  const reserved = Math.max(
    0,
    (expectedFields ?? (streaming && fields.length === 0 ? 3 : 0)) - fields.length,
  )

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (locked || streaming) return
    setAttempted(true)
    const firstInvalid = fields.find((f) => errors[f.name])
    if (firstInvalid) {
      const el = formRef.current?.querySelector<HTMLElement>(
        `[name="${CSS.escape(firstInvalid.name)}"]`,
      )
      el?.focus()
      return
    }
    const clean: FormValues = {}
    for (const f of fields) {
      const v = values[f.name]
      clean[f.name] = f.type === "number" && v !== undefined && v !== "" ? Number(v) : v
    }
    setSubmitError(null)
    setStatusState("submitting")
    try {
      await onSubmit?.(clean)
      setStatusState("submitted")
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "The agent did not receive the form. Try again.",
      )
      setStatusState("error")
    }
  }

  const shownError = errorProp ?? submitError
  const isCard = variant === "card"

  if (status === "submitted" || status === "cancelled") {
    const shown = statusProp ? initialValues(fields, valuesProp ?? values) : values
    return (
      <div
        data-slot="form-widget"
        data-form-state={status}
        className={cn(
          "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col gap-3",
          isCard && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) p-4",
          className,
        )}
        {...props}
      >
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
              status === "submitted" ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            <span className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]">
              {status === "submitted" ? <CheckIcon /> : <BanIcon />}
            </span>
          </span>
          <span className="min-w-0 flex-1 truncate font-medium">{title ?? "Form"}</span>
          <span role="status" className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0">
            {status === "submitted" ? "Sent to the agent" : "Dismissed"}
          </span>
        </div>
        {status === "submitted" ? (
          <dl className="text-[0.8125rem]/[1.25rem] grid grid-cols-[minmax(6rem,auto)_1fr] gap-x-4 gap-y-1.5 ps-6">
            {fields.map((f) => (
              <React.Fragment key={f.name}>
                <dt className="text-(color:--chatcn-fg-subtle)">{f.label}</dt>
                <dd
                  className={cn(
                    "min-w-0 break-words",
                    shown[f.name] === undefined || shown[f.name] === ""
                      ? "text-(color:--chatcn-fg-subtle)"
                      : "text-(color:--chatcn-fg)",
                  )}
                >
                  {displayValue(f, shown[f.name])}
                </dd>
              </React.Fragment>
            ))}
          </dl>
        ) : (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) ps-6">
            The agent was told you skipped this form.
          </p>
        )}
      </div>
    )
  }

  return (
    <div
      data-slot="form-widget"
      data-form-state={status}
      aria-busy={streaming || undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col",
        isCard && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm)",
        className,
      )}
      {...props}
    >
      <form
        ref={formRef}
        noValidate
        aria-labelledby={title ? `${formId}-title` : undefined}
        aria-describedby={description ? `${formId}-desc` : undefined}
        onSubmit={submit}
        className="flex flex-col"
      >
        {title || description ? (
          <div className={cn("flex flex-col gap-0.5", isCard ? "px-4 pt-4" : "")}>
            {title ? (
              <h3 id={`${formId}-title`} className="font-medium text-balance">
                {title}
              </h3>
            ) : null}
            {description ? (
              <p id={`${formId}-desc`} className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}

        <div
          className={cn("grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2", isCard ? "p-4" : "py-4")}
        >
          {fields.map((f) => {
            const id = `${formId}-${f.name}`
            const showError = Boolean(errors[f.name]) && (touched[f.name] || attempted)
            const describedBy =
              [f.hint ? `${id}-hint` : null, showError ? `${id}-error` : null]
                .filter(Boolean)
                .join(" ") || undefined
            const isCheckbox = f.type === "checkbox"
            return (
              <div
                key={f.name}
                data-slot="form-widget-field"
                className={cn(
                  "flex min-w-0 flex-col gap-1.5",
                  f.width === "half" ? "sm:col-span-1" : "sm:col-span-2",
                )}
              >
                {isCheckbox ? null : (
                  <label
                    id={`${id}-label`}
                    htmlFor={f.type === "radio" ? undefined : id}
                    className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) font-medium"
                  >
                    {f.label}
                    {f.required ? null : (
                      <span className="text-(color:--chatcn-fg-subtle) font-normal"> (optional)</span>
                    )}
                  </label>
                )}
                <FieldControl
                  field={f}
                  id={id}
                  value={values[f.name]}
                  invalid={showError}
                  describedBy={describedBy}
                  disabled={locked}
                  onChange={(v) => setValues((prev) => ({ ...prev, [f.name]: v }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, [f.name]: true }))}
                />
                {f.hint && !showError ? (
                  <p
                    id={`${id}-hint`}
                    // A checkbox's hint lines up with its label, not with the box.
                    className={cn(
                      "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty",
                      isCheckbox && "ps-6.5",
                    )}
                  >
                    {f.hint}
                  </p>
                ) : null}
                {showError ? (
                  <p
                    id={`${id}-error`}
                    className={cn(
                      "text-[0.75rem]/[1rem] text-(color:--chatcn-red) flex items-start gap-1.5",
                      isCheckbox && "ps-6.5",
                    )}
                  >
                    <CircleAlertIcon aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                    {errors[f.name]}
                  </p>
                ) : null}
              </div>
            )
          })}
          {Array.from({ length: reserved }, (_, i) => (
            <div key={i} aria-hidden="true" className="flex flex-col gap-2 sm:col-span-2">
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-24" />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) h-9 w-full" />
            </div>
          ))}
        </div>

        {shownError ? (
          <p
            role="alert"
            className={cn(
              "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-red) -mt-1 flex items-start gap-1.5 pb-3",
              isCard ? "px-4" : "",
            )}
          >
            <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            {shownError}
          </p>
        ) : null}

        <div
          className={cn(
            "flex items-center justify-end gap-2",
            isCard ? "border-(color:--chatcn-border) border-t px-4 py-3" : "pt-1",
          )}
        >
          {onCancel ? (
            <Button
              size="sm"
              disabled={locked}
              onClick={() => {
                setStatusState("cancelled")
                onCancel()
              }}
              className="pointer-coarse:h-11"
            >
              {cancelLabel}
            </Button>
          ) : null}
          <Button
            type="submit"
            size="sm"
            variant="solid"
            disabled={locked || streaming || fields.length === 0}
            className="relative pointer-coarse:h-11"
          >
            {/* The label keeps its width while the spinner sits on top of it. */}
            <span className={status === "submitting" ? "invisible" : undefined}>{submitLabel}</span>
            {status === "submitting" ? (
              <span className="absolute inset-0 grid place-items-center">
                <Spinner label="Sending" />
              </span>
            ) : null}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default FormWidget
