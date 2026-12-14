"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-xs:4px;--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-style-picker")) {
  const style = document.createElement("style")
  style.id = "chatcn-style-picker"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface StylePreset {
  id: string
  label: string
  /** One line under the label, for example "Soft grain, lifted blacks". */
  description?: string
  /** Thumbnail image. Square crops look best. */
  thumbnail?: string
  /** Or render anything as the thumbnail: a swatch, a gradient of your brand, a canvas. */
  render?: React.ReactNode
  disabled?: boolean
}

export interface StylePickerProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  styles: StylePreset[]
  /** Selected ids. Empty means none. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Allow several styles at once. Default false. */
  multiple?: boolean
  /** With `multiple`, the most that can be selected. */
  max?: number
  /** Add a None tile first. Pass a string to rename it. Default false. */
  noneOption?: boolean | string
  /** Fixed column count. Defaults to as many 96 px columns as fit. */
  columns?: number
  /** Skeleton tiles in the final layout. */
  loading?: boolean
  /** Number of skeleton tiles. Default 8. */
  loadingCount?: number
  /** Shown when `styles` is empty and not loading. */
  empty?: React.ReactNode
  disabled?: boolean
  /** Names the group. Default "Style". */
  label?: string
}

const NONE = "__none__"

/* -------------------------------------------------------------------------------------------------
 * StylePicker
 * -----------------------------------------------------------------------------------------------*/

/** Number of grid columns as laid out right now. */
function columnCount(grid: HTMLElement | null) {
  if (!grid) return 1
  const template = getComputedStyle(grid).gridTemplateColumns
  return Math.max(1, template.split(" ").filter(Boolean).length)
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
  ["path", {"d":"M11.22 20.97a9 9 0 1 1 9.58-7.1l-3.5.33a2 2 0 0 0-.99.37l-1.88 1.37a1.5 1.5 0 0 0-.57.83L12.75 21"}],
  ["path", {"d":"M7 11a.75.75 0 1 0 1.5 0A.75.75 0 1 0 7 11"}],
  ["path", {"d":"M9.25 7a.75.75 0 1 0 1.5 0 .75.75 0 1 0-1.5 0"}],
  ["path", {"d":"M13.75 7a.75.75 0 1 0 1.5 0 .75.75 0 1 0-1.5 0"}],
  ["path", {"d":"M16 10.5a.75.75 0 1 0 1.5 0 .75.75 0 1 0-1.5 0"}],
]

const PaletteIcon: Icon = /* @__PURE__ */ createIcon("palette", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m3.5 3.5 17 17"}],
  ["path", {"d":"M6.64 3H18a3 3 0 0 1 3 3v11.36"}],
  ["path", {"d":"M17.36 21H6a3 3 0 0 1-3-3V6.64"}],
  ["path", {"d":"M13.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.25 18 1.94-1.94a1.5 1.5 0 0 1 2.12 0L12.25 18"}],
]

const ImageOffIcon: Icon = /* @__PURE__ */ createIcon("image-off", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Thumbnail
 * -----------------------------------------------------------------------------------------------*/

function Thumbnail({ preset }: { preset: StylePreset }) {
  const src = preset.thumbnail
  const [state, setState] = React.useState<{ src?: string; ok: boolean | null }>({ src, ok: null })
  if (state.src !== src) setState({ src, ok: null })
  const ref = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) {
        setState((s) => (s.src === src && s.ok !== true ? { src, ok: true } : s))
      }
    },
    [src],
  )
  if (preset.render) return <>{preset.render}</>
  if (!src || state.ok === false) {
    return (
      <span className="text-(color:--chatcn-fg-faint) absolute inset-0 grid place-items-center">
        {src ? <ImageOffIcon className="size-4" /> : <PaletteIcon className="size-4" />}
      </span>
    )
  }
  return (
    <img
      ref={ref}
      src={src}
      alt=""
      draggable={false}
      decoding="async"
      loading="lazy"
      onLoad={() => setState((s) => (s.ok === true ? s : { src, ok: true }))}
      onError={() => setState({ src, ok: false })}
      className={cn(
        "absolute inset-0 size-full object-cover select-none",
        "ease-(--chatcn-ease-out-soft) transition-opacity duration-200",
        state.ok ? "opacity-100" : "opacity-0",
      )}
    />
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode4)

