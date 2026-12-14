"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-model-parameters")) {
  const style = document.createElement("style")
  style.id = "chatcn-model-parameters"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ModelParameterKey =
  | "temperature"
  | "topP"
  | "maxTokens"
  | "frequencyPenalty"
  | "presencePenalty"

export interface ModelParameterSpec {
  label: string
  /** Shown in the help tooltip. */
  help: string
  min: number
  max: number
  step: number
  /** `log` spreads a wide range (1 to 128 000 tokens) evenly along the slider. */
  scale?: "linear" | "log"
  /** Shown after the value for screen readers, for example "tokens". */
  unit?: string
  /** The model ignores this parameter. */
  disabled?: boolean
  /** Why, for example "Fixed at 1 for reasoning models". */
  disabledReason?: string
}

const specs: Record<ModelParameterKey, ModelParameterSpec> = {
  temperature: {
    label: "Temperature",
    help: "Randomness. Lower is focused and repeatable, higher is varied. Change this or top P, not both.",
    min: 0,
    max: 2,
    step: 0.01,
  },
  topP: {
    label: "Top P",
    help: "Samples only from the most likely tokens whose probabilities add up to P. At 1 every token is considered.",
    min: 0,
    max: 1,
    step: 0.01,
  },
  maxTokens: {
    label: "Max output tokens",
    help: "Hard cap on the reply length. A reply that reaches it stops mid-sentence.",
    min: 1,
    max: 128000,
    step: 1,
    scale: "log",
    unit: "tokens",
  },
  frequencyPenalty: {
    label: "Frequency penalty",
    help: "Discourages repeating the same words, more strongly the more often they have appeared.",
    min: -2,
    max: 2,
    step: 0.01,
  },
  presencePenalty: {
    label: "Presence penalty",
    help: "Nudges toward new topics by penalizing any word that has already appeared once.",
    min: -2,
    max: 2,
    step: 0.01,
  },
}

export type ModelParameterField = ModelParameterKey | "stop"

const allFields: ModelParameterField[] = [
  "temperature",
  "topP",
  "maxTokens",
  "frequencyPenalty",
  "presencePenalty",
  "stop",
]

export interface ModelParametersValue {
  temperature: number
  topP: number
  maxTokens: number
  frequencyPenalty: number
  presencePenalty: number
  stop: string[]
}

export interface ModelParametersPreset {
  id: string
  label: string
  /** One line in the tooltip: what the preset is for. */
  description?: string
  /** The values it sets. Anything it leaves out keeps its current value. */
  values: Partial<ModelParametersValue>
}

const defaultPresets: ModelParametersPreset[] = [
  {
    id: "precise",
    label: "Precise",
    description: "Low temperature for extraction, code and evals.",
    values: { temperature: 0.2, topP: 1, frequencyPenalty: 0, presencePenalty: 0 },
  },
  {
    id: "balanced",
    label: "Balanced",
    description: "A good start for chat and writing.",
    values: { temperature: 0.7, topP: 1, frequencyPenalty: 0, presencePenalty: 0 },
  },
  {
    id: "creative",
    label: "Creative",
    description: "Varied wording for brainstorming and fiction.",
    values: { temperature: 1.2, topP: 0.95, frequencyPenalty: 0.2, presencePenalty: 0.4 },
  },
]

export interface ModelParametersProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  value?: Partial<ModelParametersValue>
  defaultValue?: Partial<ModelParametersValue>
  onValueChange?: (value: ModelParametersValue) => void
  /** What Reset goes back to, and what the modified dot compares against. */
  defaults?: Partial<ModelParametersValue>
  /** Which controls to show, in order. Default: all six. */
  parameters?: ModelParameterField[]
  /** Per-parameter overrides: range, step, label, help, or `disabled` with a reason. */
  config?: Partial<Record<ModelParameterKey, Partial<ModelParameterSpec>>>
  /** Pass `false` to hide the preset row. */
  presets?: ModelParametersPreset[] | false
  /** Most providers accept four. Default 4. */
  maxStopSequences?: number
  /** `compact` puts label, slider and value on one 32 px row, for side panels. */
  density?: "comfortable" | "compact"
  disabled?: boolean
}

const defaultValues: ModelParametersValue = {
  temperature: 1,
  topP: 1,
  maxTokens: 4096,
  frequencyPenalty: 0,
  presencePenalty: 0,
  stop: [],
}

