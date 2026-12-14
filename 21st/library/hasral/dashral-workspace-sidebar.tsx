"use client"

import * as React from "react"
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowUpRightIcon, CheckIcon, ChevronDown, ChevronLeftIcon, ChevronRightIcon, ChevronsUpDown, CircleHelp, Columns3, FileText, Inbox, ListTodo, Loader2, Menu, Plus, Search, SearchIcon, SquarePen, Star, UserPlus, X, XIcon } from "lucide-react"
import { Dialog as DialogPrimitive, Dialog as SheetPrimitive, Direction, DropdownMenu as DropdownMenuPrimitive, Slot } from "radix-ui"
import { cva } from "class-variance-authority"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Command as CommandPrimitive } from "cmdk"

// ---- inlined from registry/dashral/lib/utils.ts ----
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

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

// ---- inlined from registry/dashral/scroll-shadow.tsx ----
type ScrollShadowProps<T extends React.ElementType> = {
  /** The element that scrolls. A `div` by default; pass `"ul"` for a list. */
  as?: T
  orientation?: "vertical" | "horizontal"
  /** Length of the fade at each edge, in px. */
  size?: number
  /**
   * Which edges fade while there's more that way: both (default), or only the end, for a list whose headings stick to
   * its top (a faded start would fade them too).
   */
  fade?: "both" | "end"
  /** Show the scrollbar as well as the fade. */
  scrollbar?: boolean
  /**
   * Horizontal only: round ‹ › buttons at an edge that has more to show, for mouse users without a trackpad.
   * Keyboard users reach hidden content by tabbing through it, which scrolls it into view.
   */
  arrows?: boolean
  /** How far one arrow click scrolls, in px. Defaults to 80% of the visible width. */
  step?: number
  ref?: React.Ref<HTMLElement>
} & Omit<React.ComponentPropsWithoutRef<T>, "as">

/**
 * A scroll area whose edges fade out while there's more to scroll that way, so the fade itself says the
 * content continues. The scrollbar is hidden unless you ask for it; wheel, trackpad, touch and keyboard
 * scrolling all still work.
 */
