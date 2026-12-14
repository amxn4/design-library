"use client"

import * as React from "react"
import { useState, type CSSProperties } from "react"
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, DollarSign, Loader2, Users } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Direction, Label as LabelPrimitive, RadioGroup as RadioGroupPrimitive, Slot } from "radix-ui"
import { cva } from "class-variance-authority"

// ---- inlined from registry/dashral/lib/motion.ts ----
// Entrance motion shared by dashboards: things on a page arriving one after another. Each class is a full Tailwind
// class list; give each item its place with `stagger(i)`. With reduced motion everything is simply there.

/** A row, list item or card rising a little as it fades in. */
export const enterMotion =
  "animate-in fade-in-0 fill-mode-both duration-(--duration-considered) ease-enter slide-in-from-bottom-1 motion-reduce:animate-none"

/** A horizontal bar growing in from the start (the left, or the right in Arabic). Its track needs `overflow-hidden`. */
export const growMotion =
  "animate-in fill-mode-both duration-(--duration-considered) ease-enter slide-in-from-start-full motion-reduce:animate-none"

/** A vertical bar growing up from the bottom. Its track needs `overflow-hidden`. */
export const riseMotion =
  "animate-in fill-mode-both duration-(--duration-considered) ease-enter slide-in-from-bottom-full motion-reduce:animate-none"

/**
 * The delay for the i-th item: `style={stagger(i)}`. Long lists stop adding delay after `max` items, so the last
 * row never waits long.
 */
export function stagger(i: number, step = 45, max = 12): CSSProperties {
  return { animationDelay: `${Math.min(i, max) * step}ms` }
}

/**
 * Whether to keep still: the OS asks for less motion, or the app turned motion down with data-motion="reduce" on
 * <html>. The same two signals the motion-reduce: and motion-safe: classes follow.
 */
export function reducedMotion() {
  if (typeof window === "undefined") return false
  return document.documentElement.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Whether the page has hydrated: after that, every mount is a client navigation. */
let pageHydrated = false

/** A duration token in milliseconds. Browsers may hand it back as "480ms" or, minified, ".48s". */
export function cssDuration(name: string, fallback: number) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const n = parseFloat(raw)
  if (!Number.isFinite(n)) return fallback
  return raw.endsWith("ms") ? n : raw.endsWith("s") ? n * 1000 : n
}

/**
 * Counts to `value` from the number on screen when it changes (and from 0 on mount if asked); never with reduced
 * motion. Starting from what's shown — not a remembered value — survives React running effects twice in development
 * and a value changing again mid-count. Used by MetricCard; use it for any number that should count.
 */
