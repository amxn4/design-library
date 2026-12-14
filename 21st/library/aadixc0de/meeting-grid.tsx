"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { flushSync } from "react-dom"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-on-media:oklch(1 0 0);--chatcn-on-media-shadow:oklch(0 0 0 / 0.55);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.530 0.190 300);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-teal:oklch(0.540 0.095 195)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-on-media:oklch(1 0 0);--chatcn-on-media-shadow:oklch(0 0 0 / 0.55);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.740 0.140 305);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-teal:oklch(0.770 0.100 190)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-caret-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-meeting-grid")) {
  const style = document.createElement("style")
  style.id = "chatcn-meeting-grid"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Constants
 * -----------------------------------------------------------------------------------------------*/

const MEETING_VIEWPORT = { width: 1280, height: 760 }

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** The true size children lay out at, in CSS px. */
interface FrameViewportSize {
  width: number
  height: number
}

type FrameBezel = "none" | "hairline" | "thin"

/** Insets from the screen edges, in viewport px, read by children as `--chatcn-safe-*`. */
interface FrameSafeArea {
  top?: number
  right?: number
  bottom?: number
  left?: number
}

interface FrameLiteProps {
  /** The true size children lay out at. */
  viewport?: FrameViewportSize
  /** Rendered width. A number is px and may scale above 1; anything else caps at the viewport. Default `"100%"`. */
  width?: number | string
  /** `hairline` (default): a 1 px border ring. `thin`: a 10 px dark bezel. `none`: the bare screen. */
  bezel?: FrameBezel
  /** Screen corner radius in viewport px. */
  radius?: number
  /** Class names for the screen, the box that holds the children at the viewport size. */
  screenClassName?: string
  safe?: FrameSafeArea
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** Five calm tile tones, taken from the theme's status hues and mixed far toward the stage. */
export type MeetingTone = 1 | 2 | 3 | 4 | 5

export interface MeetingPerson {
  id: string
  name: string
  /** One or two letters for the tile. */
  initials: string
  /** Default: picked from the position in the list. */
  tone?: MeetingTone
  muted?: boolean
  /** The person viewing the call: the tile reads "You" and follows the mic button. */
  self?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type VoiceOrbState =
  | "idle"
  | "connecting"
  | "listening"
  | "thinking"
  | "speaking"
  | "interrupted"
  | "muted"
  | "error"

/* -------------------------------------------------------------------------------------------------
 * Level and band sources
 *
 * Voice components take audio levels as plain values or as getters. A number re-renders the
 * component on every change, which is fine at 20 updates a second. A getter is read once per
 * animation frame and never re-renders anything, which is what a 60 fps meter wants.
 * -----------------------------------------------------------------------------------------------*/

/** A level from 0 to 1, or a function that returns the current one. */
type ChatcnLevel = number | (() => number)

export interface MeetingAssistant {
  name: string
  /** The orb's state. Default `listening`. */
  state?: VoiceOrbState
  /** The orb's level. A getter animates at 60 fps without re-rendering. */
  level?: ChatcnLevel
}

export interface MeetingCaption {
  id: string
  /** Who said it, as shown in the captions bar. */
  speaker: string
  /** What has been heard so far. Append to it; the bar rolls up as lines fill. */
  text: string
  /** Still being spoken. Screen readers hear a caption once it is no longer live. */
  live?: boolean
}

export type MeetingNoteKind = "decision" | "action"

export interface MeetingNote {
  id: string
  kind: MeetingNoteKind
  text: string
  /** Meeting time it came up, such as `12:04`. */
  at: string
  /** Words append at 40 ms each while true. */
  streaming?: boolean
}

export interface MeetingGridProps
  extends FrameLiteProps,
    Omit<React.ComponentProps<"div">, "children" | "title"> {
  people: MeetingPerson[]
  /** The note taking assistant's tile, last in the grid. */
  assistant?: MeetingAssistant
  /** Id of the person speaking. Their tile wears the ring. */
  speaking?: string | null
  /** The speaker's level from 0 to 1, or a getter. The ring's opacity follows it. */
  level?: ChatcnLevel
  captions?: MeetingCaption[]
  notes?: MeetingNote[]
  /** The meeting name in the control bar. */
  title?: string
  /** Time since the meeting started, such as `12:04`. */
  elapsed?: string
  /** Captions shown at first. Default true; the captions button toggles them. */
  defaultCaptions?: boolean
  onLeave?: () => void
  /** Fades the captions and the notes added since mount, such as before a demo loop restarts. */
  clearing?: boolean
}

/** Under this viewport width the notes move under the stage. */
const NARROW = 760

/* -------------------------------------------------------------------------------------------------
 * Reduced motion
 * -----------------------------------------------------------------------------------------------*/

const REDUCED = "(prefers-reduced-motion: reduce)"

/** True when the user asked for reduced motion. Updates live when the setting changes. */
function useChatcnPrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia?.(REDUCED)
    if (!query) return
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return reduced
}

/** Columns and rows for `n` tiles: 1, 2 across, 2 by 2, then 3 by 2, then 3 by 3. */
function gridShape(n: number, narrow: boolean) {
  if (n <= 1) return { cols: 1, rows: 1 }
  if (n === 2) return narrow ? { cols: 1, rows: 2 } : { cols: 2, rows: 1 }
  if (n <= 4) return { cols: 2, rows: 2 }
  if (n <= 6) return narrow ? { cols: 2, rows: 3 } : { cols: 3, rows: 2 }
  return { cols: 3, rows: Math.ceil(n / 3) }
}

const DEFAULT_VIEWPORT: FrameViewportSize = { width: 1280, height: 800 }

/* -------------------------------------------------------------------------------------------------
 * FrameLite
 * -----------------------------------------------------------------------------------------------*/

interface FrameLiteRootProps extends FrameLiteProps, Omit<React.ComponentProps<"div">, "children"> {
  /** `data-slot` of the root. Default `frame-lite`. */
  slot?: string
  /** Rendered over the screen at the viewport size, outside `screenClassName`: status bars, badges. */
  overlay?: React.ReactNode
  children?: React.ReactNode
}

/** The thin bezel, in viewport px. */
const BEZEL_THIN = 10

function bezelSize(bezel: FrameBezel) {
  return bezel === "thin" ? BEZEL_THIN : 0
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/* -------------------------------------------------------------------------------------------------
 * useFitScale
 * -----------------------------------------------------------------------------------------------*/

/**
 * The factor that fits something drawn `viewportWidth` px wide into the box `ref` points at:
 * box width / `viewportWidth`. Measured before the first paint and kept in step by a
 * ResizeObserver whose update is flushed in the same frame, so a resize never shows one frame at
 * the old scale. Layout sizes are used, so transforms on ancestors never feed back. Returns 0
 * until the box has been measured.
 */
export function useFitScale(ref: React.RefObject<HTMLElement | null>, viewportWidth: number) {
  const [scale, setScale] = React.useState(0)
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || viewportWidth <= 0) return
    const apply = (w: number, sync: boolean) => {
      if (!w) return
      const next = Math.round((w / viewportWidth) * 10000) / 10000
      const update = () => setScale((prev) => (prev === next ? prev : next))
      if (sync) flushSync(update)
      else update()
    }
    // The observer's first report arrives after layout and before paint, with the fractional
    // width; offsetWidth (whole px) is only the fallback where there is no observer.
    if (typeof ResizeObserver === "undefined") {
      apply(el.offsetWidth, false)
      return
    }
    const ro = new ResizeObserver(([entry]) =>
      apply(entry?.borderBoxSize?.[0]?.inlineSize ?? el.offsetWidth, true),
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, viewportWidth])
  return scale
}

/* -------------------------------------------------------------------------------------------------
 * FrameViewport
 * -----------------------------------------------------------------------------------------------*/

interface FrameViewportProps {
  viewport: FrameViewportSize
  /** From `useFitScale`. 0 hides the children until the first measure. */
  scale: number
  safe?: FrameSafeArea
  /** Corner radius in viewport px. The clip is drawn unscaled, so corners stay crisp. */
  radius?: number
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
}

/**
 * Children laid out in a box of exactly `viewport.width` by `viewport.height`, scaled from the
 * top left into an outer box `viewport.height * scale` tall, so the page flows around the real
 * rendered size. The outer box keeps its height from the aspect ratio before the first measure:
 * nothing below it moves when the scale arrives.
 */
function FrameViewport({
  viewport,
  scale,
  safe,
  radius = 0,
  className,
  style,
  children,
}: FrameViewportProps) {
  const { width, height } = viewport
  return React.createElement(
    "div",
    {
      "data-slot": "frame-viewport",
      style: {
        position: "relative",
        width: "100%",
        aspectRatio: `${width} / ${height}`,
        overflow: "hidden",
        borderRadius: radius * scale,
        isolation: "isolate",
      },
    },
    React.createElement(
      "div",
      {
        "data-slot": "frame-screen",
        className,
        style: {
          ...style,
          position: "absolute",
          left: 0,
          top: 0,
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          visibility: scale > 0 ? undefined : "hidden",
          // Only the given sides are set, so a frame nested in another reads the outer insets.
          ...(safe
            ? {
                "--chatcn-safe-top": `${safe.top ?? 0}px`,
                "--chatcn-safe-right": `${safe.right ?? 0}px`,
                "--chatcn-safe-bottom": `${safe.bottom ?? 0}px`,
                "--chatcn-safe-left": `${safe.left ?? 0}px`,
              }
            : null),
        } as React.CSSProperties,
      },
      children,
    ),
  )
}

/**
 * The free frame shell: a measured root, an optional bezel and the scaled screen. Hairlines and
 * the bezel ring are drawn on the unscaled root, so they stay one whole device pixel at any
 * scale. `--chatcn-frame-k` on the root holds the scale for children that need it.
 */
function FrameLite({
  viewport = DEFAULT_VIEWPORT,
  width = "100%",
  bezel = "hairline",
  radius = 0,
  screenClassName,
  safe,
  slot = "frame-lite",
  overlay,
  className,
  style,
  children,
  ref,
  ...props
}: FrameLiteRootProps) {
  const inner = React.useRef<HTMLDivElement | null>(null)
  const b = bezelSize(bezel)
  const total = { width: viewport.width + b * 2, height: viewport.height + b * 2 }
  const scale = useFitScale(inner, total.width)
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      inner.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  const bezelStyle: React.CSSProperties =
    bezel === "thin"
      ? {
          padding: b * scale,
          borderRadius: (radius + b) * scale,
          // The 12% white ring and the dark bezel are hardware details, the same in both themes.
          // design-lint-ignore-next-line hardware edge ring from the frames spec, theme independent
          boxShadow: "inset 0 0 0 1px oklch(1 0 0 / 0.12)",
        }
      : bezel === "hairline"
        ? { borderRadius: radius * scale, boxShadow: "0 0 0 1px var(--chatcn-border)" }
        : { borderRadius: radius * scale }

  return React.createElement(
    "div",
    {
      ref: setRef,
      "data-slot": slot,
      "data-bezel": bezel,
      className: [
        "relative min-w-0 shrink-0",
        // Shadows and fills drop out in forced colors: an outline keeps the frame's edge.
        bezel === "none"
          ? ""
          : "forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]",
        bezel === "thin"
          ? // design-lint-ignore-next-line the dark bezel is hardware: near black in both themes
            "bg-[color-mix(in_oklab,var(--chatcn-fg)_92%,transparent)] dark:bg-[oklch(0_0_0/0.92)]"
          : "",
        className ?? "",
      ]
        .join(" ")
        .trim(),
      style: {
        width,
        maxWidth: typeof width === "number" ? "100%" : `min(100%, ${total.width}px)`,
        aspectRatio: `${total.width} / ${total.height}`,
        // The bezel padding sits inside the measured width, whatever the page's box sizing.
        boxSizing: "border-box",
        ...bezelStyle,
        "--chatcn-frame-k": scale,
        ...style,
      } as React.CSSProperties,
      ...props,
    },
    React.createElement(
      FrameViewport,
      { viewport, scale, safe, radius, className: screenClassName },
      children,
      overlay,
    ),
  )
}

/**
 * The stage is near black in both themes: the foreground at 96% in light, the canvas lifted by 4%
 * of the foreground in dark, so both land on the same lightness. Tiles sit one step above it. The
 * ring is the primary, lifted until it reads on the stage, so the ink theme gets a light ring and
 * a coloured theme keeps its hue.
 */
const STAGE_VARS = cn(
  "[--mg-stage:color-mix(in_oklab,var(--chatcn-fg)_96%,var(--chatcn-bg))]",
  "dark:[--mg-stage:color-mix(in_oklab,var(--chatcn-bg)_96%,var(--chatcn-fg))]",
  "[--mg-tile:color-mix(in_oklab,var(--mg-stage),var(--chatcn-on-media)_7%)]",
  "[--mg-ink:var(--chatcn-on-media)]",
  "[--mg-ink-muted:color-mix(in_oklab,var(--chatcn-on-media)_72%,var(--mg-stage))]",
  "[--mg-ring:color-mix(in_oklab,var(--chatcn-on-media)_88%,var(--mg-stage))]",
  // design-lint-ignore-next-line derived from the primary token, lifted so it reads on the stage
  "supports-[color:oklch(from_red_l_c_h)]:[--mg-ring:oklch(from_var(--chatcn-primary)_max(l,0.86)_c_h)]",
)

const TONES: Record<MeetingTone, string> = {
  1: "[--mg-tone:var(--chatcn-blue)]",
  2: "[--mg-tone:var(--chatcn-teal)]",
  3: "[--mg-tone:var(--chatcn-purple)]",
  4: "[--mg-tone:var(--chatcn-amber)]",
  5: "[--mg-tone:var(--chatcn-green)]",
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
  ["path", {"d":"m4 4 16 16"}],
  ["path", {"d":"M9 5.75V5.5a3 3 0 0 1 3-3 3 3 0 0 1 3 3V10a3 3 0 0 1-.06.58"}],
  ["path", {"d":"m9.87 12.11-.07-.07"}],
  ["path", {"d":"M18.5 10a6.5 6.5 0 0 1-.9 3.3"}],
  ["path", {"d":"M12.6 16.47A6.5 6.5 0 0 1 5.5 10"}],
  ["path", {"d":"M12 16.5V21"}],
]

const MicOffIcon: Icon = /* @__PURE__ */ createIcon("mic-off", iconNode)

/* -------------------------------------------------------------------------------------------------
 * Tiles
 * -----------------------------------------------------------------------------------------------*/

function NameChip({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <span
      data-slot="meeting-grid-name"
      className="rounded-(--chatcn-radius-xs) text-[0.8125rem]/[1.25rem] bg-(color:--chatcn-on-media-shadow) absolute start-2 bottom-2 inline-flex h-6 max-w-[calc(100%-16px)] items-center gap-1.5 px-2 font-medium text-[var(--mg-ink)] forced-colors:border"
    >
      {muted ? (
        <MicOffIcon aria-label="Muted" className="-ms-0.5 size-3.5 shrink-0 text-[var(--mg-ink)]" />
      ) : null}
      <span className="min-w-0 truncate">{children}</span>
    </span>
  )
}

const clamp01 = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0)

