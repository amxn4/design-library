"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-bg:oklch(1 0 0);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-exit-scale:0.98;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-bg:oklch(0.145 0 0);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-enter { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-image-grid")) {
  const style = document.createElement("style")
  style.id = "chatcn-image-grid"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

interface ImageSource {
  src: string
  /** Required. Describe what the image shows, not that it is an image. */
  alt: string
  /** Intrinsic size. Sets the placeholder's aspect ratio so nothing shifts when it loads. */
  width?: number
  height?: number
  /** A tiny low-resolution version (a data URL works) shown blurred until the image loads. */
  placeholder?: string
  /** Optional caption under the image and in the lightbox. */
  caption?: React.ReactNode
  /** File name for downloads. Defaults to the last part of `src`. */
  filename?: string
}

export interface ImageGridProps extends Omit<React.ComponentProps<"div">, "children"> {
  images: ImageSource[]
  /** Tiles to show before the last one turns into "+N". Default 4. */
  max?: number
  /** Show a download action in the lightbox. On by default. */
  download?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Lightbox
 * -----------------------------------------------------------------------------------------------*/

interface ImageLightboxProps {
  images: ImageSource[]
  /** Index of the image on show. */
  index: number
  onIndexChange?: (index: number) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  download?: boolean
}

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

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function filenameFrom(src: string, fallback = "image") {
  try {
    const path = new URL(src, "https://x.invalid").pathname
    const last = decodeURIComponent(path.split("/").pop() ?? "")
    return last || fallback
  } catch {
    return fallback
  }
}

const iconNode2: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m7.5 10.5 3.09 3.09a2 2 0 0 0 2.82 0l3.09-3.09"}],
  ["path", {"d":"M12 3.5v7"}],
]

const DownloadIcon: Icon = /* @__PURE__ */ createIcon("download", iconNode2)

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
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
  ["path", {"d":"m14.75 6-4.23 4.23a2.5 2.5 0 0 0 0 3.54L14.75 18"}],
]

const ChevronLeftIcon: Icon = /* @__PURE__ */ createIcon("chevron-left", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode4)

/**
 * Full-screen viewer for one image or a set. The canvas is solid, the image is contained, and
 * arrow keys page through a set (mirrored in right-to-left layouts). Paging swaps instantly:
 * it is keyboard-driven and frequent.
 */
function ImageLightbox({
  images,
  index,
  onIndexChange,
  open,
  onOpenChange,
  download = true,
}: ImageLightboxProps) {
  const count = images.length
  const current = images[Math.min(Math.max(index, 0), count - 1)]
  const many = count > 1
  const go = (delta: number) => onIndexChange?.((index + delta + count) % count)
  // Focus the stage, not the first button: a ring on Download right after opening is noise.
  const stageRef = React.useRef<HTMLDivElement>(null)

  if (!current) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="full"
        initialFocus={stageRef}
        data-slot="image-lightbox"
        className="bg-(color:--chatcn-bg)"
        onKeyDown={(event) => {
          if (!many) return
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
          const next = rtl ? "ArrowLeft" : "ArrowRight"
          const prev = rtl ? "ArrowRight" : "ArrowLeft"
          if (event.key === next) {
            event.preventDefault()
            go(1)
          } else if (event.key === prev) {
            event.preventDefault()
            go(-1)
          }
        }}
      >
        <div className="flex h-13 shrink-0 items-center gap-3 ps-5 pe-14">
          <DialogTitle className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0 flex-1 truncate font-medium">
            {current.caption ?? current.alt}
          </DialogTitle>
          {many ? (
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
              {index + 1} of {count}
            </span>
          ) : null}
          {download ? (
            <Tooltip content="Download image">
              <a
                href={current.src}
                download={current.filename ?? filenameFrom(current.src)}
                aria-label="Download image"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "pointer-coarse:size-11",
                )}
              >
                <DownloadIcon />
              </a>
            </Tooltip>
          ) : null}
        </div>

        <div
          ref={stageRef}
          tabIndex={-1}
          className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 outline-none sm:px-16"
        >
          <img
            key={current.src}
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            draggable={false}
            className="rounded-(--chatcn-radius-md) max-h-full max-w-full object-contain select-none"
          />
          {many ? (
            <>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="Previous image"
                onClick={() => go(-1)}
                className="absolute start-4 top-1/2 -translate-y-1/2 rounded-full max-sm:hidden pointer-coarse:size-11"
              >
                <ChevronLeftIcon className="rtl:-scale-x-100" />
              </Button>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="Next image"
                onClick={() => go(1)}
                className="absolute end-4 top-1/2 -translate-y-1/2 rounded-full max-sm:hidden pointer-coarse:size-11"
              >
                <ChevronRightIcon className="rtl:-scale-x-100" />
              </Button>
            </>
          ) : null}
        </div>

        {many ? (
          <div className="flex shrink-0 justify-center gap-2 pb-4 sm:hidden">
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Previous image"
              onClick={() => go(-1)}
            >
              <ChevronLeftIcon className="rtl:-scale-x-100" />
            </Button>
            <Button variant="outline" size="icon-lg" aria-label="Next image" onClick={() => go(1)}>
              <ChevronRightIcon className="rtl:-scale-x-100" />
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

type ImageStatus = "loading" | "loaded" | "error"

interface ImageProps
  extends ImageSource,
    Omit<React.ComponentProps<"figure">, "placeholder" | "onError" | "onLoad"> {
  /** Aspect ratio when `width` and `height` are unknown, for example `16 / 9`. */
  aspectRatio?: number
  /** `contain` keeps the whole image, `cover` fills the frame. Default `contain`. */
  fit?: "contain" | "cover"
  /** Open a lightbox on click. On by default. */
  lightbox?: boolean
  /** Show a download action in the lightbox. On by default. */
  download?: boolean
  /** Replace the built-in lightbox, for example to open a shared gallery. */
  onOpen?: () => void
  /** Load eagerly for images above the fold. */
  priority?: boolean
  onStatusChange?: (status: ImageStatus) => void
  imgClassName?: string
}

/**
 * Tracks load state for one `<img>`. Cached images report `complete` before React can attach
 * listeners, so the ref callback checks right away and skips the fade for them.
 */
function useImageStatus(src: string, onStatusChange?: (status: ImageStatus) => void) {
  const [attempt, setAttempt] = React.useState(0)
  const id = `${attempt}:${src}`
  const [state, setState] = React.useState({ id, status: "loading" as ImageStatus, instant: false })
  // A new src or a retry starts over. Resetting during render avoids a frame of stale state.
  if (state.id !== id) setState({ id, status: "loading", instant: false })

  const callback = React.useRef(onStatusChange)
  callback.current = onStatusChange
  React.useEffect(() => {
    callback.current?.(state.status)
  }, [state.status])

  const ref = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) {
        setState((s) => (s.id === id ? { id, status: "loaded", instant: true } : s))
      }
    },
    [id],
  )

  return {
    status: state.status,
    instant: state.instant,
    attempt,
    ref,
    onLoad: () => setState((s) => (s.status === "loaded" ? s : { ...s, status: "loaded" })),
    onError: () => setState((s) => ({ ...s, status: "error" })),
    retry: () => setAttempt((a) => a + 1),
  }
}

