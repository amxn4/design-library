"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { createPortal } from "react-dom"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-canvas")) {
  const style = document.createElement("style")
  style.id = "chatcn-canvas"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

type CanvasBlockType = "title" | "heading" | "paragraph"

export interface CanvasBlock {
  id: string
  type: CanvasBlockType
  text: string
}

/** A suggested edit: replace `text.slice(from, to)` of one block with `insert`. */
export interface CanvasSuggestion {
  id: string
  blockId: string
  /** Start offset in the block text. */
  from: number
  /** End offset. Equal to `from` for a pure insertion. */
  to: number
  /** Replacement text. Empty for a pure deletion. Grows while `status` is `streaming`. */
  insert: string
  status?: "streaming" | "ready"
  /** A few words on why, shown next to Accept and Reject. */
  reason?: string
}

export interface CanvasVersion {
  id: string
  label: string
  createdAt: number
  blocks: CanvasBlock[]
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** A selection inside the canvas, mapped back to blocks and offsets. */
export interface CanvasSelectionInfo {
  text: string
  /** Blocks the selection touches, in order. */
  blockIds: string[]
  start: { blockId: string; offset: number }
  end: { blockId: string; offset: number }
  range: Range
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

interface SelectionToolbarAction {
  id: string
  label: string
  icon?: React.ReactNode
}

export interface CanvasProps extends Omit<React.ComponentProps<"div">, "title" | "onChange"> {
  /** Document name in the header. */
  title?: React.ReactNode
  blocks: CanvasBlock[]
  /** Called with the parsed blocks after every edit. Omit it for a read-only canvas. */
  onBlocksChange?: (blocks: CanvasBlock[]) => void
  suggestions?: CanvasSuggestion[]
  onAccept?: (id: string) => void
  onReject?: (id: string) => void
  onAcceptAll?: () => void
  onRejectAll?: () => void
  /** Shows Stop while suggestions stream. */
  onStop?: () => void
  /** Status while suggestions stream. Defaults to "Suggesting edits". */
  writingLabel?: string
  versions?: CanvasVersion[]
  currentVersionId?: string
  onRestoreVersion?: (id: string) => void
  /** Ask about a selection. Turns on the Ask field in the selection toolbar. */
  onAsk?: (question: string, selection: CanvasSelectionInfo) => void
  /** Rewrite, Explain and Copy from the selection toolbar. */
  onSelectionAction?: (action: string, selection: CanvasSelectionInfo) => void
  selectionActions?: SelectionToolbarAction[]
  readOnly?: boolean
  placeholder?: string
  /** A line above the document, for example what the agent is doing. */
  notice?: React.ReactNode
  /** Extra header actions. */
  actions?: React.ReactNode
  /** Words per minute for the reading time. Defaults to 230. */
  wordsPerMinute?: number
}

/* -------------------------------------------------------------------------------------------------
 * Review rendering
 * -----------------------------------------------------------------------------------------------*/

interface Recent {
  blockId: string
  from: number
  to: number
  fading: boolean
}

/** End margin the actions need (gap, leader, two buttons, a little air) before they dock. */
const MARGIN_ROOM = 104

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Space between the text column and the margin actions. */
const MARGIN_GAP = 8

let blockSeq = 0

const newBlockId = () => `b-${Date.now().toString(36)}-${(++blockSeq).toString(36)}`

/** Reads blocks back out of the editable DOM, repairing ids the browser cloned on Enter. */
function parseBlocks(root: HTMLElement): CanvasBlock[] {
  const out: CanvasBlock[] = []
  const seen = new Set<string>()
  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? ""
      if (text.trim()) out.push({ id: newBlockId(), type: "paragraph", text })
      continue
    }
    if (!(node instanceof HTMLElement)) continue
    const tag = node.tagName
    const type = tag === "H1" ? "title" : tag === "H2" || tag === "H3" ? "heading" : "paragraph"
    let id = node.dataset.blockId
    if (!id || seen.has(id)) {
      id = newBlockId()
      node.dataset.blockId = id
    }
    seen.add(id)
    out.push({ id, type, text: (node.textContent ?? "").replace(/ /g, " ") })
  }
  return out
}

/** Offset of a DOM boundary inside a block element, in characters of its text. */
function offsetIn(block: HTMLElement, node: Node, offset: number) {
  const r = document.createRange()
  r.selectNodeContents(block)
  r.setEnd(node, offset)
  return r.toString().length
}

interface ChatcnCanvasSelection {
  /** The selected text, trimmed. */
  text: string
  /** A copy of the selected range. Survives focus moving into a toolbar. */
  range: Range
  /** Viewport rect around the whole selection. Updates on scroll and resize. */
  rect: DOMRect
  /** How the selection was made. Keyboard selections show without animation. */
  source: "pointer" | "keyboard"
}

function selectionInfo(root: HTMLElement, sel: ChatcnCanvasSelection): CanvasSelectionInfo | null {
  const { range } = sel
  const blockOf = (n: Node) =>
    (n instanceof HTMLElement ? n : n.parentElement)?.closest<HTMLElement>("[data-block-id]") ??
    null
  const startEl = blockOf(range.startContainer)
  const endEl = blockOf(range.endContainer)
  if (!startEl || !endEl || !root.contains(startEl)) return null
  const all = Array.from(root.querySelectorAll<HTMLElement>("[data-block-id]"))
  const a = all.indexOf(startEl)
  const b = all.indexOf(endEl)
  return {
    text: sel.text,
    blockIds: all.slice(a, b + 1).map((el) => el.dataset.blockId as string),
    start: {
      blockId: startEl.dataset.blockId as string,
      offset: offsetIn(startEl, range.startContainer, range.startOffset),
    },
    end: {
      blockId: endEl.dataset.blockId as string,
      offset: offsetIn(endEl, range.endContainer, range.endOffset),
    },
    range,
  }
}

function countWords(blocks: CanvasBlock[]) {
  let n = 0
  for (const b of blocks) n += b.text.split(/\s+/).filter(Boolean).length
  return n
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
  ["path", {"d":"m18 14.75-4.23-4.23a2.5 2.5 0 0 0-3.54 0L6 14.75"}],
]

const ChevronUpIcon: Icon = /* @__PURE__ */ createIcon("chevron-up", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode2)

/* -------------------------------------------------------------------------------------------------
 * Root and trigger
 * -----------------------------------------------------------------------------------------------*/

/** Root. Controlled with `open` and `onOpenChange`, or uncontrolled. Modal by default. */
function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
}

