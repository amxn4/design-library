"use client"

import * as React from "react"
import { useMemo, useRef, useState, type CSSProperties } from "react"
import { ArrowDown, ArrowUp, ArrowUpRightIcon, Check, CheckIcon, ChevronDown, ChevronDownIcon, ChevronLeft, ChevronLeftIcon, ChevronRight, ChevronRightIcon, ChevronUpIcon, ChevronsLeft, ChevronsRight, ChevronsUpDown, CircleCheck, CircleX, Clock, Download, Eye, EyeOff, FileSpreadsheet, FileText, ListFilter, Loader2, MinusIcon, MoreHorizontal, PackageCheck, Plus, PlusCircle, RotateCcw, Search, SearchX, Settings2, Truck, X } from "lucide-react"
import { Avatar as AvatarPrimitive, Checkbox as CheckboxPrimitive, Direction, DropdownMenu as DropdownMenuPrimitive, Label as LabelPrimitive, Select as SelectPrimitive, Slot, Tooltip as TooltipPrimitive } from "radix-ui"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { cva } from "class-variance-authority"
import { columnFacetingFeature, columnFilteringFeature, columnVisibilityFeature, constructFilterFn, createColumnHelper, createFacetedRowModel, createFacetedUniqueValues, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, filterFn_includesString, globalFilteringFeature, rowPaginationFeature, rowSelectionFeature, rowSortingFeature, sortFn_alphanumeric, sortFn_basic, sortFn_datetime, sortFn_text, tableFeatures, useTable, type Column, type ColumnDef, type ReactTable, type RowData } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"

// ---- inlined from registry/dashral/lib/utils.ts ----
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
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

// ---- inlined from registry/dashral/tooltip.tsx ----
type TooltipProps = Pick<React.ComponentProps<typeof TooltipPrimitive.Root>, "open" | "defaultOpen" | "onOpenChange"> &
  Omit<React.ComponentProps<typeof TooltipPrimitive.Trigger>, "children" | "content"> & {
  /** What the tooltip says. */
  content: React.ReactNode
  /** The element it describes; it must take a ref and focus (a button, a link). */
  children: React.ReactElement
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  /** Milliseconds the pointer rests before it opens. */
  delay?: number
  className?: string
}

/**
 * A short label for a control, shown on hover and keyboard focus, in one tag: `<Tooltip content="Copy"><Button …/></Tooltip>`.
 * Don't put anything in it people must read or press: touch screens never show it. Other props (a ref, handlers) go
 * on to the control, so a Tooltip can itself be another component's trigger.
 */
function Tooltip({ content, children, side, align, delay = 0, className, open, defaultOpen, onOpenChange, ...triggerProps }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delay}>
      <TooltipPrimitive.Root data-slot="tooltip" open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <TooltipPrimitive.Trigger
          asChild
          {...triggerProps}
          onFocus={(event) => {
            triggerProps.onFocus?.(event)
            // Only a focus you can see (the keyboard's) shows it, not one a script moved after a click: opening a
            // popover or dialog focuses what's inside, and its first control's tooltip would pop up on its own. The
            // focused element may be inside the trigger (a radio in its label), so ask it, not the trigger.
            if (!(event.target as Element).matches?.(":focus-visible")) event.preventDefault()
          }}
        >
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipContent side={side} align={align} className={className}>
          {content}
        </TooltipContent>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

function TooltipContent({
  className,
  sideOffset = 4,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  const portalContainer = usePortalContainer()
  return (
    <TooltipPrimitive.Portal container={portalContainer}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-fit rounded-md bg-foreground px-3 py-1.5 text-xs text-balance text-background data-[state=closed]:zoom-out-95 animate-in fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, type TooltipProps };

// ---- inlined from registry/dashral/avatar.tsx ----
type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl"
type AvatarStatus = "online" | "away" | "busy" | "offline"

const sizes: Record<AvatarSize, string> = {
  xs: "size-6 text-[10px]",
  sm: "size-7 text-xs",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
  xl: "size-16 text-lg",
}

const statusColors: Record<AvatarStatus, string> = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-destructive",
  offline: "bg-muted-foreground",
}

/** "Olivia Martin" → "OM"; one name gives one letter. */
const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")

type AvatarProps = Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, "children"> & {
  src?: string
  /** Who it is: the image's alt text, and the initials shown until (or instead of) the image. */
  name?: string
  /** The image's alt text, name by default. "" when the name is written beside the avatar, so it isn't read twice. */
  alt?: string
  /** Replaces the initials, e.g. an icon. */
  fallback?: React.ReactNode
  size?: AvatarSize
  shape?: "circle" | "square"
  /** A dot in the corner; its meaning is read out too. */
  status?: AvatarStatus
  classNames?: { image?: string; fallback?: string; status?: string }
}

/** A person's picture in one tag, with their initials while it loads or when there's none. */
function Avatar({ src, name, alt = name, fallback, size = "md", shape = "circle", status, className, classNames, ...props }: AvatarProps) {
  const radius = shape === "circle" ? "rounded-full" : "rounded-md"
  return (
    // With alt="", the name is written beside it: the avatar is decoration, so its initials aren't read out either.
    <span data-slot="avatar" aria-hidden={alt === "" || undefined} className={cn("relative inline-flex shrink-0", radius, sizes[size], className)}>
      <AvatarPrimitive.Root className={cn("flex size-full overflow-hidden", radius)} {...props}>
        {src && (
          <AvatarPrimitive.Image
            src={src}
            alt={alt ?? ""}
            // Fades in once loaded, over the fallback, instead of popping.
            className={cn("aspect-square size-full animate-in object-cover fade-in-0 duration-(--duration-standard) ease-enter", classNames?.image)}
          />
        )}
        <AvatarPrimitive.Fallback
          className={cn("flex size-full items-center justify-center bg-muted font-medium text-muted-foreground", radius, classNames?.fallback)}
        >
          {fallback ?? (name ? initials(name) : null)}
          {/* With no image, the initials alone don't say who it is. */}
          {!src && alt && <span className="sr-only">{alt}</span>}
        </AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
      {status && (
        <span
          className={cn(
            "absolute end-0 bottom-0 size-[28%] min-w-2 rounded-full ring-2 ring-card",
            statusColors[status],
            classNames?.status
          )}
        >
          <span className="sr-only">{status}</span>
        </span>
      )}
    </span>
  )
}

type AvatarGroupProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: (Pick<AvatarProps, "src" | "name" | "alt" | "fallback"> & { id?: string | number })[]
  /** Avatars shown before the rest collapse into "+N". */
  max?: number
  size?: AvatarSize
  /** Each avatar shows its name in a tooltip on hover or keyboard focus, and "+N" lists the rest. */
  showNames?: boolean
}

/**
 * Avatars overlapping in a row, in one tag. Shows the first `max` and a "+N" for the rest; give it a label for screen
 * readers, e.g. aria-label="5 people on this board".
 */
function AvatarGroup({ items, max, size = "md", showNames = false, className, ...props }: AvatarGroupProps) {
  const shown = max === undefined ? items : items.slice(0, max)
  const rest = items.slice(shown.length)
  // The one under the pointer (or focused) rises a little and comes to the front of the stack.
  const lift =
    "relative rounded-full transition-transform duration-(--duration-fast) ease-standard outline-none hover:z-10 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-0.5"
  const more = rest.length > 0 && (
    <span
      tabIndex={showNames ? 0 : undefined}
      className={cn(
        "flex shrink-0 items-center justify-center bg-muted font-medium text-muted-foreground tabular-nums ring-2 ring-card",
        lift,
        sizes[size]
      )}
    >
      +{rest.length}
    </span>
  )
  const restNames = rest.map((item) => item.name).filter(Boolean)
  return (
    <div data-slot="avatar-group" role="group" className={cn("flex items-center -space-x-2", className)} {...props}>
      {shown.map(({ id, ...item }, i) =>
        showNames && item.name ? (
          <Tooltip key={id ?? i} content={item.name}>
            {/* flex, not inline: an inline wrapper sits on a line of text, so an avatar with a picture and one with
                initials (or the +N) would settle at different heights. */}
            <span tabIndex={0} className={cn("flex", lift)}>
              <Avatar {...item} size={size} className="ring-2 ring-card" />
            </span>
          </Tooltip>
        ) : (
          <Avatar key={id ?? i} {...item} size={size} className={cn("ring-2 ring-card", lift)} />
        )
      )}
      {more && showNames && restNames.length > 0 ? (
        <Tooltip content={<span className="block max-w-56">{restNames.join(", ")}</span>}>{more}</Tooltip>
      ) : (
        more
      )}
    </div>
  )
}

export { Avatar, AvatarGroup, type AvatarProps, type AvatarGroupProps, type AvatarSize, type AvatarStatus };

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

// ---- inlined from registry/dashral/lib/export.ts ----
// Export rows as CSV or Excel (.xlsx), in the browser and with no library: a CSV writer, a small .xlsx writer (the
// spreadsheet's XML files in an uncompressed zip) and a download helper. Used by DataTable's export menu.

export type ExportCell = string | number | boolean | Date | null | undefined
export type ExportFormat = "csv" | "xlsx"

/**
 * A spreadsheet opens a CSV cell starting with = + - @ (or a tab or return) as a formula, which can run commands on
 * the reader's computer ("CSV injection"). Such text is kept as text with a leading apostrophe. Numbers are safe.
 */
function safeText(text: string) {
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
}

const pad = (n: number) => String(n).padStart(2, "0")
/** "2026-10-15", or "2026-10-15 14:30" when there's a time of day (in the reader's zone). */
function formatDate(date: Date) {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return date.getHours() || date.getMinutes() ? `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}` : day
}

/** Rows (the first one the header) as CSV text: comma-separated, quoted where needed, CRLF line ends. */
export function toCsv(rows: ExportCell[][]): string {
  const cell = (value: ExportCell) => {
    if (value === null || value === undefined) return ""
    const text = value instanceof Date ? formatDate(value) : typeof value === "string" ? safeText(value) : String(value)
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
  }
  return rows.map((row) => row.map(cell).join(",")).join("\r\n")
}

// ---------- .xlsx ----------

const escapeXml = (text: string) =>
  text.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")

/** "A", "B", … "Z", "AA" for a 0-based column index. */
function columnName(index: number) {
  let name = ""
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name
  return name
}

