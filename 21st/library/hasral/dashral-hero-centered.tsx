import { ArrowRight, Hexagon, Layers, Loader2, Orbit, Play, Triangle, Waves } from "lucide-react"
import * as React from "react"
import { type CSSProperties } from "react"
import { Slot } from "radix-ui"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { cva } from "class-variance-authority"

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

/** A button: a link with href, or your handler with onClick. */
export type BlockAction = { label: string; href?: string; onClick?: () => void }

// Sample customers, as wordmarks: swap in your customers' logos.
const sampleLogos: { name: string; icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; logo?: React.ReactNode }[] = [
  { name: "Northwind", icon: Waves },
  { name: "Lumen", icon: Hexagon },
  { name: "Orbital", icon: Orbit },
  { name: "Stackline", icon: Layers },
  { name: "Apex", icon: Triangle },
]

/**
 * A centered hero: an announcement, the promise, two actions and the customers who already use it, on a soft glow
 * of the primary color with a faint grid. Each line arrives a moment after the one before. Every part comes from props.
 */
export function HeroCentered({
  announcement = { label: "New", text: "Scheduled reports are here", href: "#" },
  title = (
    <>
      The dashboard your team <span className="text-primary-text">actually opens</span>
    </>
  ),
  description = "Revenue, customers and every metric that matters, in one place that updates itself. Set it up in an afternoon, not a quarter.",
  primary = { label: "Get started free", href: "#" },
  secondary = { label: "Watch the demo", href: "#" },
  note = "Free for 14 days · No credit card needed",
  logosTitle = "Trusted by teams at",
  logos = sampleLogos,
}: {
  /** The pill above the headline; null hides it. */
  announcement?: { label: string; text: string; href: string } | null
  title?: React.ReactNode
  description?: React.ReactNode
  primary?: BlockAction
  /** The second button; null hides it. */
  secondary?: BlockAction | null
  /** A line under the buttons; none hides it. */
  note?: React.ReactNode
  logosTitle?: string
  /** Your customers: a name with an icon, or a logo of their own; none hides the row. */
  logos?: typeof sampleLogos
}) {
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 pt-20 pb-16 sm:px-6 sm:pt-28 sm:pb-20">
      {/* The glow and the grid, fading out towards the edges. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(55%_60%_at_50%_0%,color-mix(in_oklch,var(--primary)_22%,transparent),transparent)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,color-mix(in_oklch,var(--foreground)_7%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_7%,transparent)_1px,transparent_1px)] mask-[radial-gradient(ellipse_60%_50%_at_50%_30%,#000_30%,transparent_80%)] bg-size-[44px_44px]"
      />

      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        {announcement && (
          <a
            href={announcement.href}
            className={cn(enterMotion, "mb-7 inline-flex items-center gap-2 rounded-full border bg-card/70 py-1 ps-1 pe-3 text-xs text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground")}
            style={stagger(0, 80)}
          >
            <Badge className="rounded-[calc(var(--radius)*11/14)]">{announcement.label}</Badge>
            {announcement.text}
            <ArrowRight className="size-3" aria-hidden />
          </a>
        )}
        <h1
          className={cn(enterMotion, "text-4xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance sm:text-6xl")}
          style={stagger(1, 80)}
        >
          {title}
        </h1>
        {description && (
          <p className={cn(enterMotion, "mt-6 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg")} style={stagger(2, 80)}>
            {description}
          </p>
        )}
        <div className={cn(enterMotion, "mt-9 flex flex-wrap justify-center gap-3")} style={stagger(3, 80)}>
          <Action action={primary}>
            {primary.label} <ArrowRight aria-hidden />
          </Action>
          {secondary && (
            <Action action={secondary} variant="outline" className="bg-card/60">
              <Play aria-hidden /> {secondary.label}
            </Action>
          )}
        </div>
        {note && (
          <p className={cn(enterMotion, "mt-4 text-xs text-muted-foreground")} style={stagger(4, 80)}>
            {note}
          </p>
        )}
      </div>

      {logos.length > 0 && (
        <div className={cn(enterMotion, "mx-auto mt-16 max-w-4xl")} style={stagger(5, 80)}>
          <p className="text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">{logosTitle}</p>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 text-muted-foreground">
            {logos.map(({ name, icon: Icon, logo }) => (
              <li key={name} className="flex items-center gap-2 text-lg font-semibold tracking-tight opacity-80 grayscale transition-opacity hover:opacity-100">
                {logo ?? (
                  <>
                    {Icon && <Icon className="size-5" aria-hidden />}
                    {name}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

/** A large button that follows its action: a link, or a handler. */
function Action({ action, variant, className, children }: { action: BlockAction; variant?: "outline"; className?: string; children: React.ReactNode }) {
  return action.href ? (
    <Button size="lg" variant={variant} className={className} asChild>
      <a href={action.href}>{children}</a>
    </Button>
  ) : (
    <Button size="lg" variant={variant} className={className} onClick={action.onClick}>
      {children}
    </Button>
  )
}

export default HeroCentered