/** The button that opens the menu. Pass `render={<Button />}` to use your own element. */
function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

const iconNode3: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
  ["path", {"d":"M12 8v3.14a1.5 1.5 0 0 0 .74 1.29L15 13.75"}],
]

const HistoryIcon: Icon = /* @__PURE__ */ createIcon("history", iconNode3)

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

/** Groups radio items. Controlled with `value` and `onValueChange`. */
function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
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

function relativeTime(at: number, now: number) {
  const s = Math.round((now - at) / 1000)
  if (s < 45) return "Just now"
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(at)
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode5: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode5)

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

/**
 * The only shimmer in chatcn: a status label such as "Thinking". Static under reduced motion.
 * Pass `active={false}` to settle it into plain subtle text.
 */
export function ShimmerText({
  active = true,
  className,
  ...props
}: React.ComponentProps<"span"> & { active?: boolean }) {
  return (
    <span
      data-slot="shimmer-text"
      className={cn("font-medium", active ? "chatcn-shimmer" : "text-(color:--chatcn-fg-subtle)", className)}
      {...props}
    />
  )
}

/** What a suggestion does, for when it carries no reason. */
const editLabel = (s: CanvasSuggestion) =>
  s.reason ?? (s.to <= s.from ? "Insert text" : s.insert ? "Replace text" : "Delete text")

const iconNode6: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode6)

const blockClass = cn(
  "[&>h1]:text-[2rem]/[2.5rem] h1]:tracking-[-0.028em] [&>h1]:text-(color:--chatcn-fg) [&>h1]:mb-6 [&>h1]:font-semibold [&>h1]:text-balance",
  "[&>h2]:text-[1.25rem]/[1.75rem] h2]:tracking-[-0.018em] [&>h2]:text-(color:--chatcn-fg) [&>h2]:mt-9 [&>h2]:mb-3 [&>h2]:font-semibold [&>h2]:text-balance",
  "[&>p]:text-[1rem]/[1.5rem] p]:tracking-[-0.01em] [&>p]:text-(color:--chatcn-fg) [&>p]:mb-4 [&>p]:leading-[1.625rem] [&>p]:text-pretty",
  "[&>*:first-child]:mt-0",
)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const BLOCK_TAG = { title: "h1", heading: "h2", paragraph: "p" } as const

type StreamingCaretStatus = "streaming" | "waiting" | "done"

interface StreamingCaretProps extends Omit<React.ComponentProps<"span">, "children"> {
  /**
   * `streaming` is solid, `waiting` blinks slowly, `done` removes the caret. Defaults to
   * `streaming`.
   */
  status?: StreamingCaretStatus
  /**
   * Pass the streamed text (or anything that changes with each token). While it keeps changing
   * the caret stays solid; once it holds still for `idleMs` the caret starts to blink.
   */
  activity?: unknown
  /** Quiet time before the caret switches to blinking. Defaults to 600 ms. */
  idleMs?: number
}

/**
 * The signature mark: a small rounded square that means "the model is writing here". It sits on
 * the text baseline at 0.55em, so it scales with whatever text it follows. Solid while tokens flow,
 * a slow 1.2 s blink only while waiting, gone when done. Static under reduced motion.
 */
