"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale-icon:0.94;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:var(--card, oklch(1 0 0))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:var(--card, oklch(0.205 0 0))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-tooltip-in { from { opacity: 0; scale: 0.97; } to { opacity: 1; scale: 1; } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-preview-toolbar")) {
  const style = document.createElement("style")
  style.id = "chatcn-preview-toolbar"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type PreviewTool = "select" | "edit" | "draw" | "comment"

const ALL: PreviewTool[] = ["select", "edit", "draw", "comment"]

export interface PreviewToolbarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Active tool, or null to interact with the preview normally. Controlled. */
  tool?: PreviewTool | null
  defaultTool?: PreviewTool | null
  onToolChange?: (tool: PreviewTool | null) => void
  /** Which tools to show, in order. Default all four. */
  tools?: PreviewTool[]
  /** Single-key shortcuts (S, T, D, C, Esc) anywhere on the page outside text fields. Default true. */
  shortcuts?: boolean
  /** Where it floats inside its positioned parent. `none` leaves placement to you. Default `bottom`. */
  position?: "bottom" | "top" | "none"
  /** Hint shown next to the tools while one is active. Pass null to hide it. */
  hint?: React.ReactNode
  /** Extra actions after a divider, for example undo or hide. */
  children?: React.ReactNode
}

function isEditable(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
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
  ["path", {"d":"m7.23 5.6 9.96 4.02a1.25 1.25 0 0 1 .02 2.31l-3.24 1.37a1.25 1.25 0 0 0-.67.67l-1.37 3.24a1.25 1.25 0 0 1-2.31-.02L5.6 7.23A1.25 1.25 0 0 1 7.23 5.6"}],
]

const MousePointer2Icon: Icon = /* @__PURE__ */ createIcon("mouse-pointer-2", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M4.5 7.5v-2A1.5 1.5 0 0 1 6 4h12a1.5 1.5 0 0 1 1.5 1.5v2"}],
  ["path", {"d":"M12 7v13"}],
  ["path", {"d":"M9 20h6"}],
]

const TypeIcon: Icon = /* @__PURE__ */ createIcon("type", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l7.88-7.89a2.5 2.5 0 0 1 3.54 0 2.5 2.5 0 0 1 0 3.54l-7.89 7.88a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m11.49 8.98 3.53 3.53"}],
  ["path", {"d":"M13.5 20.75h7"}],
]

const PenLineIcon: Icon = /* @__PURE__ */ createIcon("pen-line", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M6 3.5h12a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H8.53a1.5 1.5 0 0 0-.94.33l-2.56 2.05A1.25 1.25 0 0 1 3 18.4V6.5a3 3 0 0 1 3-3"}],
]

const MessageSquareIcon: Icon = /* @__PURE__ */ createIcon("message-square", iconNode4)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const TOOLS: Record<
  PreviewTool,
  { label: string; key: string; icon: React.ReactNode; hint: string }