/** Reads a level source. Undefined reads as silence. */
function readLevel(level: ChatcnLevel | undefined): number {
  if (level === undefined) return 0
  return clamp01(typeof level === "function" ? level() : level)
}

/** Moves `current` toward `target` with an exponential approach: critically damped, no bounce. */
function approach(current: number, target: number, rate: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-rate * dt))
}

/* -------------------------------------------------------------------------------------------------
 * Speaking ring
 * -----------------------------------------------------------------------------------------------*/

/**
 * The 2 px ring on the speaking tile. Its opacity follows the level from 0.4 to 1, read once per
 * frame, rising fast and falling slowly so it breathes with the voice instead of flickering
 * between syllables. It eases out when the speaker stops and the loop sleeps once it is gone.
 * Under reduced motion the ring is a steady 1 while speaking.
 */
function SpeakingRing({
  speaking,
  level,
  reduced,
}: {
  speaking: boolean
  level?: ChatcnLevel
  reduced: boolean
}) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const value = React.useRef(0)
  const levelRef = React.useRef(level)
  levelRef.current = level

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      value.current = speaking ? 1 : 0
      el.style.opacity = String(value.current)
      return
    }
    let raf = 0
    let last = 0
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      const heard = Math.min(1, readLevel(levelRef.current) / 0.7)
      const target = speaking ? 0.4 + 0.6 * heard : 0
      const rate = target > value.current ? 16 : speaking ? 4 : 9
      value.current = approach(value.current, target, rate, dt)
      el.style.opacity = value.current.toFixed(3)
      if (!speaking && value.current < 0.004) {
        value.current = 0
        el.style.opacity = "0"
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [speaking, reduced])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="meeting-grid-ring"
      className="rounded-(--chatcn-radius-lg) pointer-events-none absolute inset-0 shadow-[inset_0_0_0_2px_var(--mg-ring)] forced-colors:border-2 forced-colors:border-[Highlight]"
      style={{ opacity: 0 }}
    />
  )
}

function PersonTile({
  person,
  index,
  speaking,
  level,
  muted,
  reduced,
  compact,
  style,
}: {
  style: React.CSSProperties
  person: MeetingPerson
  index: number
  speaking: boolean
  level?: ChatcnLevel
  muted: boolean
  reduced: boolean
  compact: boolean
}) {
  const tone = person.tone ?? (((index % 5) + 1) as MeetingTone)
  const label = person.self ? "You" : person.name
  return (
    <li
      data-slot="meeting-grid-tile"
      data-speaking={speaking ? "" : undefined}
      data-muted={muted ? "" : undefined}
      aria-label={`${person.self ? `${person.name} (you)` : person.name}${muted ? ", muted" : ""}${speaking ? ", speaking" : ""}`}
      style={style}
      className={cn(
        "rounded-(--chatcn-radius-lg) relative grid min-w-0 place-items-center overflow-hidden",
        "bg-[color-mix(in_oklab,var(--mg-tone)_12%,var(--mg-tile))] forced-colors:border",
        TONES[tone],
      )}
    >
      <span
        aria-hidden="true"
        data-slot="meeting-grid-initials"
        className={cn(
          "grid place-items-center rounded-full font-medium text-[var(--mg-ink)] select-none",
          "bg-[color-mix(in_oklab,var(--mg-tone)_44%,var(--mg-tile))]",
          compact
            ? "size-[52px] text-[19px] leading-none tracking-[-0.01em]"
            : "size-[72px] text-[26px] leading-none tracking-[-0.015em]",
        )}
      >
        {person.initials}
      </span>
      <NameChip muted={muted}>{label}</NameChip>
      <SpeakingRing speaking={speaking} level={level} reduced={reduced} />
    </li>
  )
}

type VoiceOrbSize = "sm" | "md" | "lg" | "xl"

