"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-surface:var(--card, oklch(1 0 0))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-surface:var(--card, oklch(0.205 0 0))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-project-switcher")) {
  const style = document.createElement("style")
  style.id = "chatcn-project-switcher"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface ChatProject {
  id: string
  name: string
  /** Knowledge files attached to the project. */
  filesCount?: number
  /** The project has custom instructions. */
  hasInstructions?: boolean
  /** Files still being indexed. Shows a spinner and the count. */
  indexingCount?: number
  /** Shared with others. Shows a people mark. */
  shared?: boolean
  disabled?: boolean
}

const NBSP = " "

/** "14 files, instructions", "Indexing 3 files". Sentence case, numerals, no unit abbreviations. */
export function projectMeta(project: ChatProject) {
  if (project.indexingCount) {
    return `Indexing ${project.indexingCount}${NBSP}${project.indexingCount === 1 ? "file" : "files"}`
  }
  const parts: string[] = []
  if (project.filesCount !== undefined) {
    parts.push(`${project.filesCount}${NBSP}${project.filesCount === 1 ? "file" : "files"}`)
  }
  if (project.hasInstructions) parts.push(parts.length ? "instructions" : "Instructions")
  if (!parts.length) return "No files or instructions"
  return parts.join(", ")
}

/* -------------------------------------------------------------------------------------------------
 * ProjectSwitcher
 * -----------------------------------------------------------------------------------------------*/

export interface ProjectSwitcherProps {
  projects: ChatProject[]
  /** Selected project id, or `null` for chats outside any project. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (id: string | null) => void
  /** Shows "New project…" at the end of the menu. */
  onCreate?: () => void
  /** Shows "Project settings…" for the selected project. */
  onManage?: (id: string) => void
  /** Offer a "No project" choice. Default true. */
  allowNone?: boolean
  noneLabel?: string
  loading?: boolean
  disabled?: boolean
  /** Icon-only trigger with a tooltip, for a collapsed sidebar rail. */
  compact?: boolean
  side?: "top" | "bottom" | "inline-end"
  align?: "start" | "center" | "end"
  /** Accessible name of the menu and its label. Default "Projects". */
  label?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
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
  ["path", {"d":"M3.25 13V6a2 2 0 0 1 2-2h3.03a1.5 1.5 0 0 1 1.17.56l1.1 1.38a1.5 1.5 0 0 0 1.17.56h5.03"}],
  ["path", {"d":"M8.72 10h10.81a1.5 1.5 0 0 1 1.45 1.9l-1.93 7a1.5 1.5 0 0 1-1.44 1.1H5.57a1.5 1.5 0 0 1-1.37-2.12l3.15-7A1.5 1.5 0 0 1 8.72 10"}],
]

const FolderOpenIcon: Icon = /* @__PURE__ */ createIcon("folder-open", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M4.75 4h3.24a1.5 1.5 0 0 1 1.21.62l1.1 1.51a1.5 1.5 0 0 0 1.21.62h7.24a2.5 2.5 0 0 1 2.5 2.5v8.25a2.5 2.5 0 0 1-2.5 2.5H5.25a2.5 2.5 0 0 1-2.5-2.5V6a2 2 0 0 1 2-2"}],
]

const FolderIcon: Icon = /* @__PURE__ */ createIcon("folder", iconNode2)

/** The button that opens the menu. Pass `render={<Button />}` to use your own element. */
function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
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

const iconNode3: IconNode = [
  ["path", {"d":"m7.5 9 3.09-3.09a2 2 0 0 1 2.82 0L16.5 9"}],
  ["path", {"d":"m7.5 15 3.09 3.09a2 2 0 0 0 2.82 0L16.5 15"}],
]

const ChevronsUpDownIcon: Icon = /* @__PURE__ */ createIcon("chevrons-up-down", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Root and trigger
 * -----------------------------------------------------------------------------------------------*/

/** Root. Controlled with `open` and `onOpenChange`, or uncontrolled. Modal by default. */
function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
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

/* -------------------------------------------------------------------------------------------------
 * Content
 * -----------------------------------------------------------------------------------------------*/

interface MenuContentProps extends MenuPrimitive.Popup.Props {
  /** Default `bottom`. Flips when there is no room. */
  side?: MenuPrimitive.Positioner.Props["side"]
  /** Default `start`, so the menu lines up with the trigger's leading edge. */
  align?: MenuPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
  container?: MenuPrimitive.Portal.Props["container"]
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

/** The floating list. Portalled, positioned and at least as wide as its trigger. */
function MenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  container,
  className,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            popupSurface,
            popupMotion,
            "chatcn-scroll min-w-[max(11rem,var(--anchor-width))] overflow-y-auto p-1",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/** Groups radio items. Controlled with `value` and `onValueChange`. */
function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
}

const NONE = "__chatcn-none__"

/** Names the group it sits in. Must be inside a `MenuGroup` or `MenuRadioGroup`. Sentence case. */
function MenuLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-label"
      className={cn(
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-7 items-center gap-1.5 px-2 font-medium select-none",
        "[&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Geometry: a 12 px container with 4 px padding holds 8 px items, so the radii stay concentric.
 * Highlight is instant: menus are used too often for an animated hover.
 * -----------------------------------------------------------------------------------------------*/

const item = cn(
  "group/menu-item rounded-(--chatcn-radius-md) relative flex min-h-8 w-full cursor-default items-center gap-2 px-2 py-1.5",
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) text-start outline-none select-none",
  "data-[highlighted]:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill)",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&>svg]:text-(color:--chatcn-fg-subtle) data-[highlighted]:[&>svg]:text-(color:--chatcn-fg) [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  "pointer-coarse:min-h-11",
)

/** Reserved slot at the end of the row, so checking an item never shifts its label. */
function IndicatorSlot({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden="true" className="ms-auto grid size-4 shrink-0 place-items-center ps-1">
      {children}
    </span>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode4)

/** One choice of a radio group. The check sits at the end of the row. */
function MenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props & { children?: React.ReactNode }) {
  return (
    <MenuPrimitive.RadioItem data-slot="menu-radio-item" className={cn(item, className)} {...props}>
      {children}
      <IndicatorSlot>
        <MenuPrimitive.RadioItemIndicator className="text-(color:--chatcn-fg) grid place-items-center">
          <CheckIcon />
        </MenuPrimitive.RadioItemIndicator>
      </IndicatorSlot>
    </MenuPrimitive.RadioItem>
  )
}

const iconNode5: IconNode = [
  ["path", {"d":"M13 7.75a4 4 0 1 1-8 0 4 4 0 1 1 8 0"}],
  ["path", {"d":"M2.5 21v-1.5a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4V21"}],
  ["path", {"d":"M15.52 3.76a3.5 3.5 0 0 1 3.73 3.49 3.5 3.5 0 0 1-3.21 3.49"}],
  ["path", {"d":"M21.25 21v-3.75a3.75 3.75 0 0 0-3.75-3.75"}],
]

const UsersIcon: Icon = /* @__PURE__ */ createIcon("users", iconNode5)

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn("bg-(color:--chatcn-border) -mx-1 my-1 h-px", className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Structure
 * -----------------------------------------------------------------------------------------------*/

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />
}

/* -------------------------------------------------------------------------------------------------
 * Items
 * -----------------------------------------------------------------------------------------------*/

interface MenuItemProps extends MenuPrimitive.Item.Props {
  /** Indent the label to line up with items that have an icon. */
  inset?: boolean
}

/** An action. Put an icon first and a `MenuShortcut` last; both are styled for you. */
function MenuItem({ className, inset, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      className={cn(item, inset && "ps-8", className)}
      {...props}
    />
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"M5.75 7a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
  ["path", {"d":"M14.25 7H21"}],
  ["path", {"d":"M12.75 17a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
  ["path", {"d":"M3 17h6.75"}],
]

const Settings2Icon: Icon = /* @__PURE__ */ createIcon("settings-2", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]

const PlusIcon: Icon = /* @__PURE__ */ createIcon("plus", iconNode7)

/**
 * Switches the project a sidebar shows. Each project lists its knowledge files and whether it
 * has instructions, so picking one says what context the next chat starts with.
 */
export function ProjectSwitcher({
  projects,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onCreate,
  onManage,
  allowNone = true,
  noneLabel = "No project",
  loading = false,
  disabled = false,
  compact = false,
  side = "bottom",
  align = "start",
  label = "Projects",
  open,
  defaultOpen,
  onOpenChange,
  className,
}: ProjectSwitcherProps) {
  const [valueState, setValueState] = React.useState<string | null>(defaultValue)
  const value = valueProp !== undefined ? valueProp : valueState
  const current = projects.find((p) => p.id === value) ?? null

  const change = (next: string | null) => {
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }

  const name = current?.name ?? noneLabel
  const Glyph = current ? FolderOpenIcon : FolderIcon

  const trigger = (
    <MenuTrigger
      disabled={disabled || loading}
      aria-label={compact ? `${label}: ${name}` : undefined}
      data-slot="project-switcher-trigger"
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-md) text-(color:--chatcn-fg) flex min-w-0 items-center outline-none select-none",
        "ease-(--chatcn-ease-standard) hover:bg-(color:--chatcn-fill) data-[popup-open]:bg-(color:--chatcn-fill-hover) transition-[background-color] duration-150",
        "disabled:pointer-events-none disabled:opacity-60",
        compact
          ? "size-9 justify-center pointer-coarse:size-11"
          : "h-9 w-full gap-2 ps-2 pe-1.5 pointer-coarse:h-11",
        className,
      )}
    >
      {loading ? (
        <Spinner className="text-(color:--chatcn-fg-subtle) size-4" />
      ) : (
        <Glyph aria-hidden="true" className="text-(color:--chatcn-fg-muted) size-4 shrink-0" />
      )}
      {compact ? null : (
        <>
          <span className="flex min-w-0 flex-1 flex-col text-start">
            <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] truncate font-medium">
              {loading ? "Loading projects…" : name}
            </span>
          </span>
          <ChevronsUpDownIcon
            aria-hidden="true"
            className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0"
          />
        </>
      )}
    </MenuTrigger>
  )

  return (
    <Menu open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)}>
      {compact ? (
        <Tooltip content={name} side="right">
          {trigger}
        </Tooltip>
      ) : (
        trigger
      )}
      <MenuContent side={side} align={align} className="w-72">
        <MenuRadioGroup
          value={value ?? NONE}
          onValueChange={(next) => change(next === NONE ? null : (next as string))}
        >
          <MenuLabel>{label}</MenuLabel>
          {projects.length === 0 ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-2 pt-0.5 pb-2 text-pretty">
              No projects yet. A project keeps chats, files and instructions together.
            </p>
          ) : null}
          {projects.map((project) => (
            <MenuRadioItem
              key={project.id}
              value={project.id}
              disabled={project.disabled}
              className="items-start py-2"
            >
              <FolderIcon className="mt-0.5" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate">{project.name}</span>
                  {project.shared ? (
                    <span className="text-(color:--chatcn-fg-subtle) inline-flex shrink-0 items-center">
                      <UsersIcon aria-hidden="true" className="size-3.5!" />
                      <span className="sr-only">Shared</span>
                    </span>
                  ) : null}
                </span>
                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex items-center gap-1.5 tabular-nums">
                  {project.indexingCount ? <Spinner className="size-3" /> : null}
                  {projectMeta(project)}
                </span>
              </span>
            </MenuRadioItem>
          ))}
          {allowNone ? (
            <>
              {projects.length ? <MenuSeparator /> : null}
              <MenuRadioItem value={NONE}>
                <FolderIcon className="opacity-60" />
                <span className="min-w-0 flex-1 truncate">{noneLabel}</span>
              </MenuRadioItem>
            </>
          ) : null}
        </MenuRadioGroup>
        {onCreate || (onManage && current) ? (
          <>
            <MenuSeparator />
            <MenuGroup>
              {onManage && current ? (
                <MenuItem onClick={() => onManage(current.id)}>
                  <Settings2Icon />
                  Project settings…
                </MenuItem>
              ) : null}
              {onCreate ? (
                <MenuItem onClick={onCreate}>
                  <PlusIcon />
                  New project…
                </MenuItem>
              ) : null}
            </MenuGroup>
          </>
        ) : null}
      </MenuContent>
    </Menu>
  )
}

export default ProjectSwitcher
