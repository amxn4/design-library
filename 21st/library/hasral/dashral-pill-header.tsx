"use client"

import * as React from "react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRight, Loader2, Menu, Moon, Sparkles, Star, Sun, XIcon } from "lucide-react"
import { Dialog as SheetPrimitive, Direction, Slot } from "radix-ui"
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

/** A link in the pill; `badge` is a short word beside it ("New"). */
export type PillLink = { title: string; href: string; badge?: string }
/** A button: a link with `href`, or `onClick`. */
export type BlockAction = { label: string; href?: string; onClick?: () => void }

const sampleLinks: PillLink[] = [
  { title: "Components", href: "#" },
  { title: "Blocks", href: "#" },
  { title: "Templates", href: "#" },
  { title: "Pro", href: "#", badge: "New" },
  { title: "Pricing", href: "#" },
]

/** GitHub's mark (lucide no longer ships brand icons). */
function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

/** An action as a button: a link when it has an href. */
function Action({ action, className, variant, then, children }: { action: BlockAction; className: string; variant?: "outline"; then?: () => void; children?: React.ReactNode }) {
  const content = (
    <>
      {action.label}
      {children}
    </>
  )
  return action.href ? (
    <Button variant={variant} size="sm" className={className} asChild>
      <a href={action.href} onClick={then}>
        {content}
      </a>
    </Button>
  ) : (
    <Button
      variant={variant}
      size="sm"
      className={className}
      onClick={() => {
        action.onClick?.()
        then?.()
      }}
    >
      {content}
    </Button>
  )
}

/**
 * A website header with the links in a pill in the middle — a highlight slides to the page you're on — a GitHub star
 * count, the theme, and sign in beside the main action. On phones the links move into a sheet. The theme button
 * toggles the `dark` class on <html>; pass `onToggleTheme` to use your own (next-themes, say). The brand, links,
 * GitHub repository and actions come from props; the page you're on is controllable, with `onNavigate`.
 */
export function PillHeader({
  brand = { name: "Acme", href: "#" },
  links = sampleLinks,
  current: currentProp,
  onNavigate,
  github = { href: "#", stars: 786 },
  signIn = { label: "Sign in", href: "#" },
  cta = { label: "Get started", href: "#" },
  onToggleTheme,
}: {
  brand?: { name: string; href: string; logo?: React.ReactNode }
  links?: PillLink[]
  /** The link you're on, by title (the header keeps it without it). */
  current?: string
  /** Called with the link's title; links to "#" stay on the page. */
  onNavigate?: (title: string) => void
  /** The star button; null hides it. */
  github?: { href: string; stars: number } | null
  /** null hides it. */
  signIn?: BlockAction | null
  cta?: BlockAction
  onToggleTheme?: () => void
}) {
  const [ownCurrent, setOwnCurrent] = useState(links[1]?.title ?? links[0]?.title ?? "")
  const current = currentProp ?? ownCurrent
  const [dark, setDark] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [navRef, highlight] = useIndicator<HTMLElement>("[aria-current=page]")

  useEffect(() => setDark(document.documentElement.classList.contains("dark")), [])

  function toggleTheme() {
    if (onToggleTheme) return onToggleTheme()
    const next = !document.documentElement.classList.contains("dark")
    document.documentElement.classList.toggle("dark", next)
    setDark(next)
  }

  const go = (link: PillLink) => (event: React.MouseEvent) => {
    if (link.href === "#") event.preventDefault()
    setOwnCurrent(link.title)
    onNavigate?.(link.title)
    setSheetOpen(false)
  }
  const close = () => setSheetOpen(false)

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <a href={brand.href} className="flex items-center gap-2 justify-self-start rounded-md text-lg font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
          {brand.logo ?? (
            <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-foreground text-background">
              <Sparkles className="size-3.5" />
            </span>
          )}
          {brand.name}
        </a>

        {/* The links, in a pill; the highlight slides to the current one. */}
        <nav ref={navRef} aria-label="Main" className="relative hidden items-center gap-0.5 rounded-[calc(var(--radius)*8/7_+_min(5px,var(--radius)))] border bg-muted/60 p-1 lg:flex">
          {highlight && (
            <span
              aria-hidden
              className={cn(indicatorMotion, "rounded-[calc(var(--radius)*8/7)] bg-background shadow-xs dark:bg-accent")}
              style={{ translate: `${highlight.x}px ${highlight.y}px`, width: highlight.width, height: highlight.height }}
            />
          )}
          {links.map((link) => (
            <a
              key={link.title}
              href={link.href}
              onClick={go(link)}
              aria-current={current === link.title ? "page" : undefined}
              className={cn(
                "relative flex h-8 items-center gap-1.5 rounded-[calc(var(--radius)*8/7)] px-3.5 text-[13px] font-medium transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
                current === link.title ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {link.title}
              {link.badge && <span className="rounded-[calc(var(--radius)*4/7)] border border-primary/25 bg-primary/10 px-1.5 text-[10px] font-semibold text-primary-text">{link.badge}</span>}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 justify-self-end">
          {github && (
            <a
              href={github.href}
              className="hidden h-8 items-center rounded-[calc(var(--radius)*8/7)] border bg-card text-[13px] font-medium shadow-xs transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 md:inline-flex"
            >
              <span className="flex items-center gap-1.5 px-3">
                <GitHubMark className="size-3.5" /> Star
              </span>
              <span className="flex h-full items-center gap-1 border-s px-3 text-muted-foreground tabular-nums">
                <Star className="size-3 fill-current text-warning" aria-hidden />
                {new Intl.NumberFormat("en-US", { notation: "compact" }).format(github.stars)}
              </span>
            </a>
          )}
          <Button variant="ghost" size="icon-sm" className="rounded-[calc(var(--radius)*8/7)]" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}>
            {dark ? <Sun /> : <Moon />}
          </Button>
          {signIn && <Action action={signIn} variant="outline" className="hidden rounded-[calc(var(--radius)*8/7)] px-3.5 sm:inline-flex" />}
          <Action action={cta} className="hidden rounded-[calc(var(--radius)*8/7)] px-3.5 sm:inline-flex">
            <ArrowUpRight aria-hidden />
          </Action>
          <Sheet
            open={sheetOpen}
            onOpenChange={setSheetOpen}
            side="right"
            title="Menu"
            className="w-80"
            trigger={
              <Button variant="ghost" size="icon-sm" className="rounded-[calc(var(--radius)*8/7)] lg:hidden" aria-label="Open the menu">
                <Menu />
              </Button>
            }
            footer={
              <div className="grid w-full auto-cols-fr grid-flow-col gap-2">
                {signIn && <Action action={signIn} variant="outline" className="h-9 rounded-[calc(var(--radius)*9/7)]" then={close} />}
                <Action action={cta} className="h-9 rounded-[calc(var(--radius)*9/7)]" then={close}>
                  <ArrowUpRight aria-hidden />
                </Action>
              </div>
            }
          >
            <nav aria-label="Main" className="grid gap-1">
              {links.map((link) => (
                <a
                  key={link.title}
                  href={link.href}
                  onClick={go(link)}
                  aria-current={current === link.title ? "page" : undefined}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent aria-[current=page]:bg-accent"
                >
                  {link.title}
                  {link.badge && <span className="rounded-[calc(var(--radius)*4/7)] bg-primary/10 px-1.5 text-[10px] font-semibold text-primary-text">{link.badge}</span>}
                </a>
              ))}
            </nav>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export default PillHeader