function ScrollShadow<T extends React.ElementType = "div">({
  as,
  orientation = "vertical",
  size = 40,
  fade: fadeEdges = "both",
  scrollbar = false,
  arrows = false,
  step,
  className,
  style,
  children,
  ref,
  ...props
}: ScrollShadowProps<T>) {
  const Component = (as ?? "div") as React.ElementType
  const node = React.useRef<HTMLElement | null>(null)
  const [edges, setEdges] = React.useState({ start: false, end: false })
  // Right to left (Arabic), a row starts at the right and scrollLeft runs from 0 down to minus the overflow.
  const [rtl, setRtl] = React.useState(false)
  const horizontal = orientation === "horizontal"

  React.useEffect(() => {
    const el = node.current
    if (!el) return
    const update = () => {
      const isRtl = horizontal && getComputedStyle(el).direction === "rtl"
      setRtl(isRtl)
      const position = horizontal ? Math.abs(el.scrollLeft) : el.scrollTop
      const max = horizontal ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight
      const start = position > 1
      const end = position < max - 1
      setEdges((current) => (current.start === start && current.end === end ? current : { start, end }))
    }
    update()
    el.addEventListener("scroll", update, { passive: true })
    // A resize (window, sidebar) or new content (an item added) changes what's out of view.
    const resize = new ResizeObserver(update)
    resize.observe(el)
    const mutations = new MutationObserver(update)
    mutations.observe(el, { childList: true, subtree: true })
    return () => {
      el.removeEventListener("scroll", update)
      resize.disconnect()
      mutations.disconnect()
    }
  }, [horizontal])

  const fade = `${size}px`
  const mask = `linear-gradient(${horizontal ? (rtl ? "to left" : "to right") : "to bottom"}, ${edges.start && fadeEdges === "both" ? "transparent" : "#000"}, #000 ${fade}, #000 calc(100% - ${fade}), ${edges.end ? "transparent" : "#000"})`

  const area = (
    <Component
      data-slot="scroll-shadow"
      data-orientation={orientation}
      {...props}
      ref={(el: HTMLElement | null) => {
        node.current = el
        if (typeof ref === "function") ref(el)
        else if (ref) (ref as React.RefObject<HTMLElement | null>).current = el
      }}
      className={cn(
        horizontal ? "overflow-x-auto" : "overflow-y-auto",
        !scrollbar && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
      style={{ ...style, maskImage: mask, WebkitMaskImage: mask }}
    >
      {children}
    </Component>
  )

  if (!horizontal || !arrows) return area

  const scroll = (direction: 1 | -1) => {
    const el = node.current
    if (!el) return
    const smooth = !reducedMotion()
    // Toward the end is to the left when the row reads right to left.
    el.scrollBy({ left: direction * (rtl ? -1 : 1) * (step ?? el.clientWidth * 0.8), behavior: smooth ? "smooth" : "auto" })
  }

  const arrow = "absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-background shadow-sm"
  return (
    <div data-slot="scroll-shadow-arrows" className="relative min-w-0">
      {area}
      {edges.start && (
        <Button variant="outline" size="icon-sm" tabIndex={-1} aria-hidden onClick={() => scroll(-1)} className={cn(arrow, "start-1")}>
          <ChevronLeftIcon className="rtl:-scale-x-100" />
        </Button>
      )}
      {edges.end && (
        <Button variant="outline" size="icon-sm" tabIndex={-1} aria-hidden onClick={() => scroll(1)} className={cn(arrow, "end-1")}>
          <ChevronRightIcon className="rtl:-scale-x-100" />
        </Button>
      )}
    </div>
  )
}

export { ScrollShadow };

// ---- inlined from registry/dashral/dialog.tsx ----
type DialogSize = "sm" | "md" | "lg" | "xl"

const sizes: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
}

type DialogProps = Omit<React.ComponentProps<typeof DialogPrimitive.Root>, "children"> & {
  /** What opens it, e.g. a button. Leave it out to open it yourself with open and onOpenChange. */
  trigger?: React.ReactElement
  /** Required, so screen readers can name the dialog; hide it with classNames.title "sr-only" if the design has none. */
  title: React.ReactNode
  description?: React.ReactNode
  /** The body. */
  children?: React.ReactNode
  /** Buttons at the bottom; wrap a Cancel button in DialogClose to close the dialog. */
  footer?: React.ReactNode
  /** Makes the body and footer one <form>, e.g. { onSubmit } or { action }: Enter submits, a submit button in the footer works. */
  form?: React.ComponentProps<"form">
  size?: DialogSize
  /** The × in the corner. */
  showCloseButton?: boolean
  /** The panel's classes. */
  className?: string
  classNames?: { header?: string; title?: string; description?: string; body?: string; footer?: string }
}

/**
 * A window over the page that takes the focus until it's closed, in one tag: a trigger, a title and description, the
 * body as children and buttons in the footer. Give it form props and the whole thing is a form.
 */
function Dialog({
  trigger,
  title,
  description,
  children,
  footer,
  form,
  size = "md",
  showCloseButton = true,
  className,
  classNames,
  ...props
}: DialogProps) {
  const portalContainer = usePortalContainer()
  const { t } = useLocale()
  const inner = (
    <>
      <div data-slot="dialog-header" className={cn("flex flex-col gap-2 text-center sm:text-start", classNames?.header)}>
        <DialogPrimitive.Title
          data-slot="dialog-title"
          className={cn("font-heading text-lg leading-none font-medium tracking-[-0.02em]", classNames?.title)}
        >
          {title}
        </DialogPrimitive.Title>
        {description ? (
          <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-sm text-muted-foreground", classNames?.description)}>
            {description}
          </DialogPrimitive.Description>
        ) : null}
      </div>
      {/* Only the middle scrolls when the dialog is taller than the screen: the title and the buttons stay in view. */}
      <ScrollShadow
        data-slot="dialog-body"
        size={24}
        className={cn("-mx-6 -my-1 grid min-h-0 flex-1 gap-4 overscroll-contain px-6 py-1", classNames?.body)}
      >
        {children}
      </ScrollShadow>
      {footer && (
        <div data-slot="dialog-footer" className={cn(
            // Side by side, each taking its share, on a phone too; the main one wraps above only when the labels can't share a line.
            "flex flex-wrap-reverse gap-2 sm:flex-wrap sm:justify-end [&>*]:min-w-fit [&>*]:flex-1 sm:[&>*]:flex-none",
            classNames?.footer
          )}>
          {footer}
        </div>
      )}
    </>
  )

  return (
    <DialogPrimitive.Root data-slot="dialog" {...props}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal container={portalContainer}>
        <DialogOverlay />
        <DialogPrimitive.Content
          data-slot="dialog-content"
          // Without a description, say so explicitly: otherwise Radix warns that one is missing.
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg border bg-background p-6 shadow-lg data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:blur-in-[2px] data-[state=open]:duration-(--duration-standard) data-[state=open]:ease-spring data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-(--duration-fast) data-[state=closed]:ease-exit motion-reduce:blur-in-0",
            sizes[size],
            className
          )}
        >
          {form ? (
            <form {...form} className={cn("flex min-h-0 flex-1 flex-col gap-4", form.className)}>
              {inner}
            </form>
          ) : (
            inner
          )}
          {showCloseButton && (
            <DialogPrimitive.Close className="absolute top-4 end-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:size-4">
              <XIcon />
              <span className="sr-only">{t("close")}</span>
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Closes the dialog it's in: wrap a button in the footer, e.g. <DialogClose asChild><Button>Cancel</Button></DialogClose>. */
function DialogClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] duration-(--duration-standard) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

export { Dialog, DialogClose, type DialogProps, type DialogSize };

// ---- inlined from registry/dashral/command.tsx ----
/** Building block: the root, for a list of your own (Combobox and MultiSelect are built from these). */
function CommandRoot({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-md bg-popover text-popover-foreground",
        className
      )}
      {...props}
    />
  )
}

