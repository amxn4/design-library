"use client"

import * as React from "react"
import { useEffect, useState, type CSSProperties } from "react"
import { ArrowUpRightIcon, CalendarIcon, CheckIcon, ChevronDown, ChevronDownIcon, ChevronLeftIcon, ChevronRight, ChevronRightIcon, Download, FileSpreadsheet, FileText, GitCompareArrows, Loader2, MoreHorizontal, Plus, Share2, X } from "lucide-react"
import { Direction, DropdownMenu as DropdownMenuPrimitive, Label as LabelPrimitive, Popover as PopoverPrimitive, RadioGroup as RadioGroupPrimitive, Slot } from "radix-ui"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { cva } from "class-variance-authority"
import { DayPicker, getDefaultClassNames, type DayButtonProps } from "@daypicker/react"

// ---- inlined from registry/dashral/lib/utils.ts ----
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ---- inlined from registry/dashral/badge.tsx ----
type BadgeVariant = "solid" | "soft" | "outline"
type BadgeColor = "primary" | "neutral" | "info" | "success" | "warning" | "destructive" | "highlight"

const defaultColors: Record<BadgeVariant, BadgeColor> = { solid: "primary", soft: "primary", outline: "neutral" }

// Every class is written out in full so Tailwind finds it.
const tones: Record<BadgeVariant, Record<BadgeColor, string>> = {
  solid: {
    primary: "border-transparent bg-primary text-primary-foreground",
    neutral: "border-transparent bg-secondary text-secondary-foreground",
    info: "border-transparent bg-info text-info-foreground",
    success: "border-transparent bg-success text-success-foreground",
    warning: "border-transparent bg-warning text-warning-foreground",
    destructive: "border-transparent bg-destructive text-destructive-foreground",
    highlight: "border-transparent bg-highlight text-highlight-foreground",
  },
  soft: {
    primary: "border-transparent bg-primary/12 text-primary-text",
    neutral: "border-transparent bg-foreground/6 text-foreground",
    info: "border-transparent bg-info/12 text-info-text",
    success: "border-transparent bg-success/12 text-success-text",
    warning: "border-transparent bg-warning/18 text-warning-text",
    destructive: "border-transparent bg-destructive/12 text-destructive-text",
    highlight: "border-transparent bg-highlight/12 text-highlight-text",
  },
  outline: {
    primary: "border-primary/40 text-primary-text",
    neutral: "text-foreground",
    info: "border-info/40 text-info-text",
    success: "border-success/40 text-success-text",
    warning: "border-warning/50 text-warning-text",
    destructive: "border-destructive/40 text-destructive-text",
    highlight: "border-highlight/40 text-highlight-text",
  },
}

/** The status dot, in the color's fill (on a solid badge it takes the text color instead). */
const dots: Record<BadgeColor, string> = {
  primary: "bg-primary",
  neutral: "bg-muted-foreground",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  highlight: "bg-highlight",
}

type BadgeStyleProps = {
  /** How much it stands out: solid, soft or outline. */
  variant?: BadgeVariant | null
  /** Its color. Solid and soft default to primary, outline to neutral. */
  color?: BadgeColor | null
  className?: string
}

/** The variant and color a badge ends up with. */
function resolve(variant: BadgeStyleProps["variant"], color: BadgeStyleProps["color"]): [BadgeVariant, BadgeColor] {
  const kind = variant ?? "solid"
  return [kind, color ?? defaultColors[kind]]
}

/** The classes for a badge, for an element that should look like one. */
function badgeVariants({ variant, color, className }: BadgeStyleProps = {}) {
  const [kind, tone] = resolve(variant, color)
  return cn(
    "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
    tones[kind][tone],
    className
  )
}