interface VoiceOrbProps extends Omit<React.ComponentProps<"div">, "children"> {
  state?: VoiceOrbState
  /**
   * Audio level from 0 to 1: the user's input while listening, the agent's output while speaking.
   * Pass a getter (`() => number`) to animate at 60 fps without re-rendering.
   */
  level?: ChatcnLevel
  /** Input level, when you meter both sides. Used while listening. Falls back to `level`. */
  inputLevel?: ChatcnLevel
  /** Output level, when you meter both sides. Used while speaking. Falls back to `level`. */
  outputLevel?: ChatcnLevel
  /**
   * Drive listening and speaking with a built-in speech simulator wherever no level is passed.
   * For demos, empty states and design reviews without a microphone. Default `false`.
   */
  simulate?: boolean
  /** 40, 72, 144 or 224 px, or any number of px. Default `lg`. */
  size?: VoiceOrbSize | number
  /**
   * `canvas` draws the moving sphere. `svg` is the lightweight fallback: the same forms, still,
   * with the level scaling the whole orb. `auto` picks canvas and falls back where 2D canvas is
   * missing. Default `auto`.
   */
  renderer?: "auto" | "canvas" | "svg"
  /** Force reduced motion on or off. Defaults to the user's setting. */
  reducedMotion?: boolean
  /** Accessible name. Defaults to the state, for example "Voice: listening". */
  label?: string
}

const SIZES: Record<VoiceOrbSize, number> = { sm: 40, md: 72, lg: 144, xl: 224 }

interface ChatcnSpeechLevel {
  /** Current smoothed level from 0 to 1. Call it every frame. */
  getLevel: () => number
  /** `count` band levels from 0 to 1, lowest first, with two moving formant humps. */
  getBands: (count: number) => Float32Array
  setSpeaking: (speaking: boolean) => void
  isSpeaking: () => boolean
}

/* -------------------------------------------------------------------------------------------------
 * Simulated speech levels
 *
 * Demos, tests and design reviews need a voice without a microphone. A random walk reads as
 * noise; speech has syllables (about four a second), short gaps between words and a slower phrase
 * contour. This generator models those three layers so a meter driven by it looks like someone
 * talking.
 * -----------------------------------------------------------------------------------------------*/

interface ChatcnSpeechLevelOptions {
  /** Changes the rhythm, so two voices never move in lockstep. Default 1. */
  seed?: number
  /** Syllables per second. Default 4.2. */
  syllableRate?: number
  /** Peak level from 0 to 1. Default 0.8. */
  loudness?: number
  /** Level while silent, so a live meter never looks dead. Default 0.02. */
  floor?: number
}

const fract = (x: number) => x - Math.floor(x)

const hash = (n: number, seed: number) => fract(Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453)

/** A speech-like level source you start and stop. Framework free; see `useChatcnSimulatedLevel`. */
export function createChatcnSpeechLevel(options: ChatcnSpeechLevelOptions = {}): ChatcnSpeechLevel {
  const { seed = 1, syllableRate = 4.2, loudness = 0.8, floor = 0.02 } = options
  let speaking = false
  let envelope = floor
  let last = 0
  let phase = 0
  let syllable = 0

  const target = (t: number) => {
    if (!speaking) return floor + 0.01 * (0.5 + 0.5 * Math.sin(t * 7.3 + seed))
    const k = Math.floor(phase)
    const u = phase - k
    let amp = 0.45 + 0.55 * hash(k, seed)
    // Roughly one slot in six is the gap between words.
    if (hash(k * 1.7 + 3, seed) < 0.17) amp *= 0.08
    const shape = u < 0.22 ? (u / 0.22) ** 0.7 : (1 - (u - 0.22) / 0.78) ** 1.5
    const contour = 0.78 + 0.22 * Math.sin(t * 0.55 + seed * 2)
    return loudness * contour * (0.12 + 0.88 * amp * shape)
  }

  const getLevel = () => {
    const now = performance.now()
    if (now - last < 8) return envelope
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
    last = now
    const t = now / 1000
    // Syllable length jitters by up to 40 percent, so the rhythm never ticks like a clock.
    const k = Math.floor(phase)
    phase += dt * syllableRate * (0.8 + 0.4 * hash(k * 3.1, seed))
    syllable = k
    const goal = target(t)
    const rate = goal > envelope ? 28 : 9
    envelope += (goal - envelope) * (1 - Math.exp(-rate * dt))
    return envelope
  }

  const getBands = (count: number) => {
    const level = getLevel()
    const out = new Float32Array(Math.max(0, count))
    const t = performance.now() / 1000
    // Formants move per syllable: vowels change where the energy sits.
    const f1 = 0.16 + 0.1 * hash(syllable * 2.3, seed)
    const f2 = 0.42 + 0.18 * hash(syllable * 5.9 + 1, seed)
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0.5 : i / (count - 1)
      const bump = Math.exp(-(((x - f1) / 0.14) ** 2)) + 0.75 * Math.exp(-(((x - f2) / 0.2) ** 2))
      const air = 0.18 * (1 - x)
      const flicker = 0.85 + 0.15 * Math.sin(t * 23 + i * 1.9 + seed)
      out[i] = Math.min(1, level * (bump + air) * flicker * 1.15)
    }
    return out
  }

  return {
    getLevel,
    getBands,
    setSpeaking: (next) => {
      speaking = next
    },
    isSpeaking: () => speaking,
  }
}

const voiceOrbStateLabels: Record<VoiceOrbState, string> = {
  idle: "Ready",
  connecting: "Connecting",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
  interrupted: "Interrupted",
  muted: "Muted",
  error: "Disconnected",
}

/* -------------------------------------------------------------------------------------------------
 * Form
 *
 * The orb is a sphere drawn as fine contour lines, tilted toward the viewer. Lines facing you are
 * darker and heavier, lines turning away are lighter, and the far side shows through faintly, so
 * the form reads as volume without a single gradient. Every state is a set of form parameters;
 * the canvas eases the current form toward the target every frame, so any state can follow any
 * other and the sphere morphs instead of cutting.
 *
 * - idle: calm, breathing slowly, the surface barely drifting.
 * - connecting: each line traced only in part, the traces chasing around the sphere.
 * - listening: waves travel inward to the front of the sphere and swell with the user's voice.
 * - thinking: smaller, turning on its axis, a band of light sweeping down it. Masks latency.
 * - speaking: waves travel outward from the front and the sphere swells with the agent's voice.
 * - interrupted: pressed flat, the waves stopped, the moment the user cuts in.
 * - muted: dotted lines, faint and still.
 * - error: the sphere split in two.
 *
 * The direction of the waves says who is talking, so the orb reads with the sound off.
 * -----------------------------------------------------------------------------------------------*/

interface OrbForm {
  /** Radius multiplier. */
  scale: number
  /** Flowing surface displacement. */
  flow: number
  /** How fast the surface flows. */
  stir: number
  /** Height of the waves running across the front. */
  wave: number
  /** Wave speed. Positive travels outward from the front, negative inward. */
  travel: number
  /** Turn speed around the vertical axis, in radians per second. */
  turn: number
  /** Breathing amplitude. */
  breathe: number
  /** Line opacity. */
  ink: number
  /** Opacity of the far side, seen through the front. */
  back: number
  /** Share of each line drawn, 1 whole. Below 1 the traces chase around the sphere. */
  trace: number
  /** 0 solid lines, 1 dotted. */
  dots: number
  /** 0 whole, 1 split in two. */
  split: number
  /** 0 round, 1 flattened. */
  squash: number
  /** A band of light sweeping down the lines, the orb's version of the Thinking shimmer. */
  shimmer: number
}

/** Level-driven additions. Listening draws waves inward; speaking sends them out and swells. */
function withLevel(form: OrbForm, state: VoiceOrbState, level: number): OrbForm {
  if (state === "listening") {
    return {
      ...form,
      scale: form.scale + 0.06 * level,
      flow: form.flow + 0.05 * level,
      stir: form.stir + 1.1 * level,
      wave: form.wave + 0.05 * level,
      travel: form.travel - 2.2 * level,
    }
  }
  if (state === "speaking") {
    return {
      ...form,
      scale: form.scale + 0.08 * level,
      flow: form.flow + 0.03 * level,
      stir: form.stir + 1.4 * level,
      wave: form.wave + 0.065 * level,
      travel: form.travel + 2.6 * level,
    }
  }
  return form
}

function f(partial: Partial<OrbForm>): OrbForm {
  return {
    scale: 0.9,
    flow: 0,
    stir: 0,
    wave: 0,
    travel: 0,
    turn: 0,
    breathe: 0,
    ink: 1,
    back: 0.11,
    trace: 1,
    dots: 0,
    split: 0,
    squash: 0,
    shimmer: 0,
    ...partial,
  }
}

const FORMS: Record<VoiceOrbState, OrbForm> = {
  idle: f({ flow: 0.022, stir: 0.32, turn: 0.1, breathe: 0.014 }),
  connecting: f({ scale: 0.86, flow: 0.012, stir: 0.4, turn: 0.5, trace: 0.3, back: 0.08 }),
  listening: f({ flow: 0.03, stir: 0.6, wave: 0.014, travel: -0.9, turn: 0.16, breathe: 0.01 }),
  thinking: f({ scale: 0.84, flow: 0.08, stir: 1.3, turn: 1, breathe: 0.024, shimmer: 1 }),
  speaking: f({ flow: 0.026, stir: 0.7, wave: 0.02, travel: 1.3, turn: 0.22 }),
  interrupted: f({ scale: 0.88, flow: 0.016, squash: 0.16, back: 0.1 }),
  muted: f({ scale: 0.86, ink: 0.62, back: 0.05, dots: 1 }),
  error: f({ scale: 0.86, ink: 0.55, back: 0.06, split: 1 }),
}

/** Mid level for still frames, so listening and speaking still differ in shape. */
const STILL_LEVEL = 0.4

/** A state's form as a still frame: no breathing, and a longer trace so connecting reads. */
function stillForm(state: VoiceOrbState): OrbForm {
  const form = withLevel(FORMS[state], state, STILL_LEVEL)
  return { ...form, breathe: 0, trace: form.trace < 1 ? 0.55 : 1 }
}

/** Lines and samples per line for an orb of `px` CSS pixels. */
function density(px: number) {
  return {
    lines: Math.round(Math.min(22, Math.max(5, px / 10))),
    samples: px > 120 ? 120 : px > 60 ? 84 : 56,
  }
}

