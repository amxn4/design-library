"use client"

import * as React from "react"
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { Bell, Blocks, Building2, Check, ChevronDownIcon, CreditCard, Eye, EyeOff, Loader2, Shield, User, Users } from "lucide-react"
import { Avatar as AvatarPrimitive, Direction, Label as LabelPrimitive, Slot, Switch as SwitchPrimitive, Tooltip as TooltipPrimitive } from "radix-ui"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { cva } from "class-variance-authority"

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

// ---- inlined from registry/dashral/native-select.tsx ----
type NativeSelectOption = string | { value: string; label?: string; disabled?: boolean }
type NativeSelectOptionGroup = { label: string; options: NativeSelectOption[] }

type NativeSelectProps = Omit<React.ComponentProps<"select">, "children"> &
  FieldOwnProps & {
    /** The choices: strings, { value, label, disabled }, or groups of them ({ label, options }). */
    options: (NativeSelectOption | NativeSelectOptionGroup)[]
    /** Shown while nothing is picked, as a first option that can't be picked again. */
    placeholder?: string
    classNames?: FieldClassNames & { select?: string; icon?: string }
  }

/** A styled native <select>: fully accessible and the phone's own picker on mobile. */
function NativeSelect(props: NativeSelectProps) {
  const [field, control] = splitFieldProps(props)
  return (
    <FieldWrapper {...field}>
      <NativeSelectControl {...control} />
    </FieldWrapper>
  )
}

function renderOption(option: NativeSelectOption) {
  const { value, label = value, disabled } = typeof option === "string" ? { value: option } : option
  return (
    <option key={value} value={value} disabled={disabled} className="text-foreground">
      {label}
    </option>
  )
}

function NativeSelectControl({ options, placeholder, className, classNames, ...rest }: Omit<NativeSelectProps, keyof FieldOwnProps>) {
  const props = useFieldControl(rest)
  // A placeholder only shows while the value is empty, so start there unless a value was given.
  const defaultValue = placeholder && props.value === undefined && props.defaultValue === undefined ? "" : props.defaultValue

  return (
    <div className="relative">
      <select
        data-slot="native-select"
        className={cn(
          "flex h-9 w-full appearance-none rounded-md border border-input bg-transparent py-1 pe-9 ps-3 text-base shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/15 md:text-sm dark:[&_option]:bg-popover",
          placeholder && "has-[option[value='']:checked]:text-muted-foreground",
          className,
          classNames?.select
        )}
        {...props}
        defaultValue={defaultValue}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) =>
          typeof option === "object" && "options" in option ? (
            <optgroup key={option.label} label={option.label}>
              {option.options.map(renderOption)}
            </optgroup>
          ) : (
            renderOption(option)
          )
        )}
      </select>
      <ChevronDownIcon
        aria-hidden
        className={cn("pointer-events-none absolute top-1/2 end-3 size-4 -translate-y-1/2 text-muted-foreground", classNames?.icon)}
      />
    </div>
  )
}

export { NativeSelect, type NativeSelectProps, type NativeSelectOption, type NativeSelectOptionGroup };

// ---- inlined from registry/dashral/switch.tsx ----
type ControlColor = "primary" | "neutral" | "info" | "success" | "warning" | "destructive" | "highlight"

// The track when on. Every class is written out in full so Tailwind finds it.
const trackColors: Record<ControlColor, string> = {
  primary: "data-[state=checked]:bg-primary",
  neutral: "data-[state=checked]:bg-foreground",
  info: "data-[state=checked]:bg-info",
  success: "data-[state=checked]:bg-success",
  warning: "data-[state=checked]:bg-warning",
  destructive: "data-[state=checked]:bg-destructive",
  highlight: "data-[state=checked]:bg-highlight",
}

type SwitchProps = React.ComponentProps<typeof SwitchPrimitive.Root> &
  ChoiceOwnProps & {
    /** The track's color when on. */
    color?: ControlColor
    /** "start" puts the label first and the switch at the far end, as in a settings row. */
    labelPosition?: "start" | "end"
    classNames?: FieldClassNames & { switch?: string }
  }

/** An on/off switch. Give it a label (and a description) and they sit beside it; clicking them flips it. */
function Switch({ label, description, error, id, disabled, labelPosition, color = "primary", className, classNames, ...props }: SwitchProps) {
  return (
    <ChoiceField {...{ label, description, error, id, disabled, labelPosition, classNames }} leading="leading-5">
      {(control) => (
        <SwitchControl
          {...props}
          {...control}
          color={color}
          disabled={disabled}
          aria-describedby={joinIds(props["aria-describedby"], control["aria-describedby"])}
          aria-invalid={props["aria-invalid"] ?? control["aria-invalid"]}
          className={cn(trackColors[color], className, classNames?.switch)}
        />
      )}
    </ChoiceField>
  )
}

