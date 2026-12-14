"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-bg:oklch(1 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-exit-scale:0.98;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-bg:oklch(0.145 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-enter { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-media-gallery")) {
  const style = document.createElement("style")
  style.id = "chatcn-media-gallery"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface MediaItem {
  id: string
  kind: "image" | "video"
  /** The image, or the video file. */
  src: string
  /** Poster frame for videos. Tiles show it instead of loading the video. */
  posterSrc?: string
  /**
   * A small version for the grid, about 480 to 960 px. Tiles load it instead of the full file;
   * the viewer still opens `src`. A library of 1920 px photos stays light this way.
   */
  thumbnailSrc?: string
  /** Describe what it shows. */
  alt: string
  /** The prompt that made it. Shown in the viewer with a copy button. */
  prompt?: string
  createdAt?: Date | string | number
  width?: number
  height?: number
  /** Video length in seconds. */
  duration?: number
  filename?: string
}

/* -------------------------------------------------------------------------------------------------
 * Viewer (lightbox on the shared Dialog)
 * -----------------------------------------------------------------------------------------------*/

export interface MediaViewerProps {
  items: MediaItem[]
  index: number
  onIndexChange: (index: number) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

const toDate = (value: MediaItem["createdAt"]) =>
  value === undefined ? undefined : value instanceof Date ? value : new Date(value)

type DialogProps = React.ComponentProps<typeof DialogPrimitive.Root>

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Scrim and popup share one duration and curve: 220 ms in, 160 ms out, ease-chatcn-out. The popup
 * grows from 0.96 at the center and leaves at 0.98 (exits travel less). Opened or closed from the
 * keyboard, nothing animates: Enter and Esc should feel instant.
 * -----------------------------------------------------------------------------------------------*/

const InstantContext = React.createContext(false)

/** A keyboard Enter on a button arrives as a click with `detail === 0`. */
function isKeyboardEvent(event: Event | undefined) {
  if (!event) return false
  if (typeof KeyboardEvent !== "undefined" && event instanceof KeyboardEvent) return true
  return event.type === "click" && (event as MouseEvent).detail === 0
}

function Dialog({ onOpenChange, ...props }: DialogProps) {
  const [instant, setInstant] = React.useState(false)
  return (
    <InstantContext.Provider value={instant}>
      <DialogPrimitive.Root
        onOpenChange={(open, details) => {
          setInstant(isKeyboardEvent(details.event))
          onOpenChange?.(open, details)
        }}
        {...props}
      />
    </InstantContext.Provider>
  )
}

type DialogSize = "sm" | "md" | "lg" | "xl" | "full"

interface DialogContentProps extends React.ComponentProps<typeof DialogPrimitive.Popup> {
  size?: DialogSize
  /** Render the close button in the corner. On by default. */
  showClose?: boolean
  /** Classes for the scrim behind the popup. */
  backdropClassName?: string
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}

const sizes: Record<DialogSize, string> = {
  sm: "w-[min(24rem,calc(100vw-2rem))]",
  md: "w-[min(32rem,calc(100vw-2rem))]",
  lg: "w-[min(44rem,calc(100vw-2rem))]",
  xl: "w-[min(64rem,calc(100vw-2rem))]",
  full: "h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)]",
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
const sizes2: Record<ButtonSize, string> = {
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
  return cn(base, variants[variant], sizes2[size])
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
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode)

function DialogContent({
  size = "md",
  showClose = true,
  backdropClassName,
  container,
  className,
  children,
  ...props
}: DialogContentProps) {
  const instant = React.useContext(InstantContext)
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-scrim) fixed inset-0 z-50",
          "ease-(--chatcn-ease-out) transition-opacity duration-220",
          "data-[ending-style]:opacity-0 data-[ending-style]:duration-160 data-[starting-style]:opacity-0",
          "data-[dialog-instant]:transition-none",
          backdropClassName,
        )}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-size={size}
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xl) rounded-(--chatcn-radius-xl) fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "flex max-h-[calc(100dvh-2rem)] origin-center flex-col overflow-hidden outline-none",
          sizes[size],
          "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-220",
          "data-[starting-style]:scale-(--chatcn-enter-scale) data-[starting-style]:opacity-0",
          "data-[ending-style]:scale-(--chatcn-exit-scale) data-[ending-style]:opacity-0 data-[ending-style]:duration-160",
          "motion-reduce:data-[ending-style]:scale-100",
          "data-[dialog-instant]:transition-none",
          // Forced colors strip shadows, so the hairline needs a real outline.
          "forced-colors:outline-1 forced-colors:outline-solid",
          className,
        )}
        {...props}
      >
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            aria-label="Close"
            data-slot="dialog-close"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "absolute end-3 top-3 pointer-coarse:size-11",
            )}
          >
            <XIcon />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-[1rem]/[1.5rem] tracking-[-0.01em] text-(color:--chatcn-fg) pe-8 font-semibold text-balance", className)}
      {...props}
    />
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

