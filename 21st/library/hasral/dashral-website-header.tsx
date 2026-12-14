"use client"

import * as React from "react"
import { useState } from "react"
import { BarChart3, BookOpen, ChevronDown, ChevronDownIcon, Loader2, Menu, Plug, ShieldCheck, Sparkles, Users, Workflow, XIcon, Zap } from "lucide-react"
import { Accordion as AccordionPrimitive, Dialog as SheetPrimitive, Direction, Popover as PopoverPrimitive, Slot } from "radix-ui"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { cva } from "class-variance-authority"

// ---- inlined from registry/dashral/lib/utils.ts ----
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ---- inlined from registry/dashral/accordion.tsx ----
type AccordionItem = {
  /** A stable key, used by value / defaultValue; the index is used without one. */
  value?: string
  title: React.ReactNode
  content: React.ReactNode
  disabled?: boolean
}

type AccordionProps = Omit<React.ComponentProps<"div">, "defaultValue" | "dir"> & {
  items: AccordionItem[]
  /** Several open at once; otherwise opening one closes the other. */
  multiple?: boolean
  /** The open items, controlled. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** default: rows split by lines; separated: each row a card of its own. */
  variant?: "default" | "separated"
  classNames?: { item?: string; trigger?: string; content?: string }
}

/** Sections that open and close, in one tag: items with a title and content. */
function Accordion({ items, multiple = false, value, defaultValue, onValueChange, variant = "default", className, classNames, ...props }: AccordionProps) {
  const keyOf = (item: AccordionItem, i: number) => item.value ?? String(i)
  const rows = items.map((item, i) => (
    <AccordionItemPart
      key={keyOf(item, i)}
      value={keyOf(item, i)}
      disabled={item.disabled}
      className={cn(variant === "separated" && "rounded-lg border px-4 last:border-b", classNames?.item)}
    >
      <AccordionTrigger className={classNames?.trigger}>{item.title}</AccordionTrigger>
      <AccordionContent className={classNames?.content}>{item.content}</AccordionContent>
    </AccordionItemPart>
  ))
  const root = cn(variant === "separated" && "grid gap-2", className)
  // Radix takes a string for one open item and an array for several; the outside always sees an array.
  return multiple ? (
    <AccordionPrimitive.Root data-slot="accordion" type="multiple" value={value} defaultValue={defaultValue} onValueChange={onValueChange} className={root} {...props}>
      {rows}
    </AccordionPrimitive.Root>
  ) : (
    <AccordionPrimitive.Root
      data-slot="accordion"
      type="single"
      collapsible
      value={value === undefined ? undefined : (value[0] ?? "")}
      defaultValue={defaultValue?.[0]}
      onValueChange={onValueChange && ((next: string) => onValueChange(next ? [next] : []))}
      className={root}
      {...props}
    >
      {rows}
    </AccordionPrimitive.Root>
  )
}

