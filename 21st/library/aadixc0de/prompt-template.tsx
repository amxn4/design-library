"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Select } from "@base-ui/react/select"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-amber-border:oklch(0.890 0.075 80);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-red-border:oklch(0.890 0.055 20);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-amber-border:oklch(0.780 0.150 74 / 0.32);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-red-border:oklch(0.660 0.190 22 / 0.34);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-prompt-template")) {
  const style = document.createElement("style")
  style.id = "chatcn-prompt-template"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type PromptVariableOption = string | { value: string; label: string }

/** Optional details for one `{{name}}`. Everything is inferred when left out. */
export interface PromptVariable {
  /** Defaults to the name in sentence case: `customer_name` is "Customer name". */
  label?: string
  description?: string
  placeholder?: string
  /** `select` when `options` are given, `multiline` when the default spans lines, else `text`. */
  type?: "text" | "multiline" | "select"
  options?: PromptVariableOption[]
  /** Defaults to true unless the template gives a default (`{{tone:friendly}}`). */
  required?: boolean
}

export interface PromptTemplateProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "title" | "children"> {
  /** The template, with `{{name}}` and `{{name:default}}` placeholders. */
  template: string
  variables?: Record<string, PromptVariable>
  values?: Record<string, string>
  defaultValues?: Record<string, string>
  onValuesChange?: (values: Record<string, string>) => void
  /** Called with the filled prompt once every required variable has a value. Cmd/Ctrl+Enter runs. */
  onRun?: (prompt: string, values: Record<string, string>) => void
  /** Shows a spinner on Run and locks the form. */
  running?: boolean
  /** Default "Prompt template". */
  title?: React.ReactNode
  description?: React.ReactNode
  /** `split` puts the preview beside the form when there is room. Default `split`. */
  layout?: "split" | "stacked"
  /** Default "Run". */
  runLabel?: string
  /** Mark empty required variables now instead of after the first Run. */
  showErrors?: boolean
  disabled?: boolean
}

function useModKey() {
  const [mac, setMac] = React.useState(true)
  React.useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent))
  }, [])
  return mac ? "⌘" : "Ctrl"
}

interface TemplateVariable {
  name: string
  /** The first default found for this name, if any occurrence has one. */
  defaultValue?: string
  /** How many times the variable appears. */
  count: number
}

/**
 * Prompt template parsing for `{{variable}}` placeholders, shared by the system prompt editor and
 * the prompt template form. Dependency free and safe to run on every keystroke.
 *
 * Syntax:
 *   {{name}}            a variable
 *   {{ name }}          spaces inside the braces are ignored
 *   {{name:default}}    a variable with a default value (everything after the first colon)
 *
 * Names start with a letter or underscore and may contain letters, digits, `_`, `-` and `.`.
 * Anything else inside double braces is left as plain text.
 */

/** One `{{...}}` occurrence or a run of plain text. Offsets are into the source string. */
type TemplateSegment =
  | { type: "text"; text: string; start: number; end: number }
  | {
      type: "variable"
      /** The raw source, for example `{{tone:friendly}}`. */
      text: string
      name: string
      /** The text after the colon, when there is one. An empty default (`{{x:}}`) is `""`. */
      defaultValue?: string
      start: number
      end: number
    }

const VARIABLE = /\{\{\s*([A-Za-z_][\w.-]*)\s*(?::([^}]*))?\}\}/g

/** Split a template into text and variable segments, in order. */
function parseTemplate(source: string): TemplateSegment[] {
  const segments: TemplateSegment[] = []
  let last = 0
  for (const match of source.matchAll(VARIABLE)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    if (start > last) {
      segments.push({ type: "text", text: source.slice(last, start), start: last, end: start })
    }
    segments.push({
      type: "variable",
      text: match[0],
      name: match[1] ?? "",
      ...(match[2] !== undefined ? { defaultValue: match[2].trim() } : {}),
      start,
      end,
    })
    last = end
  }
  if (last < source.length) {
    segments.push({ type: "text", text: source.slice(last), start: last, end: source.length })
  }
  return segments
}