function sameStops(a: string[], b: string[]) {
  return a.length === b.length && a.every((s, i) => s === b[i])
}

function same(a: number, b: number) {
  return Math.abs(a - b) < 1e-9
}

function matchesPreset(value: ModelParametersValue, preset: ModelParametersPreset) {
  return Object.entries(preset.values).every(([key, v]) =>
    key === "stop"
      ? sameStops(value.stop, v as string[])
      : same(value[key as ModelParameterKey], v as number),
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
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M9.34 9.04a2.75 2.75 0 1 1 4.04 3.09L12 13.5"}],
  ["path", {"d":"M12 16.75h.01"}],
]

const CircleHelpIcon: Icon = /* @__PURE__ */ createIcon("circle-help", iconNode2)

/* -------------------------------------------------------------------------------------------------
 * Label row parts
 * -----------------------------------------------------------------------------------------------*/

function HelpTip({ label, help }: { label: string; help: string }) {
  return (
    <Tooltip content={<span className="block max-w-60 font-normal text-pretty">{help}</span>}>
      <button
        type="button"
        aria-label={`About ${label.toLowerCase()}`}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-faint) hover:text-(color:--chatcn-fg-muted) -my-0.5 grid size-6 shrink-0 place-items-center",
          "ease-(--chatcn-ease-standard) transition-colors duration-150",
          "pointer-coarse:m-0 pointer-coarse:size-8",
        )}
      >
        <CircleHelpIcon aria-hidden="true" className="size-3.5" />
      </button>
    </Tooltip>
  )
}

/** Shows only while the value differs from its default. Clicking it resets that one value. */
function ModifiedDot({
  label,
  defaultText,
  onReset,
  disabled,
}: {
  label: string
  defaultText: string
  onReset: () => void
  disabled?: boolean
}) {
  return (
    <Tooltip content={`Modified. Reset to ${defaultText}`}>
      <button
        type="button"
        data-slot="model-parameter-modified"
        aria-label={`${label} modified. Reset to ${defaultText}`}
        disabled={disabled}
        onClick={onReset}
        className="chatcn-focus rounded-(--chatcn-radius-xs) group/dot -my-0.5 grid size-6 shrink-0 place-items-center pointer-coarse:m-0 pointer-coarse:size-8"
      >
        <span
          aria-hidden="true"
          className="bg-(color:--chatcn-fg) group-hover/dot:bg-(color:--chatcn-fg-muted) size-1.5 rounded-full forced-colors:bg-[CanvasText]"
        />
      </button>
    </Tooltip>
  )
}

/** Shows invisible characters in stop sequences: newline as `\n`, tab as `\t`, space as `␣`. */
function displayStop(stop: string) {
  if (stop.trim() === "") return stop.replace(/ /g, "␣").replace(/\n/g, "\\n").replace(/\t/g, "\\t")
  return stop.replace(/\n/g, "\\n").replace(/\t/g, "\\t")
}

/** The reverse, for typed input: `\n` becomes a newline. */
function parseStop(text: string) {
  return text.replace(/\\n/g, "\n").replace(/\\t/g, "\t")
}

const iconNode3: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Stop sequences
 * -----------------------------------------------------------------------------------------------*/