const iconNode2: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode3)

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

const iconNode4: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m7.5 10.5 3.09 3.09a2 2 0 0 0 2.82 0l3.09-3.09"}],
  ["path", {"d":"M12 3.5v7"}],
]

const DownloadIcon: Icon = /* @__PURE__ */ createIcon("download", iconNode4)

/* -------------------------------------------------------------------------------------------------
 * VideoPlayer
 * -----------------------------------------------------------------------------------------------*/

interface VideoPlayerProps extends Omit<React.ComponentProps<"div">, "title"> {
  src: string
  poster?: string
  /** Describes the video for screen readers. */
  title: string
  /** Length in seconds. Used until the file reports its own, and for recordings that never do. */
  duration?: number
  autoPlay?: boolean
  loop?: boolean
  defaultMuted?: boolean
  /** Shape of the frame. Default 16:9. */
  aspectRatio?: number
}

const iconNode5: IconNode = [
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M8.5 5v14"}],
  ["path", {"d":"M15.5 5v14"}],
]

const PauseIcon: Icon = /* @__PURE__ */ createIcon("pause", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode7)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/** `0:06`, `1:24`, `1:02:09`. */
function formatClock(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rest = String(s % 60).padStart(2, "0")
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`
}

function speakClock(seconds: number) {
  const s = Math.max(0, Math.round(seconds))
  const m = Math.floor(s / 60)
  const rest = s % 60
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`
  return m > 0 ? `${part(m, "minute")} ${part(rest, "second")}` : part(rest, "second")
}

const iconNode8: IconNode = [
  ["path", {"d":"M4.5 8.5h1.63a1.5 1.5 0 0 0 1.06-.44l1.68-1.68a1.25 1.25 0 0 1 2.13.89v9.46a1.25 1.25 0 0 1-2.13.89l-1.68-1.68a1.5 1.5 0 0 0-1.06-.44H4.5A1.5 1.5 0 0 1 3 14v-4a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"m15.25 9.25 5.5 5.5"}],
  ["path", {"d":"m20.75 9.25-5.5 5.5"}],
]

const VolumeXIcon: Icon = /* @__PURE__ */ createIcon("volume-x", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M4.5 8.5h1.63a1.5 1.5 0 0 0 1.06-.44l1.68-1.68a1.25 1.25 0 0 1 2.13.89v9.46a1.25 1.25 0 0 1-2.13.89l-1.68-1.68a1.5 1.5 0 0 0-1.06-.44H4.5A1.5 1.5 0 0 1 3 14v-4a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"M14.93 9.03a4 4 0 0 1 0 5.94"}],
  ["path", {"d":"M17.18 5.7a8 8 0 0 1 0 12.6"}],
]

const Volume2Icon: Icon = /* @__PURE__ */ createIcon("volume-2", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"M3.5 8.5H6A2.5 2.5 0 0 0 8.5 6V3.5"}],
  ["path", {"d":"M15.5 3.5V6A2.5 2.5 0 0 0 18 8.5h2.5"}],
  ["path", {"d":"M20.5 15.5H18a2.5 2.5 0 0 0-2.5 2.5v2.5"}],
  ["path", {"d":"M8.5 20.5V18A2.5 2.5 0 0 0 6 15.5H3.5"}],
]

const MinimizeIcon: Icon = /* @__PURE__ */ createIcon("minimize", iconNode10)

const iconNode11: IconNode = [
  ["path", {"d":"M3 8.5V6a3 3 0 0 1 3-3h2.5"}],
  ["path", {"d":"M15.5 3H18a3 3 0 0 1 3 3v2.5"}],
  ["path", {"d":"M21 15.5V18a3 3 0 0 1-3 3h-2.5"}],
  ["path", {"d":"M8.5 21H6a3 3 0 0 1-3-3v-2.5"}],
]

const MaximizeIcon: Icon = /* @__PURE__ */ createIcon("maximize", iconNode11)

/**
 * A small video player: a center play button until the first play, then a floating control bar
 * with play, time, a scrubber, mute and full screen. The bar hides 2 s after the pointer stops
 * while playing and stays while paused or focused.
 */
