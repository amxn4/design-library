"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-web-preview")) {
  const style = document.createElement("style")
  style.id = "chatcn-web-preview"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface WebPreviewError {
  title?: string
  message?: string
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type WebPreviewDevice = "desktop" | "tablet" | "mobile"

export type WebPreviewLogLevel = "log" | "info" | "warn" | "error"

export interface WebPreviewLog {
  level: WebPreviewLogLevel
  message: string
  /** Epoch ms or a Date. Shown as `14:02:31`. */
  timestamp?: number | Date
  /** Where it came from, for example `page.tsx:12`. */
  source?: string
}

export interface WebPreviewProps extends Omit<React.ComponentProps<"div">, "onError"> {
  /** Current URL. Controlled with `onUrlChange`. */
  url?: string
  defaultUrl?: string
  /** Called when the user navigates: Enter in the URL bar, back, forward. */
  onUrlChange?: (url: string) => void
  /** HTML to show instead of loading the URL. The URL bar still shows `url`. */
  srcDoc?: string
  /** Map a URL to the iframe `src`, for example to route through a sandbox proxy. */
  resolveSrc?: (url: string) => string
  /** Override the loading state. By default it follows the iframe load event. */
  loading?: boolean
  /** Determinate progress from 0 to 1. Without it, the bar trickles like a browser. */
  progress?: number
  /** Shows the error view in place of the page. */
  error?: WebPreviewError | string | null
  /** Retry from the error view. Defaults to reloading the frame. */
  onRetry?: () => void
  device?: WebPreviewDevice
  defaultDevice?: WebPreviewDevice
  onDeviceChange?: (device: WebPreviewDevice) => void
  /** Logical widths for tablet and mobile. */
  deviceWidths?: { tablet?: number; mobile?: number }
  /** Console messages, oldest first. */
  logs?: WebPreviewLog[]
  consoleOpen?: boolean
  defaultConsoleOpen?: boolean
  onConsoleOpenChange?: (open: boolean) => void
  /** Shows Clear in the console. */
  onClearLogs?: () => void
  /** iframe sandbox tokens. Add `allow-same-origin` only for URLs on another origin than your app. */
  sandbox?: string
  /** Accessible name of the frame. */
  frameTitle?: string
  /** Extra toolbar actions after the device toggle. */
  actions?: React.ReactNode
  /** Shown when there is no URL and no `srcDoc`. */
  emptyState?: React.ReactNode
}

function useControllable<T>(prop: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [state, setState] = React.useState(initial)
  const value = prop ?? state
  const set = (next: T) => {
    if (prop === undefined) setState(next)
    onChange?.(next)
  }
  return [value, set] as const
}

function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const { width, height } = entry.contentRect
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return size
}

/** Adds a scheme to bare hosts (`localhost:3000`, `example.com`) and keeps paths and data URLs. */
export function normalizeUrl(input: string) {
  const value = input.trim()
  if (!value) return value
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value) || /^(about|data|blob|mailto):/i.test(value))
    return value
  if (value.startsWith("/")) return value
  const local = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?/i.test(value)
  return `${local ? "http" : "https"}://${value}`
}