function StopSequences({
  id,
  labelId,
  value,
  max,
  disabled,
  onChange,
}: {
  id: string
  labelId: string
  value: string[]
  max: number
  disabled?: boolean
  onChange: (value: string[]) => void
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [draft, setDraft] = React.useState("")
  const [notice, setNotice] = React.useState<string | null>(null)
  const full = value.length >= max

  const add = () => {
    const stop = parseStop(draft)
    if (stop === "") return
    if (value.includes(stop)) {
      setNotice(`${displayStop(stop)} is already a stop sequence.`)
      return
    }
    if (full) {
      setNotice(`Up to ${max} sequences. Remove one to add another.`)
      return
    }
    onChange([...value, stop])
    setDraft("")
    setNotice(null)
  }

  const removeAt = (index: number) => {
    onChange(value.filter((_, i) => i !== index))
    setNotice(null)
    inputRef.current?.focus()
  }

  return (
    <div className="flex flex-col gap-1.5">
      {/* biome-ignore lint/a11y/noStaticElementInteractions: clicking the frame focuses its input */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the input inside handles the keyboard */}
      <div
        data-slot="model-parameter-stop"
        data-disabled={disabled ? "" : undefined}
        onClick={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus()
        }}
        className={cn(
          "group/stops rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) flex min-h-9 cursor-text flex-wrap items-center gap-1 p-1.5",
          "focus-within:shadow-(--chatcn-shadow-input-focus) ease-(--chatcn-ease-standard) transition-shadow duration-150",
          // Disabled sinks the field and steps the chips down the gray ramp: no fade on text.
          "data-[disabled]:bg-(color:--chatcn-bg-subtle) data-[disabled]:pointer-events-none",
          "forced-colors:outline-1 forced-colors:outline-solid",
        )}
      >
        {value.length > 0 ? (
          <ul aria-labelledby={labelId} className="contents">
            {value.map((stop, index) => (
              <li
                key={stop}
                className="rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-[0.75rem]/[1rem] text-(color:--chatcn-fg) group-data-[disabled]/stops:text-(color:--chatcn-fg-muted) inline-flex h-6 max-w-full min-w-0 items-center gap-0.5 ps-1.5 font-mono"
              >
                <span dir="ltr" className="truncate whitespace-pre">
                  {displayStop(stop)}
                </span>
                <button
                  type="button"
                  aria-label={`Remove stop sequence ${displayStop(stop)}`}
                  disabled={disabled}
                  onClick={() => removeAt(index)}
                  className={cn(
                    "chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover) grid size-6 shrink-0 place-items-center",
                    "ease-(--chatcn-ease-standard) transition-colors duration-150",
                  )}
                >
                  <XIcon aria-hidden="true" className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={draft}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={`${id}-notice`}
          placeholder={
            value.length === 0
              ? "Type a sequence, like ###, then Enter…"
              : full
                ? ""
                : "Add another…"
          }
          onChange={(event) => {
            setDraft(event.target.value)
            if (notice) setNotice(null)
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === "Enter") {
              event.preventDefault()
              add()
            } else if (event.key === "Backspace" && draft === "" && value.length > 0) {
              event.preventDefault()
              onChange(value.slice(0, -1))
            }
          }}
          className={cn(
            "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) h-6 min-w-24 flex-1 bg-transparent px-1 font-mono outline-none",
            "placeholder:text-(color:--chatcn-fg-subtle) placeholder:font-sans",
          )}
        />
      </div>
      <p
        id={`${id}-notice`}
        aria-live="polite"
        className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) empty:hidden"
      >
        {notice}
      </p>
    </div>
  )
}

function decimals(step: number) {
  const text = String(step)
  const dot = text.indexOf(".")
  return dot === -1 ? 0 : text.length - dot - 1
}

function formatValue(value: number, spec: ModelParameterSpec) {
  const d = decimals(spec.step)
  return d === 0 ? Math.round(value).toLocaleString() : value.toFixed(d)
}

/* -------------------------------------------------------------------------------------------------
 * Slider
 *
 * A native range input carries the semantics, keyboard, touch and right-to-left behavior; the
 * visible track and thumb are drawn on top of it with matching geometry (a 16 px thumb whose center
 * travels from 8 px to the width minus 8 px). Dragging never animates.
 * -----------------------------------------------------------------------------------------------*/

interface SliderProps {
  value: number
  defaultMark: number
  spec: ModelParameterSpec
  labelId: string
  disabled?: boolean
  onChange: (value: number) => void
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const LOG_STEPS = 1000

function toPosition(value: number, spec: ModelParameterSpec) {
  if (spec.scale === "log") {
    const min = Math.max(spec.min, 1)
    return (Math.log(Math.max(value, min) / min) / Math.log(spec.max / min)) * LOG_STEPS
  }
  return value
}

function ratio(value: number, spec: ModelParameterSpec) {
  const lo = spec.scale === "log" ? 0 : spec.min
  const hi = spec.scale === "log" ? LOG_STEPS : spec.max
  return Math.min(1, Math.max(0, (toPosition(value, spec) - lo) / (hi - lo)))
}

function clamp(value: number, spec: ModelParameterSpec) {
  const d = decimals(spec.step)
  const snapped = Math.round(value / spec.step) * spec.step
  return Number(Math.min(spec.max, Math.max(spec.min, snapped)).toFixed(d))
}

/** Rounds log-scale slider values to numbers people type, and keeps 4096 reachable. */
function niceRound(value: number) {
  const unit = value < 128 ? 1 : value < 1024 ? 8 : value < 8192 ? 64 : 256
  return Math.round(value / unit) * unit
}

function fromPosition(position: number, spec: ModelParameterSpec) {
  if (spec.scale === "log") {
    const min = Math.max(spec.min, 1)
    return clamp(niceRound(min * (spec.max / min) ** (position / LOG_STEPS)), spec)
  }
  return clamp(position, spec)
}

function ParameterSlider({ value, defaultMark, spec, labelId, disabled, onChange }: SliderProps) {
  const log = spec.scale === "log"
  const r = ratio(value, spec)
  const markRatio = ratio(defaultMark, spec)
  // Ranges that cross zero (penalties) fill from zero to the thumb, not from the minimum.
  const origin = spec.scale !== "log" && spec.min < 0 && spec.max > 0 ? ratio(0, spec) : 0
  const lo = Math.min(origin, r)
  const hi = Math.max(origin, r)
  const valueText = `${formatValue(value, spec)}${spec.unit ? ` ${spec.unit}` : ""}`
  return (
    <div
      data-slot="model-parameter-slider"
      className={cn(
        "relative flex h-5 min-w-0 items-center pointer-coarse:h-11",
        disabled && "opacity-50",
      )}
    >
      <input
        type="range"
        min={log ? 0 : spec.min}
        max={log ? LOG_STEPS : spec.max}
        step={log ? 1 : spec.step}
        value={toPosition(value, spec)}
        disabled={disabled}
        aria-labelledby={labelId}
        aria-valuetext={valueText}
        onChange={(event) => onChange(fromPosition(Number(event.target.value), spec))}
        className={cn(
          "peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0",
          "[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none",
          "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:border-0",
          "disabled:cursor-not-allowed",
        )}
      />
      <span aria-hidden="true" className="bg-(color:--chatcn-fill-active) relative h-1 w-full rounded-full">
        <span
          className="bg-(color:--chatcn-accent) absolute inset-y-0 rounded-full"
          style={
            origin === 0
              ? { insetInlineStart: 0, width: `calc(8px + (100% - 16px) * ${r})` }
              : {
                  insetInlineStart: `calc(8px + (100% - 16px) * ${lo})`,
                  width: `calc((100% - 16px) * ${hi - lo})`,
                }
          }
        />
        {/* The default, so a change is visible against it. */}
        <span
          className="bg-(color:--chatcn-fg-faint) absolute -top-1 h-3 w-px rounded-full"
          style={{ insetInlineStart: `calc(8px + (100% - 16px) * ${markRatio})` }}
        />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) dark:bg-(color:--chatcn-fg) pointer-events-none absolute size-4 rounded-full",
          "peer-focus-visible:outline-(color:--chatcn-accent) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2",
          "forced-colors:outline-1 forced-colors:outline-solid",
        )}
        style={{ insetInlineStart: `calc((100% - 16px) * ${r})` }}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Number entry
 * -----------------------------------------------------------------------------------------------*/

interface NumberEntryProps {
  id: string
  value: number
  spec: ModelParameterSpec
  disabled?: boolean
  onChange: (value: number) => void
  className?: string
}

function parseValue(text: string, spec: ModelParameterSpec): number | null {
  const cleaned =
    decimals(spec.step) === 0
      ? text.replace(/[^\d-]/g, "")
      : text.replace(/\s/g, "").replace(",", ".")
  if (cleaned === "" || cleaned === "-") return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? clamp(n, spec) : null
}

/**
 * Type a value directly. Enter or blur commits, Escape reverts, the arrow keys step (Shift for
 * ten steps). Out-of-range values clamp to the nearest limit.
 */
function NumberEntry({ id, value, spec, disabled, onChange, className }: NumberEntryProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const shown = draft ?? formatValue(value, spec)

  const commit = () => {
    if (draft === null) return
    const next = parseValue(draft, spec)
    if (next !== null && !same(next, value)) onChange(next)
    setDraft(null)
  }

  const nudge = (direction: 1 | -1, big: boolean) => {
    const base = parseValue(shown, spec) ?? value
    let step = spec.step * (big ? 10 : 1)
    // Token counts step in useful amounts, not single tokens.
    if (spec.scale === "log") step = big ? 1024 : base < 1024 ? 64 : 256
    const next = clamp(base + direction * step, spec)
    setDraft(null)
    if (!same(next, value)) onChange(next)
  }

  return (
    <input
      id={id}
      type="text"
      inputMode={decimals(spec.step) === 0 ? "numeric" : "decimal"}
      autoComplete="off"
      spellCheck={false}
      disabled={disabled}
      value={shown}
      onChange={(event) => setDraft(event.target.value)}
      onFocus={(event) => event.currentTarget.select()}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === "Enter") {
          event.preventDefault()
          commit()
        } else if (event.key === "Escape" && draft !== null) {
          event.preventDefault()
          event.stopPropagation()
          setDraft(null)
        } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault()
          nudge(event.key === "ArrowUp" ? 1 : -1, event.shiftKey)
        }
      }}
      className={cn(
        "rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) h-7 w-[4.5rem] min-w-0 shrink-0 bg-transparent px-2 text-end tabular-nums outline-none",
        "shadow-[inset_0_0_0_1px_transparent] hover:shadow-[inset_0_0_0_1px_var(--chatcn-border)]",
        "focus:bg-(color:--chatcn-card) focus:shadow-(--chatcn-shadow-input-focus)",
        "ease-(--chatcn-ease-standard) transition-[box-shadow,background-color] duration-150",
        "disabled:pointer-events-none disabled:opacity-50",
        "pointer-coarse:h-11",
        className,
      )}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * ModelParameters
 * -----------------------------------------------------------------------------------------------*/

/**
 * Sampling controls for a prompt playground: sliders with direct numeric entry, presets that set
 * several values at once, a modified dot on anything that differs from its default (click it to
 * reset that value), help in a tooltip and a chip input for stop sequences.
 */
export function ModelParameters({
  value: valueProp,
  defaultValue,
  onValueChange,
  defaults: defaultsProp,
  parameters = allFields,
  config,
  presets = defaultPresets,
  maxStopSequences = 4,
  density = "comfortable",
  disabled = false,
  className,
  ...props
}: ModelParametersProps) {
  const id = React.useId()
  const defaults = React.useMemo(() => ({ ...defaultValues, ...defaultsProp }), [defaultsProp])
  const [valueState, setValueState] = React.useState<ModelParametersValue>(() => ({
    ...defaults,
    ...defaultValue,
  }))
  const value: ModelParametersValue = valueProp ? { ...defaults, ...valueProp } : valueState
  const valueRef = React.useRef(value)
  valueRef.current = value

  const set = (next: ModelParametersValue) => {
    if (!valueProp) setValueState(next)
    onValueChange?.(next)
  }
  const patch = (changes: Partial<ModelParametersValue>) => set({ ...valueRef.current, ...changes })

  const spec = (key: ModelParameterKey): ModelParameterSpec => ({ ...specs[key], ...config?.[key] })
  const isModified = (field: ModelParameterField) =>
    field === "stop" ? !sameStops(value.stop, defaults.stop) : !same(value[field], defaults[field])
  const anyModified = parameters.some(isModified)
  const compact = density === "compact"

  return (
    <div
      data-slot="model-parameters"
      data-density={density}
      className={cn("text-(color:--chatcn-fg) flex min-w-0 flex-col", className)}
      {...props}
    >
      {presets !== false || anyModified ? (
        <div
          data-slot="model-parameters-header"
          className={cn("flex items-center gap-2", compact ? "pb-2" : "pb-3")}
        >
          {presets !== false && presets.length > 0 ? (
            // biome-ignore lint/a11y/useSemanticElements: a toolbar of toggle buttons, not a fieldset
            <div
              role="group"
              aria-label="Presets"
              className="rounded-(--chatcn-radius-md) bg-(color:--chatcn-fill) flex min-w-0 items-center gap-0.5 p-0.5"
            >
              {presets.map((preset) => {
                const active = matchesPreset(value, preset)
                const button = (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => patch(preset.values)}
                    className={cn(
                      "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) h-6 min-w-0 truncate px-2.5 font-medium select-none",
                      "hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150",
                      "aria-pressed:bg-(color:--chatcn-card) aria-pressed:text-(color:--chatcn-fg) aria-pressed:shadow-(--chatcn-shadow-xs) dark:aria-pressed:bg-(color:--chatcn-fill-active)",
                      "disabled:pointer-events-none disabled:opacity-50",
                      "pointer-coarse:h-10",
                      "forced-colors:aria-pressed:outline-1 forced-colors:aria-pressed:outline-solid",
                    )}
                  >
                    {preset.label}
                  </button>
                )
                return preset.description ? (
                  <Tooltip key={preset.id} content={preset.description} side="bottom">
                    {button}
                  </Tooltip>
                ) : (
                  button
                )
              })}
            </div>
          ) : null}
          <span className="flex-1" />
          <Button
            size="sm"
            disabled={disabled || !anyModified}
            onClick={() => {
              const next = { ...valueRef.current }
              for (const field of parameters) {
                if (field === "stop") next.stop = defaults.stop
                else next[field] = defaults[field]
              }
              set(next)
            }}
            className="-me-1 pointer-coarse:h-11"
          >
            <RotateCcwIcon />
            Reset
          </Button>
        </div>
      ) : null}

      {/* Compact rows share one grid through subgrid, so every slider starts at the same x. */}
      <div
        className={cn(
          compact
            ? "grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 gap-y-1"
            : "flex flex-col gap-4",
        )}
      >
        {parameters.map((field) => {
          const labelId = `${id}-${field}-label`
          const inputId = `${id}-${field}`
          const modified = isModified(field)

          if (field === "stop") {
            return (
              <div
                key={field}
                data-slot="model-parameter"
                data-parameter="stop"
                className={cn("flex flex-col gap-1.5 pt-1", compact && "col-span-3")}
              >
                <div className="flex h-7 items-center gap-0.5">
                  <label
                    id={labelId}
                    htmlFor={inputId}
                    className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) me-0.5 truncate font-medium"
                  >
                    Stop sequences
                  </label>
                  <HelpTip
                    label="Stop sequences"
                    help={`Generation stops before any of these strings. Up to ${maxStopSequences}. Type \\n for a newline.`}
                  />
                  {modified ? (
                    <ModifiedDot
                      label="Stop sequences"
                      defaultText={
                        defaults.stop.length ? defaults.stop.map(displayStop).join(", ") : "none"
                      }
                      disabled={disabled}
                      onReset={() => patch({ stop: defaults.stop })}
                    />
                  ) : null}
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto tabular-nums">
                    {value.stop.length}/{maxStopSequences}
                  </span>
                </div>
                <StopSequences
                  id={inputId}
                  labelId={labelId}
                  value={value.stop}
                  max={maxStopSequences}
                  disabled={disabled}
                  onChange={(stop) => patch({ stop })}
                />
              </div>
            )
          }

          const s = spec(field)
          const rowDisabled = disabled || s.disabled
          const labelParts = (
            <>
              <label
                id={labelId}
                htmlFor={inputId}
                className={cn(
                  "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) me-0.5 min-w-0 truncate font-medium",
                  s.disabled && "text-(color:--chatcn-fg-subtle)",
                )}
              >
                {s.label}
              </label>
              <HelpTip label={s.label} help={s.help} />
              {modified && !s.disabled ? (
                <ModifiedDot
                  label={s.label}
                  defaultText={formatValue(defaults[field], s)}
                  disabled={disabled}
                  onReset={() => patch({ [field]: defaults[field] })}
                />
              ) : null}
            </>
          )
          const slider = (
            <ParameterSlider
              value={value[field]}
              defaultMark={defaults[field]}
              spec={s}
              labelId={labelId}
              disabled={rowDisabled}
              onChange={(next) => patch({ [field]: next })}
            />
          )
          const entry = (
            <NumberEntry
              id={inputId}
              value={value[field]}
              spec={s}
              disabled={rowDisabled}
              onChange={(next) => patch({ [field]: next })}
              className="-me-2"
            />
          )
          const reason =
            s.disabled && s.disabledReason ? (
              <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">{s.disabledReason}</p>
            ) : null

          return compact ? (
            <div
              key={field}
              data-slot="model-parameter"
              data-parameter={field}
              data-modified={modified ? "" : undefined}
              className="col-span-3 grid grid-cols-subgrid"
            >
              <div className="col-span-3 grid min-h-8 grid-cols-subgrid items-center">
                <div className="flex min-w-0 items-center gap-0.5">{labelParts}</div>
                {slider}
                {entry}
              </div>
              {reason ? <div className="col-span-3 pb-1">{reason}</div> : null}
            </div>
          ) : (
            <div
              key={field}
              data-slot="model-parameter"
              data-parameter={field}
              data-modified={modified ? "" : undefined}
              className="flex flex-col gap-1.5"
            >
              <div className="flex h-7 min-w-0 items-center gap-0.5">
                {labelParts}
                <span className="flex-1" />
                {entry}
              </div>
              {slider}
              {reason}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export { defaultPresets as modelParameterPresets }

export { defaultValues as modelParameterDefaults }

export { specs as modelParameterSpecs }

export default ModelParameters