function VideoPlayer({
  src,
  poster,
  title,
  duration: durationProp,
  autoPlay = false,
  loop = false,
  defaultMuted = false,
  aspectRatio = 16 / 9,
  className,
  ...props
}: VideoPlayerProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = React.useState(false)
  const [started, setStarted] = React.useState(autoPlay)
  const [ended, setEnded] = React.useState(false)
  const [time, setTime] = React.useState(0)
  const [mediaDuration, setMediaDuration] = React.useState<number>()
  const [muted, setMuted] = React.useState(defaultMuted)
  const [fullscreen, setFullscreen] = React.useState(false)
  const [idle, setIdle] = React.useState(false)
  const idleTimer = React.useRef<number | undefined>(undefined)

  const duration = mediaDuration ?? durationProp ?? 0

  // Smooth scrubber while playing: `timeupdate` fires only about four times a second.
  React.useEffect(() => {
    if (!playing) return
    let id = 0
    const tick = () => {
      const v = videoRef.current
      if (v) setTime(v.currentTime)
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing])

  React.useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === rootRef.current)
    document.addEventListener("fullscreenchange", onChange)
    return () => document.removeEventListener("fullscreenchange", onChange)
  }, [])

  React.useEffect(() => () => window.clearTimeout(idleTimer.current), [])

  const wake = () => {
    setIdle(false)
    window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setIdle(true), 2000)
  }

  const toggle = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused || v.ended) {
      setStarted(true)
      void v.play().catch(() => {})
    } else v.pause()
  }

  const seek = (to: number) => {
    const v = videoRef.current
    if (!v) return
    const next = Math.min(Math.max(0, to), duration || v.duration || 0)
    v.currentTime = next
    setTime(next)
    setEnded(false)
  }

  const toggleFullscreen = () => {
    const root = rootRef.current
    if (!root) return
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    else void root.requestFullscreen?.().catch(() => {})
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    const onRange = target instanceof HTMLInputElement && target.type === "range"
    const key = event.key.toLowerCase()
    if (key === "k" || (key === " " && target === event.currentTarget)) {
      event.preventDefault()
      toggle()
    } else if (!onRange && (key === "arrowleft" || key === "arrowright")) {
      event.preventDefault()
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
      const forward = (key === "arrowright") !== rtl
      seek(time + (forward ? 5 : -5))
    } else if (key === "m") {
      setMuted((m) => !m)
    } else if (key === "f") {
      toggleFullscreen()
    } else return
    wake()
  }

  const progress = duration > 0 ? Math.min(1, time / duration) : 0
  const showBar = started && (!playing || !idle)

  return (
    // biome-ignore lint/a11y/useSemanticElements: a player region, not a form fieldset
    <div
      ref={rootRef}
      role="group"
      aria-label={`Video player: ${title}`}
      tabIndex={-1}
      data-slot="video-player"
      data-playing={playing ? "" : undefined}
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      onPointerLeave={() => playing && setIdle(true)}
      className={cn(
        "group/player bg-(color:--chatcn-fill) relative isolate overflow-hidden outline-none",
        fullscreen && "bg-(color:--chatcn-bg)",
        showBar ? "cursor-default" : playing ? "cursor-none" : "cursor-default",
        className,
      )}
      style={fullscreen ? undefined : { aspectRatio }}
      {...props}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline
        preload="metadata"
        aria-label={title}
        onClick={toggle}
        onPlay={() => {
          setPlaying(true)
          setEnded(false)
          wake()
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setEnded(true)
        }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const v = event.currentTarget
          if (Number.isFinite(v.duration)) setMediaDuration(v.duration)
          else if (src.startsWith("blob:")) {
            // Browser recordings (MediaRecorder) report no duration until the end is read. Seeking
            // far ahead makes the browser scan the file, then we rewind.
            const fix = () => {
              v.removeEventListener("durationchange", fix)
              if (Number.isFinite(v.duration)) setMediaDuration(v.duration)
              v.currentTime = 0
            }
            v.addEventListener("durationchange", fix)
            v.currentTime = 1e7
          }
        }}
        className={cn("absolute inset-0 size-full", fullscreen ? "object-contain" : "object-cover")}
      />

      {!started ? (
        <button
          type="button"
          onClick={toggle}
          aria-label="Play video"
          className={cn(
            "chatcn-focus absolute start-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full rtl:translate-x-1/2",
            "bg-(color:--chatcn-surface)/90 text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) backdrop-blur-md",
            "ease-(--chatcn-ease-out) transition-[scale,background-color] duration-150 active:scale-(--chatcn-press-scale-icon) active:duration-100",
            "hover:bg-(color:--chatcn-surface) pointer-coarse:size-14",
          )}
        >
          {/* Optical center: a play triangle sits 1 px right of the geometric center. */}
          <PlayIcon aria-hidden="true" className="size-5 translate-x-px fill-current" />
        </button>
      ) : null}

      <div
        data-slot="video-player-controls"
        className={cn(
          "absolute inset-x-2 bottom-2 flex h-10 items-center gap-1 px-1.5 pointer-coarse:h-12",
          "bg-(color:--chatcn-surface)/85 rounded-(--chatcn-radius-md) shadow-(--chatcn-shadow-md) text-(color:--chatcn-fg) backdrop-blur-md",
          "ease-(--chatcn-ease-out) transition-opacity duration-150 motion-reduce:transition-none",
          showBar ? "opacity-100" : "pointer-events-none opacity-0",
          started &&
            "focus-within:pointer-events-auto focus-within:opacity-100 focus-within:transition-none",
        )}
      >
        <Button
          size="icon-sm"
          onClick={toggle}
          aria-label={playing ? "Pause" : ended ? "Replay" : "Play"}
          className="text-(color:--chatcn-fg) pointer-coarse:size-10"
        >
          <span
            key={playing ? "pause" : ended ? "replay" : "play"}
            className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
          >
            {playing ? (
              <PauseIcon />
            ) : ended ? (
              <RotateCcwIcon />
            ) : (
              <PlayIcon className="translate-x-px" />
            )}
          </span>
        </Button>
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) shrink-0 px-1 font-medium tabular-nums">
          {formatClock(time)}
          <span className="text-(color:--chatcn-fg-subtle)"> / {formatClock(Math.round(duration))}</span>
        </span>
        <div className="group/seek relative mx-1.5 flex h-6 min-w-0 flex-1 items-center">
          <span className="bg-(color:--chatcn-alpha-500) relative h-1 w-full overflow-hidden rounded-full">
            <span
              className="bg-(color:--chatcn-accent) absolute inset-0 origin-left rounded-full rtl:origin-right"
              style={{ transform: `scaleX(${progress})` }}
            />
          </span>
          <span
            aria-hidden="true"
            className="bg-(color:--chatcn-accent) shadow-(--chatcn-shadow-sm) absolute size-3 -translate-x-1/2 rounded-full rtl:translate-x-1/2"
            style={{ insetInlineStart: `${progress * 100}%` }}
          />
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Seek"
            aria-valuetext={`${speakClock(time)} of ${speakClock(duration)}`}
            className="peer absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <span className="peer-focus-visible:outline-(color:--chatcn-accent) rounded-(--chatcn-radius-xs) pointer-events-none absolute -inset-x-1 inset-y-0 outline-2 outline-transparent" />
        </div>
        <Tooltip content={muted ? "Unmute" : "Mute"} shortcut="M">
          <Button
            size="icon-sm"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            className="text-(color:--chatcn-fg) pointer-coarse:size-10"
          >
            {muted ? <VolumeXIcon /> : <Volume2Icon />}
          </Button>
        </Tooltip>
        <Tooltip content={fullscreen ? "Exit full screen" : "Full screen"} shortcut="F">
          <Button
            size="icon-sm"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? "Exit full screen" : "Full screen"}
            className="text-(color:--chatcn-fg) pointer-coarse:size-10"
          >
            {fullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
          </Button>
        </Tooltip>
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)]"
      />
    </div>
  )
}