/** Excel's date number: days since 1899-12-30, in the reader's local time. */
const excelDate = (date: Date) => (date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000 + 25569

function sheetXml(rows: ExportCell[][]) {
  // Column widths from the longest text in each column (in characters), within reason.
  const widths: number[] = []
  rows.forEach((row) =>
    row.forEach((value, c) => {
      const length = value instanceof Date ? 16 : value === null || value === undefined ? 0 : String(value).length
      widths[c] = Math.max(widths[c] ?? 8, Math.min(60, length + 2))
    })
  )
  const body = rows
    .map((row, r) => {
      const cells = row
        .map((value, c) => {
          const ref = `${columnName(c)}${r + 1}`
          // Style 1 is the bold header.
          const header = r === 0 ? ' s="1"' : ""
          if (value === null || value === undefined || value === "") return ""
          if (typeof value === "number" && Number.isFinite(value)) return `<c r="${ref}"${header}><v>${value}</v></c>`
          if (typeof value === "boolean") return `<c r="${ref}" t="b"${header}><v>${value ? 1 : 0}</v></c>`
          // Style 2 is a date with its time, 3 a date alone.
          if (value instanceof Date) {
            const style = value.getHours() || value.getMinutes() ? 2 : 3
            return `<c r="${ref}" s="${style}"><v>${excelDate(value)}</v></c>`
          }
          // Text goes in as an inline string: Excel never reads it as a formula.
          return `<c r="${ref}" t="inlineStr"${header}><is><t xml:space="preserve">${escapeXml(String(value))}</t></is></c>`
        })
        .join("")
      return `<row r="${r + 1}">${cells}</row>`
    })
    .join("")
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    // The header row stays in view while scrolling.
    `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
    `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` +
    `<sheetData>${body}</sheetData></worksheet>`
  )
}

const stylesXml =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
  `<numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy-mm-dd hh:mm"/><numFmt numFmtId="165" formatCode="yyyy-mm-dd"/></numFmts>` +
  `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>` +
  `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
  `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
  `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
  `<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
  `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>` +
  `<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>` +
  `<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>` +
  `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>` +
  `</styleSheet>`

function workbookFiles(rows: ExportCell[][], sheetName: string): [string, string][] {
  // Sheet names: at most 31 characters, none of : \ / ? * [ ].
  const name = escapeXml(sheetName.replace(/[:\\/?*[\]]/g, " ").slice(0, 31) || "Sheet1")
  return [
    [
      "[Content_Types].xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
        `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
        `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    ],
    [
      "_rels/.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ],
    [
      "xl/workbook.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        `<sheets><sheet name="${name}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
        `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ],
    ["xl/worksheets/sheet1.xml", sheetXml(rows)],
    ["xl/styles.xml", stylesXml],
  ]
}

let crcTable: Uint32Array | undefined
function crc32(bytes: Uint8Array) {
  crcTable ??= Uint32Array.from({ length: 256 }, (_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    return c >>> 0
  })
  let crc = 0xffffffff
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff]! ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

/** Files in a zip archive, stored without compression (Excel reads that fine; the files are small). */
function zip(files: [string, string][]) {
  const encoder = new TextEncoder()
  const parts: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  for (const [name, text] of files) {
    const nameBytes = encoder.encode(name)
    const data = encoder.encode(text)
    const crc = crc32(data)
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true) // local file header
    local.setUint16(4, 20, true) // version needed
    local.setUint16(6, 0x0800, true) // UTF-8 names
    local.setUint32(14, crc, true)
    local.setUint32(18, data.length, true) // compressed size (stored)
    local.setUint32(22, data.length, true)
    local.setUint16(26, nameBytes.length, true)
    parts.push(new Uint8Array(local.buffer), nameBytes, data)

    const entry = new DataView(new ArrayBuffer(46))
    entry.setUint32(0, 0x02014b50, true) // central directory entry
    entry.setUint16(4, 20, true)
    entry.setUint16(6, 20, true)
    entry.setUint16(8, 0x0800, true)
    entry.setUint32(16, crc, true)
    entry.setUint32(20, data.length, true)
    entry.setUint32(24, data.length, true)
    entry.setUint16(28, nameBytes.length, true)
    entry.setUint32(42, offset, true)
    central.push(new Uint8Array(entry.buffer), nameBytes)
    offset += 30 + nameBytes.length + data.length
  }
  const centralSize = central.reduce((sum, part) => sum + part.length, 0)
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true) // end of central directory
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, centralSize, true)
  end.setUint32(16, offset, true)
  const all = [...parts, ...central, new Uint8Array(end.buffer)]
  const out = new Uint8Array(new ArrayBuffer(all.reduce((sum, part) => sum + part.length, 0)))
  let at = 0
  for (const part of all) {
    out.set(part, at)
    at += part.length
  }
  return out
}

/** Rows (the first one the header) as an .xlsx workbook with one sheet. */
export function toXlsx(rows: ExportCell[][], sheetName = "Sheet1"): Uint8Array<ArrayBuffer> {
  return zip(workbookFiles(rows, sheetName))
}

/** Saves a file in the browser. */
export function downloadFile(content: BlobPart, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = Object.assign(document.createElement("a"), { href: url, download: filename })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Downloads rows (the first one the header) as `filename.csv` or `filename.xlsx`. The CSV starts with a byte order
 * mark, so Excel reads accents and other scripts (Arabic, CJK) correctly.
 */
export function exportRows(format: ExportFormat, rows: ExportCell[][], filename: string) {
  const base = filename.replace(/\.(csv|xlsx)$/i, "")
  if (format === "csv") downloadFile(`﻿${toCsv(rows)}`, `${base}.csv`, "text/csv;charset=utf-8")
  else downloadFile(toXlsx(rows, base), `${base}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
}

// ---- inlined from registry/dashral/lib/load-more.ts ----
// Loading the next rows of a long list as its end comes near (Data Table and List, scrolled with virtual). One load
// at a time; a load that throws waits for "Try again" rather than retrying on its own.

export type LoadMoreStatus = "idle" | "loading" | "error"

/**
 * Calls onLoadMore when `near` (the end is in view) while there's more to load, once at a time. It doesn't call again
 * for the same row count, so a load that adds nothing doesn't loop: it waits for the rows to change, or for retry.
 */
export function useLoadMore({
  near,
  count,
  hasMore,
  onLoadMore,
}: {
  near: boolean
  /** How many rows there are now. */
  count: number
  hasMore: boolean
  onLoadMore?: () => Promise<void> | void
}) {
  const [status, setStatus] = React.useState<LoadMoreStatus>("idle")
  const running = React.useRef(false)
  const loadedAt = React.useRef<number | null>(null)
  const latest = React.useRef(onLoadMore)
  latest.current = onLoadMore

  const load = React.useCallback(async (force = false) => {
    if (!latest.current || running.current) return
    if (!force && loadedAt.current === count) return
    running.current = true
    loadedAt.current = count
    setStatus("loading")
    try {
      await latest.current()
      setStatus("idle")
    } catch {
      setStatus("error")
    } finally {
      running.current = false
    }
  }, [count])

  React.useEffect(() => {
    if (near && hasMore && status === "idle") void load()
  }, [near, hasMore, status, load])

  return { status, retry: () => void load(true) }
}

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

// ---- inlined from registry/dashral/checkbox.tsx ----
type ControlColor = "primary" | "neutral" | "info" | "success" | "warning" | "destructive" | "highlight"

// Ticked: filled with the color. Every class is written out in full so Tailwind finds it.
const solidColors: Record<ControlColor, string> = {
  primary: "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
  neutral: "data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background data-[state=indeterminate]:border-foreground data-[state=indeterminate]:bg-foreground data-[state=indeterminate]:text-background",
  info: "data-[state=checked]:border-info data-[state=checked]:bg-info data-[state=checked]:text-info-foreground data-[state=indeterminate]:border-info data-[state=indeterminate]:bg-info data-[state=indeterminate]:text-info-foreground",
  success: "data-[state=checked]:border-success data-[state=checked]:bg-success data-[state=checked]:text-success-foreground data-[state=indeterminate]:border-success data-[state=indeterminate]:bg-success data-[state=indeterminate]:text-success-foreground",
  warning: "data-[state=checked]:border-warning data-[state=checked]:bg-warning data-[state=checked]:text-warning-foreground data-[state=indeterminate]:border-warning data-[state=indeterminate]:bg-warning data-[state=indeterminate]:text-warning-foreground",
  destructive: "data-[state=checked]:border-destructive data-[state=checked]:bg-destructive data-[state=checked]:text-destructive-foreground data-[state=indeterminate]:border-destructive data-[state=indeterminate]:bg-destructive data-[state=indeterminate]:text-destructive-foreground",
  highlight: "data-[state=checked]:border-highlight data-[state=checked]:bg-highlight data-[state=checked]:text-highlight-foreground data-[state=indeterminate]:border-highlight data-[state=indeterminate]:bg-highlight data-[state=indeterminate]:text-highlight-foreground",
}

// Ticked: a colored border and mark, no fill. Every class is written out in full so Tailwind finds it.
const outlineColors: Record<ControlColor, string> = {
  primary: "data-[state=checked]:border-primary data-[state=checked]:text-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:text-primary",
  neutral: "data-[state=checked]:border-foreground data-[state=checked]:text-foreground data-[state=indeterminate]:border-foreground data-[state=indeterminate]:text-foreground",
  info: "data-[state=checked]:border-info data-[state=checked]:text-info data-[state=indeterminate]:border-info data-[state=indeterminate]:text-info",
  success: "data-[state=checked]:border-success data-[state=checked]:text-success data-[state=indeterminate]:border-success data-[state=indeterminate]:text-success",
  warning: "data-[state=checked]:border-warning data-[state=checked]:text-warning data-[state=indeterminate]:border-warning data-[state=indeterminate]:text-warning",
  destructive: "data-[state=checked]:border-destructive data-[state=checked]:text-destructive data-[state=indeterminate]:border-destructive data-[state=indeterminate]:text-destructive",
  highlight: "data-[state=checked]:border-highlight data-[state=checked]:text-highlight data-[state=indeterminate]:border-highlight data-[state=indeterminate]:text-highlight",
}

type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive.Root> &
  ChoiceOwnProps & {
    /** The color when ticked. */
    color?: ControlColor
    /** solid fills the box when ticked; outline colors only its border and mark. */
    variant?: "solid" | "outline"
    /** "start" puts the label first and the checkbox at the far end, as in a settings row. */
    labelPosition?: "start" | "end"
    classNames?: FieldClassNames & { checkbox?: string }
  }

/** A checkbox. Give it a label (and a description) and they sit beside it; clicking them ticks it. */
function Checkbox({ label, description, error, id, disabled, labelPosition, color = "primary", variant = "solid", className, classNames, ...props }: CheckboxProps) {
  return (
    <ChoiceField {...{ label, description, error, id, disabled, labelPosition, classNames }} leading="leading-4">
      {(control) => (
        <CheckboxControl
          {...props}
          {...control}
          disabled={disabled}
          aria-describedby={joinIds(props["aria-describedby"], control["aria-describedby"])}
          aria-invalid={props["aria-invalid"] ?? control["aria-invalid"]}
          className={cn((variant === "outline" ? outlineColors : solidColors)[color], className, classNames?.checkbox)}
        />
      )}
    </ChoiceField>
  )
}

function CheckboxControl({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group size-4 shrink-0 rounded-[4px] border border-input shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        // The mark springs in when checked (Radix mounts the indicator then).
        className="flex animate-in items-center justify-center text-current zoom-in-50 fade-in-0 duration-(--duration-standard) ease-spring motion-reduce:animate-none"
      >
        <CheckIcon className="size-3.5 group-data-[state=indeterminate]:hidden" />
        <MinusIcon className="hidden size-3.5 group-data-[state=indeterminate]:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox, type CheckboxProps, type ControlColor };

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

// ---- inlined from registry/dashral/lib/input-format.ts ----
// Formatting as you type, with no library: card numbers in groups, phone numbers, dates, expiry dates, times,
// numbers with thousands separators, or any pattern. Used by Input's `format` prop; usable on its own too.

export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "diners" | "jcb" | "unionpay" | "unknown"

/**
 * - "card": 4-4-4-4 (Amex 4-6-5, Diners 4-6-4), up to 19 digits, and the brand.
 * - "phone": 4-4-4 digits, "0812 3456 7890"; pass a pattern for another country's style.
 * - "date": day, month and year in the locale's order and separator ("31/12/2026", "12/31/2026").
 * - "expiry": MM/YY. "time": HH:MM, 24-hour.
 * - "number": thousands separators in the locale's style; { type: "number", decimals: 2 } allows decimals.
 * - { pattern }: # is a digit, A a letter, * either; anything else is written as is, e.g. "##.###.###.#-###.###".
 */
export type InputFormat =
  | "card"
  | "phone"
  | "date"
  | "expiry"
  | "time"
  | "number"
  | { type: "number"; decimals?: number }
  | { pattern: string }

export type FormatResult = {
  /** What the field shows. */
  text: string
  /** What it means: the digits (and letters) alone; for numbers, a plain "1234.5". */
  raw: string
  /** For "card": the brand, from the first digits. */
  brand?: CardBrand
}

export type InputFormatter = {
  format: (text: string) => FormatResult
  /** The characters that carry meaning; everything else is a separator the formatter adds. */
  significant: RegExp
  /** Where the caret goes in `formatted`, given the text that was before it as typed. */
  caret: (before: string, formatted: string) => number
}

const DIGIT = /\d/

/** Writes `chars` into a pattern. Separators only appear once a character follows them, so deleting never sticks. */
function applyPattern(input: string, pattern: string) {
  const chars = [...input].filter((c) => /[\dA-Za-z]/.test(c))
  let out = ""
  let pending = ""
  let raw = ""
  let i = 0
  for (const slot of pattern) {
    if (i >= chars.length) break
    const fits = slot === "#" ? DIGIT : slot === "A" ? /[A-Za-z]/ : slot === "*" ? /[\dA-Za-z]/ : null
    if (!fits) {
      pending += slot
      continue
    }
    // Skip what can't go in this slot (a letter where a digit belongs).
    while (i < chars.length && !fits.test(chars[i]!)) i++
    if (i >= chars.length) break
    out += pending + chars[i]
    raw += chars[i]
    pending = ""
    i++
  }
  return { text: out, raw }
}

/** Two-digit parts with a ceiling (a month, an hour): "5" becomes "05", and "13" can't be typed as a month. */
function applySegments(input: string, segments: { length: number; max?: number }[], separator: string) {
  const digits = input.replace(/\D/g, "")
  const parts: string[] = []
  let i = 0
  for (const segment of segments) {
    if (i >= digits.length) break
    let part = ""
    if (segment.max !== undefined && segment.length === 2 && Number(digits[i]) > Math.floor(segment.max / 10)) {
      part = `0${digits[i]}`
      i += 1
    } else {
      part = digits.slice(i, i + segment.length)
      i += part.length
      if (segment.max !== undefined && part.length === segment.length && Number(part) > segment.max) part = String(segment.max)
    }
    parts.push(part)
  }
  return { text: parts.join(separator), raw: parts.join("") }
}

/** The card's brand from its first digits. */
export function cardBrand(digits: string): CardBrand {
  if (/^3[47]/.test(digits)) return "amex"
  if (/^3(0[0-5]|[689])/.test(digits)) return "diners"
  if (/^35/.test(digits)) return "jcb"
  if (/^4/.test(digits)) return "visa"
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "mastercard"
  if (/^6(011|5|4[4-9])/.test(digits)) return "discover"
  if (/^62/.test(digits)) return "unionpay"
  return "unknown"
}

const cardPatterns: Partial<Record<CardBrand, string>> = { amex: "#### ###### #####", diners: "#### ###### ####" }

/** The locale's day, month and year order and separator, e.g. ["day", "month", "year"] and "/". */
function dateParts(locale: string) {
  const parts = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(new Date(2026, 11, 31))
  const order = parts.filter((p) => p.type === "day" || p.type === "month" || p.type === "year").map((p) => p.type)
  // Without the direction marks some locales (Arabic) put around it.
  const separator = parts.find((p) => p.type === "literal")?.value.replace(/[\u200e\u200f\u061c\s]/g, "") || "/"
  return { order, separator }
}

/** The formatter for a format and locale: call `format` on whatever the field holds. */
export function inputFormatter(format: InputFormat, locale = "en-US"): InputFormatter {
  const base = baseFormatter(format, locale)
  const grouped = format === "number" || (typeof format === "object" && "type" in format)
  return {
    ...base,
    // Patterns put separators in fixed places, so the caret goes where the text before it ends up ("5" → "05|").
    // Number groups move with the length, so there it goes after the same count of digits.
    caret: grouped
      ? (before, formatted) => caretAfter(formatted, countSignificant(before, base.significant), base.significant)
      : (before, formatted) => Math.min(base.format(before).text.length, formatted.length),
  }
}

function baseFormatter(format: InputFormat, locale: string): Omit<InputFormatter, "caret"> {
  if (format === "number" || (typeof format === "object" && "type" in format)) {
    const decimals = typeof format === "object" ? (format.decimals ?? 0) : 0
    const sample = new Intl.NumberFormat(locale).formatToParts(12345.6)
    const group = sample.find((p) => p.type === "group")?.value ?? ","
    const mark = sample.find((p) => p.type === "decimal")?.value ?? "."
    const escaped = mark.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    return {
      significant: new RegExp(decimals > 0 ? `[\\d${escaped}]` : "\\d"),
      format(text) {
        const kept = [...text].filter((c) => DIGIT.test(c) || (decimals > 0 && c === mark)).join("")
        const [whole = "", ...rest] = kept.split(mark)
        const hasMark = decimals > 0 && kept.includes(mark)
        const fraction = rest.join("").slice(0, decimals)
        const integer = whole.replace(/^0+(?=\d)/, "")
        const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, group)
        const shownInteger = grouped || (hasMark ? "0" : "")
        return {
          text: hasMark ? `${shownInteger}${mark}${fraction}` : shownInteger,
          raw: hasMark ? `${integer || "0"}.${fraction}` : integer,
        }
      },
    }
  }

  if (typeof format === "object") return { significant: /[\dA-Za-z]/, format: (text) => applyPattern(text, format.pattern) }

  switch (format) {
    case "card":
      return {
        significant: DIGIT,
        format(text) {
          const digits = text.replace(/\D/g, "")
          const brand = cardBrand(digits)
          return { ...applyPattern(digits, cardPatterns[brand] ?? "#### #### #### #### ###"), brand }
        },
      }
    case "phone":
      return { significant: DIGIT, format: (text) => applyPattern(text, "#### #### #####") }
    case "expiry":
      return { significant: DIGIT, format: (text) => applySegments(text, [{ length: 2, max: 12 }, { length: 2 }], "/") }
    case "time":
      return { significant: DIGIT, format: (text) => applySegments(text, [{ length: 2, max: 23 }, { length: 2, max: 59 }], ":") }
    case "date": {
      const { order, separator } = dateParts(locale)
      const segments = order.map((part) => (part === "year" ? { length: 4 } : { length: 2, max: part === "month" ? 12 : 31 }))
      return { significant: DIGIT, format: (text) => applySegments(text, segments, separator) }
    }
  }
}

/** How many meaningful characters `text` has. */
export function countSignificant(text: string, significant: RegExp) {
  let n = 0
  for (const c of text) if (significant.test(c)) n++
  return n
}

/** Where the caret goes in `text`: right after its `count`-th meaningful character. */
export function caretAfter(text: string, count: number, significant: RegExp) {
  if (count <= 0) return 0
  let n = 0
  for (let i = 0; i < text.length; i++) {
    if (significant.test(text[i]!) && ++n === count) return i + 1
  }
  return text.length
}

// ---- inlined from registry/dashral/input.tsx ----
type InputProps = Omit<React.ComponentProps<"input">, "prefix"> &
  FieldOwnProps & {
    /** Shown inside the field before the text: an icon, or text such as "https://" or "$". */
    prefix?: React.ReactNode
    /** Shown inside the field after the text: an icon, a unit, or a button such as a password toggle. */
    suffix?: React.ReactNode
    /** Drops the border, background and focus ring, for an input styled entirely by you. */
    unstyled?: boolean
    /** With type="password": a button at the end that shows and hides the password. On by default. */
    revealable?: boolean
    /**
     * With type="password": a meter under the box saying how strong the password is (weak, fair, good, strong), from
     * how many of the rules it meets. "rules" also lists the rules, each ticked as it's met. Neutral until something is
     * typed.
     */
    strength?: boolean | "rules"
    /** With strength: your own rules in place of the built-in ones (8 characters, upper and lower case, a number, a symbol). */
    passwordRules?: PasswordRule[]
    /**
     * Formats as you type: "card", "phone", "date", "expiry", "time", "number" ({ type: "number", decimals: 2 } for
     * decimals) or { pattern: "##.###.###.#-###.###" } (# a digit, A a letter). The caret stays where you're typing.
     * value and onChange carry the text as shown; onValueChange gets the raw value too.
     */
    format?: InputFormat
    /** With format: the raw value ("4242424242424242", "1234.5"), the text as shown, and a card's brand. */
    onValueChange?: (raw: string, details: { formatted: string; brand?: CardBrand }) => void
    /** Classes for each part. className styles the box you see: the input, or the box around it and its affixes. */
    classNames?: FieldClassNames & { wrapper?: string; input?: string; prefix?: string; suffix?: string }
  }

/** A rule a password meets or doesn't, with what it's called in the list. */
type PasswordRule = { label: string; test: (password: string) => boolean }

const boxClass = "flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent text-base shadow-xs transition-[color,box-shadow] md:text-sm"
const textClass = "outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground"
// readOnly reads as such: a quiet box and muted text, so nobody tries to type in it (it still focuses, selects and
// copies). By the attribute, not :read-only, which a file input matches too.
const readOnlyClass = "[&[readonly]]:bg-muted/50 [&[readonly]]:text-muted-foreground"

/**
 * A text field. On its own it's a plain input; give it a label, description or error and it becomes a whole field,
 * with the ids and aria attributes wired up. prefix and suffix put icons, text or buttons inside the box.
 */
function Input(props: InputProps) {
  const [field, control] = splitFieldProps(props)
  return (
    <FieldWrapper {...field}>
      <InputControl {...control} />
    </FieldWrapper>
  )
}

const autoCompletes: Partial<Record<string, string>> = { card: "cc-number", expiry: "cc-exp", phone: "tel" }

/** The input's props with formatting wired in: the shown value, the keyboard and autofill hints, and onChange. */
function useFormat(
  format: InputFormat | undefined,
  onValueChange: InputProps["onValueChange"],
  props: React.ComponentProps<"input">
): React.ComponentProps<"input"> {
  const { locale } = useLocale()
  const key = JSON.stringify(format ?? null)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by the format's contents, so an inline object is fine
  const formatter = React.useMemo(() => (format ? inputFormatter(format, locale) : null), [key, locale])
  // The text before the latest keystroke, to tell a deleted separator from a deleted character.
  const before = React.useRef("")
  if (!formatter || !format) return props

  const numeric = format === "number" || (typeof format === "object" && "type" in format)
  const show = (value: unknown) => (value === undefined || value === null ? undefined : formatter.format(String(value)).text)

  return {
    ...props,
    value: show(props.value),
    defaultValue: show(props.defaultValue),
    inputMode: props.inputMode ?? (numeric ? (typeof format === "object" && "type" in format && format.decimals ? "decimal" : "numeric") : typeof format === "object" ? undefined : "numeric"),
    autoComplete: props.autoComplete ?? (typeof format === "string" ? autoCompletes[format] : undefined),
    onKeyDown(event) {
      before.current = event.currentTarget.value
      props.onKeyDown?.(event)
    },
    onChange(event) {
      const input = event.currentTarget
      const typed = input.value
      const caret = input.selectionStart ?? typed.length
      let head = typed.slice(0, caret)
      let text = typed
      // Backspace on a separator ("4242 |4242"): delete the character before it as well, or nothing would change.
      const { significant } = formatter
      if (
        (event.nativeEvent as InputEvent).inputType === "deleteContentBackward" &&
        typed.length < before.current.length &&
        countSignificant(typed, significant) === countSignificant(before.current, significant)
      ) {
        let i = head.length - 1
        while (i >= 0 && !significant.test(head[i]!)) i--
        if (i >= 0) {
          head = head.slice(0, i)
          text = head + typed.slice(caret)
        }
      }
      const result = formatter.format(text)
      if (input.value !== result.text) input.value = result.text
      if (document.activeElement === input) {
        const at = formatter.caret(head, result.text)
        input.setSelectionRange(at, at)
      }
      before.current = result.text
      onValueChange?.(result.raw, { formatted: result.text, brand: result.brand })
      props.onChange?.(event)
    },
  }
}

function InputControl({
  prefix,
  suffix: suffixProp,
  unstyled,
  revealable = true,
  strength,
  passwordRules,
  format,
  onValueChange,
  className,
  classNames,
  ...rest
}: Omit<InputProps, keyof FieldOwnProps>) {
  const { type: typeProp, ...fieldProps } = useFieldControl(rest)
  const meterId = React.useId()
  const showMeter = Boolean(strength) && typeProp === "password"
  // The password as it's typed, for the meter: the value when controlled, otherwise followed through onChange.
  const [typed, setTyped] = React.useState(String(fieldProps.defaultValue ?? ""))
  const password = fieldProps.value !== undefined ? String(fieldProps.value) : typed
  if (showMeter) {
    const { onChange } = fieldProps
    fieldProps.onChange = (event) => {
      setTyped(event.target.value)
      onChange?.(event)
    }
    fieldProps["aria-describedby"] = joinIds(fieldProps["aria-describedby"], meterId)
  }
  const props = useFormat(format, onValueChange, fieldProps)
  const { t } = useLocale()
  const [revealed, setRevealed] = React.useState(false)
  const reveal = typeProp === "password" && revealable
  const type = reveal && revealed ? "text" : typeProp
  // The password's show/hide button, after any suffix of your own. It keeps the caret where it was.
  const suffix = reveal ? (
    <>
      {suffixProp}
      <button
        type="button"
        data-slot="input-reveal"
        aria-label={revealed ? t("hidePassword") : t("showPassword")}
        aria-pressed={revealed}
        disabled={props.disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setRevealed(!revealed)}
        className="-me-1 grid size-6 place-items-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none"
      >
        {revealed ? <EyeOff /> : <Eye />}
      </button>
    </>
  ) : (
    suffixProp
  )

  const meter = showMeter ? <PasswordStrength id={meterId} password={password} rules={passwordRules} listRules={strength === "rules"} /> : null

  if (!prefix && !suffix) {
    const box = (
      <input
        type={type}
        data-slot="input"
        className={cn(
          !unstyled && [
            boxClass,
            textClass,
            "px-3 py-1 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
            // type="file": the browser's "Choose file" is a small, quiet button set in the box with the same 3px on
            // every side (36px box − 2px border − 6px = the button's 28px), its corners following the box's.
            type === "file" &&
              "p-[3px] file:me-3 file:inline-flex file:h-7 file:items-center file:rounded-[calc(var(--radius-md)-3px)] file:border-0 file:bg-muted file:px-3 file:text-sm file:font-medium file:text-foreground file:transition-colors hover:file:bg-accent",
            "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15",
            "aria-invalid:border-destructive aria-invalid:ring-destructive/15",
            readOnlyClass,
          ],
          className,
          classNames?.input
        )}
        {...props}
      />
    )
    return meter ? (
      <>
        {box}
        {meter}
      </>
    ) : (
      box
    )
  }

  const affixClass =
    "flex h-full shrink-0 items-center gap-1.5 text-muted-foreground transition-colors select-none group-focus-within/input:text-foreground group-has-[[aria-invalid=true]]/input:text-destructive-text [&_svg]:size-4 [&_svg]:shrink-0"

  const box = (
    <div
      data-slot="input"
      data-disabled={props.disabled || undefined}
      // A click on an affix (but not on a button in it) focuses the input, as if the box were all input.
      onMouseDown={(event) => {
        const target = event.target as HTMLElement
        if (target.closest("input, button, a, [tabindex]")) return
        event.preventDefault()
        event.currentTarget.querySelector("input")?.focus()
      }}
      className={cn(
        "group/input cursor-text items-center",
        !unstyled && [
          boxClass,
          "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/15",
          "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/15",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          "has-[input[readonly]]:bg-muted/50 has-[input[readonly]]:text-muted-foreground",
        ],
        className,
        classNames?.wrapper
      )}
    >
      {prefix && (
        <span data-slot="input-prefix" className={cn(affixClass, "ps-3", classNames?.prefix)}>
          {prefix}
        </span>
      )}
      <input
        type={type}
        className={cn(
          "h-full w-full min-w-0 flex-1 bg-transparent px-3 py-1 disabled:cursor-not-allowed",
          textClass,
          prefix && "ps-2",
          suffix && "pe-2",
          classNames?.input
        )}
        {...props}
      />
      {suffix && (
        <span data-slot="input-suffix" className={cn(affixClass, "pe-3", classNames?.suffix)}>
          {suffix}
        </span>
      )}
    </div>
  )
  return meter ? (
    <>
      {box}
      {meter}
    </>
  ) : (
    box
  )
}

// The four steps of the meter: how many segments fill, in which color, and what it's called. Every class is written out
// in full so Tailwind finds it.
const levels = [
  { key: "passwordWeak", fill: "bg-destructive", text: "text-destructive-text" },
  { key: "passwordFair", fill: "bg-warning", text: "text-warning-text" },
  { key: "passwordGood", fill: "bg-info", text: "text-info-text" },
  { key: "passwordStrong", fill: "bg-success", text: "text-success-text" },
] as const

/**
 * How strong a password is: four segments that fill and change color as it meets more rules, with the level's name,
 * and optionally the rules ticked off. Neutral (grey, no name) while it's empty, so it never scolds before anyone types.
 */
function PasswordStrength({ id, password, rules: rulesProp, listRules }: { id: string; password: string; rules?: PasswordRule[]; listRules: boolean }) {
  const { t } = useLocale()
  const rules = rulesProp ?? [
    { label: t("ruleLength", { count: 8 }), test: (p: string) => p.length >= 8 },
    { label: t("ruleCase"), test: (p: string) => /\p{Ll}/u.test(p) && /\p{Lu}/u.test(p) },
    { label: t("ruleNumber"), test: (p: string) => /\p{Nd}/u.test(p) },
    { label: t("ruleSymbol"), test: (p: string) => /[^\p{L}\p{Nd}\s]/u.test(p) },
  ]
  const met = rules.map((rule) => rule.test(password))
  const passed = met.filter(Boolean).length
  // Rules met, spread over the four levels (with four rules, one level each); at least "weak" once anything is typed.
  const level = password ? Math.max(0, Math.ceil((passed / rules.length) * levels.length) - 1) : -1
  const current = level >= 0 ? levels[level]! : null

  return (
    <div id={id} data-slot="password-strength" className="grid gap-1.5">
      {/* The meter spans the field's width; the level's name and the rules sit under it, so nothing narrows it. */}
      <div aria-hidden className="grid grid-cols-4 gap-1">
        {levels.map((step, i) => (
          <span
            key={step.key}
            className={cn(
              "h-1 rounded-full transition-colors duration-(--duration-standard) ease-standard motion-reduce:transition-none",
              current && i <= level ? current.fill : "bg-muted"
            )}
          />
        ))}
      </div>
      <div className="flex items-start justify-between gap-3">
        {listRules ? (
          <ul className="grid flex-1 gap-1 text-xs text-muted-foreground sm:grid-cols-2">
            {rules.map((rule, i) => (
              <li key={rule.label} className={cn("flex items-center gap-1.5 transition-colors duration-(--duration-standard)", met[i] && "text-foreground")}>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-3.5 shrink-0 place-items-center rounded-full border transition-[background-color,border-color] duration-(--duration-standard) ease-standard",
                    met[i] ? "border-success bg-success text-success-foreground" : "border-input"
                  )}
                >
                  <Check className={cn("size-2.5 transition-[opacity,scale] duration-(--duration-standard) ease-spring", met[i] ? "scale-100 opacity-100" : "scale-50 opacity-0")} strokeWidth={3} />
                </span>
                {rule.label}
                <span className="sr-only">{met[i] ? t("ruleMet") : t("ruleNotMet")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <span />
        )}
        {/* Always there, so the field doesn't grow when the first letter is typed; announced politely as it changes. */}
        <span aria-live="polite" className={cn("min-h-4 shrink-0 text-xs leading-4 font-medium transition-colors duration-(--duration-standard)", current?.text)}>
          {current && (
            <>
              <span className="sr-only">{t("passwordStrength")}: </span>
              {t(current.key)}
            </>
          )}
        </span>
      </div>
    </div>
  )
}

export { Input, type InputProps, type PasswordRule };

// ---- inlined from registry/dashral/select.tsx ----
type SelectOption =
  | string
  | { value: string; label?: React.ReactNode; description?: React.ReactNode; icon?: React.ReactNode; disabled?: boolean }
type SelectOptionGroup = { label?: React.ReactNode; options: SelectOption[] }

type SelectProps = Omit<React.ComponentProps<typeof SelectPrimitive.Root>, "children"> &
  FieldOwnProps & {
    /**
     * The choices: strings, { value, label, description, icon, disabled }, or groups of them ({ label, options }). A
     * line separates groups; a group without a label is just set apart.
     */
    options: (SelectOption | SelectOptionGroup)[]
    /** Shown in the trigger while nothing is picked. */
    placeholder?: React.ReactNode
    /** Inside the trigger before the value, e.g. an icon. */
    prefix?: React.ReactNode
    size?: "sm" | "default"
    /** Which side of the trigger the list opens on. */
    side?: "top" | "bottom"
    id?: string
    /** The trigger's classes. */
    className?: string
    "aria-label"?: string
    classNames?: FieldClassNames & { trigger?: string; content?: string; item?: string }
  }

/** A select with a styled list, in one tag. Give it a label, description or error and it becomes a whole field. */
function Select(props: SelectProps) {
  const [field, { options, placeholder, prefix, size, side, id, className, classNames, "aria-label": ariaLabel, "aria-invalid": invalid, ...root }] =
    splitFieldProps(props)
  return (
    <FieldWrapper {...field}>
      <SelectPrimitive.Root data-slot="select" {...root}>
        <SelectTrigger id={id} size={size} aria-label={ariaLabel} aria-invalid={invalid} className={cn("w-full", className, classNames?.trigger)}>
          {prefix && (
            <span data-slot="select-prefix" className="flex shrink-0 items-center text-muted-foreground">
              {prefix}
            </span>
          )}
          {/* With a prefix, the value sits right after it rather than in the middle. */}
          <SelectValue placeholder={placeholder} className={prefix ? "flex-1 text-start" : undefined} />
        </SelectTrigger>
        <SelectContent side={side} className={classNames?.content}>
          {options.map((option, i) =>
            typeof option === "object" && "options" in option ? (
              <React.Fragment key={i}>
                {i > 0 && <SelectSeparator />}
                <SelectGroup>
                  {option.label && <SelectLabel>{option.label}</SelectLabel>}
                  {option.options.map((item) => renderOption(item, classNames?.item))}
                </SelectGroup>
              </React.Fragment>
            ) : (
              renderOption(option, classNames?.item)
            )
          )}
        </SelectContent>
      </SelectPrimitive.Root>
    </FieldWrapper>
  )
}

function renderOption(option: SelectOption, className?: string) {
  const { value, label = value, description, icon, disabled } = typeof option === "string" ? { value: option } : option
  return (
    <SelectItem key={value} value={value} disabled={disabled} description={description} className={className}>
      {icon}
      {label}
    </SelectItem>
  )
}

function SelectGroup(props: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue(props: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...rest
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & { size?: "sm" | "default" }) {
  // A button can't be required: the Select root takes that.
  const { required: _required, ...props } = useFieldControl(rest as typeof rest & { required?: boolean })
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/15 data-[placeholder]:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="size-4 opacity-50" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "popper",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  const portalContainer = usePortalContainer()
  return (
    <SelectPrimitive.Portal container={portalContainer}>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          "relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-md data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
          className
        )}
        position={position}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            "p-1",
            position === "popper" &&
              "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width) scroll-my-1"
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  description,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & { description?: React.ReactNode }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pe-8 ps-2 text-sm outline-hidden select-none [&_[id]]:flex [&_[id]]:items-center [&_[id]]:gap-2 focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        className
      )}
      {...props}
    >
      <span className="absolute end-2 flex size-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      {/* The item text (Radix gives it an id and drops any class) lays an icon beside the label, as in the trigger. */}
      {description ? (
        // Only the label goes in the trigger; the description stays in the list.
        <span className="grid gap-0.5">
          <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
          <span className="text-xs text-muted-foreground">{description}</span>
        </span>
      ) : (
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      )}
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronUpIcon className="size-4" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronDownIcon className="size-4" />
    </SelectPrimitive.ScrollDownButton>
  )
}

export { Select, type SelectProps, type SelectOption, type SelectOptionGroup };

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

// ---- inlined from registry/dashral/table.tsx ----
/**
 * A table in a container that scrolls sideways when it's wider than its place (on a phone, say). While it does, the
 * container takes keyboard focus, so the arrow keys can scroll it; a table that fits adds no stop to the Tab order.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = React.useState(false)

  React.useEffect(() => {
    const container = ref.current
    if (!container) return
    const measure = () => setScrollable(container.scrollWidth > container.clientWidth + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    if (container.firstElementChild) observer.observe(container.firstElementChild)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-slot="table-container"
      tabIndex={scrollable ? 0 : undefined}
      className="relative w-full overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead data-slot="table-header" className={cn("[&_tr]:border-b", className)} {...props} />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-2 text-start align-middle text-xs font-medium whitespace-nowrap text-muted-foreground [&:has([role=checkbox])]:pe-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };

// ---- inlined from registry/dashral/data-table.tsx ----
/** Keeps rows whose value equals one of the selected options (used by faceted filters). */
const filterFn_oneOf = constructFilterFn({
  filter: (dataValue, filterValue: unknown[]) => filterValue.includes(dataValue),
  autoRemove: (value) => !Array.isArray(value) || value.length === 0,
})

/**
 * Features registered for every DataTable (TanStack Table v9 registers features explicitly).
 * Define your columns against this type: `createDataTableColumnHelper<MyRow>()`.
 */
export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString, oneOf: filterFn_oneOf },
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
  columnFacetingFeature,
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
  columnVisibilityFeature,
})

export type DataTableFeatures = typeof dataTableFeatures
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataTableColumnDef<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>
export type DataTableInstance<TData extends RowData> = ReactTable<DataTableFeatures, TData>

export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>()
}

export type DataTableFilter = {
  /** Column id to filter. The column needs `filterFn: "oneOf"`. */
  column: string
  title: string
  options: { label: string; value: string; icon?: React.ComponentType<{ className?: string }> }[]
}

/** A selection checkbox, labelled in the current language. */
function SelectCheckbox({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean | "indeterminate"
  onCheckedChange: (checked: boolean) => void
  label: "selectAllRows" | "selectRow"
}) {
  const { t } = useLocale()
  // In a flex box, so the header's box and the rows' sit at the same height: on their own they'd sit on each line's
  // text, and the header's text is smaller.
  return (
    <span className="flex items-center">
      <Checkbox checked={checked} onCheckedChange={(value) => onCheckedChange(!!value)} aria-label={t(label)} />
    </span>
  )
}

/** Checkbox column for row selection. Put it first in your columns array. */
export function dataTableSelectColumn<TData extends RowData>(): DataTableColumnDef<TData> {
  return {
    id: "select",
    header: ({ table }) => (
      <SelectCheckbox
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(value)}
        label="selectAllRows"
      />
    ),
    cell: ({ row }) => <SelectCheckbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(value)} label="selectRow" />,
    enableSorting: false,
    enableHiding: false,
    enableGlobalFilter: false,
  }
}

