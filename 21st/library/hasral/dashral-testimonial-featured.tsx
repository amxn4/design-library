"use client"

import * as React from "react"
import { useState } from "react"
import { ChevronLeft, ChevronRight, Loader2, Quote } from "lucide-react"
import { Avatar as AvatarPrimitive, Slot, Tooltip as TooltipPrimitive } from "radix-ui"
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

export type Story = { text: string; name: string; role: string; company?: string; src?: string; stat?: { value: string; label: string } }

const sampleQuotes: Story[] = [
  {
    text: "We used to argue about whose spreadsheet was right. Now there's one dashboard, and Monday's meeting takes fifteen minutes instead of an hour.",
    name: "Olivia Martin",
    role: "Head of Operations",
    company: "Acme",
    src: "https://cdn.21st.dev/assets/mirror/d8/d8dab29a5736d5c2b0084d720d3db02c785560071609be501541922928fdf831.jpg",
    stat: { value: "4×", label: "shorter weekly meetings" },
  },
  {
    text: "The alerts caught a broken checkout on a Sunday night. That one message paid for the whole year.",
    name: "Liam Johnson",
    role: "Engineering Manager",
    company: "Globex",
    src: "https://cdn.21st.dev/assets/mirror/a6/a634d4f02fe5b77804943c1d74b8d70e35ffe26454e0e9af9717432a2c72bfde.jpg",
    stat: { value: "$38K", label: "saved in one weekend" },
  },
  {
    text: "Our finance team finally trusts the numbers. The exports open in Excel exactly the way they expect.",
    name: "Budi Santoso",
    role: "CFO",
    company: "PT Nusantara",
    stat: { value: "12 h", label: "of reporting saved a month" },
  },
]
const sampleLogos: React.ReactNode[] = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Nusantara"]

/**
 * One customer story at a time, large: the quote, who said it and the number it changed, with arrows and dots to
 * read the next. The companies that use the product sit underneath. Every part comes from props.
 */
export function TestimonialFeatured({
  quotes = sampleQuotes,
  logosTitle = "Trusted by teams at",
  logos = sampleLogos,
}: {
  quotes?: Story[]
  logosTitle?: string
  /** The companies under it: names, or logos of their own; none hides the row. */
  logos?: React.ReactNode[]
}) {
  const [index, setIndex] = useState(0)
  const quote = quotes[index]!
  const go = (step: number) => setIndex((index + step + quotes.length) % quotes.length)

  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-4xl">
        <figure aria-roledescription="carousel" aria-label="Customer stories" className="relative rounded-3xl border bg-card p-8 sm:p-12">
          <Quote aria-hidden className="size-8 fill-primary/15 text-primary-text" />
          {/* Keyed by the story, so each one fades in. */}
          <div key={index} aria-live="polite" className="animate-in fade-in-0 slide-in-from-bottom-1 duration-(--duration-standard) ease-enter">
            <blockquote className="mt-6 text-xl leading-relaxed font-medium tracking-tight text-pretty sm:text-2xl">“{quote.text}”</blockquote>
            <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-6">
              <span className="flex items-center gap-3">
                <Avatar src={quote.src} name={quote.name} alt="" size="lg" />
                <span className="grid">
                  <span className="font-semibold">{quote.name}</span>
                  <span className="text-sm text-muted-foreground">{quote.company ? `${quote.role}, ${quote.company}` : quote.role}</span>
                </span>
              </span>
              {quote.stat && (
                <span className="grid text-end">
                  <span className="text-3xl font-semibold tracking-tight text-primary-text">{quote.stat.value}</span>
                  <span className="text-sm text-muted-foreground">{quote.stat.label}</span>
                </span>
              )}
            </figcaption>
          </div>
          {quotes.length > 1 && (
            <div className="mt-8 flex items-center justify-between border-t pt-6">
              <div className="flex gap-1.5" role="group" aria-label="Choose a story">
                {quotes.map((q, i) => (
                  <button
                    key={q.name}
                    type="button"
                    aria-label={`Story ${i + 1}: ${q.name}`}
                    aria-current={i === index || undefined}
                    onClick={() => setIndex(i)}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-(--duration-standard) ease-standard outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${i === index ? "w-6 bg-primary" : "w-1.5 bg-border hover:bg-muted-foreground/50"}`}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon-sm" aria-label="Previous story" onClick={() => go(-1)}>
                  <ChevronLeft className="rtl:-scale-x-100" />
                </Button>
                <Button variant="outline" size="icon-sm" aria-label="Next story" onClick={() => go(1)}>
                  <ChevronRight className="rtl:-scale-x-100" />
                </Button>
              </div>
            </div>
          )}
        </figure>
        {logos.length > 0 && (
          <>
            <p className="mt-12 text-center text-sm text-muted-foreground">{logosTitle}</p>
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {logos.map((logo, i) => (
                <li key={i} className="text-lg font-semibold tracking-tight text-muted-foreground/70">
                  {logo}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}

export default TestimonialFeatured