/** Phases that advance with time. Kept apart from the form so speed changes never jump. */
interface OrbPhase {
  flow: number
  wave: number
  turn: number
  breath: number
  trace: number
  /** Shimmer position, 0 above the sphere to 1 below it. */
  sweep: number
}

/* -------------------------------------------------------------------------------------------------
 * Geometry, shared by the canvas and the SVG renderers
 * -----------------------------------------------------------------------------------------------*/

type Point = [number, number]

interface Strokes {
  /** Front polylines by depth band (nearest last), then by shimmer step: `band * GLOWS + step`. */
  front: Point[][][]
  /** Far side polylines. */
  back: Point[][]
}

/** Depth bands for the front lines. Each band strokes once, so a frame is a handful of strokes. */
const BANDS = 5

/** Shimmer steps per depth band. Lines move between them a step at a time as the light passes. */
const GLOWS = 4

/** View tilt: the top of the sphere leans toward the viewer, so the upper lines open into rings. */
const TILT = 0.36

const COS_T = Math.cos(TILT)

const SIN_T = Math.sin(TILT)

/** Contour lines of the sphere at radius `r` around (cx, cy), sorted into depth bands. */
function sphere(
  form: OrbForm,
  phase: OrbPhase,
  cx: number,
  cy: number,
  r: number,
  lines: number,
  samples: number,
): Strokes {
  const front: Point[][][] = Array.from({ length: BANDS * GLOWS }, () => [])
  const back: Point[][] = []
  const breath = 1 + form.breathe * Math.sin(phase.breath)
  const radius = r * form.scale * breath
  const sx = 1 + form.squash * 0.5
  const sy = 1 - form.squash
  const ct = Math.cos(phase.turn)
  const st = Math.sin(phase.turn)

  for (let i = 0; i < lines; i++) {
    const lat = -Math.PI / 2 + (Math.PI * (i + 1)) / (lines + 1)
    const cl = Math.cos(lat)
    const sl = Math.sin(lat)
    // Each line's trace starts a little later than the one above, so traces spiral.
    const start = phase.trace + i * 0.06
    // How lit this line is by the shimmer band, in steps. Full light everywhere without shimmer.
    // Lines count from the bottom, so the light runs from the top of the sphere down.
    const off = (1 - (i + 0.5) / lines - (phase.sweep * 1.3 - 0.15)) / 0.18
    const near = Math.exp(-off * off)
    const lit = 1 - form.shimmer * (1 - near)
    const step = Math.round(lit * (GLOWS - 1))

    let line: Point[] | null = null
    let band = -2
    let prev: Point | null = null
    let prevZ = 0
    let prevOn = false

    for (let j = 0; j <= samples; j++) {
      const a = (j / samples) * Math.PI * 2
      const ux = cl * Math.cos(a)
      const uy = sl
      const uz = cl * Math.sin(a)
      // The flow field turns with the sphere; the lines themselves are symmetric.
      const fx = ux * ct - uz * st
      const fz = ux * st + uz * ct
      // Tilt toward the viewer: view space y and depth.
      const vy = uy * COS_T - uz * SIN_T
      const vz = uy * SIN_T + uz * COS_T

      const flow =
        0.5 * Math.sin(2.3 * fx + 1.4 * uy + phase.flow) +
        0.3 * Math.sin(3.1 * uy - 1.9 * fz - phase.flow * 1.27 + 1.1) +
        0.2 * Math.sin(4.3 * fz + 2.6 * fx + phase.flow * 0.71 + 2.4)
      // Waves run out from (or in to) the point of the sphere nearest the viewer.
      const front01 = Math.max(vz, 0)
      const dist = Math.acos(Math.min(1, Math.max(-1, vz)))
      const wave = Math.sin(dist * 8 - phase.wave) * front01

      // Small rings near the poles move less, so they never crumple into polygons.
      const give = 0.3 + 0.7 * cl
      const rr = radius * (1 + give * (form.flow * flow + form.wave * wave))
      // Waves also lift the lines on screen, so they read even where the surface faces you.
      const lift = form.wave * wave * radius * 0.7 * give
      const point: Point = [cx + ux * rr * sx, cy - (vy * rr + lift) * sy]

      let on = true
      // Near whole, draw whole: the last sliver of a trace would show as a pinhole gap.
      if (form.trace < 0.985) {
        const u = (((j / samples - start) % 1) + 1) % 1
        on = u < form.trace
      }

      if (prev && on && prevOn) {
        const z = (prevZ + vz) / 2
        const next = z < 0 ? -1 : Math.min(BANDS - 1, Math.floor(z * BANDS)) * GLOWS + step
        if (next !== band || !line) {
          line = [prev]
          if (next < 0) back.push(line)
          else (front[next] as Point[][]).push(line)
          band = next
        }
        line.push(point)
      } else {
        line = null
        band = -2
      }
      prev = point
      prevZ = vz
      prevOn = on
    }
  }
  return { front, back }
}

const STILL_PHASE: OrbPhase = {
  flow: 1.3,
  wave: 2.2,
  turn: 0.6,
  breath: 0,
  trace: 0.15,
  sweep: 0.4,
}

/** Base line weight in CSS pixels for an orb of `px`. */
const lineWeight = (px: number) => Math.min(1.6, Math.max(0.9, px / 130))

function polylineData(points: Point[]) {
  let d = ""
  for (let k = 0; k < points.length; k++) {
    const p = points[k] as Point
    d += `${k ? "L" : "M"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`
  }
  return d
}

/** Opacity and weight of a front band: the nearer, the darker and heavier, then the shimmer. */
function bandStyle(index: number) {
  const z = (Math.floor(index / GLOWS) + 0.5) / BANDS
  const lit = (index % GLOWS) / (GLOWS - 1)
  return { alpha: (0.28 + 0.72 * z ** 0.8) * (0.45 + 0.55 * lit), weight: 0.7 + 0.55 * z }
}

/* -------------------------------------------------------------------------------------------------
 * SVG renderer: the fallback, and the form reference
 * -----------------------------------------------------------------------------------------------*/

function OrbSvg({
  state,
  px,
  levelFor,
  reducedMotion,
}: {
  state: VoiceOrbState
  px: number
  levelFor: () => number
  reducedMotion: boolean
}) {
  // A plain id: useId's punctuation is not valid inside url(#...).
  const id = `orb${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const scaleRef = React.useRef<SVGGElement>(null)
  const form = stillForm(state)
  const C = 50
  const R = 45
  const { lines, samples } = density(px)
  const strokes = sphere(form, STILL_PHASE, C, C, R, lines, samples)
  // Stroke widths in viewBox units, so lines keep their CSS pixel weight at any size.
  const unit = 100 / px
  const weight = lineWeight(px) * unit
  const live = !reducedMotion && (state === "listening" || state === "speaking")

  // Level drives a scale on the whole sphere, written straight to the DOM at about 30 fps.
  const levelRef = React.useRef(levelFor)
  levelRef.current = levelFor
  React.useEffect(() => {
    const el = scaleRef.current
    if (!el) return
    if (!live) {
      el.style.scale = ""
      return
    }
    let raf = 0
    let last = 0
    let env = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (now - last < 33) return
      const dt = last ? (now - last) / 1000 : 0.033
      last = now
      const lvl = levelRef.current()
      env = approach(env, lvl, lvl > env ? 16 : 5, dt)
      el.style.scale = String(1 + env * 0.08)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live])

  const dash = form.dots > 0.5 ? `0 ${(weight * 3.2).toFixed(2)}` : undefined
  const drawing = (
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {strokes.back.length ? (
        <path
          d={strokes.back.map(polylineData).join("")}
          strokeOpacity={form.back * form.ink}
          strokeWidth={weight * 0.7}
          strokeDasharray={dash}
        />
      ) : null}
      {strokes.front.map((bandLines, band) => {
        if (!bandLines.length) return null
        const style = bandStyle(band)
        return (
          <path
            // Bands are fixed positions from near to far.
            key={band}
            d={bandLines.map(polylineData).join("")}
            strokeOpacity={style.alpha * form.ink}
            strokeWidth={weight * style.weight * (form.dots > 0.5 ? 1.5 : 1)}
            strokeDasharray={dash}
          />
        )
      })}
    </g>
  )

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      data-slot="voice-orb-svg"
      className="absolute inset-0 size-full overflow-visible"
    >
      <defs>
        <clipPath id={`${id}-top`}>
          <rect x="0" y="0" width="100" height="50" />
        </clipPath>
        <clipPath id={`${id}-bottom`}>
          <rect x="0" y="50" width="100" height="50" />
        </clipPath>
      </defs>
      <g
        ref={scaleRef}
        className="origin-center transition-[scale] duration-100 ease-linear [transform-box:view-box]"
      >
        {form.split > 0 ? (
          <>
            <g transform={`translate(0 ${-R * 0.06})`}>
              <g clipPath={`url(#${id}-top)`}>{drawing}</g>
            </g>
            <g transform={`translate(0 ${R * 0.06})`}>
              <g clipPath={`url(#${id}-bottom)`}>{drawing}</g>
            </g>
          </>
        ) : (
          drawing
        )}
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Theme colors for canvas
 * -----------------------------------------------------------------------------------------------*/

/** Resolved theme colors as CSS strings the canvas understands. Alpha goes through `globalAlpha`. */
interface ChatcnVoiceColors {
  /** The canvas `color`, so `text-*` classes tint the drawing. Defaults to the foreground. */
  fg: string
  muted: string
  subtle: string
  faint: string
  border: string
  fill: string
  bg: string
}

/* -------------------------------------------------------------------------------------------------
 * useChatcnVoiceCanvas
 * -----------------------------------------------------------------------------------------------*/