const iconNode12: IconNode = [
  ["path", {"d":"m14.75 6-4.23 4.23a2.5 2.5 0 0 0 0 3.54L14.75 18"}],
]

const ChevronLeftIcon: Icon = /* @__PURE__ */ createIcon("chevron-left", iconNode12)

const iconNode13: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode13)

/**
 * Full-screen viewer for images and videos. Arrow keys page (mirrored in right-to-left layouts),
 * except while the video player has focus, where they seek. Paging swaps instantly.
 */
export function MediaViewer({ items, index, onIndexChange, open, onOpenChange }: MediaViewerProps) {
  const count = items.length
  const current = items[Math.min(Math.max(index, 0), count - 1)]
  const stageRef = React.useRef<HTMLDivElement>(null)
  const go = (delta: number) => onIndexChange((index + delta + count) % count)
  if (!current) return null
  const date = toDate(current.createdAt)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="full"
        initialFocus={stageRef}
        data-slot="media-viewer"
        className="bg-(color:--chatcn-bg)"
        onKeyDown={(event) => {
          if (event.defaultPrevented || count < 2) return
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
          if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
            event.preventDefault()
            go(1)
          } else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
            event.preventDefault()
            go(-1)
          }
        }}
      >
        <div className="flex h-13 shrink-0 items-center gap-3 ps-5 pe-14">
          <DialogTitle className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0 flex-1 truncate font-medium">
            {current.prompt ?? current.alt}
          </DialogTitle>
          {count > 1 ? (
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
              {index + 1} of {count}
            </span>
          ) : null}
          {current.prompt ? (
            <Tooltip content="Copy prompt">
              <CopyButton
                value={current.prompt}
                label="Copy prompt"
                className="pointer-coarse:size-11"
              />
            </Tooltip>
          ) : null}
          <Tooltip content="Download">
            <a
              href={current.src}
              download={current.filename ?? (current.kind === "video" ? "video" : "image")}
              aria-label={current.kind === "video" ? "Download video" : "Download image"}
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon-sm" }),
                "pointer-coarse:size-11",
              )}
            >
              <DownloadIcon />
            </a>
          </Tooltip>
        </div>

        <div
          ref={stageRef}
          tabIndex={-1}
          className="relative flex min-h-0 flex-1 items-center justify-center px-4 outline-none sm:px-16"
        >
          {current.kind === "video" ? (
            <VideoPlayer
              key={current.id}
              src={current.src}
              poster={current.posterSrc}
              title={current.alt}
              duration={current.duration}
              aspectRatio={
                current.width && current.height ? current.width / current.height : 16 / 9
              }
              className="rounded-(--chatcn-radius-md) max-h-full w-full max-w-5xl"
            />
          ) : (
            <img
              key={current.id}
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              draggable={false}
              // The grid's thumbnail is already decoded: it holds the frame, at the same fit,
              // until the full file paints over it.
              style={
                current.thumbnailSrc
                  ? {
                      backgroundImage: `url("${current.thumbnailSrc}")`,
                      backgroundSize: "contain",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                    }
                  : undefined
              }
              className="rounded-(--chatcn-radius-md) max-h-full max-w-full object-contain select-none"
            />
          )}
          {count > 1 ? (
            <>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="Previous item"
                onClick={() => go(-1)}
                className="absolute start-4 top-1/2 -translate-y-1/2 rounded-full max-sm:hidden"
              >
                <ChevronLeftIcon className="rtl:-scale-x-100" />
              </Button>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="Next item"
                onClick={() => go(1)}
                className="absolute end-4 top-1/2 -translate-y-1/2 rounded-full max-sm:hidden"
              >
                <ChevronRightIcon className="rtl:-scale-x-100" />
              </Button>
            </>
          ) : null}
        </div>

        <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 flex-wrap items-center justify-center gap-x-1.5 px-5 py-3 tabular-nums">
          {[
            current.kind === "video" ? "Video" : "Image",
            current.width && current.height ? `${current.width} × ${current.height}` : null,
            current.duration !== undefined ? formatClock(current.duration) : null,
            date
              ? date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
              : null,
          ]
            .filter(Boolean)
            .map((fact, i) => (
              <React.Fragment key={fact}>
                {i > 0 ? <span aria-hidden="true">·</span> : null}
                <span>{fact}</span>
              </React.Fragment>
            ))}
        </div>
        {count > 1 ? (
          <div className="flex shrink-0 justify-center gap-2 pb-4 sm:hidden">
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Previous item"
              onClick={() => go(-1)}
            >
              <ChevronLeftIcon className="rtl:-scale-x-100" />
            </Button>
            <Button variant="outline" size="icon-lg" aria-label="Next item" onClick={() => go(1)}>
              <ChevronRightIcon className="rtl:-scale-x-100" />
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export type MediaFilter = "all" | "image" | "video"

export interface MediaGalleryProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  items: MediaItem[]
  /** Show placeholder tiles while the library loads. */
  loading?: boolean
  filter?: MediaFilter
  defaultFilter?: MediaFilter
  onFilterChange?: (filter: MediaFilter) => void
  /** Selected item ids. */
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (ids: string[]) => void
  /** Shows Download in the selection bar. */
  onDownload?: (items: MediaItem[]) => void
  /** Shows Delete in the selection bar. */
  onDelete?: (items: MediaItem[]) => void
  /** Headings by day: Today, Yesterday, then dates. On when items have `createdAt`. */
  groupByDay?: boolean
  /** "Now" for day headings. Pass a fixed date in tests and screenshots. */
  now?: Date
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function dayLabel(date: Date, now: Date) {
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000)
  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  if (days > 1 && days < 7) return date.toLocaleDateString(undefined, { weekday: "long" })
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  })
}

