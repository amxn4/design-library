"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-search-results")) {
  const style = document.createElement("style")
  style.id = "chatcn-search-results"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type SearchResultsVariant = "list" | "compact" | "images"

/* -------------------------------------------------------------------------------------------------
 * Loading, empty and error
 * -----------------------------------------------------------------------------------------------*/

/** Static blocks in the exact shape of the view. No shimmer: shimmer belongs to status labels. */
export function SearchResultsSkeleton({
  variant,
  count,
}: {
  variant: SearchResultsVariant
  count: number
}) {
  const bar = "bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block"
  const rows = Array.from({ length: count }, (_, i) => i)
  if (variant === "images") {
    return (
      <ul aria-hidden="true" className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
        {rows.map((i) => (
          <li key={i} className="flex flex-col gap-2">
            <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-lg) block aspect-[4/3]" />
            <span className={cn(bar, "h-3 w-1/2")} />
            <span className={cn(bar, "h-3.5 w-4/5")} />
          </li>
        ))}
      </ul>
    )
  }
  if (variant === "compact") {
    return (
      <ul aria-hidden="true" className="flex flex-col">
        {rows.map((i) => (
          <li key={i} className="flex h-9 items-center gap-2.5 pointer-coarse:h-11">
            <span className={cn(bar, "size-4")} />
            <span className={cn(bar, "h-3.5", i % 2 ? "w-2/5" : "w-3/5")} />
            <span className={cn(bar, "ms-auto h-3 w-20")} />
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ul aria-hidden="true" className="divide-(color:--chatcn-border) flex flex-col divide-y">
      {rows.map((i) => (
        // Line boxes match the real row (12/16 site, 15/24 title, two 13/20 snippet lines), so
        // results land without moving anything below them.
        <li key={i} className="flex flex-col gap-1 py-3">
          <span className="flex h-4 items-center gap-2">
            <span className={cn(bar, "size-4")} />
            <span className={cn(bar, "h-3 w-28")} />
          </span>
          <span className="flex h-6 items-center">
            <span className={cn(bar, "h-4", i % 2 ? "w-1/2" : "w-2/3")} />
          </span>
          <span className="flex flex-col">
            <span className="flex h-5 items-center">
              <span className={cn(bar, "h-3 w-full")} />
            </span>
            <span className="flex h-5 items-center">
              <span className={cn(bar, "h-3 w-4/5")} />
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export interface SearchResultImage {
  src: string
  alt: string
  width?: number
  height?: number
}

export interface SearchResult {
  /** Stable id. Defaults to the URL. */
  id?: string
  url: string
  title: string
  snippet?: string
  /** Site name shown above the title, for example "Nielsen Norman Group". Defaults to the domain. */
  site?: string
  /** Defaults to the URL host without `www.`. */
  domain?: string
  favicon?: string
  /** Publication date. ISO strings, Dates and epoch ms are formatted; other strings show as is. */
  date?: string | number | Date
  /** Thumbnail in the list view, the picture in the image grid. */
  image?: SearchResultImage
}

export interface SearchResultsProps extends Omit<React.ComponentProps<"section">, "children" | "results"> {
  results: SearchResult[]
  /** The query, shown in the header and highlighted in snippets. */
  query?: string
  /** Total matches reported by the search API. Defaults to the number of results. */
  total?: number
  /** Search time in ms, shown next to the count. */
  durationMs?: number
  variant?: SearchResultsVariant
  /** Shows the view switcher. Called with the view the user picks. */
  onVariantChange?: (variant: SearchResultsVariant) => void
  /** Views offered by the switcher. Defaults to all three. */
  variants?: SearchResultsVariant[]
  /** Skeleton rows in the shape of the current view. Use it only while the layout is known. */
  loading?: boolean
  /** Shows the error state with this message. Say how to fix it. */
  error?: React.ReactNode
  onRetry?: () => void
  /** Called before the link opens. Call `event.preventDefault()` to handle it yourself. */
  onResultClick?: (result: SearchResult, index: number, event: React.MouseEvent) => void
  /** Bold the query words inside snippets. On by default. */
  highlight?: boolean
  /** Hide the query and count header. */
  hideHeader?: boolean
  /** Shown when there are no results. */
  empty?: React.ReactNode
  /** Locale for dates and counts. Defaults to `en-US` so server and client render the same. */
  locale?: string
}

function SearchResultsMessage({
  icon,
  title,
  children,
  action,
}: {
  icon: React.ReactNode
  title: React.ReactNode
  children?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div
      data-slot="search-results-message"
      className="flex flex-col items-start gap-1 py-6"
      role="status"
    >
      <span className="text-(color:--chatcn-fg-subtle) mb-2 [&_svg]:size-5">{icon}</span>
      <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">{title}</p>
      {children ? (
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) max-w-prose text-pretty">{children}</p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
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
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode)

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

const iconNode2: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M4 10.75a6.75 6.75 0 1 0 13.5 0 6.75 6.75 0 1 0-13.5 0"}],
  ["path", {"d":"m15.75 15.75 4.5 4.5"}],
  ["path", {"d":"m8.25 8.25 5 5"}],
  ["path", {"d":"m13.25 8.25-5 5"}],
]

const SearchXIcon: Icon = /* @__PURE__ */ createIcon("search-x", iconNode3)

/** Host of a URL without `www.`, or the input when it is not a URL. */
function getSourceDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

const linkReset = "chatcn-focus outline-none"

const iconNode4: IconNode = [
  ["path", {"d":"M10 3h8.5A2.5 2.5 0 0 1 21 5.5V14a2.5 2.5 0 0 1-2.5 2.5H10A2.5 2.5 0 0 1 7.5 14V5.5A2.5 2.5 0 0 1 10 3"}],
  ["path", {"d":"M3 8v8a2.5 2.5 0 0 0 2.5 2.5H16"}],
  ["path", {"d":"M10.75 7.5a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0"}],
  ["path", {"d":"m10.5 13.5 3.01-3.01a1.75 1.75 0 0 1 2.48 0L18.5 13"}],
]

const ImagesIcon: Icon = /* @__PURE__ */ createIcon("images", iconNode4)

/* -------------------------------------------------------------------------------------------------
 * Types and helpers
 * -----------------------------------------------------------------------------------------------*/

interface Source {
  /** Stable id, for example the AI SDK `sourceId`. Defaults to the URL. */
  id?: string
  url: string
  title?: string
  snippet?: string
  /** Defaults to the URL host without `www.`. */
  domain?: string
  /** Optional favicon URL. Falls back to a monochrome letter tile when missing or broken. */
  favicon?: string
}

/* -------------------------------------------------------------------------------------------------
 * SourceTile
 * -----------------------------------------------------------------------------------------------*/

interface SourceTileProps extends React.ComponentProps<"span"> {
  source: Pick<Source, "url" | "domain" | "favicon">
}

/**
 * A favicon slot. Without a favicon it shows the domain's first letter on a gray tile: no brand
 * colors, so a row of sources stays as calm as the text around it.
 */
function SourceTile({ source, className, ...props }: SourceTileProps) {
  const [broken, setBroken] = React.useState(false)
  const domain = source.domain ?? getSourceDomain(source.url)
  const letter =
    domain
      .replace(/^[^a-z0-9]+/i, "")
      .charAt(0)
      .toUpperCase() || "?"
  return (
    <span
      data-slot="source-tile"
      aria-hidden="true"
      className={cn(
        "bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg-muted) rounded-(--chatcn-radius-xs) relative grid size-[1.125rem] shrink-0 place-items-center overflow-hidden",
        "text-[0.75rem]/[1rem] leading-none font-medium select-none",
        className,
      )}
      {...props}
    >
      {source.favicon && !broken ? (
        <img
          src={source.favicon}
          alt=""
          width={18}
          height={18}
          loading="lazy"
          onError={() => setBroken(true)}
          className="size-full object-cover"
        />
      ) : (
        letter
      )}
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Image grid
 * -----------------------------------------------------------------------------------------------*/

function ResultImageItem({
  result,
  index,
  onResultClick,
}: {
  result: SearchResult
  index: number
  onResultClick?: SearchResultsProps["onResultClick"]
}) {
  const [loaded, setLoaded] = React.useState(false)
  const [broken, setBroken] = React.useState(false)
  const domain = result.domain ?? getSourceDomain(result.url)
  const ref = React.useRef<HTMLImageElement>(null)
  // A cached image can finish, or fail, before React attaches onLoad and onError. A failed one
  // would otherwise stay invisible over the fill with no fallback icon.
  React.useEffect(() => {
    const img = ref.current
    if (!img?.complete) return
    if (img.naturalWidth > 0) setLoaded(true)
    else if (img.currentSrc || img.src) setBroken(true)
  }, [])
  return (
    <li data-slot="search-result" className="min-w-0">
      <a
        href={result.url}
        target="_blank"
        rel="noreferrer"
        onClick={(event) => onResultClick?.(result, index, event)}
        className={cn(linkReset, "group/image rounded-(--chatcn-radius-lg) flex flex-col gap-2")}
      >
        <span className="rounded-(--chatcn-radius-lg) bg-(color:--chatcn-fill) relative block aspect-[4/3] overflow-hidden">
          {result.image && !broken ? (
            <img
              ref={ref}
              src={result.image.src}
              alt={result.image.alt}
              width={result.image.width}
              height={result.image.height}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              onError={() => setBroken(true)}
              className={cn(
                "size-full object-cover",
                "ease-(--chatcn-ease-out-soft) transition-opacity duration-200",
                loaded ? "opacity-100" : "opacity-0",
              )}
            />
          ) : (
            <span className="text-(color:--chatcn-fg-subtle) absolute inset-0 grid place-items-center [&_svg]:size-5">
              <ImagesIcon aria-hidden="true" />
            </span>
          )}
          {/* Hairline so light photos do not bleed into the page. */}
          <span
            aria-hidden="true"
            className={cn(
              "rounded-(--chatcn-radius-lg) pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_var(--chatcn-alpha-200)]",
              "ease-(--chatcn-ease-standard) group-hover/image:bg-(color:--chatcn-alpha-100) transition-[background-color] duration-150",
            )}
          />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5 px-0.5">
          <span className="flex min-w-0 items-center gap-1.5">
            <SourceTile source={{ ...result, domain }} className="size-4" />
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">
              {result.site ?? domain}
            </span>
          </span>
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) line-clamp-1 font-medium">
            {result.title}
          </span>
        </span>
      </a>
    </li>
  )
}

function formatDate(date: SearchResult["date"], locale: string) {
  if (date === undefined) return undefined
  let value: Date | undefined
  if (date instanceof Date) value = date
  else if (typeof date === "number") value = new Date(date)
  else if (/^\d{4}-\d{2}(-\d{2})?/.test(date)) value = new Date(date)
  if (!value || Number.isNaN(value.getTime())) return typeof date === "string" ? date : undefined
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(value)
}

/* -------------------------------------------------------------------------------------------------
 * Compact view
 * -----------------------------------------------------------------------------------------------*/

function ResultCompactItem({
  result,
  index,
  locale,
  onResultClick,
}: {
  result: SearchResult
  index: number
  locale: string
  onResultClick?: SearchResultsProps["onResultClick"]
}) {
  const domain = result.domain ?? getSourceDomain(result.url)
  const date = formatDate(result.date, locale)
  return (
    <li data-slot="search-result" className="min-w-0">
      <a
        href={result.url}
        target="_blank"
        rel="noreferrer"
        onClick={(event) => onResultClick?.(result, index, event)}
        className={cn(
          linkReset,
          "rounded-(--chatcn-radius-md) -mx-2 flex h-9 min-w-0 items-center gap-2.5 px-2",
          "hover:bg-(color:--chatcn-fill-hover) ease-(--chatcn-ease-standard) transition-colors duration-150",
          "pointer-coarse:h-11",
        )}
      >
        <SourceTile source={{ ...result, domain }} className="size-4" />
        <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 flex-1 truncate">
          {result.title}
        </span>
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hidden max-w-[40%] shrink-0 truncate sm:block">
          {domain}
        </span>
        {date ? (
          <time className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) w-24 shrink-0 text-end tabular-nums">
            {date}
          </time>
        ) : null}
      </a>
    </li>
  )
}

/** `nngroup.com › articles › line-length`: the readable part of a URL, no protocol or query. */
function breadcrumb(url: string) {
  try {
    const u = new URL(url)
    const path = u.pathname
      .split("/")
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => decodeURIComponent(s).replace(/\.(html?|php|aspx?)$/, ""))
    return path.join(" › ")
  } catch {
    return ""
  }
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

const STOP = new Set(["the", "and", "for", "with", "how", "what", "are", "does", "from", "into"])

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Wraps the query's words inside `text` in a medium weight, the way search engines bold them. */
function highlightTerms(text: string, query: string | undefined): React.ReactNode {
  if (!query) return text
  const words = query
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2 && !STOP.has(w))
  if (words.length === 0) return text
  // Whole words only, with their endings: "line" bolds "lines", never the "line" in "deadline".
  const re = new RegExp(
    `((?<![\\p{L}\\p{N}])(?:${words.map(escapeRegExp).join("|")})[\\p{L}\\p{N}]*)`,
    "giu",
  )
  const parts = text.split(re)
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="text-(color:--chatcn-fg) font-medium">
        {part}
      </strong>
    ) : (
      part
    ),
  )
}

/* -------------------------------------------------------------------------------------------------
 * List view
 * -----------------------------------------------------------------------------------------------*/

function ResultListItem({
  result,
  index,
  query,
  highlight,
  locale,
  onResultClick,
}: {
  result: SearchResult
  index: number
  query?: string
  highlight: boolean
  locale: string
  onResultClick?: SearchResultsProps["onResultClick"]
}) {
  const domain = result.domain ?? getSourceDomain(result.url)
  const crumbs = breadcrumb(result.url)
  const date = formatDate(result.date, locale)
  return (
    <li data-slot="search-result" className="min-w-0">
      <article className="group/result relative flex min-w-0 gap-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <SourceTile source={{ ...result, domain }} className="size-4" />
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) shrink-0 font-medium">
              {result.site ?? domain}
            </span>
            {crumbs ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate" dir="ltr">
                {result.site ? domain : null}
                {result.site ? " › " : null}
                {crumbs}
              </span>
            ) : null}
          </div>
          <h4 className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg) font-medium text-pretty">
            <a
              href={result.url}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => onResultClick?.(result, index, event)}
              className={cn(
                linkReset,
                "rounded-(--chatcn-radius-xs) decoration-(color:--chatcn-border-strong) underline-offset-[0.22em]",
                "ease-(--chatcn-ease-standard) transition-[text-decoration-color] duration-150",
                "hover:decoration-(color:--chatcn-fg) hover:underline",
                // The whole row is the hit area; the title stays the accessible link.
                "after:absolute after:inset-0 after:content-['']",
              )}
            >
              {result.title}
            </a>
          </h4>
          {result.snippet || date ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) line-clamp-2 text-pretty">
              {date ? (
                <time className="text-(color:--chatcn-fg-subtle) tabular-nums">
                  {date}
                  {result.snippet ? `${NBSP}· ` : null}
                </time>
              ) : null}
              {result.snippet
                ? highlight
                  ? highlightTerms(result.snippet, query)
                  : result.snippet
                : null}
            </p>
          ) : null}
        </div>
        {result.image ? (
          <img
            src={result.image.src}
            alt={result.image.alt}
            width={result.image.width}
            height={result.image.height}
            loading="lazy"
            className="rounded-(--chatcn-radius-md) bg-(color:--chatcn-fill) outline-(color:--chatcn-alpha-200) mt-6 size-16 shrink-0 object-cover outline outline-1 -outline-offset-1"
          />
        ) : null}
      </article>
    </li>
  )
}

function formatSeconds(ms: number) {
  return `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)}${NBSP}s`
}

const iconNode5: IconNode = [
  ["path", {"d":"M5 3h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2"}],
  ["path", {"d":"M5 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2"}],
  ["path", {"d":"M13.5 4.5H21"}],
  ["path", {"d":"M13.5 8.5h5"}],
  ["path", {"d":"M13.5 15.5H21"}],
  ["path", {"d":"M13.5 19.5h5"}],
]

const LayoutListIcon: Icon = /* @__PURE__ */ createIcon("layout-list", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M4 6h.01"}],
  ["path", {"d":"M4 12h.01"}],
  ["path", {"d":"M4 18h.01"}],
  ["path", {"d":"M8.5 6h12"}],
  ["path", {"d":"M8.5 12h12"}],
  ["path", {"d":"M8.5 18h12"}],
]

const ListIcon: Icon = /* @__PURE__ */ createIcon("list", iconNode6)

/* -------------------------------------------------------------------------------------------------
 * Header
 * -----------------------------------------------------------------------------------------------*/

const VIEW_META: Record<SearchResultsVariant, { label: string; icon: React.ReactNode }> = {
  list: { label: "List", icon: <LayoutListIcon /> },
  compact: { label: "Compact", icon: <ListIcon /> },
  images: { label: "Images", icon: <ImagesIcon /> },
}

function SearchResultsHeader({
  query,
  count,
  durationMs,
  loading,
  variant,
  variants,
  onVariantChange,
  locale,
}: {
  query?: string
  count?: number
  durationMs?: number
  loading?: boolean
  variant: SearchResultsVariant
  variants: SearchResultsVariant[]
  onVariantChange?: (variant: SearchResultsVariant) => void
  locale: string
}) {
  const nf = new Intl.NumberFormat(locale)
  return (
    <header data-slot="search-results-header" className="flex min-h-8 items-center gap-3">
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
        {query ? (
          <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) min-w-0 truncate">
            Results for <span className="text-(color:--chatcn-fg) font-medium">{query}</span>
          </h3>
        ) : null}
        <p
          aria-live="polite"
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums"
          data-slot="search-results-count"
        >
          {loading
            ? "Searching"
            : count === undefined
              ? null
              : `${nf.format(count)} ${count === 1 ? "result" : "results"}${
                  durationMs !== undefined ? ` in ${formatSeconds(durationMs)}` : ""
                }`}
        </p>
      </div>
      {onVariantChange && variants.length > 1 ? (
        <div
          role="radiogroup"
          aria-label="Result view"
          className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) flex shrink-0 items-center gap-0.5 p-0.5"
          onKeyDown={(event) => {
            // Arrow keys move the choice like a native radio group. Nothing animates.
            const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
            const steps: Record<string, number> = {
              ArrowDown: 1,
              ArrowUp: -1,
              ArrowRight: rtl ? -1 : 1,
              ArrowLeft: rtl ? 1 : -1,
            }
            const step = steps[event.key]
            if (!step) return
            event.preventDefault()
            const i = variants.indexOf(variant)
            const next = variants[(i + step + variants.length) % variants.length]
            if (!next) return
            onVariantChange(next)
            const el = event.currentTarget.querySelector<HTMLElement>(`[data-view="${next}"]`)
            el?.focus()
          }}
        >
          {variants.map((v) => {
            const checked = v === variant
            return (
              // biome-ignore lint/a11y/useSemanticElements: a segmented control of icon buttons
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={VIEW_META[v].label}
                title={VIEW_META[v].label}
                tabIndex={checked ? 0 : -1}
                data-view={v}
                onClick={() => onVariantChange(v)}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-sm) grid size-7 place-items-center [&_svg]:size-4",
                  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow] duration-150",
                  "pointer-coarse:size-11",
                  checked
                    ? "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs)"
                    : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg)",
                )}
              >
                {VIEW_META[v].icon}
              </button>
            )
          })}
        </div>
      ) : null}
    </header>
  )
}