const iconNode5: IconNode = [
  ["path", {"d":"m3.5 3.5 17 17"}],
  ["path", {"d":"M6.64 3H18a3 3 0 0 1 3 3v11.36"}],
  ["path", {"d":"M17.36 21H6a3 3 0 0 1-3-3V6.64"}],
  ["path", {"d":"M13.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.25 18 1.94-1.94a1.5 1.5 0 0 1 2.12 0L12.25 18"}],
]

const ImageOffIcon: Icon = /* @__PURE__ */ createIcon("image-off", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode6)

/** A hairline drawn inside the frame so photos never bleed into the canvas. */
const HAIRLINE =
  "pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)] forced-colors:outline-solid forced-colors:outline-1"

/* -------------------------------------------------------------------------------------------------
 * Image
 * -----------------------------------------------------------------------------------------------*/

/**
 * An image inside a message. The frame holds its final size from the first paint, a blurred
 * placeholder or a plain fill sits behind it, and the image fades in over 200 ms once decoded.
 */
function Image({
  src,
  alt,
  width,
  height,
  placeholder,
  caption,
  filename,
  aspectRatio,
  fit = "contain",
  lightbox = true,
  download = true,
  onOpen,
  priority = false,
  onStatusChange,
  className,
  imgClassName,
  style,
  ...props
}: ImageProps) {
  const { status, instant, attempt, ref, onLoad, onError, retry } = useImageStatus(
    src,
    onStatusChange,
  )
  const [open, setOpen] = React.useState(false)
  const ratio = width && height ? width / height : aspectRatio
  const interactive = status === "loaded" && (onOpen !== undefined || lightbox)

  const frame = (
    <span
      data-slot="image-frame"
      data-image-status={status}
      className={cn(
        "bg-(color:--chatcn-fill) relative block size-full overflow-hidden rounded-[inherit]",
        ratio === undefined && fit === "contain" && status !== "loaded" && "min-h-40",
      )}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      {placeholder && status !== "error" ? (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          className={cn(
            "absolute inset-0 size-full scale-110 object-cover blur-xl",
            "ease-(--chatcn-ease-out-soft) transition-opacity duration-200 motion-reduce:transition-none",
            status === "loaded" ? "opacity-0" : "opacity-100",
          )}
        />
      ) : null}

      {status === "error" ? (
        // One centred unit: what happened, then the way out, in the spot where the image was.
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
          <span
            role="img"
            aria-label={`${alt}. The image could not load.`}
            className="text-(color:--chatcn-fg-subtle) flex flex-col items-center gap-2"
          >
            <ImageOffIcon aria-hidden="true" className="size-5" />
            <span className="text-[0.8125rem]/[1.25rem]">Image unavailable</span>
          </span>
          <Button variant="outline" size="xs" onClick={retry} className="pointer-coarse:h-11">
            <RotateCcwIcon />
            Retry
          </Button>
        </span>
      ) : (
        <img
          key={attempt}
          ref={ref}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onLoad={onLoad}
          onError={onError}
          className={cn(
            "relative block size-full",
            fit === "cover" ? "object-cover" : "object-contain",
            !instant && "ease-(--chatcn-ease-out-soft) transition-opacity duration-200",
            status === "loaded" ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}
      <span aria-hidden="true" className={HAIRLINE} />
    </span>
  )

  return (
    <figure
      data-slot="image"
      className={cn("rounded-(--chatcn-radius-lg) relative m-0 flex max-w-full flex-col gap-2", className)}
      style={style}
      {...props}
    >
      {interactive ? (
        <button
          type="button"
          aria-label={`Open image: ${alt}`}
          onClick={() => (onOpen ? onOpen() : setOpen(true))}
          className={cn(
            "chatcn-focus group/image relative block size-full cursor-zoom-in rounded-[inherit]",
          )}
        >
          {frame}
          <span
            aria-hidden="true"
            className={cn(
              "bg-(color:--chatcn-alpha-200) pointer-events-none absolute inset-0 rounded-[inherit] opacity-0",
              "ease-(--chatcn-ease-standard) transition-opacity duration-150",
              "[@media(hover:hover)_and_(pointer:fine)]:group-hover/image:opacity-100",
            )}
          />
        </button>
      ) : (
        frame
      )}

      {caption ? (
        <figcaption className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
          {caption}
        </figcaption>
      ) : null}

      {lightbox && !onOpen ? (
        <ImageLightbox
          images={[{ src, alt, width, height, caption, filename }]}
          index={0}
          open={open}
          onOpenChange={setOpen}
          download={download}
        />
      ) : null}
    </figure>
  )
}

/**
 * Layouts by count. One image keeps its own shape; two sit side by side; three lead with a tall
 * tile; four make a square; more show the first `max` with a "+N" count on the last tile.
 */
const LAYOUT: Record<number, { grid: string; tiles: string[] }> = {
  2: { grid: "grid-cols-2 aspect-[2/1]", tiles: ["", ""] },
  3: { grid: "grid-cols-2 grid-rows-2 aspect-[3/2]", tiles: ["row-span-2", "", ""] },
  4: { grid: "grid-cols-2 grid-rows-2 aspect-square sm:aspect-[4/3]", tiles: ["", "", "", ""] },
}

export function ImageGrid({ images, max = 4, download = true, className, ...props }: ImageGridProps) {
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState(0)
  const show = (i: number) => {
    setIndex(i)
    setOpen(true)
  }

  const visibleCount = Math.min(images.length, Math.max(1, Math.min(max, 4)))
  const visible = images.slice(0, visibleCount)
  const extra = images.length - visibleCount
  const first = images[0]

  if (!first) return null

  const lightbox = (
    <ImageLightbox
      images={images}
      index={index}
      onIndexChange={setIndex}
      open={open}
      onOpenChange={setOpen}
      download={download}
    />
  )

  if (images.length === 1) {
    return (
      <div data-slot="image-grid" data-count={1} className={cn("max-w-md", className)} {...props}>
        <Image {...first} lightbox={false} onOpen={() => show(0)} />
        {lightbox}
      </div>
    )
  }

  const layout = LAYOUT[visibleCount] ?? LAYOUT[4]
  return (
    <div
      data-slot="image-grid"
      data-count={images.length}
      className={cn(
        "rounded-(--chatcn-radius-lg) grid w-full max-w-md gap-1 overflow-hidden",
        layout?.grid,
        className,
      )}
      {...props}
    >
      {visible.map((image, i) => {
        const overflow = extra > 0 && i === visibleCount - 1
        return (
          <div key={image.src} className={cn("relative min-h-0 min-w-0", layout?.tiles[i])}>
            <Image
              src={image.src}
              alt={image.alt}
              placeholder={image.placeholder}
              fit="cover"
              lightbox={false}
              onOpen={overflow ? undefined : () => show(i)}
              // Tiles share the grid's outer radius; inner corners stay square.
              className="size-full rounded-none"
            />
            {overflow ? (
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={`Show ${extra} more ${extra === 1 ? "image" : "images"}`}
                className={cn(
                  "chatcn-focus bg-(color:--chatcn-bg)/70 absolute inset-0 grid place-items-center",
                  "text-[1.5rem]/[2rem] tracking-[-0.022em] text-(color:--chatcn-fg) font-medium tracking-tight tabular-nums",
                  "ease-(--chatcn-ease-standard) transition-[background-color] duration-150",
                  "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-(color:--chatcn-bg)/60",
                )}
              >
                +{extra}
              </button>
            ) : null}
          </div>
        )
      })}
      {lightbox}
    </div>
  )
}

export default ImageGrid
