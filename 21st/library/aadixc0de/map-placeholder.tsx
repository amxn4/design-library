"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-map-placeholder")) {
  const style = document.createElement("style")
  style.id = "chatcn-map-placeholder"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface MapPlaceholderProps extends Omit<React.ComponentProps<"div">, "children"> {
  name?: string
  address?: string
  lat?: number
  lng?: number
  /** Short facts joined with dots: "1.2 km away", "Open until 23:00". */
  meta?: string[]
  /** A static map image. Without one, a monochrome street pattern stands in. */
  src?: string
  /** Render your own map (an embed or a map library) in the frame. */
  mapSlot?: React.ReactNode
  /** Directions link. Defaults to an OpenStreetMap search for the coordinates or address. */
  directionsHref?: string | false
  /** Map frame height in px. */
  height?: number
  loading?: boolean
  streaming?: boolean
}

function hash(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

/* -------------------------------------------------------------------------------------------------
 * MapPlaceholder
 * -----------------------------------------------------------------------------------------------*/

function formatCoord(lat: number, lng: number) {
  const f = (v: number, pos: string, neg: string) =>
    `${Math.abs(v).toFixed(4)}°${v >= 0 ? pos : neg}`
  return `${f(lat, "N", "S")}, ${f(lng, "E", "W")}`
}

/* -------------------------------------------------------------------------------------------------
 * The pattern: streets, a park and water drawn from a seed, so one place always looks the same.
 * -----------------------------------------------------------------------------------------------*/

function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const W = 480

const H = 240

function StreetPattern({ seed }: { seed: number }) {
  const shapes = React.useMemo(() => {
    const rand = seeded(seed)
    const angle = rand() * 40 - 20
    const spacingX = 34 + rand() * 18
    const spacingY = 30 + rand() * 16
    const minor: string[] = []
    for (let x = -W; x < W * 2; x += spacingX) minor.push(`M${x},${-H}V${H * 2}`)
    for (let y = -H; y < H * 2; y += spacingY) minor.push(`M${-W},${y}H${W * 2}`)
    // Two arterials that cross near, but not at, the pin.
    const a1 = H / 2 + (rand() - 0.5) * 70
    const a2 = W / 2 + (rand() - 0.5) * 140
    const major = [
      `M${-40},${a1 + 30} C${W * 0.3},${a1 - 10} ${W * 0.6},${a1 + 24} ${W + 40},${a1 - 18}`,
      `M${a2 - 30},${-40} C${a2 + 10},${H * 0.35} ${a2 - 24},${H * 0.65} ${a2 + 16},${H + 40}`,
    ]
    const waterTop = rand() > 0.5
    const wy = waterTop ? 18 + rand() * 20 : H - 18 - rand() * 20
    const water = waterTop
      ? `M-10,-10H${W + 10}V${wy}C${W * 0.75},${wy + 26} ${W * 0.45},${wy - 18} ${W * 0.2},${wy + 14}S-10,${wy + 6} -10,${wy}Z`
      : `M-10,${H + 10}H${W + 10}V${wy}C${W * 0.75},${wy - 26} ${W * 0.45},${wy + 18} ${W * 0.2},${wy - 14}S-10,${wy - 6} -10,${wy}Z`
    const park = {
      x: rand() > 0.5 ? W * 0.08 + rand() * 40 : W * 0.68 + rand() * 40,
      y: H * 0.28 + rand() * 40,
      w: 70 + rand() * 40,
      h: 46 + rand() * 24,
    }
    return { angle, minor: minor.join(""), major, water, park }
  }, [seed])

  const patternId = React.useId()
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      <defs>
        <pattern id={patternId} patternUnits="userSpaceOnUse" width="6" height="6">
          <circle cx="3" cy="3" r="0.8" fill="var(--chatcn-gray-600)" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="var(--chatcn-gray-200)" />
      <g transform={`rotate(${shapes.angle} ${W / 2} ${H / 2})`}>
        <path d={shapes.minor} stroke="var(--chatcn-card)" strokeWidth="2.5" fill="none" />
        <rect
          x={shapes.park.x}
          y={shapes.park.y}
          width={shapes.park.w}
          height={shapes.park.h}
          rx="6"
          fill="var(--chatcn-gray-300)"
        />
        <rect
          x={shapes.park.x}
          y={shapes.park.y}
          width={shapes.park.w}
          height={shapes.park.h}
          rx="6"
          fill={`url(#${patternId})`}
          opacity="0.6"
        />
      </g>
      <path d={shapes.water} fill="var(--chatcn-gray-400)" />
      {shapes.major.map((d) => (
        <g key={d}>
          <path
            d={d}
            stroke="var(--chatcn-gray-400)"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={d}
            stroke="var(--chatcn-card)"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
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
  ["path", {"d":"M6.23 14.54a7.5 7.5 0 1 1 11.54 0l-3.85 4.64a2.5 2.5 0 0 1-3.84 0z"}],
  ["path", {"d":"M9.25 9.75a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
]

const MapPinIcon: Icon = /* @__PURE__ */ createIcon("map-pin", iconNode)

/** The place marker: an ink dot with a surface ring over a quiet accuracy halo. No pulsing. */
function Pin() {
  return (
    <span
      aria-hidden="true"
      className="absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2"
    >
      <span className="bg-(color:--chatcn-fg)/10 absolute -inset-5 rounded-full" />
      <span className="bg-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) relative grid size-7 place-items-center rounded-full ring-2 ring-[var(--chatcn-card)]">
        <MapPinIcon className="text-(color:--chatcn-bg) size-3.5" />
      </span>
    </span>
  )
}

// Separated facts: each fact carries its dot in the gap before it, and the row clips the dot of
// whichever fact starts a line, so a wrapped row never starts or ends on a separator.
const factRow = "flex flex-wrap overflow-hidden gap-x-3"

const fact =
  "relative -ms-3 ps-3 before:absolute before:start-0 before:w-3 before:text-center before:text-(color:--chatcn-fg-subtle) before:content-['·']"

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

const iconNode2: IconNode = [
  ["path", {"d":"m6.88 9.31 10.76-4.59a1.25 1.25 0 0 1 1.64 1.64l-4.59 10.76a1.25 1.25 0 0 1-2.36-.18l-.9-3.48a1.25 1.25 0 0 0-.89-.89l-3.48-.9a1.25 1.25 0 0 1-.18-2.36"}],
]

const NavigationIcon: Icon = /* @__PURE__ */ createIcon("navigation", iconNode2)

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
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

const iconNode4: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode4)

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
 * A location card: map frame on top, place details and actions below. Pass `src` for a static
 * map image or `mapSlot` for a live map; otherwise a street pattern seeded from the coordinates
 * stands in, so the card never waits on a map provider.
 */
export function MapPlaceholder({
  name,
  address,
  lat,
  lng,
  meta,
  src,
  mapSlot,
  directionsHref,
  height = 168,
  loading = false,
  streaming = false,
  className,
  ...props
}: MapPlaceholderProps) {
  const hasCoords = typeof lat === "number" && typeof lng === "number"
  const pending = loading || (!name && streaming)
  const seed = hash(
    hasCoords ? `${lat.toFixed(3)},${lng.toFixed(3)}` : (address ?? name ?? "chatcn"),
  )
  const [imgState, setImgState] = React.useState<"loading" | "loaded" | "error">("loading")
  const href =
    directionsHref === false
      ? undefined
      : (directionsHref ??
        (hasCoords
          ? `https://www.openstreetmap.org/directions?to=${lat},${lng}`
          : address
            ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`
            : undefined))

  return (
    <div
      data-slot="map-placeholder"
      aria-busy={pending || undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex min-w-0 flex-col overflow-hidden",
        className,
      )}
      {...props}
    >
      <div
        className="bg-(color:--chatcn-fill) relative w-full overflow-hidden"
        style={{ height }}
        role="img"
        aria-label={
          pending
            ? "Loading map"
            : `Map of ${name ?? address ?? "the location"}${hasCoords ? `, ${formatCoord(lat, lng)}` : ""}`
        }
      >
        {pending ? null : mapSlot ? (
          mapSlot
        ) : (
          <>
            <StreetPattern seed={seed} />
            {src && imgState !== "error" ? (
              <img
                src={src}
                alt=""
                onLoad={() => setImgState("loaded")}
                onError={() => setImgState("error")}
                className={cn(
                  "absolute inset-0 size-full object-cover grayscale",
                  "ease-(--chatcn-ease-out) transition-opacity duration-200",
                  imgState === "loaded" ? "opacity-100" : "opacity-0",
                )}
              />
            ) : null}
            <Pin />
            {hasCoords ? (
              // Coordinates sit where a map's attribution would.
              <span
                aria-hidden="true"
                className="bg-(color:--chatcn-card)/85 text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] rounded-(--chatcn-radius-xs) absolute end-2 bottom-2 px-1.5 py-0.5 font-mono whitespace-nowrap tabular-nums"
              >
                {formatCoord(lat, lng)}
              </span>
            ) : null}
          </>
        )}
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) my-1 h-3.5 w-40"
              />
              <span aria-hidden="true" className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) my-1 h-3 w-56" />
            </>
          ) : (
            <>
              <span className="font-medium text-balance">{name ?? address}</span>
              {address && name ? (
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">{address}</span>
              ) : null}
            </>
          )}
          {meta && meta.length > 0 ? (
            <span className={cn(factRow, "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) mt-1")}>
              {meta.map((m) => (
                <span key={m} className={fact}>
                  {m}
                </span>
              ))}
            </span>
          ) : null}
        </div>

        {!pending && (href || address || hasCoords) ? (
          <div className="flex items-center gap-2">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                className={cn(
                  buttonVariants({ variant: "solid", size: "sm" }),
                  "pointer-coarse:h-11",
                )}
              >
                <NavigationIcon />
                Directions
              </a>
            ) : null}
            {address ? (
              <CopyButton
                size="sm"
                variant="outline"
                value={address}
                label="Copy address"
                className="pointer-coarse:h-11"
              >
                Copy address
              </CopyButton>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default MapPlaceholder