/** Sortable column header. Use as `header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />`. */
export function DataTableColumnHeader<TData extends RowData, TValue>({
  column,
  title,
  className,
}: {
  column: Column<DataTableFeatures, TData, TValue>
  title: string
  className?: string
}) {
  if (!column.getCanSort()) return <div className={className}>{title}</div>

  const sorted = column.getIsSorted()
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ChevronsUpDown

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => column.toggleSorting(sorted === "asc")}
      // 12px of padding each side, and pulled back by exactly that (-ms-3, or -me-3 in a column aligned to the end),
      // so the label lines up with the cells under it. Never narrower than its label, so a narrow table widens the
      // column instead of pushing the label sideways. Its text is the header's size (text-xs), like a column that
      // doesn't sort.
      className={cn("-ms-3 h-8 min-w-max px-3 text-xs has-[svg:not([data-spinner])]:px-3 data-[state=sorted]:text-foreground", className)}
      data-state={sorted ? "sorted" : undefined}
    >
      {title}
      <Icon className="size-3.5" aria-hidden />
    </Button>
  )
}

function DataTableFacetedFilter<TData extends RowData>({
  table,
  filter,
}: {
  table: DataTableInstance<TData>
  filter: DataTableFilter
}) {
  const { t } = useLocale()
  const column = table.getColumn(filter.column)
  if (!column) return null

  const counts = column.getFacetedUniqueValues()
  const selected = new Set((column.getFilterValue() as string[] | undefined) ?? [])

  function toggle(value: string, checked: boolean) {
    if (checked) selected.add(value)
    else selected.delete(value)
    column!.setFilterValue(selected.size ? [...selected] : undefined)
  }

  return (
    <DropdownMenu
      align="start"
      className="w-52"
      trigger={
        <Button variant="outline" size="sm" className="h-8 border-dashed">
          <PlusCircle />
          {filter.title}
          {selected.size > 0 && (
            <Badge color="neutral" className="ms-1 rounded-sm px-1 font-normal">
              {selected.size}
            </Badge>
          )}
        </Button>
      }
      items={[
        { type: "label", label: filter.title },
        { type: "separator" },
        ...filter.options.map((option) => ({
          type: "checkbox" as const,
          checked: selected.has(option.value),
          onCheckedChange: (checked: boolean) => toggle(option.value, checked),
          icon: option.icon && <option.icon className="size-4 text-muted-foreground" />,
          label: (
            <>
              {option.label}
              <span className="ms-auto font-mono text-xs text-muted-foreground tabular-nums">{counts.get(option.value) ?? 0}</span>
            </>
          ),
        })),
        ...(selected.size > 0
          ? [{ type: "separator" as const }, { label: t("clearFilter"), onSelect: () => column.setFilterValue(undefined), className: "justify-center" }]
          : []),
      ]}
    />
  )
}

