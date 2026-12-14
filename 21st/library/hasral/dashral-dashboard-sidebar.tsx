"use client"

import * as React from "react"
import { useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRightIcon, BarChart3, CheckIcon, ChevronDown, ChevronRightIcon, ChevronsUpDown, CreditCard, FileText, Inbox, LayoutDashboard, Loader2, LogOut, Menu, Package, PanelLeftClose, PanelLeftOpen, Settings, ShoppingCart, Sparkles, User, Users, X, XIcon } from "lucide-react"
import { Avatar as AvatarPrimitive, Dialog as SheetPrimitive, Direction, DropdownMenu as DropdownMenuPrimitive, Progress as ProgressPrimitive, Slot, Tooltip as TooltipPrimitive } from "radix-ui"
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

/** A page in the sidebar, with a count, or a section that opens to its children. Pages are named by their label. */
export type SidebarItem = { label: string; icon: React.ReactNode; count?: number; children?: string[] }
export type SidebarGroup = { label: string; items: SidebarItem[] }
/** What the account menu asks for. */
export type AccountAction = "profile" | "billing" | "settings" | "sign-out"
/** Everything the sidebar shows besides where you are. */
type Config = {
  groups: SidebarGroup[]
  brand: { name: string; plan?: string; mark?: string }
  user: { name: string; email: string; src?: string }
  /** The card above the account: a line, a meter and a button; null hides it. */
  promo: { title: string; value: number; action: string; onAction?: () => void } | null
  onAccount?: (action: AccountAction) => void
}

const sampleGroups: SidebarGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", icon: <LayoutDashboard /> },
      { label: "Inbox", icon: <Inbox />, count: 4 },
      { label: "Reports", icon: <BarChart3 />, children: ["Sales", "Traffic", "Cohorts"] },
    ],
  },
  {
    label: "Store",
    items: [
      { label: "Orders", icon: <ShoppingCart />, count: 12 },
      { label: "Products", icon: <Package /> },
      { label: "Customers", icon: <Users /> },
      { label: "Invoices", icon: <FileText /> },
    ],
  },
]

/**
 * A dashboard's sidebar: the product, grouped pages with counts, a section that opens (Reports), a plan card and the
 * account menu. It collapses to a rail of icons with their names in tooltips, and on phones becomes a top bar whose
 * menu opens in a sheet. Every part comes from props: your pages (the one you're on controllable, `onNavigate` to go
 * there), brand, user and promo card.
 */
export function DashboardSidebar({
  groups = sampleGroups,
  current: currentProp,
  onNavigate,
  brand = { name: "Acme Inc.", plan: "Team plan" },
  user = { name: "Olivia Martin", email: "olivia@acme.com", src: "https://cdn.21st.dev/assets/mirror/d8/d8dab29a5736d5c2b0084d720d3db02c785560071609be501541922928fdf831.jpg" },
  promo = { title: "7 of 10 seats used", value: 70, action: "Upgrade to Business" },
  onAccount,
}: {
  groups?: SidebarGroup[]
  /** The page you're on, by label (the sidebar keeps it without it). */
  current?: string
  onNavigate?: (page: string) => void
  brand?: Config["brand"]
  user?: Config["user"]
  promo?: Config["promo"]
  onAccount?: Config["onAccount"]
}) {
  const config: Config = { groups, brand, user, promo, onAccount }
  const [collapsed, setCollapsed] = useState(false)
  const [ownCurrent, setOwnCurrent] = useState(groups[0]?.items[0]?.label ?? "")
  const current = currentProp ?? ownCurrent
  const setCurrent = (page: string) => {
    setOwnCurrent(page)
    onNavigate?.(page)
  }
  const [open, setOpen] = useState<string[]>(() => groups.flatMap((g) => g.items.filter((i) => i.children).map((i) => i.label)).slice(0, 1))
  const [sheet, setSheet] = useState(false)

  return (
    <>
      {/* Phones: a top bar, and the same menu in a sheet. */}
      <div className="flex h-14 items-center gap-3 border-b bg-sidebar px-4 md:hidden">
        <Button variant="ghost" size="icon" aria-label="Open the menu" onClick={() => setSheet(true)}>
          <Menu />
        </Button>
        <Brand brand={brand} />
      </div>
      <Sheet open={sheet} onOpenChange={setSheet} side="left" title="Menu" padding="none" showCloseButton={false} className="w-72 bg-sidebar" classNames={{ header: "sr-only" }}>
        <SidebarBody
          config={config}
          inSheet
          collapsed={false}
          current={current}
          open={open}
          onOpen={setOpen}
          onPick={(page) => {
            setCurrent(page)
            setSheet(false)
          }}
        />
      </Sheet>

      <aside
        aria-label="Sidebar"
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 border-e bg-sidebar transition-[width] duration-(--duration-standard) ease-standard motion-reduce:transition-none md:block",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarBody config={config} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} current={current} open={open} onOpen={setOpen} onPick={setCurrent} />
      </aside>
    </>
  )
}