type CommandAction = {
  label: React.ReactNode
  /** What the search matches; the label when it's text. */
  value?: string
  /** More words that find it, e.g. synonyms. */
  keywords?: string[]
  icon?: React.ReactNode
  /**
   * The keys that do the same, shown at the end: text such as "⌘S", or key caps, e.g. a sequence pressed one after the
   * other as <><Kbd size="sm">G</Kbd><Kbd size="sm">O</Kbd></>.
   */
  shortcut?: React.ReactNode
  /** At the end instead of a shortcut, e.g. a "Pro" badge. */
  badge?: React.ReactNode
  disabled?: boolean
  onSelect?: () => void
}

type CommandSection = { heading?: React.ReactNode; items: CommandAction[] }

type CommandProps = Omit<React.ComponentProps<typeof CommandPrimitive>, "children"> & {
  groups: CommandSection[]
  placeholder?: string
  /** Shown when nothing matches. */
  emptyText?: React.ReactNode
}

function CommandBody({ groups, placeholder, emptyText }: Pick<CommandProps, "groups" | "placeholder" | "emptyText">) {
  return (
    <>
      <CommandInput placeholder={placeholder} />
      <CommandList>
        <CommandEmpty>{emptyText}</CommandEmpty>
        {groups.map((group, g) => (
          <React.Fragment key={g}>
            {g > 0 && !group.heading && <CommandSeparator />}
            <CommandGroup heading={group.heading}>
              {group.items.map((item, i) => (
                <CommandItem
                  key={i}
                  value={item.value ?? (typeof item.label === "string" ? item.label : undefined)}
                  keywords={item.keywords}
                  disabled={item.disabled}
                  onSelect={item.onSelect}
                >
                  {item.icon}
                  {item.label}
                  {item.badge ? <span className="ms-auto">{item.badge}</span> : item.shortcut ? <CommandShortcut>{item.shortcut}</CommandShortcut> : null}
                </CommandItem>
              ))}
            </CommandGroup>
          </React.Fragment>
        ))}
      </CommandList>
    </>
  )
}

/** A searchable list of actions on the page, in one tag: groups of items with icons and shortcuts. */
function Command({ groups, placeholder: placeholderProp, emptyText: emptyTextProp, className, ...props }: CommandProps) {
  const { t } = useLocale()
  const placeholder = placeholderProp ?? t("search")
  const emptyText = emptyTextProp ?? t("noResults")
  return (
    <CommandRoot className={cn("rounded-lg border shadow-md", className)} {...props}>
      <CommandBody groups={groups} placeholder={placeholder} emptyText={emptyText} />
    </CommandRoot>
  )
}

