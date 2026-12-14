"use client"

import * as React from "react"
import { useId, useState } from "react"
import { Check, ChevronDown, Loader2, PartyPopper, X } from "lucide-react"
import { Direction, Progress as ProgressPrimitive, Slot } from "radix-ui"
import { cva } from "class-variance-authority"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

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

// ---- inlined from registry/dashral/progress.tsx ----
type ControlColor = "primary" | "neutral" | "info" | "success" | "warning" | "destructive" | "highlight"

// The track behind the bar. Every class is written out in full so Tailwind finds it.
const trackColors: Record<ControlColor, string> = {
  primary: "bg-primary/15",
  neutral: "bg-foreground/15",
  info: "bg-info/15",
  success: "bg-success/15",
  warning: "bg-warning/15",
  destructive: "bg-destructive/15",
  highlight: "bg-highlight/15",
}

// The bar. Every class is written out in full so Tailwind finds it.
const barColors: Record<ControlColor, string> = {
  primary: "bg-primary",
  neutral: "bg-foreground",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  highlight: "bg-highlight",
}

function Progress({
  className,
  classNames,
  color = "primary",
  value,
  ...props
}: Omit<React.ComponentProps<typeof ProgressPrimitive.Root>, "color"> & {
  /** The bar's color; the track is a pale version of it. */
  color?: ControlColor
  classNames?: { indicator?: string }
}) {
  const { dir } = useLocale()
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn("relative h-2 w-full overflow-hidden rounded-full", trackColors[color], className)}
      value={value}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        // Fills from the start (the left, or the right in Arabic) when it first shows, then follows its value.
        className={cn(
          "h-full w-full flex-1 animate-in rounded-full transition-all duration-(--duration-considered) ease-enter slide-in-from-start-full motion-reduce:animate-none",
          barColors[color],
          classNames?.indicator
        )}
        style={{ transform: `translateX(${dir === "rtl" ? "" : "-"}${100 - (value ?? 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress };

// The products named here are real ones, as examples: their names are their owners' trademarks, no affiliation implied. Put in the tools your product really works with.
const brands = { payments: "Stripe", store: "Shopify", chat: "Slack" }

/** A step: what it is, its action's label (and where it goes, or onAction hears it), and about how long it takes. */
export type Task = { id: string; title: string; text: string; action: string; href?: string; minutes: number }

const sampleTasks: Task[] = [
  { id: "account", title: "Create your workspace", text: "Name it and pick your time zone, so every report starts its day when yours does.", action: "Open settings", minutes: 1 },
  { id: "source", title: "Connect a data source", text: `${brands.payments}, ${brands.store} or Postgres. We backfill the last 12 months, so your charts aren't empty.`, action: `Connect ${brands.payments}`, minutes: 2 },
  { id: "dashboard", title: "Build your first dashboard", text: "Start from a template or drag charts onto a blank board. You can change everything later.", action: "Choose a template", minutes: 5 },
  { id: "team", title: "Invite your team", text: "Teammates see the same numbers and can comment on any chart. Viewers are always free.", action: "Invite people", minutes: 1 },
  { id: "alert", title: "Set up an alert", text: `Get one message when a number moves, in email or ${brands.chat}, instead of checking all day.`, action: "Create an alert", minutes: 2 },
]

/**
 * A getting-started card: the steps to a working setup, with progress. Tick a step, or do it from its action;
 * the next open step unfolds. Finishing them all shows a small celebration, and the card can be hidden and
 * brought back. Every part comes from props: your steps, which are done (controllable), and handlers for each step's
 * action and for hiding the card.
 */
export function OnboardingChecklist({
  title = "Get started with Acme",
  tasks = sampleTasks,
  done: doneProp,
  onDoneChange,
  onAction,
  hidden: hiddenProp,
  onHiddenChange,
  finished: finishedText = { title: "You're all set", description: "Your workspace is ready. Here's to fewer spreadsheets.", note: "Five steps, done. Your first weekly report goes out on Monday at 9 AM." },
  hiddenNote = "Getting started is hidden. It's in Help whenever you want it.",
}: {
  title?: React.ReactNode
  tasks?: Task[]
  /** The steps done, by id (the card keeps them without it). */
  done?: string[]
  onDoneChange?: (done: string[]) => void
  /** A step's action button: go do it. Without it (and without an href), the button marks the step done. */
  onAction?: (task: Task) => void
  hidden?: boolean
  onHiddenChange?: (hidden: boolean) => void
  finished?: { title: string; description: string; note?: string }
  hiddenNote?: string
}) {
  const [ownDone, setOwnDone] = useState<string[]>(["account"])
  const done = doneProp ?? ownDone
  const setDone = (next: string[]) => {
    setOwnDone(next)
    onDoneChange?.(next)
  }
  const [open, setOpen] = useState<string | null>(() => tasks.find((task) => !done.includes(task.id))?.id ?? null)
  const [ownHidden, setOwnHidden] = useState(false)
  const hidden = hiddenProp ?? ownHidden
  const setHidden = (next: boolean) => {
    setOwnHidden(next)
    onHiddenChange?.(next)
  }
  const id = useId()

  const count = tasks.filter((task) => done.includes(task.id)).length
  const finished = count === tasks.length
  const minutesLeft = tasks.filter((task) => !done.includes(task.id)).reduce((sum, task) => sum + task.minutes, 0)

  function toggle(taskId: string) {
    const next = done.includes(taskId) ? done.filter((d) => d !== taskId) : [...done, taskId]
    setDone(next)
    // Ticking a step moves you on to the next one still open.
    if (!done.includes(taskId)) setOpen(tasks.find((task) => !next.includes(task.id))?.id ?? null)
  }

  if (hidden)
    return (
      <section className="bg-background p-4 sm:p-6">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground">
          <span>{hiddenNote}</span>
          <Button size="sm" variant="ghost" onClick={() => setHidden(false)}>
            Show again
          </Button>
        </div>
      </section>
    )

  return (
    <section aria-labelledby={`${id}-title`} className="bg-background p-4 sm:p-6">
      <div className="mx-auto max-w-xl overflow-hidden rounded-xl border bg-card">
        <div className="flex items-start justify-between gap-3 p-5 pb-4">
          <div>
            <h2 id={`${id}-title`} className="font-semibold">
              {finished ? finishedText.title : title}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {finished ? finishedText.description : `${count} of ${tasks.length} done · about ${minutesLeft} minutes left`}
            </p>
          </div>
          <Button variant="ghost" size="icon-sm" aria-label="Hide getting started" className="-me-1.5 -mt-1" onClick={() => setHidden(true)}>
            <X />
          </Button>
        </div>
        <Progress value={(count / tasks.length) * 100} color={finished ? "success" : "primary"} className="mx-5 h-1.5 w-auto" aria-label={`${count} of ${tasks.length} steps done`} />

        {finished ? (
          <div className="grid justify-items-center gap-3 px-5 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-success/15 text-success-text animate-in zoom-in-75 fade-in-0 duration-(--duration-considered) ease-enter motion-reduce:animate-none">
              <PartyPopper className="size-6" aria-hidden />
            </span>
            {finishedText.note && <p className="max-w-xs text-sm text-muted-foreground">{finishedText.note}</p>}
            <Button size="sm" variant="outline" onClick={() => setHidden(true)}>
              Hide this card
            </Button>
          </div>
        ) : (
          <ol className="mt-3 border-t">
            {tasks.map((task, i) => {
              const isDone = done.includes(task.id)
              const isOpen = open === task.id
              return (
                <li key={task.id} className="border-b last:border-b-0">
                  <div className="flex items-center gap-3 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggle(task.id)}
                      aria-label={isDone ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
                      aria-pressed={isDone}
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full border transition-[background-color,border-color] duration-(--duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                        isDone ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 border-dashed hover:border-primary"
                      )}
                    >
                      <Check className={cn("size-3 transition-[opacity,scale] duration-(--duration-fast)", isDone ? "scale-100 opacity-100" : "scale-50 opacity-0")} strokeWidth={3} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : task.id)}
                      aria-expanded={isOpen}
                      aria-controls={`${id}-${task.id}`}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-start text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                    >
                      <span className={cn("flex-1 font-medium transition-colors", isDone && "text-muted-foreground line-through decoration-muted-foreground/50")}>
                        <span className="sr-only">Step {i + 1}: </span>
                        {task.title}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">{task.minutes} min</span>
                      <ChevronDown className={cn("size-4 text-muted-foreground transition-transform duration-(--duration-considered) ease-standard", isOpen && "rotate-180")} aria-hidden />
                    </button>
                  </div>
                  {/* Unfolds by its own height: the row's track grows from 0fr to 1fr. */}
                  <div
                    id={`${id}-${task.id}`}
                    className={cn("grid transition-[grid-template-rows] duration-(--duration-considered) ease-standard", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                    inert={!isOpen}
                  >
                    <div className="overflow-hidden">
                      <div className="ps-13 pe-5 pb-4">
                        <p className="text-sm text-muted-foreground">{task.text}</p>
                        <div className="mt-3 flex gap-2">
                          {isDone ? (
                            <Button size="sm" variant="outline" onClick={() => toggle(task.id)}>
                              Mark as not done
                            </Button>
                          ) : (
                            <>
                              {task.href ? (
                                <Button size="sm" asChild>
                                  <a href={task.href}>{task.action}</a>
                                </Button>
                              ) : (
                                <Button size="sm" onClick={() => (onAction ? onAction(task) : toggle(task.id))}>
                                  {task.action}
                                </Button>
                              )}
                              <Button size="sm" variant="ghost" onClick={() => toggle(task.id)}>
                                Skip
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </section>
  )
}

export default OnboardingChecklist
