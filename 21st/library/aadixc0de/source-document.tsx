"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-exit-scale:0.98;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:var(--card, oklch(1 0 0))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-accent-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:var(--card, oklch(0.205 0 0))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-source-document")) {
  const style = document.createElement("style")
  style.id = "chatcn-source-document"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

interface DocumentSourcePage {
  /** 1-based page number as printed in the document. */
  number: number
  /** Extracted page text. Blank lines separate paragraphs. */
  text: string
}

export interface DocumentSource {
  /** Stable id, for example the AI SDK `sourceId`. */
  id?: string
  title: string
  filename?: string
  mediaType?: string
  /** Total pages in the file, when more than the pages you pass. */
  pageCount?: number
  /** Extracted text per page. Pass only the pages you have; the rest show as not loaded. */
  pages?: DocumentSourcePage[]
  /** Link to the original file. Adds an Open original action. */
  url?: string
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface SourceDocumentProps extends Omit<React.ComponentProps<"button">, "children"> {
  document: DocumentSource
  /** Cited page. Shown on the chip and opened in the viewer. */
  page?: number
  /** The cited passage, highlighted in the viewer. Shown as an excerpt on the card. */
  quote?: string
  /** Citation number, when the chip stands for a numbered source. */
  index?: number
  /** Hide the title on the chip, leaving the number and page. Useful for dense answers. */
  hideTitle?: boolean
  /** Marks the chip whose document is showing in your own viewer. */
  active?: boolean
  /** `chip` sits inline in an answer; `card` belongs in a sources list. */
  variant?: "chip" | "card"
  /**
   * `dialog` opens the built-in viewer. `none` only calls `onOpen`, so you can show the
   * `DocumentViewer` in your own side panel.
   */
  viewer?: "dialog" | "none"
  onOpen?: () => void
  /** Loading and error states for the viewer, while the page text is fetched. */
  viewerLoading?: boolean
  viewerError?: React.ReactNode
  onViewerRetry?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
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
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8.25 12.5h7.5"}],
  ["path", {"d":"M8.25 16.5h7.5"}],
  ["path", {"d":"M8.25 8.5H10"}],
]

const FileTextIcon: Icon = /* @__PURE__ */ createIcon("file-text", iconNode)

function kindLabel(doc: DocumentSource) {
  const ext = doc.filename?.split(".").pop()?.toUpperCase()
  if (ext && ext.length <= 4) return ext
  if (doc.mediaType === "application/pdf") return "PDF"
  return "Document"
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

const iconNode2: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode2)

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

/** The passage a citation points at. */
interface DocumentHighlight {
  page: number
  /** Exact text to highlight on that page. Matched case-insensitively. */
  quote: string
}

interface DocumentViewerProps extends Omit<React.ComponentProps<"div">, "children"> {
  document: DocumentSource
  /** The page in view. Controlled with `onPageChange`, or starts at the highlight. */
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  highlight?: DocumentHighlight
  loading?: boolean
  /** Shows the error state. Say how to fix it. */
  error?: React.ReactNode
  onRetry?: () => void
  /** Shows a close button in the header. */
  onClose?: () => void
  /** Header title element, for example a dialog title. Defaults to a plain heading. */
  renderTitle?: (title: React.ReactNode) => React.ReactNode
}

interface UseChatcnResearchTocOptions {
  /** Section ids in document order. */
  ids: string[]
  /** Finds the element for an id. Defaults to `document.getElementById`. */
  getElement?: (id: string) => HTMLElement | null
  /**
   * Where the reading line sits, as a fraction of the scroll viewport from its top. A section is
   * active once its heading has passed this line. Defaults to 0.2.
   */
  offset?: number
  /** Turn tracking off, for example while the table of contents is hidden. */
  enabled?: boolean
}

interface UseChatcnResearchTocResult {
  /** The section the reader is in. */
  activeId: string | undefined
  /**
   * Mark a section active right away, for example after a table of contents click, so the
   * highlight does not lag behind a smooth scroll.
   */
  setActiveId: (id: string) => void
}

/** Nearest ancestor that scrolls vertically, or `null` for the window. */
function getChatcnScrollParent(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node)
    if (overflowY === "auto" || overflowY === "scroll") return node
    node = node.parentElement
  }
  return null
}

/**
 * Scroll spy for a long report: returns the id of the section whose heading most recently passed
 * the reading line, in the window or in whichever ancestor scrolls. At the very bottom the last
 * section wins, so a short closing section can still become active.
 *
 * Reads layout once per animation frame while scrolling and never writes to the DOM.
 */
