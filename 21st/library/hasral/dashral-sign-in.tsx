"use client"

import * as React from "react"
import { useState, type CSSProperties } from "react"
import { Check, CheckIcon, CircleAlert, CircleCheck, Eye, EyeOff, Info, Loader2, MinusIcon, Sparkles, TriangleAlert, XIcon } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Checkbox as CheckboxPrimitive, Direction, Label as LabelPrimitive, Separator as SeparatorPrimitive, Slot } from "radix-ui"
import { cva } from "class-variance-authority"

// ---- inlined from registry/dashral/lib/utils.ts ----
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ---- inlined from registry/dashral/alert.tsx ----
type AlertVariant = "soft" | "outline" | "solid"
type AlertColor = "neutral" | "primary" | "info" | "success" | "warning" | "destructive" | "highlight"

// Every class is written out in full so Tailwind finds it. The description takes the text color, a little softer.
const tones: Record<AlertVariant, Record<AlertColor, string>> = {
  soft: {
    neutral: "bg-muted/50 text-foreground **:data-[slot=alert-body]:text-muted-foreground",
    primary: "border-primary/30 bg-primary/8 text-primary-text **:data-[slot=alert-body]:text-primary-text/90",
    info: "border-info/30 bg-info/8 text-info-text **:data-[slot=alert-body]:text-info-text/90",
    success: "border-success/30 bg-success/8 text-success-text **:data-[slot=alert-body]:text-success-text/90",
    warning: "border-warning/40 bg-warning/10 text-warning-text **:data-[slot=alert-body]:text-warning-text/90",
    destructive: "border-destructive/30 bg-destructive/8 text-destructive-text **:data-[slot=alert-body]:text-destructive-text/90",
    highlight: "border-highlight/30 bg-highlight/8 text-highlight-text **:data-[slot=alert-body]:text-highlight-text/90",
  },
  outline: {
    neutral: "bg-card text-card-foreground **:data-[slot=alert-body]:text-muted-foreground",
    primary: "border-primary/40 bg-card text-primary-text **:data-[slot=alert-body]:text-muted-foreground",
    info: "border-info/40 bg-card text-info-text **:data-[slot=alert-body]:text-muted-foreground",
    success: "border-success/40 bg-card text-success-text **:data-[slot=alert-body]:text-muted-foreground",
    warning: "border-warning/50 bg-card text-warning-text **:data-[slot=alert-body]:text-muted-foreground",
    destructive: "border-destructive/40 bg-card text-destructive-text **:data-[slot=alert-body]:text-muted-foreground",
    highlight: "border-highlight/40 bg-card text-highlight-text **:data-[slot=alert-body]:text-muted-foreground",
  },
  solid: {
    neutral: "border-transparent bg-foreground text-background **:data-[slot=alert-body]:text-background/85",
    primary: "border-transparent bg-primary text-primary-foreground **:data-[slot=alert-body]:text-primary-foreground/85",
    info: "border-transparent bg-info text-info-foreground **:data-[slot=alert-body]:text-info-foreground/85",
    success: "border-transparent bg-success text-success-foreground **:data-[slot=alert-body]:text-success-foreground/85",
    warning: "border-transparent bg-warning text-warning-foreground **:data-[slot=alert-body]:text-warning-foreground/85",
    destructive: "border-transparent bg-destructive text-destructive-foreground **:data-[slot=alert-body]:text-destructive-foreground/85",
    highlight: "border-transparent bg-highlight text-highlight-foreground **:data-[slot=alert-body]:text-highlight-foreground/85",
  },
}

const defaultIcons: Record<AlertColor, React.ReactNode> = {
  neutral: <Info />,
  primary: <Info />,
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  destructive: <CircleAlert />,
  highlight: <Sparkles />,
}

type AlertProps = Omit<React.ComponentProps<"div">, "title" | "color"> & {
  title?: React.ReactNode
  description?: React.ReactNode
  /** How much it stands out: soft (default), outline or solid. */
  variant?: AlertVariant
  /** What it means. Neutral by default. */
  color?: AlertColor
  /** Replaces the color's icon; false shows none. */
  icon?: React.ReactNode | false
  /** At the end, e.g. a button: "Retry", "Upgrade". */
  action?: React.ReactNode
  /** Shows a close button, and is called when it's pressed. */
  onClose?: () => void
  /** The close button's name for screen readers, in your language. */
  closeLabel?: string
  classNames?: { icon?: string; title?: string; description?: string; action?: string }
}

/**
 * A message on the page, in one tag: a title and description, an icon that fits the color, and optionally an action
 * and a close button. Anything in children goes under the description. Warnings and errors are announced.
 */