function groupItems(items: MediaItem[], byDay: boolean, now: Date) {
  if (!byDay) return [{ label: null as string | null, items }]
  const groups: { label: string | null; key: number; items: MediaItem[] }[] = []
  for (const item of items) {
    const date = toDate(item.createdAt)
    const key = date ? startOfDay(date) : -1
    let group = groups.find((g) => g.key === key)
    if (!group) {
      group = { label: date ? dayLabel(date, now) : "Earlier", key, items: [] }
      groups.push(group)
    }
    group.items.push(item)
  }
  return groups
}

/** Columns in the rendered grid, read from layout so arrow keys match what people see. */
function columnsOf(tiles: HTMLElement[]) {
  const first = tiles[0]
  if (!first) return 1
  const top = first.getBoundingClientRect().top
  let cols = 0
  for (const tile of tiles) {
    if (Math.abs(tile.getBoundingClientRect().top - top) > 2) break
    cols++
  }
  return Math.max(1, cols)
}

const iconNode14: IconNode = [
  ["path", {"d":"M3.5 6h17"}],
  ["path", {"d":"M10 3h4"}],
  ["path", {"d":"m5.75 9.25.6 9.41A2.5 2.5 0 0 0 8.85 21h6.3a2.5 2.5 0 0 0 2.5-2.34l.6-9.41"}],
  ["path", {"d":"M10 11.5V17"}],
  ["path", {"d":"M14 11.5V17"}],
]

const Trash2Icon: Icon = /* @__PURE__ */ createIcon("trash-2", iconNode14)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const FILTERS: { value: MediaFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "image", label: "Images" },
  { value: "video", label: "Videos" },
]