/* -------------------------------------------------------------------------------------------------
 * SearchResults
 * -----------------------------------------------------------------------------------------------*/

/**
 * Web results from a search tool. Three views over the same data: a full list (site, title,
 * snippet with the query bolded, date), a compact one-line list, and an image grid. Skeletons
 * mirror the chosen view, so nothing jumps when results land.
 */
export function SearchResults({
  results,
  query,
  total,
  durationMs,
  variant = "list",
  onVariantChange,
  variants = ["list", "compact", "images"],
  loading = false,
  error,
  onRetry,
  onResultClick,
  highlight = true,
  hideHeader = false,
  empty,
  locale = "en-US",
  className,
  ...props
}: SearchResultsProps) {
  const imageResults = variant === "images" ? results.filter((r) => r.image) : results
  const count = total ?? imageResults.length

  let body: React.ReactNode
  if (error) {
    body = (
      <SearchResultsMessage
        icon={<CircleAlertIcon className="text-(color:--chatcn-red)" aria-hidden="true" />}
        title="Search failed"
        action={
          onRetry ? (
            <Button size="sm" variant="outline" onClick={onRetry}>
              <RotateCcwIcon />
              Retry search
            </Button>
          ) : null
        }
      >
        {error}
      </SearchResultsMessage>
    )
  } else if (loading) {
    body = <SearchResultsSkeleton variant={variant} count={variant === "images" ? 6 : 4} />
  } else if (imageResults.length === 0) {
    body = (
      <SearchResultsMessage
        icon={<SearchXIcon aria-hidden="true" />}
        title={query ? `No results for ${query}` : "No results"}
      >
        {empty ?? "Try fewer or broader words, or remove quotes and site filters."}
      </SearchResultsMessage>
    )
  } else if (variant === "images") {
    body = (
      <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
        {imageResults.map((result, i) => (
          <ResultImageItem
            key={result.id ?? result.url}
            result={result}
            index={i}
            onResultClick={onResultClick}
          />
        ))}
      </ul>
    )
  } else if (variant === "compact") {
    body = (
      <ul className="flex flex-col">
        {results.map((result, i) => (
          <ResultCompactItem
            key={result.id ?? result.url}
            result={result}
            index={i}
            locale={locale}
            onResultClick={onResultClick}
          />
        ))}
      </ul>
    )
  } else {
    body = (
      <ul className="divide-(color:--chatcn-border) flex flex-col divide-y">
        {results.map((result, i) => (
          <ResultListItem
            key={result.id ?? result.url}
            result={result}
            index={i}
            query={query}
            highlight={highlight}
            locale={locale}
            onResultClick={onResultClick}
          />
        ))}
      </ul>
    )
  }

  return (
    <section
      data-slot="search-results"
      data-variant={variant}
      aria-busy={loading || undefined}
      aria-label={query ? `Search results for ${query}` : "Search results"}
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {hideHeader ? null : (
        <SearchResultsHeader
          query={query}
          count={error ? undefined : count}
          durationMs={durationMs}
          loading={loading}
          variant={variant}
          variants={variants}
          onVariantChange={onVariantChange}
          locale={locale}
        />
      )}
      {body}
    </section>
  )
}

export default SearchResults