function StreamingCaret({
  status = "streaming",
  activity,
  idleMs = 600,
  className,
  ...props
}: StreamingCaretProps) {
  const [idle, setIdle] = React.useState(false)
  const tracking = activity !== undefined && status === "streaming"

  React.useEffect(() => {
    if (!tracking) return
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), idleMs)
    return () => window.clearTimeout(id)
  }, [activity, tracking, idleMs])

  if (status === "done") return null
  const blinking = status === "waiting" || (tracking && idle)

  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      data-caret-state={blinking ? "waiting" : "streaming"}
      className={cn(
        "bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[0.12em] align-baseline forced-colors:bg-[CanvasText]",
        blinking &&
          "animate-[chatcn-caret-blink_1.2s_steps(1,end)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

function ReviewBlock({
  block,
  suggestions,
  activeId,
  recent,
  onActivate,
  onKeyDown,
}: {
  block: CanvasBlock
  suggestions: CanvasSuggestion[]
  activeId?: string
  recent?: Recent
  onActivate: (id: string, pointer: boolean) => void
  onKeyDown: (event: React.KeyboardEvent, id: string) => void
}) {
  const Tag = BLOCK_TAG[block.type]
  const list = suggestions.filter((s) => s.blockId === block.id).sort((a, b) => a.from - b.from)
  const parts: React.ReactNode[] = []
  let at = 0
  const plain = (from: number, to: number) => {
    if (to <= from) return
    const text = block.text.slice(from, to)
    // The span an accepted edit just produced holds a fill for a moment, then fades.
    if (recent && recent.blockId === block.id && recent.from < to && recent.to > from) {
      const a = Math.max(from, recent.from)
      const b = Math.min(to, recent.to)
      parts.push(block.text.slice(from, a))
      parts.push(
        <span
          key={`recent-${a}`}
          className={cn(
            "rounded-(--chatcn-radius-xs) ease-(--chatcn-ease-out-soft) box-decoration-clone transition-[background-color] duration-300",
            recent.fading ? "bg-transparent" : "bg-(color:--chatcn-fill-active)",
          )}
        >
          {block.text.slice(a, b)}
        </span>,
      )
      parts.push(block.text.slice(b, to))
      return
    }
    parts.push(text)
  }
  for (const s of list) {
    if (s.from < at) continue
    plain(at, s.from)
    const removed = block.text.slice(s.from, s.to)
    const active = s.id === activeId
    const streaming = s.status === "streaming"
    parts.push(
      // biome-ignore lint/a11y/useSemanticElements: an inline span inside prose; fieldset is a block
      <span
        key={s.id}
        data-suggestion-id={s.id}
        data-active={active || undefined}
        data-streaming={streaming || undefined}
        role="group"
        aria-roledescription="suggested edit"
        aria-label={
          removed && s.insert
            ? `Replace "${removed}" with "${s.insert}"`
            : removed
              ? `Delete "${removed}"`
              : `Insert "${s.insert}"`
        }
        aria-keyshortcuts={streaming ? undefined : "Enter Delete"}
        tabIndex={streaming ? -1 : active ? 0 : -1}
        onPointerEnter={() => !streaming && onActivate(s.id, true)}
        onFocus={() => !streaming && onActivate(s.id, false)}
        onKeyDown={(event) => onKeyDown(event, s.id)}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-xs) box-decoration-clone outline-none",
          "ease-(--chatcn-ease-standard) transition-[background-color] duration-150",
          active && !streaming ? "bg-(color:--chatcn-fill-active)" : "hover:bg-(color:--chatcn-fill-hover)",
          "focus-visible:outline-2 focus-visible:outline-offset-1",
        )}
      >
        {removed ? (
          <del className="text-(color:--chatcn-fg-muted) decoration-(color:--chatcn-fg-muted)/70 decoration-1">
            {removed}
          </del>
        ) : null}
        {s.insert ? (
          <ins
            className={cn(
              "text-(color:--chatcn-fg) decoration-(color:--chatcn-fg) underline decoration-[1.5px] underline-offset-[0.2em]",
              removed && "ms-1",
            )}
          >
            {s.insert}
          </ins>
        ) : null}
        {streaming ? <StreamingCaret activity={s.insert} /> : null}
      </span>,
    )
    at = s.to
  }
  plain(at, block.text.length)
  return (
    <Tag data-block-id={block.id}>
      {parts.length > 0 && block.text.length + list.length > 0 ? parts : <br />}
    </Tag>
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

const iconNode7: IconNode = [
  ["path", {"d":"M6 3.5h12a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H8.53a1.5 1.5 0 0 0-.94.33l-2.56 2.05A1.25 1.25 0 0 1 3 18.4V6.5a3 3 0 0 1 3-3"}],
]

const MessageSquareIcon: Icon = /* @__PURE__ */ createIcon("message-square", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l7.88-7.89a2.5 2.5 0 0 1 3.54 0 2.5 2.5 0 0 1 0 3.54l-7.89 7.88a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m11.49 8.98 3.53 3.53"}],
  ["path", {"d":"M13.5 20.75h7"}],
]

const PenLineIcon: Icon = /* @__PURE__ */ createIcon("pen-line", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M9.34 9.04a2.75 2.75 0 1 1 4.04 3.09L12 13.5"}],
  ["path", {"d":"M12 16.75h.01"}],
]

const CircleHelpIcon: Icon = /* @__PURE__ */ createIcon("circle-help", iconNode9)

const DEFAULT_ACTIONS: SelectionToolbarAction[] = [
  { id: "ask", label: "Ask", icon: <MessageSquareIcon /> },
  { id: "rewrite", label: "Rewrite", icon: <PenLineIcon /> },
  { id: "explain", label: "Explain", icon: <CircleHelpIcon /> },
  { id: "copy", label: "Copy", icon: <CopyIcon /> },
]

interface SelectionToolbarProps {
  /** The element whose text selections get the toolbar. */
  target: React.RefObject<HTMLElement | null>
  /**
   * Actions in order. Defaults to Ask, Rewrite, Explain and Copy. `ask` opens a question field
   * when `onAsk` is set; `copy` copies the selection and confirms in place.
   */
  actions?: SelectionToolbarAction[]
  /** Any action except `ask` with `onAsk` set. The toolbar closes afterwards, except for Copy. */
  onAction?: (action: string, selection: ChatcnCanvasSelection) => void
  /** Called with the question typed into the Ask field. */
  onAsk?: (question: string, selection: ChatcnCanvasSelection) => void
  askPlaceholder?: string
  disabled?: boolean
  /** Ignore selections shorter than this. Defaults to 2 characters. */
  minLength?: number
  className?: string
}

interface UseChatcnCanvasSelectionOptions {
  enabled?: boolean
  /** Ignore selections shorter than this many characters. Defaults to 1. */
  minLength?: number
}

interface UseChatcnCanvasSelectionResult {
  selection: ChatcnCanvasSelection | null
  /** Hide until the selection changes, for example after Esc. */
  dismiss: () => void
  /**
   * Hold the current selection while focus is elsewhere, for example in an Ask field, which
   * would otherwise collapse it.
   */
  setFrozen: (frozen: boolean) => void
  /** Put the held range back into the document and focus the target. */
  restore: () => void
}

const rangeKey = (r: Range) =>
  `${r.startOffset}:${r.endOffset}:${r.toString().length}:${r.startContainer.textContent?.length ?? 0}`

/**
 * Tracks a non-empty text selection inside `ref`. Pointer selections report once the button is
 * released, so nothing chases the cursor mid-drag; keyboard selections (Shift plus arrows)
 * report on every change, flagged `keyboard` so the UI can skip animation.
 */
function useChatcnCanvasSelection(
  ref: React.RefObject<HTMLElement | null>,
  { enabled = true, minLength = 1 }: UseChatcnCanvasSelectionOptions = {},
): UseChatcnCanvasSelectionResult {
  const [selection, setSelection] = React.useState<ChatcnCanvasSelection | null>(null)
  const source = React.useRef<"pointer" | "keyboard">("pointer")
  const pointerDown = React.useRef(false)
  const frozen = React.useRef(false)
  const dismissedKey = React.useRef<string | null>(null)
  const current = React.useRef<ChatcnCanvasSelection | null>(null)
  current.current = selection

  React.useEffect(() => {
    if (!enabled) {
      setSelection(null)
      return
    }
    const read = () => {
      if (frozen.current) return
      const target = ref.current
      const sel = document.getSelection()
      if (!target || !sel || sel.rangeCount === 0 || sel.isCollapsed) return setSelection(null)
      const range = sel.getRangeAt(0)
      if (!target.contains(range.commonAncestorContainer)) return setSelection(null)
      const text = sel.toString().trim()
      if (text.length < minLength) return setSelection(null)
      const key = rangeKey(range)
      if (dismissedKey.current === key) return
      dismissedKey.current = null
      setSelection({
        text,
        range: range.cloneRange(),
        rect: range.getBoundingClientRect(),
        source: source.current,
      })
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = ref.current
      if (!target || !(event.target instanceof Node) || !target.contains(event.target)) return
      pointerDown.current = true
      source.current = "pointer"
      if (!frozen.current) setSelection(null)
    }
    const onPointerUp = () => {
      if (!pointerDown.current) return
      pointerDown.current = false
      // The selection settles after pointerup in some browsers.
      requestAnimationFrame(read)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof Node && ref.current?.contains(event.target))
        source.current = "keyboard"
    }
    const onSelectionChange = () => {
      if (pointerDown.current) return
      read()
    }
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const sel = current.current
        if (sel) setSelection({ ...sel, rect: sel.range.getBoundingClientRect() })
      })
    }

    document.addEventListener("pointerdown", onPointerDown, true)
    document.addEventListener("pointerup", onPointerUp, true)
    document.addEventListener("keydown", onKeyDown, true)
    document.addEventListener("selectionchange", onSelectionChange)
    window.addEventListener("scroll", onScroll, { capture: true, passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true)
      document.removeEventListener("pointerup", onPointerUp, true)
      document.removeEventListener("keydown", onKeyDown, true)
      document.removeEventListener("selectionchange", onSelectionChange)
      window.removeEventListener("scroll", onScroll, { capture: true })
      window.removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [ref, enabled, minLength])

  const dismiss = React.useCallback(() => {
    const sel = current.current
    if (sel) dismissedKey.current = rangeKey(sel.range)
    frozen.current = false
    setSelection(null)
  }, [])

  const setFrozen = React.useCallback((value: boolean) => {
    frozen.current = value
  }, [])

  const restore = React.useCallback(() => {
    const sel = current.current
    frozen.current = false
    if (!sel) return
    const target = ref.current
    target?.focus({ preventScroll: true })
    const docSel = document.getSelection()
    docSel?.removeAllRanges()
    docSel?.addRange(sel.range)
  }, [ref])

  return { selection, dismiss, setFrozen, restore }
}