const DEVICE_HEIGHT: Record<Exclude<WebPreviewDevice, "desktop">, number> = {
  tablet: 1024,
  mobile: 844,
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/**
 * Splits a URL for the resting address field: the scheme goes, the host steps back and the path,
 * the part the agent navigates, reads in ink. `http://localhost:3000/billing` becomes
 * `localhost:3000` and `/billing`. Anything that is not http or https is shown as is.
 */
function addressParts(url: string) {
  const match = /^https?:\/\/([^/?#]+)(.*)$/i.exec(url)
  if (!match) return { host: "", path: url }
  const rest = match[2] ?? ""
  return { host: match[1] ?? "", path: rest === "/" ? "" : rest }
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
  ["path", {"d":"m11.5 5.5-4.73 4.73a2.5 2.5 0 0 0 0 3.54l4.73 4.73"}],
  ["path", {"d":"M19 12h-9"}],
]

const ArrowLeftIcon: Icon = /* @__PURE__ */ createIcon("arrow-left", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m12.5 18.5 4.73-4.73a2.5 2.5 0 0 0 0-3.54L12.5 5.5"}],
  ["path", {"d":"M5 12h9"}],
]

const ArrowRightIcon: Icon = /* @__PURE__ */ createIcon("arrow-right", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M18.51 17.46a8.5 8.5 0 1 1-1.05-11.97"}],
  ["path", {"d":"m15.79 8.65 2.94-.26a2 2 0 0 0 1.82-2.16l-.26-2.94"}],
]

const RotateCwIcon: Icon = /* @__PURE__ */ createIcon("rotate-cw", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12.72 3.8a11.9 11.9 0 0 1 0 16.4 1 1 0 0 1-1.44 0 11.9 11.9 0 0 1 0-16.4 1 1 0 0 1 1.44 0"}],
  ["path", {"d":"M3 12h2.25"}],
  ["path", {"d":"M10.75 12h2.5"}],
  ["path", {"d":"M18.75 12H21"}],
]

const GlobeIcon: Icon = /* @__PURE__ */ createIcon("globe", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M5.75 3.5h12.5a3 3 0 0 1 3 3v6.75a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 20.25h8"}],
]

const MonitorIcon: Icon = /* @__PURE__ */ createIcon("monitor", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M7 2.5h10a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3"}],
  ["path", {"d":"M12 17.75h.01"}],
]

const TabletIcon: Icon = /* @__PURE__ */ createIcon("tablet", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M9 2.5h6a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3"}],
  ["path", {"d":"M12 17.75h.01"}],
]

const SmartphoneIcon: Icon = /* @__PURE__ */ createIcon("smartphone", iconNode8)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const DEVICES: { id: WebPreviewDevice; label: string; icon: React.ReactNode }[] = [
  { id: "desktop", label: "Desktop", icon: <MonitorIcon /> },
  { id: "tablet", label: "Tablet", icon: <TabletIcon /> },
  { id: "mobile", label: "Mobile", icon: <SmartphoneIcon /> },
]

const iconNode9: IconNode = [
  ["path", {"d":"M10.5 6.5h-4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4"}],
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m10.5 13.5 6.46-6.46"}],
]

const ExternalLinkIcon: Icon = /* @__PURE__ */ createIcon("external-link", iconNode9)

/* -------------------------------------------------------------------------------------------------
 * Loading bar: 2 px in the foreground color. Trickles while indeterminate, then completes.
 * -----------------------------------------------------------------------------------------------*/

// design-lint-ignore-next-line scale-zero: a progress bar at 0% is empty by definition, it never enters from it
const EMPTY_BAR = "scaleX(0)"

function LoadingBar({ loading, progress }: { loading: boolean; progress?: number }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const animation = React.useRef<Animation | null>(null)
  const [visible, setVisible] = React.useState(false)
  const shownAt = React.useRef(0)

  // Wait 150 ms before showing, so instant loads never flash a bar.
  React.useEffect(() => {
    if (!loading) return
    const id = window.setTimeout(() => {
      shownAt.current = performance.now()
      setVisible(true)
    }, 150)
    return () => window.clearTimeout(id)
  }, [loading])

  React.useEffect(() => {
    const el = ref.current
    if (!el || !visible) return
    const reduce = prefersReducedMotion()
    if (loading && progress === undefined) {
      animation.current?.cancel()
      el.style.opacity = "1"
      animation.current = reduce
        ? null
        : el.animate([{ transform: "scaleX(0.02)" }, { transform: "scaleX(0.9)" }], {
            duration: 8000,
            easing: "cubic-bezier(0.1, 0.7, 0.2, 1)",
            fill: "forwards",
          })
      if (reduce) el.style.transform = "scaleX(0.6)"
      return
    }
    if (loading && progress !== undefined) {
      animation.current?.cancel()
      animation.current = null
      el.style.opacity = "1"
      el.style.transform = `scaleX(${Math.max(0.02, Math.min(1, progress))})`
      return
    }
    // Done: finish the run, hold for the 400 ms minimum, then fade.
    const current = getComputedStyle(el).transform
    animation.current?.cancel()
    el.style.transform = current === "none" ? EMPTY_BAR : current
    const hold = Math.max(0, 400 - (performance.now() - shownAt.current))
    const finish = el.animate([{ transform: el.style.transform }, { transform: "scaleX(1)" }], {
      duration: reduce ? 0 : 180,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      fill: "forwards",
      delay: hold,
    })
    finish.onfinish = () => {
      el.style.transform = "scaleX(1)"
      const fade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" })
      fade.onfinish = () => {
        el.style.opacity = "0"
        el.style.transform = EMPTY_BAR
        setVisible(false)
      }
      animation.current = fade
    }
    animation.current = finish
  }, [loading, progress, visible])

  return (
    <span
      aria-hidden="true"
      data-slot="web-preview-loading-bar"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden"
    >
      <span
        ref={ref}
        className={cn(
          "bg-(color:--chatcn-accent) block h-full w-full origin-left opacity-0 rtl:origin-right",
          progress !== undefined && "ease-(--chatcn-ease-out) transition-transform duration-200",
        )}
        style={{ transform: EMPTY_BAR }}
      />
    </span>
  )
}

const iconNode10: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode10)

/* -------------------------------------------------------------------------------------------------
 * Console
 * -----------------------------------------------------------------------------------------------*/

type LogFilter = "all" | "error" | "warn"

const iconNode11: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"m13.74 4.64 6.95 12.17a2 2 0 0 1-1.74 2.99H5.05a2 2 0 0 1-1.74-2.99l6.95-12.17a2 2 0 0 1 3.48 0"}],
  ["path", {"d":"M12 9.25V13"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const TriangleAlertIcon: Icon = /* @__PURE__ */ createIcon("triangle-alert", iconNode12)

const iconNode13: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 11.25v5.25"}],
  ["path", {"d":"M12 7.75h.01"}],
]

const InfoIcon: Icon = /* @__PURE__ */ createIcon("info", iconNode13)

const iconNode14: IconNode = [
  ["path", {"d":"m18 14.75-4.23-4.23a2.5 2.5 0 0 0-3.54 0L6 14.75"}],
]

const ChevronUpIcon: Icon = /* @__PURE__ */ createIcon("chevron-up", iconNode14)

function LogIcon({ level }: { level: WebPreviewLogLevel }) {
  if (level === "error") return <CircleXIcon className="text-(color:--chatcn-red)" />
  if (level === "warn") return <TriangleAlertIcon className="text-(color:--chatcn-fg)" />
  if (level === "info") return <InfoIcon className="text-(color:--chatcn-fg-subtle)" />
  return <ChevronUpIcon className="text-(color:--chatcn-fg-faint) rotate-90 rtl:-rotate-90" />
}

function formatTime(value: number | Date | undefined) {
  if (value === undefined) return ""
  const date = value instanceof Date ? value : new Date(value)
  return date.toLocaleTimeString(undefined, { hour12: false })
}

/** `app/billing/page.tsx:14` as folders that may give way and a file name that stays. */
function splitSource(source: string) {
  const cut = source.lastIndexOf("/") + 1
  return { dir: source.slice(0, cut), file: source.slice(cut) }
}

function WebPreviewConsole({
  logs,
  open,
  onClear,
  id,
}: {
  logs: WebPreviewLog[]
  open: boolean
  onClear?: () => void
  id: string
}) {
  const [filter, setFilter] = React.useState<LogFilter>("all")
  const listRef = React.useRef<HTMLDivElement>(null)
  const pinned = React.useRef(true)
  const errors = logs.filter((l) => l.level === "error").length
  const warnings = logs.filter((l) => l.level === "warn").length
  const shown = filter === "all" ? logs : logs.filter((l) => l.level === filter)

  React.useLayoutEffect(() => {
    const el = listRef.current
    if (el && pinned.current) el.scrollTop = el.scrollHeight
  }, [logs.length, filter, open])

  const filters: { id: LogFilter; label: string; count?: number }[] = [
    { id: "all", label: "All" },
    { id: "error", label: "Errors", count: errors },
    { id: "warn", label: "Warnings", count: warnings },
  ]

  return (
    <section
      id={id}
      aria-label="Console"
      data-slot="web-preview-console"
      data-open={open ? "" : undefined}
      inert={!open}
      className={cn(
        "bg-(color:--chatcn-bg) border-(color:--chatcn-border) @container/console absolute inset-x-0 bottom-0 z-30 flex h-[min(45%,260px)] flex-col border-t",
        "ease-(--chatcn-ease-out) transition-[translate,opacity] duration-220",
        "translate-y-full opacity-0 data-[open]:translate-y-0 data-[open]:opacity-100",
        "not-data-[open]:duration-160 motion-reduce:translate-y-0 motion-reduce:transition-opacity",
      )}
    >
      <div className="flex h-9 shrink-0 items-center gap-1 ps-2 pe-1">
        <div role="tablist" aria-label="Filter messages" className="flex items-center gap-0.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] inline-flex h-6 items-center gap-1.5 px-2 font-medium",
                "ease-(--chatcn-ease-standard) transition-colors duration-150",
                filter === f.id
                  ? "bg-(color:--chatcn-fill) text-(color:--chatcn-fg)"
                  : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg)",
              )}
            >
              {f.label}
              {f.count ? (
                <span className="text-(color:--chatcn-fg-subtle) tabular-nums">{f.count}</span>
              ) : null}
            </button>
          ))}
        </div>
        {onClear ? (
          <Button size="xs" className="ms-auto" onClick={onClear} disabled={logs.length === 0}>
            Clear
          </Button>
        ) : null}
      </div>
      <div
        ref={listRef}
        role="log"
        aria-label="Console messages"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users scroll a long log without a pointer
        tabIndex={0}
        onScroll={(event) => {
          const el = event.currentTarget
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
        }}
        className="chatcn-focus border-(color:--chatcn-border) chatcn-scroll min-h-0 flex-1 overflow-auto border-t focus-visible:-outline-offset-2"
      >
        {shown.length === 0 ? (
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) px-3 py-3">
            {logs.length === 0
              ? "No messages yet. Logs from the page show up here."
              : "No messages match this filter."}
          </p>
        ) : (
          <ul className="text-[0.75rem]/[1rem] font-mono">
            {shown.map((log, i) => (
              <li
                key={i}
                data-level={log.level}
                className={cn(
                  // Narrow consoles give the message the full width; time and source step under it.
                  "border-(color:--chatcn-border)/60 grid grid-cols-[14px_minmax(0,1fr)] items-start gap-x-2 border-b px-3 py-1.5 [&_svg]:size-3.5",
                  "@md/console:grid-cols-[14px_minmax(0,1fr)_auto]",
                  log.level === "error" && "bg-(color:--chatcn-fill)/60",
                )}
              >
                <span className="grid h-[18px] place-items-center">
                  <LogIcon level={log.level} />
                </span>
                <span
                  className={cn(
                    "leading-[18px] break-words whitespace-pre-wrap",
                    log.level === "error"
                      ? "text-(color:--chatcn-fg)"
                      : log.level === "warn"
                        ? "text-(color:--chatcn-fg)"
                        : "text-(color:--chatcn-fg-muted)",
                  )}
                >
                  <span className="sr-only">{log.level}: </span>
                  {log.message}
                </span>
                {log.timestamp !== undefined || log.source ? (
                  <span
                    data-slot="web-preview-log-meta"
                    className={cn(
                      "text-(color:--chatcn-fg-subtle) col-start-2 flex min-w-0 gap-x-2 leading-[18px] tabular-nums",
                      "@md/console:col-start-3 @md/console:flex-col @md/console:items-end",
                    )}
                  >
                    {log.timestamp !== undefined ? (
                      <span className="shrink-0">{formatTime(log.timestamp)}</span>
                    ) : null}
                    {log.source ? (
                      <span
                        title={log.source}
                        className="flex max-w-full min-w-0 @md/console:max-w-48"
                      >
                        <span className="min-w-0 truncate">{splitSource(log.source).dir}</span>
                        <span className="shrink-0">{splitSource(log.source).file}</span>
                      </span>
                    ) : null}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

const iconNode15: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"m7.5 8.75 1.87 1.87a1.25 1.25 0 0 1 0 1.76L7.5 14.25"}],
  ["path", {"d":"M12.5 15.25h4"}],
]

const SquareTerminalIcon: Icon = /* @__PURE__ */ createIcon("square-terminal", iconNode15)

/* -------------------------------------------------------------------------------------------------
 * WebPreview
 * -----------------------------------------------------------------------------------------------*/

export function WebPreview({
  url: urlProp,
  defaultUrl = "",
  onUrlChange,
  srcDoc,
  resolveSrc,
  loading: loadingProp,
  progress,
  error,
  onRetry,
  device: deviceProp,
  defaultDevice = "desktop",
  onDeviceChange,
  deviceWidths,
  logs = [],
  consoleOpen: consoleOpenProp,
  defaultConsoleOpen = false,
  onConsoleOpenChange,
  onClearLogs,
  sandbox = "allow-scripts allow-forms allow-popups allow-modals",
  frameTitle = "Web preview",
  actions,
  emptyState,
  className,
  ...props
}: WebPreviewProps) {
  // History of visited URLs, like a browser tab.
  const [history, setHistory] = React.useState(() => {
    const start = urlProp ?? defaultUrl
    return { stack: start ? [start] : [], index: start ? 0 : -1 }
  })
  const current = history.stack[history.index] ?? ""
  const url = urlProp ?? current
  const [draft, setDraft] = React.useState(url)
  const [editing, setEditing] = React.useState(false)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [frameLoading, setFrameLoading] = React.useState(Boolean(url || srcDoc))
  const [device, setDevice] = useControllable(deviceProp, defaultDevice, onDeviceChange)
  const [consoleOpen, setConsoleOpen] = useControllable(
    consoleOpenProp,
    defaultConsoleOpen,
    onConsoleOpenChange,
  )
  const consoleId = React.useId()
  const stageRef = React.useRef<HTMLDivElement>(null)
  const screenRef = React.useRef<HTMLDivElement>(null)
  const stage = useSize(stageRef)

  // A controlled URL that changes from outside becomes a new history entry.
  React.useEffect(() => {
    if (urlProp === undefined) return
    setHistory((h) => {
      if (h.stack[h.index] === urlProp) return h
      const stack = [...h.stack.slice(0, h.index + 1), urlProp]
      return { stack, index: stack.length - 1 }
    })
  }, [urlProp])

  React.useEffect(() => {
    if (!editing) setDraft(url)
  }, [url, editing])

  const src =
    srcDoc !== undefined ? undefined : url ? (resolveSrc ? resolveSrc(url) : url) : undefined
  React.useEffect(() => {
    if (src || srcDoc !== undefined) setFrameLoading(true)
  }, [src, srcDoc, reloadKey])

  const navigate = (next: string) => {
    const value = normalizeUrl(next)
    if (!value) return
    if (value === url) {
      setReloadKey((k) => k + 1)
      return
    }
    setHistory((h) => {
      const stack = [...h.stack.slice(0, h.index + 1), value]
      return { stack, index: stack.length - 1 }
    })
    onUrlChange?.(value)
  }
  const go = (delta: number) => {
    const index = history.index + delta
    const target = history.stack[index]
    if (target === undefined) return
    setHistory((h) => ({ ...h, index }))
    onUrlChange?.(target)
  }
  const reload = () => setReloadKey((k) => k + 1)

  const errorInfo: WebPreviewError | null =
    typeof error === "string" ? { message: error } : (error ?? null)
  const loading = loadingProp ?? (frameLoading && !errorInfo)
  const empty = !url && srcDoc === undefined

  // Device geometry: the frame keeps the device's logical width and is scaled to fit.
  const pad = device === "desktop" ? 0 : 16
  const widths = { tablet: deviceWidths?.tablet ?? 768, mobile: deviceWidths?.mobile ?? 390 }
  const logicalWidth = device === "desktop" ? stage.width : widths[device]
  const availableWidth = Math.max(0, stage.width - pad * 2)
  const availableHeight = Math.max(0, stage.height - pad * 2 - (device === "desktop" ? 0 : 20))
  const scale =
    device === "desktop" || logicalWidth === 0 ? 1 : Math.min(1, availableWidth / logicalWidth)
  const logicalHeight =
    device === "desktop"
      ? stage.height
      : Math.min(DEVICE_HEIGHT[device], scale > 0 ? availableHeight / scale : DEVICE_HEIGHT[device])

  // Switching device settles the new frame in with a short scale and fade, never a width tween.
  const firstDevice = React.useRef(true)
  React.useEffect(() => {
    if (firstDevice.current) {
      firstDevice.current = false
      return
    }
    const el = screenRef.current
    if (!el) return
    const reduce = prefersReducedMotion()
    el.animate(
      reduce
        ? [{ opacity: 0.4 }, { opacity: 1 }]
        : [
            { opacity: 0.4, transform: "scale(0.97)" },
            { opacity: 1, transform: "scale(1)" },
          ],
      { duration: reduce ? 150 : 280, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    )
  }, [device])

  const errorCount = logs.filter((l) => l.level === "error").length
  const warnCount = logs.filter((l) => l.level === "warn").length
  const secure = url.startsWith("https://")
  // At rest the field shows where you are, path in ink; focus brings back the full URL to edit.
  const pretty = !editing && draft === url && /^https?:\/\//i.test(url) ? addressParts(url) : null

  return (
    <div
      data-slot="web-preview"
      data-device={device}
      className={cn(
        "bg-(color:--chatcn-bg) rounded-(--chatcn-radius-lg) shadow-(--chatcn-shadow-sm) flex min-h-0 min-w-0 flex-col overflow-hidden",
        className,
      )}
      {...props}
    >
      {/* Toolbar */}
      <div
        data-slot="web-preview-toolbar"
        className="border-(color:--chatcn-border) flex h-11 shrink-0 items-center gap-1 border-b px-1.5"
      >
        <div className="flex items-center">
          <Tooltip content="Back" side="bottom">
            <Button
              size="icon-sm"
              aria-label="Back"
              disabled={history.index <= 0}
              onClick={() => go(-1)}
            >
              <ArrowLeftIcon className="rtl:-scale-x-100" />
            </Button>
          </Tooltip>
          <Tooltip content="Forward" side="bottom">
            <Button
              size="icon-sm"
              aria-label="Forward"
              disabled={history.index >= history.stack.length - 1}
              onClick={() => go(1)}
            >
              <ArrowRightIcon className="rtl:-scale-x-100" />
            </Button>
          </Tooltip>
          <Tooltip content="Reload" side="bottom">
            <Button size="icon-sm" aria-label="Reload" disabled={empty} onClick={reload}>
              <RotateCwIcon />
            </Button>
          </Tooltip>
        </div>

        <form
          className="min-w-0 flex-1"
          onSubmit={(event) => {
            event.preventDefault()
            navigate(draft)
            ;(event.currentTarget.elements.namedItem("url") as HTMLInputElement | null)?.blur()
          }}
        >
          <label
            className={cn(
              "rounded-(--chatcn-radius-md) bg-(color:--chatcn-fill) text-(color:--chatcn-fg-subtle) flex h-8 min-w-0 items-center gap-2 px-2.5",
              "ease-(--chatcn-ease-standard) transition-[background-color,box-shadow] duration-150",
              "hover:bg-(color:--chatcn-fill-hover) focus-within:bg-(color:--chatcn-card) focus-within:shadow-(--chatcn-shadow-xs) focus-within:hover:bg-(color:--chatcn-card)",
              "[&_svg]:size-3.5 [&_svg]:shrink-0",
            )}
          >
            <span className="sr-only">Address</span>
            {secure ? <LockIcon /> : <GlobeIcon />}
            <span className="relative flex min-w-0 flex-1">
              <input
                name="url"
                value={draft}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                inputMode="url"
                placeholder="localhost:3000…"
                onFocus={(event) => {
                  setEditing(true)
                  event.currentTarget.select()
                }}
                onBlur={() => setEditing(false)}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  // Enter while composing with an IME confirms the composition, not the URL.
                  if (event.key === "Enter" && event.nativeEvent.isComposing) event.preventDefault()
                  if (event.key === "Escape") {
                    setDraft(url)
                    event.currentTarget.blur()
                  }
                }}
                className={cn(
                  "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) min-w-0 flex-1 truncate bg-transparent outline-none",
                  pretty && "text-transparent",
                )}
              />
              {pretty ? (
                <span
                  aria-hidden="true"
                  data-slot="web-preview-address"
                  className="text-[0.8125rem]/[1.25rem] pointer-events-none absolute inset-0 flex items-center"
                >
                  <span
                    className={cn(
                      "min-w-0 truncate",
                      pretty.path ? "text-(color:--chatcn-fg-subtle) shrink-[0.5]" : "text-(color:--chatcn-fg)",
                    )}
                  >
                    {pretty.host}
                  </span>
                  {pretty.path ? (
                    <span className="text-(color:--chatcn-fg) min-w-0 truncate">{pretty.path}</span>
                  ) : null}
                </span>
              ) : null}
            </span>
          </label>
        </form>

        <div role="radiogroup" aria-label="Device size" className="flex items-center max-sm:hidden">
          {DEVICES.map((d) => (
            <Tooltip key={d.id} content={d.label} side="bottom">
              <Button
                size="icon-sm"
                role="radio"
                aria-checked={device === d.id}
                aria-label={d.label}
                onClick={() => setDevice(d.id)}
                className={cn(device === d.id && "bg-(color:--chatcn-fill) text-(color:--chatcn-fg)")}
              >
                {d.icon}
              </Button>
            </Tooltip>
          ))}
        </div>
        {url && /^https?:/.test(url) ? (
          <Tooltip content="Open in new tab" side="bottom">
            <a
              href={url}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Open in new tab"
              className="chatcn-focus rounded-(--chatcn-radius-sm) text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) grid size-7 place-items-center transition-colors duration-150 [&_svg]:size-3.5"
            >
              <ExternalLinkIcon className="rtl:-scale-x-100" />
            </a>
          </Tooltip>
        ) : null}
        {actions}
      </div>

      {/* Stage */}
      <div
        ref={stageRef}
        data-slot="web-preview-stage"
        className={cn(
          "relative min-h-0 flex-1 overflow-hidden",
          device === "desktop" ? "bg-(color:--chatcn-bg)" : "bg-(color:--chatcn-bg-subtle)",
        )}
      >
        <LoadingBar loading={loading && !empty} progress={progress} />

        {empty ? (
          (emptyState ?? (
            <div className="flex size-full flex-col items-center justify-center gap-1 p-6 text-center">
              <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">Nothing to preview yet</p>
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
                Enter a URL above, or start the dev server and the preview opens here.
              </p>
            </div>
          ))
        ) : (
          <div
            ref={screenRef}
            data-slot="web-preview-screen"
            className="origin-top"
            // Inline on purpose: the scale math depends on this box being out of flow.
            style={{ position: "absolute", left: "50%", translate: "-50% 0", top: pad }}
          >
            <div
              className={cn(
                "bg-(color:--chatcn-bg) origin-top overflow-hidden",
                device !== "desktop" && "rounded-(--chatcn-radius-xl) shadow-(--chatcn-shadow-lg)",
              )}
              style={{
                width: logicalWidth || "100%",
                height: logicalHeight || "100%",
                transform: scale === 1 ? undefined : `scale(${scale})`,
              }}
            >
              <iframe
                key={reloadKey}
                title={frameTitle}
                src={src}
                srcDoc={srcDoc}
                sandbox={sandbox}
                referrerPolicy="no-referrer"
                onLoad={() => setFrameLoading(false)}
                className={cn("size-full border-0 bg-transparent", errorInfo && "invisible")}
              />
            </div>
          </div>
        )}

        {device !== "desktop" && !empty && stage.width > 0 ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) pointer-events-none absolute inset-x-0 bottom-1 text-center tabular-nums">
            {logicalWidth}
            {" "}×{" "}
            {Math.round(logicalHeight)}
            {scale < 1 ? ` · ${Math.round(scale * 100)}%` : ""}
          </span>
        ) : null}

        {errorInfo ? (
          <div
            role="alert"
            data-slot="web-preview-error"
            className={cn(
              "bg-(color:--chatcn-bg) absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 p-6 text-center",
              // Keep the message clear of the open console.
              consoleOpen && "pb-[calc(min(45%,260px)+1.5rem)]",
            )}
          >
            <CircleAlertIcon className="text-(color:--chatcn-fg-subtle) size-5" />
            <div className="flex max-w-sm flex-col gap-1">
              <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
                {errorInfo.title ?? "This page could not load"}
              </p>
              {errorInfo.message ? (
                <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">
                  {errorInfo.message}
                </p>
              ) : null}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (onRetry) onRetry()
                else reload()
              }}
            >
              <RotateCwIcon />
              Retry
            </Button>
          </div>
        ) : null}

        <WebPreviewConsole logs={logs} open={consoleOpen} onClear={onClearLogs} id={consoleId} />
      </div>

      {/* Status bar */}
      <div
        data-slot="web-preview-statusbar"
        className="border-(color:--chatcn-border) flex h-8 shrink-0 items-center gap-2 border-t px-1.5"
      >
        <button
          type="button"
          aria-expanded={consoleOpen}
          aria-controls={consoleId}
          onClick={() => setConsoleOpen(!consoleOpen)}
          className={cn(
            "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] inline-flex h-6 items-center gap-1.5 px-2 font-medium",
            "ease-(--chatcn-ease-standard) transition-colors duration-150 [&_svg]:size-3.5",
            consoleOpen
              ? "bg-(color:--chatcn-fill) text-(color:--chatcn-fg)"
              : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg)",
          )}
        >
          <SquareTerminalIcon />
          Console
          {errorCount > 0 ? (
            <span className="text-(color:--chatcn-red) inline-flex items-center gap-1 tabular-nums">
              <CircleXIcon className="size-3" />
              {errorCount}
              <span className="sr-only">{errorCount === 1 ? "error" : "errors"}</span>
            </span>
          ) : null}
          {warnCount > 0 ? (
            <span className="text-(color:--chatcn-fg-muted) inline-flex items-center gap-1 tabular-nums">
              <TriangleAlertIcon className="size-3" />
              {warnCount}
              <span className="sr-only">{warnCount === 1 ? "warning" : "warnings"}</span>
            </span>
          ) : null}
          <ChevronUpIcon
            aria-hidden="true"
            className={cn(
              "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) transition-transform duration-200 motion-reduce:transition-none",
              consoleOpen && "rotate-180",
            )}
          />
        </button>
        <span
          aria-live="polite"
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto truncate pe-1.5"
        >
          {errorInfo ? "Failed to load" : loading && !empty ? "Loading…" : ""}
        </span>
      </div>
    </div>
  )
}

export default WebPreview
