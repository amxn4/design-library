"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(1 0 0);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-sm-hover:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px -1px oklch(0 0 0 / 0.08), 0 2px 4px oklch(0 0 0 / 0.06);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(0.145 0 0);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-sm-hover:0 0 0 1px oklch(1 0 0 / 0.12), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-card-carousel")) {
  const style = document.createElement("style")
  style.id = "chatcn-card-carousel"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface CarouselItem {
  id: string
  title: string
  /** One line under the title: a venue, a seller, a neighborhood. */
  subtitle?: string
  image?: string
  imageAlt?: string
  /** Price or headline figure, set in the corner of the body. */
  price?: string
  /** Out of 5. */
  rating?: number
  reviews?: number
  /** Short facts joined with dots: "2.1 km", "Open until 22:00". */
  meta?: string[]
  /** A short label on the image, like "Best match". */
  badge?: string
  href?: string
}

export interface CardCarouselProps extends Omit<React.ComponentProps<"section">, "title" | "onSelect"> {
  title?: React.ReactNode
  description?: React.ReactNode
  items?: CarouselItem[]
  /** Card width in px. The rail snaps card by card. */
  itemWidth?: number
  /** Image aspect ratio, width over height. */
  aspect?: number
  onSelect?: (item: CarouselItem, index: number) => void
  /** Render a card yourself. Keep the root a focusable link or button. */
  renderItem?: (item: CarouselItem, index: number) => React.ReactNode
  /** Cards to reserve while results stream in. */
  expectedCount?: number
  loading?: boolean
  streaming?: boolean
  empty?: React.ReactNode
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
  ["path", {"d":"m14.75 6-4.23 4.23a2.5 2.5 0 0 0 0 3.54L14.75 18"}],
]

const ChevronLeftIcon: Icon = /* @__PURE__ */ createIcon("chevron-left", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m3.5 3.5 17 17"}],
  ["path", {"d":"M6.64 3H18a3 3 0 0 1 3 3v11.36"}],
  ["path", {"d":"M17.36 21H6a3 3 0 0 1-3-3V6.64"}],
  ["path", {"d":"M13.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.25 18 1.94-1.94a1.5 1.5 0 0 1 2.12 0L12.25 18"}],
]

const ImageOffIcon: Icon = /* @__PURE__ */ createIcon("image-off", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Card
 * -----------------------------------------------------------------------------------------------*/

function CarouselImage({ src, alt, aspect }: { src?: string; alt?: string; aspect: number }) {
  const [state, setState] = React.useState<"loading" | "loaded" | "error">(
    src ? "loading" : "error",
  )
  const ref = React.useRef<HTMLImageElement>(null)
  React.useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setState("loaded")
  }, [])
  return (
    <span
      className="bg-(color:--chatcn-fill) relative block w-full overflow-hidden"
      style={{ aspectRatio: String(aspect) }}
    >
      {src && state !== "error" ? (
        <img
          ref={ref}
          src={src}
          alt={alt ?? ""}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={cn(
            "absolute inset-0 size-full object-cover",
            "ease-(--chatcn-ease-out) transition-opacity duration-200",
            state === "loaded" ? "opacity-100" : "opacity-0",
          )}
        />
      ) : (
        <span className="text-(color:--chatcn-fg-faint) absolute inset-0 grid place-items-center">
          <ImageOffIcon aria-hidden="true" className="size-5" />
        </span>
      )}
    </span>
  )
}

// Separated facts: each fact carries its dot in the gap before it, and the row clips the dot of
// whichever fact starts a line, so a wrapped row never starts or ends on a separator.
const factRow = "flex flex-wrap overflow-hidden gap-x-3"

const fact =
  "relative -ms-3 ps-3 before:absolute before:start-0 before:w-3 before:text-center before:text-(color:--chatcn-fg-subtle) before:content-['·']"