type Phase = "enter" | "idle" | "exit"

const GAP = 8

const EDGE = 8

/* -------------------------------------------------------------------------------------------------
 * Highlight
 *
 * While the Ask field has focus the real selection is gone, so the range is painted with the CSS
 * Custom Highlight API instead. Browsers without it simply show no highlight.
 * -----------------------------------------------------------------------------------------------*/

const HIGHLIGHT = "chatcn-selection"

function paintHighlight(range: Range | null) {
  const registry = (globalThis.CSS as unknown as { highlights?: Map<string, unknown> } | undefined)
    ?.highlights
  const HighlightCtor = (globalThis as unknown as { Highlight?: new (r: Range) => unknown })
    .Highlight
  if (!registry || !HighlightCtor) return
  if (range) registry.set(HIGHLIGHT, new HighlightCtor(range))
  else registry.delete(HIGHLIGHT)
}

const highlightCss = `::highlight(${HIGHLIGHT}) { background-color: var(--chatcn-alpha-300); color: inherit; }`

const iconNode10: IconNode = [
  ["path", {"d":"m18.5 11.5-4.73-4.73a2.5 2.5 0 0 0-3.54 0L5.5 11.5"}],
  ["path", {"d":"M12 19v-9"}],
]

const ArrowUpIcon: Icon = /* @__PURE__ */ createIcon("arrow-up", iconNode10)

/* -------------------------------------------------------------------------------------------------
 * SelectionToolbar
 * -----------------------------------------------------------------------------------------------*/

/**
 * A floating toolbar over selected text: Ask, Rewrite, Explain and Copy. A pointer selection
 * brings it in over 150 ms (opacity and 4 px toward the text); a keyboard selection shows it
 * instantly, and it follows Shift plus arrow keys without animating. Tab moves into it, Esc
 * hands focus and the selection back to the text.
 */