/**
 * A grid of style presets for image generation. One style or several, with an optional None,
 * a selection cap and full grid keyboard support: the arrow keys move by column and row.
 */
export function StylePicker({
  styles,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  multiple = false,
  max,
  noneOption = false,
  columns,
  loading = false,
  loadingCount = 8,
  empty,
  disabled = false,
  label = "Style",
  className,
  style,
  ...props
}: StylePickerProps) {
  const [valueState, setValueState] = React.useState(defaultValue)
  const value = valueProp ?? valueState
  const setValue = (next: string[]) => {
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }

  const gridRef = React.useRef<HTMLDivElement>(null)
  const tileRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const noneLabel = typeof noneOption === "string" ? noneOption : "None"
  const tiles: StylePreset[] = [...(noneOption ? [{ id: NONE, label: noneLabel }] : []), ...styles]
  const isChecked = (id: string) => (id === NONE ? value.length === 0 : value.includes(id))
  const atMax = multiple && max !== undefined && value.length >= max
  const isBlocked = (preset: StylePreset) =>
    disabled || Boolean(preset.disabled) || (atMax && preset.id !== NONE && !isChecked(preset.id))

  const toggle = (id: string) => {
    if (id === NONE) return setValue([])
    if (!multiple) return setValue([id])
    if (value.includes(id)) return setValue(value.filter((v) => v !== id))
    if (atMax) return
    setValue([...value, id])
  }

  // Roving focus: one tab stop, remembered as you move.
  const [focusId, setFocusId] = React.useState<string>()
  const firstChecked = tiles.find((t) => isChecked(t.id) && !isBlocked(t))?.id
  const stop =
    (focusId && tiles.some((t) => t.id === focusId) ? focusId : undefined) ??
    firstChecked ??
    tiles.find((t) => !isBlocked(t))?.id

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = tiles.findIndex((t) => t.id === (focusId ?? stop))
    if (index < 0) return
    const cols = columnCount(gridRef.current)
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const deltas: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: cols,
      ArrowUp: -cols,
    }
    let next: number | undefined
    if (event.key in deltas) {
      const target = index + (deltas[event.key] ?? 0)
      // Grids stop at their edges rather than wrapping, like a spreadsheet.
      if (target >= 0 && target < tiles.length) next = target
      else next = index
    } else if (event.key === "Home") next = event.ctrlKey ? 0 : index - (index % cols)
    else if (event.key === "End")
      next = event.ctrlKey
        ? tiles.length - 1
        : Math.min(tiles.length - 1, index - (index % cols) + cols - 1)
    if (next === undefined) return
    event.preventDefault()
    const tile = tiles[next]
    if (!tile) return
    setFocusId(tile.id)
    tileRefs.current.get(tile.id)?.focus()
    // Single select follows focus, like any radio group. Several styles need Space.
    if (!multiple && !isBlocked(tile)) toggle(tile.id)
  }

  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: columns
      ? `repeat(${columns}, minmax(0, 1fr))`
      : "repeat(auto-fill, minmax(min(6rem, 100%), 1fr))",
    ...style,
  }

  if (loading) {
    return (
      <div
        data-slot="style-picker"
        data-loading=""
        aria-busy="true"
        className={cn("grid gap-3", className)}
        style={gridStyle}
        {...props}
      >
        {Array.from({ length: loadingCount }, (_, i) => (
          <div key={i} aria-hidden="true" className="flex flex-col gap-2">
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) aspect-square" />
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-3/5" />
          </div>
        ))}
        <span className="sr-only">Loading styles</span>
      </div>
    )
  }

  if (styles.length === 0) {
    return (
      <div
        data-slot="style-picker"
        data-empty=""
        className={cn(
          "border-(color:--chatcn-border) rounded-(--chatcn-radius-lg) flex flex-col items-center gap-1 border border-dashed px-6 py-8 text-center",
          className,
        )}
        {...props}
      >
        {empty ?? (
          <>
            <PaletteIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) mb-1.5 size-5" />
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">No styles yet</p>
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) max-w-64 text-pretty">
              Save a look from any image you like and it shows up here.
            </p>
          </>
        )}
      </div>
    )
  }

  const count = value.length
  return (
    <div data-slot="style-picker" className={cn("flex flex-col gap-2.5", className)} {...props}>
      {multiple && max !== undefined ? (
        <p
          aria-live="polite"
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex items-center gap-1.5 tabular-nums"
        >
          <span className={cn(atMax && "text-(color:--chatcn-fg) font-medium")}>
            {count} of {max}
          </span>
          <span>{atMax ? "selected. Remove one to pick another." : "selected"}</span>
        </p>
      ) : null}
      {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useAriaPropsSupportedByRole: a radiogroup or a group of checkboxes with grid keyboard movement */}
      <div
        ref={gridRef}
        role={multiple ? "group" : "radiogroup"}
        aria-label={label}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
        className="grid gap-x-3 gap-y-3.5"
        style={gridStyle}
      >
        {tiles.map((preset) => {
          const checked = isChecked(preset.id)
          const blocked = isBlocked(preset)
          const none = preset.id === NONE
          return (
            // biome-ignore lint/a11y/useAriaPropsSupportedByRole: a radio or a checkbox, by `multiple`
            <button
              key={preset.id}
              ref={(node) => {
                if (node) tileRefs.current.set(preset.id, node)
                else tileRefs.current.delete(preset.id)
              }}
              type="button"
              role={multiple ? "checkbox" : "radio"}
              aria-checked={checked}
              aria-disabled={blocked || undefined}
              aria-label={
                preset.description ? `${preset.label}, ${preset.description}` : preset.label
              }
              tabIndex={stop === preset.id ? 0 : -1}
              data-checked={checked ? "" : undefined}
              data-disabled={blocked ? "" : undefined}
              onFocus={() => setFocusId(preset.id)}
              onClick={() => {
                if (!blocked) toggle(preset.id)
              }}
              onKeyDown={(event) => {
                if ((event.key === " " || event.key === "Enter") && !blocked) {
                  event.preventDefault()
                  toggle(preset.id)
                }
              }}
              className={cn(
                "group/tile chatcn-focus rounded-(--chatcn-radius-md) flex min-w-0 flex-col gap-2 text-start outline-offset-4",
                "data-[disabled]:cursor-not-allowed",
              )}
            >
              <span
                className={cn(
                  "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) relative isolate block aspect-square w-full overflow-hidden",
                  "ease-(--chatcn-ease-out) group-active/tile:not-group-data-[disabled]/tile:scale-[0.98] transition-[scale,opacity] duration-150 group-active/tile:duration-100",
                  "group-data-[disabled]/tile:opacity-40",
                )}
              >
                {none ? (
                  <span className="text-(color:--chatcn-fg-faint) absolute inset-0 grid place-items-center">
                    <BanIcon className="size-5" />
                  </span>
                ) : (
                  <Thumbnail preset={preset} />
                )}
                {/* Hover veil, gated to real pointers. */}
                <span
                  aria-hidden="true"
                  className="bg-(color:--chatcn-alpha-200) [@media(hover:hover)_and_(pointer:fine)]:group-hover/tile:not-group-data-[disabled]/tile:opacity-100 pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-150"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)] forced-colors:outline-1 forced-colors:outline-solid"
                />
                {/* Selected: a 2 px accent ring with a gap of canvas inside it. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 rounded-[inherit]",
                    "shadow-[inset_0_0_0_2px_var(--chatcn-accent),inset_0_0_0_4px_var(--chatcn-bg)]",
                    "ease-(--chatcn-ease-out) transition-opacity duration-150",
                    checked ? "opacity-100" : "opacity-0",
                    "forced-colors:border-2 forced-colors:border-[Highlight]",
                    !checked && "forced-colors:hidden",
                  )}
                />
                {checked && !none ? (
                  <span
                    aria-hidden="true"
                    className="bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) shadow-(--chatcn-shadow-xs) absolute end-2 top-2 grid size-5 place-items-center rounded-full motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
                  >
                    <CheckIcon className="size-3" />
                  </span>
                ) : null}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 px-0.5">
                <span
                  className={cn(
                    "text-[0.8125rem]/[1.25rem] truncate font-medium",
                    checked ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-muted)",
                    "group-data-[disabled]/tile:opacity-60",
                  )}
                >
                  {preset.label}
                </span>
                {preset.description ? (
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">
                    {preset.description}
                  </span>
                ) : null}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default StylePicker