const iconNode4: IconNode = [
  ["path", {"d":"m13.39 6.07.96 2.39a1 1 0 0 0 .86.62l2.57.18a1.5 1.5 0 0 1 .86 2.64l-1.97 1.66a1 1 0 0 0-.33 1.01l.63 2.5a1.5 1.5 0 0 1-2.26 1.63l-2.18-1.37a1 1 0 0 0-1.06 0L9.29 18.7a1.5 1.5 0 0 1-2.26-1.63l.63-2.5a1 1 0 0 0-.33-1.01L5.36 11.9a1.5 1.5 0 0 1 .86-2.64l2.57-.18a1 1 0 0 0 .86-.62l.96-2.39a1.5 1.5 0 0 1 2.78 0"}],
]

const StarIcon: Icon = /* @__PURE__ */ createIcon("star", iconNode4)

function CarouselCard({
  item,
  aspect,
  onSelect,
}: {
  item: CarouselItem
  aspect: number
  onSelect?: () => void
}) {
  const body = (
    <>
      <span className="relative block">
        <CarouselImage src={item.image} alt={item.imageAlt} aspect={aspect} />
        {item.badge ? (
          <span className="bg-(color:--chatcn-card) text-(color:--chatcn-fg) text-[0.75rem]/[1rem] shadow-(--chatcn-shadow-xs) rounded-(--chatcn-radius-sm) absolute start-2 top-2 px-1.5 py-0.5 font-medium">
            {item.badge}
          </span>
        ) : null}
      </span>
      <span className="flex flex-col gap-0.5 p-3">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 truncate font-medium">
            {item.title}
          </span>
          {item.price ? (
            <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) shrink-0 tabular-nums">
              {item.price}
            </span>
          ) : null}
        </span>
        {item.subtitle ? (
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) truncate">{item.subtitle}</span>
        ) : null}
        {item.rating !== undefined || item.meta?.length ? (
          <span
            className={cn(factRow, "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) mt-1 min-w-0 gap-y-0.5")}
          >
            {item.rating !== undefined ? (
              <span
                className={cn(
                  fact,
                  "text-(color:--chatcn-fg) inline-flex shrink-0 items-center gap-0.5 tabular-nums",
                )}
              >
                <StarIcon aria-hidden="true" className="size-3 fill-current" />
                <span className="sr-only">Rated</span>
                {item.rating.toFixed(1)}
                {item.reviews !== undefined ? (
                  <span className="text-(color:--chatcn-fg-subtle)">
                    ({new Intl.NumberFormat("en-US", { notation: "compact" }).format(item.reviews)})
                  </span>
                ) : null}
              </span>
            ) : null}
            {item.meta?.map((m) => (
              // Facts never truncate ("Open until 9 pm" is the useful part): the row wraps instead.
              <span key={m} className={cn(fact, "min-w-0")}>
                {m}
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </>
  )
  const className = cn(
    "chatcn-focus rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex h-full flex-col overflow-hidden text-start",
    "ease-(--chatcn-ease-standard) hover:shadow-(--chatcn-shadow-sm-hover) transition-shadow duration-150",
  )
  if (item.href) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noreferrer noopener"
        onClick={onSelect}
        className={className}
        draggable={false}
      >
        {body}
      </a>
    )
  }
  if (onSelect) {
    return (
      <button type="button" onClick={onSelect} className={cn(className, "w-full")}>
        {body}
      </button>
    )
  }
  return <div className={className}>{body}</div>
}

/* -------------------------------------------------------------------------------------------------
 * CardCarousel
 * -----------------------------------------------------------------------------------------------*/

/**
 * Horizontal results that snap card by card. Arrows page the rail and disable at either end; the
 * rail also scrolls by trackpad, touch, and Tab moving focus into view. Logical scroll math keeps
 * RTL correct.
 */
export function CardCarousel({
  title,
  description,
  items: itemsProp,
  itemWidth = 224,
  aspect = 4 / 3,
  onSelect,
  renderItem,
  expectedCount,
  loading = false,
  streaming = false,
  empty,
  className,
  ...props
}: CardCarouselProps) {
  const items = React.useMemo(
    () => (itemsProp ?? []).filter((it) => it && typeof it.title === "string"),
    [itemsProp],
  )
  const railRef = React.useRef<HTMLUListElement>(null)
  const [edges, setEdges] = React.useState({ start: true, end: true })
  const pending = loading || (items.length === 0 && streaming)
  const reserved = Math.max(0, (expectedCount ?? (pending ? 4 : 0)) - items.length)
  const headingId = React.useId()

  const measure = React.useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    // scrollLeft runs negative in RTL; the absolute value is the distance from the start edge.
    const offset = Math.abs(rail.scrollLeft)
    const max = rail.scrollWidth - rail.clientWidth
    setEdges({ start: offset <= 1, end: offset >= max - 1 })
  }, [])

  React.useLayoutEffect(() => {
    measure()
    const rail = railRef.current
    if (!rail) return
    const observer = new ResizeObserver(measure)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [measure, items.length, reserved])

  const page = (direction: 1 | -1) => {
    const rail = railRef.current
    if (!rail) return
    const rtl = getComputedStyle(rail).direction === "rtl"
    const amount = Math.max(
      itemWidth,
      Math.floor(rail.clientWidth / (itemWidth + 12)) * (itemWidth + 12),
    )
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    rail.scrollBy({
      left: direction * amount * (rtl ? -1 : 1),
      behavior: reduce ? "auto" : "smooth",
    })
  }

  const scrollable = !(edges.start && edges.end)

  return (
    <section
      data-slot="card-carousel"
      aria-labelledby={title ? headingId : undefined}
      aria-roledescription="carousel"
      aria-busy={pending || streaming || undefined}
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      {title || description || scrollable ? (
        <div className="flex items-end gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {title ? (
              <h3 id={headingId} className="font-medium text-balance">
                {title}
              </h3>
            ) : null}
            {description ? (
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">{description}</p>
            ) : null}
          </div>
          {scrollable ? (
            <div className="flex shrink-0 items-center gap-1">
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Previous results"
                disabled={edges.start}
                onClick={() => page(-1)}
                className="pointer-coarse:size-11"
              >
                <ChevronLeftIcon className="rtl:rotate-180" />
              </Button>
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Next results"
                disabled={edges.end}
                onClick={() => page(1)}
                className="pointer-coarse:size-11"
              >
                <ChevronRightIcon className="rtl:rotate-180" />
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {!pending && items.length === 0 ? (
        <p className="bg-(color:--chatcn-inset) rounded-(--chatcn-radius-lg) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-4 py-8 text-center">
          {empty ?? "No results to show."}
        </p>
      ) : (
        <ul
          ref={railRef}
          onScroll={measure}
          className={cn(
            "-mx-1 flex snap-x snap-mandatory scroll-px-1 gap-3 overflow-x-auto overscroll-x-contain px-1 pt-1 pb-2",
            "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          )}
        >
          {items.map((item, i) => (
            <li
              key={item.id}
              className={cn(
                // Relative so screen reader text inside a card stays in the rail and never
                // widens the page.
                "relative shrink-0 snap-start",
                // Only results that stream in reveal; a finished list appears at once.
                streaming && "motion-safe:animate-[chatcn-rise_200ms_var(--chatcn-ease-out-soft)]",
              )}
              style={{ width: itemWidth }}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}${streaming ? "+" : ""}: ${item.title}`}
            >
              {renderItem ? (
                renderItem(item, i)
              ) : (
                <CarouselCard
                  item={item}
                  aspect={aspect}
                  onSelect={onSelect ? () => onSelect(item, i) : undefined}
                />
              )}
            </li>
          ))}
          {Array.from({ length: reserved }, (_, i) => (
            <li
              key={`r${i}`}
              aria-hidden="true"
              className="rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) shrink-0 snap-start overflow-hidden"
              style={{ width: itemWidth }}
            >
              <span
                className="bg-(color:--chatcn-fill) block w-full"
                style={{ aspectRatio: String(aspect) }}
              />
              {/* The title, subtitle and facts line boxes of a real card, so arriving items do not grow the rail. */}
              <span className="flex flex-col gap-0.5 p-3">
                <span className="flex h-5 items-center">
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3.5 w-3/4" />
                </span>
                <span className="flex h-5 items-center">
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-1/2" />
                </span>
                <span className="mt-1 flex h-4 items-center">
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-2/3" />
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default CardCarousel