/**
 * Where the table is narrow, every filter in one menu, so the toolbar stays one row: a section per filter with its
 * options and counts, and Reset at the end. What's picked shows as chips under the toolbar.
 */
function DataTableFilterMenu<TData extends RowData>({ table, filters }: { table: DataTableInstance<TData>; filters: DataTableFilter[] }) {
  const { t } = useLocale()
  const sections = filters
    .map((filter) => ({ filter, column: table.getColumn(filter.column) }))
    .filter((section) => section.column !== undefined)
  const active = table.state.columnFilters.length

  return (
    <DropdownMenu
      align="end"
      className="w-56"
      trigger={
        // Labelled where the table has room, with the count of filters on; an icon with a dot where it's narrow.
        <Button variant="outline" size="sm" className="relative h-8 @max-xl:w-8 @max-xl:px-0" aria-label={active ? `${t("filters")} (${active})` : t("filters")}>
          <ListFilter aria-hidden />
          <span aria-hidden className="@max-xl:hidden">
            {t("filters")}
          </span>
          {active > 0 && (
            <>
              <Badge color="neutral" className="rounded-sm px-1 font-normal @max-xl:hidden">
                {active}
              </Badge>
              <span aria-hidden className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-primary ring-2 ring-background @xl:hidden" />
            </>
          )}
        </Button>
      }
      items={[
        ...sections.flatMap(({ filter, column }, i) => {
          const counts = column!.getFacetedUniqueValues()
          const selected = new Set((column!.getFilterValue() as string[] | undefined) ?? [])
          const toggle = (value: string, checked: boolean) => {
            const next = new Set(selected)
            if (checked) next.add(value)
            else next.delete(value)
            column!.setFilterValue(next.size ? [...next] : undefined)
          }
          return [
            ...(i > 0 ? [{ type: "separator" as const }] : []),
            { type: "label" as const, label: filter.title },
            ...filter.options.map((option) => ({
              type: "checkbox" as const,
              checked: selected.has(option.value),
              onCheckedChange: (checked: boolean) => toggle(option.value, checked),
              icon: option.icon && <option.icon className="size-4 text-muted-foreground" />,
              label: (
                <>
                  {option.label}
                  <span className="ms-auto font-mono text-xs text-muted-foreground tabular-nums">{counts.get(option.value) ?? 0}</span>
                </>
              ),
            })),
          ]
        }),
        ...(active > 0 ? [{ type: "separator" as const }, { label: t("reset"), onSelect: () => table.resetColumnFilters(), className: "justify-center" }] : []),
      ]}
    />
  )
}