interface ChatcnVoiceFrame {
  ctx: CanvasRenderingContext2D
  /** CSS pixels. The context is already scaled for the device pixel ratio. */
  width: number
  height: number
  dpr: number
  /** Seconds of animated time. Only advances while frames run, so nothing jumps on resume. */
  t: number
  /** Seconds since the previous frame, capped at 50 ms. */
  dt: number
  colors: ChatcnVoiceColors
  reducedMotion: boolean
}

/** Draws one frame. Return true to keep animating, false to sleep until `invalidate()`. */
type ChatcnVoiceDraw = (frame: ChatcnVoiceFrame) => boolean

interface UseChatcnVoiceCanvasOptions {
  /** Force reduced motion on or off. Defaults to the user's setting. */
  reducedMotion?: boolean
}

interface ChatcnVoiceCanvas {
  /** Attach to a `<canvas>`. Its CSS size is observed; the backing store follows it. */
  ref: (element: HTMLCanvasElement | null) => void
  /** Ask for a frame. Call after props change; the loop sleeps when the drawing settles. */
  invalidate: () => void
  reducedMotion: boolean
  /** False until the canvas has a 2D context. Render a fallback while false. */
  supported: boolean
}

function readColors(element: Element): ChatcnVoiceColors {
  const style = getComputedStyle(element)
  const v = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
  const fg = style.color || v("--chatcn-fg", "currentColor")
  return {
    fg,
    muted: v("--chatcn-fg-muted", fg),
    subtle: v("--chatcn-fg-subtle", fg),
    faint: v("--chatcn-fg-faint", fg),
    border: v("--chatcn-border", fg),
    fill: v("--chatcn-fill-active", fg),
    bg: v("--chatcn-bg", "transparent"),
  }
}

/**
 * A sleeping requestAnimationFrame loop for voice visuals. Handles device pixel ratio, resizes,
 * theme changes (colors are re-read from CSS, so dark mode and `text-*` classes just work), and
 * pauses while the canvas is off screen or the tab is hidden. The draw function decides when to
 * sleep, so a settled orb or a silent meter costs nothing.
 */
function useChatcnVoiceCanvas(
  draw: ChatcnVoiceDraw,
  options: UseChatcnVoiceCanvasOptions = {},
): ChatcnVoiceCanvas {
  const prefersReduced = useChatcnPrefersReducedMotion()
  const reducedMotion = options.reducedMotion ?? prefersReduced
  const [supported, setSupported] = React.useState(true)

  const drawRef = React.useRef(draw)
  drawRef.current = draw
  const reducedRef = React.useRef(reducedMotion)
  reducedRef.current = reducedMotion

  const s = React.useRef({
    canvas: null as HTMLCanvasElement | null,
    ctx: null as CanvasRenderingContext2D | null,
    colors: null as ChatcnVoiceColors | null,
    raf: 0,
    running: false,
    visible: true,
    last: 0,
    t: 0,
    cleanup: [] as (() => void)[],
  })

  const frame = React.useCallback((now: number) => {
    const st = s.current
    st.raf = 0
    const canvas = st.canvas
    const ctx = st.ctx
    if (!canvas || !ctx) {
      st.running = false
      return
    }
    const dt = st.last ? Math.min(0.05, Math.max(0, (now - st.last) / 1000)) : 1 / 60
    st.last = now
    st.t += dt

    const dpr = Math.min(3, window.devicePixelRatio || 1)
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const bw = Math.max(1, Math.round(width * dpr))
    const bh = Math.max(1, Math.round(height * dpr))
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw
      canvas.height = bh
    }
    if (!st.colors) st.colors = readColors(canvas)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.globalAlpha = 1

    const keep =
      width > 0 &&
      height > 0 &&
      drawRef.current({
        ctx,
        width,
        height,
        dpr,
        t: st.t,
        dt,
        colors: st.colors,
        reducedMotion: reducedRef.current,
      })

    if (keep && st.visible) {
      st.raf = requestAnimationFrame(frameRef.current)
    } else {
      st.running = false
      st.last = 0
    }
  }, [])
  const frameRef = React.useRef(frame)
  frameRef.current = frame

  const invalidate = React.useCallback(() => {
    const st = s.current
    if (st.running || !st.ctx) return
    st.running = true
    st.raf = requestAnimationFrame(frameRef.current)
  }, [])

  const ref = React.useCallback(
    (canvas: HTMLCanvasElement | null) => {
      const st = s.current
      for (const fn of st.cleanup) fn()
      st.cleanup = []
      if (st.raf) cancelAnimationFrame(st.raf)
      st.raf = 0
      st.running = false
      st.canvas = canvas
      st.ctx = null
      st.colors = null
      if (!canvas) return

      const ctx = canvas.getContext("2d")
      if (!ctx) {
        setSupported(false)
        return
      }
      st.ctx = ctx

      const refreshColors = () => {
        st.colors = null
        invalidate()
      }

      const resize = new ResizeObserver(() => invalidate())
      resize.observe(canvas)
      st.cleanup.push(() => resize.disconnect())

      const io = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1]
        st.visible = entry ? entry.isIntersecting && !document.hidden : true
        if (st.visible) invalidate()
      })
      io.observe(canvas)
      st.cleanup.push(() => io.disconnect())

      const onVisibility = () => {
        st.visible = !document.hidden
        if (st.visible) invalidate()
      }
      document.addEventListener("visibilitychange", onVisibility)
      st.cleanup.push(() => document.removeEventListener("visibilitychange", onVisibility))

      // Theme switches toggle a class or attribute on <html>; the system theme fires a query.
      const mo = new MutationObserver(refreshColors)
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      })
      st.cleanup.push(() => mo.disconnect())
      const dark = window.matchMedia?.("(prefers-color-scheme: dark)")
      dark?.addEventListener("change", refreshColors)
      st.cleanup.push(() => dark?.removeEventListener("change", refreshColors))

      invalidate()
    },
    [invalidate],
  )

  // Reduced motion changes the drawing, so draw again.
  React.useEffect(() => {
    void reducedMotion
    invalidate()
  }, [reducedMotion, invalidate])

  React.useEffect(
    () => () => {
      const st = s.current
      for (const fn of st.cleanup) fn()
      if (st.raf) cancelAnimationFrame(st.raf)
    },
    [],
  )

  return { ref, invalidate, reducedMotion, supported }
}

const KEYS = Object.keys(FORMS.idle) as (keyof OrbForm)[]

/** Breathing period per state, in seconds. */
const BREATH: Partial<Record<VoiceOrbState, number>> = { idle: 4.6, listening: 3.4, thinking: 1.8 }

function tracePolyline(ctx: CanvasRenderingContext2D, points: Point[]) {
  const first = points[0] as Point
  ctx.moveTo(first[0], first[1])
  for (let k = 1; k < points.length; k++) {
    const p = points[k] as Point
    ctx.lineTo(p[0], p[1])
  }
}

/* -------------------------------------------------------------------------------------------------
 * Canvas renderer
 * -----------------------------------------------------------------------------------------------*/

function OrbCanvas({
  state,
  levelFor,
  reducedMotion,
  onUnsupported,
}: {
  state: VoiceOrbState
  levelFor: () => number
  reducedMotion?: boolean
  onUnsupported: () => void
}) {
  const stateRef = React.useRef(state)
  stateRef.current = state
  const levelRef = React.useRef(levelFor)
  levelRef.current = levelFor

  const m = React.useRef({
    form: { ...FORMS[state] },
    phase: { ...STILL_PHASE },
    level: 0,
    first: true,
  })

  const canvas = useChatcnVoiceCanvas(
    ({ ctx, width, height, dt, colors, reducedMotion: reduced }) => {
      const st = m.current
      const current = stateRef.current
      const raw = current === "listening" || current === "speaking" ? levelRef.current() : 0

      // Reduced motion: the target form at fixed phases. Nothing moves; each state is a still.
      let form: OrbForm
      let phase: OrbPhase
      if (reduced) {
        form = stillForm(current)
        phase = STILL_PHASE
        st.form = { ...form }
        st.phase = { ...STILL_PHASE }
        st.level = 0
      } else {
        // Fast attack, slower release: syllables swell and settle, never flicker.
        st.level = approach(st.level, raw, raw > st.level ? 16 : 5, dt)
        const target = withLevel(FORMS[current], current, st.level)
        for (const key of KEYS) {
          // Splits and squashes land quickly; everything else glides.
          const rate = key === "split" || key === "squash" ? 11 : key === "trace" ? 4 : 6
          st.form[key] = st.first ? target[key] : approach(st.form[key], target[key], rate, dt)
        }
        st.first = false
        form = st.form
        st.phase.flow += dt * form.stir
        st.phase.wave += dt * form.travel * 6
        st.phase.turn += dt * form.turn
        st.phase.breath += (dt * Math.PI * 2) / (BREATH[current] ?? 3.6)
        st.phase.trace += dt * 0.42
        // One sweep every 1.8 s, the same pace as the Thinking label's shimmer.
        st.phase.sweep = (st.phase.sweep + dt / 1.8) % 1
        phase = st.phase
      }

      const px = Math.min(width, height)
      const cx = width / 2
      const cy = height / 2
      const r = (px / 2) * 0.9
      const { lines, samples } = density(px)
      const strokes = sphere(form, phase, cx, cy, r, lines, samples)
      const weight = lineWeight(px)

      const paint = () => {
        ctx.strokeStyle = colors.fg
        ctx.lineCap = "round"
        ctx.lineJoin = "round"
        if (form.dots > 0.5) ctx.setLineDash([0, weight * 3.2])
        else if (form.dots > 0.01) ctx.setLineDash([weight * 6 * (1 - form.dots), weight * 3.2])
        if (form.back > 0.005 && strokes.back.length) {
          ctx.beginPath()
          for (const line of strokes.back) tracePolyline(ctx, line)
          ctx.globalAlpha = form.back * form.ink
          ctx.lineWidth = weight * 0.7
          ctx.stroke()
        }
        strokes.front.forEach((bandLines, band) => {
          if (!bandLines.length) return
          const style = bandStyle(band)
          ctx.beginPath()
          for (const line of bandLines) tracePolyline(ctx, line)
          ctx.globalAlpha = style.alpha * form.ink
          ctx.lineWidth = weight * style.weight * (form.dots > 0.5 ? 1.5 : 1)
          ctx.stroke()
        })
        ctx.setLineDash([])
        ctx.globalAlpha = 1
      }

      if (form.split > 0.01) {
        const gap = form.split * r * 0.12
        for (const half of [-1, 1]) {
          ctx.save()
          // Move first, then clip in the moved space, so each half keeps a clean cut edge.
          ctx.translate(0, (gap / 2) * half)
          ctx.beginPath()
          ctx.rect(0, half < 0 ? 0 : cy, width, half < 0 ? cy : height - cy)
          ctx.clip()
          paint()
          ctx.restore()
        }
      } else {
        paint()
      }

      if (reduced) return false
      // Sleep once the form has settled and nothing moves.
      const target = withLevel(FORMS[current], current, st.level)
      const settled = KEYS.every((key) => Math.abs(st.form[key] - target[key]) < 0.0015)
      const moving =
        (form.stir > 0.002 && form.flow > 0.0005) ||
        form.breathe > 0.0005 ||
        form.turn > 0.002 ||
        form.trace < 0.985 ||
        form.shimmer > 0.005 ||
        (Math.abs(form.travel) > 0.002 && form.wave > 0.0005)
      return !settled || moving || st.level > 0.002
    },
    { reducedMotion },
  )

  React.useEffect(() => {
    void state
    canvas.invalidate()
  }, [state, canvas.invalidate])

  React.useEffect(() => {
    if (!canvas.supported) onUnsupported()
  }, [canvas.supported, onUnsupported])

  return (
    // The wrapper is role="img", so the canvas is already presentational.
    <canvas ref={canvas.ref} data-slot="voice-orb-canvas" className="absolute inset-0 size-full" />
  )
}