function AccordionItemPart({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b last:border-b-0", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-start text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="pointer-events-none size-4 shrink-0 translate-y-0.5 text-muted-foreground transition-transform duration-(--duration-standard) ease-spring" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-sm duration-(--duration-standard) ease-standard data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, type AccordionProps, type AccordionItem };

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

// ---- inlined from registry/dashral/sheet.tsx ----
/** start and end follow the reading direction (end is the right in English, the left in Arabic); left and right don't. */
type SheetSide = "top" | "right" | "bottom" | "left" | "start" | "end"

const sides: Record<SheetSide, string> = {
  right: "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm",
  left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
  start: "inset-y-0 start-0 h-full w-3/4 border-e data-[state=closed]:slide-out-to-start data-[state=open]:slide-in-from-start sm:max-w-sm",
  end: "inset-y-0 end-0 h-full w-3/4 border-s data-[state=closed]:slide-out-to-end data-[state=open]:slide-in-from-end sm:max-w-sm",
  top: "inset-x-0 top-0 h-auto border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
  bottom: "inset-x-0 bottom-0 h-auto border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
}

type SheetProps = Omit<React.ComponentProps<typeof SheetPrimitive.Root>, "children"> & {
  /** What opens it, e.g. a button. Leave it out to open it yourself with open and onOpenChange. */
  trigger?: React.ReactElement
  /** Required, so screen readers can name the panel; hide it with classNames.title "sr-only" if the design has none. */
  title: React.ReactNode
  description?: React.ReactNode
  /** The body; it scrolls when it's taller than the screen. */
  children?: React.ReactNode
  /** Pinned to the bottom, e.g. a Save button; wrap a Cancel button in SheetClose to close the sheet. */
  footer?: React.ReactNode
  /** Makes the body and footer one <form>, e.g. { onSubmit } or { action }. */
  form?: React.ComponentProps<"form">
  /** Which edge it slides in from. */
  side?: SheetSide
  /** none drops the padding around the body, for a layout of your own (a navigation list). */
  padding?: "default" | "none"
  showCloseButton?: boolean
  /**
   * Whether opening it focuses the first control inside (the default). false focuses the panel instead: for a menu
   * whose first control is a text field, where a phone would otherwise open its keyboard over the menu.
   */
  autoFocus?: boolean
  /** The panel's classes, e.g. a width. */
  className?: string
  classNames?: { header?: string; title?: string; description?: string; body?: string; footer?: string }
}

/**
 * A panel that slides in from an edge, in one tag: a trigger, a title and description, the body as children and a
 * footer pinned to the bottom. Give it form props and the whole thing is a form.
 */
function Sheet({
  trigger,
  title,
  description,
  children,
  footer,
  form,
  side = "end",
  padding = "default",
  showCloseButton = true,
  autoFocus = true,
  className,
  classNames,
  ...props
}: SheetProps) {
  const portalContainer = usePortalContainer()
  const { t } = useLocale()
  const padded = padding === "default"
  const inner = (
    <>
      <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5 p-4", !padded && "sr-only", classNames?.header)}>
        <SheetPrimitive.Title data-slot="sheet-title" className={cn("font-heading font-medium text-foreground", classNames?.title)}>
          {title}
        </SheetPrimitive.Title>
        {description ? (
          <SheetPrimitive.Description data-slot="sheet-description" className={cn("text-sm text-muted-foreground", classNames?.description)}>
            {description}
          </SheetPrimitive.Description>
        ) : null}
      </div>
      <div data-slot="sheet-body" className={cn("min-h-0 flex-1 overflow-y-auto", padded && "px-4", classNames?.body)}>
        {children}
      </div>
      {footer && (
        <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col gap-2 p-4", classNames?.footer)}>
          {footer}
        </div>
      )}
    </>
  )

  return (
    <SheetPrimitive.Root data-slot="sheet" {...props}>
      {trigger && <SheetPrimitive.Trigger asChild>{trigger}</SheetPrimitive.Trigger>}
      <SheetPrimitive.Portal container={portalContainer}>
        <SheetPrimitive.Overlay
          data-slot="sheet-overlay"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] duration-(--duration-standard) data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        />
        <SheetPrimitive.Content
          data-slot="sheet-content"
          {...(description ? {} : { "aria-describedby": undefined })}
          onOpenAutoFocus={
            autoFocus
              ? undefined
              : (event) => {
                  // The panel takes focus (it's focusable, tabIndex -1), so Tab still starts inside it.
                  event.preventDefault()
                  ;(event.currentTarget as HTMLElement).focus()
                }
          }
          className={cn(
            "fixed z-50 flex flex-col bg-background shadow-lg transition data-[state=closed]:animate-out data-[state=closed]:duration-(--duration-standard) data-[state=closed]:ease-exit data-[state=open]:animate-in data-[state=open]:duration-(--duration-considered) data-[state=open]:ease-enter",
            sides[side],
            className
          )}
        >
          {form ? (
            <form {...form} className={cn("flex min-h-0 flex-1 flex-col", form.className)}>
              {inner}
            </form>
          ) : (
            inner
          )}
          {showCloseButton && (
            <SheetPrimitive.Close className="absolute top-4 end-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
              <XIcon className="size-4" />
              <span className="sr-only">{t("close")}</span>
            </SheetPrimitive.Close>
          )}
        </SheetPrimitive.Content>
      </SheetPrimitive.Portal>
    </SheetPrimitive.Root>
  )
}

/** Closes the sheet it's in: wrap a button, e.g. <SheetClose asChild><Button>Done</Button></SheetClose>. */
function SheetClose(props: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

export { Sheet, SheetClose, type SheetProps, type SheetSide };

// The products named here are real ones, as examples: their names are their owners' trademarks, no affiliation implied. Put in the tools your product really works with.
const brands = { payments: "Stripe", chat: "Slack", crm: "HubSpot" }

/** An item in a menu: an icon, a title, a line, and where it goes. */
export type MenuEntry = { icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; title: string; text: string; href?: string }
/** A nav item: a plain link, or a menu that opens a panel (two columns past three items), with a promo under it. */
export type NavItem =
  | { label: string; href: string; icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }> }
  | { label: string; items: MenuEntry[]; promo?: { label: string; text: string; href: string } }
/** A button: a link with href, or your handler with onClick. */
export type BlockAction = { label: string; href?: string; onClick?: () => void }

const product: MenuEntry[] = [
  { icon: BarChart3, title: "Analytics", text: "Live numbers for every team, no SQL." },
  { icon: Workflow, title: "Automations", text: "Run the busywork when something changes." },
  { icon: Plug, title: "Integrations", text: `${brands.payments}, ${brands.chat}, ${brands.crm} and 40 more.` },
  { icon: ShieldCheck, title: "Security", text: "SSO, roles and an audit log on every plan." },
]

const solutions: MenuEntry[] = [
  { icon: Zap, title: "Startups", text: "Ship a dashboard in a day." },
  { icon: Users, title: "Agencies", text: "One workspace per client." },
  { icon: Sparkles, title: "Enterprise", text: "Self-host, SLA and support." },
]

const sampleNav: NavItem[] = [
  { label: "Product", items: product, promo: { label: "New:", text: "AI summaries for every report", href: "#" } },
  { label: "Solutions", items: solutions },
  { label: "Pricing", href: "#" },
  { label: "Docs", href: "#", icon: BookOpen },
]

function MenuList({ items, onPick }: { items: MenuEntry[]; onPick?: () => void }) {
  return (
    <ul className="grid gap-1">
      {items.map(({ icon: Icon, title, text, href }) => (
        <li key={title}>
          <a
            href={href ?? "#"}
            onClick={(event) => {
              if (!href) event.preventDefault()
              onPick?.()
            }}
            className="group flex items-start gap-3 rounded-lg p-2.5 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-card text-primary-text transition-colors group-hover:border-primary/30">
              <Icon className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium">{title}</span>
              <span className="block text-xs leading-relaxed text-muted-foreground">{text}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/** A nav item that opens a panel; the chevron turns while it's open. */
function NavMenu({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align="start"
      className={cn("p-2", className)}
      trigger={
        <button
          type="button"
          className="inline-flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:text-foreground"
        >
          {label}
          <ChevronDown className={cn("size-3.5 transition-transform duration-(--duration-standard) ease-spring", open && "rotate-180")} aria-hidden />
        </button>
      }
    >
      {children}
    </Popover>
  )
}

function Logo({ brand }: { brand: { name: string; href: string; logo?: React.ReactNode } }) {
  return (
    <a href={brand.href} className="flex items-center gap-2 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
      {brand.logo ?? (
        <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="size-4" />
        </span>
      )}
      {brand.name}
    </a>
  )
}

/** A button that follows its action: a link, or a handler (and closes the sheet, `then`). */
function Action({ action, variant, className, then }: { action: BlockAction; variant?: "ghost" | "outline"; className?: string; then?: () => void }) {
  return action.href ? (
    <Button variant={variant} className={className} asChild>
      <a href={action.href} onClick={then}>
        {action.label}
      </a>
    </Button>
  ) : (
    <Button
      variant={variant}
      className={className}
      onClick={() => {
        action.onClick?.()
        then?.()
      }}
    >
      {action.label}
    </Button>
  )
}

/**
 * A marketing site's navbar: the logo, menus with a line on each item, plain links, and sign in / sign up. On phones
 * the links move into a sheet, the menus becoming sections that open in place. Every part comes from props.
 */
export function WebsiteHeader({
  brand = { name: "Acme", href: "#" },
  nav = sampleNav,
  signIn = { label: "Sign in", href: "#" },
  cta = { label: "Get started", href: "#" },
}: {
  brand?: { name: string; href: string; logo?: React.ReactNode }
  nav?: NavItem[]
  /** The quiet button before the main one; null hides it. */
  signIn?: BlockAction | null
  cta?: BlockAction
}) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const close = () => setSheetOpen(false)
  const link = "inline-flex h-9 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
  const menus = nav.filter((item) => "items" in item)

  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 px-4 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6">
        <Logo brand={brand} />

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {nav.map((item) =>
            "items" in item ? (
              <NavMenu key={item.label} label={item.label} className={item.items.length > 3 ? "w-[34rem]" : "w-72"}>
                {item.items.length > 3 ? (
                  <div className="grid grid-cols-2 gap-1">
                    <MenuList items={item.items.slice(0, Math.ceil(item.items.length / 2))} />
                    <MenuList items={item.items.slice(Math.ceil(item.items.length / 2))} />
                  </div>
                ) : (
                  <MenuList items={item.items} />
                )}
                {item.promo && (
                  <a href={item.promo.href} className="mt-2 flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2.5 text-xs transition-colors hover:bg-muted">
                    <span>
                      <span className="font-medium">{item.promo.label}</span> <span className="text-muted-foreground">{item.promo.text}</span>
                    </span>
                    <span className="font-medium text-primary-text">Read more →</span>
                  </a>
                )}
              </NavMenu>
            ) : (
              <a key={item.label} href={item.href} className={link}>
                {item.label}
              </a>
            )
          )}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          {signIn && <Action action={signIn} variant="ghost" className="hidden sm:inline-flex" />}
          <Action action={cta} />
          <Sheet
            open={sheetOpen}
            onOpenChange={setSheetOpen}
            side="right"
            title="Menu"
            className="w-80"
            trigger={
              <Button variant="ghost" size="icon" aria-label="Open the menu" className="md:hidden">
                <Menu />
              </Button>
            }
            footer={
              <div className="grid w-full auto-cols-fr grid-flow-col gap-2">
                {signIn && <Action action={signIn} variant="outline" then={close} />}
                <Action action={cta} then={close} />
              </div>
            }
          >
            {/* -mx-2 with px-2 on each row: the text lines up with the title, the hover reaches a little past it. */}
            <div className="-mx-2 pb-4">
              {menus.length > 0 && (
                <Accordion
                  items={menus.map((item) => ({ value: item.label, title: item.label, content: <MenuList items={"items" in item ? item.items : []} onPick={close} /> }))}
                  classNames={{ item: "border-0", trigger: "px-2 text-sm", content: "px-0" }}
                />
              )}
              {nav.map((item) =>
                "items" in item ? null : (
                  <a key={item.label} href={item.href} onClick={close} className="flex items-center gap-2 rounded-md px-2 py-3 text-sm font-medium hover:bg-accent">
                    {item.icon && <item.icon className="size-4 text-muted-foreground" aria-hidden />}
                    {item.label}
                  </a>
                )
              )}
            </div>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export default WebsiteHeader