/**
 * What the filters let through, as chips under the toolbar: the filter's name and the value, each with its own ×, and
 * Reset at the end.
 */
function DataTableActiveFilters<TData extends RowData>({ table, filters }: { table: DataTableInstance<TData>; filters: DataTableFilter[] }) {
  const { t } = useLocale()
  const chips = filters.flatMap((filter) => {
    const column = table.getColumn(filter.column)
    const values = (column?.getFilterValue() as string[] | undefined) ?? []
    return values.map((value) => ({
      filter,
      value,
      label: filter.options.find((option) => option.value === value)?.label ?? value,
      remove: () => {
        const rest = values.filter((other) => other !== value)
        column!.setFilterValue(rest.length ? rest : undefined)
      },
    }))
  })
  if (chips.length === 0) return null

  return (
    <div data-slot="data-table-filters" className="flex items-center gap-2">
      {/* One row as wide as its chips, scrolling sideways when they don't fit, its edges fading while there are more
          that way; Reset stays right after it. */}
      <ScrollShadow as="ul" orientation="horizontal" size={24} aria-label={t("filters")} className="flex min-w-0 items-center gap-1.5">
        {chips.map((chip) => (
          <li
            key={`${chip.filter.column}:${chip.value}`}
            className="inline-flex h-7 shrink-0 animate-in items-center gap-1 rounded-(--radius) border bg-card ps-2.5 pe-1 text-[13px] whitespace-nowrap duration-(--duration-fast) ease-enter fade-in-0 zoom-in-95 motion-reduce:animate-none"
          >
            <span>
              <span className="text-muted-foreground">{chip.filter.title}</span> {chip.label}
            </span>
            <button
              type="button"
              aria-label={t("remove", { name: `${chip.filter.title}: ${chip.label}` })}
              onClick={chip.remove}
              className="flex size-5 shrink-0 items-center justify-center rounded-[max(0px,calc(var(--radius)_-_5px))] text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
            >
              <X className="size-3" aria-hidden />
            </button>
          </li>
        ))}
      </ScrollShadow>
      <Button
        variant="link"
        color="neutral"
        size="xs"
        className="h-7 shrink-0 text-muted-foreground hover:text-foreground hover:no-underline"
        // The same as the reset icon: the filters and the search go.
        onClick={() => {
          table.resetColumnFilters()
          table.setGlobalFilter("")
        }}
      >
        {t("reset")}
      </Button>
    </div>
  )
}

/**
 * A soft fade at the side of a table that's scrolled sideways, where more columns are hidden: at the end while there's
 * more to see, at the start once it's moved. It follows the reading direction.
 */