/* -------------------------------------------------------------------------------------------------
 * VoiceOrb
 * -----------------------------------------------------------------------------------------------*/

/**
 * The voice presence. A monochrome sphere of fine contour lines whose form and motion carry the
 * whole state machine: no color, no glow. Feed it a level (a number, or a getter for 60 fps) and
 * a state; it morphs between states on its own. Canvas by default, an SVG fallback with the same
 * forms, and a still form per state under reduced motion.
 */
function VoiceOrb({
  state = "idle",
  level,
  inputLevel,
  outputLevel,
  simulate = false,
  size = "lg",
  renderer = "auto",
  reducedMotion: reducedProp,
  label,
  className,
  style,
  ...props
}: VoiceOrbProps) {
  const px = typeof size === "number" ? size : SIZES[size]
  const prefersReduced = useChatcnPrefersReducedMotion()
  const reducedMotion = reducedProp ?? prefersReduced
  const [canvasFailed, setCanvasFailed] = React.useState(false)
  const useSvg = renderer === "svg" || (renderer === "auto" && canvasFailed)

  // Two simulated voices, made on first use, so a plain orb costs nothing extra.
  const sims = React.useRef<{ user: ChatcnSpeechLevel; agent: ChatcnSpeechLevel } | null>(null)
  if (simulate && !sims.current) {
    sims.current = {
      user: createChatcnSpeechLevel({ seed: 3 }),
      agent: createChatcnSpeechLevel({ seed: 7, loudness: 0.85 }),
    }
  }
  React.useEffect(() => {
    const s = sims.current
    if (!s) return
    s.user.setSpeaking(simulate && state === "listening")
    s.agent.setSpeaking(simulate && state === "speaking")
  }, [simulate, state])

  const sources = React.useRef({ level, inputLevel, outputLevel, state, simulate })
  sources.current = { level, inputLevel, outputLevel, state, simulate }
  const levelFor = React.useCallback(() => {
    const { level: l, inputLevel: i, outputLevel: o, state: st, simulate: sim } = sources.current
    const s = sim ? sims.current : null
    if (st === "listening") {
      const source = i ?? l
      return source === undefined && s ? s.user.getLevel() : readLevel(source)
    }
    if (st === "speaking") {
      const source = o ?? l
      return source === undefined && s ? s.agent.getLevel() : readLevel(source)
    }
    return 0
  }, [])
  const onUnsupported = React.useCallback(() => setCanvasFailed(true), [])

  return (
    <div
      role="img"
      aria-label={label ?? `Voice: ${voiceOrbStateLabels[state].toLowerCase()}`}
      data-slot="voice-orb"
      data-voice-state={state}
      data-renderer={useSvg ? "svg" : "canvas"}
      style={{ width: px, height: px, ...style }}
      className={cn("text-(color:--chatcn-fg) relative shrink-0 select-none", className)}
      {...props}
    >
      {useSvg ? (
        <OrbSvg state={state} px={px} levelFor={levelFor} reducedMotion={reducedMotion} />
      ) : (
        <OrbCanvas
          state={state}
          levelFor={levelFor}
          reducedMotion={reducedProp}
          onUnsupported={onUnsupported}
        />
      )}
    </div>
  )
}

function AssistantTile({
  assistant,
  compact,
  reduced,
  style,
}: {
  style: React.CSSProperties
  assistant: MeetingAssistant
  compact: boolean
  reduced: boolean
}) {
  const state = assistant.state ?? "listening"
  return (
    <li
      data-slot="meeting-grid-assistant"
      data-state={state}
      aria-label={`${assistant.name}, taking notes`}
      style={style}
      className="rounded-(--chatcn-radius-lg) relative grid min-w-0 place-items-center overflow-hidden bg-[var(--mg-tile)] forced-colors:border"
    >
      <VoiceOrb
        state={state}
        level={assistant.level}
        size={compact ? 64 : 96}
        reducedMotion={reduced || undefined}
        label={`${assistant.name}: ${state}`}
        className="text-[var(--mg-ink)]"
      />
      <NameChip>{`${assistant.name}, taking notes`}</NameChip>
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Captions
 * -----------------------------------------------------------------------------------------------*/

/**
 * Two lines of captions at the bottom of the stage. Text appends as it is heard; when a word
 * starts a new line, the block rolls up one line from where it was (a measured transform, so an
 * earlier roll still in flight is continued, never restarted). Screen readers hear each caption
 * once, when it is no longer live.
 */
function CaptionsBar({
  captions,
  reduced,
  narrow,
  clearing,
}: {
  captions: MeetingCaption[]
  reduced: boolean
  narrow: boolean
  clearing: boolean
}) {
  const inner = React.useRef<HTMLDivElement>(null)
  const lastH = React.useRef(0)
  const shown = captions.slice(-3)

  React.useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const h = el.offsetHeight
    const grew = h - lastH.current
    lastH.current = h
    if (grew <= 0 || reduced || h === grew) {
      if (grew < 0) {
        el.style.transition = "none"
        el.style.transform = ""
      }
      return
    }
    // Continue from wherever an earlier roll has got to.
    const current = new DOMMatrixReadOnly(getComputedStyle(el).transform).m42
    el.style.transition = "none"
    el.style.transform = `translateY(${current + grew}px)`
    void el.offsetHeight
    el.style.transition = "transform 240ms var(--chatcn-ease-out)"
    el.style.transform = "translateY(0px)"
  })

  return (
    <div
      data-slot="meeting-grid-captions"
      role="log"
      aria-label="Captions"
      className={cn(
        "flex shrink-0 justify-center",
        narrow ? "h-[60px] px-4 pt-2.5 pb-2.5" : "h-[68px] px-6 pt-2.5 pb-2.5",
        "ease-(--chatcn-ease-out) transition-opacity duration-200",
        clearing ? "opacity-0" : "opacity-100",
      )}
    >
      <div
        className={cn(
          "flex w-full max-w-[720px] flex-col justify-end overflow-hidden",
          narrow ? "h-10" : "h-12",
        )}
      >
        <div ref={inner} className="will-change-transform">
          {shown.map((c) => (
            <p
              key={c.id}
              data-slot="meeting-grid-caption"
              data-live={c.live ? "" : undefined}
              dir="auto"
              className={cn(
                "text-pretty [overflow-wrap:anywhere] text-[var(--mg-ink-muted)]",
                narrow ? "text-[14px] leading-5" : "text-[16px] leading-6",
              )}
            >
              <span aria-hidden="true">
                <span className="font-semibold text-[var(--mg-ink)]">{c.speaker}</span> {c.text}
              </span>
              {c.live ? null : <span className="sr-only">{`${c.speaker}: ${c.text}`}</span>}
            </p>
          ))}
        </div>
      </div>
    </div>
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

const onStageFocus =
  "outline-none focus-visible:[outline:2px_solid_var(--mg-ring)] focus-visible:[outline-offset:2px]"

/* -------------------------------------------------------------------------------------------------
 * Control bar
 * -----------------------------------------------------------------------------------------------*/

function RoundToggle({
  label,
  pressed,
  inverted,
  onClick,
  children,
}: {
  label: string
  pressed: boolean
  /** Off states the room should notice (mic, camera) invert: a light disc with a dark glyph. */
  inverted?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          "relative grid size-10 shrink-0 place-items-center rounded-full [&_svg]:size-5 [@media(pointer:coarse)]:size-11",
          // The hit area reaches into the gaps, so it stays 44 px when a small embed scales the call down.
          "before:absolute before:-inset-1 before:rounded-full",
          "ease-(--chatcn-ease-out) transition-[background-color,color,scale] duration-150 active:scale-[0.97]",
          inverted
            ? "bg-[var(--mg-ink)] text-[var(--mg-stage)]"
            : pressed
              ? "bg-[color-mix(in_oklab,var(--mg-ring)_30%,var(--mg-stage))] text-[var(--mg-ink)]"
              : "bg-[color-mix(in_oklab,var(--mg-ink)_10%,var(--mg-stage))] text-[var(--mg-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_oklab,var(--mg-ink)_16%,var(--mg-stage))]",
          "forced-colors:border forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText]",
          onStageFocus,
        )}
      >
        {children}
      </button>
    </Tooltip>
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"M9 5.5a3 3 0 0 1 3-3 3 3 0 0 1 3 3V10a3 3 0 0 1-3 3 3 3 0 0 1-3-3z"}],
  ["path", {"d":"M18.5 10a6.5 6.5 0 0 1-13 0"}],
  ["path", {"d":"M12 16.5V21"}],
]

