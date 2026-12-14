"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-aspect-ratio-picker")) {
  const style = document.createElement("style")
  style.id = "chatcn-aspect-ratio-picker"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/**
 * A rectangle at the real ratio inside a square box: the ratio you see before you read it.
 * 1.5 px stroke, like the icon set.
 */
export function RatioGlyph({
  ratio,
  box = 16,
  dashed,
  className,
}: {
  ratio: number
  box?: number
  dashed?: boolean
  className?: string
}) {
  const inner = box - 3
  const min = box * 0.28
  const w = ratio >= 1 ? inner : Math.max(min, inner * ratio)
  const h = ratio >= 1 ? Math.max(min, inner / ratio) : inner
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${box} ${box}`}
      width={box}
      height={box}
      data-slot="ratio-glyph"
      className={cn("shrink-0", className)}
    >
      <rect
        x={(box - w) / 2}
        y={(box - h) / 2}
        width={w}
        height={h}
        rx={box / 10}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeDasharray={dashed ? "2 2" : undefined}
        strokeLinecap="round"
      />
    </svg>
  )
}

/** `"16:9"` to `{ width: 16, height: 9 }`, or undefined when it cannot be read. */
export function parseAspectRatio(value: string | undefined) {
  if (!value) return undefined
  const [w, h] = value.split(":").map(Number)
  return w && h && w > 0 && h > 0 ? { width: w, height: h, ratio: w / h } : undefined
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface AspectRatioOption {
  /** `"W:H"`, for example `"16:9"`. */
  value: string
  /** Defaults to the value. */
  label?: string
  /** A word for screen readers and the popover, for example "Widescreen". */
  name?: string
  disabled?: boolean
}

const DEFAULT_OPTIONS: AspectRatioOption[] = [
  { value: "1:1", name: "Square" },
  { value: "4:5", name: "Portrait" },
  { value: "3:2", name: "Photo" },
  { value: "4:3", name: "Standard" },
  { value: "16:9", name: "Widescreen" },
  { value: "9:16", name: "Vertical" },
  { value: "21:9", name: "Cinema" },
]

export type AspectRatioPickerLayout = "inline" | "popover"

export interface AspectRatioPickerProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "dir"> {
  /**
   * `"W:H"`. A preset value selects that preset; anything else is a custom size in pixels, for
   * example `"1536:1024"`.
   */
  value?: string
  /** Default `"1:1"`. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Presets, as values or option objects. Defaults to 1:1, 4:5, 3:2, 4:3, 16:9, 9:16 and 21:9. */
  options?: Array<string | AspectRatioOption>
  /** Offer a custom width and height. Default true. */
  allowCustom?: boolean
  /** Bounds for custom sizes in px. Default 256 to 4096. */
  min?: number
  max?: number
  /** Custom sizes snap to a multiple of this on blur, as most models require. Default 8. */
  step?: number
  /** The size Custom starts from. Default `"1536:1024"`. */
  defaultCustom?: string
  /** `inline` is a segmented row; `popover` is a compact trigger with a grid. Default `inline`. */
  layout?: AspectRatioPickerLayout
  disabled?: boolean
  /** Names the radio group. Default "Aspect ratio". */
  label?: string
  /** Popover only. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  side?: "top" | "bottom"
  align?: "start" | "center" | "end"
}

const normalize = (options: Array<string | AspectRatioOption>) =>
  options.map((o) => (typeof o === "string" ? { value: o } : o))

const CUSTOM = "custom"

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/**
 * A row that scrolls sideways on narrow screens: marks which edges hide options, so they fade
 * instead of cutting a glyph in half, and keeps the checked option in view.
 */
function useOverflowRow(selected: string) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const start = Math.abs(el.scrollLeft)
      el.toggleAttribute("data-scroll-start", start > 1)
      el.toggleAttribute("data-scroll-end", start + el.clientWidth < el.scrollWidth - 1)
    }
    update()
    el.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => {
      el.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [])
  React.useLayoutEffect(() => {
    void selected
    const el = ref.current
    const checked = el?.querySelector<HTMLElement>('[aria-checked="true"]')
    if (!el || !checked || el.scrollWidth <= el.clientWidth) return
    // Scroll the row only: scrollIntoView would also move the page.
    const box = el.getBoundingClientRect()
    const item = checked.getBoundingClientRect()
    const pad = 24
    if (item.left < box.left + pad) el.scrollLeft -= box.left + pad - item.left
    else if (item.right > box.right - pad) el.scrollLeft += item.right - (box.right - pad)
  }, [selected])
  return ref
}

/* -------------------------------------------------------------------------------------------------
 * Roving radio group
 * -----------------------------------------------------------------------------------------------*/

interface Choice {
  value: string
  label: string
  name?: string
  ratio: number
  disabled: boolean
  custom?: boolean
}

/** Arrow keys move and select, skipping disabled options. Grids move by row with up and down. */
function useRovingRadios(
  choices: Choice[],
  selected: string,
  select: (value: string) => void,
  columns: number,
) {
  const refs = React.useRef<Array<HTMLButtonElement | null>>([])
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const current = choices.findIndex((c) => c.value === selected)
    const from = Math.max(0, current)
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const delta: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    }
    let target: number | undefined
    if (event.key === "Home") target = choices.findIndex((c) => !c.disabled)
    else if (event.key === "End") target = choices.findLastIndex((c) => !c.disabled)
    else if (event.key in delta) {
      const step = delta[event.key] ?? 0
      const n = choices.length
      let i = from
      for (let k = 0; k < n; k++) {
        i = (((i + step) % n) + n) % n
        if (!choices[i]?.disabled) break
      }
      target = i
    }
    if (target === undefined || target < 0) return
    event.preventDefault()
    const next = choices[target]
    if (!next || next.disabled) return
    select(next.value)
    refs.current[target]?.focus()
  }
  // The one tab stop: the selected option, or the first enabled one.
  const stop = choices.some((c) => c.value === selected && !c.disabled)
    ? selected
    : choices.find((c) => !c.disabled)?.value
  return { refs, onKeyDown, stop }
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
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 7.46-2"}],
]

const UnlockIcon: Icon = /* @__PURE__ */ createIcon("unlock", iconNode2)

/* -------------------------------------------------------------------------------------------------
 * Custom size fields
 * -----------------------------------------------------------------------------------------------*/

function CustomSize({
  value,
  onChange,
  min,
  max,
  step,
  disabled,
}: {
  value: { width: number; height: number }
  onChange: (width: number, height: number) => void
  min: number
  max: number
  step: number
  disabled?: boolean
}) {
  const id = React.useId()
  const [locked, setLocked] = React.useState(false)
  const lockedRatio = React.useRef(value.width / value.height)
  const [draft, setDraft] = React.useState({
    width: String(value.width),
    height: String(value.height),
  })
  const [synced, setSynced] = React.useState(value)
  // Follow outside changes without clobbering what is being typed.
  if (synced.width !== value.width || synced.height !== value.height) {
    setSynced(value)
    setDraft({ width: String(value.width), height: String(value.height) })
  }

  const valid = (n: number) => Number.isFinite(n) && n >= min && n <= max
  const snap = (n: number) => Math.min(max, Math.max(min, Math.round(n / step) * step || min))

  const change = (axis: "width" | "height", text: string) => {
    const digits = text.replace(/[^\d]/g, "").slice(0, 5)
    const n = Number(digits)
    const next = { ...draft, [axis]: digits }
    if (locked && digits) {
      const other = axis === "width" ? n / lockedRatio.current : n * lockedRatio.current
      next[axis === "width" ? "height" : "width"] = String(Math.round(other))
    }
    setDraft(next)
    const w = Number(next.width)
    const h = Number(next.height)
    if (valid(w) && valid(h)) {
      setSynced({ width: w, height: h })
      onChange(w, h)
    }
  }

  const commit = () => {
    let w = snap(Number(draft.width) || value.width)
    let h = snap(Number(draft.height) || value.height)
    if (locked) h = snap(w / lockedRatio.current)
    if (!valid(h)) {
      h = snap(h)
      w = snap(h * lockedRatio.current)
    }
    setDraft({ width: String(w), height: String(h) })
    setSynced({ width: w, height: h })
    onChange(w, h)
  }

  const invalid = (axis: "width" | "height") => {
    const text = draft[axis]
    return text !== "" && !valid(Number(text))
  }
  const error = invalid("width") || invalid("height")

  const field = (axis: "width" | "height", label: string) => (
    <label
      className={cn(
        "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) rounded-(--chatcn-radius-sm) flex h-7 min-w-0 flex-1 items-center gap-1 ps-2 pe-1.5",
        "focus-within:shadow-(--chatcn-shadow-input-focus) ease-(--chatcn-ease-standard) transition-shadow duration-150",
        invalid(axis) && "shadow-[0_0_0_1px_var(--chatcn-red)]",
        disabled && "opacity-50",
      )}
    >
      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) w-3 shrink-0">{label[0]}</span>
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        aria-invalid={invalid(axis) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        value={draft[axis]}
        disabled={disabled}
        onChange={(event) => change(axis, event.currentTarget.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) commit()
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault()
            const n = Number(draft[axis]) || value[axis]
            change(axis, String(snap(n + (event.key === "ArrowUp" ? step : -step))))
          }
        }}
        className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 flex-1 bg-transparent tabular-nums outline-none"
      />
      <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0">px</span>
    </label>
  )

  return (
    <div data-slot="aspect-ratio-custom" className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        {field("width", "Width")}
        <span aria-hidden="true" className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">
          ×
        </span>
        {field("height", "Height")}
        <button
          type="button"
          aria-pressed={locked}
          aria-label="Lock aspect ratio"
          title={locked ? "Unlock aspect ratio" : "Lock aspect ratio"}
          disabled={disabled}
          onClick={() => {
            lockedRatio.current = value.width / value.height
            setLocked((l) => !l)
          }}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "pointer-coarse:size-11",
            locked && "bg-(color:--chatcn-fill) text-(color:--chatcn-accent) hover:text-(color:--chatcn-accent)",
          )}
        >
          <span
            key={locked ? "locked" : "open"}
            className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
          >
            {locked ? <LockIcon /> : <UnlockIcon />}
          </span>
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-[0.75rem]/[1rem] text-(color:--chatcn-red)">
          Use {min} to {max} px on each side.
        </p>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

/**
 * Root. Controlled with `open` and `onOpenChange`, or uncontrolled with `defaultOpen`.
 * Not modal by default: the page stays scrollable and clickable.
 */
function Popover(props: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root {...props} />
}

/** The button that toggles the popover. Pass `render={<Button />}` to use your own element. */
function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

const iconNode3: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode3)

interface PopoverContentProps extends PopoverPrimitive.Popup.Props {
  /** Side of the trigger to open on. Flips when there is no room. Default `bottom`. */
  side?: PopoverPrimitive.Positioner.Props["side"]
  /** Alignment along that side. Default `center`. */
  align?: PopoverPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: PopoverPrimitive.Positioner.Props["alignOffset"]
  /** Element to position against instead of the trigger. */
  anchor?: PopoverPrimitive.Positioner.Props["anchor"]
  /** Portal container. Defaults to `document.body`. */
  container?: PopoverPrimitive.Portal.Props["container"]
}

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

/**
 * The floating panel. Portalled and positioned for you. Padding defaults to 4 px, the right inset
 * for lists; pass `className="p-3"` for text content.
 */
function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = 6,
  alignOffset = 0,
  anchor,
  container,
  className,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            popupSurface,
            popupMotion,
            "text-[0.875rem]/[1.25rem] tracking-[-0.003em] chatcn-scroll overflow-auto p-1",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

/** Labels the popover for assistive tech. */
function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium", className)}
      {...props}
    />
  )
}

/** Soft edges on a sideways scrolling row, only on the side that hides something. */
const OVERFLOW_FADE = cn(
  "[--edge-end:black] [--edge-start:black] [--fade-end:0px] [--fade-start:0px]",
  "data-[scroll-start]:[--edge-start:transparent] data-[scroll-start]:[--fade-start:1.5rem]",
  "data-[scroll-end]:[--edge-end:transparent] data-[scroll-end]:[--fade-end:1.5rem]",
  "[mask-image:linear-gradient(to_right,var(--edge-start),black_var(--fade-start),black_calc(100%-var(--fade-end)),var(--edge-end))]",
  "rtl:[mask-image:linear-gradient(to_left,var(--edge-start),black_var(--fade-start),black_calc(100%-var(--fade-end)),var(--edge-end))]",
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
)

/* -------------------------------------------------------------------------------------------------
 * AspectRatioPicker
 * -----------------------------------------------------------------------------------------------*/

/**
 * Pick the shape of an image before it is generated. Each option draws its ratio, so 9:16 and
 * 16:9 never get confused. A segmented row, or a compact trigger that opens a grid.
 */
export function AspectRatioPicker({
  value: valueProp,
  defaultValue = "1:1",
  onValueChange,
  options = DEFAULT_OPTIONS,
  allowCustom = true,
  min = 256,
  max = 4096,
  step = 8,
  defaultCustom = "1536:1024",
  layout = "inline",
  disabled = false,
  label = "Aspect ratio",
  open,
  onOpenChange,
  side = "bottom",
  align = "start",
  className,
  ...props
}: AspectRatioPickerProps) {
  const presets = normalize(options)
  const presetValues = presets.map((o) => o.value)

  const [valueState, setValueState] = React.useState(defaultValue)
  const value = valueProp ?? valueState
  const setValue = (next: string) => {
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }

  // Custom stays selected while its numbers happen to match a preset.
  const [customMode, setCustomMode] = React.useState(() => !presetValues.includes(value))
  const isCustom = allowCustom && (customMode || !presetValues.includes(value))
  const selected = isCustom ? CUSTOM : value
  const rowRef = useOverflowRow(selected)
  const lastCustom = React.useRef(isCustom ? value : defaultCustom)
  if (isCustom) lastCustom.current = value
  const customSize = parseAspectRatio(lastCustom.current) ??
    parseAspectRatio(defaultCustom) ?? { width: 1536, height: 1024 }

  const choices: Choice[] = [
    ...presets.map((o) => ({
      value: o.value,
      label: o.label ?? o.value,
      name: o.name,
      ratio: parseAspectRatio(o.value)?.ratio ?? 1,
      disabled: disabled || Boolean(o.disabled),
    })),
    ...(allowCustom
      ? [
          {
            value: CUSTOM,
            label: "Custom",
            ratio: customSize.width / customSize.height,
            disabled,
            custom: true,
          },
        ]
      : []),
  ]

  const select = (next: string) => {
    if (next === CUSTOM) {
      setCustomMode(true)
      setValue(lastCustom.current)
    } else {
      setCustomMode(false)
      setValue(next)
    }
  }

  const [openState, setOpenState] = React.useState(false)
  const isOpen = open ?? openState
  const setOpen = (next: boolean) => {
    if (open === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const columns = layout === "popover" ? 4 : 1
  const roving = useRovingRadios(choices, selected, select, columns)

  const custom = isCustom ? (
    <CustomSize
      value={customSize}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onChange={(w, h) => setValue(`${w}:${h}`)}
    />
  ) : null

  const radios = choices.map((choice, i) => {
    const checked = selected === choice.value
    return (
      // biome-ignore lint/a11y/useSemanticElements: a styled radio with roving focus
      <button
        key={choice.value}
        ref={(node) => {
          roving.refs.current[i] = node
        }}
        type="button"
        role="radio"
        aria-checked={checked}
        aria-label={choice.name ? `${choice.label}, ${choice.name.toLowerCase()}` : choice.label}
        aria-disabled={choice.disabled || undefined}
        tabIndex={roving.stop === choice.value ? 0 : -1}
        data-checked={checked ? "" : undefined}
        data-disabled={choice.disabled ? "" : undefined}
        onClick={() => {
          if (choice.disabled) return
          select(choice.value)
          if (layout === "popover" && !choice.custom) setOpen(false)
        }}
        onKeyDown={(event) => {
          if (layout === "popover" && event.key === "Enter" && !choice.disabled) {
            event.preventDefault()
            select(choice.value)
            if (!choice.custom) setOpen(false)
          }
        }}
        className={cn(
          "chatcn-focus text-[0.8125rem]/[1.25rem] font-medium tabular-nums select-none",
          "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow] duration-150",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
          layout === "inline"
            ? cn(
                "rounded-(--chatcn-radius-sm) flex h-7 shrink-0 items-center gap-1.5 ps-1.5 pe-2.5 pointer-coarse:h-11",
                checked
                  ? "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs)"
                  : "text-(color:--chatcn-fg-muted) [@media(hover:hover)]:not-data-[disabled]:hover:text-(color:--chatcn-fg)",
              )
            : cn(
                "rounded-(--chatcn-radius-sm) flex h-15 flex-col items-center justify-center gap-1.5",
                checked
                  ? "bg-(color:--chatcn-fill-hover) text-(color:--chatcn-fg)"
                  : "text-(color:--chatcn-fg-muted) [@media(hover:hover)]:not-data-[disabled]:hover:bg-(color:--chatcn-fill) [@media(hover:hover)]:not-data-[disabled]:hover:text-(color:--chatcn-fg)",
              ),
        )}
      >
        <RatioGlyph
          ratio={choice.ratio}
          box={layout === "inline" ? 16 : 22}
          dashed={choice.custom}
          className={cn(checked && "text-(color:--chatcn-accent)")}
        />
        <span className={cn(layout === "popover" && "text-[0.75rem]/[1rem]")}>{choice.label}</span>
      </button>
    )
  })

  if (layout === "popover") {
    const current = choices.find((c) => c.value === selected)
    const triggerLabel = isCustom
      ? `${customSize.width} × ${customSize.height}`
      : (current?.label ?? value)
    return (
      <div
        data-slot="aspect-ratio-picker"
        data-layout="popover"
        className={cn("inline-flex", className)}
        {...props}
      >
        <Popover open={isOpen} onOpenChange={setOpen}>
          <PopoverTrigger
            disabled={disabled}
            aria-label={`${label}: ${triggerLabel}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "ps-2 pe-1.5 tabular-nums pointer-coarse:h-11",
            )}
          >
            <RatioGlyph ratio={current?.ratio ?? 1} dashed={isCustom} />
            <span>{triggerLabel}</span>
            <ChevronDownIcon
              aria-hidden="true"
              className="text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) transition-[rotate] duration-150 in-data-[popup-open]:rotate-180"
            />
          </PopoverTrigger>
          <PopoverContent side={side} align={align} className="w-68 p-1.5">
            <PopoverTitle className="sr-only">{label}</PopoverTitle>
            <div
              role="radiogroup"
              aria-label={label}
              onKeyDown={roving.onKeyDown}
              className="grid grid-cols-4 gap-1"
            >
              {radios}
            </div>
            {custom ? (
              <div className="border-(color:--chatcn-border) mt-1.5 border-t p-1.5 pt-3">{custom}</div>
            ) : null}
          </PopoverContent>
        </Popover>
      </div>
    )
  }

  return (
    <div
      data-slot="aspect-ratio-picker"
      data-layout="inline"
      className={cn("flex max-w-full min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <div
        ref={rowRef}
        role="radiogroup"
        aria-label={label}
        aria-disabled={disabled || undefined}
        onKeyDown={roving.onKeyDown}
        className={cn(
          "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex max-w-full gap-0.5 self-start overflow-x-auto overscroll-x-contain p-0.5",
          OVERFLOW_FADE,
        )}
      >
        {radios}
      </div>
      {custom ? <div className="w-full max-w-72">{custom}</div> : null}
    </div>
  )
}

export default AspectRatioPicker