function SwitchControl({ className, color, ...props }: Omit<React.ComponentProps<typeof SwitchPrimitive.Root>, "color"> & { color: ControlColor }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-color={color}
      className={cn(
        "peer inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-input",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-4 rounded-full bg-white ring-0 shadow-sm transition-transform duration-(--duration-standard) ease-spring data-[state=checked]:translate-x-[calc(100%)] rtl:data-[state=checked]:-translate-x-[calc(100%)] data-[state=unchecked]:translate-x-0.5 rtl:data-[state=unchecked]:-translate-x-0.5",
          // A white thumb would vanish on the light track neutral has in dark mode.
          color === "neutral" && "data-[state=checked]:bg-background"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch, type SwitchProps };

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

// The products named here are real ones, as examples: their names are their owners' trademarks, no affiliation implied. Put in the tools your product really works with.
const brands = { chat: "Slack", code: "GitHub", payments: "Stripe", files: "Dropbox" }

/** One settings section: its place in the nav and the title above its content. */
export type SettingsPage = { id: string; label: string; icon: React.ReactNode; description: string; badge?: React.ReactNode; count?: number }
export type SettingsGroup = { label: string; pages: SettingsPage[] }

const sampleGroups: SettingsGroup[] = [
  {
    label: "Account",
    pages: [
      { id: "profile", label: "Profile", icon: <User />, description: "How others see you across the workspace." },
      { id: "notifications", label: "Notifications", icon: <Bell />, description: "What reaches you, and where." },
      { id: "security", label: "Security", icon: <Shield />, description: "Sign-in, two-factor and your sessions." },
    ],
  },
  {
    label: "Workspace",
    pages: [
      { id: "general", label: "General", icon: <Building2 />, description: "Your workspace's name and address." },
      { id: "members", label: "Members", icon: <Users />, description: "Who's in the workspace, and their roles.", count: 12 },
      { id: "billing", label: "Billing", icon: <CreditCard />, description: "Your plan, seats and invoices.", badge: <Badge variant="soft" color="primary">Team</Badge> },
      { id: "integrations", label: "Integrations", icon: <Blocks />, description: "The tools Acme talks to." },
    ],
  },
]

/**
 * A settings page: grouped sections on the left with a highlight that slides to the one you pick, and that section
 * on the right. On phones the sections are a select above the content. Your sections come in `groups`, the one shown
 * is controllable (`onNavigate` when it changes), and `content` renders each one; the sample forms render without it.
 */
export function SettingsSidebar({
  groups = sampleGroups,
  current: currentProp,
  onNavigate,
  content = (page) => <Content id={page.id} />,
}: {
  groups?: SettingsGroup[]
  /** The section shown, by id (the block keeps it without it). */
  current?: string
  onNavigate?: (id: string) => void
  content?: (page: SettingsPage) => React.ReactNode
}) {
  const pages = groups.flatMap((g) => g.pages)
  const [ownCurrent, setOwnCurrent] = useState(pages[0]?.id ?? "")
  const current = currentProp ?? ownCurrent
  const setCurrent = (id: string) => {
    setOwnCurrent(id)
    onNavigate?.(id)
  }
  const [navRef, highlight] = useIndicator<HTMLElement>("[aria-current=page]")
  const page = pages.find((p) => p.id === current) ?? pages[0]
  if (!page) return null

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 p-4 sm:p-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10 md:p-10">
      <div className="md:hidden">
        <NativeSelect
          aria-label="Settings section"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          options={groups.map((g) => ({ label: g.label, options: g.pages.map((p) => ({ value: p.id, label: p.label })) }))}
        />
      </div>

      <nav ref={navRef} aria-label="Settings" className="relative hidden content-start md:grid">
        {highlight && (
          <span
            aria-hidden
            className={cn(indicatorMotion, "rounded-md bg-accent")}
            style={{ translate: `${highlight.x}px ${highlight.y}px`, width: highlight.width, height: highlight.height }}
          />
        )}
        {groups.map((group, g) => (
          <div key={group.label} className={cn(g > 0 && "mt-6")}>
            <p className="mb-1 px-3 text-xs font-medium text-muted-foreground">{group.label}</p>
            <ul className="grid gap-0.5">
              {group.pages.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-current={current === p.id ? "page" : undefined}
                    onClick={() => setCurrent(p.id)}
                    className="relative flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-[current=page]:font-medium aria-[current=page]:text-foreground [&>svg]:size-4 [&>svg]:shrink-0"
                  >
                    {p.icon}
                    <span className="flex-1 text-start">{p.label}</span>
                    {p.count !== undefined && <span className="text-xs text-muted-foreground tabular-nums">{p.count}</span>}
                    {p.badge}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Keyed by the section, so each one fades in. */}
      <section key={page.id} aria-labelledby="settings-title" className="grid min-w-0 content-start gap-6 animate-in fade-in-0 duration-(--duration-standard) ease-enter">
        <header className="border-b pb-5">
          <h2 id="settings-title" className="text-lg font-semibold">
            {page.label}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{page.description}</p>
        </header>
        {content(page)}
      </section>
    </div>
  )
}

function Content({ id }: { id: string }) {
  const save = (
    <div className="flex justify-end">
      <Button>Save changes</Button>
    </div>
  )

  switch (id) {
    case "profile":
      return (
        <div className="grid gap-5">
          <div className="flex items-center gap-4">
            <Avatar src="https://cdn.21st.dev/assets/mirror/d8/d8dab29a5736d5c2b0084d720d3db02c785560071609be501541922928fdf831.jpg" name="Olivia Martin" alt="" size="xl" />
            <Button variant="outline" size="sm">
              Change photo
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" defaultValue="Olivia Martin" />
            <Input label="Email" type="email" defaultValue="olivia@acme.com" />
          </div>
          {save}
        </div>
      )
    case "notifications":
      return (
        <div className="grid gap-5">
          <Switch label="Comments and mentions" description="When someone replies to you or @mentions you." labelPosition="start" defaultChecked />
          <Switch label="Weekly digest" description="A summary every Monday morning." labelPosition="start" defaultChecked />
          <Switch label="Product news" description="New features, once a month at most." labelPosition="start" />
        </div>
      )
    case "security":
      return (
        <div className="grid gap-5">
          <Switch label="Two-factor authentication" description="A code from your authenticator app at every sign-in." labelPosition="start" />
          <div className="grid gap-2">
            <p className="text-sm font-medium">Sessions</p>
            {[
              { device: "MacBook Pro · Chrome", where: "Jakarta · now", current: true },
              { device: "iPhone 15 · Safari", where: "Bandung · 2 days ago" },
            ].map((s) => (
              <div key={s.device} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                <span className="grid">
                  <span className="font-medium">{s.device}</span>
                  <span className="text-xs text-muted-foreground">{s.where}</span>
                </span>
                {s.current ? <Badge variant="soft" color="success">This device</Badge> : <Button variant="ghost" size="sm">Sign out</Button>}
              </div>
            ))}
          </div>
        </div>
      )
    case "general":
      return (
        <div className="grid gap-4">
          <Input label="Workspace name" defaultValue="Acme Inc." />
          <Input label="Address" prefix="dashral.com/" defaultValue="acme" description="Letters, numbers and dashes." />
          {save}
        </div>
      )
    case "members":
      return (
        <ul className="divide-y rounded-lg border">
          {[
            { name: "Olivia Martin", email: "olivia@acme.com", role: "Owner", src: "https://cdn.21st.dev/assets/mirror/d8/d8dab29a5736d5c2b0084d720d3db02c785560071609be501541922928fdf831.jpg" },
            { name: "Liam Johnson", email: "liam@acme.com", role: "Admin", src: "https://cdn.21st.dev/assets/mirror/a6/a634d4f02fe5b77804943c1d74b8d70e35ffe26454e0e9af9717432a2c72bfde.jpg" },
            { name: "Budi Santoso", email: "budi@acme.com", role: "Member" },
          ].map((m) => (
            <li key={m.email} className="flex items-center gap-3 p-3">
              <Avatar src={m.src} name={m.name} alt="" />
              <span className="grid min-w-0 flex-1">
                <span className="truncate text-sm font-medium">{m.name}</span>
                <span className="truncate text-xs text-muted-foreground">{m.email}</span>
              </span>
              <Badge variant="outline" color="neutral">
                {m.role}
              </Badge>
            </li>
          ))}
        </ul>
      )
    case "billing":
      return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4">
          <div>
            <p className="text-sm font-semibold">Team plan · $49 a month</p>
            <p className="text-sm text-muted-foreground">12 of 15 seats · renews Nov 1, 2026</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              Invoices
            </Button>
            <Button size="sm">Upgrade</Button>
          </div>
        </div>
      )
    default:
      return (
        <ul className="grid gap-3 sm:grid-cols-2">
          {[
            { name: brands.chat, about: "Alerts in your channels", on: true },
            { name: brands.code, about: "Link issues to pull requests", on: true },
            { name: brands.payments, about: "Revenue in your dashboards" },
            { name: brands.files, about: `Attach files from ${brands.files}` },
          ].map((tool) => (
            <li key={tool.name} className="flex items-center justify-between gap-3 rounded-lg border p-3">
              <span className="grid">
                <span className="text-sm font-medium">{tool.name}</span>
                <span className="text-xs text-muted-foreground">{tool.about}</span>
              </span>
              <Button variant={tool.on ? "outline" : "solid"} size="sm">
                {tool.on ? "Connected" : "Connect"}
              </Button>
            </li>
          ))}
        </ul>
      )
  }
}

export default SettingsSidebar