export function useCountTo(value: number, fromZero = false) {
  const [shown, setShown] = React.useState(value)
  const onScreen = React.useRef(value)

  // Counting from 0 on mount: set 0 before the browser paints, so there's no flash of the final number. On the
  // first load the server's number is already on screen; only pull it back to 0 while the page is still arriving.
  React.useLayoutEffect(() => {
    if (!fromZero) return
    const late = !pageHydrated && performance.now() > 900
    pageHydrated = true
    if (late || reducedMotion()) return
    onScreen.current = 0
    setShown(0)
    // Only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    const start = onScreen.current
    if (start === value || reducedMotion()) {
      onScreen.current = value
      setShown(value)
      return
    }
    // Count in the values' own precision: whole numbers stay whole on the way.
    const decimals = Math.max(...[start, value].map((n) => (String(n).split(".")[1] ?? "").length))
    // As long as the theme's --duration-considered (480ms), with a little more so the eye can follow the count.
    const duration = cssDuration("--duration-considered", 480) * 1.5
    const began = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      // The first frame's time can be a hair before `began`: keep progress within 0…1.
      const t = Math.min(1, Math.max(0, (now - began) / duration))
      const eased = 1 - (1 - t) ** 3
      const next = Number((start + (value - start) * eased).toFixed(decimals))
      onScreen.current = next
      setShown(next)
      if (t < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [value])
  return shown
}

// ---- inlined from registry/dashral/lib/count-to.tsx ----
// A number that counts to its new value when it changes, for components that print numbers from their data (chart
// legends, a gauge's value, a bar list's values). A client island, so a server-rendered list can use it too.


/**
 * `value` written with the locale and options, counting from the number on screen to each new one (MetricCard's
 * count). It doesn't count on mount, and never with reduced motion. Takes the options, not an Intl.NumberFormat, so a
 * server component can pass them.
 */
export function CountTo({ value, locale, formatOptions }: { value: number; locale?: string; formatOptions?: Intl.NumberFormatOptions }) {
  const shown = useCountTo(value)
  const format = React.useMemo(() => new Intl.NumberFormat(locale, formatOptions), [locale, formatOptions])
  return format.format(shown)
}

// ---- inlined from registry/dashral/lib/utils.ts ----
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ---- inlined from registry/dashral/bar-list.tsx ----
type BarListItem = {
  /** A stable key; the index is used without one. */
  key?: string
  label: React.ReactNode
  value: number
  /** Before the label, e.g. an avatar, a product photo or an icon. */
  icon?: React.ReactNode
  /** Muted text after the label, e.g. the referring domains. */
  hint?: React.ReactNode
  /** Muted text before the value, e.g. "53 sold". */
  meta?: React.ReactNode
  /** Shown in place of the formatted value, e.g. "2m 05s". */
  display?: React.ReactNode
  /** Makes the label a link. */
  href?: string
  /** Any CSS color for this bar, e.g. "var(--chart-2)"; otherwise the list's color. */
  color?: string
}

type BarListColor = "primary" | "neutral" | "info" | "success" | "warning" | "destructive" | "highlight"

type BarListProps = Omit<React.HTMLAttributes<HTMLElement>, "children" | "color"> & {
  items: BarListItem[]
  /** The bars' color. */
  color?: BarListColor
  /** Numbers the rows (an ordered list), for a ranking. */
  showRank?: boolean
  /** Each value's share of `total` as a percentage, after the value. */
  showShare?: boolean
  /** What shares are of; by default the values added up. Pass it when the list is a top N of more. */
  total?: number
  /** The value a full bar stands for; by default the largest. */
  max?: number
  /** BCP 47 locale for values and shares. */
  locale?: string
  /** How values are written, e.g. `{ style: "currency", currency: "USD" }`. */
  formatOptions?: Intl.NumberFormatOptions
  /** Your router's link for rows with href, e.g. Next.js Link. */
  linkAs?: React.ElementType
  classNames?: { item?: string; icon?: string; label?: string; value?: string; track?: string; bar?: string }
}

const shareOptions: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 0 }

const barColors: Record<BarListColor, string> = {
  primary: "bg-primary",
  neutral: "bg-foreground/70",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  highlight: "bg-highlight",
}

/**
 * Values side by side as labelled bars, in one tag: top products, traffic sources, storage by type. Every value is
 * written out, so the bars only add a quick sense of size; they grow in one after another, and new values count to
 * theirs.
 */
function BarList({
  items,
  color = "primary",
  showRank = false,
  showShare = false,
  total,
  max,
  locale = "en-US",
  formatOptions,
  linkAs: LinkAs = "a",
  className,
  classNames,
  ...props
}: BarListProps) {
  const full = max ?? Math.max(0, ...items.map((item) => item.value))
  const sum = total ?? items.reduce((acc, item) => acc + Math.max(0, item.value), 0)
  const List = showRank ? "ol" : "ul"

  return (
    <List data-slot="bar-list" className={cn("grid grid-cols-1 gap-3.5 text-sm", className)} {...props}>
      {items.map((item, i) => (
        <li key={item.key ?? i} className={cn(enterMotion, "flex items-start gap-2.5", classNames?.item)} style={stagger(i, 60)}>
          {showRank && (
            <span aria-hidden className="mt-0.5 w-4 shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">
              {i + 1}
            </span>
          )}
          {item.icon && <span className={cn("flex shrink-0 items-center text-muted-foreground [&_svg]:size-4", classNames?.icon)}>{item.icon}</span>}
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-1.5">
            <div className="flex min-h-5 items-center gap-2.5">
              <span className={cn("flex min-w-0 flex-1 items-baseline gap-2", classNames?.label)}>
                {item.href ? (
                  <LinkAs href={item.href} className="max-w-full shrink-0 truncate font-medium underline-offset-4 hover:underline">
                    {item.label}
                  </LinkAs>
                ) : (
                  <span className="truncate font-medium">{item.label}</span>
                )}
                {item.hint != null && <span className="min-w-0 truncate text-xs text-muted-foreground">{item.hint}</span>}
              </span>
              {item.meta != null && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{item.meta}</span>}
              <span className={cn("shrink-0 text-end font-semibold tabular-nums", classNames?.value)}>{item.display ?? <CountTo value={item.value} locale={locale} formatOptions={formatOptions} />}</span>
              {showShare && (
                <span className="w-9 shrink-0 text-end text-xs text-muted-foreground tabular-nums">
                  <CountTo value={sum ? Math.max(0, item.value) / sum : 0} locale={locale} formatOptions={shareOptions} />
                </span>
              )}
            </div>
            <div aria-hidden className={cn("h-1.5 overflow-hidden rounded-full bg-muted", classNames?.track)}>
              <div
                className={cn(growMotion, "h-full rounded-full", !item.color && barColors[color], classNames?.bar)}
                style={{ width: `${full ? (Math.max(0, item.value) / full) * 100 : 0}%`, background: item.color, ...stagger(i, 60) }}
              />
            </div>
          </div>
        </li>
      ))}
    </List>
  )
}

export { BarList, type BarListProps, type BarListItem, type BarListColor };

// ---- inlined from registry/dashral/button.tsx ----
type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "link"
type ButtonColor = "primary" | "neutral" | "info" | "success" | "warning" | "destructive" | "highlight"

/** The color a variant takes when none is given: quiet variants are neutral, the rest primary. */
const defaultColors: Record<ButtonVariant, ButtonColor> = {
  solid: "primary",
  soft: "primary",
  outline: "neutral",
  ghost: "neutral",
  link: "primary",
}

// Every class is written out in full so Tailwind finds it.
const tones: Record<ButtonVariant, Record<ButtonColor, string>> = {
  solid: {
    primary: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
    neutral: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    info: "bg-info text-info-foreground shadow-xs hover:bg-info/90",
    success: "bg-success text-success-foreground shadow-xs hover:bg-success/90",
    warning: "bg-warning text-warning-foreground shadow-xs hover:bg-warning/90",
    destructive: "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/30",
    highlight: "bg-highlight text-highlight-foreground shadow-xs hover:bg-highlight/90",
  },
  soft: {
    primary: "bg-primary/12 text-primary-text hover:bg-primary/18",
    neutral: "bg-foreground/6 text-foreground hover:bg-foreground/10",
    info: "bg-info/12 text-info-text hover:bg-info/18",
    success: "bg-success/12 text-success-text hover:bg-success/18",
    warning: "bg-warning/18 text-warning-text hover:bg-warning/25",
    destructive: "bg-destructive/10 text-destructive-text hover:bg-destructive/15",
    highlight: "bg-highlight/12 text-highlight-text hover:bg-highlight/18",
  },
  outline: {
    primary: "border border-primary/40 bg-card text-primary-text shadow-xs hover:bg-primary/8",
    neutral: "border bg-card shadow-xs hover:bg-accent hover:text-accent-foreground",
    info: "border border-info/40 bg-card text-info-text shadow-xs hover:bg-info/8",
    success: "border border-success/40 bg-card text-success-text shadow-xs hover:bg-success/8",
    warning: "border border-warning/50 bg-card text-warning-text shadow-xs hover:bg-warning/10",
    destructive: "border border-destructive/40 bg-card text-destructive-text shadow-xs hover:bg-destructive/8",
    highlight: "border border-highlight/40 bg-card text-highlight-text shadow-xs hover:bg-highlight/8",
  },
  ghost: {
    primary: "text-primary-text hover:bg-primary/10",
    neutral: "hover:bg-accent hover:text-accent-foreground",
    info: "text-info-text hover:bg-info/10",
    success: "text-success-text hover:bg-success/10",
    warning: "text-warning-text hover:bg-warning/12",
    destructive: "text-destructive-text hover:bg-destructive/10",
    highlight: "text-highlight-text hover:bg-highlight/10",
  },
  link: {
    primary: "text-primary-text underline-offset-4 hover:underline",
    neutral: "text-foreground underline-offset-4 hover:underline",
    info: "text-info-text underline-offset-4 hover:underline",
    success: "text-success-text underline-offset-4 hover:underline",
    warning: "text-warning-text underline-offset-4 hover:underline",
    destructive: "text-destructive-text underline-offset-4 hover:underline",
    highlight: "text-highlight-text underline-offset-4 hover:underline",
  },
}

/** A soft colored glow under a solid button, for the one action that matters most on a page. */
const glows: Record<ButtonColor, string> = {
  primary: "shadow-lg shadow-primary/30 hover:shadow-primary/40",
  neutral: "shadow-lg shadow-foreground/10",
  info: "shadow-lg shadow-info/30 hover:shadow-info/40",
  success: "shadow-lg shadow-success/30 hover:shadow-success/40",
  warning: "shadow-lg shadow-warning/30 hover:shadow-warning/40",
  destructive: "shadow-lg shadow-destructive/30 hover:shadow-destructive/40",
  highlight: "shadow-lg shadow-highlight/30 hover:shadow-highlight/40",
}

// It presses in a little, except where it anchors a menu, popover, tooltip or listbox (Radix marks those with data-state
// or aria-haspopup): Radix measures the trigger as it opens, and a shrinking one would place the layer a hair off. A
// Motion button (@dashral/motion, data-press="motion") presses on its own spring instead.
const buttonBase = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all outline-none motion-safe:enabled:not-aria-busy:not-data-[state]:not-data-[press=motion]:not-[[aria-haspopup]]:not-[[role=combobox]]:active:scale-[0.97] aria-busy:cursor-progress focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-destructive/15 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      size: {
        // Each size has a square one for an icon alone, at the same height: xs and icon-xs, sm and icon-sm, and so on.
        // With an icon beside the label (however deep it sits) the sides tighten; the loading spinner doesn't count, so the
        // width holds while it spins.
        xs: "h-7 gap-1 rounded-md px-2.5 text-xs has-[svg:not([data-spinner])]:px-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[svg:not([data-spinner])]:px-2.5",
        default: "h-9 px-4 py-2 has-[svg:not([data-spinner])]:px-3",
        lg: "h-10 rounded-md px-6 has-[svg:not([data-spinner])]:px-4",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        icon: "size-9",
        "icon-lg": "size-10",
        // Text-sized, for a link-style button inside a sentence or a row of small text.
        inline: "h-auto gap-1 rounded-sm p-0 text-[length:inherit]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type ButtonStyleProps = {
  /** How much the button stands out: solid, soft, outline, ghost or link. */
  variant?: ButtonVariant | null
  /** Its color. Solid, soft and link default to primary; outline and ghost to neutral. */
  color?: ButtonColor | null
  size?: "xs" | "sm" | "default" | "lg" | "icon-xs" | "icon-sm" | "icon" | "icon-lg" | "inline" | null
  /** A soft colored glow under a solid button. */
  glow?: boolean
  className?: string
}

/** The classes for a button, for an element that should look like one (a Link, a menu trigger). */
function buttonVariants({ variant, color, size, glow, className }: ButtonStyleProps = {}) {
  const kind = variant ?? "solid"
  const tone = color ?? defaultColors[kind]
  return cn(buttonBase({ size }), tones[kind][tone], glow && kind === "solid" && glows[tone], className)
}

const spin = "animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]"
/**
 * A layer of the label's grid cell: laid out like the button itself, its gap and justify included, and as wide as the
 * button, so a className's justify-between, a child's ms-auto or flex-1, and truncate all work as on a plain flex row.
 */
const layer = "col-start-1 row-start-1 inline-flex min-w-0 items-center [justify-content:inherit] gap-[inherit]"

/**
 * A button: variant says how much it stands out, color what it means. Presses in slightly when clicked (not with
 * reduced motion). `loading` shows a spinner (and `loadingText`) in place of the label, the button keeping its width,
 * and ignores clicks, but keeps the button focusable (aria-busy and aria-disabled instead of disabled), so keyboard
 * users don't lose their place.
 */
function Button({
  className,
  variant,
  color,
  size,
  glow,
  asChild = false,
  loading = false,
  loadingText,
  children,
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "color"> &
  Omit<ButtonStyleProps, "className"> & {
    asChild?: boolean
    /** Shows a spinner in place of the label and ignores clicks, without moving focus. */
    loading?: boolean
    /** Beside the spinner while loading, e.g. "Saving…"; without it the spinner shows alone. Not with asChild. */
    loadingText?: React.ReactNode
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      {...props}
      className={buttonVariants({ variant, color, size, glow, className })}
      aria-busy={loading || undefined}
      aria-disabled={loading || props["aria-disabled"]}
      // preventDefault also stops a submit button from submitting its form.
      onClick={loading ? (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault() : onClick}
    >
      {/* asChild: Slot looks for Slottable among the direct children (not in a fragment), and can't wrap its child, so the
          spinner sits before it. */}
      {asChild && loading && <Loader2 data-spinner="" className={spin} aria-hidden />}
      {asChild ? (
        <Slot.Slottable>{children}</Slot.Slottable>
      ) : (
        // The label and the loading state share one grid cell, so the button is as wide as the wider of the two and never
        // jumps as it starts or stops loading; the label stays in place, hidden, while the spinner (and loadingText) show.
        // The cell fills the button (one 1fr column) and passes its justify on to the layers.
        <span className="grid w-full min-w-0 grid-cols-1 [justify-content:inherit] gap-[inherit]">
          <span className={cn(layer, loading && "invisible")}>{children}</span>
          {loading && (
            <span className={layer}>
              <Loader2 data-spinner="" className={spin} aria-hidden />
              {loadingText}
            </span>
          )}
        </span>
      )}
    </Comp>
  )
}

export { Button, buttonVariants, type ButtonVariant, type ButtonColor };

// ---- inlined from registry/dashral/lib/locale.ts ----
// The language and reading direction the components speak: their built-in words ("Search…", "Rows per page"), the
// locale numbers and dates are written in, and right to left (Arabic). Without a LocaleProvider they're English,
// left to right. Messages are plain strings with {placeholders}, or { one, other, … } plural forms, so a server
// layout can pass them.

export type PluralMessage = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
type Message = string | PluralMessage

export const defaultMessages = {
  close: "Close",
  cancel: "Cancel",
  continue: "Continue",
  navigation: "Navigation",
  openNavigation: "Open navigation",
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  done: "Done",
  dismiss: "Dismiss",
  loading: "Loading",
  remove: "Remove {name}",
  selected: "Selected",
  noResults: "No results found.",
  noMatches: "No matches",
  noData: "No data",
  search: "Search…",
  selectOption: "Select an option",
  selectOptions: "Select options",
  increase: "Increase",
  decrease: "Decrease",
  /** A stepper meeting its limit: "Max 50", "Min 1". */
  atMax: "Max {value}",
  atMin: "Min {value}",
  /** A button that runs only when held (said to screen readers after its label). */
  pressAndHold: "(press and hold)",
  resize: "Resize",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Couldn't copy",
  showPassword: "Show password",
  hidePassword: "Hide password",
  // Dates
  pickDate: "Pick a date",
  pickDateRange: "Pick a date range",
  pickTime: "Pick a time",
  typeTime: "Type a time",
  pickMonth: "Pick a month",
  pickYear: "Pick a year",
  previousYear: "Previous year",
  nextYear: "Next year",
  previousYears: "Earlier years",
  nextYears: "Later years",
  chooseYear: "Choose a year",
  shortcuts: "Shortcuts",
  today: "Today",
  yesterday: "Yesterday",
  last7Days: "Last 7 days",
  last30Days: "Last 30 days",
  thisMonth: "This month",
  lastMonth: "Last month",
  // Tags and files
  addTag: "Add a tag…",
  tags: "Tags",
  tagLimit: { one: "Up to {count} tag.", other: "Up to {count} tags." } as Message,
  chosenFiles: "Chosen files",
  dropFiles: "Drop files here or {browse}",
  dropFile: "Drop a file here or {browse}",
  browse: "browse",
  fileType: "{name}: this type of file isn't accepted.",
  fileSize: "{name} is larger than {size}.",
  fileLimit: { one: "{name}: up to {count} file.", other: "{name}: up to {count} files." } as Message,
  upToSize: "up to {size}",
  filesMax: { one: "{count} file max", other: "{count} files max" } as Message,
  images: "Images",
  videos: "Videos",
  audio: "Audio",
  textFiles: "Text files",
  // Cropping pictures
  cropArea: "Crop area",
  imageFailed: "Couldn't open this picture. Try another one.",
  cropFailed: "Couldn't crop this picture. Try again, or pick another one.",
  cropInstructions: "Drag the picture, or use the arrow keys, to move it. Press + or − to zoom.",
  zoom: "Zoom",
  zoomInImage: "Zoom in",
  zoomOutImage: "Zoom out",
  rotateImage: "Rotate 90°",
  cropPhoto: "Crop your photo",
  cropPhotoHint: "Move and zoom the photo until it sits right in the circle.",
  cropImage: "Crop the image",
  cropImageHint: "Move and zoom the image until it sits right in the square.",
  apply: "Apply",
  uploadPhoto: "Upload photo",
  changePhoto: "Change photo",
  removePhoto: "Remove photo",
  uploadImage: "Upload image",
  changeImage: "Change image",
  removeImage: "Remove image",
  // Pages
  pagination: "Pagination",
  previous: "Previous",
  next: "Next",
  previousPage: "Go to previous page",
  nextPage: "Go to next page",
  firstPage: "First page",
  lastPage: "Last page",
  page: "Page {page}",
  pageOf: "Page {page} of {total}",
  morePages: "More pages",
  // Carousel
  carousel: "Carousel",
  slideOf: "{index} of {total}",
  previousSlide: "Previous slide",
  nextSlide: "Next slide",
  goToSlide: "Go to slide {index}",
  pauseSlides: "Pause",
  playSlides: "Play",
  // Data table
  searchTable: "Search...",
  noRows: "No results.",
  tryAnother: "Try another search or clear the filters.",
  clearFilters: "Clear filters",
  clearFilter: "Clear filter",
  filters: "Filters",
  loadingMore: "Loading more…",
  loadMoreFailed: "Couldn't load more.",
  /** A virtual Data Table's footer: some of the rows (searched, filtered or still loading) out of all of them. */
  showingRowsOf: { one: "Showing {shown} of {count} row", other: "Showing {shown} of {count} rows" } as Message,
  rowsMore: { one: "{count} row · more as you scroll", other: "{count} rows · more as you scroll" } as Message,
  reset: "Reset",
  export: "Export",
  exportAll: "Export all matching rows",
  exportSelected: "Export {count} selected",
  columns: "Columns",
  toggleColumns: "Toggle columns",
  rowsPerPage: "Rows per page",
  rows: { one: "{count} row", other: "{count} rows" } as Message,
  rowsSelected: "{selected} of {total} selected",
  selectAllRows: "Select all rows on this page",
  selectRow: "Select row",
  // Command palette
  commandTitle: "Command palette",
  commandDescription: "Search for a command to run",
  commandPlaceholder: "Type a command or search…",
  // Charts
  less: "Less",
  more: "More",
  trend: "Trend from {from} to {to}",
  heatmapSummary: "{count} over {weeks} weeks to {date}",
  heatmapBusiest: "; the busiest day was {date} with {value}.",
  donutChart: "Donut chart",
  treemap: "Treemap",
  treemapLevels: "Treemap levels",
  all: "All",
  zoomIn: "{name}. Zoom in",
  candlestickChart: "Candlestick chart",
  areaChart: "Area chart",
  lineChart: "Line chart",
  barChart: "Bar chart",
  comboChart: "Combo chart",
  /** What a Tracker is, said after its name. */
  tracker: "tracker",
  funnelChart: "Funnel chart",
  /** Read out at a funnel step after the first. */
  funnelFrom: "{rate} of {from} carried on; {lost} dropped",
  // Sortable
  /** What a draggable item is, said after its name. */
  sortableItem: "sortable item",
  /** A sortable item's grip. */
  sortableReorder: "Reorder {name}",
  sortableInstructions: "To reorder, press Space or Enter to pick up. Use the arrow keys to move it, Space or Enter to drop it, Escape to cancel.",
  sortablePicked: "Picked up {name}, position {position} of {count}.",
  sortableOver: "{name} moved to position {position} of {count}.",
  sortableDropped: "{name} dropped at position {position} of {count}.",
  sortableCancelled: "Reordering cancelled. {name} is back at position {position}.",
  candle: "{date}: open {open}, high {high}, low {low}, close {close}",
  candleOpen: "O",
  candleHigh: "H",
  candleLow: "L",
  candleClose: "C",
  volume: "Vol",
  // AI
  message: "Message",
  askAnything: "Ask anything…",
  sendMessage: "Send message",
  stopGenerating: "Stop generating",
  attachFiles: "Attach files",
  attachments: "Attachments",
  dropToAttach: "Drop files to attach them",
  charactersLeft: { one: "{count} character left", other: "{count} characters left" } as Message,
  charactersOver: { one: "{count} character over the limit", other: "{count} characters over the limit" } as Message,
  you: "You",
  assistant: "Assistant",
  regenerate: "Regenerate",
  goodResponse: "Good response",
  badResponse: "Bad response",
  messageFailed: "Couldn't finish this answer.",
  tryAgain: "Try again",
  conversation: "Conversation",
  jumpToLatest: "Jump to latest",
  thinking: "Thinking…",
  thoughtFor: { one: "Thought for {count} second", other: "Thought for {count} seconds" } as Message,
  thoughtBriefly: "Thought for a moment",
  toolActivity: "Tool activity",
  toolPending: "Waiting",
  toolRunning: "Running",
  toolDone: "Done",
  toolFailed: "Failed",
  toolInput: "Input",
  toolOutput: "Output",
  toolStatus: "{name}: {status}",
  needsApproval: "Needs your approval",
  approve: "Approve",
  allowOnce: "Allow once",
  allowAlways: "Always allow",
  deny: "Deny",
  approved: "Approved",
  denied: "Denied",
  alwaysAllowed: "Always allowed",
  suggestions: "Suggestions",
  // Rating
  rating: "Rating",
  ratingStars: { one: "{count} star", other: "{count} stars" } as Message,
  ratingOf: "{value} out of {max}",
  // Colors
  pickColor: "Pick a color",
  colorArea: "Saturation and brightness",
  colorAreaValue: "Saturation {saturation}%, brightness {brightness}%",
  hue: "Hue",
  swatches: "Swatches",
  pickFromScreen: "Pick a color from the screen",
  // Phone numbers
  country: "Country",
  searchCountries: "Search countries…",
  // Lightbox
  imageViewer: "Image viewer",
  viewImage: "View {name}",
  imageOf: "{index} of {total}",
  previousImage: "Previous image",
  nextImage: "Next image",
  // Selection and forms
  selectAll: "Select all",
  selectedCount: { one: "{count} selected", other: "{count} selected" } as Message,
  selectionActions: "Actions for the selection",
  clearSelection: "Clear selection",
  time: "Time",
  // Passwords
  passwordStrength: "Password strength",
  passwordWeak: "Weak",
  passwordFair: "Fair",
  passwordGood: "Good",
  passwordStrong: "Strong",
  ruleLength: { one: "At least {count} character", other: "At least {count} characters" } as Message,
  ruleCase: "Upper and lower case letters",
  ruleNumber: "A number",
  ruleSymbol: "A symbol",
  ruleMet: "(met)",
  ruleNotMet: "(not met yet)",
  // Editing in place
  edit: "Edit",
  cantBeEmpty: "This can't be empty.",
  saveFailed: "Couldn't save. Try again.",
  // Time zones
  pickTimeZone: "Select a time zone",
  searchTimeZones: "Search time zones…",
  // JSON
  jsonKeys: { one: "{count} key", other: "{count} keys" } as Message,
  jsonItems: { one: "{count} item", other: "{count} items" } as Message,
  showMore: "Show {count} more",
  // Rich text
  formatting: "Formatting",
  textStyle: "Text style",
  paragraph: "Text",
  heading: "Heading {level}",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strikethrough: "Strikethrough",
  inlineCode: "Code",
  bulletList: "Bulleted list",
  numberedList: "Numbered list",
  quote: "Quote",
  undo: "Undo",
  redo: "Redo",
  link: "Link",
  addLink: "Add link",
  editLink: "Edit link",
  removeLink: "Remove link",
  invalidLink: "Enter a full link, such as example.com",
  characterCount: { one: "{count} character", other: "{count} characters" } as Message,
  // Product tour
  back: "Back",
  tourStep: "Step {index} of {total}",
}

export type LocaleMessages = typeof defaultMessages
export type MessageKey = keyof LocaleMessages

type LocaleContextValue = {
  /** BCP 47, e.g. "en-US", "id-ID", "ar". Numbers and dates are written in it. */
  locale: string
  dir: "ltr" | "rtl"
  messages: LocaleMessages
  /** For Calendar and the date pickers: a react-day-picker locale (month and day names, first day of the week). */
  dateLocale?: unknown
}

const LocaleContext = React.createContext<LocaleContextValue>({ locale: "en-US", dir: "ltr", messages: defaultMessages })

/**
 * Sets the language and direction for the components inside, and Radix's direction (menus, sliders and tabs follow
 * it with the keyboard). Pass only the messages you translate; the rest stay English.
 */
export function LocaleProvider({
  locale,
  dir = "ltr",
  messages,
  dateLocale,
  children,
}: {
  locale: string
  dir?: "ltr" | "rtl"
  messages?: Partial<LocaleMessages>
  dateLocale?: unknown
  children: React.ReactNode
}) {
  const value = React.useMemo(
    () => ({ locale, dir, messages: { ...defaultMessages, ...messages }, dateLocale }),
    [locale, dir, messages, dateLocale]
  )
  return React.createElement(LocaleContext.Provider, { value }, React.createElement(Direction.Provider, { dir }, children))
}

/** Fills {placeholders} (numbers written in the locale); a plural message picks its form by `count` with the locale's rules (Arabic has six). */
export function formatMessage(message: Message, values: Record<string, React.ReactNode> = {}, locale = "en-US"): string {
  const template =
    typeof message === "string"
      ? message
      : (message[new Intl.PluralRules(locale).select(Number(values.count ?? 0))] ?? message.other)
  // Numbers are written in the locale (1,175 · 1.175 · ١٬١٧٥ by its own rules).
  const number = new Intl.NumberFormat(locale)
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (!(key in values)) return match
    const value = values[key]
    return typeof value === "number" ? number.format(value) : String(value)
  })
}

/** The locale, direction and a translator for the components' words: t("pageOf", { page: 2, total: 7 }). */
export function useLocale() {
  const context = React.useContext(LocaleContext)
  const t = React.useCallback(
    (key: MessageKey, values?: Record<string, React.ReactNode>) => formatMessage(context.messages[key], values, context.locale),
    [context]
  )
  return { ...context, t }
}

// ---- inlined from registry/dashral/card.tsx ----
type CardVariant = "default" | "soft" | "shadow" | "inset" | "panel" | "bordered"

const variants: Record<CardVariant, string> = {
  // Flat: an edge, no shadow. Depth is the shadow variant's job.
  default: "border",
  // No edge or shadow: a tinted panel. The transparent border keeps the content where the other variants put it.
  soft: "border border-transparent bg-muted",
  // Shadows barely show on dark surfaces, so a faint ring keeps the edge visible.
  shadow: "border border-transparent shadow-lg ring-1 ring-black/5 dark:shadow-black/40 dark:ring-white/10",
  // A tinted frame: the header and footer sit on it, the content on a panel set in by 6px (see below).
  inset: "border bg-muted/60 dark:bg-muted/40",
  // The same frame, with the content on a panel flush with the card's edge wherever no header or footer sits (see below).
  panel: "border bg-muted/60 dark:bg-muted/40",
  // The old name, from before soft replaced its heavy 2px edge.
  bordered: "border border-transparent bg-muted",
}

type CardProps = Omit<React.ComponentProps<"div">, "title"> & {
  /**
   * default: an edge; soft: a tinted panel, no edge; shadow: lifted off the page; inset: the header on a tinted frame
   * and the content on a panel set into it; panel: the same, the panel flush with the card's sides (and its top or
   * bottom when nothing sits there), for a chart, a table or a list. ("bordered" is deprecated: it looks like soft.)
   */
  variant?: CardVariant
  title?: React.ReactNode
  description?: React.ReactNode
  /** Above the title, e.g. a badge or a category. */
  eyebrow?: React.ReactNode
  /** At the end of the header, e.g. a menu button. */
  action?: React.ReactNode
  /** An image (or anything) flush with the card's edge: on top, or at the start when horizontal. */
  media?: React.ReactNode
  /** horizontal puts the media beside the content from the sm breakpoint. */
  orientation?: "vertical" | "horizontal"
  /** Under the content, e.g. buttons. */
  footer?: React.ReactNode
  /** A line between the content and the footer. */
  footerDivider?: boolean
  /** none drops the padding around the content, for a layout of your own (an image filling the card). */
  padding?: "default" | "none"
  classNames?: {
    media?: string
    /** The column holding the header, content and footer: its padding and gap, e.g. "gap-3 py-5" for a tighter card. */
    section?: string
    header?: string
    eyebrow?: string
    title?: string
    description?: string
    action?: string
    body?: string
    footer?: string
  }
}

/**
 * A surface for related content, in one tag: a header (eyebrow, title, description, action), the content as children,
 * and a footer. media puts an image flush with the edge, on top or beside.
 */
function Card({
  variant = "default",
  title,
  description,
  eyebrow,
  action,
  media,
  orientation = "vertical",
  footer,
  footerDivider = false,
  padding = "default",
  className,
  classNames,
  children,
  ...props
}: CardProps) {
  const header = title || description || eyebrow || action
  const padded = padding === "default"
  // inset and panel share the frame: the header and footer on the tint, the content on a panel.
  const framed = variant === "inset" || variant === "panel"
  const flush = variant === "panel"

  return (
    <div
      data-slot="card"
      data-variant={variant}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl bg-card text-card-foreground",
        orientation === "horizontal" && "sm:flex-row",
        variants[variant],
        className
      )}
      {...props}
    >
      {media && (
        <div
          data-slot="card-media"
          className={cn(
            "shrink-0 [&>img]:w-full [&>img]:object-cover",
            orientation === "horizontal" && "sm:w-56 sm:[&>img]:h-full",
            classNames?.media
          )}
        >
          {media}
        </div>
      )}
      <div
        data-slot="card-section"
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          // A footer under a line sits close to it: 12px above and below its actions, like a toolbar.
          padded && !framed && (footer && footerDivider ? "gap-6 pt-6 pb-3" : "gap-6 py-6"),
          classNames?.section
        )}
      >
        {header && (
          <div
            data-slot="card-header"
            className={cn("grid items-start gap-1.5", padded && (framed ? "px-4 py-3" : "px-6"), framed && action && "items-center", action && "grid-cols-[1fr_auto]", classNames?.header)}
          >
            <div className="grid min-w-0 gap-1.5">
              {eyebrow && <div className={cn("flex", classNames?.eyebrow)}>{eyebrow}</div>}
              {title && (
                <div data-slot="card-title" className={cn("font-heading leading-none font-medium tracking-[-0.01em]", classNames?.title)}>
                  {title}
                </div>
              )}
              {description && (
                <div data-slot="card-description" className={cn("text-sm text-muted-foreground", classNames?.description)}>
                  {description}
                </div>
              )}
            </div>
            {action && <div className={cn("self-start", classNames?.action)}>{action}</div>}
          </div>
        )}
        {children !== undefined && children !== null && children !== false && (
          <div
            data-slot="card-content"
            className={cn(
              "min-w-0 flex-1",
              // inset: a borderless panel 4px in from the frame's sides (and top or bottom when nothing sits there), its
              // corners following the frame's (its radius less 1px border + 3px).
              variant === "inset" && ["mx-[3px] overflow-hidden rounded-[max(0px,calc(var(--radius-xl)-4px))] bg-card text-card-foreground shadow-xs", !header && "mt-[3px]", !footer && "mb-[3px]"],
              // panel: on the frame's own edge (-1px), so the two borders are one line, with the frame's corners.
              flush && ["-mx-px overflow-hidden rounded-xl border bg-card text-card-foreground", !header && "-mt-px", !footer && "-mb-px"],
              framed ? padded && "p-4" : padded && "px-6",
              classNames?.body
            )}
          >
            {children}
          </div>
        )}
        {footer && (
          <div
            data-slot="card-footer"
            className={cn("flex items-center gap-2", padded && (framed ? "px-4 py-3" : "px-6"), footerDivider && !framed && "border-t border-divider pt-3", classNames?.footer)}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export { Card, type CardProps, type CardVariant };

// ---- inlined from registry/dashral/metric-card.tsx ----
type MetricCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  /** null when there's nothing to show yet: the card reads "—". */
  value: number | null
  /** How the value is written, e.g. `{ style: "currency", currency: "USD" }` or `{ style: "percent" }`. */
  formatOptions?: Intl.NumberFormatOptions
  /** Writes the value yourself, for what Intl can't (durations like "2m 05s"). Overrides formatOptions; client only. */
  formatValue?: (value: number) => string
  /** BCP 47 locale, e.g. "id-ID". */
  locale?: string
  /** Change in percent against the comparison period, e.g. 12.5 or -3. */
  change?: number | null
  /** After the change's number: "%" by default, " pts" for a change in a rate. */
  changeUnit?: string
  /** What the change compares with, e.g. "vs last month". */
  changeLabel?: React.ReactNode
  /** For metrics where down is good (churn, costs, response time): a fall shows in green. */
  invert?: boolean
  icon?: React.ReactNode
  /** Under the numbers, e.g. a Sparkline. */
  children?: React.ReactNode
  /**
   * Count up from zero when the card first shows (a dashboard's opening). By default only later changes count.
   * The server renders the final value, so it's there without JavaScript.
   */
  countOnMount?: boolean
}

/** One number that matters, with its change against a past period. Put a Sparkline in it for the trend. */
function MetricCard({
  label,
  value,
  formatOptions,
  formatValue,
  locale: localeProp,
  change,
  changeUnit = "%",
  changeLabel,
  invert = false,
  icon,
  children,
  countOnMount = false,
  className,
  ...props
}: MetricCardProps) {
  const { locale: contextLocale } = useLocale()
  const locale = localeProp ?? contextLocale
  const shown = useCountTo(value ?? 0, countOnMount && value !== null)
  const intl = React.useMemo(() => new Intl.NumberFormat(locale, formatOptions), [locale, formatOptions])
  const format = formatValue ?? intl.format
  const up = (change ?? 0) >= 0
  const good = invert ? !up : up
  const Arrow = up ? ArrowUpRight : ArrowDownRight

  return (
    // A Card underneath, so it looks and follows themes (and the dashboard's card style setting) like every other card.
    <Card data-metric-card="" padding="none" className={cn("p-5", className)} classNames={{ body: "flex flex-col gap-3" }} {...props}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon && (
          <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/12 text-primary-text [&_svg:not([class*='size-'])]:size-4">
            {icon}
          </span>
        )}
      </div>
      <div>
        {/* The live number is for sight; screen readers get the final value once. */}
        <p className="text-2xl font-semibold tracking-tight tabular-nums">
          {value === null ? (
            "—"
          ) : (
            <>
              <span aria-hidden>{format(shown)}</span>
              <span className="sr-only">{format(value)}</span>
            </>
          )}
        </p>
        {(change !== undefined && change !== null) || changeLabel ? (
          <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            {change !== undefined && change !== null && (
              <span className={cn("inline-flex items-center gap-0.5 font-medium", good ? "text-success-text" : "text-destructive-text")}>
                <Arrow className="size-3.5" aria-hidden />
                <span className="sr-only">{up ? "Up" : "Down"} </span>
                {/* Sign, number and unit read left to right in every language: "+8.5%", never "8.5%+" in Arabic. */}
                <span dir="ltr">
                  {up ? "+" : "−"}
                  {Math.abs(change).toLocaleString(locale, { maximumFractionDigits: 1 })}
                  {changeUnit}
                </span>
              </span>
            )}
            {changeLabel}
          </p>
        ) : null}
      </div>
      {children}
    </Card>
  )
}