const iconNode15: IconNode = [
  ["path", {"d":"M10 3h8.5A2.5 2.5 0 0 1 21 5.5V14a2.5 2.5 0 0 1-2.5 2.5H10A2.5 2.5 0 0 1 7.5 14V5.5A2.5 2.5 0 0 1 10 3"}],
  ["path", {"d":"M3 8v8a2.5 2.5 0 0 0 2.5 2.5H16"}],
  ["path", {"d":"M10.75 7.5a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0"}],
  ["path", {"d":"m10.5 13.5 3.01-3.01a1.75 1.75 0 0 1 2.48 0L18.5 13"}],
]

const ImagesIcon: Icon = /* @__PURE__ */ createIcon("images", iconNode15)

/**
 * A tile's picture. The square is there from the first paint; the photo fades in once it has
 * decoded, so it never paints in from the top. Cached images show at once with no fade.
 */
function TileImage({ src }: { src: string }) {
  const [state, setState] = React.useState<{ src: string; loaded: boolean; cached: boolean }>({
    src,
    loaded: false,
    cached: false,
  })
  if (state.src !== src) setState({ src, loaded: false, cached: false })
  const ref = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) {
        setState((s) => (s.src === src && !s.loaded ? { src, loaded: true, cached: true } : s))
      }
    },
    [src],
  )
  return (
    <img
      ref={ref}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onLoad={() => setState((s) => (s.loaded ? s : { src, loaded: true, cached: false }))}
      className={cn(
        "absolute inset-0 size-full object-cover select-none",
        !state.cached && "ease-(--chatcn-ease-out-soft) transition-opacity duration-200",
        state.loaded ? "opacity-100" : "opacity-0",
      )}
    />
  )
}

const HAIRLINE =
  "pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)] forced-colors:outline-solid forced-colors:outline-1"

/* -------------------------------------------------------------------------------------------------
 * Tile
 * -----------------------------------------------------------------------------------------------*/