function SelectionToolbar({
  target,
  actions = DEFAULT_ACTIONS,
  onAction,
  onAsk,
  askPlaceholder = "Ask about this…",
  disabled = false,
  minLength = 2,
  className,
}: SelectionToolbarProps) {
  const { selection, dismiss, setFrozen, restore } = useChatcnCanvasSelection(target, {
    enabled: !disabled,
    minLength,
  })
  const [shown, setShown] = React.useState<ChatcnCanvasSelection | null>(null)
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [asking, setAsking] = React.useState(false)
  const [question, setQuestion] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [pos, setPos] = React.useState<{ top: number; left: number; side: "top" | "bottom" }>()
  const [mounted, setMounted] = React.useState(false)
  const barRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const instant = React.useRef(false)
  const shownRef = React.useRef(shown)
  shownRef.current = shown

  React.useEffect(() => setMounted(true), [])

  // Show, follow and hide. Entering animates only for pointer selections.
  React.useEffect(() => {
    if (selection) {
      const appearing = !shownRef.current
      setShown(selection)
      if (!appearing) return setPhase("idle")
      if (selection.source === "keyboard") return setPhase("idle")
      setPhase("enter")
      let inner = 0
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setPhase("idle"))
      })
      return () => {
        cancelAnimationFrame(outer)
        cancelAnimationFrame(inner)
      }
    }
    if (!shownRef.current || asking) return
    if (instant.current) {
      instant.current = false
      setShown(null)
      setPhase("idle")
      return
    }
    setPhase("exit")
    const id = window.setTimeout(() => {
      setShown(null)
      setPhase("idle")
    }, 110)
    return () => window.clearTimeout(id)
  }, [selection, asking])

  // Measure and place: above the selection, centered, flipped below when there is no room.
  React.useLayoutEffect(() => {
    const bar = barRef.current
    if (!shown || !bar) return
    const { width, height } = bar.getBoundingClientRect()
    const r = shown.rect
    const side = r.top - height - GAP < EDGE ? "bottom" : "top"
    const top = side === "top" ? r.top - height - GAP : r.bottom + GAP
    const left = Math.min(
      Math.max(EDGE, r.left + r.width / 2 - width / 2),
      window.innerWidth - width - EDGE,
    )
    setPos({ top, left, side })
  }, [shown, asking])

  React.useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copied])

  React.useEffect(() => {
    paintHighlight(asking && shown ? shown.range : null)
    if (asking) inputRef.current?.focus({ preventScroll: true })
    return () => paintHighlight(null)
  }, [asking, shown])

  // Tab from the text moves into the toolbar, which works as a single tab stop.
  React.useEffect(() => {
    const el = target.current
    if (!el || !shown || asking) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey)
        return
      const first = barRef.current?.querySelector<HTMLElement>("button")
      if (!first) return
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
    el.addEventListener("keydown", onKey)
    return () => el.removeEventListener("keydown", onKey)
  }, [target, shown, asking])

  const close = (viaKeyboard: boolean) => {
    instant.current = viaKeyboard
    setAsking(false)
    setQuestion("")
    dismiss()
  }

  const backToText = () => {
    instant.current = true
    setAsking(false)
    setQuestion("")
    dismiss()
    restore()
  }

  const run = (action: SelectionToolbarAction, event: React.MouseEvent) => {
    if (!shown) return
    const keyboard = event.detail === 0
    if (action.id === "ask" && onAsk) {
      setFrozen(true)
      setAsking(true)
      return
    }
    if (action.id === "copy") {
      void navigator.clipboard?.writeText(shown.text).then(() => setCopied(true))
      onAction?.("copy", shown)
      return
    }
    onAction?.(action.id, shown)
    close(keyboard)
  }

  const submit = () => {
    const q = question.trim()
    if (!q || !shown) return
    onAsk?.(q, shown)
    setFrozen(false)
    close(true)
  }

  if (!mounted || !shown) return null

  const offsetIn = pos?.side === "bottom" ? "-translate-y-1" : "translate-y-1"

  return createPortal(
    <>
      <style href="chatcn-selection-toolbar" precedence="default">
        {highlightCss}
      </style>
      <div
        ref={barRef}
        role="toolbar"
        aria-label="Selection actions"
        aria-orientation="horizontal"
        data-slot="selection-toolbar"
        data-side={pos?.side}
        data-phase={phase}
        data-source={shown.source}
        onMouseDown={(event) => {
          // Keep the text selection alive while clicking buttons.
          if (!(event.target instanceof HTMLInputElement)) event.preventDefault()
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault()
            event.stopPropagation()
            backToText()
            return
          }
          if (asking) return
          const buttons = Array.from(barRef.current?.querySelectorAll<HTMLElement>("button") ?? [])
          const i = buttons.indexOf(document.activeElement as HTMLElement)
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
          const step: Record<string, number> = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }
          if (event.key in step) {
            event.preventDefault()
            buttons[(i + (step[event.key] as number) + buttons.length) % buttons.length]?.focus()
          } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault()
            buttons[event.key === "Home" ? 0 : buttons.length - 1]?.focus()
          } else if (event.key === "Tab") {
            event.preventDefault()
            backToText()
          }
        }}
        style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
        className={cn(
          "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) fixed z-50 flex items-center gap-0.5 p-1",
          "forced-colors:outline-1 forced-colors:outline-solid",
          "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-150 motion-reduce:translate-none",
          phase === "enter" && cn("opacity-0", offsetIn),
          phase === "exit" && "opacity-0 duration-110",
          shown.source === "keyboard" && phase !== "exit" && "transition-none",
          !pos && "invisible",
          className,
        )}
      >
        {asking ? (
          <form
            className="flex w-80 max-w-[calc(100vw-2rem)] items-center gap-1 ps-2"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <MessageSquareIcon
              aria-hidden="true"
              className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0"
            />
            <input
              ref={inputRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                // Enter during IME composition picks a candidate; it never sends.
                if (event.key === "Enter" && event.nativeEvent.isComposing) event.preventDefault()
              }}
              placeholder={askPlaceholder}
              aria-label="Ask about the selected text"
              className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) h-7 min-w-0 flex-1 bg-transparent outline-none"
            />
            <Button
              type="submit"
              size="icon-sm"
              variant="solid"
              aria-label="Ask"
              disabled={!question.trim()}
              className="pointer-coarse:size-11"
            >
              <ArrowUpIcon />
            </Button>
          </form>
        ) : (
          actions.map((action, i) => {
            const isCopy = action.id === "copy"
            return (
              <React.Fragment key={action.id}>
                {isCopy && i > 0 ? (
                  <span aria-hidden="true" className="bg-(color:--chatcn-border) mx-0.5 h-4 w-px shrink-0" />
                ) : null}
                <button
                  type="button"
                  tabIndex={i === 0 ? 0 : -1}
                  onClick={(event) => run(action, event)}
                  aria-label={isCopy && copied ? "Copied" : undefined}
                  className={cn(
                    "chatcn-focus rounded-(--chatcn-radius-md) inline-flex h-7 shrink-0 items-center gap-1.5 px-2 select-none",
                    "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) font-medium",
                    "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100",
                    "pointer-coarse:h-11 [&_svg]:size-3.5 [&_svg]:shrink-0",
                  )}
                >
                  {isCopy ? (
                    <span className="relative grid size-3.5 place-items-center" aria-hidden="true">
                      <CopyIcon
                        className={cn(
                          "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                          copied ? "scale-75 opacity-0 blur-[2px]" : "opacity-100",
                        )}
                      />
                      <CheckIcon
                        className={cn(
                          "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                          copied ? "opacity-100" : "scale-75 opacity-0 blur-[2px]",
                        )}
                      />
                    </span>
                  ) : (
                    <span aria-hidden="true" className="grid">
                      {action.icon}
                    </span>
                  )}
                  {action.label}
                </button>
              </React.Fragment>
            )
          })
        )}
        <span aria-live="polite" className="sr-only">
          {copied
            ? "Copied"
            : shown.source === "keyboard" && !asking
              ? "Text selected. Press Tab for actions."
              : ""}
        </span>
      </div>
    </>,
    document.body,
  )
}

/* -------------------------------------------------------------------------------------------------
 * Canvas
 * -----------------------------------------------------------------------------------------------*/

/**
 * A document canvas for writing with an agent. Plain contentEditable blocks (title, headings,
 * paragraphs) with no editor dependency. Select text to Ask, Rewrite or Explain. Suggested edits
 * stream in place, insertions underlined and deletions dimmed and struck, each with Accept and
 * Reject, plus Accept all. Every reviewed batch lands in the version history.
 */