> = {
  select: {
    label: "Select element",
    key: "S",
    icon: <MousePointer2Icon />,
    hint: "Click an element to select it",
  },
  edit: { label: "Edit text", key: "T", icon: <TypeIcon />, hint: "Click any text to edit it" },
  draw: { label: "Draw", key: "D", icon: <PenLineIcon />, hint: "Drag to sketch on the preview" },
  comment: {
    label: "Comment",
    key: "C",
    icon: <MessageSquareIcon />,
    hint: "Click to leave a comment",
  },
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
 * PreviewToolbar
 * -----------------------------------------------------------------------------------------------*/

export function PreviewToolbar({
  tool: toolProp,
  defaultTool = null,
  onToolChange,
  tools = ALL,
  shortcuts = true,
  position = "bottom",
  hint,
  children,
  className,
  ...props
}: PreviewToolbarProps) {
  const [toolState, setToolState] = React.useState<PreviewTool | null>(defaultTool)
  const tool = toolProp !== undefined ? toolProp : toolState
  // Keyboard changes jump; pointer changes slide the indicator.
  const [instant, setInstant] = React.useState(false)

  const live = React.useRef({ tool, onToolChange, controlled: toolProp !== undefined })
  live.current = { tool, onToolChange, controlled: toolProp !== undefined }

  const setTool = React.useCallback((next: PreviewTool | null, viaKeyboard: boolean) => {
    setInstant(viaKeyboard)
    if (!live.current.controlled) setToolState(next)
    live.current.onToolChange?.(next)
  }, [])

  React.useEffect(() => {
    if (!shortcuts) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing
      )
        return
      if (isEditable(event.target)) return
      if (event.key === "Escape") {
        if (live.current.tool) setTool(null, true)
        return
      }
      const match = tools.find((t) => TOOLS[t].key.toLowerCase() === event.key.toLowerCase())
      if (!match) return
      event.preventDefault()
      setTool(live.current.tool === match ? null : match, true)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [shortcuts, tools, setTool])

  // Indicator geometry is read from the active button, so it works at any size and in RTL.
  const buttons = React.useRef(new Map<PreviewTool, HTMLButtonElement>())
  const [box, setBox] = React.useState<{ x: number; w: number } | null>(null)
  React.useLayoutEffect(() => {
    const el = tool ? buttons.current.get(tool) : undefined
    setBox(el ? { x: el.offsetLeft, w: el.offsetWidth } : null)
  }, [tool])

  // Roving focus across the tool buttons, per the toolbar pattern.
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"]
    if (!keys.includes(event.key)) return
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("[data-toolbar-item]"),
    )
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (index < 0) return
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const step = (event.key === "ArrowRight") !== rtl ? 1 : -1
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : (index + step + items.length) % items.length
    event.preventDefault()
    items[next]?.focus()
  }

  const shownHint = hint === undefined ? (tool ? TOOLS[tool].hint : null) : hint

  return (
    <div
      role="toolbar"
      aria-label="Preview tools"
      aria-orientation="horizontal"
      data-slot="preview-toolbar"
      data-tool={tool ?? undefined}
      onKeyDown={onKeyDown}
      className={cn(
        "bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-lg) rounded-(--chatcn-radius-lg) flex items-center gap-1 p-1",
        position !== "none" && "absolute start-1/2 z-10 -translate-x-1/2 rtl:translate-x-1/2",
        position === "bottom" && "bottom-4",
        position === "top" && "top-4",
        className,
      )}
      {...props}
    >
      <div className="relative flex items-center gap-0.5">
        <span
          aria-hidden="true"
          className={cn(
            // Physical left on purpose: offsetLeft is physical in both directions.
            "bg-(color:--chatcn-fg) rounded-(--chatcn-radius-md) absolute inset-y-0 left-0",
            "ease-(--chatcn-ease-in-out) transition-[translate,width,opacity] duration-200 motion-reduce:transition-[opacity]",
            (instant || !box) && "transition-none",
            box ? "opacity-100" : "opacity-0",
          )}
          style={box ? { width: box.w, translate: `${box.x}px 0` } : { width: 0 }}
        />
        {tools.map((t, i) => {
          const config = TOOLS[t]
          const active = tool === t
          return (
            <Tooltip key={t} content={config.label} shortcut={config.key}>
              <button
                ref={(el) => {
                  if (el) buttons.current.set(t, el)
                  else buttons.current.delete(t)
                }}
                type="button"
                data-toolbar-item=""
                aria-pressed={active}
                aria-label={config.label}
                aria-keyshortcuts={config.key}
                tabIndex={active || (!tool && i === 0) ? 0 : -1}
                onClick={(event) => setTool(active ? null : t, event.detail === 0)}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-md) relative grid size-8 place-items-center pointer-coarse:size-11 [&_svg]:size-4",
                  "ease-(--chatcn-ease-standard) transition-[color,background-color,scale] duration-150",
                  "active:scale-(--chatcn-press-scale-icon) active:duration-100",
                  active
                    ? "text-(color:--chatcn-bg)"
                    : "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
                  (instant || !box) && active && "transition-none",
                )}
              >
                {config.icon}
              </button>
            </Tooltip>
          )
        })}
      </div>

      {shownHint ? (
        <span
          data-slot="preview-toolbar-hint"
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) hidden items-center gap-1.5 ps-1.5 pe-2 whitespace-nowrap sm:flex"
        >
          {shownHint}
          <Kbd>Esc</Kbd>
        </span>
      ) : null}

      {children ? (
        <>
          <span aria-hidden="true" className="bg-(color:--chatcn-border) mx-0.5 h-5 w-px" />
          <div className="flex items-center gap-0.5">{children}</div>
        </>
      ) : null}
    </div>
  )
}

export interface PreviewSelectionRect {
  x: number
  y: number
  width: number
  height: number
}

export interface PreviewSelectionProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Box in px, relative to the positioned parent that holds the preview. */
  rect: PreviewSelectionRect
  /** Chip text, for example the tag or component name. Size is appended. */
  label?: React.ReactNode
  /** `hover` is a light outline that follows the pointer, `selected` adds handles and the chip. */
  variant?: "hover" | "selected"
  /** Hide the width by height readout. */
  hideSize?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * PreviewSelection
 * -----------------------------------------------------------------------------------------------*/

/** An outline over an element in the preview, with a chip naming it. */
export function PreviewSelection({
  rect,
  label,
  variant = "selected",
  hideSize = false,
  className,
  style,
  ...props
}: PreviewSelectionProps) {
  const selected = variant === "selected"
  // The chip sits above the box, or inside it when the box touches the top edge.
  const chipInside = rect.y < 26
  return (
    <div
      data-slot="preview-selection"
      data-variant={variant}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute start-0 top-0",
        selected
          ? "shadow-[0_0_0_1.5px_var(--chatcn-accent)] motion-safe:animate-[chatcn-tooltip-in_120ms_var(--chatcn-ease-out)]"
          : "opacity-60 shadow-[0_0_0_1px_var(--chatcn-accent)]",
        "rounded-[2px]",
        className,
      )}
      style={{
        ...style,
        width: rect.width,
        height: rect.height,
        transform: `translate(${rect.x}px, ${rect.y}px)`,
      }}
      {...props}
    >
      {selected ? (
        <>
          {(
            ["-start-1 -top-1", "-end-1 -top-1", "-start-1 -bottom-1", "-end-1 -bottom-1"] as const
          ).map((pos) => (
            <span
              key={pos}
              className={cn(
                "bg-(color:--chatcn-bg) absolute size-2 rounded-[2px] shadow-[0_0_0_1.5px_var(--chatcn-accent)]",
                pos,
              )}
            />
          ))}
          {label !== undefined || !hideSize ? (
            <span
              className={cn(
                "bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) rounded-(--chatcn-radius-xs) text-[0.75rem]/[1rem] absolute start-[-1.5px] flex h-5 items-center gap-1.5 px-1.5 font-mono whitespace-nowrap",
                chipInside ? "start-1.5 top-1.5" : "-top-6",
              )}
            >
              {label !== undefined ? <span className="font-medium">{label}</span> : null}
              {hideSize ? null : (
                <span className="font-normal tabular-nums">
                  {Math.round(rect.width)}
                  {"×"}
                  {Math.round(rect.height)}
                </span>
              )}
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  )
}

export default PreviewToolbar