function Brand({ brand, compact = false }: { brand: Config["brand"]; compact?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
        {brand.mark ?? brand.name[0]}
      </span>
      {!compact && (
        <span className="grid min-w-0">
          <span className="truncate text-sm font-semibold">{brand.name}</span>
          {brand.plan && <span className="truncate text-xs text-muted-foreground">{brand.plan}</span>}
        </span>
      )}
    </span>
  )
}

function SidebarBody({
  config: { groups, brand, user, promo, onAccount },
  inSheet = false,
  collapsed,
  onToggle,
  current,
  open,
  onOpen,
  onPick,
}: {
  config: Config
  /** In the phone sheet: a close button where the collapse button would be. */
  inSheet?: boolean
  collapsed: boolean
  onToggle?: () => void
  current: string
  open: string[]
  onOpen: (open: string[]) => void
  onPick: (page: string) => void
}) {
  // One highlight behind the current page, sliding to the next one you open.
  const [navRef, highlight] = useIndicator<HTMLElement>("[aria-current=page]")
  const row =
    "relative flex h-9 w-full items-center gap-3 rounded-md text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 [&>svg]:size-4 [&>svg]:shrink-0"

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 shrink-0 items-center gap-2 px-4", collapsed && "justify-center px-0")}>
        {collapsed ? (
          <Tooltip content="Expand sidebar" side="right">
            <button type="button" aria-label="Expand sidebar" onClick={onToggle} className="group relative rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              <Brand brand={brand} compact />
              <span aria-hidden className="absolute inset-0 hidden items-center justify-center rounded-lg bg-sidebar-accent text-foreground group-hover:flex [&>svg]:size-4">
                <PanelLeftOpen />
              </span>
            </button>
          </Tooltip>
        ) : (
          <>
            <Brand brand={brand} />
            {inSheet && (
              <SheetClose asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Close the menu" className="ms-auto text-muted-foreground">
                  <X />
                </Button>
              </SheetClose>
            )}
            {onToggle && (
              <Button variant="ghost" size="icon-sm" aria-label="Collapse sidebar" onClick={onToggle} className="ms-auto text-muted-foreground">
                <PanelLeftClose />
              </Button>
            )}
          </>
        )}
      </div>

      <nav ref={navRef} aria-label="Main" className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {highlight && (
          <span
            aria-hidden
            className={cn(indicatorMotion, "rounded-md bg-sidebar-accent")}
            style={{ translate: `${highlight.x}px ${highlight.y}px`, width: highlight.width, height: highlight.height }}
          />
        )}
        {groups.map((group, g) => (
          <div key={group.label} className={cn(g > 0 && "mt-5")}>
            {collapsed ? (
              g > 0 && <span aria-hidden className="mx-auto mb-3 block h-px w-6 bg-border" />
            ) : (
              <p className="mb-1 px-3 text-xs font-medium text-muted-foreground">{group.label}</p>
            )}
            <ul className="grid gap-0.5">
              {group.items.map((item) => {
                const here = current === item.label || item.children?.includes(current)
                const expanded = open.includes(item.label)

                if (collapsed) {
                  const icon = (
                    <button
                      type="button"
                      aria-label={item.count ? `${item.label}, ${item.count}` : item.label}
                      aria-current={here ? "page" : undefined}
                      onClick={() => !item.children && onPick(item.label)}
                      className={cn(row, "justify-center", here ? "text-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground")}
                    >
                      {item.icon}
                      {item.count && <span aria-hidden className="absolute end-1.5 top-1.5 size-1.5 rounded-full bg-primary" />}
                    </button>
                  )
                  return (
                    <li key={item.label}>
                      {item.children ? (
                        // A section opens to the side when the rail is collapsed.
                        <DropdownMenu
                          side="right"
                          align="start"
                          className="w-44"
                          trigger={icon}
                          items={[{ type: "label", label: item.label }, ...item.children.map((child) => ({ label: child, onSelect: () => onPick(child) }))]}
                        />
                      ) : (
                        <Tooltip content={item.count ? `${item.label} · ${item.count}` : item.label} side="right">
                          {icon}
                        </Tooltip>
                      )}
                    </li>
                  )
                }

                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      aria-current={!item.children && here ? "page" : undefined}
                      aria-expanded={item.children ? expanded : undefined}
                      onClick={() => (item.children ? onOpen(expanded ? open.filter((o) => o !== item.label) : [...open, item.label]) : onPick(item.label))}
                      className={cn(row, "px-3", here ? "font-medium text-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground")}
                    >
                      {item.icon}
                      <span className="flex-1 truncate text-start">{item.label}</span>
                      {item.count && <span className="rounded-full bg-primary/12 px-1.5 text-[11px] font-medium text-primary-text tabular-nums">{item.count}</span>}
                      {item.children && (
                        <ChevronDown aria-hidden className={cn("size-4 text-muted-foreground transition-transform duration-(--duration-standard) ease-standard", !expanded && "-rotate-90 rtl:rotate-90")} />
                      )}
                    </button>
                    {item.children && (
                      <div
                        inert={!expanded || undefined}
                        className="grid transition-[grid-template-rows] duration-(--duration-standard) ease-standard motion-reduce:transition-none"
                        style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
                      >
                        <ul className="ms-5 min-h-0 overflow-hidden border-s ps-2">
                          {item.children.map((child) => (
                            <li key={child} className="pt-0.5">
                              <button
                                type="button"
                                aria-current={current === child ? "page" : undefined}
                                onClick={() => onPick(child)}
                                className={cn(row, "h-8 px-3", current === child ? "font-medium text-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground")}
                              >
                                {child}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn("grid shrink-0 gap-3 border-t p-3", collapsed && "justify-center")}>
        {!collapsed && promo && (
          <div className="rounded-lg border bg-card p-3">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Sparkles className="size-4 text-primary-text" aria-hidden /> {promo.title}
            </p>
            <Progress value={promo.value} className="mt-2 h-1.5" aria-label={promo.title} />
            <Button size="sm" className="mt-3 w-full" onClick={promo.onAction}>
              {promo.action}
            </Button>
          </div>
        )}
        <DropdownMenu
          side={collapsed ? "right" : "top"}
          align={collapsed ? "end" : "start"}
          className="w-56"
          trigger={
            <button
              type="button"
              aria-label={`Account menu for ${user.name}`}
              className={cn("flex items-center gap-3 rounded-md p-1.5 text-start outline-none transition-colors hover:bg-sidebar-accent/60 focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:bg-sidebar-accent", !collapsed && "w-full")}
            >
              <Avatar src={user.src} name={user.name} alt="" size="md" />
              {!collapsed && (
                <>
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate text-sm font-medium">{user.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  </span>
                  <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </>
              )}
            </button>
          }
          items={[
            { label: "Profile", icon: <User />, onSelect: () => onAccount?.("profile") },
            { label: "Billing", icon: <CreditCard />, onSelect: () => onAccount?.("billing") },
            { label: "Settings", icon: <Settings />, onSelect: () => onAccount?.("settings") },
            { type: "separator" },
            { label: "Sign out", icon: <LogOut />, color: "destructive", onSelect: () => onAccount?.("sign-out") },
          ]}
        />
      </div>
    </div>
  )
}

export default DashboardSidebar