const MicIcon: Icon = /* @__PURE__ */ createIcon("mic", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M5.5 6H12a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H5.5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3"}],
  ["path", {"d":"m18.42 9.95 1.1-.79a1.25 1.25 0 0 1 1.98 1.02v3.64a1.25 1.25 0 0 1-1.98 1.02l-1.1-.79a1 1 0 0 1-.42-.81v-2.48a1 1 0 0 1 .42-.81"}],
]

const VideoIcon: Icon = /* @__PURE__ */ createIcon("video", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m4 4 16 16"}],
  ["path", {"d":"M10.24 6H12a3 3 0 0 1 3 3v1.76"}],
  ["path", {"d":"M12.47 17.96A3 3 0 0 1 12 18H5.5a3 3 0 0 1-3-3V9a3 3 0 0 1 .16-.95"}],
  ["path", {"d":"m18.42 9.95 1.1-.79a1.25 1.25 0 0 1 1.98 1.02v3.64a1.25 1.25 0 0 1-1.98 1.02l-1.1-.79a1 1 0 0 1-.42-.81v-2.48a1 1 0 0 1 .42-.81"}],
]

const VideoOffIcon: Icon = /* @__PURE__ */ createIcon("video-off", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M5.75 3.5h12.5a3 3 0 0 1 3 3v6.75a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 20.25h8"}],
]

const MonitorIcon: Icon = /* @__PURE__ */ createIcon("monitor", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3"}],
  ["path", {"d":"M7 11h2.5"}],
  ["path", {"d":"M12.5 11H17"}],
  ["path", {"d":"M7 15h6"}],
  ["path", {"d":"M16 15h1"}],
]

const CaptionsIcon: Icon = /* @__PURE__ */ createIcon("captions", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M3 13.75v1.5a1.5 1.5 0 0 0 1.5 1.5h2.75a1.5 1.5 0 0 0 1.5-1.5V13.6a11 11 0 0 1 6.5 0v1.65a1.5 1.5 0 0 0 1.5 1.5h2.75a1.5 1.5 0 0 0 1.5-1.5v-1.5a13 13 0 0 0-18 0"}],
]

const PhoneOffIcon: Icon = /* @__PURE__ */ createIcon("phone-off", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M13 7.75a4 4 0 1 1-8 0 4 4 0 1 1 8 0"}],
  ["path", {"d":"M2.5 21v-1.5a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4V21"}],
  ["path", {"d":"M15.52 3.76a3.5 3.5 0 0 1 3.73 3.49 3.5 3.5 0 0 1-3.21 3.49"}],
  ["path", {"d":"M21.25 21v-3.75a3.75 3.75 0 0 0-3.75-3.75"}],
]

const UsersIcon: Icon = /* @__PURE__ */ createIcon("users", iconNode8)

function ControlBar({
  title,
  elapsed,
  count,
  narrow,
  micOn,
  cameraOn,
  sharing,
  captionsOn,
  onMic,
  onCamera,
  onShare,
  onCaptions,
  onLeave,
}: {
  title?: string
  elapsed?: string
  count: number
  narrow: boolean
  micOn: boolean
  cameraOn: boolean
  sharing: boolean
  captionsOn: boolean
  onMic: () => void
  onCamera: () => void
  onShare: () => void
  onCaptions: () => void
  onLeave?: () => void
}) {
  return (
    <div
      data-slot="meeting-grid-controls"
      role="toolbar"
      aria-label="Call controls"
      className={cn("relative flex h-16 shrink-0 items-center", narrow ? "px-3" : "px-5")}
    >
      {narrow ? null : (
        <p className="text-[0.8125rem]/[1.25rem] flex min-w-0 flex-1 items-center gap-2 text-[var(--mg-ink-muted)]">
          {elapsed ? (
            <span
              data-slot="meeting-grid-elapsed"
              className="font-medium text-[var(--mg-ink)] tabular-nums"
            >
              {elapsed}
            </span>
          ) : null}
          {elapsed && title ? <span aria-hidden="true">·</span> : null}
          {title ? <span className="min-w-0 truncate">{title}</span> : null}
        </p>
      )}
      <div
        className={cn(
          "flex items-center gap-2",
          narrow
            ? "w-full justify-center"
            : "absolute start-1/2 -translate-x-1/2 rtl:translate-x-1/2",
        )}
      >
        <RoundToggle
          label={micOn ? "Mute microphone" : "Unmute microphone"}
          pressed={!micOn}
          inverted={!micOn}
          onClick={onMic}
        >
          {micOn ? <MicIcon /> : <MicOffIcon />}
        </RoundToggle>
        <RoundToggle
          label={cameraOn ? "Turn camera off" : "Turn camera on"}
          pressed={!cameraOn}
          inverted={!cameraOn}
          onClick={onCamera}
        >
          {cameraOn ? <VideoIcon /> : <VideoOffIcon />}
        </RoundToggle>
        <RoundToggle
          label={sharing ? "Stop sharing" : "Share screen"}
          pressed={sharing}
          onClick={onShare}
        >
          <MonitorIcon />
        </RoundToggle>
        <RoundToggle
          label={captionsOn ? "Hide captions" : "Show captions"}
          pressed={captionsOn}
          onClick={onCaptions}
        >
          <CaptionsIcon />
        </RoundToggle>
        <button
          type="button"
          data-slot="meeting-grid-leave"
          onClick={onLeave}
          className={cn(
            "text-[0.875rem]/[1.25rem] tracking-[-0.003em] relative ms-2 inline-flex h-10 shrink-0 items-center gap-2 rounded-full ps-3.5 pe-4 font-medium text-[var(--mg-ink)] [&_svg]:size-[18px] [@media(pointer:coarse)]:h-11",
            "before:absolute before:-inset-1 before:rounded-full",
            "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--mg-ink)_28%,transparent)]",
            "ease-(--chatcn-ease-out) transition-[background-color,scale] duration-150 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_oklab,var(--mg-ink)_10%,var(--mg-stage))]",
            "forced-colors:border",
            onStageFocus,
          )}
        >
          <PhoneOffIcon />
          Leave
        </button>
      </div>
      {narrow ? null : (
        <p className="text-[0.8125rem]/[1.25rem] flex flex-1 items-center justify-end gap-1.5 text-[var(--mg-ink-muted)] tabular-nums">
          <UsersIcon aria-hidden="true" className="size-4" />
          <span>
            {count}
            <span className="sr-only"> in the call</span>
          </span>
        </p>
      )}
    </div>
  )
}

const NOTES_WIDTH = 340

const WORD_MS = 40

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

/* -------------------------------------------------------------------------------------------------
 * Notes
 * -----------------------------------------------------------------------------------------------*/

/**
 * A note arriving word by word, 40 ms a word, with no effect on the words. The words still to
 * come are laid out and invisible from the first frame, so lines never rewrap and the row is its
 * final height before the first word shows.
 */
function StreamWords({ text, streaming }: { text: string; streaming: boolean }) {
  const words = React.useMemo(() => text.split(/(\s+)/).filter(Boolean), [text])
  const total = words.length
  const [shown, setShown] = React.useState(streaming ? 0 : total)
  const playing = React.useRef(streaming)
  if (streaming) playing.current = true
  const revealing = playing.current && shown < total
  React.useEffect(() => {
    if (!revealing) return
    const id = window.setTimeout(() => {
      setShown((s) => {
        let n = s + 1
        while (n < total && /^\s+$/.test(words[n] ?? "")) n++
        return Math.min(total, n)
      })
    }, WORD_MS)
    return () => window.clearTimeout(id)
  }, [revealing, shown, total, words])
  const visible = playing.current ? shown : total
  const done = !streaming && visible >= total
  const caret = done ? null : (
    <span className="relative" key="caret">
      <StreamingCaret
        status={visible < total ? "streaming" : "waiting"}
        className="absolute start-0.5 bottom-[0.2em] ms-0"
      />
    </span>
  )
  return (
    <>
      {visible === 0 ? caret : null}
      {words.map((w, i) => (
        <React.Fragment key={i}>
          {i < visible ? (
            w
          ) : (
            <span aria-hidden="true" className="invisible">
              {w}
            </span>
          )}
          {i === visible - 1 ? caret : null}
        </React.Fragment>
      ))}
    </>
  )
}

/**
 * One note. A note added after mount opens its row (grid rows 0fr to 1fr, so the section below
 * glides down rather than jumping) and fades in; the words then append.
 */
