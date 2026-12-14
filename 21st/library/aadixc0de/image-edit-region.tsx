"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-exit-scale:0.98;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@keyframes chatcn-enter { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-image-edit-region")) {
  const style = document.createElement("style")
  style.id = "chatcn-image-edit-region"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

type ChatcnMaskMode = "rect" | "brush"

/** A rectangle in fractions of the image: `{ x: 0.25, y: 0.1, width: 0.5, height: 0.4 }`. */
interface ChatcnMaskRect {
  x: number
  y: number
  width: number
  height: number
}

/** One brush stroke. Points and size are fractions of the image width and height. */
interface ChatcnMaskStroke {
  points: Array<[number, number]>
  /** Brush diameter as a fraction of the image width. */
  size: number
}

/** What the user marked for editing. `null` when nothing is marked. */
type ChatcnMaskSelection =
  | { kind: "rect"; rect: ChatcnMaskRect }
  | { kind: "brush"; strokes: ChatcnMaskStroke[] }
  | null

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface ImageEditRegionSubmit {
  prompt: string
  /** The marked region in fractions of the image. Build a PNG mask with `chatcnMaskToDataUrl`. */
  selection: Exclude<ChatcnMaskSelection, null>
}

export interface ImageEditRegionProps
  extends Omit<React.ComponentProps<"div">, "onSubmit" | "defaultValue"> {
  src: string
  /** Describe what the image shows. */
  alt: string
  /** Intrinsic size. Sets the frame's aspect ratio. */
  width?: number
  height?: number
  /** Width over height when `width` and `height` are unknown. */
  aspectRatio?: number
  mode?: ChatcnMaskMode
  defaultMode?: ChatcnMaskMode
  onModeChange?: (mode: ChatcnMaskMode) => void
  defaultSelection?: ChatcnMaskSelection
  onSelectionChange?: (selection: ChatcnMaskSelection) => void
  /** Brush diameter in px on screen. Default 32. */
  defaultBrushSize?: number
  /** Controlled description. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  onSubmit?: (edit: ImageEditRegionSubmit) => void
  /** The edit is being applied: inputs lock and the button shows a spinner. */
  submitting?: boolean
  disabled?: boolean
  /** Label of the submit button. Default "Edit region". */
  submitLabel?: string
}

interface UseChatcnMediaMaskOptions {
  mode?: ChatcnMaskMode
  defaultMode?: ChatcnMaskMode
  onModeChange?: (mode: ChatcnMaskMode) => void
  /** A selection to start from, for example when reopening an edit. */
  defaultSelection?: ChatcnMaskSelection
  onSelectionChange?: (selection: ChatcnMaskSelection) => void
}

interface UseChatcnMediaMask {
  mode: ChatcnMaskMode
  setMode: (mode: ChatcnMaskMode) => void
  rect: ChatcnMaskRect | null
  strokes: ChatcnMaskStroke[]
  /** The stroke being drawn right now, not yet in history. */
  liveStroke: ChatcnMaskStroke | null
  selection: ChatcnMaskSelection
  /** Replace the rectangle. `commit: false` updates live while dragging without a history entry. */
  setRect: (rect: ChatcnMaskRect | null, options?: { commit?: boolean }) => void
  /** Save the live rectangle as one history entry, after a drag ends. */
  commitRect: () => void
  beginStroke: (point: [number, number], size: number) => void
  extendStroke: (point: [number, number]) => void
  endStroke: () => void
  undo: () => void
  redo: () => void
  clear: () => void
  canUndo: boolean
  canRedo: boolean
}

interface Snapshot {
  rect: ChatcnMaskRect | null
  strokes: ChatcnMaskStroke[]
}

function fromSelection(selection: ChatcnMaskSelection | undefined): Snapshot {
  if (selection?.kind === "rect") return { rect: selection.rect, strokes: [] }
  if (selection?.kind === "brush") return { rect: null, strokes: selection.strokes }
  return { rect: null, strokes: [] }
}

const clamp012 = (n: number) => Math.min(1, Math.max(0, n))

/** Keeps a rectangle inside the image with a minimum size of 2% on each side. */
function clampChatcnMaskRect(rect: ChatcnMaskRect): ChatcnMaskRect {
  const width = Math.min(1, Math.max(0.02, rect.width))
  const height = Math.min(1, Math.max(0.02, rect.height))
  return {
    x: Math.min(1 - width, clamp012(rect.x)),
    y: Math.min(1 - height, clamp012(rect.y)),
    width,
    height,
  }
}

/**
 * State for marking a region of an image: a rectangle or brush strokes, with undo and redo.
 * Everything is stored in fractions of the image, so it survives resizes and maps onto the
 * image's real pixels when you build the mask with `chatcnMaskToDataUrl`.
 *
 * The two tools keep separate marks: switching tools never throws away the other one, and the
 * active tool decides which mark `selection` reports.
 */
function useChatcnMediaMask({
  mode: modeProp,
  defaultMode = "rect",
  onModeChange,
  defaultSelection,
  onSelectionChange,
}: UseChatcnMediaMaskOptions = {}): UseChatcnMediaMask {
  const [modeState, setModeState] = React.useState<ChatcnMaskMode>(
    defaultSelection?.kind ?? defaultMode,
  )
  const mode = modeProp ?? modeState
  const [history, setHistory] = React.useState<{ stack: Snapshot[]; index: number }>(() => ({
    stack: [fromSelection(defaultSelection)],
    index: 0,
  }))
  const committed = history.stack[history.index] ?? { rect: null, strokes: [] }
  const [liveRect, setLiveRect] = React.useState<ChatcnMaskRect | null | undefined>(undefined)
  const [liveStroke, setLiveStroke] = React.useState<ChatcnMaskStroke | null>(null)

  const rect = liveRect === undefined ? committed.rect : liveRect
  const strokes = committed.strokes

  const push = React.useCallback((next: Snapshot) => {
    setHistory((h) => ({ stack: [...h.stack.slice(0, h.index + 1), next], index: h.index + 1 }))
  }, [])

  const selection: ChatcnMaskSelection = React.useMemo(() => {
    if (mode === "rect") return rect ? { kind: "rect", rect } : null
    return strokes.length > 0 ? { kind: "brush", strokes } : null
  }, [mode, rect, strokes])

  const onChange = React.useRef(onSelectionChange)
  onChange.current = onSelectionChange
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    onChange.current?.(selection)
  }, [selection])

  const setMode = React.useCallback(
    (next: ChatcnMaskMode) => {
      if (modeProp === undefined) setModeState(next)
      onModeChange?.(next)
    },
    [modeProp, onModeChange],
  )

  const setRect = React.useCallback(
    (next: ChatcnMaskRect | null, options?: { commit?: boolean }) => {
      const value = next ? clampChatcnMaskRect(next) : null
      if (options?.commit === false) {
        setLiveRect(value)
        return
      }
      setLiveRect(undefined)
      push({ rect: value, strokes: committed.strokes })
    },
    [committed.strokes, push],
  )

  const commitRect = React.useCallback(() => {
    if (liveRect === undefined) return
    setLiveRect(undefined)
    push({ rect: liveRect, strokes: committed.strokes })
  }, [liveRect, committed.strokes, push])

  const beginStroke = React.useCallback((point: [number, number], size: number) => {
    setLiveStroke({ points: [point], size })
  }, [])

  const extendStroke = React.useCallback((point: [number, number]) => {
    setLiveStroke((s) => {
      if (!s) return s
      const last = s.points[s.points.length - 1]
      // Skip points closer than 0.3% of the image: they add weight, not shape.
      if (last && Math.hypot(point[0] - last[0], point[1] - last[1]) < 0.003) return s
      return { ...s, points: [...s.points, point] }
    })
  }, [])

  const endStroke = React.useCallback(() => {
    // Read the stroke from render state, not inside an updater: updaters must stay pure.
    if (liveStroke) push({ rect: committed.rect, strokes: [...committed.strokes, liveStroke] })
    setLiveStroke(null)
  }, [liveStroke, committed, push])

  const undo = React.useCallback(() => {
    setLiveRect(undefined)
    setHistory((h) => ({ ...h, index: Math.max(0, h.index - 1) }))
  }, [])
  const redo = React.useCallback(() => {
    setLiveRect(undefined)
    setHistory((h) => ({ ...h, index: Math.min(h.stack.length - 1, h.index + 1) }))
  }, [])

  const clear = React.useCallback(() => {
    setLiveRect(undefined)
    if (mode === "rect") {
      if (committed.rect) push({ rect: null, strokes: committed.strokes })
    } else if (committed.strokes.length > 0) push({ rect: committed.rect, strokes: [] })
  }, [mode, committed, push])

  return {
    mode,
    setMode,
    rect,
    strokes,
    liveStroke,
    selection,
    setRect,
    commitRect,
    beginStroke,
    extendStroke,
    endStroke,
    undo,
    redo,
    clear,
    canUndo: history.index > 0,
    canRedo: history.index < history.stack.length - 1,
  }
}