/** Unique variables in order of first appearance. */
function templateVariables(source: string): TemplateVariable[] {
  const byName = new Map<string, TemplateVariable>()
  for (const segment of parseTemplate(source)) {
    if (segment.type !== "variable") continue
    const existing = byName.get(segment.name)
    if (existing) {
      existing.count += 1
      if (existing.defaultValue === undefined && segment.defaultValue !== undefined) {
        existing.defaultValue = segment.defaultValue
      }
    } else {
      byName.set(segment.name, {
        name: segment.name,
        ...(segment.defaultValue !== undefined ? { defaultValue: segment.defaultValue } : {}),
        count: 1,
      })
    }
  }
  return [...byName.values()]
}

/**
 * Fill a template. A variable takes its value, then its inline default, and otherwise stays as
 * `{{name}}` so a missing value is visible instead of silently empty. Pass `missing: ""` to drop
 * missing variables instead.
 */
function fillTemplate(
  source: string,
  values: Record<string, string | undefined>,
  { missing }: { missing?: string } = {},
): string {
  return parseTemplate(source)
    .map((segment) => {
      if (segment.type === "text") return segment.text
      const value = values[segment.name]
      if (value !== undefined && value !== "") return value
      if (segment.defaultValue !== undefined && segment.defaultValue !== "") {
        return segment.defaultValue
      }
      return missing ?? `{{${segment.name}}}`
    })
    .join("")
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/** "Incident ID" reads "incident ID" mid-sentence; acronyms keep their capitals. */
function lowerFirst(text: string) {
  return /^[A-Z]{2}/.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1)
}

/** Turns `customer_name` and `customerName` into "Customer name". */
function humanizeVariable(name: string): string {
  const words = name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_.-]+/g, " ")
    .trim()
    .toLowerCase()
  if (!words) return name
  // Common acronyms keep their capitals: `incident_id` is "Incident ID".
  const fixed = words.replace(/\b(id|url|api|sql|json|pr|ui)\b/g, (w) => w.toUpperCase())
  return fixed.charAt(0).toUpperCase() + fixed.slice(1)
}

/* -------------------------------------------------------------------------------------------------
 * Field
 * -----------------------------------------------------------------------------------------------*/

interface FieldProps {
  id: string
  name: string
  spec: PromptVariable
  defaultValue?: string
  value: string
  error: boolean
  disabled: boolean
  onChange: (value: string) => void
}

function optionValue(option: PromptVariableOption) {
  return typeof option === "string" ? option : option.value
}

function optionLabel(option: PromptVariableOption) {
  return typeof option === "string" ? option : option.label
}

const control = cn(
  "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) w-full min-w-0 px-3 outline-none",
  "placeholder:text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-standard) transition-shadow duration-150",
  "focus-visible:shadow-(--chatcn-shadow-input-focus) disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:shadow-[0_0_0_1px_var(--chatcn-red)] aria-invalid:focus-visible:shadow-[0_0_0_1px_var(--chatcn-red),0_0_0_4px_var(--chatcn-red-bg)]",
  "forced-colors:outline-1 forced-colors:outline-solid",
)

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
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode)

/** Surface shared by popovers and menus: 12 px radius, surface fill, medium shadow. */
const popupSurface = cn(
  "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) outline-none",
  "max-h-(--available-height) max-w-(--available-width)",
  // Shadows vanish in forced colors; keep an edge.
  "forced-colors:outline-1 forced-colors:outline-solid",
)

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Enter: opacity, scale from 0.96 and 4 px of travel away from the trigger, 180 ms ease-(--chatcn-ease-out),
 * growing out of the trigger through `--transform-origin`. Exit: 140 ms to scale 0.98, no travel.
 * Opened or dismissed with the keyboard, Base UI sets `data-instant` and nothing animates.
 * Reduced motion keeps the fade and drops scale and travel.
 * -----------------------------------------------------------------------------------------------*/

const popupMotion = cn(
  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale,translate] duration-180",
  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
  "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1",
  "data-[side=left]:data-[starting-style]:translate-x-1 data-[side=right]:data-[starting-style]:-translate-x-1",
  "data-[side=inline-end]:data-[starting-style]:-translate-x-1 data-[side=inline-start]:data-[starting-style]:translate-x-1",
  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
  "data-[instant]:transition-none",
  "motion-reduce:translate-none! motion-reduce:scale-none!",
)

const selectItem = cn(
  "rounded-(--chatcn-radius-md) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-h-8 cursor-default items-center gap-2 px-2 py-1.5 outline-none select-none",
  "data-[highlighted]:bg-(color:--chatcn-fill-hover) data-[disabled]:opacity-50",
  "pointer-coarse:min-h-11",
)