function NoteRow({
  note,
  enter,
  reduced,
  clearing,
}: {
  note: MeetingNote
  enter: boolean
  reduced: boolean
  clearing: boolean
}) {
  const [open, setOpen] = React.useState(!enter)
  React.useEffect(() => {
    if (open) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)))
    return () => cancelAnimationFrame(id)
  }, [open])
  return (
    <li
      data-slot="meeting-grid-note"
      data-kind={note.kind}
      data-state={note.streaming ? "streaming" : "done"}
      className={cn(
        "grid",
        reduced
          ? "ease-(--chatcn-ease-out) transition-opacity duration-150"
          : "ease-(--chatcn-ease-out) transition-[grid-template-rows,opacity] duration-[240ms]",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        open && !(enter && clearing) ? "opacity-100" : "opacity-0",
        reduced && "grid-rows-[1fr]",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="flex items-start gap-2.5 pb-3">
          <span aria-hidden="true" className="flex h-5 w-4 shrink-0 items-center justify-center">
            {note.kind === "action" ? (
              <span className="rounded-(--chatcn-radius-xs) border-(color:--chatcn-border-strong) size-3.5 border-[1.5px]" />
            ) : (
              <span className="bg-(color:--chatcn-fg-faint) size-1.5 rounded-full forced-colors:bg-[CanvasText]" />
            )}
          </span>
          <p
            dir="auto"
            className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 flex-1 text-pretty [overflow-wrap:anywhere]"
          >
            <StreamWords text={note.text} streaming={!!note.streaming} />
          </p>
          <time
            data-slot="meeting-grid-note-time"
            className="rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-(color:--chatcn-fg-subtle) mt-px inline-flex h-[18px] shrink-0 items-center px-1.5 text-[12px] leading-none font-medium tabular-nums"
          >
            {note.at}
          </time>
        </div>
      </div>
    </li>
  )
}

function NotesSection({
  title,
  notes,
  enterFrom,
  reduced,
  clearing,
}: {
  title: string
  notes: MeetingNote[]
  enterFrom: Set<string>
  reduced: boolean
  clearing: boolean
}) {
  return (
    <section aria-label={title} data-slot="meeting-grid-notes-section" className="mt-5 first:mt-0">
      <h3 className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) mb-2.5 font-medium">{title}</h3>
      {notes.length ? (
        <ol className="flex flex-col">
          {notes.map((n) => (
            <NoteRow
              key={n.id}
              note={n}
              enter={enterFrom.has(n.id)}
              reduced={reduced}
              clearing={clearing}
            />
          ))}
        </ol>
      ) : (
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) pb-3">None yet</p>
      )}
    </section>
  )
}

function NotesPanel({
  notes,
  assistant,
  title,
  narrow,
  reduced,
  clearing,
}: {
  notes: MeetingNote[]
  assistant?: MeetingAssistant
  title?: string
  narrow: boolean
  reduced: boolean
  clearing: boolean
}) {
  // Notes present at mount show at once; later ones open their row.
  const initial = React.useRef<Set<string> | null>(null)
  if (initial.current === null) initial.current = new Set(notes.map((n) => n.id))
  const enterFrom = React.useMemo(
    () => new Set(notes.filter((n) => !initial.current?.has(n.id)).map((n) => n.id)),
    [notes],
  )
  const decisions = notes.filter((n) => n.kind === "decision")
  const actions = notes.filter((n) => n.kind === "action")

  // The list joins the tab order exactly when it overflows, so keys can scroll it.
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = React.useState(false)
  React.useEffect(() => {
    const el = scrollRef.current
    const content = el?.firstElementChild
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => setScrollable(el.scrollHeight > el.clientHeight + 1))
    ro.observe(el)
    if (content) ro.observe(content)
    return () => ro.disconnect()
  }, [])

  // Screen readers hear each note once, when it has finished arriving.
  const [said, setSaid] = React.useState("")
  const heard = React.useRef(new Set(notes.filter((n) => !n.streaming).map((n) => n.id)))
  React.useEffect(() => {
    for (const n of notes) {
      if (n.streaming || heard.current.has(n.id)) continue
      heard.current.add(n.id)
      setSaid(`${n.kind === "action" ? "Action item" : "Decision"}: ${n.text}`)
    }
  }, [notes])

  return (
    <aside
      aria-label="Notes"
      data-slot="meeting-grid-notes"
      className={cn(
        "bg-(color:--chatcn-bg) text-(color:--chatcn-fg) flex min-h-0 flex-col",
        narrow ? "border-(color:--chatcn-border) flex-1 border-t" : "border-(color:--chatcn-border) shrink-0 border-s",
      )}
      style={narrow ? undefined : { width: NOTES_WIDTH }}
    >
      <header className={cn("shrink-0", narrow ? "px-4 pt-4 pb-3" : "px-5 pt-5 pb-4")}>
        <h2 className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg) font-semibold">Notes</h2>
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) mt-0.5 truncate">
          {assistant ? `${assistant.name} is taking notes` : title}
        </p>
      </header>
      <div
        ref={scrollRef}
        tabIndex={scrollable ? 0 : -1}
        {...(scrollable ? { role: "region", "aria-label": "Notes list" } : null)}
        className={cn(
          "chatcn-scroll min-h-0 flex-1 overflow-y-auto outline-none focus-visible:[outline:2px_solid_var(--chatcn-accent)] focus-visible:[outline-offset:-2px]",
          narrow ? "px-4 pb-[calc(16px+var(--chatcn-safe-bottom,0px))]" : "px-5 pb-5",
        )}
      >
        <div>
          {notes.length === 0 ? (
            <p
              data-slot="meeting-grid-notes-empty"
              className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-subtle) text-pretty"
            >
              Decisions and action items appear here as they come up in the call.
            </p>
          ) : (
            <>
              <NotesSection
                title="Decisions"
                notes={decisions}
                enterFrom={enterFrom}
                reduced={reduced}
                clearing={clearing}
              />
              <NotesSection
                title="Action items"
                notes={actions}
                enterFrom={enterFrom}
                reduced={reduced}
                clearing={clearing}
              />
            </>
          )}
        </div>
      </div>
      <span aria-live="polite" className="sr-only">
        {said}
      </span>
    </aside>
  )
}

/* -------------------------------------------------------------------------------------------------
 * MeetingGrid
 * -----------------------------------------------------------------------------------------------*/

/**
 * A video call window with a note taking assistant: people as initials tiles on calm tones, a
 * 2 px speaking ring that follows the speaker's level, the assistant's tile with the voice orb,
 * two lines of captions that roll up, and a notes panel where decisions and action items arrive
 * with the meeting time they came up. Under a 760 px viewport the notes move under the stage.
 * Everything lays out at the true `viewport` and scales to fit.
 */
export function MeetingGrid({
  viewport = MEETING_VIEWPORT,
  bezel = "hairline",
  radius = 12,
  screenClassName,
  safe,
  people,
  assistant,
  speaking = null,
  level,
  captions = [],
  notes = [],
  title,
  elapsed,
  defaultCaptions = true,
  onLeave,
  clearing = false,
  className,
  ...props
}: MeetingGridProps) {
  const narrow = viewport.width < NARROW
  const reduced = useChatcnPrefersReducedMotion()
  const self = people.find((p) => p.self)
  const [micOn, setMicOn] = React.useState(!self?.muted)
  const [cameraOn, setCameraOn] = React.useState(true)
  const [sharing, setSharing] = React.useState(false)
  const [captionsOn, setCaptionsOn] = React.useState(defaultCaptions)
  const tiles = people.length + (assistant ? 1 : 0)
  const { cols, rows } = gridShape(tiles, narrow)
  const tileStyle: React.CSSProperties = {
    width: `calc((100% - ${(cols - 1) * 8}px) / ${cols})`,
    height: `calc((100% - ${(rows - 1) * 8}px) / ${rows})`,
  }

  return (
    <FrameLite
      slot="meeting-grid"
      viewport={viewport}
      bezel={bezel}
      radius={radius}
      safe={safe}
      screenClassName={cn(
        "flex bg-[var(--mg-stage)]",
        narrow ? "flex-col" : "flex-row",
        STAGE_VARS,
        screenClassName,
      )}
      data-layout={narrow ? "narrow" : "wide"}
      aria-label={title ? `Call: ${title}` : "Call"}
      role="region"
      className={className}
      {...props}
    >
      <div
        data-slot="meeting-grid-stage"
        className={cn(
          "flex min-w-0 flex-col pt-[calc(12px+var(--chatcn-safe-top,0px))]",
          narrow ? "shrink-0" : "min-h-0 flex-1",
        )}
      >
        <ul
          aria-label="Participants"
          data-slot="meeting-grid-tiles"
          data-cols={cols}
          className={cn(
            "flex min-h-0 flex-wrap content-stretch justify-center gap-2 px-3",
            narrow ? "shrink-0" : "flex-1",
            !captionsOn && "pb-3",
          )}
          style={narrow ? { height: rows * 148 + (rows - 1) * 8 } : undefined}
        >
          {people.map((p, i) => (
            <PersonTile
              key={p.id}
              style={tileStyle}
              person={p}
              index={i}
              speaking={speaking === p.id}
              level={speaking === p.id ? level : undefined}
              muted={p.self ? !micOn : !!p.muted}
              reduced={reduced}
              compact={narrow}
            />
          ))}
          {assistant ? (
            <AssistantTile
              style={tileStyle}
              assistant={assistant}
              compact={narrow}
              reduced={reduced}
            />
          ) : null}
        </ul>
        {captionsOn ? (
          <CaptionsBar captions={captions} reduced={reduced} narrow={narrow} clearing={clearing} />
        ) : null}
        <ControlBar
          title={title}
          elapsed={elapsed}
          count={people.length}
          narrow={narrow}
          micOn={micOn}
          cameraOn={cameraOn}
          sharing={sharing}
          captionsOn={captionsOn}
          onMic={() => setMicOn((v) => !v)}
          onCamera={() => setCameraOn((v) => !v)}
          onShare={() => setSharing((v) => !v)}
          onCaptions={() => setCaptionsOn((v) => !v)}
          onLeave={onLeave}
        />
      </div>
      <NotesPanel
        notes={notes}
        assistant={assistant}
        title={title}
        narrow={narrow}
        reduced={reduced}
        clearing={clearing}
      />
    </FrameLite>
  )
}

export default MeetingGrid