type CommandDialogProps = Omit<React.ComponentProps<typeof Dialog>, "title" | "children" | "footer" | "form"> & {
  groups: CommandSection[]
  placeholder?: string
  emptyText?: React.ReactNode
  /** Read out when it opens; not shown. */
  title?: string
  description?: string
}

/** A command palette: the same list in a dialog, e.g. on ⌘K. Open it with open / onOpenChange or a trigger. */
function CommandDialog({
  groups,
  placeholder: placeholderProp,
  emptyText: emptyTextProp,
  title: titleProp,
  description: descriptionProp,
  className,
  ...props
}: CommandDialogProps) {
  const { t } = useLocale()
  const description = descriptionProp ?? t("commandDescription")
  const title = titleProp ?? t("commandTitle")
  const emptyText = emptyTextProp ?? t("noResults")
  const placeholder = placeholderProp ?? t("commandPlaceholder")
  return (
    <Dialog
      title={title}
      description={description}
      showCloseButton={false}
      className={cn("top-[20%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg", className)}
      classNames={{ header: "sr-only" }}
      {...props}
    >
      <CommandRoot className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:size-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-2.5">
        <CommandBody groups={groups} placeholder={placeholder} emptyText={emptyText} />
      </CommandRoot>
    </Dialog>
  )
}

function CommandInput({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" cmdk-input-wrapper="" className="flex h-10 items-center gap-2 border-b px-3">
      <SearchIcon className="size-4 shrink-0 opacity-50" aria-hidden />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn("max-h-80 scroll-py-1 overflow-x-hidden overflow-y-auto", className)}
      {...props}
    />
  )
}

function CommandEmpty(props: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return <CommandPrimitive.Empty data-slot="command-empty" className="py-6 text-center text-sm text-muted-foreground" {...props} />
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return <CommandPrimitive.Separator data-slot="command-separator" className={cn("-mx-1 h-px bg-border", className)} {...props} />
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ms-auto flex items-center gap-1 text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Command, CommandDialog, CommandRoot, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator, type CommandProps, type CommandDialogProps, type CommandAction, type CommandSection };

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

// ---- inlined from registry/dashral/lib/use-indicator.ts ----
export type IndicatorRect = { x: number; y: number; width: number; height: number }

// Shared by the apps (the website and the dashboards): sliding highlights, underlines and markers.

/**
 * Where the active element (`selector`, e.g. "[aria-current=page]") sits inside the container, so an indicator can
 * slide to it. Re-measures when the container resizes or anything inside it changes (a new page, a toggled option).
 * Null when nothing matches.
 */