export { MetricCard };

// ---- inlined from registry/dashral/field.tsx ----
type FieldContextValue = {
  id: string
  labelId?: string
  descriptionId?: string
  errorId?: string
  invalid: boolean
  disabled?: boolean
  required?: boolean
}

const FieldContext = React.createContext<FieldContextValue | null>(null)

/** The label every field uses. Reach for it only when building a control of your own; it dims with a disabled field. */
function FieldLabel({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="field-label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

/** What a form control takes to become a field: a label above it, a hint and an error message under it. */
type FieldOwnProps = {
  label?: React.ReactNode
  /** A hint under the control. */
  description?: React.ReactNode
  /** true shows the error style; a message also shows under the control. */
  error?: boolean | React.ReactNode
  /** At the end of the label's row, e.g. a "Forgot password?" link. */
  labelAction?: React.ReactNode
  /** Marks the label with an asterisk. */
  withAsterisk?: boolean
}

/** What a checkbox, switch or radio takes: a label and hint beside it. */
type ChoiceOwnProps = Pick<FieldOwnProps, "label" | "description" | "error">

/**
 * Draws a field's description and error in place of the field's own (the motion editions' animated ones). The ids are
 * the ones the control's aria-describedby already points at; error is the message, or null when there's none.
 */
type FieldMessages = (parts: {
  description?: React.ReactNode
  descriptionId?: string
  error: React.ReactNode | null
  errorId?: string
  /** Under a control (a field) or beside one (a checkbox's or switch's label column): how it's spaced. */
  layout: "field" | "choice"
  classNames?: FieldClassNames
}) => React.ReactNode

type FieldClassNames = {
  root?: string
  label?: string
  description?: string
  error?: string
}

type FieldProps = Omit<React.ComponentProps<"div">, "id"> &
  FieldOwnProps & {
    /** The control's id. Generated when left out. */
    id?: string
    /** Makes the control required. */
    required?: boolean
    disabled?: boolean
    /** The control is a group (radios, checkboxes): the label names it through aria-labelledby, not htmlFor. */
    group?: boolean
    classNames?: Omit<FieldClassNames, "root">
    /** Draws the description and error in place of the field's own; see FieldMessages. */
    renderMessages?: FieldMessages
  }

/** The error's message, or null when it's only a flag (true) or nothing at all. */
const errorMessage = (error: FieldOwnProps["error"]) => (error && typeof error !== "boolean" ? error : null)

/**
 * A label, a hint and an error around any form control. The control inside picks up its id, aria-describedby,
 * aria-invalid, disabled and required, so they never have to be wired by hand.
 */
function Field({ id, label, description, error, labelAction, required, withAsterisk, disabled, group, className, classNames, renderMessages, children, ...props }: FieldProps) {
  const generatedId = React.useId()
  const controlId = id ?? generatedId
  const message = errorMessage(error)
  const descriptionId = description ? `${controlId}-description` : undefined
  const errorId = message ? `${controlId}-error` : undefined
  const labelId = label && group ? `${controlId}-label` : undefined
  const invalid = Boolean(error)
  const labelElement = label && (
    <FieldLabel id={labelId} htmlFor={group ? undefined : controlId} className={classNames?.label}>
      {label}
      {withAsterisk && (
        <span aria-hidden className="-ms-1 text-destructive-text">
          *
        </span>
      )}
    </FieldLabel>
  )

  return (
    <FieldContext value={{ id: controlId, labelId, descriptionId, errorId, invalid, disabled, required }}>
      <div
        data-slot="field"
        data-disabled={disabled ? "true" : undefined}
        data-invalid={invalid || undefined}
        className={cn("group grid min-w-0 content-start gap-2", group && "gap-3", className)}
        {...props}
      >
        {labelElement && labelAction ? (
          <div className="flex items-center justify-between gap-2">
            {labelElement}
            <span data-slot="field-label-action" className="text-xs text-muted-foreground">
              {labelAction}
            </span>
          </div>
        ) : (
          labelElement
        )}
        {children}
        {renderMessages ? (
          renderMessages({ description, descriptionId, error: message, errorId, layout: "field", classNames })
        ) : (
          <Messages description={description} descriptionId={descriptionId} message={message} errorId={errorId} classNames={classNames} />
        )}
      </div>
    </FieldContext>
  )
}

type FieldControlProps = {
  id?: string
  disabled?: boolean
  required?: boolean
  "aria-describedby"?: string
  "aria-labelledby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

/** Fills in a control's id and aria attributes from the Field around it. What the control sets itself wins. */
function useFieldControl<P extends FieldControlProps>(props: P): P {
  const field = React.useContext(FieldContext)
  if (!field) return props
  const describedBy = joinIds(props["aria-describedby"], field.descriptionId, field.errorId)
  return {
    ...props,
    id: props.id ?? field.id,
    disabled: props.disabled ?? field.disabled,
    required: props.required ?? field.required,
    "aria-describedby": describedBy,
    "aria-labelledby": props["aria-labelledby"] ?? field.labelId,
    "aria-invalid": props["aria-invalid"] ?? (field.invalid || undefined),
  }
}

const errorClasses = "text-xs text-destructive-text"
const descriptionClasses = "text-xs text-muted-foreground"

type Kind = "description" | "error"
/** A message on its way out. `swap`: the other one arrives in its place, so it fades out right there, over it. */
type Leaving = { key: number; kind: Kind; content: React.ReactNode; height: number; swap: boolean }

/**
 * A field's hint and error, as they come and go. An error fades in as it appears; a hint that comes back fades in too.
 * One that goes stays a moment: where the other takes its place (a hint the error replaces, the hint back once the
 * error is fixed) the two cross in that one line, so the field keeps its height; where nothing does, it fades out as
 * its line closes, gap above it included, so what's under the field slides up instead of jumping. Only appearing and leaving move: a
 * hint whose words change (a count, say) changes in place. Nothing moves on the first render, nor with reduced motion.
 */
function Messages({
  description,
  descriptionId,
  message,
  errorId,
  classNames,
}: {
  description?: React.ReactNode
  descriptionId?: string
  message: React.ReactNode | null
  errorId?: string
  classNames?: { description?: string; error?: string }
}) {
  const [leaving, setLeaving] = React.useState<Leaving[]>([])
  // Which of the two appeared after the first render, and fade in: one that was there from the start never moves.
  const [fresh, setFresh] = React.useState<Record<Kind, boolean>>({ description: false, error: false })
  const descriptionRef = React.useRef<HTMLParagraphElement>(null)
  const errorRef = React.useRef<HTMLParagraphElement>(null)
  // What was shown, and how tall, at the last render: what a message that goes leaves behind.
  const last = React.useRef<{ description?: React.ReactNode; message: React.ReactNode | null; heights: Record<Kind, number> }>({ description, message, heights: { description: 0, error: 0 } })
  const nextKey = React.useRef(0)

  React.useLayoutEffect(() => {
    const before = last.current
    const shown: Record<Kind, boolean> = { description: Boolean(description), error: Boolean(message) }
    const was: Record<Kind, boolean> = { description: Boolean(before.description), error: Boolean(before.message) }
    last.current = {
      description,
      message,
      heights: {
        description: descriptionRef.current?.offsetHeight ?? before.heights.description,
        error: errorRef.current?.offsetHeight ?? before.heights.error,
      },
    }
    if (shown.description !== was.description || shown.error !== was.error) {
      setFresh((now) => ({ description: shown.description && (now.description || !was.description), error: shown.error && (now.error || !was.error) }))
    }
    const gone: Leaving[] = []
    const arrived = (kind: Kind) => shown[kind] && !was[kind]
    if (was.description && !shown.description) gone.push({ key: nextKey.current++, kind: "description", content: before.description, height: before.heights.description, swap: arrived("error") })
    if (was.error && !shown.error) gone.push({ key: nextKey.current++, kind: "error", content: before.message, height: before.heights.error, swap: arrived("description") })
    if (!gone.length || reducedMotion()) return
    setLeaving((all) => [...all, ...gone])
    const keys = new Set(gone.map((item) => item.key))
    window.setTimeout(() => setLeaving((all) => all.filter((item) => !keys.has(item.key))), cssDuration("--duration-fast", 160) + 60)
  }, [description, message])

  // A message that goes: its words fade out while its line closes to nothing. The grid's gap above it can't shrink
  // (a grid track never goes below zero, so a negative margin on the line does nothing), so the part above it (the hint,
  // or the control) gives up that gap instead, its bottom margin easing to minus the gap meanwhile: at the end the
  // field is exactly as tall as without the line, and nothing jumps when it's gone.
  const closeGap = (line: HTMLDivElement | null) => {
    const above = line?.previousElementSibling as HTMLElement | null
    if (!line || !above) return
    const gap = parseFloat(getComputedStyle(line.parentElement!).rowGap) || 0
    const easing = getComputedStyle(line).getPropertyValue("--ease-exit").trim() || "ease-in"
    const lift = above.animate([{ marginBottom: "0px" }, { marginBottom: `${-gap}px` }], { duration: cssDuration("--duration-fast", 160), easing, fill: "forwards" })
    return () => lift.cancel()
  }
  const gone = (kind: Kind) =>
    leaving
      .filter((item) => item.kind === kind && !item.swap)
      .map((item) => (
        <div
          key={item.key}
          ref={closeGap}
          aria-hidden
          style={{ "--radix-collapsible-content-height": `${item.height}px` } as React.CSSProperties}
          className="pointer-events-none animate-collapsible-up overflow-hidden duration-(--duration-fast) ease-exit fill-mode-forwards"
        >
          <p
            className={cn(
              kind === "error" ? errorClasses : descriptionClasses,
              "animate-out duration-(--duration-fast) ease-exit fade-out-0 fill-mode-forwards",
              kind === "error" ? classNames?.error : classNames?.description
            )}
          >
            {item.content}
          </p>
        </div>
      ))

  // A shown message sits in a grid of one cell, where the one it replaces fades out over it while it arrives (the
  // cell is the taller of the two meanwhile). The cell is always there, so letting the other go never redraws it.
  const crossing = (kind: Kind, el: React.ReactElement) => {
    const replaced = leaving.filter((item) => item.swap && item.kind !== kind)
    return (
      <div data-slot={`field-${kind}-cell`} className="grid *:col-start-1 *:row-start-1">
        {el}
        {replaced.map((item) => (
          <p
            key={item.key}
            aria-hidden
            className={cn(
              item.kind === "error" ? errorClasses : descriptionClasses,
              "pointer-events-none animate-out duration-(--duration-fast) ease-exit fade-out-0 fill-mode-forwards",
              item.kind === "error" ? classNames?.error : classNames?.description
            )}
          >
            {item.content}
          </p>
        ))}
      </div>
    )
  }

  const descriptionEl = description && (
    <p
      ref={descriptionRef}
      id={descriptionId}
      data-slot="field-description"
      className={cn(descriptionClasses, fresh.description && "animate-in duration-(--duration-standard) ease-enter fade-in-0", classNames?.description)}
    >
      {description}
    </p>
  )
  const errorEl = message && (
    <p
      ref={errorRef}
      id={errorId}
      data-slot="field-error"
      className={cn(
        errorClasses,
        fresh.error && "animate-in duration-(--duration-standard) ease-enter fade-in-0 slide-in-from-top-1 motion-reduce:slide-in-from-top-0",
        classNames?.error
      )}
    >
      {message}
    </p>
  )

  return (
    <>
      {descriptionEl ? crossing("description", descriptionEl) : gone("description")}
      {errorEl ? crossing("error", errorEl) : gone("error")}
    </>
  )
}

/** An error message under a control; it fades in as it appears. */
function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-error"
      className={cn(
        "animate-in text-xs text-destructive-text duration-(--duration-standard) ease-enter fade-in-0 slide-in-from-top-1 motion-reduce:slide-in-from-top-0",
        className
      )}
      {...props}
    />
  )
}

/** Joins ids for aria-describedby, leaving out the missing ones. */
const joinIds = (...ids: (string | undefined)[]) => ids.filter(Boolean).join(" ") || undefined

/** Whether a control was given anything that needs a Field around it. */
const needsField = ({ label, description, error }: FieldOwnProps) => Boolean(label || description || errorMessage(error))

type FieldWrapperProps = FieldOwnProps &
  Pick<FieldProps, "id" | "required" | "disabled" | "group" | "renderMessages"> & {
    classNames?: FieldClassNames
    children: React.ReactNode
  }

/** Puts a control in a Field when it was given a label, description or error message; otherwise leaves it bare. */
function FieldWrapper({ classNames, children, ...field }: FieldWrapperProps) {
  if (!needsField(field)) return children
  return (
    <Field {...field} className={classNames?.root} classNames={classNames}>
      {children}
    </Field>
  )
}

type SplittableProps = FieldOwnProps & {
  id?: string
  required?: boolean
  disabled?: boolean
  classNames?: FieldClassNames
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

/**
 * Splits a control's props in two: what its FieldWrapper takes, and what the control itself takes. The control keeps
 * its id, required, disabled and classNames, and is marked invalid when there's an error.
 */
function splitFieldProps<P extends SplittableProps>(props: P) {
  const { label, description, error, labelAction, withAsterisk, ...control } = props
  const field = {
    label,
    description,
    error,
    labelAction,
    withAsterisk,
    id: props.id,
    required: props.required,
    disabled: props.disabled,
    classNames: props.classNames,
  }
  return [field, { ...control, "aria-invalid": props["aria-invalid"] ?? (error ? true : undefined) }] as const
}

type ChoiceControlProps = {
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: true
}

type ChoiceFieldProps = ChoiceOwnProps & {
  id?: string
  disabled?: boolean
  /** The label's line height, so its first line sits level with the control: "leading-4" for a 16px control. */
  leading: string
  /** "start" puts the label first and the control at the far end, as in a settings row. */
  labelPosition?: "start" | "end"
  classNames?: FieldClassNames
  /** Renders the control with the id and aria attributes it needs. */
  children: (control: ChoiceControlProps) => React.ReactNode
  /** Draws the description and error in place of the field's own; see FieldMessages. */
  renderMessages?: FieldMessages
}

/**
 * A label and hint beside a small control: a checkbox, a switch or a radio. Clicking the label works the control.
 * With neither, it's only the control.
 */
function ChoiceField({ id, label, description, error, disabled, leading, labelPosition = "end", classNames, children, renderMessages }: ChoiceFieldProps) {
  const generatedId = React.useId()
  const controlId = id ?? generatedId
  const message = errorMessage(error)
  const invalid = error ? (true as const) : undefined

  if (!label && !description && !message) return children({ id, "aria-invalid": invalid })

  const descriptionId = description ? `${controlId}-description` : undefined
  const errorId = message ? `${controlId}-error` : undefined

  return (
    <div
      data-slot="choice-field"
      data-disabled={disabled ? "true" : undefined}
      className={cn(
        "group flex min-w-0 items-start gap-2.5",
        labelPosition === "start" && "flex-row-reverse justify-between gap-4",
        classNames?.root
      )}
    >
      {children({ id: controlId, "aria-describedby": joinIds(descriptionId, errorId), "aria-invalid": invalid })}
      <div className="grid min-w-0 gap-1">
        {label && (
          <FieldLabel
            htmlFor={controlId}
            className={cn(leading, description ? "font-medium" : "font-normal", classNames?.label)}
          >
            {label}
          </FieldLabel>
        )}
        {renderMessages ? (
          renderMessages({ description, descriptionId, error: message, errorId, layout: "choice", classNames })
        ) : (
          <Messages description={description} descriptionId={descriptionId} message={message} errorId={errorId} classNames={classNames} />
        )}
      </div>
    </div>
  )
}

export { Field, FieldLabel, FieldError, FieldWrapper, ChoiceField, useFieldControl, needsField, joinIds, splitFieldProps, type FieldOwnProps, type ChoiceOwnProps, type FieldControlProps, type FieldClassNames, type FieldMessages };

// ---- inlined from registry/dashral/segmented-control.tsx ----
type SegmentedControlOption =
  | string
  | { value: string; label?: React.ReactNode; icon?: React.ReactNode; disabled?: boolean; "aria-label"?: string }

type SegmentedControlProps = Omit<React.ComponentProps<typeof RadioGroupPrimitive.Root>, "children" | "orientation"> &
  FieldOwnProps & {
    /** The segments: strings, or { value, label, icon, disabled }. An icon-only segment needs an aria-label. */
    options: SegmentedControlOption[]
    classNames?: FieldClassNames & { group?: string; item?: string }
  }

/**
 * A row of mutually exclusive options, like a view switcher (Day / Week / Month). Behaves as a radio group: Tab moves
 * into it, the arrow keys move and select. The highlight slides to the picked option (it just appears with reduced
 * motion). For switching between panels of content, use Tabs.
 */
function SegmentedControl(props: SegmentedControlProps) {
  const [field, control] = splitFieldProps(props)
  return (
    <FieldWrapper {...field} group>
      <SegmentedControlGroup {...control} />
    </FieldWrapper>
  )
}

function SegmentedControlGroup({ options, className, classNames, ...rest }: Omit<SegmentedControlProps, keyof FieldOwnProps>) {
  const props = useFieldControl(rest)
  const ref = React.useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = React.useState<{ left: number; width: number } | null>(null)

  // Measure the checked item so the thumb can slide to it; again whenever the control resizes.
  React.useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const measure = () => {
      const item = root.querySelector<HTMLElement>("[data-slot=segmented-control-item][data-state=checked]")
      setThumb(item ? { left: item.offsetLeft, width: item.offsetWidth } : null)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    const mutations = new MutationObserver(measure)
    mutations.observe(root, { attributes: true, subtree: true, attributeFilter: ["data-state"] })
    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [])

  return (
    <RadioGroupPrimitive.Root
      ref={ref}
      data-slot="segmented-control"
      data-measured={thumb ? "" : undefined}
      orientation="horizontal"
      className={cn("relative inline-flex h-9 w-fit items-center rounded-lg bg-muted p-1 text-muted-foreground", className, classNames?.group)}
      {...props}
    >
      {thumb && (
        <span
          aria-hidden
          className="absolute inset-y-1 left-0 rounded-md bg-background shadow-sm transition-[translate,width] duration-(--duration-considered) ease-standard motion-reduce:transition-none dark:bg-input/60"
          style={{ translate: `${thumb.left}px 0`, width: thumb.width }}
        />
      )}
      {options.map((option) => {
        const { value, label, icon, disabled, "aria-label": ariaLabel } =
          typeof option === "string" ? { value: option, label: option } : option
        return (
          <SegmentedControlItem key={value} value={value} disabled={disabled} aria-label={ariaLabel} className={classNames?.item}>
            {icon}
            {label}
          </SegmentedControlItem>
        )
      })}
    </RadioGroupPrimitive.Root>
  )
}

function SegmentedControlItem({ className, children, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="segmented-control-item"
      className={cn(
        "relative z-10 inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none",
        "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=checked]:text-foreground",
        // Until the sliding thumb is measured (server render, no JavaScript yet), the checked item draws its own.
        "not-in-data-measured:data-[state=checked]:bg-background not-in-data-measured:data-[state=checked]:shadow-sm dark:not-in-data-measured:data-[state=checked]:bg-input/60",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitive.Item>
  )
}

export { SegmentedControl, type SegmentedControlProps, type SegmentedControlOption };

// ---- inlined from registry/dashral/sparkline.tsx ----
type SparklineProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The values, oldest first. */
  data: number[]
  /** A line, a line with a soft fill under it, or bars. */
  variant?: "line" | "area" | "bar"
  /** Mark the latest value with a dot (line and area). */
  showLast?: boolean
  /** Lowest and highest values of the scale; by default the data's own. Set min={0} to start the scale at zero. */
  min?: number
  max?: number
  /** What the trend shows, read by screen readers, e.g. "Revenue, last 30 days: rising from $1.2K to $2.4K". */
  "aria-label"?: string
}

const W = 100
const H = 100

/**
 * A tiny chart without axes, for a trend next to a number (in a MetricCard, a table cell). It fills its box: size it
 * with className ("h-8 w-24"), color it with a text color ("text-success"). Draws itself in when it first shows.
 */
function Sparkline({ data, variant = "line", showLast = false, min, max, className, "aria-label": ariaLabel, ...props }: SparklineProps) {
  const { t } = useLocale()
  const [drawn, setDrawn] = React.useState(false)
  React.useEffect(() => setDrawn(true), [])

  const low = min ?? Math.min(...data)
  const high = max ?? Math.max(...data)
  const span = high - low || 1
  const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * W : W / 2)
  const y = (v: number) => H - ((v - low) / span) * H
  const label = ariaLabel ?? (data.length ? t("trend", { from: data[0], to: data.at(-1) }) : t("noData"))

  const line = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" ")
  const last = data.length ? { left: (x(data.length - 1) / W) * 100, top: (y(data.at(-1)!) / H) * 100 } : null

  return (
    <div data-slot="sparkline" role="img" aria-label={label} className={cn("relative h-8 w-full text-primary", className)} {...props}>
      {/* Lines and areas are revealed left to right (a clip that opens), which works however the chart is stretched. */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={cn(
          "size-full overflow-visible",
          variant !== "bar" && "transition-[clip-path] duration-(--duration-considered) ease-enter motion-reduce:transition-none"
        )}
        style={variant !== "bar" ? { clipPath: drawn ? "inset(-4px -4px -4px -4px)" : "inset(-4px 100% -4px -4px)" } : undefined}
        aria-hidden
      >
        {variant === "bar"
          ? data.map((v, i) => {
              const width = W / data.length
              const base = y(Math.max(low, Math.min(0, high)))
              const top = y(v)
              return (
                <rect
                  key={i}
                  x={i * width + width * 0.15}
                  width={width * 0.7}
                  y={Math.min(top, base)}
                  height={Math.max(Math.abs(base - top), 1)}
                  rx={1}
                  fill="currentColor"
                  className="origin-bottom transition-transform duration-(--duration-considered) ease-spring motion-reduce:transition-none"
                  style={{ transform: drawn ? undefined : "scaleY(0)", transformBox: "fill-box", transitionDelay: `${i * 15}ms` }}
                />
              )
            })
          : data.length > 1 && (
              <>
                {variant === "area" && (
                  <path d={`${line} L${W},${H} L0,${H} Z`} fill="currentColor" opacity={0.14} />
                )}
                <path
                  d={line}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </>
            )}
      </svg>
      {/* The dot is HTML, so it stays round however the chart is stretched. */}
      {showLast && last && variant !== "bar" && (
        <span
          aria-hidden
          className="absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-card transition-[opacity,scale] delay-(--duration-considered) duration-(--duration-standard) ease-spring motion-reduce:delay-0 motion-reduce:transition-none"
          // It pops in once the line has reached it.
          style={{ left: `${last.left}%`, top: `${last.top}%`, opacity: drawn ? 1 : 0, scale: drawn ? "1" : "0.4" }}
        />
      )}
    </div>
  )
}

export { Sparkline };

/** A button: a link with href, or your handler with onClick. */
export type BlockAction = { label: string; href?: string; onClick?: () => void }
/** One period the preview can switch to: its figures, their trends and the top pages. */
export type HeroPeriod = {
  value: string
  label: string
  revenue: number
  revenueChange: number
  users: number
  usersChange: number
  trend: number[]
  usersTrend: number[]
  pages: { label: string; value: number }[]
}

const samplePeriods: HeroPeriod[] = [
  {
    value: "week",
    label: "7 days",
    revenue: 12840,
    revenueChange: 8.2,
    users: 1204,
    usersChange: 3.1,
    trend: [12, 14, 13, 17, 16, 19, 22],
    usersTrend: [150, 162, 158, 171, 168, 180, 189],
    pages: [
      { label: "/pricing", value: 3120 },
      { label: "/", value: 2650 },
      { label: "/docs/start", value: 1480 },
    ],
  },
  {
    value: "month",
    label: "30 days",
    revenue: 48290,
    revenueChange: 12.5,
    users: 4810,
    usersChange: 6.4,
    trend: [31, 34, 33, 38, 36, 41, 40, 44, 43, 47, 46, 52],
    usersTrend: [320, 338, 352, 349, 371, 380, 395, 402, 398, 415, 428, 441],
    pages: [
      { label: "/", value: 11800 },
      { label: "/pricing", value: 9420 },
      { label: "/blog/launch", value: 5210 },
    ],
  },
]

/**
 * A split hero: the promise, three reasons and the actions on one side; on the other, the product itself — a small
 * live dashboard in a browser frame, where switching the period moves every number. Stacks on phones. Every part
 * comes from props, the preview's numbers too.
 */
export function HeroSplit({
  eyebrow = "Analytics for product teams",
  title = "Know what’s working, the day it starts working",
  description = "Connect your store and your app once. Acme keeps every chart current, so Monday’s meeting starts with answers.",
  points = ["Live numbers, no spreadsheets", "Sign-in, roles and an audit log", "Self-host it or let us run it"],
  primary = { label: "Start free trial", href: "#" },
  secondary = { label: "Talk to sales", href: "#" },
  address = "app.acme.com/overview",
  periods = samplePeriods,
  defaultPeriod = "month",
  currency = "USD",
}: {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  points?: string[]
  primary?: BlockAction
  /** The second button; null hides it. */
  secondary?: BlockAction | null
  /** The preview's address bar. */
  address?: string
  periods?: HeroPeriod[]
  defaultPeriod?: string
  currency?: string
}) {
  const [period, setPeriod] = useState(defaultPeriod)
  const data = periods.find((p) => p.value === period) ?? periods[0]!

  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div aria-hidden className="absolute top-0 right-0 -z-10 size-[40rem] translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/10 blur-3xl" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          {eyebrow && (
            <p className={cn(enterMotion, "text-sm font-medium text-primary-text")} style={stagger(0, 80)}>
              {eyebrow}
            </p>
          )}
          <h1 className={cn(enterMotion, "mt-3 text-4xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance sm:text-5xl")} style={stagger(1, 80)}>
            {title}
          </h1>
          {description && (
            <p className={cn(enterMotion, "mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg")} style={stagger(2, 80)}>
              {description}
            </p>
          )}
          <ul className={cn(enterMotion, "mt-7 space-y-3 empty:hidden")} style={stagger(3, 80)}>
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success-text">
                  <Check className="size-3" aria-hidden />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <div className={cn(enterMotion, "mt-9 flex flex-wrap gap-3")} style={stagger(4, 80)}>
            <Action action={primary}>
              {primary.label} <ArrowRight aria-hidden />
            </Action>
            {secondary && (
              <Action action={secondary} variant="ghost">
                {secondary.label}
              </Action>
            )}
          </div>
        </div>

        {/* The product, live: a browser frame with real components inside. */}
        <div className={cn(enterMotion, "min-w-0")} style={stagger(2, 80)}>
          <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_24px_80px_-24px_rgb(0_0_0/0.25)] dark:shadow-[0_24px_80px_-24px_rgb(0_0_0/0.8)]">
            <div aria-hidden className="flex h-10 items-center gap-1.5 border-b px-4">
              <span className="size-2.5 rounded-full bg-muted-foreground/25" />
              <span className="size-2.5 rounded-full bg-muted-foreground/25" />
              <span className="size-2.5 rounded-full bg-muted-foreground/25" />
              <span className="mx-auto rounded-md bg-muted px-3 py-0.5 text-xs text-muted-foreground">{address}</span>
            </div>
            <div className="space-y-4 bg-muted/30 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium">Overview</p>
                {periods.length > 1 && (
                  <SegmentedControl aria-label="Period" value={data.value} onValueChange={setPeriod} options={periods.map(({ value, label }) => ({ value, label }))} />
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <MetricCard
                  label="Revenue"
                  value={data.revenue}
                  formatOptions={{ style: "currency", currency, maximumFractionDigits: 0 }}
                  change={data.revenueChange}
                  changeLabel="vs last period"
                  icon={<DollarSign />}
                >
                  <Sparkline key={period} data={data.trend} variant="area" className="h-9 text-primary" aria-label="Revenue trend: rising" />
                </MetricCard>
                <MetricCard label="Active users" value={data.users} change={data.usersChange} changeLabel="vs last period" icon={<Users />}>
                  <Sparkline key={period} data={data.usersTrend} variant="bar" min={0} className="h-9 text-primary" aria-label="Active users trend: rising" />
                </MetricCard>
              </div>
              <div className="rounded-xl border bg-card p-4">
                <p className="mb-3 text-sm font-medium">Top pages</p>
                <BarList items={data.pages} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** A large button that follows its action: a link, or a handler. */
function Action({ action, variant, className, children }: { action: BlockAction; variant?: "outline" | "ghost"; className?: string; children: React.ReactNode }) {
  return action.href ? (
    <Button size="lg" variant={variant} className={className} asChild>
      <a href={action.href}>{children}</a>
    </Button>
  ) : (
    <Button size="lg" variant={variant} className={className} onClick={action.onClick}>
      {children}
    </Button>
  )
}

export default HeroSplit