function useChatcnResearchToc({
  ids,
  getElement,
  offset = 0.2,
  enabled = true,
}: UseChatcnResearchTocOptions): UseChatcnResearchTocResult {
  const [activeId, setActive] = React.useState<string | undefined>(ids[0])
  const lock = React.useRef<{ id: string; until: number } | null>(null)
  const key = ids.join("\n")
  const getRef = React.useRef(getElement)
  getRef.current = getElement

  React.useEffect(() => {
    if (!enabled || ids.length === 0) return
    const find = (id: string) => getRef.current?.(id) ?? document.getElementById(id)
    const first = find(ids[0] as string)
    const root = getChatcnScrollParent(first)
    const target: HTMLElement | Window = root ?? window
    let frame = 0

    const measure = () => {
      frame = 0
      // A table of contents click scrolls smoothly; hold its choice until the scroll settles.
      if (lock.current && performance.now() < lock.current.until) return
      lock.current = null
      const top = root ? root.getBoundingClientRect().top : 0
      const height = root ? root.clientHeight : window.innerHeight
      const line = top + height * offset
      const scrolled = root
        ? root.scrollTop + root.clientHeight >= root.scrollHeight - 2
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      let next = ids[0]
      if (scrolled) next = ids[ids.length - 1]
      else {
        for (const id of ids) {
          const el = find(id)
          if (!el) continue
          if (el.getBoundingClientRect().top <= line) next = id
          else break
        }
      }
      setActive((prev) => (prev === next ? prev : next))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    target.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      target.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [key, offset, enabled])

  const setActiveId = React.useCallback((id: string) => {
    lock.current = { id, until: performance.now() + 900 }
    setActive(id)
  }, [])

  return { activeId: activeId && ids.includes(activeId) ? activeId : ids[0], setActiveId }
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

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

const iconNode5: IconNode = [
  ["path", {"d":"M10.5 6.5h-4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4"}],
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m10.5 13.5 6.46-6.46"}],
]

const ExternalLinkIcon: Icon = /* @__PURE__ */ createIcon("external-link", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode7)

function DocumentPageSkeleton() {
  const bar = "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block h-3"
  const widths = ["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-10/12", "w-3/5"]
  return (
    <div
      aria-hidden="true"
      className="bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) rounded-(--chatcn-radius-md) mx-auto flex w-full max-w-[44rem] flex-col gap-3 px-6 pt-8 pb-12 sm:px-10 sm:pt-10"
    >
      {[0, 1].map((g) => (
        <div key={g} className="flex flex-col gap-2.5 pb-4">
          {widths.map((w, i) => (
            <span key={i} className={cn(bar, w)} />
          ))}
        </div>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function splitParagraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean)
}

function findQuote(paragraph: string, quote: string) {
  const at = paragraph.toLowerCase().indexOf(quote.toLowerCase().trim())
  return at < 0 ? undefined : { at, length: quote.trim().length }
}

/* -------------------------------------------------------------------------------------------------
 * Page sheet
 * -----------------------------------------------------------------------------------------------*/

function DocumentPage({
  page,
  domId,
  quote,
  markRef,
}: {
  page: DocumentSourcePage
  domId: string
  quote?: string
  markRef: React.Ref<HTMLElement>
}) {
  const paragraphs = splitParagraphs(page.text)
  let found = false
  return (
    <section
      id={domId}
      data-slot="document-page"
      data-page={page.number}
      aria-label={`Page ${page.number}`}
      className={cn(
        "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) rounded-(--chatcn-radius-md) relative mx-auto w-full max-w-[44rem] scroll-mt-4",
        "px-6 pt-8 pb-12 sm:px-10 sm:pt-10",
        "forced-colors:outline-1 forced-colors:outline-solid",
      )}
    >
      <div className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) flex flex-col gap-3.5 leading-6">
        {paragraphs.map((p, i) => {
          const hit = quote && !found ? findQuote(p, quote) : undefined
          if (hit) found = true
          // Short lines without a full stop are headings in extracted text.
          const heading = !hit && p.length < 48 && !/[.:;,?!]$/.test(p)
          return (
            <p
              key={i}
              data-cited={hit ? "" : undefined}
              className={cn(
                "relative text-pretty",
                heading && "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg) mt-2 font-semibold first:mt-0",
                // A rule in the margin points at the cited paragraph from a distance.
                hit &&
                  "text-(color:--chatcn-fg) before:bg-(color:--chatcn-fg) before:absolute before:inset-y-0.5 before:-start-3.5 before:w-0.5 before:rounded-full sm:before:-start-5",
              )}
            >
              {hit ? (
                <>
                  {p.slice(0, hit.at)}
                  <mark
                    ref={markRef}
                    data-slot="document-highlight"
                    className="bg-(color:--chatcn-alpha-400) text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) box-decoration-clone px-0.5 py-px"
                  >
                    {p.slice(hit.at, hit.at + hit.length)}
                  </mark>
                  {p.slice(hit.at + hit.length)}
                </>
              ) : (
                p
              )}
            </p>
          )
        })}
      </div>
      <span
        aria-hidden="true"
        className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) absolute inset-x-0 bottom-4 text-center tabular-nums"
      >
        {page.number}
      </span>
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * DocumentViewer
 * -----------------------------------------------------------------------------------------------*/

/**
 * Reads a document source: page sheets on an inset canvas, the cited passage highlighted with a
 * rule in the margin and scrolled to the middle of the view, and page navigation that follows
 * the reader. Works in a dialog (see `SourceDocument`) or a side panel.
 */
function DocumentViewer({
  document: doc,
  page: pageProp,
  defaultPage,
  onPageChange,
  highlight,
  loading = false,
  error,
  onRetry,
  onClose,
  renderTitle,
  className,
  ...props
}: DocumentViewerProps) {
  const uid = React.useId().replace(/:/g, "")
  const pages = doc.pages ?? []
  const total = doc.pageCount ?? pages.length
  const pageDomId = (n: number) => `${uid}-page-${n}`
  const scrollRef = React.useRef<HTMLElement>(null)
  const markRef = React.useRef<HTMLElement>(null)

  const ids = React.useMemo(() => pages.map((p) => String(p.number)), [pages])
  const { activeId, setActiveId } = useChatcnResearchToc({
    ids,
    getElement: (id) => document.getElementById(pageDomId(Number(id))),
    offset: 0.35,
    enabled: !loading && !error && pages.length > 0,
  })
  const [pageState, setPageState] = React.useState(
    defaultPage ?? highlight?.page ?? pages[0]?.number ?? 1,
  )
  const scrolledPage = activeId ? Number(activeId) : undefined
  const current = pageProp ?? scrolledPage ?? pageState

  // Report scroll-driven page changes once.
  const reported = React.useRef(current)
  React.useEffect(() => {
    if (scrolledPage === undefined || scrolledPage === reported.current) return
    reported.current = scrolledPage
    setPageState(scrolledPage)
    onPageChange?.(scrolledPage)
  }, [scrolledPage, onPageChange])

  const goTo = React.useCallback(
    (n: number, instant: boolean) => {
      const el = document.getElementById(pageDomId(n))
      if (!el) return
      setActiveId(String(n))
      setPageState(n)
      reported.current = n
      onPageChange?.(n)
      el.scrollIntoView({
        behavior: instant || prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      })
    },
    [setActiveId, onPageChange, uid],
  )

  // Bring the cited passage to the middle of the view. Instant on first show (a dialog is
  // animating in already), smooth when the highlight changes while the viewer is open.
  const first = React.useRef(true)
  const highlightKey = highlight ? `${highlight.page}:${highlight.quote}` : ""
  React.useLayoutEffect(() => {
    if (!highlightKey || loading) return
    const mark = markRef.current
    const target = mark ?? document.getElementById(pageDomId(highlight?.page ?? 1))
    if (!target) return
    const scroller = scrollRef.current ?? getChatcnScrollParent(target)
    const smooth = !first.current && !prefersReducedMotion()
    first.current = false
    if (highlight) {
      setActiveId(String(highlight.page))
      setPageState(highlight.page)
      reported.current = highlight.page
    }
    if (scroller && mark) {
      const sRect = scroller.getBoundingClientRect()
      const mRect = mark.getBoundingClientRect()
      const top = scroller.scrollTop + (mRect.top - sRect.top) - sRect.height / 2 + mRect.height / 2
      scroller.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" })
    } else {
      target.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" })
    }
  }, [highlightKey, loading, pages.length])

  const index = pages.findIndex((p) => p.number === current)
  const prev = index > 0 ? pages[index - 1] : undefined
  const next = index >= 0 && index < pages.length - 1 ? pages[index + 1] : undefined

  const title = (
    <span className="flex min-w-0 flex-col">
      <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) truncate font-medium">{doc.title}</span>
      {doc.filename ? (
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate" dir="ltr">
          {doc.filename}
        </span>
      ) : null}
    </span>
  )

  return (
    <div
      data-slot="document-viewer"
      className={cn("bg-(color:--chatcn-bg-subtle) text-(color:--chatcn-fg) flex min-h-0 min-w-0 flex-col", className)}
      {...props}
    >
      <header className="bg-(color:--chatcn-surface) border-(color:--chatcn-border) flex h-14 shrink-0 items-center gap-3 border-b ps-4 pe-2">
        <FileTextIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-4 shrink-0" />
        <div className="min-w-0 flex-1">{renderTitle ? renderTitle(title) : title}</div>
        {pages.length > 0 && !error ? (
          <nav aria-label="Pages" className="flex shrink-0 items-center gap-0.5">
            <Button
              size="icon-sm"
              aria-label="Previous page"
              disabled={!prev}
              onClick={(event) => prev && goTo(prev.number, event.detail === 0)}
              className="pointer-coarse:size-11"
            >
              <ChevronLeftIcon className="rtl:-scale-x-100" />
            </Button>
            <span
              aria-live="polite"
              className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) min-w-[4.5rem] text-center tabular-nums"
            >
              <span className="sr-only">Page </span>
              {current}
              <span className="text-(color:--chatcn-fg-subtle)"> of {total}</span>
            </span>
            <Button
              size="icon-sm"
              aria-label="Next page"
              disabled={!next}
              onClick={(event) => next && goTo(next.number, event.detail === 0)}
              className="pointer-coarse:size-11"
            >
              <ChevronRightIcon className="rtl:-scale-x-100" />
            </Button>
          </nav>
        ) : null}
        {doc.url || onClose ? (
          <span aria-hidden="true" className="bg-(color:--chatcn-border) mx-1 h-5 w-px shrink-0" />
        ) : null}
        {doc.url ? (
          <a
            href={doc.url}
            target="_blank"
            rel="noreferrer"
            aria-label="Open original"
            title="Open original"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "pointer-coarse:size-11",
            )}
          >
            <ExternalLinkIcon />
          </a>
        ) : null}
        {onClose ? (
          <Button
            size="icon-sm"
            aria-label="Close document"
            onClick={onClose}
            className="pointer-coarse:size-11"
          >
            <XIcon />
          </Button>
        ) : null}
      </header>

      <section
        ref={scrollRef}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the scroll area takes arrow keys for paging
        tabIndex={0}
        aria-label={`${doc.title}, document text`}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
          const back = rtl ? "ArrowRight" : "ArrowLeft"
          const fwd = rtl ? "ArrowLeft" : "ArrowRight"
          if (event.key === back && prev) {
            event.preventDefault()
            goTo(prev.number, true)
          } else if (event.key === fwd && next) {
            event.preventDefault()
            goTo(next.number, true)
          }
        }}
        className="chatcn-focus chatcn-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4 outline-none focus-visible:-outline-offset-2 sm:px-6 sm:py-6"
      >
        {error ? (
          <div
            role="alert"
            className="mx-auto flex max-w-sm flex-col items-center gap-2 py-16 text-center"
          >
            <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) mb-1 size-5" />
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
              Could not open {doc.filename ?? doc.title}
            </p>
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{error}</p>
            {onRetry ? (
              <Button size="sm" variant="outline" onClick={onRetry} className="mt-2">
                <RotateCcwIcon />
                Retry
              </Button>
            ) : null}
          </div>
        ) : loading ? (
          <div
            role="status"
            aria-busy="true"
            aria-label="Loading document"
            className="flex flex-col gap-4"
          >
            <DocumentPageSkeleton />
            <DocumentPageSkeleton />
          </div>
        ) : pages.length === 0 ? (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) py-16 text-center">
            This document has no extracted text. Open the original to read it.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {pages.map((page) => (
              <DocumentPage
                key={page.number}
                page={page}
                domId={pageDomId(page.number)}
                quote={highlight?.page === page.number ? highlight.quote : undefined}
                markRef={markRef}
              />
            ))}
          </div>
        )}
      </section>
    </div>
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