export function Canvas({
  title,
  blocks,
  onBlocksChange,
  suggestions = [],
  onAccept,
  onReject,
  onAcceptAll,
  onRejectAll,
  onStop,
  writingLabel = "Suggesting edits",
  versions,
  currentVersionId,
  onRestoreVersion,
  onAsk,
  onSelectionAction,
  selectionActions,
  readOnly = false,
  placeholder = "Start writing…",
  notice,
  actions,
  wordsPerMinute = 230,
  className,
  ...props
}: CanvasProps) {
  const editorRef = React.useRef<HTMLDivElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const scrollRef = React.useRef<HTMLElement>(null)
  const barRef = React.useRef<HTMLDivElement>(null)

  // External block changes (accepting an edit, restoring a version) remount the editable DOM.
  // The user's own typing never does, so the caret and native undo stay intact.
  // `rendered.blocks` stays frozen between revisions: React must never write text into the
  // editable DOM while the user is typing in it.
  const emitted = React.useRef<CanvasBlock[] | null>(null)
  const rendered = React.useRef({ blocks, key: 0, last: blocks })
  if (blocks !== rendered.current.last) {
    if (blocks === emitted.current) rendered.current.last = blocks
    else rendered.current = { blocks, key: rendered.current.key + 1, last: blocks }
  }
  const revision = rendered.current.key

  const [recent, setRecent] = React.useState<Recent>()
  const reviewing = suggestions.length > 0 || recent !== undefined
  // The editable DOM is unmounted while reviewing; it remounts from the latest text.
  if (reviewing) rendered.current.blocks = blocks
  const streaming = suggestions.some((s) => s.status === "streaming")
  const ready = suggestions.filter((s) => s.status !== "streaming")
  const ordered = React.useMemo(() => {
    const index = new Map(blocks.map((b, i) => [b.id, i]))
    return [...suggestions].sort(
      (a, b) => (index.get(a.blockId) ?? 0) - (index.get(b.blockId) ?? 0) || a.from - b.from,
    )
  }, [suggestions, blocks])
  const readyOrdered = ordered.filter((s) => s.status !== "streaming")
  const [activeIdState, setActiveId] = React.useState<string>()
  const activeId = readyOrdered.some((s) => s.id === activeIdState)
    ? activeIdState
    : readyOrdered[0]?.id
  const activeIndex = readyOrdered.findIndex((s) => s.id === activeId)
  const focusAfter = React.useRef(false)
  // Where Accept and Reject live: in the end margin beside the edit's line when the page has
  // room for them, otherwise docked as a row under the review header. Never over the text.
  const [room, setRoom] = React.useState(0)
  const margin = room >= MARGIN_ROOM
  const [barPos, setBarPos] = React.useState<{ x: number; y: number; glide: boolean }>()
  // Set when a pointer moves the active edit, so the margin actions glide to the new line.
  // Keyboard moves jump: nothing animates on a keystroke.
  const glideNext = React.useRef(false)
  const lastPlaced = React.useRef<string | undefined>(undefined)

  // The accepted span keeps a fill for 600 ms, then fades over 300 ms.
  React.useEffect(() => {
    if (!recent) return
    if (!recent.fading) {
      const id = window.setTimeout(() => setRecent((r) => (r ? { ...r, fading: true } : r)), 600)
      return () => window.clearTimeout(id)
    }
    const id = window.setTimeout(() => setRecent(undefined), 320)
    return () => window.clearTimeout(id)
  }, [recent])

  // Does the end margin (beside the text column, inside the scroll area) fit the actions?
  React.useLayoutEffect(() => {
    const section = scrollRef.current
    const content = contentRef.current
    if (!reviewing || !section || !content) return
    const measure = () => {
      const cs = getComputedStyle(content)
      const room =
        cs.direction === "rtl"
          ? content.offsetLeft + Number.parseFloat(cs.paddingLeft)
          : section.clientWidth -
            (content.offsetLeft + content.clientWidth - Number.parseFloat(cs.paddingRight))
      setRoom(Math.floor(room))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(section)
    return () => ro.disconnect()
  }, [reviewing])

  // Line the margin actions up with the first line of the active edit, just past the column.
  React.useLayoutEffect(() => {
    const content = contentRef.current
    const el = activeId
      ? content?.querySelector<HTMLElement>(`[data-suggestion-id="${activeId}"]`)
      : null
    const bar = barRef.current
    const moved = lastPlaced.current !== activeId
    const glide = moved ? glideNext.current && !reducedMotion() : undefined
    if (moved) glideNext.current = false
    if (!margin || !content || !el || !bar) {
      lastPlaced.current = undefined
      return setBarPos(undefined)
    }
    lastPlaced.current = activeId
    const measure = () => {
      const c = content.getBoundingClientRect()
      const cs = getComputedStyle(content)
      const first = el.getClientRects()[0] ?? el.getBoundingClientRect()
      const row = bar.firstElementChild as HTMLElement | null
      const y = Math.round(first.top - c.top + first.height / 2 - (row?.offsetHeight ?? 28) / 2)
      const x =
        cs.direction === "rtl"
          ? Number.parseFloat(cs.paddingLeft) - MARGIN_GAP - bar.offsetWidth
          : content.clientWidth - Number.parseFloat(cs.paddingRight) + MARGIN_GAP
      setBarPos((prev) => ({ x, y, glide: prev ? (glide ?? prev.glide) : false }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(content)
    return () => ro.disconnect()
  }, [activeId, suggestions, revision, margin])

  // After a keyboard accept or reject, focus follows to the next edit. Nothing animates.
  React.useEffect(() => {
    if (!focusAfter.current || !activeId) return
    focusAfter.current = false
    contentRef.current
      ?.querySelector<HTMLElement>(`[data-suggestion-id="${activeId}"]`)
      ?.focus({ preventScroll: true })
  }, [activeId])

  const resolve = (id: string, accept: boolean, keyboard: boolean) => {
    const s = suggestions.find((x) => x.id === id)
    if (!s) return
    const next = readyOrdered[activeIndex + 1] ?? readyOrdered[activeIndex - 1]
    if (next) setActiveId(next.id)
    glideNext.current = !keyboard
    focusAfter.current = keyboard
    // The last edit is gone: keep keyboard focus in the document instead of dropping it.
    if (!next && keyboard)
      window.setTimeout(() => scrollRef.current?.focus({ preventScroll: true }))
    if (accept) {
      if (!keyboard && !reducedMotion() && s.insert) {
        setRecent({ blockId: s.blockId, from: s.from, to: s.from + s.insert.length, fading: false })
      }
      onAccept?.(id)
    } else onReject?.(id)
  }

  const go = (step: number, keyboard = false) => {
    const next = readyOrdered[(activeIndex + step + readyOrdered.length) % readyOrdered.length]
    if (!next) return
    glideNext.current = !keyboard
    setActiveId(next.id)
    const el = contentRef.current?.querySelector<HTMLElement>(`[data-suggestion-id="${next.id}"]`)
    el?.scrollIntoView({
      block: "nearest",
      behavior: keyboard || reducedMotion() ? "auto" : "smooth",
    })
    if (keyboard) el?.focus({ preventScroll: true })
  }

  const onSuggestionKey = (event: React.KeyboardEvent, id: string) => {
    const s = suggestions.find((x) => x.id === id)
    if (!s || s.status === "streaming") return
    if (event.key === "Enter") {
      event.preventDefault()
      resolve(id, true, true)
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault()
      resolve(id, false, true)
    } else if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault()
      go(1, true)
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault()
      go(-1, true)
    }
  }

  /* ---------------------------------------------------------------------------------------------
   * Editing
   * -------------------------------------------------------------------------------------------*/

  const emit = () => {
    const root = editorRef.current
    if (!root || !onBlocksChange) return
    const next = parseBlocks(root)
    emitted.current = next
    onBlocksChange(next)
  }

  const editable = !readOnly && !!onBlocksChange && !reviewing

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
    // Enter at the end of a title or heading starts a paragraph instead of another heading.
    const sel = document.getSelection()
    if (!sel?.isCollapsed || !sel.anchorNode) return
    const block = (
      sel.anchorNode instanceof HTMLElement ? sel.anchorNode : sel.anchorNode.parentElement
    )?.closest<HTMLElement>("[data-block-id]")
    if (!block || block.tagName === "P") return
    if (offsetIn(block, sel.anchorNode, sel.anchorOffset) < (block.textContent ?? "").length) return
    event.preventDefault()
    const p = document.createElement("p")
    p.dataset.blockId = newBlockId()
    p.appendChild(document.createElement("br"))
    block.after(p)
    const r = document.createRange()
    r.setStart(p, 0)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
    emit()
  }

  const onPaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    // Plain text only: single line breaks become spaces, blank lines become paragraphs.
    event.preventDefault()
    const text = event.clipboardData.getData("text/plain").replace(/\r/g, "")
    text.split(/\n{2,}/).forEach((chunk, i) => {
      if (i > 0) document.execCommand("insertParagraph")
      document.execCommand("insertText", false, chunk.replace(/\n/g, " "))
    })
  }

  const onBeforeInput = (event: React.FormEvent<HTMLDivElement>) => {
    const type = (event.nativeEvent as InputEvent).inputType ?? ""
    // No bold, italic or other rich formatting: blocks hold plain text.
    if (type.startsWith("format") || type === "insertFromDrop") event.preventDefault()
  }

  const toInfo = (sel: ChatcnCanvasSelection) =>
    editorRef.current ? selectionInfo(editorRef.current, sel) : null

  const words = countWords(blocks)
  const minutes = Math.max(1, Math.round(words / wordsPerMinute))
  const empty = blocks.every((b) => !b.text.trim())
  const plainText = () => blocks.map((b) => b.text).join("\n\n")
  const current = versions?.find((v) => v.id === currentVersionId)
  // The clock is read when the menu opens and after mount, never during render (Next.js prerender).
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => setNow(Date.now()), [])

  const activeEdit = activeId ? suggestions.find((x) => x.id === activeId) : undefined
  // Docked, the row follows the edit in focus, or the one still streaming before any is ready.
  const focusEdit = activeEdit ?? ordered.find((s) => s.status === "streaming")
  const stepper =
    readyOrdered.length > 1 ? (
      // Docked at the row start, the chevron glyph lines up with the count above it.
      <span className={cn("flex shrink-0 items-center", !margin && "-ms-1")}>
        <Button size="icon-xs" aria-label="Previous edit" onClick={(e) => go(-1, e.detail === 0)}>
          <ChevronUpIcon />
        </Button>
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-10 text-center tabular-nums">
          {activeIndex + 1} of {readyOrdered.length}
        </span>
        <Button size="icon-xs" aria-label="Next edit" onClick={(e) => go(1, e.detail === 0)}>
          <ChevronDownIcon />
        </Button>
      </span>
    ) : null

  return (
    <div
      data-slot="canvas"
      data-canvas-mode={reviewing ? "review" : "edit"}
      className={cn(
        "bg-(color:--chatcn-card) text-(color:--chatcn-fg) rounded-(--chatcn-radius-xl) shadow-(--chatcn-shadow-sm) @container flex min-h-0 min-w-0 flex-col overflow-hidden",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <header className="border-(color:--chatcn-border) flex h-12 shrink-0 items-center gap-2 border-b ps-4 pe-2">
        <div className="flex min-w-0 flex-1 items-baseline gap-2">
          {title ? (
            <h2 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) truncate font-medium">{title}</h2>
          ) : null}
          {current ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 truncate @max-sm:hidden">
              {current.label}
            </span>
          ) : null}
        </div>
        {versions && versions.length > 0 ? (
          <Menu onOpenChange={(open) => open && setNow(Date.now())}>
            <MenuTrigger render={<Button size="sm" className="pointer-coarse:h-11" />}>
              <HistoryIcon />
              History
            </MenuTrigger>
            <MenuContent align="end" className="min-w-64">
              <MenuLabel>Versions</MenuLabel>
              <MenuRadioGroup
                value={currentVersionId}
                onValueChange={(value) => onRestoreVersion?.(value as string)}
              >
                {[...versions].reverse().map((v, i) => (
                  <MenuRadioItem key={v.id} value={v.id} disabled={!onRestoreVersion}>
                    <span className="min-w-0 flex-1 truncate">{v.label}</span>
                    <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
                      {i === 0 ? "Latest" : relativeTime(v.createdAt, now ?? v.createdAt)}
                    </span>
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuContent>
          </Menu>
        ) : null}
        <CopyButton value={plainText} label="Copy document" className="pointer-coarse:size-11" />
        {actions}
      </header>

      {suggestions.length > 0 ? (
        <div data-slot="canvas-review" className="border-(color:--chatcn-border) shrink-0 border-b">
          <div className="flex h-11 items-center gap-2 ps-4 pe-3">
            <div className="flex min-w-0 flex-1 items-center gap-2" aria-live="polite">
              {streaming ? (
                <ShimmerText className="text-[0.8125rem]/[1.25rem]">{writingLabel}</ShimmerText>
              ) : (
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 truncate font-medium tabular-nums">
                  {ready.length} suggested {ready.length === 1 ? "edit" : "edits"}
                </span>
              )}
              {margin ? stepper : null}
            </div>
            {streaming && onStop ? (
              <Button size="sm" onClick={onStop}>
                Stop
              </Button>
            ) : null}
            {ready.length > 0 ? (
              <>
                <Button size="sm" onClick={onRejectAll} disabled={!onRejectAll}>
                  Reject all
                </Button>
                {/* Docked, the edit's own Accept below is the one solid button. */}
                <Button
                  size="sm"
                  variant={margin ? "solid" : "subtle"}
                  onClick={onAcceptAll}
                  disabled={!onAcceptAll}
                >
                  Accept all
                </Button>
              </>
            ) : null}
          </div>
          {/* Docked actions for the edit in focus: no margin to sit in, so they stay out of the
              text and in reach, under the batch actions. Shown while the first edit still
              streams too, so the document never shifts when it lands. */}
          {!margin && focusEdit ? (
            <div
              data-slot="canvas-suggestion-actions"
              data-placement="header"
              className="flex h-10 items-center gap-2 ps-4 pe-3 pb-1 pointer-coarse:h-13"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                {stepper}
                <span
                  title={editLabel(focusEdit)}
                  className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) min-w-0 truncate"
                >
                  {editLabel(focusEdit)}
                </span>
              </div>
              <Button
                size="icon-sm"
                aria-label="Reject"
                onClick={(e) => activeId && resolve(activeId, false, e.detail === 0)}
                disabled={!onReject || !activeId}
                className="pointer-coarse:size-11"
              >
                <XIcon />
              </Button>
              <Button
                size="sm"
                variant="solid"
                onClick={(e) => activeId && resolve(activeId, true, e.detail === 0)}
                disabled={!onAccept || !activeId}
                className="pointer-coarse:h-11"
              >
                <CheckIcon />
                Accept
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      <section
        ref={scrollRef}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scroll areas must be reachable by keyboard
        tabIndex={0}
        aria-label={typeof title === "string" ? `${title}, document` : "Document"}
        className="chatcn-focus chatcn-scroll relative min-h-0 flex-1 overflow-y-auto outline-none focus-visible:-outline-offset-2"
      >
        {notice ? (
          <div className="mx-auto w-full max-w-[68ch] px-6 pt-6 sm:px-10">{notice}</div>
        ) : null}
        <div
          ref={contentRef}
          className={cn(
            "relative mx-auto w-full max-w-[68ch] px-6 pb-10 sm:px-10",
            // The notice line already gives the document its top margin.
            notice ? "pt-8" : "pt-10",
          )}
        >
          {reviewing ? (
            <div className={cn(blockClass, "outline-none")}>
              {blocks.map((block) => (
                <ReviewBlock
                  key={block.id}
                  block={block}
                  suggestions={suggestions}
                  activeId={activeId}
                  recent={recent}
                  onActivate={(id, pointer) => {
                    if (id !== activeId) glideNext.current = pointer
                    setActiveId(id)
                  }}
                  onKeyDown={onSuggestionKey}
                />
              ))}
            </div>
          ) : (
            <div className="relative">
              {empty ? (
                <p
                  aria-hidden="true"
                  className="text-[1rem]/[1.5rem] tracking-[-0.01em] text-(color:--chatcn-fg-subtle) pointer-events-none absolute inset-x-0 top-0 leading-[1.625rem]"
                >
                  {placeholder}
                </p>
              ) : null}
              {/* biome-ignore lint/a11y/useSemanticElements: a contentEditable block editor, not a textarea */}
              <div
                key={revision}
                ref={editorRef}
                role="textbox"
                tabIndex={0}
                aria-multiline="true"
                aria-label={typeof title === "string" ? title : "Document"}
                aria-readonly={!editable || undefined}
                contentEditable={editable}
                suppressContentEditableWarning
                spellCheck
                onInput={emit}
                onKeyDown={onKeyDown}
                onPaste={onPaste}
                onBeforeInput={onBeforeInput}
                onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
                className={cn(blockClass, "caret-(color:--chatcn-fg) min-h-40 outline-none")}
              >
                {rendered.current.blocks.map((block) => {
                  const Tag = BLOCK_TAG[block.type]
                  return (
                    <Tag key={block.id} data-block-id={block.id}>
                      {block.text || <br />}
                    </Tag>
                  )
                })}
              </div>
            </div>
          )}

          {/* Accept and Reject in the end margin, on the edit's first line, with a short
              leader back to the column. Placed right after the content so Tab from the edit
              reaches them next. */}
          {reviewing && margin && activeId ? (
            <div
              ref={barRef}
              data-slot="canvas-suggestion-actions"
              data-placement="margin"
              // Physical left on purpose: x is measured from the left edge in both directions.
              style={{
                left: 0,
                top: 0,
                transform: `translate(${barPos?.x ?? 0}px, ${barPos?.y ?? 0}px)`,
              }}
              className={cn(
                "absolute z-10 flex w-max flex-col gap-1",
                "ease-(--chatcn-ease-out) transition-opacity duration-150",
                barPos?.glide &&
                  "ease-(--chatcn-ease-in-out) transition-[transform,opacity] duration-200 motion-reduce:transition-opacity",
                barPos ? "opacity-100" : "invisible opacity-0",
              )}
            >
              <div className="flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="bg-(color:--chatcn-border-strong) me-0.5 h-px w-4 shrink-0 forced-colors:bg-[CanvasText]"
                />
                <Button
                  size="icon-sm"
                  aria-label="Reject"
                  title="Reject (Delete)"
                  onClick={(e) => resolve(activeId, false, e.detail === 0)}
                  disabled={!onReject}
                  className="pointer-coarse:size-11"
                >
                  <XIcon />
                </Button>
                <Button
                  size="icon-sm"
                  variant="solid"
                  aria-label="Accept"
                  title="Accept (Enter)"
                  onClick={(e) => resolve(activeId, true, e.detail === 0)}
                  disabled={!onAccept}
                  className="pointer-coarse:size-11"
                >
                  <CheckIcon />
                </Button>
              </div>
              {activeEdit?.reason ? (
                <span
                  title={activeEdit.reason}
                  // Up to the edge of the page, less a little air: the leader indent plus 12 px.
                  style={{ maxWidth: room - MARGIN_GAP - 12 }}
                  className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) line-clamp-2 ps-5.5 text-pretty"
                >
                  {activeEdit.reason}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <footer className="border-(color:--chatcn-border) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-9 shrink-0 items-center gap-1.5 border-t px-4 tabular-nums">
        <span>
          {words.toLocaleString("en-US")} {words === 1 ? "word" : "words"}
        </span>
        <span aria-hidden="true">·</span>
        <span>{minutes} min read</span>
        {suggestions.length > 0 && !streaming ? (
          <span className="ms-auto hidden items-center gap-1.5 sm:flex">
            <Kbd>Enter</Kbd> accept <Kbd>Delete</Kbd> reject <Kbd>↓</Kbd> next
          </span>
        ) : null}
      </footer>

      {editable ? (
        <SelectionToolbar
          target={editorRef}
          actions={selectionActions}
          onAsk={
            onAsk
              ? (q, sel) => {
                  const info = toInfo(sel)
                  if (info) onAsk(q, info)
                }
              : undefined
          }
          onAction={(action, sel) => {
            const info = toInfo(sel)
            if (info) onSelectionAction?.(action, info)
          }}
        />
      ) : null}
    </div>
  )
}

export default Canvas