function Alert({
  title,
  description,
  variant = "soft",
  color = "neutral",
  icon,
  action,
  onClose,
  closeLabel = "Dismiss",
  className,
  classNames,
  children,
  ...props
}: AlertProps) {
  const shownIcon = icon === false ? null : (icon ?? defaultIcons[color])
  return (
    <div
      data-slot="alert"
      role={color === "destructive" || color === "warning" ? "alert" : "status"}
      className={cn("flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-sm", tones[variant][color], className)}
      {...props}
    >
      {shownIcon && (
        <span aria-hidden className={cn("flex shrink-0 translate-y-0.5 [&_svg]:size-4", classNames?.icon)}>
          {shownIcon}
        </span>
      )}
      <div className="grid min-w-0 flex-1 gap-0.5">
        {title && <div className={cn("font-medium tracking-tight", classNames?.title)}>{title}</div>}
        {(description || children) && (
          <div data-slot="alert-body" className={cn("grid justify-items-start gap-2 [&_p]:leading-relaxed", classNames?.description)}>
            {description && <div>{description}</div>}
            {children}
          </div>
        )}
      </div>
      {action && <div className={cn("flex shrink-0 items-center gap-2 self-center", classNames?.action)}>{action}</div>}
      {onClose && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="-me-1 flex size-6 shrink-0 items-center justify-center rounded-md opacity-70 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 [&_svg]:size-4"
        >
          <XIcon aria-hidden />
        </button>
      )}
    </div>
  )
}

export { Alert, type AlertProps, type AlertVariant, type AlertColor };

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
  const tone = color ?? defaultColors[kind]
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

// ---- inlined from registry/dashral/separator.tsx ----
function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className
      )}
      {...props}
    />
  )
}

export { Separator };

const google = (
  <svg viewBox="0 0 24 24" aria-hidden className="size-4">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9l4-3.1Z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
  </svg>
)
const github = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
)

export type SignInValues = { email: string; password: string; remember: boolean }

export type SignInProps = {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The buttons above the form; none hides them and the "or" under them. */
  providers?: { id: string; label: string; icon?: React.ReactNode }[]
  /** Called with a provider's id when its button is pressed, e.g. to start its sign-in. */
  onProvider?: (id: string) => void
  /**
   * Your sign-in. Resolve to sign in (the card says so); throw an Error to show its message above the form. Without
   * it, the card plays a sample: any email with the password "password".
   */
  onSubmit?: (values: SignInValues) => Promise<void> | void
  /** Where "Forgot password?" and "Create an account" go; none hides them. */
  forgotHref?: string
  signUpHref?: string
  /** The words before "Create an account". */
  signUpPrompt?: string
  /** What the card says once signed in. */
  done?: { title: string; description?: string }
}

/**
 * A sign-in card: providers such as Google and GitHub, or email and password with "Forgot password?" by the label, a
 * remember-me box and a loading state. An error shows above the form. Every part comes from props; wire `onSubmit`
 * to your auth (without it, try any email with the password "password").
 */
export function SignIn({
  title = "Welcome back",
  description = "Sign in to your Acme workspace",
  providers = [
    { id: "google", label: "Google", icon: google },
    { id: "github", label: "GitHub", icon: github },
  ],
  onProvider,
  onSubmit,
  forgotHref = "#",
  signUpHref = "#",
  signUpPrompt = "New to Acme?",
  done = { title: "Signed in", description: "Taking you to your dashboard…" },
}: SignInProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(true)
  const [state, setState] = useState<"idle" | "loading" | "wrong" | "done">("idle")
  const [error, setError] = useState<string | null>(null)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setState("loading")
    if (!onSubmit) {
      window.setTimeout(() => {
        setError(password === "password" ? null : "That password isn't right")
        setState(password === "password" ? "done" : "wrong")
      }, 800)
      return
    }
    try {
      await onSubmit({ email, password, remember })
      setState("done")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't sign you in")
      setState("wrong")
    }
  }

  return (
    <section className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-tight">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>

        <div className="grid gap-5 rounded-2xl border bg-card p-6 shadow-sm">
          {state === "done" ? (
            <Alert color="success" title={done.title} description={done.description} />
          ) : (
            <>
              {providers.length > 0 && (
                <>
                  <div className="grid grid-cols-[repeat(var(--count),minmax(0,1fr))] gap-2" style={{ "--count": Math.min(providers.length, 2) } as React.CSSProperties}>
                    {providers.map((provider) => (
                      <Button key={provider.id} variant="outline" onClick={() => onProvider?.(provider.id)}>
                        {provider.icon} {provider.label}
                      </Button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <Separator className="flex-1" />
                    <span className="text-xs text-muted-foreground uppercase">or</span>
                    <Separator className="flex-1" />
                  </div>
                </>
              )}
              {state === "wrong" && error && <Alert color="destructive" title={error} description={onSubmit ? undefined : "Try again, or reset it."} />}
              <form noValidate onSubmit={submit} className="grid gap-4">
                <Input label="Email" type="email" autoComplete="email" placeholder="olivia@acme.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <Input
                  label="Password"
                  labelAction={
                    forgotHref && (
                      <a href={forgotHref} className="font-medium text-primary-text underline-offset-4 hover:underline">
                        Forgot password?
                      </a>
                    )
                  }
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (state === "wrong") setState("idle")
                  }}
                  aria-invalid={state === "wrong" || undefined}
                  required
                />
                <Checkbox label="Keep me signed in on this device" checked={remember} onCheckedChange={(on) => setRemember(on === true)} />
                <Button type="submit" loading={state === "loading"} disabled={!email || !password}>
                  Sign in
                </Button>
              </form>
            </>
          )}
        </div>
        {signUpHref && (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {signUpPrompt}{" "}
            <a href={signUpHref} className="font-medium text-primary-text underline-offset-4 hover:underline">
              Create an account
            </a>
          </p>
        )}
      </div>
    </section>
  )
}

export default SignIn
