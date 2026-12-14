"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-app-mode-switcher")) {
  const style = document.createElement("style")
  style.id = "chatcn-app-mode-switcher"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Modes
 * -----------------------------------------------------------------------------------------------*/

export interface AppMode {
  id: string
  label: string
  icon?: React.ReactNode
  /** Tooltip line: what this mode is for. */
  description?: string
  disabled?: boolean
  /** Locked by plan or permission. Shows a lock and this text in the tooltip. */
  lockedReason?: string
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

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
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
  ["path", {"d":"M5.5 3h7A2.5 2.5 0 0 1 15 5.5v4a2.5 2.5 0 0 1-2.5 2.5H8.04a1.5 1.5 0 0 0-.96.35l-2.03 1.69A1.25 1.25 0 0 1 3 13.08V5.5A2.5 2.5 0 0 1 5.5 3"}],
  ["path", {"d":"M18 7.5h.5A2.5 2.5 0 0 1 21 10v7.86a1.25 1.25 0 0 1-2.1.92l-1.47-1.37a1.5 1.5 0 0 0-1.02-.41H11a2 2 0 0 1-2-2"}],
]

const MessagesSquareIcon: Icon = /* @__PURE__ */ createIcon("messages-square", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M4.75 4h3.24a1.5 1.5 0 0 1 1.21.62l1.1 1.51a1.5 1.5 0 0 0 1.21.62h7.24a2.5 2.5 0 0 1 2.5 2.5v8.25a2.5 2.5 0 0 1-2.5 2.5H5.25a2.5 2.5 0 0 1-2.5-2.5V6a2 2 0 0 1 2-2"}],
  ["path", {"d":"M8 10.5V15"}],
  ["path", {"d":"M12 10.5V13"}],
  ["path", {"d":"M16 10.5v6"}],
]

const FolderKanbanIcon: Icon = /* @__PURE__ */ createIcon("folder-kanban", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m8.5 6.5-4.09 4.09a2 2 0 0 0 0 2.82L8.5 17.5"}],
  ["path", {"d":"m15.5 6.5 4.09 4.09a2 2 0 0 1 0 2.82L15.5 17.5"}],
  ["path", {"d":"m14.5 4-5 16"}],
]

const CodeXmlIcon: Icon = /* @__PURE__ */ createIcon("code-xml", iconNode3)

/** Chat, Work and Code: the product modes desktop assistants ship with. */
export const defaultAppModes: AppMode[] = [
  {
    id: "chat",
    label: "Chat",
    icon: <MessagesSquareIcon />,
    description: "Ask, write and think out loud",
  },
  {
    id: "work",
    label: "Work",
    icon: <FolderKanbanIcon />,
    description: "Hand off tasks that run on their own",
  },
  {
    id: "code",
    label: "Code",
    icon: <CodeXmlIcon />,
    description: "Work in a repository with an agent",
  },
]

type Size = "sm" | "md"

export interface AppModeSwitcherProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "dir"> {
  modes?: AppMode[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Called when a locked mode is picked, to show an upgrade prompt. */
  onLockedSelect?: (id: string) => void
  /** Freeze the switcher, for example while a run is active. */
  disabled?: boolean
  /** Shown in a tooltip while disabled: say how to unlock it. */
  disabledReason?: string
  size?: Size
  /** Stretch to the container, segments share the width. For sidebars. */
  fullWidth?: boolean
  /** Icons only, labels move into tooltips. */
  iconOnly?: boolean
  /** Accessible name of the radio group. Default "Mode". */
  label?: string
}

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * The active pill is a second copy of the segments, in the active style, clipped to the selected
 * segment with `clip-path: inset(...)`. Changing mode animates the clip: one shape slides over and
 * the label under it turns ink as it passes, with no layout work. 240 ms on ease-(--chatcn-ease-in-out), the
 * curve for on-screen movement. Keyboard changes and reduced motion jump.
 * -----------------------------------------------------------------------------------------------*/

/** Physical insets of the selected segment inside the active layer, in px. */
interface Clip {
  left: number
  right: number
}

const iconNode4: IconNode = [
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode4)

const segmentSize: Record<Size, string> = {
  sm: "h-6 gap-1.5 px-2 text-[0.75rem]/[1rem] [&_svg]:size-3.5",
  md: "h-7 gap-1.5 px-2.5 text-[0.8125rem]/[1.25rem] [&_svg]:size-4",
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

/**
 * A segmented control for switching product modes: Chat, Work, Code. A radio group: arrows move
 * and select, Tab leaves. Locked modes stay visible with a lock and say why.
 */
export function AppModeSwitcher({
  modes = defaultAppModes,
  value: valueProp,
  defaultValue,
  onValueChange,
  onLockedSelect,
  disabled = false,
  disabledReason,
  size = "md",
  fullWidth = false,
  iconOnly = false,
  label = "Mode",
  className,
  ...props
}: AppModeSwitcherProps) {
  const [valueState, setValueState] = React.useState(defaultValue ?? modes[0]?.id ?? "")
  const value = valueProp ?? valueState
  const rootRef = React.useRef<HTMLDivElement>(null)
  const layerRef = React.useRef<HTMLDivElement>(null)
  const buttons = React.useRef(new Map<string, HTMLButtonElement>())
  const [clip, setClip] = React.useState<Clip | null>(null)
  const [animate, setAnimate] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")

  const isAvailable = (mode: AppMode) => !mode.disabled && !mode.lockedReason

  const select = (mode: AppMode, source: "keyboard" | "pointer") => {
    if (disabled || mode.disabled) return
    if (mode.lockedReason) {
      onLockedSelect?.(mode.id)
      return
    }
    if (mode.id === value) return
    setAnimate(source === "pointer")
    if (valueProp === undefined) setValueState(mode.id)
    onValueChange?.(mode.id)
    setAnnouncement(`${mode.label} mode`)
  }

  // Measure the selected segment against the active layer.
  const measure = React.useCallback(() => {
    const layer = layerRef.current
    const button = buttons.current.get(value)
    if (!layer || !button) {
      setClip(null)
      return
    }
    const track = layer.getBoundingClientRect()
    const rect = button.getBoundingClientRect()
    // Both layers lay out in the same direction, so physical insets hold in RTL too.
    setClip({
      left: Math.max(0, rect.left - track.left),
      right: Math.max(0, track.right - rect.right),
    })
  }, [value])

  React.useLayoutEffect(() => {
    measure()
  }, [measure])

  React.useEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver === "undefined") return
    // Resizes (fonts loading, a container query) re-measure without animating.
    const observer = new ResizeObserver(() => {
      setAnimate(false)
      measure()
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [measure])

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const forward = ["ArrowDown", rtl ? "ArrowLeft" : "ArrowRight"]
    const backward = ["ArrowUp", rtl ? "ArrowRight" : "ArrowLeft"]
    const usable = modes.filter((m) => !m.disabled)
    const index = usable.findIndex((m) => m.id === value)
    let next: AppMode | undefined
    if (forward.includes(event.key)) next = usable[(index + 1) % usable.length]
    else if (backward.includes(event.key))
      next = usable[(index - 1 + usable.length) % usable.length]
    else if (event.key === "Home") next = usable[0]
    else if (event.key === "End") next = usable[usable.length - 1]
    if (!next) return
    event.preventDefault()
    buttons.current.get(next.id)?.focus()
    // Arrow keys select, as in every radio group; a locked mode takes focus but not the value.
    if (isAvailable(next)) select(next, "keyboard")
  }

  const clipPath = clip
    ? `inset(0 ${clip.right}px 0 ${clip.left}px round var(--radius-chatcn-sm))`
    : "inset(0 100% 0 0)"

  const segment = (mode: AppMode, layer: "base" | "active") => {
    const checked = mode.id === value
    const content = (
      <>
        {mode.icon}
        {iconOnly ? <span className="sr-only">{mode.label}</span> : <span>{mode.label}</span>}
        {mode.lockedReason && !iconOnly ? (
          <LockIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3! opacity-80" />
        ) : null}
      </>
    )
    const classes = cn(
      "rounded-(--chatcn-radius-sm) relative inline-flex min-w-0 items-center justify-center font-medium whitespace-nowrap select-none",
      "[&_svg]:shrink-0",
      segmentSize[size],
      iconOnly && (size === "sm" ? "w-6 px-0" : "w-7 px-0"),
      fullWidth && "flex-1",
    )
    if (layer === "active") {
      return (
        <span key={mode.id} className={cn(classes, "text-(color:--chatcn-fg)")}>
          {content}
        </span>
      )
    }
    const button = (
      // biome-ignore lint/a11y/useSemanticElements: a radio input cannot hold an icon and a label like this; role radio on a button is the APG pattern
      <button
        key={mode.id}
        ref={(node) => {
          if (node) buttons.current.set(mode.id, node)
          else buttons.current.delete(mode.id)
        }}
        type="button"
        role="radio"
        aria-checked={checked}
        aria-disabled={disabled || mode.disabled || mode.lockedReason ? true : undefined}
        data-app-mode={mode.id}
        data-locked={mode.lockedReason ? "" : undefined}
        tabIndex={checked ? 0 : -1}
        onClick={(event) => select(mode, event.detail === 0 ? "keyboard" : "pointer")}
        className={cn(
          classes,
          "chatcn-focus text-(color:--chatcn-fg-muted) outline-none",
          "ease-(--chatcn-ease-standard) hover:text-(color:--chatcn-fg) transition-[color] duration-150",
          checked && "text-transparent hover:text-transparent",
          (mode.disabled || disabled) && "hover:text-(color:--chatcn-fg-muted) cursor-not-allowed opacity-50",
          "pointer-coarse:h-11",
        )}
      >
        {content}
      </button>
    )
    const tip = mode.lockedReason ?? (iconOnly ? mode.label : mode.description)
    return tip && !disabled ? (
      <Tooltip
        key={mode.id}
        content={iconOnly && mode.lockedReason ? `${mode.label}: ${tip}` : tip}
      >
        {button}
      </Tooltip>
    ) : (
      button
    )
  }

  const group = (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-slot="app-mode-switcher"
      data-size={size}
      onKeyDown={disabled ? undefined : onKeyDown}
      className={cn(
        // 8 px track with 2 px padding holds 6 px segments: concentric.
        "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) relative isolate inline-flex items-center p-0.5",
        fullWidth && "flex w-full",
        disabled && "pointer-events-none",
        className,
      )}
      {...props}
    >
      {modes.map((mode) => segment(mode, "base"))}
      {/* The active layer: a card-colored copy, clipped to the selected segment. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0.5 [filter:drop-shadow(0_0_0.5px_var(--chatcn-alpha-500))_drop-shadow(0_1px_1px_var(--chatcn-alpha-200))]"
      >
        <div
          ref={layerRef}
          data-slot="app-mode-indicator"
          className={cn(
            "bg-(color:--chatcn-card) flex size-full items-center",
            animate &&
              "ease-(--chatcn-ease-in-out) transition-[clip-path] duration-240 motion-reduce:transition-none",
            !clip && "opacity-0",
            disabled && "opacity-60",
          )}
          style={{ clipPath, WebkitClipPath: clipPath }}
        >
          {modes.map((mode) => segment(mode, "active"))}
        </div>
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )

  return disabled && disabledReason ? (
    <Tooltip content={disabledReason}>
      <span className={cn("inline-flex", fullWidth && "flex w-full")}>{group}</span>
    </Tooltip>
  ) : (
    group
  )
}

export default AppModeSwitcher