function ScrollEdges({ card }: { card: React.RefObject<HTMLElement | null> }) {
  const [edges, setEdges] = React.useState({ start: false, end: false })
  React.useEffect(() => {
    const scroller = card.current?.querySelector<HTMLElement>("[data-slot=table-container]")
    if (!scroller) return
    const update = () => {
      // Right to left, scrollLeft runs from 0 to negative: its size is the distance from the start either way.
      const moved = Math.abs(scroller.scrollLeft)
      const room = scroller.scrollWidth - scroller.clientWidth
      const next = { start: moved > 1, end: room - moved > 1 }
      setEdges((prev) => (prev.start === next.start && prev.end === next.end ? prev : next))
    }
    update()
    scroller.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(scroller)
    if (scroller.firstElementChild) observer.observe(scroller.firstElementChild)
    return () => {
      scroller.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [card])
  const fade = "pointer-events-none absolute inset-y-0 z-20 w-8 from-card to-transparent transition-opacity duration-(--duration-fast) ease-standard"
  return (
    <>
      <span aria-hidden className={cn(fade, "start-0 bg-linear-to-r rtl:bg-linear-to-l", edges.start ? "opacity-100" : "opacity-0")} />
      <span aria-hidden className={cn(fade, "end-0 bg-linear-to-l rtl:bg-linear-to-r", edges.end ? "opacity-100" : "opacity-0")} />
    </>
  )
}

/** "createdAt" / "created_at" → "Created at" */
function humanize(id: string) {
  const words = id.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const formatItems: Record<ExportFormat, { label: string; icon: React.ReactNode }> = {
  csv: { label: "CSV", icon: <FileText /> },
  xlsx: { label: "Excel", icon: <FileSpreadsheet /> },
}

function DataTableExportMenu<TData extends RowData>({ table, options }: { table: DataTableInstance<TData>; options: DataTableExport<TData> }) {
  const { t } = useLocale()
  const { filename = "export", formats = ["csv", "xlsx"], columns: overrides = {}, extraColumns = [] } = options
  const selected = Object.keys(table.state.rowSelection).length

  const download = (format: ExportFormat) => {
    // Visible data columns (selection and actions columns have no accessor), unless left out.
    const columns = table.getVisibleLeafColumns().filter((column) => column.accessorFn !== undefined && overrides[column.id] !== false)
    const header = [
      ...columns.map((column) => {
        const override = overrides[column.id]
        return (override && override.label) ?? (typeof column.columnDef.header === "string" ? column.columnDef.header : humanize(column.id))
      }),
      ...extraColumns.map((extra) => extra.label),
    ]
    // Every row the search and filters leave, in the current order, across all pages; or just the selected ones.
    const rows = (selected ? table.getSelectedRowModel() : table.getSortedRowModel()).rows.map((row) => [
      ...columns.map((column) => {
        const override = overrides[column.id]
        const value = override && override.value ? override.value(row.original) : row.getValue(column.id)
        return value === null || value === undefined || value instanceof Date || ["string", "number", "boolean"].includes(typeof value)
          ? (value as ExportCell)
          : String(value)
      }),
      ...extraColumns.map((extra) => extra.value(row.original)),
    ])
    const today = new Date()
    const stamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`
    exportRows(format, [header, ...rows], `${filename}-${stamp}`)
  }

  return (
    <DropdownMenu
      align="end"
      className="w-48"
      trigger={
        // Icon only where the table is narrow; the label is still read out.
        <Button variant="outline" size="sm" className="h-8 @max-xl:w-8 @max-xl:px-0">
          <Download aria-hidden /> <span className="@max-xl:sr-only">{t("export")}</span>
          <ChevronDown className="text-muted-foreground @max-xl:hidden" aria-hidden />
        </Button>
      }
      items={[
        // The formats, as in every export menu; with rows selected, a heading says only those go.
        ...(selected ? [{ type: "label" as const, label: t("exportSelected", { count: selected }) }, { type: "separator" as const }] : []),
        ...formats.map((format) => ({ ...formatItems[format], onSelect: () => download(format) })),
      ]}
    />
  )
}

function DataTableViewOptions<TData extends RowData>({ table }: { table: DataTableInstance<TData> }) {
  const { t } = useLocale()
  // Only data columns can be toggled — display columns (selection, actions) always stay.
  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.accessorFn !== undefined && column.getCanHide())

  return (
    <DropdownMenu
      align="end"
      className="w-44"
      trigger={
        // Icon only where the table is narrow; the label is still read out.
        <Button variant="outline" size="sm" className="h-8 @max-xl:w-8 @max-xl:px-0">
          <Settings2 aria-hidden /> <span className="@max-xl:sr-only">{t("columns")}</span>
        </Button>
      }
      items={[
        { type: "label", label: t("toggleColumns") },
        { type: "separator" },
        ...columns.map((column) => ({
          type: "checkbox" as const,
          checked: column.getIsVisible(),
          onCheckedChange: (value: boolean) => column.toggleVisibility(value),
          label: typeof column.columnDef.header === "string" ? column.columnDef.header : humanize(column.id),
        })),
      ]}
    />
  )
}

function DataTablePagination<TData extends RowData>({
  table,
  pageSizes,
  selectable,
}: {
  table: DataTableInstance<TData>
  pageSizes: number[]
  selectable: boolean
}) {
  const { t } = useLocale()
  const { pageIndex, pageSize } = table.state.pagination
  const selectedCount = Object.keys(table.state.rowSelection).length
  const filteredCount = table.getFilteredRowModel().rows.length
  const pageCount = Math.max(table.getPageCount(), 1)

  return (
    // One row however narrow the table: the count at the start, the page and its buttons at the end. Rows per page,
    // and the first and last page buttons, join them where the table has room.
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-1 text-sm text-muted-foreground">
      <p aria-live="polite">
        {selectable && selectedCount > 0
          ? t("rowsSelected", { selected: selectedCount, total: t("rows", { count: filteredCount }) })
          : t("rows", { count: filteredCount })}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 @xl:gap-x-6">
        <div className="flex items-center gap-2 @max-xl:hidden">
          <span className="whitespace-nowrap">{t("rowsPerPage")}</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => table.setPageSize(Number(value))}
            options={pageSizes.map(String)}
            size="sm"
            side="top"
            aria-label={t("rowsPerPage")}
            className="w-[4.5rem]"
          />
        </div>
        <div className="flex items-center gap-3">
        <span className="whitespace-nowrap tabular-nums">
          {t("pageOf", { page: pageIndex + 1, total: pageCount })}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden @xl:inline-flex"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            aria-label={t("firstPage")}
          >
            <ChevronsLeft className="rtl:-scale-x-100" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label={t("previousPage")}
          >
            <ChevronLeft className="rtl:-scale-x-100" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label={t("nextPage")}
          >
            <ChevronRight className="rtl:-scale-x-100" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden @xl:inline-flex"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            aria-label={t("lastPage")}
          >
            <ChevronsRight className="rtl:-scale-x-100" />
          </Button>
        </div>
        </div>
      </div>
    </div>
  )
}

/**
 * The rows of a virtual Data Table: all of them in one scrolling box, drawn only where they're in view (plus a few
 * around), with the header pinned on top and the count under it. Columns keep the widths they first take, so they
 * don't jump as different rows scroll by; they're measured again when the box or the columns change.
 */
function DataTableVirtualBody<TData extends RowData>({
  table,
  height,
  emptyRow,
  selectable,
  onLoadMore,
  hasMore,
  totalRows,
  footer,
}: {
  table: DataTableInstance<TData>
  height: number
  emptyRow: React.ReactNode
  selectable: boolean
  onLoadMore?: () => Promise<void> | void
  hasMore: boolean
  totalRows?: number
  footer?: DataTableProps<TData>["footer"]
}) {
  const { t } = useLocale()
  const rows = table.getPrePaginatedRowModel().rows
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const headerRef = React.useRef<HTMLTableRowElement>(null)
  const columnCount = table.getVisibleLeafColumns().length
  const loader = onLoadMore !== undefined && hasMore

  // TanStack Virtual hands back new values on every scroll, so the compiler leaves this component as it is.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: rows.length + (loader ? 1 : 0),
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 41,
    overscan: 12,
  })
  const items = virtualizer.getVirtualItems()
  const total = virtualizer.getTotalSize()
  const top = items[0]?.start ?? 0
  const bottom = total - (items.at(-1)?.end ?? 0)

  const lastIndex = items.at(-1)?.index ?? 0
  const { status, retry } = useLoadMore({ near: loader && lastIndex >= rows.length - 8, count: rows.length, hasMore, onLoadMore })

  // The header's height, so the footer counts only the rows below it as in view.
  const [headerHeight, setHeaderHeight] = React.useState(40)
  React.useLayoutEffect(() => {
    if (headerRef.current) setHeaderHeight(headerRef.current.getBoundingClientRect().height)
  }, [])

  // The column widths, measured from the header once the first rows are drawn, then held.
  const [widths, setWidths] = React.useState<number[] | null>(null)
  const columnsKey = table.getVisibleLeafColumns().map((column) => column.id).join(" ")
  const [shownColumns, setShownColumns] = React.useState(columnsKey)
  if (shownColumns !== columnsKey) {
    setShownColumns(columnsKey)
    setWidths(null)
  }
  React.useLayoutEffect(() => {
    // Only once body rows are drawn: on the very first render the box isn't measured yet and there are none.
    if (widths || !headerRef.current || !scrollRef.current || items.length === 0) return
    // Measured at their natural widths (the table drawn as wide as its content), then the room left shared out in
    // proportion, so no column takes all the slack while another is cut short. Before paint, so it never shows.
    const natural = [...headerRef.current.children].map((cell) => (cell as HTMLElement).getBoundingClientRect().width)
    const sum = natural.reduce((a, b) => a + b, 0)
    const room = scrollRef.current.clientWidth
    setWidths(sum > 0 && sum < room ? natural.map((width) => (width * room) / sum) : natural)
  }, [widths, items.length])
  React.useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    let width = scroller.clientWidth
    const observer = new ResizeObserver(() => {
      if (Math.abs(scroller.clientWidth - width) < 1) return
      width = scroller.clientWidth
      setWidths(null)
    })
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [])

  // A new search, filter or sort starts from the top.
  const viewKey = JSON.stringify([table.state.globalFilter ?? "", table.state.columnFilters, table.state.sorting])
  const lastViewKey = React.useRef(viewKey)
  React.useEffect(() => {
    if (viewKey === lastViewKey.current) return
    lastViewKey.current = viewKey
    scrollRef.current?.scrollTo({ top: 0 })
  }, [viewKey])

  const selectedCount = Object.keys(table.state.rowSelection).length
  const cardRef = React.useRef<HTMLDivElement>(null)
  // How many rows are loaded (before the search and filters), for the footer.
  const loaded = table.getCoreRowModel().rows.length
  // The rows in view: those whose middle is below the pinned header and above the box's bottom edge.
  const scrolled = virtualizer.scrollOffset ?? 0
  const inView = items.filter((item) => {
    if (item.index >= rows.length) return false
    const middle = headerHeight + item.start + item.size / 2 - scrolled
    return middle > headerHeight && middle < height
  })
  const first = (inView[0]?.index ?? -1) + 1
  const last = (inView.at(-1)?.index ?? -1) + 1
  // All of them: totalRows on your server while more can load, else everything loaded.
  const all = onLoadMore && hasMore && totalRows !== undefined ? totalRows : loaded
  const summary =
    onLoadMore && hasMore && totalRows === undefined
      ? rows.length < loaded
        ? t("showingRowsOf", { shown: rows.length, count: loaded })
        : t("rowsMore", { count: loaded })
      : rows.length < all
        ? t("showingRowsOf", { shown: rows.length, count: all })
        : t("rows", { count: all })

  return (
    <>
      <div ref={cardRef} className="relative overflow-hidden rounded-lg border bg-card text-card-foreground">
        <ScrollEdges card={cardRef} />
        {/* The box scrolls both ways and can take focus, so the arrow keys and Page Down scroll it. */}
        <div
          ref={scrollRef}
          data-slot="table-container"
          tabIndex={0}
          style={{ height }}
          className="relative overflow-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          <table
            data-slot="table"
            aria-rowcount={rows.length + 1}
            className={cn("caption-bottom text-sm", widths ? "w-full table-fixed" : "w-max")}
          >
            {widths && (
              <colgroup>
                {widths.map((width, i) => (
                  <col key={i} style={{ width }} />
                ))}
              </colgroup>
            )}
            {/* Pinned on top; a shadow draws its edge, as a border doesn't stay with a pinned header. */}
            <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_var(--border)] [&_tr]:border-b-0">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} ref={headerRef} aria-rowindex={1} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => {
                    const sorted = header.column.getIsSorted()
                    return (
                      <TableHead
                        key={header.id}
                        aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                        className="first:ps-4"
                      >
                        {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                emptyRow
              ) : (
                <>
                  {top > 0 && <tr aria-hidden style={{ height: top }} />}
                  {items.map((item) => {
                    if (item.index >= rows.length)
                      return (
                        <tr key="more" data-index={item.index} ref={virtualizer.measureElement} className="hover:bg-transparent">
                          <td colSpan={columnCount} className="p-2 text-center text-sm text-muted-foreground">
                            {status === "error" ? (
                              <span role="alert" className="inline-flex items-center gap-2">
                                {t("loadMoreFailed")}
                                <Button variant="outline" size="xs" onClick={retry}>
                                  {t("tryAgain")}
                                </Button>
                              </span>
                            ) : (
                              <span className="inline-flex h-7 items-center gap-2">
                                <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]" />
                                {t("loadingMore")}
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    const row = rows[item.index]!
                    return (
                      <TableRow
                        key={row.id}
                        data-index={item.index}
                        ref={virtualizer.measureElement}
                        aria-rowindex={item.index + 2}
                        data-state={row.getIsSelected() ? "selected" : undefined}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id} className={cn("first:ps-4", widths && "overflow-hidden text-ellipsis")}>
                            <table.FlexRender cell={cell} />
                          </TableCell>
                        ))}
                      </TableRow>
                    )
                  })}
                  {bottom > 0 && <tr aria-hidden style={{ height: bottom }} />}
                </>
              )}
            </TableBody>
          </table>
        </div>
      </div>
      {footer === undefined ? (
        // One line at the end: how many rows there are out of all of them (all the loaded ones, or totalRows on your
        // server while more can load), with the selection at the start when there is one. Announced as it changes.
        <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-1 px-1 text-sm text-muted-foreground">
          {selectable && selectedCount > 0 && <p className="me-auto tabular-nums">{t("selectedCount", { count: selectedCount })}</p>}
          <p aria-live="polite" className="tabular-nums">
            {summary}
          </p>
        </div>
      ) : (
        footer !== false &&
        footer({ table, rows: rows.length, loaded, range: first > 0 ? { start: first, end: last } : null, selected: selectedCount, hasMore, totalRows })
      )}
    </>
  )
}

export type DataTableExport<TData extends RowData> = {
  /** Without an extension; the date is added, e.g. "orders-2026-10-15.xlsx". */
  filename?: string
  /** The formats offered, in this order. */
  formats?: ExportFormat[]
  /**
   * Per column id: a heading and a value for the file (e.g. a number instead of the formatted text the cell shows),
   * or false to leave the column out. By default every visible data column, with its raw value.
   */
  columns?: Record<string, false | { label?: string; value?: (row: TData) => ExportCell }>
  /** Columns only in the file, after the table's, e.g. an email the table shows under the name. */
  extraColumns?: { label: string; value: (row: TData) => ExportCell }[]
}

/** What a custom footer gets: the counts the built-in one shows, worked out, and the table for anything else. */
export type DataTableFooterInfo<TData extends RowData> = {
  table: DataTableInstance<TData>
  /** Rows the search and filters leave. */
  rows: number
  /** Rows loaded (in data), before the search and filters. */
  loaded: number
  /** With virtual: the rows in view, 1-based; null when there are none. */
  range: { start: number; end: number } | null
  selected: number
  /** With onLoadMore: whether more can load, and totalRows as given. */
  hasMore: boolean
  totalRows?: number
}

export type DataTableProps<TData extends RowData> = {
  columns: DataTableColumnDef<TData>[]
  data: TData[]
  /** Stable row id — required for selection to survive sorting and paging. */
  getRowId?: (row: TData) => string
  searchPlaceholder?: string
  filters?: DataTableFilter[]
  pageSizes?: number[]
  /** Extra toolbar content, e.g. bulk actions for selected rows. */
  toolbar?: (table: DataTableInstance<TData>) => React.ReactNode
  /**
   * An Export menu (CSV, Excel) in the toolbar. It exports the rows the search, filters and sorting leave (all pages)
   * or the selected ones, with the visible columns.
   */
  exportable?: boolean | DataTableExport<TData>
  emptyMessage?: string
  /**
   * Back to the first page whenever the rows change (the default). Turn it off when rows are edited in place, e.g. a
   * count typed into a cell: the page stays. The search and filters still start from the first page either way.
   */
  autoResetPage?: boolean
  /**
   * Scroll through every row instead of paging: only the rows in view are drawn, so tens of thousands (logs, an audit
   * trail) stay smooth. The header stays put while the rows scroll under it.
   */
  virtual?: boolean
  /** With virtual: the table's height in pixels, header included. */
  height?: number
  /** With virtual: called as the last rows come into view, to fetch the next ones and add them to data. */
  onLoadMore?: () => Promise<void> | void
  /** With onLoadMore: false once there's nothing more to load. */
  hasMore?: boolean
  /** With onLoadMore: how many rows there are in all (on your server), so the footer says how much is loaded. */
  totalRows?: number
  /**
   * The line under the table: false hides it, a function draws your own from the counts. By default it's the count
   * and the pages, or with virtual the rows in view and how much is loaded. Its words come from LocaleProvider.
   */
  footer?: false | ((info: DataTableFooterInfo<TData>) => React.ReactNode)
  className?: string
}

const defaultPageSizes = [10, 20, 50]

/** A client-side data table: search, faceted filters, sorting, column visibility, selection and pagination. */
export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  searchPlaceholder,
  filters = [],
  pageSizes = defaultPageSizes,
  toolbar,
  exportable = false,
  emptyMessage,
  autoResetPage = true,
  virtual = false,
  height = 480,
  onLoadMore,
  hasMore = true,
  totalRows,
  footer,
  className,
}: DataTableProps<TData>) {
  const { t } = useLocale()
  const searchLabel = searchPlaceholder ?? t("searchTable")
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId,
    globalFilterFn: "includesString",
    initialState: { pagination: { pageIndex: 0, pageSize: pageSizes[0] ?? 10 } },
    autoResetPageIndex: autoResetPage,
  })

  // With autoResetPage off, the table resets the page itself where it still should: a new search or filter starts
  // from the first page, and a page the rows no longer reach falls back to the last one.
  const filterKey = autoResetPage ? "" : JSON.stringify([table.state.columnFilters, table.state.globalFilter ?? ""])
  const lastFilterKey = React.useRef(filterKey)
  const { pageIndex } = table.state.pagination
  const pageCount = table.getPageCount()
  React.useEffect(() => {
    if (autoResetPage) return
    if (filterKey !== lastFilterKey.current) {
      lastFilterKey.current = filterKey
      table.setPageIndex(0)
    } else if (pageCount > 0 && pageIndex > pageCount - 1) table.setPageIndex(pageCount - 1)
  }, [autoResetPage, filterKey, pageIndex, pageCount, table])

  const cardRef = React.useRef<HTMLDivElement>(null)
  const selectable = columns.some((column) => column.id === "select")
  const isFiltered = table.state.columnFilters.length > 0 || Boolean(table.state.globalFilter)

  const emptyRow = (
      <TableRow className="hover:bg-transparent">
        <TableCell colSpan={table.getVisibleLeafColumns().length} className="py-10 text-center whitespace-normal">
          {/* An empty state: what happened and, after a search or filter, the way back. */}
          <div className="flex animate-in flex-col items-center gap-3 fade-in-0 blur-in-[3px] duration-(--duration-standard) ease-enter motion-reduce:animate-none">
            <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <SearchX className="size-5" />
            </span>
            <p className="text-sm font-medium">{emptyMessage ?? t("noRows")}</p>
            {isFiltered && (
              <>
                <p className="-mt-2 text-sm text-muted-foreground">{t("tryAnother")}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    table.resetColumnFilters()
                    table.setGlobalFilter("")
                  }}
                >
                  {t("clearFilters")}
                </Button>
              </>
            )}
          </div>
        </TableCell>
      </TableRow>
  )

  return (
    // The toolbar and the footer follow the table's own width (a container query), not the screen's: a table in a narrow
    // card gets the compact toolbar on a wide screen too.
    <div className={cn("@container w-full min-w-0 space-y-4", className)}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            prefix={<Search aria-hidden />}
            value={(table.state.globalFilter as string | undefined) ?? ""}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            placeholder={searchLabel}
            aria-label={searchLabel}
            // Where the table is narrower than 42rem the search fills the row beside the icon buttons (and never pushes
            // them onto a row of their own); wider, it gives way to the filter buttons first, between 10rem and 16rem.
            className="h-8 min-w-0 flex-1 @2xl:max-w-64 @2xl:min-w-40"
          />
          {/* Where the table is wide, each filter is a button of its own; narrower, they're one Filters menu. Reset is
              at the end of the chips under the toolbar. */}
          <div className="contents @max-2xl:hidden">
            {filters.map((filter) => (
              <DataTableFacetedFilter key={filter.column} table={table} filter={filter} />
            ))}
          </div>
          {filters.length > 0 && (
            <div className="@2xl:hidden">
              <DataTableFilterMenu table={table} filters={filters} />
            </div>
          )}
          {/* Actions always at the end: export and columns, then your own (e.g. New) last. */}
          <div className="ms-auto flex items-center gap-2">
            {exportable && <DataTableExportMenu table={table} options={exportable === true ? {} : exportable} />}
            <DataTableViewOptions table={table} />
            {toolbar?.(table)}
          </div>
        </div>
        <DataTableActiveFilters table={table} filters={filters} />
      </div>

      {virtual ? (
        <DataTableVirtualBody
          table={table}
          height={height}
          emptyRow={emptyRow}
          selectable={selectable}
          onLoadMore={onLoadMore}
          hasMore={hasMore}
          totalRows={totalRows}
          footer={footer}
        />
      ) : (
        <>
          {/* A card of its own, so the table stands out on the page; the table inside scrolls sideways when it must. */}
          <div ref={cardRef} className="relative overflow-hidden rounded-lg border bg-card text-card-foreground">
            <ScrollEdges card={cardRef} />
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="hover:bg-transparent">
                    {headerGroup.headers.map((header) => {
                      const sorted = header.column.getIsSorted()
                      return (
                        <TableHead
                          key={header.id}
                          aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                          className="first:ps-4"
                        >
                          {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="first:ps-4">
                          <table.FlexRender cell={cell} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  emptyRow
                )}
              </TableBody>
            </Table>
          </div>

          {footer === undefined ? (
            <DataTablePagination table={table} pageSizes={pageSizes} selectable={selectable} />
          ) : (
            footer !== false &&
            footer({
              table,
              rows: table.getFilteredRowModel().rows.length,
              loaded: table.getCoreRowModel().rows.length,
              range: null,
              selected: Object.keys(table.state.rowSelection).length,
              hasMore,
              totalRows,
            })
          )}
        </>
      )}
    </div>
  )
}

export type Payment = "paid" | "pending" | "refunded" | "failed"
export type Fulfillment = "unfulfilled" | "shipped" | "delivered"
export type Order = {
  id: string
  date: string
  customer: string
  email: string
  avatar?: string
  items: number
  total: number
  payment: Payment
  fulfillment: Fulfillment
}

const initialOrders: Order[] = [
  { id: "#1048", date: "2026-10-17", customer: "Olivia Martin", email: "olivia@example.com", avatar: "https://cdn.21st.dev/assets/mirror/d8/d8dab29a5736d5c2b0084d720d3db02c785560071609be501541922928fdf831.jpg", items: 3, total: 249, payment: "paid", fulfillment: "unfulfilled" },
  { id: "#1047", date: "2026-10-17", customer: "Jackson Lee", email: "jackson@example.com", avatar: "https://cdn.21st.dev/assets/mirror/9a/9aac54d62e727561f6958213b8a3649230a3bba61ba5ddf63c69d3c6e4aecb0a.jpg", items: 1, total: 129, payment: "pending", fulfillment: "unfulfilled" },
  { id: "#1046", date: "2026-10-16", customer: "Isabella Nguyen", email: "isabella@example.com", avatar: "https://cdn.21st.dev/assets/mirror/ee/ee794ad2b1016f820a8dffbfe5602d0ef612da197096715c1b200aac385c0017.jpg", items: 2, total: 98, payment: "paid", fulfillment: "shipped" },
  { id: "#1045", date: "2026-10-16", customer: "William Kim", email: "will@example.com", items: 1, total: 129, payment: "refunded", fulfillment: "delivered" },
  { id: "#1044", date: "2026-10-15", customer: "Sofia Davis", email: "sofia@example.com", avatar: "https://cdn.21st.dev/assets/mirror/f0/f07b84f12ef125cbb837a7bd64da401992f5f62bd55fee10d01cd3dcc8abae80.jpg", items: 4, total: 412, payment: "paid", fulfillment: "delivered" },
  { id: "#1043", date: "2026-10-15", customer: "Budi Santoso", email: "budi@example.com", items: 1, total: 249, payment: "failed", fulfillment: "unfulfilled" },
  { id: "#1042", date: "2026-10-14", customer: "Ayu Lestari", email: "ayu@example.com", avatar: "https://cdn.21st.dev/assets/mirror/20/20bb8458e0bb0345aae5ab6a975650d1210fdfc5721729b456f7342fc59b3113.jpg", items: 2, total: 74, payment: "paid", fulfillment: "shipped" },
  { id: "#1041", date: "2026-10-14", customer: "Liam Johnson", email: "liam@example.com", avatar: "https://cdn.21st.dev/assets/mirror/a6/a634d4f02fe5b77804943c1d74b8d70e35ffe26454e0e9af9717432a2c72bfde.jpg", items: 5, total: 538, payment: "paid", fulfillment: "delivered" },
  { id: "#1040", date: "2026-10-13", customer: "Emma Wilson", email: "emma@example.com", items: 1, total: 249, payment: "pending", fulfillment: "unfulfilled" },
  { id: "#1039", date: "2026-10-13", customer: "Rizky Pratama", email: "rizky@example.com", avatar: "https://cdn.21st.dev/assets/mirror/60/60c2053e9aa4900708d262ddb15313d1f5b9e5daad2c0f6ace8c41f4fd78a015.jpg", items: 2, total: 98, payment: "paid", fulfillment: "delivered" },
  { id: "#1038", date: "2026-10-12", customer: "Noah Brown", email: "noah@example.com", items: 3, total: 187, payment: "paid", fulfillment: "delivered" },
  { id: "#1037", date: "2026-10-11", customer: "Mia Garcia", email: "mia@example.com", avatar: "https://cdn.21st.dev/assets/mirror/29/290be3d3c351224b8fdfd669b6c38243ab47f74e0055f20b97893644e0406ad5.jpg", items: 1, total: 49, payment: "refunded", fulfillment: "unfulfilled" },
]

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

// Status is always an icon and a word, never color alone.
const payments = {
  paid: { label: "Paid", icon: CircleCheck, color: "success" },
  pending: { label: "Pending", icon: Clock, color: "warning" },
  refunded: { label: "Refunded", icon: RotateCcw, color: "neutral" },
  failed: { label: "Failed", icon: CircleX, color: "destructive" },
} as const
const fulfillments = {
  unfulfilled: { label: "Unfulfilled", icon: Clock, color: "warning" },
  shipped: { label: "Shipped", icon: Truck, color: "info" },
  delivered: { label: "Delivered", icon: PackageCheck, color: "success" },
} as const

function StatusBadge({ status }: { status: { label: string; icon: React.ComponentType; color: "success" | "warning" | "neutral" | "destructive" | "info" } }) {
  const Icon = status.icon
  return (
    <Badge variant="soft" color={status.color}>
      <Icon aria-hidden />
      {status.label}
    </Badge>
  )
}

const filters: DataTableFilter[] = [
  { column: "payment", title: "Payment", options: Object.entries(payments).map(([value, s]) => ({ value, label: s.label, icon: s.icon })) },
  { column: "fulfillment", title: "Fulfillment", options: Object.entries(fulfillments).map(([value, s]) => ({ value, label: s.label, icon: s.icon })) },
]

const helper = createDataTableColumnHelper<Order>()

/**
 * A store's orders: search, payment and fulfillment filters, sorting, columns, export, and pages. Select rows to
 * ship or deliver them together; each row's menu does the same for one order, and the table updates in place. Your
 * orders come in as `orders` (a new list replaces what's shown), and every change goes to `onUpdate` first in the
 * table, undone with its message if it throws.
 */
export function OrdersTable({
  title = "Orders",
  orders: given = initialOrders,
  currency = "USD",
  locale = "en-US",
  onUpdate,
  onCreate,
}: {
  title?: React.ReactNode
  orders?: Order[]
  currency?: string
  locale?: string
  /** Ships, delivers or refunds orders, by id. */
  onUpdate?: (ids: string[], change: Partial<Pick<Order, "fulfillment" | "payment">>) => Promise<void> | void
  onCreate?: () => void
}) {
  const [orders, setOrders] = useState(given)
  // A new list from you replaces what's shown.
  const [lastGiven, setLastGiven] = useState(given)
  if (given !== lastGiven) {
    setLastGiven(given)
    setOrders(given)
  }
  const [problem, setProblem] = useState<string | null>(null)
  // The latest handler, for the row menus the columns made once.
  const onUpdateRef = useRef(onUpdate)
  onUpdateRef.current = onUpdate
  const money = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency])

  function update(ids: string[], change: Partial<Pick<Order, "fulfillment" | "payment">>) {
    let before: Order[] = []
    setOrders((all) => {
      before = all
      return all.map((order) => (ids.includes(order.id) ? { ...order, ...change } : order))
    })
    setProblem(null)
    void Promise.resolve()
      .then(() => onUpdateRef.current?.(ids, change))
      .catch((e) => {
        setOrders(before)
        setProblem(e instanceof Error ? e.message : "That didn't go through. Try again.")
      })
  }

  const columns = useMemo(
    () =>
      helper.columns([
        dataTableSelectColumn<Order>(),
        helper.accessor("id", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Order" />,
          cell: ({ row }) => (
            <div>
              <p className="font-medium tabular-nums">{row.original.id}</p>
              <p className="text-xs text-muted-foreground">{day.format(new Date(row.original.date))}</p>
            </div>
          ),
          enableHiding: false,
        }),
        helper.accessor("customer", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-3">
              <Avatar src={row.original.avatar} name={row.original.customer} size="sm" />
              <div className="min-w-0">
                <p className="truncate font-medium">{row.original.customer}</p>
                <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
              </div>
            </div>
          ),
        }),
        helper.accessor("payment", {
          header: "Payment",
          cell: ({ getValue }) => <StatusBadge status={payments[getValue()]} />,
          filterFn: "oneOf",
        }),
        helper.accessor("fulfillment", {
          header: "Fulfillment",
          cell: ({ getValue }) => <StatusBadge status={fulfillments[getValue()]} />,
          filterFn: "oneOf",
        }),
        helper.accessor("items", {
          header: "Items",
          cell: ({ getValue }) => <span className="text-muted-foreground tabular-nums">{getValue()}</span>,
        }),
        helper.accessor("total", {
          header: ({ column }) => (
            <div className="text-end">
              <DataTableColumnHeader column={column} title="Total" className="-me-3" />
            </div>
          ),
          cell: ({ getValue }) => <div className="text-end font-medium tabular-nums">{money.format(getValue())}</div>,
        }),
        helper.display({
          id: "actions",
          cell: ({ row }) => {
            const order = row.original
            return (
              <div className="text-end">
                <DropdownMenu
                  trigger={
                    <Button variant="ghost" size="icon-sm" aria-label={`Actions for order ${order.id}`}>
                      <MoreHorizontal />
                    </Button>
                  }
                  align="end"
                  items={[
                    { type: "label", label: `Order ${order.id}` },
                    { label: "Mark as shipped", icon: <Truck />, disabled: order.fulfillment !== "unfulfilled", onSelect: () => update([order.id], { fulfillment: "shipped" }) },
                    { label: "Mark as delivered", icon: <PackageCheck />, disabled: order.fulfillment === "delivered", onSelect: () => update([order.id], { fulfillment: "delivered" }) },
                    { type: "separator" },
                    { label: "Refund", icon: <RotateCcw />, color: "destructive", disabled: order.payment !== "paid", onSelect: () => update([order.id], { payment: "refunded" }) },
                  ]}
                />
              </div>
            )
          },
        }),
      ]),
    [money]
  )

  const open = orders.filter((order) => order.fulfillment === "unfulfilled" && order.payment === "paid").length

  return (
    <section aria-labelledby="orders-table-title" className="bg-background p-4 sm:p-6">
      <div className="rounded-xl border bg-card">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b p-4 sm:px-6">
          <div>
            <h2 id="orders-table-title" className="font-semibold">
              {title}
            </h2>
            <p className={problem ? "mt-0.5 text-sm text-destructive-text" : "mt-0.5 text-sm text-muted-foreground"} role={problem ? "alert" : undefined}>
              {problem ?? (open === 0 ? "Every paid order is on its way." : `${open} paid ${open === 1 ? "order is" : "orders are"} waiting to ship.`)}
            </p>
          </div>
          <Button size="sm" onClick={onCreate}>
            <Plus aria-hidden /> Create order
          </Button>
        </div>
        <DataTable
          className="p-4 sm:px-6"
          columns={columns}
          data={orders}
          getRowId={(row) => row.id}
          searchPlaceholder="Search orders…"
          filters={filters}
          pageSizes={[8, 20, 50]}
          exportable={{ filename: "orders", columns: { total: { label: `Total (${currency})` } } }}
          emptyMessage="No orders match. Try another search or clear the filters."
          toolbar={(table) => {
            const ids = Object.keys(table.state.rowSelection)
            if (ids.length === 0) return null
            // Shipping skips what's already on its way; nothing moves backwards.
            const unshipped = orders.filter((order) => ids.includes(order.id) && order.fulfillment === "unfulfilled").map((order) => order.id)
            const done = (targets: string[], change: Partial<Order>) => {
              update(targets, change)
              table.resetRowSelection()
            }
            return (
              <>
                <Button size="sm" variant="outline" className="h-8" disabled={unshipped.length === 0} onClick={() => done(unshipped, { fulfillment: "shipped" })}>
                  <Truck aria-hidden /> Ship {unshipped.length || ""}
                </Button>
                <Button size="sm" variant="outline" className="h-8" onClick={() => done(ids, { fulfillment: "delivered" })}>
                  <PackageCheck aria-hidden /> Mark delivered
                </Button>
              </>
            )
          }}
        />
      </div>
    </section>
  )
}

export default OrdersTable