const iconNode2: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode2)

function VariableField({
  id,
  name,
  spec,
  defaultValue,
  value,
  error,
  disabled,
  onChange,
}: FieldProps) {
  const label = spec.label ?? humanizeVariable(name)
  const required = spec.required ?? defaultValue === undefined
  const type =
    spec.type ??
    (spec.options?.length ? "select" : defaultValue?.includes("\n") ? "multiline" : "text")
  const describedBy = [spec.description ? `${id}-description` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ")
  const placeholder =
    spec.placeholder ?? (defaultValue ? `${defaultValue.split("\n")[0]}` : undefined)

  return (
    <div
      data-slot="prompt-template-field"
      data-variable={name}
      className="flex min-w-0 flex-col gap-1.5"
    >
      <div className="flex min-w-0 items-baseline gap-2">
        <label
          htmlFor={id}
          id={`${id}-label`}
          className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 truncate font-medium"
        >
          {label}
        </label>
        <code className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate font-mono">
          {name}
        </code>
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto shrink-0">
          {required ? null : defaultValue ? "Has default" : "Optional"}
        </span>
      </div>
      {spec.description ? (
        <p
          id={`${id}-description`}
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) -mt-0.5 text-pretty"
        >
          {spec.description}
        </p>
      ) : null}

      {type === "select" ? (
        <Select.Root
          value={value || defaultValue || ""}
          onValueChange={(next) => onChange(typeof next === "string" ? next : "")}
          disabled={disabled}
          items={(spec.options ?? []).map((o) => ({
            value: optionValue(o),
            label: optionLabel(o),
          }))}
        >
          <Select.Trigger
            id={id}
            aria-labelledby={`${id}-label`}
            aria-describedby={describedBy || undefined}
            aria-invalid={error || undefined}
            className={cn(
              control,
              "flex h-9 cursor-default items-center justify-between gap-2 text-start pointer-coarse:h-11",
              "data-[placeholder]:text-(color:--chatcn-fg-subtle)",
            )}
          >
            <Select.Value placeholder="Choose one…" className="min-w-0 truncate" />
            <Select.Icon className="text-(color:--chatcn-fg-subtle) shrink-0">
              <ChevronDownIcon aria-hidden="true" className="size-4" />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner
              sideOffset={6}
              alignItemWithTrigger={false}
              className="z-50 outline-none"
            >
              <Select.Popup
                className={cn(
                  popupSurface,
                  popupMotion,
                  "chatcn-scroll max-h-72 min-w-(--anchor-width) overflow-y-auto p-1",
                )}
              >
                <Select.List>
                  {(spec.options ?? []).map((option) => (
                    <Select.Item
                      key={optionValue(option)}
                      value={optionValue(option)}
                      className={selectItem}
                    >
                      <Select.ItemText className="min-w-0 flex-1 truncate">
                        {optionLabel(option)}
                      </Select.ItemText>
                      <Select.ItemIndicator className="text-(color:--chatcn-fg) grid size-4 shrink-0 place-items-center">
                        <CheckIcon aria-hidden="true" className="size-4" />
                      </Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.List>
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
      ) : type === "multiline" ? (
        <textarea
          id={id}
          value={value}
          rows={3}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={error || undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            control,
            "chatcn-scroll block [field-sizing:content] max-h-56 min-h-20 resize-none py-2 leading-5",
          )}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={error || undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy || undefined}
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
          className={cn(control, "h-9 pointer-coarse:h-11")}
        />
      )}

      {error ? (
        <p id={`${id}-error`} className="text-[0.75rem]/[1rem] text-(color:--chatcn-red)">
          Fill in {lowerFirst(label)} to run.
        </p>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Preview
 * -----------------------------------------------------------------------------------------------*/

function Preview({
  template,
  values,
  required,
  attempted,
  onFocusField,
}: {
  template: string
  values: Record<string, string>
  required: Set<string>
  attempted: boolean
  onFocusField: (name: string) => void
}) {
  return (
    <div
      data-slot="prompt-template-preview"
      className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) leading-6 break-words whitespace-pre-wrap"
    >
      {parseTemplate(template).map((segment) => {
        if (segment.type === "text")
          return <React.Fragment key={segment.start}>{segment.text}</React.Fragment>
        const value = values[segment.name]
        if (value) {
          return (
            <mark
              key={segment.start}
              data-fill="value"
              className="bg-(color:--chatcn-blue-bg) text-(color:--chatcn-fg) rounded-[3px] [box-decoration-break:clone] shadow-[0_0_0_2px_var(--chatcn-blue-bg)]"
            >
              {value}
            </mark>
          )
        }
        if (segment.defaultValue) {
          return (
            <mark
              key={segment.start}
              data-fill="default"
              title={`Default for ${segment.name}`}
              className="text-(color:--chatcn-fg) decoration-(color:--chatcn-blue) bg-transparent underline decoration-dotted decoration-1 underline-offset-4"
            >
              {segment.defaultValue}
            </mark>
          )
        }
        const isError = attempted && required.has(segment.name)
        return (
          <button
            key={segment.start}
            type="button"
            data-fill="missing"
            onClick={() => onFocusField(segment.name)}
            aria-label={`${segment.name} is missing. Fill it in`}
            className={cn(
              "chatcn-focus text-[0.8125rem]/[1.25rem] rounded-[3px] px-1 font-mono whitespace-nowrap",
              "ease-(--chatcn-ease-standard) shadow-[inset_0_0_0_1px_var(--tw-ring-color)] transition-colors duration-150",
              isError
                ? "bg-(color:--chatcn-red-bg) text-(color:--chatcn-red) [--tw-ring-color:var(--chatcn-red-border)]"
                : "bg-(color:--chatcn-amber-bg) text-(color:--chatcn-amber) [--tw-ring-color:var(--chatcn-amber-border)]",
            )}
          >
            {`{{${segment.name}}}`}
          </button>
        )
      })}
    </div>
  )
}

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

const iconNode4: IconNode = [
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode4)

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) inline-flex h-5 min-w-5 items-center justify-center px-1 font-sans tabular-nums shadow-[inset_0_-1px_0_var(--chatcn-alpha-300)]",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * PromptTemplate
 * -----------------------------------------------------------------------------------------------*/

/**
 * Fill a prompt template. Each `{{name}}` becomes a field (text, multiline, or a select when
 * options are given) and a live preview shows filled values tinted, defaults underlined and
 * missing ones marked; clicking a missing one jumps to its field. Run checks required variables
 * first and focuses the first one that is empty.
 */
export function PromptTemplate({
  template,
  variables: specs = {},
  values: valuesProp,
  defaultValues = {},
  onValuesChange,
  onRun,
  running = false,
  title = "Prompt template",
  description,
  layout = "split",
  runLabel = "Run",
  showErrors = false,
  disabled = false,
  className,
  id: idProp,
  ...props
}: PromptTemplateProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const [valuesState, setValuesState] = React.useState(defaultValues)
  const values = valuesProp ?? valuesState
  const [attemptedState, setAttempted] = React.useState(false)
  const attempted = attemptedState || showErrors
  const mod = useModKey()

  const vars = React.useMemo(() => templateVariables(template), [template])
  const required = React.useMemo(
    () =>
      new Set(
        vars
          .filter((v) => specs[v.name]?.required ?? v.defaultValue === undefined)
          .map((v) => v.name),
      ),
    [vars, specs],
  )
  const missing = vars.filter((v) => required.has(v.name) && !values[v.name]?.trim())
  const filled = vars.filter((v) => values[v.name]?.trim()).length
  const result = fillTemplate(template, values)
  const locked = disabled || running

  const setValue = (name: string, value: string) => {
    const next = { ...values, [name]: value }
    if (valuesProp === undefined) setValuesState(next)
    onValuesChange?.(next)
  }

  const fieldId = (name: string) => `${id}-var-${name}`
  const focusField = (name: string) => {
    document.getElementById(fieldId(name))?.focus()
  }

  const run = () => {
    if (locked || !onRun) return
    if (missing.length > 0) {
      setAttempted(true)
      const first = missing[0]
      if (first) focusField(first.name)
      return
    }
    setAttempted(false)
    onRun(result, values)
  }

  const statusText =
    vars.length === 0
      ? "No variables"
      : attempted && missing.length > 0
        ? `Fill in ${missing.length === 1 ? `${lowerFirst(specs[missing[0]?.name ?? ""]?.label ?? humanizeVariable(missing[0]?.name ?? ""))}` : `${missing.length} required variables`} to run.`
        : `${filled} of ${vars.length} filled`

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Cmd/Ctrl+Enter bubbles up from the fields inside
    <div
      data-slot="prompt-template"
      data-layout={layout}
      data-running={running ? "" : undefined}
      onKeyDown={(event) => {
        if (
          (event.metaKey || event.ctrlKey) &&
          event.key === "Enter" &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault()
          run()
        }
      }}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-(color:--chatcn-fg) @container flex min-w-0 flex-col overflow-hidden",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <div className="border-(color:--chatcn-border)/70 flex min-h-11 shrink-0 flex-col justify-center gap-0.5 border-b px-4 py-2.5">
        <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] truncate font-medium">{title}</h3>
        {description ? (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{description}</p>
        ) : null}
      </div>

      <div
        className={cn(
          "grid min-h-0 grid-cols-1",
          layout === "split" && "@2xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
        )}
      >
        <form
          aria-label="Variables"
          onSubmit={(event) => {
            event.preventDefault()
            run()
          }}
          className="flex min-w-0 flex-col gap-4 p-4"
        >
          {vars.length === 0 ? (
            <div className="flex flex-col gap-1 py-4">
              <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] font-medium">Nothing to fill in</p>
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                Add a placeholder like <code className="font-mono">{"{{customer_name}}"}</code> to
                the template and it shows up here as a field.
              </p>
            </div>
          ) : (
            vars.map((v) => (
              <VariableField
                key={v.name}
                id={fieldId(v.name)}
                name={v.name}
                spec={specs[v.name] ?? {}}
                defaultValue={v.defaultValue}
                value={values[v.name] ?? ""}
                error={attempted && required.has(v.name) && !values[v.name]?.trim()}
                disabled={locked}
                onChange={(value) => setValue(v.name, value)}
              />
            ))
          )}
          {/* Enter in a text field runs, like any form. */}
          <button type="submit" hidden tabIndex={-1} aria-hidden="true" />
        </form>

        <section
          aria-label="Preview"
          className={cn(
            "bg-(color:--chatcn-bg-subtle) border-(color:--chatcn-border)/70 flex min-w-0 flex-col gap-2 border-t p-4",
            layout === "split" && "@2xl:border-s @2xl:border-t-0",
          )}
        >
          <div className="flex h-5 items-center justify-between gap-2">
            <h4 className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-medium">Preview</h4>
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">
              <span dir="ltr">{result.length.toLocaleString()} characters</span>
            </span>
          </div>
          <div className="chatcn-scroll -mx-1 max-h-[28rem] overflow-y-auto px-1">
            <Preview
              template={template}
              values={values}
              required={required}
              attempted={attempted}
              onFocusField={focusField}
            />
          </div>
        </section>
      </div>

      <div className="border-(color:--chatcn-border)/70 flex min-h-12 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-t py-2 ps-4 pe-2">
        <p
          aria-live="polite"
          className={cn(
            "text-[0.8125rem]/[1.25rem] min-w-0 flex-1 tabular-nums",
            attempted && missing.length > 0 ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
          )}
        >
          <span dir="ltr">{running ? "Running" : statusText}</span>
        </p>
        <span className="flex shrink-0 items-center gap-1">
          <CopyButton
            value={() => result}
            label="Copy prompt"
            size="sm"
            disabled={template === ""}
            className="pointer-coarse:h-11"
          >
            Copy
          </CopyButton>
          {onRun ? (
            <Button
              size="sm"
              variant="solid"
              disabled={locked}
              onClick={run}
              aria-keyshortcuts="Meta+Enter Control+Enter"
              className="min-w-[4.5rem] pe-1.5 pointer-coarse:h-11"
            >
              {running ? <Spinner /> : <PlayIcon />}
              {runLabel}
              <Kbd
                dir="ltr"
                className="bg-(color:--chatcn-primary-fg)/15 text-(color:--chatcn-primary-fg)/70 h-4 min-w-4 shadow-none"
              >
                {mod === "Ctrl" ? "Ctrl ↵" : "⌘↵"}
              </Kbd>
            </Button>
          ) : null}
        </span>
      </div>
    </div>
  )
}

export default PromptTemplate