/* -------------------------------------------------------------------------------------------------
 * SourceDocument
 * -----------------------------------------------------------------------------------------------*/

/**
 * A document source with its cited page. Opens the document with the cited passage highlighted
 * and scrolled into view, in a dialog by default or wherever you render `DocumentViewer`.
 */
export function SourceDocument({
  document: doc,
  page,
  quote,
  index,
  hideTitle = false,
  active = false,
  variant = "chip",
  viewer = "dialog",
  onOpen,
  viewerLoading,
  viewerError,
  onViewerRetry,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  onClick,
  ...props
}: SourceDocumentProps) {
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const trigger =
    variant === "chip" ? (
      <button
        type="button"
        data-slot="source-document"
        data-variant="chip"
        aria-haspopup={viewer === "dialog" ? "dialog" : undefined}
        aria-pressed={viewer === "none" ? active : undefined}
        data-active={active || undefined}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          onOpen?.()
          if (viewer === "dialog") setOpen(true)
        }}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-sm) bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) relative ms-1 inline-flex h-6 max-w-64 items-center gap-1.5 px-1.5 align-middle",
          // Selected chip: the accent (ink by default) is allowed on selection, so themes recolor it.
          "data-[active]:bg-(color:--chatcn-accent) data-[active]:text-(color:--chatcn-accent-fg) data-[active]:[&_span]:text-(color:--chatcn-accent-fg)",
          "text-[0.75rem]/[1rem] font-medium select-none",
          "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150",
          "hover:bg-(color:--chatcn-fill-active) hover:text-(color:--chatcn-fg) data-[active]:hover:bg-(color:--chatcn-accent) data-[active]:hover:text-(color:--chatcn-accent-fg) active:scale-(--chatcn-press-scale) active:duration-100",
          "after:absolute after:-inset-1 after:content-[''] pointer-coarse:after:-inset-2.5",
          className,
        )}
        {...props}
      >
        <span className="sr-only">Open </span>
        {index !== undefined ? (
          <span className="text-(color:--chatcn-fg-subtle) tabular-nums">{index}</span>
        ) : (
          <FileTextIcon aria-hidden="true" className="size-3.5 shrink-0" />
        )}
        {/* Spaces keep the accessible name readable; flex layout ignores them. */}{" "}
        {hideTitle ? (
          <span className="sr-only">{doc.title}</span>
        ) : (
          <span className="min-w-0 truncate">{doc.title}</span>
        )}
        {page ? " " : null}
        {page ? (
          <span className="text-(color:--chatcn-fg-subtle) shrink-0 font-normal tabular-nums">
            p.&nbsp;{page}
          </span>
        ) : null}
      </button>
    ) : (
      <button
        type="button"
        data-slot="source-document"
        data-variant="card"
        aria-haspopup={viewer === "dialog" ? "dialog" : undefined}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          onOpen?.()
          if (viewer === "dialog") setOpen(true)
        }}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-lg) group/doc flex w-full min-w-0 items-start gap-3 p-3 text-start",
          "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) ease-(--chatcn-ease-standard) transition-[background-color,box-shadow] duration-150",
          "hover:bg-(color:--chatcn-fill-hover)",
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="bg-(color:--chatcn-fill) text-(color:--chatcn-fg-subtle) rounded-(--chatcn-radius-sm) grid h-10 min-w-8 shrink-0 place-items-center px-1"
        >
          <span className="text-[0.75rem]/[1rem] font-medium tracking-tight">
            {kindLabel(doc).slice(0, 4)}
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 truncate font-medium">
              {doc.title}
            </span>
            {page ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto shrink-0 tabular-nums">
                Page {page}
              </span>
            ) : null}
          </span>
          {doc.filename ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate" dir="ltr">
              {doc.filename}
              {doc.pageCount ? ` · ${doc.pageCount} ${doc.pageCount === 1 ? "page" : "pages"}` : ""}
            </span>
          ) : null}
          {quote ? (
            // The passage wears the same edge it has in the viewer, so the click lands somewhere
            // you have already seen.
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) border-(color:--chatcn-border-strong) mt-1.5 line-clamp-2 border-s-2 ps-2.5 text-pretty">
              {quote}
            </span>
          ) : null}
        </span>
      </button>
    )

  if (viewer !== "dialog") return trigger

  return (
    <>
      {trigger}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          size="lg"
          showClose={false}
          className="h-[min(48rem,calc(100dvh-2rem))] w-[min(52rem,calc(100vw-2rem))]"
        >
          <DocumentViewer
            className="h-full"
            document={doc}
            highlight={page && quote ? { page, quote } : undefined}
            defaultPage={page}
            loading={viewerLoading}
            error={viewerError}
            onRetry={onViewerRetry}
            onClose={() => setOpen(false)}
            renderTitle={(title) => (
              <DialogTitle render={<div />} className="font-normal">
                {title}
              </DialogTitle>
            )}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

/** A document source cited by the response. */
type ChatcnSourceDocumentPart = {
  type: "source-document"
  sourceId: string
  mediaType: string
  title: string
  filename?: string
}

/** Maps a `source-document` part to the props `SourceDocument` needs. Add pages yourself. */
export function documentFromPart(part: ChatcnSourceDocumentPart): DocumentSource {
  return {
    id: part.sourceId,
    title: part.title,
    filename: part.filename,
    mediaType: part.mediaType,
  }
}

export default SourceDocument