function MediaTile({
  item,
  selected,
  selecting,
  focusable,
  tileRef,
  onActivate,
  onToggle,
  onKeyDown,
  onFocus,
}: {
  item: MediaItem
  selected: boolean
  selecting: boolean
  focusable: boolean
  tileRef: (node: HTMLButtonElement | null) => void
  onActivate: (event: React.MouseEvent) => void
  onToggle: (event: React.MouseEvent | React.KeyboardEvent) => void
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void
  onFocus: () => void
}) {
  const thumb = item.thumbnailSrc ?? (item.kind === "video" ? item.posterSrc : item.src)
  const kind = item.kind === "video" ? "video" : "image"
  return (
    <li
      data-slot="media-tile"
      data-kind={item.kind}
      data-selected={selected ? "" : undefined}
      className="group/tile rounded-(--chatcn-radius-md) relative aspect-square min-w-0"
    >
      <button
        ref={tileRef}
        type="button"
        tabIndex={focusable ? 0 : -1}
        aria-label={`${selecting ? "Select" : "Open"} ${kind}: ${item.alt}${item.kind === "video" ? `, ${item.duration !== undefined ? formatClock(item.duration) : "Video"}` : ""}${selected ? ", selected" : ""}`}
        onClick={onActivate}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        className={cn(
          "chatcn-focus bg-(color:--chatcn-fill) relative block size-full overflow-hidden rounded-[inherit]",
          selecting ? "cursor-pointer" : "cursor-zoom-in",
        )}
      >
        {thumb ? <TileImage src={thumb} /> : null}
        <span
          aria-hidden="true"
          className={cn(
            "bg-(color:--chatcn-alpha-200) pointer-events-none absolute inset-0 opacity-0",
            "ease-(--chatcn-ease-standard) transition-opacity duration-150",
            "[@media(hover:hover)_and_(pointer:fine)]:group-hover/tile:opacity-100",
          )}
        />
        {item.kind === "video" ? (
          <span className="bg-(color:--chatcn-surface)/85 rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) absolute end-1.5 bottom-1.5 flex h-5 items-center gap-1 px-1.5 font-medium tabular-nums backdrop-blur-md">
            <PlayIcon aria-hidden="true" className="size-2.5 fill-current" />
            {item.duration !== undefined ? formatClock(item.duration) : "Video"}
          </span>
        ) : null}
        <span aria-hidden="true" className={HAIRLINE} />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 rounded-[inherit]",
            "shadow-[inset_0_0_0_2px_var(--chatcn-accent),inset_0_0_0_3.5px_var(--chatcn-bg)]",
            selected ? "opacity-100" : "opacity-0",
          )}
        />
      </button>
      {/* Pointer shortcut for selection. Keyboard users press Space on the tile instead. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onToggle}
        className={cn(
          "absolute start-1.5 top-1.5 grid size-6 place-items-center rounded-full",
          "before:absolute before:-inset-1.5 before:content-[''] pointer-coarse:before:-inset-2.5",
          selecting || selected
            ? "opacity-100"
            : "opacity-0 group-focus-within/tile:opacity-100 pointer-coarse:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover/tile:opacity-100",
        )}
      >
        <span
          className={cn(
            "grid size-5 place-items-center rounded-full [&_svg]:size-3",
            selected
              ? "bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) shadow-(--chatcn-shadow-xs)"
              : "bg-(color:--chatcn-surface)/80 shadow-[inset_0_0_0_1.5px_var(--chatcn-border-strong)] backdrop-blur-sm",
          )}
        >
          {selected ? <CheckIcon strokeWidth={2.25} /> : null}
        </span>
      </button>
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * MediaGallery
 * -----------------------------------------------------------------------------------------------*/

/**
 * A library of generated images and videos: filter by kind, a square grid grouped by day, a
 * full-screen viewer, and multi-select with Shift for ranges. Arrow keys move through the grid,
 * Enter opens, Space selects, and Escape clears the selection.
 */
export function MediaGallery({
  items,
  loading = false,
  filter: filterProp,
  defaultFilter = "all",
  onFilterChange,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  onDownload,
  onDelete,
  groupByDay,
  now: nowProp,
  className,
  ...props
}: MediaGalleryProps) {
  const [filterState, setFilterState] = React.useState(defaultFilter)
  const filter = filterProp ?? filterState
  const setFilter = (next: MediaFilter) => {
    if (filterProp === undefined) setFilterState(next)
    onFilterChange?.(next)
  }

  const [selectedState, setSelectedState] = React.useState<string[]>(defaultSelected)
  const selected = selectedProp ?? selectedState
  const setSelected = (next: string[]) => {
    if (selectedProp === undefined) setSelectedState(next)
    onSelectedChange?.(next)
  }
  const selectedSet = new Set(selected)
  const selecting = selected.length > 0

  const sorted = React.useMemo(
    () =>
      [...items].sort(
        (a, b) => (toDate(b.createdAt)?.getTime() ?? 0) - (toDate(a.createdAt)?.getTime() ?? 0),
      ),
    [items],
  )
  // The clock is read after mount, never during render (Next.js prerender). Until then days are
  // labeled against the newest item, which the first client frame corrects.
  const [mounted, setMounted] = React.useState<Date | null>(null)
  React.useEffect(() => setMounted(new Date()), [])
  const now = React.useMemo(
    () => nowProp ?? mounted ?? toDate(sorted[0]?.createdAt) ?? new Date(0),
    [nowProp, mounted, sorted],
  )
  const visible = filter === "all" ? sorted : sorted.filter((item) => item.kind === filter)
  const byDay = groupByDay ?? items.some((item) => item.createdAt !== undefined)
  const groups = groupItems(visible, byDay, now)
  // Grouping can reorder; keyboard order follows what is on screen.
  const ordered = groups.flatMap((g) => g.items)
  const counts = {
    all: items.length,
    image: items.filter((i) => i.kind === "image").length,
    video: items.filter((i) => i.kind === "video").length,
  }

  const [active, setActive] = React.useState<string>()
  const activeId = ordered.some((i) => i.id === active) ? active : ordered[0]?.id
  const anchor = React.useRef<string | undefined>(undefined)
  const tiles = React.useRef(new Map<string, HTMLButtonElement>())
  const [viewer, setViewer] = React.useState<{ open: boolean; index: number }>({
    open: false,
    index: 0,
  })

  const toggle = (id: string, range: boolean) => {
    if (range && anchor.current) {
      const a = ordered.findIndex((i) => i.id === anchor.current)
      const b = ordered.findIndex((i) => i.id === id)
      if (a >= 0 && b >= 0) {
        const ids = ordered.slice(Math.min(a, b), Math.max(a, b) + 1).map((i) => i.id)
        setSelected(Array.from(new Set([...selected, ...ids])))
        return
      }
    }
    anchor.current = id
    setSelected(selectedSet.has(id) ? selected.filter((s) => s !== id) : [...selected, id])
  }

  const open = (id: string) => {
    const index = ordered.findIndex((i) => i.id === id)
    if (index >= 0) setViewer({ open: true, index })
  }

  const focusItem = (id: string | undefined) => {
    if (!id) return
    setActive(id)
    tiles.current.get(id)?.focus()
  }

  const onTileKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    const index = ordered.findIndex((i) => i.id === id)
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const els = ordered
      .map((i) => tiles.current.get(i.id))
      .filter((el): el is HTMLButtonElement => Boolean(el))
    const cols = columnsOf(els)
    const moves: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: cols,
      ArrowUp: -cols,
    }
    if (event.key in moves) {
      event.preventDefault()
      const next = Math.min(ordered.length - 1, Math.max(0, index + (moves[event.key] ?? 0)))
      focusItem(ordered[next]?.id)
    } else if (event.key === "Home") {
      event.preventDefault()
      focusItem(ordered[0]?.id)
    } else if (event.key === "End") {
      event.preventDefault()
      focusItem(ordered[ordered.length - 1]?.id)
    } else if (event.key === " ") {
      event.preventDefault()
      toggle(id, event.shiftKey)
    } else if (event.key === "Enter") {
      event.preventDefault()
      open(id)
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a") {
      event.preventDefault()
      setSelected(ordered.map((i) => i.id))
    } else if (event.key === "Escape" && selecting) {
      event.preventDefault()
      setSelected([])
    }
  }

  const selectedItems = items.filter((item) => selectedSet.has(item.id))
  const emptyLabel =
    filter === "video" ? "No videos yet" : filter === "image" ? "No images yet" : "Nothing here yet"
  const emptyText =
    filter === "video"
      ? "Videos you generate show up here."
      : filter === "image"
        ? "Images you generate show up here."
        : "Generated images and videos show up here."

  return (
    <div
      data-slot="media-gallery"
      data-selecting={selecting ? "" : undefined}
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex w-full min-w-0 flex-col gap-4", className)}
      {...props}
    >
      <div data-slot="media-gallery-toolbar" className="flex h-8 min-w-0 items-center gap-2">
        {selecting ? (
          <>
            <Tooltip content="Clear selection" shortcut="Esc">
              <Button
                size="icon-sm"
                aria-label="Clear selection"
                onClick={() => setSelected([])}
                className="-ms-1.5 pointer-coarse:size-11"
              >
                <XIcon />
              </Button>
            </Tooltip>
            <span className="text-[0.8125rem]/[1.25rem] font-medium tabular-nums">
              {selected.length} selected
            </span>
            <div className="ms-auto flex items-center gap-1">
              {onDownload ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDownload(selectedItems)}
                  className="pointer-coarse:h-11"
                >
                  <DownloadIcon />
                  Download
                </Button>
              ) : null}
              {onDelete ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onDelete(selectedItems)
                    setSelected([])
                  }}
                  className="pointer-coarse:h-11"
                >
                  <Trash2Icon />
                  Delete
                </Button>
              ) : null}
            </div>
          </>
        ) : (
          <ToggleGroup
            value={[filter]}
            onValueChange={(next) => {
              const picked = next[0] as MediaFilter | undefined
              if (picked) setFilter(picked)
            }}
            aria-label="Show"
            className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex h-8 items-center gap-0.5 p-0.5 pointer-coarse:h-11"
          >
            {FILTERS.map((option) => (
              <Toggle
                key={option.value}
                value={option.value}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] inline-flex h-full items-center gap-1.5 px-2.5 font-medium",
                  "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-standard) transition-colors duration-150",
                  "hover:text-(color:--chatcn-fg) data-[pressed]:bg-(color:--chatcn-card) data-[pressed]:text-(color:--chatcn-fg) data-[pressed]:shadow-(--chatcn-shadow-xs)",
                )}
              >
                {option.label}
                <span className="text-(color:--chatcn-fg-subtle) font-normal tabular-nums">
                  {loading ? "" : counts[option.value]}
                </span>
              </Toggle>
            ))}
          </ToggleGroup>
        )}
      </div>

      {loading ? (
        <ul
          aria-label="Loading media"
          aria-busy="true"
          className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-1.5"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <li key={i} className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) aspect-square" />
          ))}
        </ul>
      ) : ordered.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 px-6 py-16 text-center">
          <ImagesIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) mb-1.5 size-5" />
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] font-medium">{emptyLabel}</p>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted)">{emptyText}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((group) => (
            <section
              key={group.label ?? "all"}
              aria-label={group.label ?? undefined}
              className="flex flex-col gap-2"
            >
              {group.label ? (
                <h3 className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) font-medium">{group.label}</h3>
              ) : null}
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-1.5">
                {group.items.map((item) => (
                  <MediaTile
                    key={item.id}
                    item={item}
                    selected={selectedSet.has(item.id)}
                    selecting={selecting}
                    focusable={item.id === activeId}
                    tileRef={(node) => {
                      if (node) tiles.current.set(item.id, node)
                      else tiles.current.delete(item.id)
                    }}
                    onFocus={() => setActive(item.id)}
                    onActivate={(event) => {
                      if (selecting || event.shiftKey || event.metaKey || event.ctrlKey)
                        toggle(item.id, event.shiftKey)
                      else open(item.id)
                    }}
                    onToggle={(event) => toggle(item.id, event.shiftKey)}
                    onKeyDown={(event) => onTileKeyDown(event, item.id)}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <span aria-live="polite" className="sr-only">
        {selecting ? `${selected.length} selected` : ""}
      </span>

      <MediaViewer
        items={ordered}
        index={viewer.index}
        onIndexChange={(index) => {
          setViewer((v) => ({ ...v, index }))
          setActive(ordered[index]?.id)
        }}
        open={viewer.open}
        onOpenChange={(next) => setViewer((v) => ({ ...v, open: next }))}
      />
    </div>
  )
}

export default MediaGallery
