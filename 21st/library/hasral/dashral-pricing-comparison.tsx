"use client"

import { Check, ChevronLeftIcon, ChevronRightIcon, Info, Loader2, Minus } from "lucide-react"
import * as React from "react"
import { type CSSProperties } from "react"
import { Slot, Tooltip as TooltipPrimitive } from "radix-ui"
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

/** A plan's column: its name, its price a month as shown, and its button (a link, or onSelect without one). */
export type ComparePlan = { name: string; price: string; popular?: boolean; cta: string; href?: string }
/** Included (true), not (false), or what it comes with ("20"). */
export type CompareValue = boolean | string
/** A group of rows; each row has one value per plan, in the plans' order. */
export type CompareGroup = { title: string; rows: { feature: string; hint?: string; values: CompareValue[] }[] }

const samplePlans: ComparePlan[] = [
  { name: "Starter", price: "$0", cta: "Start free", href: "#" },
  { name: "Team", price: "$29", popular: true, cta: "Start trial", href: "#" },
  { name: "Business", price: "$79", cta: "Talk to sales", href: "#" },
]

type Value = CompareValue
const sampleGroups: CompareGroup[] = [
  {
    title: "Dashboards",
    rows: [
      { feature: "Dashboards", values: ["1", "Unlimited", "Unlimited"] },
      { feature: "Data sources", values: ["3", "20", "Unlimited"] },
      { feature: "History", hint: "How far back your charts can go.", values: ["7 days", "1 year", "Unlimited"] },
      { feature: "Scheduled reports", values: [false, true, true] },
    ],
  },
  {
    title: "Team",
    rows: [
      { feature: "Members", values: ["1", "Up to 25", "Unlimited"] },
      { feature: "Roles and permissions", values: [false, true, true] },
      { feature: "Single sign-on (SSO)", hint: "Sign in with Okta, Azure AD or Google Workspace.", values: [false, false, true] },
      { feature: "Audit log", values: [false, false, true] },
    ],
  },
  {
    title: "Support",
    rows: [
      { feature: "Community", values: [true, true, true] },
      { feature: "Email support", values: [false, true, true] },
      { feature: "Account manager", values: [false, false, true] },
    ],
  },
]

function Cell({ value }: { value: Value }) {
  if (value === true) return <Check className="mx-auto size-4 text-primary-text" aria-label="Included" />
  if (value === false) return <Minus className="mx-auto size-4 text-muted-foreground/50" aria-label="Not included" />
  return <span className="text-sm">{value}</span>
}

/**
 * Plans compared feature by feature: a header row with each plan's price and action, groups of rows, a hint on the
 * features that need one, and the popular plan's column tinted. Scrolls sideways on phones, the feature names
 * staying in place. Every part comes from props.
 */
export function PricingComparison({
  eyebrow = "Compare plans",
  title = "Everything in each plan",
  plans = samplePlans,
  groups = sampleGroups,
  per = "/ month",
  onSelect,
}: {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  plans?: ComparePlan[]
  groups?: CompareGroup[]
  /** After each price. */
  per?: string
  onSelect?: (plan: ComparePlan) => void
}) {
  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          {eyebrow && <p className="text-sm font-medium text-primary-text">{eyebrow}</p>}
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">{title}</h2>
        </div>

        <ScrollShadow orientation="horizontal" fade="end" className="mt-10">
          {/* Fixed layout: the plan columns share the width equally. */}
          <table className="w-full min-w-[40rem] table-fixed border-separate border-spacing-0 text-start">
            <caption className="sr-only">Features by plan</caption>
            <thead>
              <tr>
                <th scope="col" className="sticky start-0 z-10 w-1/3 bg-background pb-6 text-start align-bottom text-sm font-medium text-muted-foreground">
                  Features
                </th>
                {plans.map((plan) => (
                  <th key={plan.name} scope="col" className={cn("px-2 pb-6 text-center align-bottom sm:px-4", plan.popular && "rounded-t-xl bg-primary/5 pt-4")}>
                    <span className="block text-base font-semibold">{plan.name}</span>
                    <span className="mt-1 block text-sm font-normal text-muted-foreground">
                      <span className="text-2xl font-semibold text-foreground">{plan.price}</span> {per}
                    </span>
                    {plan.href ? (
                      <Button size="sm" variant={plan.popular ? "solid" : "outline"} className="mt-4 h-auto min-h-8 w-full py-1.5 leading-snug text-balance whitespace-normal" asChild>
                        <a href={plan.href}>{plan.cta}</a>
                      </Button>
                    ) : (
                      <Button size="sm" variant={plan.popular ? "solid" : "outline"} className="mt-4 h-auto min-h-8 w-full py-1.5 leading-snug text-balance whitespace-normal" onClick={() => onSelect?.(plan)}>
                        {plan.cta}
                      </Button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody key={group.title}>
                <tr>
                  <th scope="colgroup" className="sticky start-0 z-10 bg-background pt-8 pb-3 text-start text-sm font-semibold">
                    {group.title}
                  </th>
                  {/* Empty cells, so the popular plan's tint runs unbroken through the group titles. */}
                  {plans.map((plan) => (
                    <td key={plan.name} aria-hidden className={cn(plan.popular && "bg-primary/5")} />
                  ))}
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.feature}>
                    <th scope="row" className="sticky start-0 z-10 border-t bg-background py-3 pe-4 text-start text-sm font-normal">
                      <span className="inline-flex items-center gap-1.5">
                        {row.feature}
                        {row.hint && (
                          <Tooltip content={row.hint}>
                            <button type="button" aria-label={`About ${row.feature}`} className="rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
                              <Info className="size-3.5" />
                            </button>
                          </Tooltip>
                        )}
                      </span>
                    </th>
                    {row.values.map((value, i) => (
                      <td key={i} className={cn("border-t px-4 py-3 text-center", plans[i]!.popular && "bg-primary/5 [tbody:last-of-type_tr:last-child_&]:rounded-b-xl")}>
                        <Cell value={value} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </ScrollShadow>
      </div>
    </section>
  )
}

export default PricingComparison