type Corner = "nw" | "ne" | "sw" | "se"

type Drag =
  | { kind: "new"; origin: [number, number]; startPx: [number, number]; started: boolean }
  | { kind: "move"; origin: [number, number]; rect: ChatcnMaskRect }
  | { kind: "resize"; corner: Corner; rect: ChatcnMaskRect }
  | { kind: "brush" }

function useHatchId() {
  return `chatcn-hatch-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

const DRAG_THRESHOLD = 4

const pct = (n: number) => `${Math.round(n * 1000) / 10}%`

function describeRect(rect: ChatcnMaskRect) {
  return `Selection ${pct(rect.width)} wide and ${pct(rect.height)} tall, ${pct(rect.x)} from the left, ${pct(rect.y)} from the top`
}

const isMac = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || "")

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
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
]

const SquareIcon: Icon = /* @__PURE__ */ createIcon("square", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m11 13 7.6-7.6a1.5 1.5 0 0 1 2.1 2.1L13 15.1"}],
  ["path", {"d":"M9.5 14.25c-2.25 0-3.75 1.5-4.25 5L5 20l.75-.25c3.5-.5 5-2 5-4.25"}],
]

const BrushIcon: Icon = /* @__PURE__ */ createIcon("brush", iconNode2)

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

export function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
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

export interface ButtonProps extends React.ComponentProps<"button"> {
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
export function buttonVariants({
  variant = "ghost",
  size = "md",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
} = {}) {
  return cn(base, variants[variant], sizes[size])
}

export function Button({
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
  ["path", {"d":"M8.25 9h6.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"}],
  ["path", {"d":"M8.25 4.5 5.16 7.59a2 2 0 0 0 0 2.82l3.09 3.09"}],
]

const Undo2Icon: Icon = /* @__PURE__ */ createIcon("undo-2", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M15.75 9h-6.5a5.5 5.5 0 0 0-5.5 5.5 5.5 5.5 0 0 0 5.5 5.5H13"}],
  ["path", {"d":"m15.75 4.5 3.09 3.09a2 2 0 0 1 0 2.82l-3.09 3.09"}],
]

const Redo2Icon: Icon = /* @__PURE__ */ createIcon("redo-2", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3.5 6h17"}],
  ["path", {"d":"M10 3h4"}],
  ["path", {"d":"m5.75 9.25.6 9.41A2.5 2.5 0 0 0 8.85 21h6.3a2.5 2.5 0 0 0 2.5-2.34l.6-9.41"}],
  ["path", {"d":"M10 11.5V17"}],
  ["path", {"d":"M14 11.5V17"}],
]

const Trash2Icon: Icon = /* @__PURE__ */ createIcon("trash-2", iconNode5)

/**
 * Monochrome hatching: a light line and a dark line side by side, so the mask reads on bright
 * and dark parts of any image alike.
 */
function HatchPattern({ id, spacing = 9 }: { id: string; spacing?: number }) {
  return (
    <pattern
      id={id}
      width={spacing}
      height={spacing}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <line x1="0" y1="0" x2="0" y2={spacing} stroke="white" strokeWidth="2" strokeOpacity="0.8" />
      <line
        x1="2"
        y1="0"
        x2="2"
        y2={spacing}
        stroke="black"
        strokeWidth="1.25"
        strokeOpacity="0.45"
      />
    </pattern>
  )
}

/** Polyline points in the 1000-wide viewBox. A single tap becomes a dot. */
function strokePoints(points: Array<[number, number]>, H: number) {
  const list = points.map(([x, y]) => `${x * 1000},${y * H}`)
  if (list.length === 1) {
    const [x, y] = points[0] ?? [0, 0]
    list.push(`${x * 1000 + 0.1},${y * H}`)
  }
  return list.join(" ")
}

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
export function Spinner({ className, label }: { className?: string; label?: string }) {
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
 * ImageEditRegion
 * -----------------------------------------------------------------------------------------------*/

/**
 * Mark part of an image and describe the change. Two tools: a rectangle (drag to draw, drag
 * inside to move, drag a corner to resize, or use the keyboard) and a brush for loose shapes.
 * The mask shows as monochrome hatching, with the rest of the image dimmed under a rectangle.
 */
export function ImageEditRegion({
  src,
  alt,
  width,
  height,
  aspectRatio,
  mode: modeProp,
  defaultMode,
  onModeChange,
  defaultSelection,
  onSelectionChange,
  defaultBrushSize = 32,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  placeholder = "Describe the change, for example “replace with low fog”…",
  onSubmit,
  submitting = false,
  disabled = false,
  submitLabel = "Edit region",
  className,
  ...props
}: ImageEditRegionProps) {
  const mask = useChatcnMediaMask({
    mode: modeProp,
    defaultMode,
    onModeChange,
    defaultSelection,
    onSelectionChange,
  })
  const { mode, rect, strokes, liveStroke, selection } = mask
  const ratio = width && height ? width / height : (aspectRatio ?? 1)
  const locked = disabled || submitting

  const [valueState, setValueState] = React.useState(defaultValue)
  const value = valueProp ?? valueState
  const setValue = (next: string) => {
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }

  const [brush, setBrush] = React.useState(defaultBrushSize)
  const [cursor, setCursor] = React.useState<[number, number] | null>(null)
  const [announce, setAnnounce] = React.useState("")
  const stageRef = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<Drag | null>(null)
  const hatchId = useHatchId()
  const brushHatchId = useHatchId()
  const maskId = `${brushHatchId}-mask`
  const hintId = React.useId()
  const H = Math.round(1000 / ratio)

  const point = (event: React.PointerEvent): [number, number] => {
    const box = stageRef.current?.getBoundingClientRect()
    if (!box) return [0, 0]
    return [
      clamp01((event.clientX - box.left) / box.width),
      clamp01((event.clientY - box.top) / box.height),
    ]
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (locked || event.button !== 0) return
    const target = event.target as HTMLElement
    const p = point(event)
    event.currentTarget.setPointerCapture(event.pointerId)
    if (mode === "brush") {
      const box = stageRef.current?.getBoundingClientRect()
      mask.beginStroke(p, brush / (box?.width || 1))
      drag.current = { kind: "brush" }
      return
    }
    const corner = target.dataset.corner as Corner | undefined
    if (corner && rect) drag.current = { kind: "resize", corner, rect }
    else if (target.dataset.slot === "edit-region-rect" && rect)
      drag.current = { kind: "move", origin: p, rect }
    else
      drag.current = {
        kind: "new",
        origin: p,
        startPx: [event.clientX, event.clientY],
        started: false,
      }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = point(event)
    if (mode === "brush") setCursor(p)
    const d = drag.current
    if (!d) return
    if (d.kind === "brush") {
      mask.extendStroke(p)
    } else if (d.kind === "new") {
      // A few px of hysteresis, so a click does not replace the selection with a dot.
      if (
        !d.started &&
        Math.hypot(event.clientX - d.startPx[0], event.clientY - d.startPx[1]) < DRAG_THRESHOLD
      )
        return
      d.started = true
      mask.setRect(
        {
          x: Math.min(d.origin[0], p[0]),
          y: Math.min(d.origin[1], p[1]),
          width: Math.abs(p[0] - d.origin[0]),
          height: Math.abs(p[1] - d.origin[1]),
        },
        { commit: false },
      )
    } else if (d.kind === "move") {
      mask.setRect(
        { ...d.rect, x: d.rect.x + p[0] - d.origin[0], y: d.rect.y + p[1] - d.origin[1] },
        { commit: false },
      )
    } else if (d.kind === "resize") {
      const { x, y, width: w, height: h } = d.rect
      const left = d.corner.includes("w") ? p[0] : x
      const right = d.corner.includes("e") ? p[0] : x + w
      const top = d.corner.includes("n") ? p[1] : y
      const bottom = d.corner.includes("s") ? p[1] : y + h
      mask.setRect(
        {
          x: Math.min(left, right),
          y: Math.min(top, bottom),
          width: Math.abs(right - left),
          height: Math.abs(bottom - top),
        },
        { commit: false },
      )
    }
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.kind === "brush") mask.endStroke()
    else if (d.kind !== "new" || d.started) mask.commitRect()
  }

  const onStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (locked || mode !== "rect") return
    if (!rect) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault()
        const next = { x: 0.25, y: 0.25, width: 0.5, height: 0.5 }
        mask.setRect(next)
        setAnnounce(describeRect(next))
      }
      return
    }
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault()
      mask.setRect(null)
      setAnnounce("Selection cleared")
      return
    }
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const step = event.shiftKey ? 0.1 : 0.01
    const dx = { ArrowLeft: rtl ? step : -step, ArrowRight: rtl ? -step : step }[event.key] ?? 0
    const dy = { ArrowUp: -step, ArrowDown: step }[event.key] ?? 0
    if (!dx && !dy) return
    event.preventDefault()
    // Alt resizes from the end edges; plain arrows move. Live until the key comes up, so a held
    // key is one undo step.
    const next = event.altKey
      ? { ...rect, width: rect.width + dx, height: rect.height + dy }
      : { ...rect, x: rect.x + dx, y: rect.y + dy }
    mask.setRect(next, { commit: false })
    setAnnounce(describeRect(next))
  }

  const onRootKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (locked) return
    const target = event.target as HTMLElement
    // The description field keeps its own undo.
    if (target.tagName === "TEXTAREA") return
    const mod = event.metaKey || event.ctrlKey
    if (!mod) return
    const key = event.key.toLowerCase()
    if (key === "z" && !event.shiftKey) {
      event.preventDefault()
      mask.undo()
    } else if ((key === "z" && event.shiftKey) || key === "y") {
      event.preventDefault()
      mask.redo()
    }
  }

  const canSubmit = !locked && selection !== null && value.trim().length > 0
  const submit = () => {
    if (!canSubmit || !selection) return
    onSubmit?.({ prompt: value.trim(), selection })
  }

  const hint =
    mode === "rect"
      ? rect
        ? "Drag to move, drag a corner to resize."
        : "Drag on the image to mark the area to change."
      : strokes.length > 0 || liveStroke
        ? "Paint more, or undo the last stroke."
        : "Paint over the area to change."

  const mod = isMac() ? "⌘" : "Ctrl"
  const allStrokes = liveStroke ? [...strokes, liveStroke] : strokes

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: listens for undo and redo shortcuts from its controls
    <div
      data-slot="image-edit-region"
      data-mode={mode}
      data-submitting={submitting ? "" : undefined}
      onKeyDown={onRootKeyDown}
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex w-full min-w-0 flex-col gap-3", className)}
      {...props}
    >
      {/* Toolbar. In a narrow frame the brush size takes its own row, full width, instead of
          squeezing the slider to nothing. */}
      <div className="@container min-w-0">
        <div
          data-slot="image-edit-region-toolbar"
          className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 @min-[27rem]:flex-nowrap"
        >
          <ToggleGroup
            value={[mode]}
            onValueChange={(next) => {
              const picked = next[0] as ChatcnMaskMode | undefined
              if (picked) mask.setMode(picked)
            }}
            disabled={locked}
            aria-label="Selection tool"
            className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex h-8 shrink-0 items-center gap-0.5 p-0.5 pointer-coarse:h-11"
          >
            {(
              [
                { value: "rect", label: "Rectangle", icon: <SquareIcon /> },
                { value: "brush", label: "Brush", icon: <BrushIcon /> },
              ] as const
            ).map((tool) => (
              <Toggle
                key={tool.value}
                value={tool.value}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] inline-flex h-full items-center gap-1.5 px-2.5 font-medium",
                  "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-standard) transition-colors duration-150 [&_svg]:size-3.5",
                  "hover:text-(color:--chatcn-fg) data-[pressed]:bg-(color:--chatcn-card) data-[pressed]:text-(color:--chatcn-fg) data-[pressed]:shadow-(--chatcn-shadow-xs)",
                  "disabled:opacity-50",
                )}
              >
                {tool.icon}
                {tool.label}
              </Toggle>
            ))}
          </ToggleGroup>

          {mode === "brush" ? (
            <label className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) order-last flex min-w-0 basis-full items-center gap-2 ps-1 @min-[27rem]:order-none @min-[27rem]:basis-auto">
              <span className="shrink-0">Size</span>
              <input
                type="range"
                min={8}
                max={96}
                step={2}
                value={brush}
                disabled={locked}
                onChange={(event) => setBrush(Number(event.target.value))}
                aria-label="Brush size"
                aria-valuetext={`${brush} pixels`}
                className="accent-(color:--chatcn-fg) h-8 min-w-0 flex-1 cursor-pointer disabled:opacity-50 @min-[27rem]:w-24 @min-[27rem]:flex-none pointer-coarse:h-11"
              />
              <span className="w-10 shrink-0 tabular-nums">{brush}&nbsp;px</span>
            </label>
          ) : null}

          <div className="ms-auto flex shrink-0 items-center gap-0.5">
            <Tooltip content="Undo" shortcut={`${mod}Z`}>
              <Button
                size="icon-sm"
                aria-label="Undo"
                disabled={locked || !mask.canUndo}
                onClick={mask.undo}
                className="pointer-coarse:size-11"
              >
                <Undo2Icon className="rtl:-scale-x-100" />
              </Button>
            </Tooltip>
            <Tooltip content="Redo" shortcut={`⇧${mod}Z`}>
              <Button
                size="icon-sm"
                aria-label="Redo"
                disabled={locked || !mask.canRedo}
                onClick={mask.redo}
                className="pointer-coarse:size-11"
              >
                <Redo2Icon className="rtl:-scale-x-100" />
              </Button>
            </Tooltip>
            <Tooltip content="Clear selection">
              <Button
                size="icon-sm"
                aria-label="Clear selection"
                disabled={locked || selection === null}
                onClick={mask.clear}
                className="pointer-coarse:size-11"
              >
                <Trash2Icon />
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Stage */}
      {/* biome-ignore lint/a11y/useSemanticElements: a focusable drawing surface, not a form fieldset */}
      <div
        ref={stageRef}
        role="group"
        aria-roledescription="Region selector"
        aria-label={`Mark a region of the image: ${alt}`}
        aria-describedby={hintId}
        tabIndex={locked ? -1 : 0}
        data-slot="image-edit-region-stage"
        onKeyDown={onStageKeyDown}
        onKeyUp={(event) => {
          if (event.key.startsWith("Arrow")) mask.commitRect()
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setCursor(null)}
        className={cn(
          "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-fill) chatcn-focus relative isolate touch-none overflow-hidden select-none",
          locked ? "cursor-default" : mode === "brush" ? "cursor-none" : "cursor-crosshair",
        )}
        style={{ aspectRatio: ratio }}
      >
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />

        {/* Brush mask: strokes cut a hatched layer out of nothing. */}
        {mode === "brush" && allStrokes.length > 0 ? (
          <svg
            aria-hidden="true"
            viewBox={`0 0 1000 ${H}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <defs>
              <HatchPattern id={brushHatchId} spacing={14} />
              <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height={H}>
                {allStrokes.map((stroke, i) => (
                  <polyline
                    key={i}
                    points={strokePoints(stroke.points, H)}
                    fill="none"
                    stroke="white"
                    strokeWidth={stroke.size * 1000}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </mask>
            </defs>
            <g mask={`url(#${maskId})`}>
              <rect width="1000" height={H} fill="white" fillOpacity="0.18" />
              <rect width="1000" height={H} fill={`url(#${brushHatchId})`} />
            </g>
          </svg>
        ) : null}

        {/* Rectangle: hatched, with the rest of the image dimmed by a scrim around it. */}
        {mode === "rect" && rect ? (
          <div
            data-slot="edit-region-rect"
            className={cn(
              "absolute shadow-[0_0_0_9999px_var(--chatcn-scrim)]",
              locked ? "cursor-default" : "cursor-move",
            )}
            style={{
              left: pct(rect.x),
              top: pct(rect.y),
              width: pct(rect.width),
              height: pct(rect.height),
            }}
          >
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
              <defs>
                <HatchPattern id={hatchId} />
              </defs>
              <rect width="100%" height="100%" fill={`url(#${hatchId})`} />
            </svg>
            {/* Double hairline: light outside, dark inside. */}
            <span className="pointer-events-none absolute inset-0 shadow-[0_0_0_1px_white,inset_0_0_0_1px_black]" />
            {locked
              ? null
              : (["nw", "ne", "sw", "se"] as const).map((corner) => (
                  <span
                    key={corner}
                    data-corner={corner}
                    aria-hidden="true"
                    className={cn(
                      "absolute size-2.5 rounded-[2px] bg-[white] shadow-[0_0_0_1px_black]",
                      // A 24 px hit area around the 10 px handle; 44 px on touch.
                      "before:absolute before:-inset-[7px] before:content-[''] pointer-coarse:before:-inset-[17px]",
                      corner.includes("n") ? "-top-[5px]" : "-bottom-[5px]",
                      corner.includes("w") ? "-left-[5px]" : "-right-[5px]",
                      corner === "nw" || corner === "se"
                        ? "cursor-nwse-resize"
                        : "cursor-nesw-resize",
                    )}
                  />
                ))}
          </div>
        ) : null}

        {/* Brush cursor: a ring the size of the brush. */}
        {mode === "brush" && cursor && !locked ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full shadow-[0_0_0_1px_white,inset_0_0_0_1px_black]"
            style={{
              width: brush,
              height: brush,
              left: `calc(${pct(cursor[0])} - ${brush / 2}px)`,
              top: `calc(${pct(cursor[1])} - ${brush / 2}px)`,
            }}
          />
        ) : null}

        {submitting ? (
          <span className="bg-(color:--chatcn-bg)/30 absolute inset-0 grid place-items-center">
            <span className="bg-(color:--chatcn-surface)/90 shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-md) text-[0.8125rem]/[1.25rem] flex items-center gap-2 px-3 py-1.5 font-medium backdrop-blur-md">
              <Spinner />
              Editing region
            </span>
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)]"
        />
      </div>

      <p
        id={hintId}
        className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) -mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1"
      >
        <span>{hint}</span>
        {mode === "rect" ? (
          <span className="max-sm:hidden">
            Keyboard: <Kbd>Enter</Kbd> to start, arrows to move, <Kbd>Alt</Kbd> + arrows to resize.
          </span>
        ) : null}
      </p>

      {/* Description */}
      <form
        data-slot="image-edit-region-form"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className={cn(
          "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) rounded-(--chatcn-radius-lg) flex items-end gap-2 p-1.5 ps-3",
          "focus-within:shadow-(--chatcn-shadow-input-focus) ease-(--chatcn-ease-standard) transition-shadow duration-150",
        )}
      >
        <textarea
          rows={1}
          value={value}
          disabled={locked}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            // Enter applies, Shift+Enter breaks the line, and never during IME composition.
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              submit()
            }
          }}
          placeholder={placeholder}
          aria-label="Describe the edit"
          className={cn(
            "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) field-sizing-content max-h-40 min-h-8 min-w-0 flex-1 resize-none bg-transparent py-1.5 outline-none",
            "disabled:opacity-60",
          )}
        />
        <Button
          type="submit"
          variant="solid"
          size="md"
          disabled={!canSubmit}
          className="pointer-coarse:h-11"
        >
          {submitting ? <Spinner /> : null}
          {submitLabel}
        </Button>
      </form>

      <span aria-live="polite" className="sr-only">
        {announce}
      </span>
    </div>
  )
}

export default ImageEditRegion