export function useIndicator<T extends HTMLElement>(selector: string) {
  const ref = useRef<T>(null)
  const [rect, setRect] = useState<IndicatorRect | null>(null)

  useLayoutEffect(() => {
    const container = ref.current
    if (!container) return
    const measure = () => {
      // The first match that shows: not hidden (display: none) and not in a closed section (inert).
      const active = [...container.querySelectorAll<HTMLElement>(selector)].find((el) => el.offsetParent !== null && !el.closest("[inert]"))
      if (!active) return setRect(null)
      const box = container.getBoundingClientRect()
      const item = active.getBoundingClientRect()
      // Plus the container's scroll, for indicators inside something that scrolls (a long menu), and minus its border:
      // the indicator is placed from inside the border (top-0 left-0), the boxes are measured from outside it.
      const next = {
        x: item.left - box.left + container.scrollLeft - container.clientLeft,
        y: item.top - box.top + container.scrollTop - container.clientTop,
        width: item.width,
        height: item.height,
      }
      setRect((current) =>
        current && current.x === next.x && current.y === next.y && current.width === next.width && current.height === next.height ? current : next
      )
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(container)
    const changes = new MutationObserver(measure)
    changes.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-current", "aria-pressed", "aria-checked", "data-state", "data-nav-current", "hidden", "inert"] })
    return () => {
      resize.disconnect()
      changes.disconnect()
    }
  }, [selector])

  return [ref, rect] as const
}

/**
 * Classes for the sliding indicator itself: it glides to its new place (--duration-considered, --ease-standard: off
 * quickly, then a long, soft stop, no bounce), or just moves with reduced motion. Every sliding highlight uses it.
 */
export const indicatorMotion =
  "pointer-events-none absolute top-0 left-0 transition-[translate,width,height] duration-(--duration-considered) ease-standard motion-reduce:transition-none"

/** A workspace in the switcher; `tile` is the classes of its letter tile. */
export type Workspace = { id: string; name: string; initials?: string; tile?: string }
/** A project; `color` is the class of its square. */
export type WorkspaceProject = { id: string; name: string; color: string }
export type WorkspaceView = { id: string; label: string; icon: React.ReactNode }
/** A starred page: `to` is where it goes, a page id like the sidebar's own ("q4/board"). */
export type WorkspaceFavorite = { to: string; label: string }
/** The buttons that don't navigate. */
export type WorkspaceAction = "new-issue" | "create-workspace" | "invite" | "help"

const sampleWorkspaces: Workspace[] = [
  { id: "acme", name: "Acme Inc.", initials: "A", tile: "bg-primary text-primary-foreground" },
  { id: "nusantara", name: "PT Nusantara", initials: "N", tile: "bg-success text-success-foreground" },
]
const sampleProjects: WorkspaceProject[] = [
  { id: "web", name: "Website", color: "bg-info" },
  { id: "mobile", name: "Mobile app", color: "bg-highlight" },
  { id: "q4", name: "Q4 launch", color: "bg-warning" },
]
const sampleFavorites: WorkspaceFavorite[] = [
  { to: "q4/board", label: "Q4 launch board" },
  { to: "web/docs", label: "Website specs" },
]
const colors = ["bg-info", "bg-highlight", "bg-success", "bg-warning", "bg-destructive"]
const sampleViews: WorkspaceView[] = [
  { id: "issues", label: "Issues", icon: <ListTodo /> },
  { id: "board", label: "Board", icon: <Columns3 /> },
  { id: "docs", label: "Docs", icon: <FileText /> },
]

/** A titled part of the sidebar that folds away, its height easing open and closed. */
function Section({
  label,
  expanded,
  onToggle,
  action,
  children,
}: {
  label: string
  expanded: boolean
  onToggle: () => void
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="mt-4">
      <div className="group flex items-center">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={onToggle}
          className="flex h-7 flex-1 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {label}
          <ChevronDown aria-hidden className={cn("size-3 transition-transform duration-(--duration-standard) ease-standard", !expanded && "-rotate-90 rtl:rotate-90")} />
        </button>
        {action}
      </div>
      <div
        inert={!expanded || undefined}
        className="grid transition-[grid-template-rows] duration-(--duration-standard) ease-standard motion-reduce:transition-none"
        style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
      >
        <ul className="grid min-h-0 gap-0.5 overflow-hidden">{children}</ul>
      </div>
    </div>
  )
}

/**
 * A project tool's sidebar, like Linear's or Notion's: the workspace switcher and new-item button, search, your inbox
 * and issues, then Favorites and Projects that fold away. Each project opens to its views, and + adds one. Replace
 * your workspaces, projects, views and favorites through props. Pages are ids: "inbox", "mine" and "<project>/<view>";
 * the one you're on is controllable, with `onNavigate`. + calls `onAddProject`, which may return the stored project.
 */
export function WorkspaceSidebar({
  workspaces = sampleWorkspaces,
  workspace: workspaceProp,
  onWorkspaceChange,
  projects: projectsProp = sampleProjects,
  views = sampleViews,
  favorites = sampleFavorites,
  inbox = 4,
  current: currentProp,
  onNavigate,
  onAddProject,
  onAction,
}: {
  workspaces?: Workspace[]
  /** The workspace you're in, by id (the sidebar keeps it without it). */
  workspace?: string
  onWorkspaceChange?: (id: string) => void
  projects?: WorkspaceProject[]
  /** The views every project opens to. */
  views?: WorkspaceView[]
  favorites?: WorkspaceFavorite[]
  /** The count beside Inbox; 0 hides it. */
  inbox?: number
  current?: string
  onNavigate?: (page: string) => void
  /** Called with the new project; return the one you stored (its real id) or throw to take it back. */
  onAddProject?: (project: WorkspaceProject) => WorkspaceProject | void | Promise<WorkspaceProject | void>
  onAction?: (action: WorkspaceAction) => void
}) {
  const [ownWorkspace, setOwnWorkspace] = useState(workspaces[0]?.id ?? "")
  const workspace = workspaceProp ?? ownWorkspace
  const setWorkspace = (id: string) => {
    setOwnWorkspace(id)
    onWorkspaceChange?.(id)
  }
  // Your projects, re-read when you pass new ones.
  const [projects, setProjects] = useState(projectsProp)
  const [lastProjects, setLastProjects] = useState(projectsProp)
  if (projectsProp !== lastProjects) {
    setLastProjects(projectsProp)
    setProjects(projectsProp)
  }
  const first = projects[0] ? `${projects[0].id}/${views[1]?.id ?? views[0]?.id}` : "inbox"
  const [ownCurrent, setOwnCurrent] = useState(first)
  const current = currentProp ?? ownCurrent
  const [open, setOpen] = useState<string[]>(["favorites", "projects", first.split("/")[0]!])
  const [search, setSearch] = useState(false)
  const [navRef, highlight] = useIndicator<HTMLElement>("[aria-current=page]")
  const active = workspaces.find((w) => w.id === workspace) ?? workspaces[0] ?? { id: "", name: "" }
  const tile = (w: Workspace) => w.tile ?? "bg-primary text-primary-foreground"

  const toggle = (id: string) => setOpen(open.includes(id) ? open.filter((o) => o !== id) : [...open, id])
  const row =
    "relative flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm text-muted-foreground outline-none transition-colors hover:bg-sidebar-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-[current=page]:text-foreground aria-[current=page]:font-medium [&>svg]:size-4 [&>svg]:shrink-0"
  const link = (id: string, label: string, icon: React.ReactNode, extra?: React.ReactNode) => (
    <button type="button" aria-current={current === id ? "page" : undefined} onClick={() => pick(id)} className={row}>
      {icon}
      <span className="flex-1 truncate text-start">{label}</span>
      {extra}
    </button>
  )

  const [sheet, setSheet] = useState(false)
  const pick = (id: string) => {
    setOwnCurrent(id)
    onNavigate?.(id)
    setSheet(false)
  }

  async function addProject() {
    const draft = { id: `p${Date.now()}`, name: "Untitled project", color: colors[projects.length % colors.length]! }
    const before = projects
    setProjects([...projects, draft])
    setOpen([...open, "projects", draft.id])
    try {
      const stored = (await onAddProject?.(draft)) || draft
      if (stored !== draft) setProjects((list) => list.map((p) => (p.id === draft.id ? stored : p)))
      setOpen((list) => [...list, stored.id])
      pick(`${stored.id}/${views[0]?.id}`)
    } catch {
      setProjects(before)
    }
  }

  // In the sheet, its close button sits in the top row with the others (the sheet's own would cover New issue).
  const body = (inSheet: boolean) => (
    <>
      <div className="flex items-center gap-1 p-3 pb-2">
        <DropdownMenu
          align="start"
          className="w-56"
          trigger={
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-2 rounded-md p-1.5 text-start outline-none transition-colors hover:bg-sidebar-accent/60 focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:bg-sidebar-accent"
            >
              <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold", tile(active))}>
                {active.initials ?? active.name[0]}
              </span>
              <span className="truncate text-sm font-semibold">{active.name}</span>
              <ChevronsUpDown className="ms-auto size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            </button>
          }
          items={[
            {
              type: "radio",
              value: workspace,
              onValueChange: setWorkspace,
              options: workspaces.map((w) => ({
                value: w.id,
                label: w.name,
                icon: (
                  <span aria-hidden className={cn("flex size-5 items-center justify-center rounded-[calc(var(--radius)*2/7)] text-[10px] font-bold", tile(w))}>
                    {w.initials ?? w.name[0]}
                  </span>
                ),
              })),
            },
            { type: "separator" },
            { label: "Create workspace", icon: <Plus />, onSelect: () => onAction?.("create-workspace") },
          ]}
        />
        <Button variant="ghost" size="icon-sm" aria-label="New issue" onClick={() => onAction?.("new-issue")} className="text-muted-foreground">
          <SquarePen />
        </Button>
        {inSheet && (
          <SheetClose asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Close the menu" className="text-muted-foreground">
              <X />
            </Button>
          </SheetClose>
        )}
      </div>

      <nav ref={navRef} aria-label="Workspace" className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {highlight && (
          <span
            aria-hidden
            className={cn(indicatorMotion, "rounded-md bg-sidebar-accent")}
            style={{ translate: `${highlight.x}px ${highlight.y}px`, width: highlight.width, height: highlight.height }}
          />
        )}
        <ul className="grid gap-0.5">
          <li>
            <button type="button" onClick={() => setSearch(true)} className={row}>
              <Search />
              <span className="flex-1 text-start">Search</span>
            </button>
          </li>
          <li>{link("inbox", "Inbox", <Inbox />, inbox > 0 && <span className="text-xs text-muted-foreground tabular-nums">{inbox}</span>)}</li>
          <li>{link("mine", "My issues", <ListTodo />)}</li>
        </ul>

        {favorites.length > 0 && (
          <Section label="Favorites" expanded={open.includes("favorites")} onToggle={() => toggle("favorites")}>
            {favorites.map((f) => (
              <li key={f.to}>{link(f.to, f.label, <Star className="fill-warning text-warning" />)}</li>
            ))}
          </Section>
        )}

        <Section
          label="Projects"
          expanded={open.includes("projects")}
          onToggle={() => toggle("projects")}
          action={
            <Button variant="ghost" size="icon-sm" aria-label="New project" onClick={addProject} className="size-7 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100">
              <Plus />
            </Button>
          }
        >
          {projects.map((project) => {
            const expanded = open.includes(project.id)
            return (
              <li key={project.id}>
                <button type="button" aria-expanded={expanded} onClick={() => toggle(project.id)} className={cn(row, current.startsWith(`${project.id}/`) && !expanded && "text-foreground")}>
                  <span aria-hidden className={cn("size-2.5 shrink-0 rounded-[3px]", project.color)} />
                  <span className="flex-1 truncate text-start">{project.name}</span>
                  <ChevronDown aria-hidden className={cn("size-3.5 transition-transform duration-(--duration-standard) ease-standard", !expanded && "-rotate-90 rtl:rotate-90")} />
                </button>
                <div
                  inert={!expanded || undefined}
                  className="grid transition-[grid-template-rows] duration-(--duration-standard) ease-standard motion-reduce:transition-none"
                  style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
                >
                  <ul className="ms-3 grid min-h-0 overflow-hidden border-s ps-2">
                    {views.map((view) => (
                      // The space sits on each row, so a closed list has no height at all (no stub of its line).
                      <li key={view.id} className="pt-0.5">
                        {link(`${project.id}/${view.id}`, view.label, view.icon)}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            )
          })}
        </Section>
      </nav>

      <div className="grid gap-0.5 border-t p-3">
        <button type="button" onClick={() => onAction?.("invite")} className={row}>
          <UserPlus />
          Invite people
        </button>
        <button type="button" onClick={() => onAction?.("help")} className={row}>
          <CircleHelp />
          Help and support
        </button>
      </div>

      <CommandDialog
        open={search}
        onOpenChange={setSearch}
        placeholder="Search projects and views…"
        groups={[
          {
            heading: "Projects",
            items: projects.flatMap((project) =>
              views.map((view) => ({
                label: `${project.name} · ${view.label}`,
                icon: view.icon,
                onSelect: () => {
                  setOpen([...new Set([...open, "projects", project.id])])
                  pick(`${project.id}/${view.id}`)
                  setSearch(false)
                },
              }))
            ),
          },
        ]}
      />
    </>
  )

  return (
    <>
      {/* Phones: a top bar, and the same sidebar in a sheet. */}
      <div className="flex h-14 items-center gap-3 border-b bg-sidebar px-4 md:hidden">
        <Button variant="ghost" size="icon" aria-label="Open the menu" onClick={() => setSheet(true)}>
          <Menu />
        </Button>
        <span className="truncate text-sm font-semibold">{active.name}</span>
      </div>
      <Sheet
        open={sheet}
        onOpenChange={setSheet}
        side="left"
        title="Menu"
        padding="none"
        showCloseButton={false}
        className="w-72 bg-sidebar"
        classNames={{ header: "sr-only", body: "flex flex-col" }}
      >
        {sheet && body(true)}
      </Sheet>
      <aside aria-label="Sidebar" className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-e bg-sidebar md:flex">
        {!sheet && body(false)}
      </aside>
    </>
  )
}

export default WorkspaceSidebar