/** A short label: variant says how much it stands out, color what it means. `dot` adds a status dot in front. */
function Badge({
  className,
  variant,
  color,
  dot = false,
  asChild = false,
  children,
  ...props
}: Omit<React.ComponentProps<"span">, "color"> &
  Omit<BadgeStyleProps, "className"> & {
    /** A small dot before the label, as in "● Active". */
    dot?: boolean
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "span"
  const [kind, tone] = resolve(variant, color)

  return (
    <Comp data-slot="badge" className={badgeVariants({ variant, color, className })} {...props}>
      {dot && (
        <span
          aria-hidden
          data-slot="badge-dot"
          className={cn("size-1.5 shrink-0 rounded-full", kind === "solid" ? "bg-current" : dots[tone])}
        />
      )}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

export { Badge, badgeVariants, type BadgeVariant, type BadgeColor };

// ---- inlined from registry/dashral/breadcrumb.tsx ----
type BreadcrumbItem = {
  label: React.ReactNode
  /** Where it links. The last item is the current page and never links. */
  href?: string
  icon?: React.ReactNode
}

type BreadcrumbProps = Omit<React.ComponentProps<"nav">, "children"> & {
  items: BreadcrumbItem[]
  /** Your router's link, e.g. Next.js Link; a plain <a> by default. */
  linkAs?: React.ElementType
  /** Longer trails show the first item, an ellipsis and the last ones; the ellipsis shows the rest when pressed. */
  maxItems?: number
  /** Between items; a chevron by default. */
  /** The collapsed pages' button, for screen readers; {count} is how many it shows. */
  moreLabel?: string
  separator?: React.ReactNode
  classNames?: { list?: string; item?: string; link?: string; page?: string; separator?: string }
}

/**
 * Where the current page sits in the site's hierarchy, in one tag. Put one per page, above the title. It works without
 * JavaScript, so it can take your router's link from a server component.
 */
function Breadcrumb({
  items,
  linkAs: LinkComponent = "a",
  maxItems,
  separator = <ChevronRight className="rtl:-scale-x-100" />,
  "aria-label": ariaLabel = "Breadcrumb",
  moreLabel = "Show {count} more pages",
  className,
  classNames,
  ...props
}: BreadcrumbProps) {
  // Past maxItems: the first item, an ellipsis, and the last ones. The middle stays in the page, hidden until the
  // ellipsis (a checkbox, so it needs no script) is ticked.
  const collapse = maxItems !== undefined && maxItems >= 2 && items.length > maxItems
  const hiddenFrom = 1
  const hiddenTo = collapse ? items.length - (maxItems - 1) : 1
  const hidden = (i: number) => collapse && i >= hiddenFrom && i < hiddenTo
  const whenHidden = "hidden group-has-[[data-slot=breadcrumb-expand]:checked]/breadcrumb:inline-flex"

  return (
    <nav data-slot="breadcrumb" aria-label={ariaLabel} className={cn("group/breadcrumb", className)} {...props}>
      <ol className={cn("flex flex-wrap items-center gap-1.5 text-sm break-words text-muted-foreground", classNames?.list)}>
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <React.Fragment key={i}>
              {collapse && i === hiddenFrom && (
                <>
                  <li className="inline-flex items-center group-has-[[data-slot=breadcrumb-expand]:checked]/breadcrumb:hidden">
                    <label className="flex size-5 items-center justify-center rounded-sm outline-none hover:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring/50 [&_svg]:size-4">
                      <input type="checkbox" data-slot="breadcrumb-expand" className="sr-only" />
                      <MoreHorizontal aria-hidden />
                      <span className="sr-only">{moreLabel.replace("{count}", String(hiddenTo - hiddenFrom))}</span>
                    </label>
                  </li>
                  <li role="presentation" aria-hidden className={cn("group-has-[[data-slot=breadcrumb-expand]:checked]/breadcrumb:hidden [&>svg]:size-3.5", classNames?.separator)}>
                    {separator}
                  </li>
                </>
              )}
              <li className={cn("inline-flex items-center gap-1.5 [&_svg]:size-3.5", hidden(i) && whenHidden, classNames?.item)}>
                {last || !item.href ? (
                  <span
                    aria-current={last ? "page" : undefined}
                    className={cn("inline-flex items-center gap-1.5", last && "font-medium text-foreground", classNames?.page)}
                  >
                    {item.icon}
                    {item.label}
                  </span>
                ) : (
                  <LinkComponent
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
                      classNames?.link
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </LinkComponent>
                )}
              </li>
              {!last && (
                <li role="presentation" aria-hidden className={cn("[&>svg]:size-3.5", hidden(i) && whenHidden, classNames?.separator)}>
                  {separator}
                </li>
              )}
            </React.Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

export { Breadcrumb, type BreadcrumbProps, type BreadcrumbItem };

// ---- inlined from registry/dashral/button.tsx ----
type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "link"
type ButtonColor = "primary" | "neutral" | "info" | "success" | "warning" | "destructive" | "highlight"

/** The color a variant takes when none is given: quiet variants are neutral, the rest primary. */
const defaultColorsButton: Record<ButtonVariant, ButtonColor> = {
  solid: "primary",
  soft: "primary",
  outline: "neutral",
  ghost: "neutral",
  link: "primary",
}

// Every class is written out in full so Tailwind finds it.
const tonesButton: Record<ButtonVariant, Record<ButtonColor, string>> = {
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
  const tone = color ?? defaultColorsButton[kind]
  return cn(buttonBase({ size }), tonesButton[kind][tone], glow && kind === "solid" && glows[tone], className)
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

// ---- inlined from registry/dashral/calendar.tsx ----
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaults = getDefaultClassNames()
  // Month and day names, the first day of the week and right to left come from the LocaleProvider (a prop wins).
  const { dir, dateLocale } = useLocale()

  return (
    <DayPicker
      data-slot="calendar"
      dir={dir}
      {...(dateLocale ? { locale: dateLocale as React.ComponentProps<typeof DayPicker>["locale"] } : {})}
      showOutsideDays={showOutsideDays}
      className={cn("w-fit bg-background p-3 [--cell-size:2.25rem] [[data-slot=popover-content]_&]:bg-transparent", className)}
      classNames={{
        root: cn("w-fit", defaults.root),
        months: cn("relative flex flex-col gap-4 sm:flex-row", defaults.months),
        month: cn("flex w-full flex-col gap-4", defaults.month),
        nav: cn("absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1", defaults.nav),
        button_previous: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaults.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaults.button_next
        ),
        month_caption: cn("flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)", defaults.month_caption),
        caption_label: cn("text-sm font-medium select-none", defaults.caption_label),
        month_grid: "w-full border-collapse",
        weekdays: cn("flex", defaults.weekdays),
        weekday: cn("flex-1 text-[0.8rem] font-normal text-muted-foreground select-none", defaults.weekday),
        week: cn("mt-1 flex w-full", defaults.week),
        day: cn("group/day relative aspect-square size-(--cell-size) p-0 text-center select-none", defaults.day),
        range_start: cn("rounded-s-md bg-accent", defaults.range_start),
        range_middle: cn("rounded-none bg-accent", defaults.range_middle),
        range_end: cn("rounded-e-md bg-accent", defaults.range_end),
        today: cn("[&>button]:font-semibold [&>button]:text-primary-text", defaults.today),
        outside: cn("text-muted-foreground opacity-60", defaults.outside),
        disabled: cn("text-muted-foreground opacity-50", defaults.disabled),
        hidden: cn("invisible", defaults.hidden),
        ...classNames,
      }}
      components={{
        Chevron: ({ className, orientation }) => {
          const Icon =
            orientation === "left" ? ChevronLeftIcon : orientation === "right" ? ChevronRightIcon : ChevronDownIcon
          return <Icon className={cn("size-4", className)} aria-hidden />
        },
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({ className, day, modifiers, ...props }: DayButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const single = modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle

  return (
    <button
      ref={ref}
      data-selected-single={single || undefined}
      data-range-start={modifiers.range_start || undefined}
      data-range-end={modifiers.range_end || undefined}
      data-range-middle={modifiers.range_middle || undefined}
      className={cn(
        "flex size-(--cell-size) items-center justify-center rounded-md text-sm font-normal tabular-nums transition-[color,background-color,scale] duration-(--duration-fast) ease-spring outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-90 motion-reduce:active:scale-100",
        "data-[selected-single]:bg-primary data-[selected-single]:text-primary-foreground data-[selected-single]:hover:bg-primary/90",
        "data-[range-start]:bg-primary data-[range-start]:text-primary-foreground data-[range-end]:bg-primary data-[range-end]:text-primary-foreground",
        "data-[range-middle]:rounded-none data-[range-middle]:bg-transparent data-[range-middle]:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton };
export type { DateRange } from "@daypicker/react"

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

// ---- inlined from registry/dashral/lib/portal.tsx ----
// Where menus, dialogs, popovers and tooltips put themselves: document.body unless something says otherwise. A themed
// part of a page (a preview in another look, a section with its own theme) gives its own element, carrying the same
// theme attributes, so what opens from inside it wears its look while still opening over the whole page.

const PortalContainerContext = React.createContext<HTMLElement | null>(null)

/** Everything inside opens its overlays in `container` instead of document.body. */
export function PortalContainer({ container, children }: { container: HTMLElement | null; children: React.ReactNode }) {
  return <PortalContainerContext value={container}>{children}</PortalContainerContext>
}

/** The element overlays open in here, or undefined for document.body (as a Radix Portal's container takes it). */
export function usePortalContainer() {
  return React.useContext(PortalContainerContext) ?? undefined
}

// ---- inlined from registry/dashral/popover.tsx ----
type PopoverProps = Omit<React.ComponentProps<typeof PopoverPrimitive.Root>, "children"> & {
  /** What opens it, e.g. a button; it must take a ref and focus. */
  trigger: React.ReactElement
  /** The panel's content. */
  children: React.ReactNode
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  /** The panel's classes, e.g. a width or no padding. */
  className?: string
}

/** A panel that opens from a trigger, in one tag: `<Popover trigger={<Button>Filters</Button>}>…</Popover>`. */
function Popover({ trigger, children, side, align, className, ...props }: PopoverProps) {
  return (
    <PopoverPrimitive.Root data-slot="popover" {...props}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverContent side={side} align={align} className={className}>
        {children}
      </PopoverContent>
    </PopoverPrimitive.Root>
  )
}

/** Building block: the root, for a control of your own (Combobox and DatePicker are built from these). */
function PopoverRoot(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger(props: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

const focusable = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  // Keep clear of the screen's edges, so on a phone it never touches them.
  collisionPadding = 8,
  onOpenAutoFocus,
  ref,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const portalContainer = usePortalContainer()
  const content = React.useRef<HTMLDivElement | null>(null)
  return (
    <PopoverPrimitive.Portal container={portalContainer}>
      <PopoverPrimitive.Content
        ref={(node) => {
          content.current = node
          if (typeof ref === "function") ref(node)
          else if (ref) ref.current = node
        }}
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        onOpenAutoFocus={(event) => {
          onOpenAutoFocus?.(event)
          if (event.defaultPrevented) return
          // Radix focuses the first thing it can. When that's a radio, it's the group's first, not the picked one Tab
          // would land on (a color picker opening on Black while Blue is picked): focus the picked one instead.
          const first = content.current?.querySelector<HTMLElement>(focusable)
          if (!(first instanceof HTMLInputElement) || first.type !== "radio" || !first.name) return
          const picked = content.current?.querySelector<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(first.name)}"]:checked`)
          if (!picked || picked === first) return
          event.preventDefault()
          picked.focus()
        }}
        className={cn(
          "z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

export { Popover, PopoverRoot, PopoverTrigger, PopoverContent, PopoverAnchor, type PopoverProps };

// ---- inlined from registry/dashral/date-range-picker.tsx ----
export type DateRangePreset = { label: string; range: () => DateRange }

/** Phone-sized screens (below Tailwind's sm). False while rendering on the server. */
function useNarrowScreen() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(max-width: 639px)")
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia("(max-width: 639px)").matches,
    () => false
  )
}

const day = (offset = 0) => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + offset)
  return d
}

/** Today, Yesterday, Last 7 and 30 days, This month and Last month — worked out when picked, in the browser's time zone. */
const defaultDateRangePresets = (t: ReturnType<typeof useLocale>["t"]): DateRangePreset[] => [
  { label: t("today"), range: () => ({ from: day(), to: day() }) },
  { label: t("yesterday"), range: () => ({ from: day(-1), to: day(-1) }) },
  { label: t("last7Days"), range: () => ({ from: day(-6), to: day() }) },
  { label: t("last30Days"), range: () => ({ from: day(-29), to: day() }) },
  {
    label: t("thisMonth"),
    range: () => {
      const today = day()
      return { from: new Date(today.getFullYear(), today.getMonth(), 1), to: today }
    },
  },
  {
    label: t("lastMonth"),
    range: () => {
      const today = day()
      return { from: new Date(today.getFullYear(), today.getMonth() - 1, 1), to: new Date(today.getFullYear(), today.getMonth(), 0) }
    },
  },
]

type DateRangePickerProps = FieldOwnProps & {
  /** Controlled value. Omit it (and use defaultValue) for an uncontrolled picker. */
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (range: DateRange | undefined) => void
  /** Shortcuts beside the calendar; `[]` hides them. */
  presets?: DateRangePreset[]
  placeholder?: string
  /** BCP 47 locale for the button label, e.g. "id-ID". */
  locale?: string
  formatOptions?: Intl.DateTimeFormatOptions
  /** Months shown side by side on wider screens; a phone always gets one. */
  numberOfMonths?: number
  /** Days that can't be picked, e.g. `{ after: new Date() }` — any DayPicker matcher. */
  disabledDays?: React.ComponentProps<typeof Calendar>["disabled"]
  /** The whole picker can't be used. */
  disabled?: boolean
  required?: boolean
  id?: string
  /** The trigger's classes. */
  className?: string
  "aria-label"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
  classNames?: FieldClassNames & { trigger?: string; content?: string }
}

/** Pick a start and end day on a calendar, or from shortcuts like "Last 7 days". */
function DateRangePicker(props: DateRangePickerProps) {
  const [field, { required: _required, ...control }] = splitFieldProps(props)
  return (
    <FieldWrapper {...field}>
      <DateRangePickerControl {...control} />
    </FieldWrapper>
  )
}

function DateRangePickerControl({
  value,
  defaultValue,
  onValueChange,
  presets: presetsProp,
  placeholder: placeholderProp,
  locale: localeProp,
  formatOptions = { month: "short", day: "numeric", year: "numeric" },
  numberOfMonths = 2,
  disabledDays,
  classNames,
  className,
  "aria-label": ariaLabel,
  ...rest
}: Omit<DateRangePickerProps, keyof FieldOwnProps | "required">) {
  const { t, locale: contextLocale } = useLocale()
  const presets = presetsProp ?? defaultDateRangePresets(t)
  const locale = localeProp ?? contextLocale
  const placeholder = placeholderProp ?? t("pickDateRange")
  const { id, disabled, ...aria } = useFieldControl<FieldControlProps>({ id: rest.id, disabled: rest.disabled, "aria-invalid": rest["aria-invalid"] })
  const [open, setOpen] = React.useState(false)
  const narrow = useNarrowScreen()
  const [internal, setInternal] = React.useState<DateRange | undefined>(defaultValue)
  const current = value === undefined && onValueChange === undefined ? internal : value
  // Which month the calendar shows: follows a picked preset, so "Last month" opens on last month.
  const [month, setMonth] = React.useState<Date | undefined>(current?.from)

  function set(range: DateRange | undefined) {
    setInternal(range)
    onValueChange?.(range)
  }

  const format = new Intl.DateTimeFormat(locale, formatOptions)
  // Node and browsers put different spaces around the dash (thin or regular), which would make the server-rendered
  // label differ from the browser's; plain spaces everywhere.
  const plain = (text: string) => text.replace(/[\u2009\u202f\u00a0]/g, " ")
  const label = current?.from
    ? plain(current.to ? format.formatRange(current.from, current.to) : format.format(current.from))
    : placeholder

  return (
    <PopoverRoot
      open={open}
      onOpenChange={(next) => {
        if (next) setMonth(current?.from)
        setOpen(next)
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          disabled={disabled}
          aria-label={ariaLabel}
          aria-describedby={aria["aria-describedby"]}
          aria-invalid={aria["aria-invalid"]}
          className={cn(
            "w-full justify-start font-normal aria-invalid:border-destructive sm:w-auto",
            // Looks like the other fields (Input, Select), not like a button.
            "border-input bg-transparent hover:bg-transparent focus-visible:border-ring focus-visible:ring-ring/15 motion-safe:enabled:not-aria-busy:active:scale-100",
            current?.from ? "hover:text-foreground" : "text-muted-foreground hover:text-muted-foreground",
            className,
            classNames?.trigger
          )}
        >
          <CalendarIcon aria-hidden />
          <span className="truncate">{label}</span>
        </Button>
      </PopoverTrigger>
      {/* Never wider or taller than the screen: it keeps 8px from the edges and scrolls if it must. */}
      <PopoverContent
        className={cn(
          "flex max-h-(--radix-popover-content-available-height) w-auto max-w-[calc(100vw-1rem)] flex-col overflow-y-auto p-0 max-sm:w-[calc(100vw-1rem)] sm:flex-row",
          classNames?.content
        )}
        align="start"
        collisionPadding={8}
      >
        {presets.length > 0 && (
          // On a phone, a full-width grid of shortcuts above the calendar; beside it on wider screens.
          <div role="group" aria-label={t("shortcuts")} className="grid grid-cols-3 gap-1 border-b p-2 sm:flex sm:flex-col sm:border-e sm:border-b-0">
            {presets.map((preset) => (
              <Button
                key={preset.label}
                variant="ghost"
                size="sm"
                className="shrink-0 font-normal max-sm:px-1 sm:justify-start"
                onClick={() => {
                  const range = preset.range()
                  set(range)
                  setMonth(range.from)
                  setOpen(false)
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        )}
        <Calendar
          mode="range"
          selected={current}
          onSelect={set}
          month={month}
          onMonthChange={setMonth}
          numberOfMonths={narrow ? 1 : numberOfMonths}
          // On a phone the days fill the width: seven cells across the popover, at most 3rem each.
          className="self-center max-sm:w-full max-sm:[--cell-size:min(3rem,calc((100vw-2.625rem)/7))] sm:self-auto"
          disabled={disabledDays}
          autoFocus
        />
      </PopoverContent>
    </PopoverRoot>
  )
}

export { DateRangePicker, defaultDateRangePresets };

// ---- inlined from registry/dashral/dropdown-menu.tsx ----
/** One entry in a menu. A plain item is the default; the others say what they are with `type`. */
type MenuItem =
  | {
      type?: "item"
      label: React.ReactNode
      icon?: React.ReactNode
      /** The keys that do the same, shown at the end: "⌘K". */
      shortcut?: string
      /** destructive is red, for deleting. */
      color?: "default" | "destructive"
      disabled?: boolean
      onSelect?: (event: Event) => void
      /** Makes the item a link (through linkAs). */
      href?: string
      /** With href: opens in a new tab, marked with an arrow. */
      external?: boolean
      /** The page you're on: highlighted, and announced as the current page. */
      active?: boolean
      /** Keep the menu open after it's picked. */
      keepOpen?: boolean
      className?: string
    }
  | {
      type: "checkbox"
      label: React.ReactNode
      icon?: React.ReactNode
      checked: boolean
      onCheckedChange: (checked: boolean) => void
      disabled?: boolean
      shortcut?: string
      /** Close the menu once it's ticked; it stays open by default, so several can be ticked. */
      closeOnSelect?: boolean
      className?: string
    }
  | {
      type: "radio"
      value: string
      onValueChange: (value: string) => void
      options: { value: string; label: React.ReactNode; icon?: React.ReactNode; disabled?: boolean }[]
    }
  | {
      /** Small items side by side, e.g. a row of emoji reactions. Each needs an aria-label. */
      type: "row"
      /** Names the row for screen readers. */
      label: string
      items: { label: React.ReactNode; "aria-label": string; onSelect?: (event: Event) => void; disabled?: boolean }[]
    }
  | { type: "label"; label: React.ReactNode; className?: string }
  | { type: "separator" }
  | { type: "submenu"; label: React.ReactNode; icon?: React.ReactNode; items: MenuItem[]; disabled?: boolean }

const itemClass =
  "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[variant=destructive]:text-destructive-text data-[variant=destructive]:focus:bg-destructive/10 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground data-[variant=destructive]:[&_svg:not([class*='text-'])]:text-destructive-text"
const indicatorItemClass =
  "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
const contentClass =
  "z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:zoom-in-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"

/** The parts a Radix menu has; DropdownMenu and ContextMenu both fit. */
type MenuPrimitives = Pick<
  typeof DropdownMenuPrimitive,
  "Item" | "CheckboxItem" | "RadioGroup" | "RadioItem" | "ItemIndicator" | "Label" | "Separator" | "Sub" | "SubTrigger" | "SubContent" | "Portal"
>

const Shortcut = ({ children }: { children: string }) => (
  <span className="ms-auto text-xs tracking-widest text-muted-foreground">{children}</span>
)

/** Building block: renders menu items with a Radix menu's parts. ContextMenu uses it too. */
function MenuItems({
  items,
  primitives: P,
  linkAs: Link = "a",
  panelClass = contentClass,
}: {
  items: MenuItem[]
  primitives: MenuPrimitives
  linkAs?: React.ElementType
  /** The classes for a submenu's panel. */
  panelClass?: string
}) {
  const portalContainer = usePortalContainer()
  return items.map((item, i) => {
    switch (item.type) {
      case "separator":
        return <P.Separator key={i} className="-mx-1 my-1 h-px bg-border" />
      case "row":
        return (
          <div key={i} role="group" aria-label={item.label} className="flex justify-between px-1 py-1">
            {item.items.map((entry, j) => (
              <P.Item
                key={j}
                aria-label={entry["aria-label"]}
                disabled={entry.disabled}
                onSelect={entry.onSelect}
                className={cn(itemClass, "size-8 justify-center p-0 text-lg")}
              >
                {entry.label}
              </P.Item>
            ))}
          </div>
        )
      case "label":
        return (
          <P.Label key={i} className={cn("px-2 py-1.5 text-sm font-medium", item.className)}>
            {item.label}
          </P.Label>
        )
      case "checkbox":
        return (
          <P.CheckboxItem
            key={i}
            checked={item.checked}
            onCheckedChange={(checked) => item.onCheckedChange(checked === true)}
            onSelect={item.closeOnSelect ? undefined : (event) => event.preventDefault()}
            disabled={item.disabled}
            className={cn(indicatorItemClass, item.className)}
          >
            <span className="pointer-events-none absolute start-2 flex size-3.5 items-center justify-center">
              <P.ItemIndicator>
                <CheckIcon className="size-4" />
              </P.ItemIndicator>
            </span>
            {item.icon}
            {item.label}
            {item.shortcut && <Shortcut>{item.shortcut}</Shortcut>}
          </P.CheckboxItem>
        )
      case "radio":
        return (
          <P.RadioGroup key={i} value={item.value} onValueChange={item.onValueChange}>
            {item.options.map((option) => (
              <P.RadioItem key={option.value} value={option.value} disabled={option.disabled} className={indicatorItemClass}>
                <span className="pointer-events-none absolute start-2 flex size-3.5 items-center justify-center">
                  <P.ItemIndicator>
                    <span className="block size-2 rounded-full bg-current" />
                  </P.ItemIndicator>
                </span>
                {option.icon}
                {option.label}
              </P.RadioItem>
            ))}
          </P.RadioGroup>
        )
      case "submenu":
        return (
          <P.Sub key={i}>
            <P.SubTrigger disabled={item.disabled} className={cn(itemClass, "data-[state=open]:bg-accent")}>
              {item.icon}
              {item.label}
              <ChevronRightIcon className="ms-auto rtl:-scale-x-100" />
            </P.SubTrigger>
            <P.Portal container={portalContainer}>
              <P.SubContent className={cn(panelClass, "shadow-lg")}>
                <MenuItems items={item.items} primitives={P} linkAs={Link} panelClass={panelClass} />
              </P.SubContent>
            </P.Portal>
          </P.Sub>
        )
      default: {
        const inner = (
          <>
            {item.icon}
            {item.label}
            {item.shortcut && <Shortcut>{item.shortcut}</Shortcut>}
            {item.external && <ArrowUpRightIcon className="ms-auto" aria-hidden />}
          </>
        )
        return (
          <P.Item
            key={i}
            asChild={item.href !== undefined}
            disabled={item.disabled}
            data-variant={item.color ?? "default"}
            onSelect={(event) => {
              if (item.keepOpen) event.preventDefault()
              item.onSelect?.(event)
            }}
            className={cn(itemClass, item.active && "bg-accent font-medium", item.className)}
          >
            {item.href === undefined ? (
              inner
            ) : item.external ? (
              <a href={item.href} target="_blank" rel="noreferrer">
                {inner}
              </a>
            ) : (
              <Link href={item.href} aria-current={item.active ? "page" : undefined}>
                {inner}
              </Link>
            )}
          </P.Item>
        )
      }
    }
  })
}

type DropdownMenuProps = Omit<React.ComponentProps<typeof DropdownMenuPrimitive.Root>, "children"> & {
  /** What opens it, e.g. a button; it must take a ref and focus. */
  trigger: React.ReactElement
  items: MenuItem[]
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  /** Distance from the trigger, in pixels. */
  sideOffset?: number
  /** Your router's link, for items with href. */
  linkAs?: React.ElementType
  /** Called as the menu closes, before focus goes back to the trigger; preventDefault keeps it from going back. */
  onCloseAutoFocus?: (event: Event) => void
  /** The menu panel's classes, e.g. a width. */
  className?: string
}

/**
 * A menu that opens from a trigger, in one tag: items with icons and shortcuts, checkboxes, radio groups, labels,
 * separators and submenus.
 */
function DropdownMenu({ trigger, items, side, align, sideOffset = 4, linkAs, onCloseAutoFocus, className, ...props }: DropdownMenuProps) {
  const portalContainer = usePortalContainer()
  return (
    <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props}>
      <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal container={portalContainer}>
        <DropdownMenuPrimitive.Content
          data-slot="dropdown-menu-content"
          side={side}
          align={align}
          sideOffset={sideOffset}
          onCloseAutoFocus={onCloseAutoFocus}
          className={cn(contentClass, className)}
        >
          <MenuItems items={items} primitives={DropdownMenuPrimitive} linkAs={linkAs} />
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  )
}

export { DropdownMenu, MenuItems, type DropdownMenuProps, type MenuItem, type MenuPrimitives };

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

const periods = { "7d": 7, "30d": 30, "90d": 90, "12m": 365 } as const
export type ReportPeriod = keyof typeof periods
type Period = ReportPeriod

/** The last `days` days, ending today. */
function lastDays(days: number): DateRange {
  const to = new Date()
  const from = new Date(to)
  from.setDate(to.getDate() - (days - 1))
  return { from, to }
}

/**
 * A report's header: where it is, its title with a live status, and its controls — a period switcher that sets the
 * date range (or pick any range, and the switcher lets go), compare with the previous period, export and share. The
 * filters underneath can be removed one by one. Every part comes from props, and each control tells your handler.
 */
export function ReportHeader({
  breadcrumb = [{ label: "Reports", href: "#" }, { label: "Sales", href: "#" }, { label: "Revenue" }],
  title = "Revenue",
  live = true,
  description = "Updated 2 minutes ago · Net of refunds, in USD",
  defaultPeriod = "30d",
  onRangeChange,
  compare: compareProp,
  onCompareChange,
  exports = [
    { id: "csv", label: "CSV", icon: <FileText /> },
    { id: "excel", label: "Excel", icon: <FileSpreadsheet /> },
    { id: "pdf", label: "PDF report", icon: <FileText /> },
  ],
  onExport,
  onShare,
  filters: filtersProp,
  onFiltersChange,
  onAddFilter,
}: {
  breadcrumb?: { label: string; href?: string }[]
  title?: React.ReactNode
  /** The Live badge beside the title. */
  live?: boolean
  description?: React.ReactNode
  defaultPeriod?: ReportPeriod
  /** The dates picked, from the switcher (with its period) or the picker (with none). */
  onRangeChange?: (range: DateRange | undefined, period: ReportPeriod | null) => void
  /** Compare with the previous period (the header keeps it without it). */
  compare?: boolean
  onCompareChange?: (compare: boolean) => void
  /** The export menu's formats; none hides the button. */
  exports?: { id: string; label: string; icon?: React.ReactNode }[]
  onExport?: (id: string) => void
  onShare?: () => void
  /** The filters under the title (kept by the header without it); removing one tells onFiltersChange. */
  filters?: string[]
  onFiltersChange?: (filters: string[]) => void
  onAddFilter?: () => void
}) {
  const [period, setPeriod] = useState<Period | "">(defaultPeriod)
  // Today's dates are worked out in the browser, after the first render: a page rendered ahead of time (a static build,
  // a cache) would otherwise show the day it was built and fail to hydrate.
  const [range, setRange] = useState<DateRange | undefined>()
  useEffect(() => setRange((current) => current ?? lastDays(periods[defaultPeriod])), [defaultPeriod])
  const [ownCompare, setOwnCompare] = useState(true)
  const compare = compareProp ?? ownCompare
  const setCompare = (next: boolean) => {
    setOwnCompare(next)
    onCompareChange?.(next)
  }
  const [ownFilters, setOwnFilters] = useState(["Store: All stores", "Channel: Online", "Country: Indonesia"])
  const filters = filtersProp ?? ownFilters
  const setFilters = (next: string[]) => {
    setOwnFilters(next)
    onFiltersChange?.(next)
  }

  return (
    <header className="border-b bg-background">
      <div className="space-y-5 px-4 pt-5 pb-4 sm:px-6">
        {breadcrumb.length > 0 && <Breadcrumb items={breadcrumb} />}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              {live && (
                <Badge variant="soft" color="success" className="gap-1.5 rounded-[calc(var(--radius)*11/14)]">
                  <span aria-hidden className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                  </span>
                  Live
                </Badge>
              )}
            </div>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              aria-label="Period"
              value={period}
              onValueChange={(value) => {
                const next = lastDays(periods[value as Period])
                setPeriod(value as Period)
                setRange(next)
                onRangeChange?.(next, value as Period)
              }}
              options={[
                { value: "7d", label: "7D" },
                { value: "30d", label: "30D" },
                { value: "90d", label: "90D" },
                { value: "12m", label: "12M" },
              ]}
            />
            <DateRangePicker
              aria-label="Date range"
              value={range}
              onValueChange={(next) => {
                setRange(next)
                setPeriod("")
                onRangeChange?.(next, null)
              }}
              className="w-auto"
            />
            <Button variant="outline" aria-pressed={compare} onClick={() => setCompare(!compare)} className={cn(compare && "border-primary/40 bg-primary/8 text-primary-text hover:bg-primary/12")}>
              <GitCompareArrows aria-hidden /> Compare
            </Button>
            {exports.length > 0 && (
              <DropdownMenu
                align="end"
                className="w-48"
                trigger={
                  <Button variant="outline">
                    <Download aria-hidden /> Export <ChevronDown className="text-muted-foreground" aria-hidden />
                  </Button>
                }
                items={exports.map((format) => ({ label: format.label, icon: format.icon, onSelect: () => onExport?.(format.id) }))}
              />
            )}
            <Button onClick={onShare}>
              <Share2 aria-hidden /> Share
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => (
            <span key={filter} className="inline-flex h-7 items-center gap-1 rounded-(--radius) border bg-card ps-3 pe-1 text-xs">
              {filter}
              <button
                type="button"
                aria-label={`Remove ${filter}`}
                onClick={() => setFilters(filters.filter((f) => f !== filter))}
                className="grid size-5 place-items-center rounded-[max(0px,calc(var(--radius)_-_5px))] text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <X className="size-3" aria-hidden />
              </button>
            </span>
          ))}
          <Button variant="ghost" size="sm" className="h-7 rounded-(--radius) text-xs text-muted-foreground" onClick={onAddFilter}>
            <Plus aria-hidden /> Add filter
          </Button>
          {compare && <span className="ms-auto hidden text-xs text-muted-foreground sm:inline">Compared with the previous period</span>}
        </div>
      </div>
    </header>
  )
}

export default ReportHeader
