import * as React from "react"
import { Check, CircleAlert, Inbox, Minus, Plus, RotateCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { Direction, RadioGroup as RadioGroupPrimitive, Slot } from "radix-ui"
import { MotionConfig, motion } from "motion/react"

// ---- inlined from registry/ballmac/components/badge.tsx ----
// Ballmac UI: Badge. https://ui.ballmac.com/components/badge
// Based on shadcn/ui's Badge (MIT, Copyright (c) 2023 shadcn), restyled with a status dot and status tones.

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium outline-none transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary: "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/80",
        outline: "border-border bg-background text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        destructive:
          "border-transparent bg-destructive text-white dark:bg-destructive/60 focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90",
      },
      // A soft tint that overrides the variant's colors. The label text stays foreground for contrast.
      status: {
        neutral: "border-border bg-muted text-foreground",
        success: "border-chart-2/30 bg-chart-2/10 text-foreground",
        warning: "border-chart-3/30 bg-chart-3/10 text-foreground",
        error: "border-destructive/30 bg-destructive/10 text-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

const dotColor = {
  neutral: "bg-muted-foreground",
  success: "bg-chart-2",
  warning: "bg-chart-3",
  error: "bg-destructive",
} as const

type BadgeStatus = keyof typeof dotColor

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** Render the child element (for example a link) with badge styles. */
    asChild?: boolean
    /** Show a small leading dot. On by default when `status` is set. */
    dot?: boolean
  }

function Badge({ className, variant = "default", status, dot, asChild = false, children, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span"
  const showDot = dot ?? !!status
  const dotEl = showDot ? (
    <span
      data-slot="badge-dot"
      aria-hidden="true"
      className={cn("size-1.5 shrink-0 rounded-full", status ? dotColor[status as BadgeStatus] : "bg-current")}
    />
  ) : null

  return (
    <Comp
      data-slot="badge"
      data-status={status ?? undefined}
      className={cn(badgeVariants({ variant, status }), className)}
      {...props}
    >
      {dotEl}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

export { Badge, badgeVariants, type BadgeProps, type BadgeStatus }

// ---- inlined from registry/ballmac/components/button.tsx ----
// Ballmac UI: Button. https://ui.ballmac.com/components/button
// Based on shadcn/ui's Button (MIT, Copyright (c) 2023 shadcn), restyled and extended.

const buttonVariants = cva(
  "relative inline-flex min-h-[var(--bm-target-min,0px)] min-w-[var(--bm-target-min,0px)] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium outline-none transition-[color,background-color,border-color,box-shadow,transform] duration-150 select-none active:opacity-[var(--bm-press-dim,1)] active:translate-y-[calc(1px*var(--bm-hover,1))] disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:ring-destructive/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.12),0_1px_2px_0_rgb(0_0_0/0.12)] hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline:
          "border border-border bg-background shadow-xs hover:border-foreground/20 hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-foreground underline-offset-4 hover:underline",
        destructive: "bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive/60 dark:hover:bg-destructive/50 focus-visible:ring-destructive/40",
      },
      size: {
        sm: "h-[var(--bm-control-h-sm,calc(var(--spacing)*8))] gap-1.5 px-3 text-[13px]",
        default: "h-[var(--bm-control-h,calc(var(--spacing)*9))] px-4",
        lg: "h-[var(--bm-control-h-lg,calc(var(--spacing)*11))] px-6 text-[15px]",
        icon: "size-[var(--bm-control-h,calc(var(--spacing)*9))]",
        "icon-sm": "size-[var(--bm-control-h-sm,calc(var(--spacing)*8))]",
      },
      shape: {
        default: "",
        pill: "rounded-full",
      },
    },
    defaultVariants: { variant: "default", size: "default", shape: "default" },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (for example a link) with button styles. */
    asChild?: boolean
    /** Shows a spinner, sets aria-busy and blocks clicks. */
    loading?: boolean
  }

function Button({
  className,
  variant,
  size,
  shape,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    >
      {loading && !asChild ? (
        <>
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
          {/* opacity, not visibility: the label stays in the accessibility tree, so a busy button still has a name */}
          <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants, type ButtonProps }

// ---- inlined from registry/ballmac/lib/direction.tsx ----
// Ballmac UI: Direction utilities. https://ui.ballmac.com/docs/rtl
"use client"

export type TextDirection = "ltr" | "rtl"

function subscribe(onChange: () => void) {
  if (typeof MutationObserver === "undefined") return () => {}
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] })
  return () => observer.disconnect()
}
const readDocument = (): TextDirection => (document.documentElement.dir === "rtl" ? "rtl" : "ltr")

/**
 * The reading direction for code that has to know it (arrow-key order, pointer maths, which way a chevron faces).
 * An explicit `dir` wins, then a surrounding `<Direction>` or Radix `DirectionProvider`, then `<html dir>`.
 * Server render and the first client render say "ltr", so markup matches, and it updates right after hydration.
 */
export function useDirection(dir?: TextDirection): TextDirection {
  const provided = Direction.useDirection(dir)
  const document_ = React.useSyncExternalStore(subscribe, readDocument, () => "ltr" as TextDirection)
  return dir ?? (provided === "rtl" ? "rtl" : document_)
}

/**
 * Sets the direction for a part of the page and tells every Radix-based component inside it, so keyboard arrows,
 * sliders, menus and tabs follow it. For the whole app, put it in the root layout next to `<html dir>`.
 */
export function DirectionProvider({ dir, children }: { dir: TextDirection; children: React.ReactNode }) {
  return <Direction.Provider dir={dir}>{children}</Direction.Provider>
}

/** A box with its own direction (`display: contents`, so it adds no layout), for previews and mixed-language regions. */
export function Dir({ dir, children, ...props }: Omit<React.ComponentProps<"div">, "dir"> & { dir: TextDirection }) {
  return (
    <Direction.Provider dir={dir}>
      <div dir={dir} className="contents" {...props}>
        {children}
      </div>
    </Direction.Provider>
  )
}

// ---- inlined from registry/ballmac/components/segmented-control.tsx ----
// Ballmac UI: Segmented Control. https://ui.ballmac.com/components/segmented-control
"use client"


const segmentedControlVariants = cva(
  "relative inline-flex w-fit max-w-full items-center rounded-[9px] bg-foreground/[0.07] p-0.5 shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.06)] dark:bg-white/[0.08] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.06)] data-[disabled]:opacity-50",
  {
    variants: {
      size: {
        sm: "h-7 text-xs",
        default: "h-8 text-[13px]",
        lg: "h-9 text-sm",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type SegmentedControlContextValue = { value: string; layoutId: string; values: string[] }
const SegmentedControlContext = React.createContext<SegmentedControlContextValue | null>(null)

type SegmentedControlProps = Omit<React.ComponentProps<typeof RadioGroupPrimitive.Root>, "value" | "defaultValue" | "onValueChange" | "orientation"> &
  VariantProps<typeof segmentedControlVariants> & {
    /** Selected value (controlled). */
    value?: string
    /** Initially selected value when uncontrolled. Defaults to the first item. */
    defaultValue?: string
    /** Called with the newly selected value. */
    onValueChange?: (value: string) => void
    /** Stretch to the container width with equal segments. */
    fullWidth?: boolean
  }

/**
 * A macOS segmented control: a row of mutually exclusive options with a selected pill that slides between them.
 * It is a radio group (Radix): Tab focuses the selected segment, arrow keys move and select.
 */
function SegmentedControl({
  value: valueProp,
  defaultValue,
  onValueChange,
  size = "default",
  fullWidth = false,
  className,
  children,
  ...props
}: SegmentedControlProps) {
  const values = React.Children.toArray(children).flatMap((child) =>
    React.isValidElement<{ value?: unknown }>(child) && typeof child.props.value === "string" ? [child.props.value] : []
  )
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? values[0] ?? "")
  const value = valueProp ?? uncontrolled
  const layoutId = `segmented-pill-${React.useId()}`
  const dir = useDirection(props.dir)

  return (
    <SegmentedControlContext.Provider value={{ value, layoutId, values }}>
      <MotionConfig reducedMotion="user">
        <RadioGroupPrimitive.Root
          data-slot="segmented-control"
          orientation="horizontal"
          dir={dir}
          value={value}
          onValueChange={(next) => {
            if (valueProp === undefined) setUncontrolled(next)
            onValueChange?.(next)
          }}
          className={cn(segmentedControlVariants({ size }), fullWidth && "flex w-full [&>[data-slot=segmented-control-item]]:flex-1", className)}
          {...props}
        >
          {children}
        </RadioGroupPrimitive.Root>
      </MotionConfig>
    </SegmentedControlContext.Provider>
  )
}

type SegmentedControlItemProps = React.ComponentProps<typeof RadioGroupPrimitive.Item>

/** One segment. Icon-only segments need an aria-label. */
function SegmentedControlItem({ value, className, children, ...props }: SegmentedControlItemProps) {
  const context = React.useContext(SegmentedControlContext)
  if (!context) throw new Error("SegmentedControlItem must be used inside <SegmentedControl>.")
  const selected = context.value === value
  const index = context.values.indexOf(value)
  // A hairline divider sits between two unselected neighbors, as on macOS.
  const showDivider = index > 0 && !selected && context.values[index - 1] !== context.value

  return (
    <RadioGroupPrimitive.Item
      value={value}
      data-slot="segmented-control-item"
      className={cn(
        "group/segment relative flex h-full flex-auto cursor-default items-center justify-center gap-1.5 rounded-[7px] px-3 font-medium whitespace-nowrap text-foreground/70 outline-none transition-colors duration-150 select-none",
        "hover:text-foreground data-[state=checked]:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="segmented-control-divider"
        className={cn(
          "pointer-events-none absolute top-1/2 -start-px h-[45%] w-px -translate-y-1/2 bg-foreground/15 transition-opacity duration-150",
          showDivider ? "opacity-100" : "opacity-0"
        )}
      />
      {selected ? (
        <motion.span
          layoutId={context.layoutId}
          aria-hidden="true"
          data-slot="segmented-control-indicator"
          className="absolute inset-0 rounded-[7px] bg-background shadow-[0_0_0_0.5px_rgb(0_0_0/0.08),0_1px_2px_0_rgb(0_0_0/0.14),0_2px_6px_-2px_rgb(0_0_0/0.1)] dark:bg-white/[0.2] dark:shadow-[0_0_0_0.5px_rgb(0_0_0/0.4),inset_0_0.5px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.3)]"
          transition={{ type: "spring", stiffness: 500, damping: 38, mass: 0.8 }}
        />
      ) : null}
      <span className="relative z-10 flex items-center gap-1.5">{children}</span>
    </RadioGroupPrimitive.Item>
  )
}

export { SegmentedControl, SegmentedControlItem, segmentedControlVariants, type SegmentedControlItemProps, type SegmentedControlProps }

// ---- inlined from registry/ballmac/components/skeleton.tsx ----
// Ballmac UI: Skeleton. https://ui.ballmac.com/components/skeleton
// Based on shadcn/ui Skeleton (MIT, Copyright (c) 2023 shadcn), adding a reduced-motion-safe shimmer option.

type SkeletonProps = React.ComponentProps<"div"> & {
  /** Animate the placeholder while data is loading. */
  animated?: boolean
}
function Skeleton({ className, animated = true, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        // a little stronger than bg-muted, so a placeholder reads clearly on a white page; foreground-based, so every theme gets a matching tone
        "bg-foreground/[0.07] rounded-md dark:bg-foreground/[0.1]",
        // the pulse holds still when the theme turns decorative loops off; the placeholder still says "loading"
        animated && "motion-safe:animate-pulse [animation-play-state:var(--bm-ambient-state,running)]",
        className,
      )}
      {...props}
    />
  )
}
export { Skeleton, type SkeletonProps }

// ---- inlined from registry/ballmac/components/empty.tsx ----
// Ballmac UI: Empty. https://ui.ballmac.com/components/empty
// Based on shadcn/ui Empty (MIT, Copyright (c) 2023 shadcn), adding a compact surface and an explicit action slot.

type EmptyProps = React.ComponentProps<"div"> & {
  /** Reduce vertical space when the empty state sits inside a panel. */
  compact?: boolean
}
function Empty({ className, compact = false, ...props }: EmptyProps) {
  return (
    <div
      data-slot="empty"
      data-compact={compact}
      className={cn(
        "flex w-full min-w-0 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-5 py-10 text-center data-[compact=true]:py-6",
        className,
      )}
      {...props}
    />
  )
}
function EmptyMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-media"
      aria-hidden="true"
      className={cn(
        "bg-muted text-muted-foreground mb-4 flex size-11 items-center justify-center rounded-xl [&>svg]:size-5",
        className,
      )}
      {...props}
    />
  )
}
function EmptyTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="empty-title"
      className={cn("text-foreground text-sm font-semibold", className)}
      {...props}
    />
  )
}
function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "text-muted-foreground mt-1 max-w-sm text-sm leading-relaxed",
        className,
      )}
      {...props}
    />
  )
}
function EmptyAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-action"
      className={cn(
        "mt-5 flex flex-wrap items-center justify-center gap-2",
        className,
      )}
      {...props}
    />
  )
}
export {
  Empty,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyAction,
  type EmptyProps,
}

// ---- inlined from registry/ballmac/lib/i18n.tsx ----
// Ballmac UI: i18n utilities. https://ui.ballmac.com/docs/i18n
"use client"

/** A flat dictionary: message key to translated text. Keys and English defaults are listed at /i18n/en.json. */
export type Messages = Record<string, string>

type Values = Record<string, string | number>
type I18nContextValue = { messages: Messages; locale: string | undefined }

const I18nContext = React.createContext<I18nContextValue>({ messages: {}, locale: undefined })

const subscribeI18N = () => () => {}

/**
 * Translates every built-in string (aria-labels, placeholders, hidden text, default button labels) and sets the locale that
 * dates, numbers and sorting use. Put it once near the root. Anything you leave out stays in English.
 *
 *   <I18nProvider locale="ar" messages={{ "pagination.nextPage": "الصفحة التالية" }}>
 */
export function I18nProvider({ messages = {}, locale, children }: { messages?: Messages; locale?: string; children: React.ReactNode }) {
  const value = React.useMemo(() => ({ messages, locale }), [messages, locale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

/**
 * The locale for Intl formatting: the provider's, else `<html lang>`, else `fallback`.
 * Server render and the first client render use the provider or the fallback, so markup matches.
 */
export function useLocale(fallback = "en-US"): string {
  const { locale } = React.useContext(I18nContext)
  const documentLang = React.useSyncExternalStore(subscribeI18N, () => document.documentElement.lang, () => "")
  return locale ?? (documentLang || fallback)
}

function fill(template: string, values?: Values) {
  return values ? template.replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all)) : template
}

/** English text, or its plural forms keyed by CLDR category (`other` is required). */
export type Fallback = string | ({ [K in Intl.LDMLPluralRule]?: string } & { other: string })

/** A string declared at module level (a status label in a lookup table); render it with `msg.of(message)`. */
export type Message = { key: string; text: string }
export const defineMessage = (key: string, text: string): Message => ({ key, text })

export type Msg = {
  (key: string, fallback: Fallback, values?: Values): string
  /** Translate a message declared with defineMessage. */
  of: (message: Message, values?: Values) => string
  /** Like `msg`, but `{name}` placeholders are filled with React nodes: msg.rich("k", "Press {key} to open", { key: <Kbd>K</Kbd> }). */
  rich: (key: string, fallback: string, nodes: Record<string, React.ReactNode>) => React.ReactNode
}

/**
 * Returns `msg(key, english, values?)`. The text comes from the provider's messages, else the English default.
 * `{name}` placeholders are filled from `values`. With a numeric `count`, a plural form is used: the dictionary's
 * `key_one`, `key_few`, `key_many` or `key_other` (the CLDR categories of the locale), else the English forms you pass as
 * `{ one: "{count} item", other: "{count} items" }`.
 */
export function useMessages(): Msg {
  const { messages } = React.useContext(I18nContext)
  const locale = useLocale()
  return React.useMemo(() => {
    const msg = ((key: string, fallback: Fallback, values?: Values) => {
      let template: string | undefined
      if (values && typeof values.count === "number") {
        try {
          const category = new Intl.PluralRules(locale).select(values.count)
          template = messages[`${key}_${category}`] ?? (typeof fallback === "object" && !(key in messages) ? (fallback[category] ?? fallback.other) : undefined)
        } catch {
          // An invalid locale tag falls back to the plain key.
        }
      }
      template ??= messages[key] ?? (typeof fallback === "string" ? fallback : fallback.other)
      return fill(template, values)
    }) as Msg
    msg.of = (message, values) => msg(message.key, message.text, values)
    msg.rich = (key, fallback, nodes) => {
      const template = messages[key] ?? fallback
      return React.createElement(
        React.Fragment,
        null,
        ...template.split(/(\{\w+\})/).map((part, i) => {
          const name = /^\{(\w+)\}$/.exec(part)?.[1]
          return name && name in nodes ? React.createElement(React.Fragment, { key: i }, nodes[name]) : part
        })
      )
    }
    return msg
  }, [messages, locale])
}

// ---- inlined from registry/ballmac/lib/frame-props.ts ----
// Ballmac UI: Frame Props. https://ui.ballmac.com/docs/states

const FRAME_ATTRS = new Set(["id", "style", "lang", "dir", "role", "hidden", "title", "tabIndex"])

/**
 * The props a block should put on its own frame while it shows a state instead of its content: plain HTML attributes only.
 * Without this a block's own props (`messages`, `onSend`, `getSeries`) would be spread onto a DOM element.
 */
export function frameProps(props: object): React.HTMLAttributes<HTMLElement> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(props)) if (FRAME_ATTRS.has(k) || k.startsWith("aria-") || k.startsWith("data-")) out[k] = v
  return out
}

// ---- inlined from registry/ballmac/lib/use-resource.ts ----
// Ballmac UI: Use Resource. https://ui.ballmac.com/docs/states
// Turns a data fetch into the states every Ballmac block understands: loading, ready, empty and error.

/**
 * What a block is showing. `ready` is the normal view. Forms add `submitting` (the request is in flight) and `success`
 * (it went through); data views add `loading`, `empty` and `error`.
 */
export type BlockState = "ready" | "loading" | "empty" | "error" | "submitting" | "success"

/** The props every form block takes. Leave `state` out and the form runs by itself; pass it and you drive the form. */
export type FormStateProps = {
  /** `submitting` shows the request in flight, `success` the confirmation, `error` the failure. Leave out to let the form decide. */
  state?: BlockState
  /** Copy for the error state. */
  errorState?: { title?: string; description?: string }
}

/**
 * Where a form is in its life. Forms keep this themselves; `formPhase` turns the public `state` prop into it, or returns
 * undefined when the prop is not given so the form's own value is used.
 */
export type FormPhase = "idle" | "sending" | "error" | "done"
export const formPhase = (state: BlockState | undefined): FormPhase | undefined =>
  state === undefined ? undefined : state === "submitting" || state === "loading" ? "sending" : state === "error" ? "error" : state === "success" ? "done" : "idle"

/** Whether something is in flight, so a region can set `aria-busy`. */
export const isBusy = (state: BlockState) => state === "loading" || state === "submitting"

/** Empty arrays, empty objects with no keys, empty strings, null and undefined count as empty. */
export function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === "string") return value.trim() === ""
  if (value instanceof Map || value instanceof Set) return value.size === 0
  if (typeof value === "object") return Object.keys(value as object).length === 0
  return false
}

type QueryLike<T> = {
  data?: T
  /** TanStack Query's `isPending`, or SWR's `isLoading`. */
  isPending?: boolean
  isLoading?: boolean
  isError?: boolean
  error?: unknown
}

/**
 * Maps the result of TanStack Query, SWR or your own fetch onto a block state:
 *
 *   const query = useQuery(...)
 *   <Mail1 state={stateOf(query)} messages={query.data} />
 */
export function stateOf<T>(query: QueryLike<T>, isEmpty: (data: T | undefined) => boolean = isEmptyValue): BlockState {
  if (query.isError || (query.error !== undefined && query.error !== null && query.data === undefined)) return "error"
  if (query.isPending || query.isLoading) return "loading"
  return isEmpty(query.data) ? "empty" : "ready"
}

export type Resource<T> = {
  state: BlockState
  data: T | undefined
  error: unknown
  /** Fetches again, showing the loading state. */
  retry: () => void
  /** Replaces the data you have, for example after an optimistic edit. Keeps `ready` or `empty` in step. */
  setData: (next: T) => void
}

type ResourceOptions<T> = {
  /** What counts as no data. Defaults to empty arrays, objects, strings, null and undefined. */
  isEmpty?: (data: T) => boolean
  /** Pass false to wait, for example until a user id is known. */
  enabled?: boolean
  /** Fetch again when any of these change. */
  deps?: React.DependencyList
}

/**
 * A small fetch state machine: it starts in `loading`, then becomes `ready`, `empty` or `error`, and `retry()` goes round again.
 * A request that is replaced or unmounted is aborted, and a slow older answer can never overwrite a newer one.
 *
 *   const mail = useResource((signal) => fetch("/api/mail", { signal }).then((r) => r.json()))
 *   <Mail1 state={mail.state} messages={mail.data} onRetry={mail.retry} />
 */
export function useResource<T>(fetcher: (signal: AbortSignal) => Promise<T>, options: ResourceOptions<T> = {}): Resource<T> {
  const { isEmpty = isEmptyValue, enabled = true, deps = [] } = options
  const [attempt, setAttempt] = React.useState(0)
  const [result, setResult] = React.useState<{ status: "pending" | "done" | "failed"; data?: T; error?: unknown }>({ status: "pending" })
  // the latest fetcher without making it a dependency, so an inline arrow does not refetch on every render
  const latest = React.useRef(fetcher)
  latest.current = fetcher

  React.useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    setResult((r) => (r.status === "pending" ? r : { status: "pending", data: r.data }))
    latest.current(controller.signal).then(
      (data) => !controller.signal.aborted && setResult({ status: "done", data }),
      (error) => !controller.signal.aborted && setResult({ status: "failed", error })
    )
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, attempt, ...deps])

  const retry = React.useCallback(() => setAttempt((n) => n + 1), [])
  const setData = React.useCallback((next: T) => setResult({ status: "done", data: next }), [])
  const state: BlockState = result.status === "pending" ? "loading" : result.status === "failed" ? "error" : isEmpty(result.data as T) ? "empty" : "ready"
  return { state, data: result.data, error: result.error, retry, setData }
}

// ---- inlined from registry/ballmac/components/state-view.tsx ----
// Ballmac UI: State View. https://ui.ballmac.com/components/state-view
"use client"


type EmptyConfig = {
  title?: string
  description?: string
  icon?: React.ReactNode
  /** The way out of the empty state: usually a button that creates the first item. */
  action?: React.ReactNode
}

type ErrorConfig = {
  title?: string
  description?: string
  /** Technical detail for people who want it, shown behind a disclosure. */
  details?: string
  retryLabel?: string
  /** Replace the retry button, for example with a link to status. */
  action?: React.ReactNode
}

type StateViewProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What to show. `submitting` and `success` belong to forms and render the children. */
  state: BlockState
  /** Shown while loading. Make it the same shape as the ready content so nothing jumps. A plain set of lines is used if you leave it out. */
  loading?: React.ReactNode
  /** Copy and action for the empty state, or your own node. */
  empty?: EmptyConfig | React.ReactNode
  /** Copy for the error state, or your own node. */
  error?: ErrorConfig | React.ReactNode
  /** Called by the retry button. Without it the button is not drawn. */
  onRetry?: () => void
  /** Text announced to assistive technology while loading. */
  label?: string
  /** Drop the empty and error panels' border and tint, for use inside a frame that already has them. */
  bare?: boolean
  /** The ready content. */
  children?: React.ReactNode
}

/** The props every block with states takes, so they all behave the same way. */
type StateProps = {
  /** What the block shows. Defaults to `ready`. */
  state?: BlockState
  /** Called by the retry button in the error state. Without it the button is not drawn. */
  onRetry?: () => void
  /** Copy and action for the empty state. */
  emptyState?: EmptyConfig
  /** Copy for the error state. */
  errorState?: ErrorConfig
}

const isNode = (v: unknown): v is React.ReactElement => React.isValidElement(v)

/** Placeholder lines for when no skeleton is given. */
function DefaultSkeleton() {
  return (
    <div className="grid gap-3" aria-hidden="true">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  )
}

/**
 * Shows the right thing for what the data is doing: a skeleton while loading, a helpful empty state, an error with a way
 * to try again, or your content when it is ready. It announces every change to screen readers, marks the region busy while
 * loading, fades between states with the theme's motion, and never moves focus on its own.
 */
function StateView({ state, loading, empty, error, onRetry, label, bare = false, className, children, ...props }: StateViewProps) {
  const msg = useMessages()
  const e: EmptyConfig = isNode(empty) ? {} : ((empty as EmptyConfig | undefined) ?? {})
  const x: ErrorConfig = isNode(error) ? {} : ((error as ErrorConfig | undefined) ?? {})
  const view = state === "loading" || state === "empty" || state === "error" ? state : "ready"
  return (
    <div
      data-slot="state-view"
      data-state={state}
      aria-busy={isBusy(state) || undefined}
      className={cn("min-w-0", className)}
      {...props}
    >
      {/* keyed by the view, so each change plays the enter animation; durations follow the theme's speed */}
      <div
        key={view}
        className="animate-in fade-in-0 slide-in-from-bottom-1 h-full motion-reduce:animate-none [--tw-enter-translate-y:calc(var(--bm-distance,10px)*0.4)]"
      >
        {view === "loading" ? (
          <div role="status" data-slot="state-view-loading" className="h-full">
            <span className="sr-only">{label ?? msg("state-view.loading", "Loading")}</span>
            {loading ?? <DefaultSkeleton />}
          </div>
        ) : view === "empty" ? (
          isNode(empty) ? (
            empty
          ) : (
            <Empty data-slot="state-view-empty" className={cn("h-full bg-card/60", bare && "border-0 bg-transparent")}>
              <EmptyMedia>{e.icon ?? <Inbox />}</EmptyMedia>
              <EmptyTitle>{e.title ?? msg("state-view.emptyTitle", "Nothing here yet")}</EmptyTitle>
              <EmptyDescription>{e.description ?? msg("state-view.emptyDescription", "When there is something to show, it will appear here.")}</EmptyDescription>
              {e.action ? <EmptyAction>{e.action}</EmptyAction> : null}
            </Empty>
          )
        ) : view === "error" ? (
          isNode(error) ? (
            error
          ) : (
            <div
              role="alert"
              data-slot="state-view-error"
              className={cn("border-destructive/25 bg-destructive/[0.04] flex h-full w-full min-w-0 flex-col items-center justify-center rounded-xl border px-5 py-10 text-center", bare && "border-0 bg-transparent")}
            >
              <span aria-hidden="true" className="bg-destructive/10 text-destructive mb-4 flex size-11 items-center justify-center rounded-full [&>svg]:size-5">
                <CircleAlert />
              </span>
              <h3 className="text-sm font-semibold">{x.title ?? msg("state-view.errorTitle", "Something went wrong")}</h3>
              <p className="text-muted-foreground mt-1 max-w-sm text-sm leading-relaxed">
                {x.description ?? msg("state-view.errorDescription", "We could not load this. Check your connection and try again.")}
              </p>
              {x.details ? (
                <details className="text-muted-foreground mt-3 max-w-full text-xs">
                  <summary className="focus-visible:ring-[3px] focus-visible:ring-ring/50 cursor-default rounded-sm outline-none select-none">{msg("state-view.details", "Details")}</summary>
                  <pre className="bg-muted mt-2 max-w-full overflow-auto rounded-md p-2 text-start font-mono whitespace-pre-wrap">{x.details}</pre>
                </details>
              ) : null}
              {x.action || onRetry ? (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  {onRetry ? (
                    <Button variant="outline" size="sm" onClick={onRetry}>
                      <RotateCw aria-hidden="true" />
                      {x.retryLabel ?? msg("state-view.retry", "Try again")}
                    </Button>
                  ) : null}
                  {x.action}
                </div>
              ) : null}
            </div>
          )
        ) : (
          children
        )}
      </div>
    </div>
  )
}

export { StateView, type StateViewProps, type StateProps, type EmptyConfig, type ErrorConfig }

// Ballmac UI: Billing 2. https://ui.ballmac.com/blocks/billing-2
"use client"


type Billing2Plan = {
  id: string
  name: string
  /** Price per seat per month when billed monthly. */
  monthly: number
  /** Price per seat per month when billed yearly. */
  yearly: number
  description: string
  features: string[]
}

type Billing2Props = Omit<React.ComponentProps<"section">, "title" | "onSubmit"> & StateProps & {
  /** Page heading. */
  title?: string
  /** One line under the heading. */
  description?: string
  /** Plans to choose from. */
  plans?: Billing2Plan[]
  /** Id of the plan the account is on now. */
  currentPlan?: string
  /** Plan selected when the page opens. Defaults to the plan after the current one, so the summary shows an upgrade. */
  defaultPlan?: string
  /** Seats the account has now. */
  currentSeats?: number
  /** How it is billed now. */
  currentInterval?: "monthly" | "yearly"
  /** Today, as an ISO date. Passed in so the proration is the same on the server and in the browser. */
  today?: string
  /** The date the current period ends and the next one starts, as an ISO date. */
  renewsOn?: string
  /** Seats can't go below this (people already on the team). */
  minSeats?: number
  /** ISO currency code. */
  currency?: string
  /** Locale for numbers and dates. Fixed by default so server and browser match. */
  locale?: string
  /** Called with the choice when it is confirmed. Throw to show an error; resolve to show the confirmation. */
  onConfirm?: (change: { plan: string; seats: number; interval: "monthly" | "yearly" }) => void | Promise<void>
}

const defaultPlans: Billing2Plan[] = [
  { id: "starter", name: "Starter", monthly: 12, yearly: 9, description: "For small teams getting started.", features: ["3 projects", "10 GB storage", "Community support"] },
  { id: "pro", name: "Pro", monthly: 32, yearly: 25, description: "For teams that ship every week.", features: ["Unlimited projects", "1 TB storage", "Roles and SSO", "Priority support"] },
  { id: "scale", name: "Scale", monthly: 79, yearly: 63, description: "For security and volume needs.", features: ["Audit log and SCIM", "99.99% uptime SLA", "Dedicated manager", "Custom retention"] },
]

const DAY = 86400000
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

function Billing2Inner({
  title = "Change your plan",
  description = "Pick a plan and seats. You only pay the difference for the days left in this period.",
  plans = defaultPlans,
  currentPlan = "pro",
  defaultPlan,
  currentSeats = 7,
  currentInterval = "monthly",
  today = "2026-10-01",
  renewsOn = "2026-10-28",
  minSeats = 7,
  currency = "USD",
  locale,
  onConfirm,
  className,
  ...props
}: Billing2Props) {
  const defaultLocale = useLocale()
  locale ??= defaultLocale
  const [planId, setPlanId] = React.useState(defaultPlan ?? plans[plans.findIndex((p) => p.id === currentPlan) + 1]?.id ?? currentPlan)
  const [seats, setSeats] = React.useState(currentSeats)
  const [period, setPeriod] = React.useState<"monthly" | "yearly">(currentInterval)
  const [state, setState] = React.useState<"idle" | "saving" | "error" | "done">("idle")
  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 }), [locale, currency])
  const whole = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }), [locale, currency])
  const date = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }), [locale])

  const current = plans.find((p) => p.id === currentPlan) ?? plans[0]
  const next = plans.find((p) => p.id === planId) ?? plans[0]
  if (!current || !next) return null

  const lengthOf = (i: "monthly" | "yearly") => (i === "yearly" ? 365 : 30)
  const daysLeft = Math.max(0, Math.min(lengthOf(currentInterval), Math.round((utc(renewsOn) - utc(today)) / DAY)))
  const perSeat = (p: Billing2Plan, i: "monthly" | "yearly") => (i === "yearly" ? p.yearly * 12 : p.monthly)
  const currentCost = perSeat(current, currentInterval) * currentSeats
  const nextCost = perSeat(next, period) * seats
  // Both sides are charged by the day for the days left in the current period.
  const credit = (currentCost / lengthOf(currentInterval)) * daysLeft
  const charge = (nextCost / lengthOf(period)) * daysLeft
  const dueToday = Math.max(0, charge - credit)
  const unchanged = planId === currentPlan && seats === currentSeats && period === currentInterval
  const direction = next === current ? (seats > currentSeats ? "Add seats" : "Update seats") : plans.indexOf(next) > plans.indexOf(current) ? `Upgrade to ${next.name}` : `Switch to ${next.name}`

  async function confirm() {
    setState("saving")
    try {
      if (onConfirm) await onConfirm({ plan: planId, seats, interval: period })
      else await new Promise((r) => setTimeout(r, 900))
      setState("done")
    } catch {
      setState("error")
    }
  }

  return (
    <section data-slot="billing-2" className={cn("mx-auto w-full max-w-5xl px-4 py-8 sm:px-6", className)} {...props}>
      <h2 className="text-2xl font-semibold tracking-[-0.03em]">{title}</h2>
      <p className="text-muted-foreground mt-1 text-sm">{description}</p>

      {state === "done" ? (
        <div role="status" className="bg-card mt-8 flex flex-col items-center rounded-3xl border px-6 py-16 text-center">
          <span aria-hidden="true" className="bg-chart-2/15 flex size-14 items-center justify-center rounded-full"><Check className="size-7" /></span>
          <h3 className="mt-6 text-2xl font-semibold tracking-[-0.03em]">You’re on {next.name}</h3>
          <p className="text-muted-foreground mt-2 max-w-sm text-pretty">{seats} seats, billed {period}. {dueToday > 0 ? `We charged ${money.format(dueToday)} today.` : "There is nothing to pay today."} Your next invoice is on {date.format(new Date(utc(renewsOn)))}.</p>
          <Button variant="outline" shape="pill" className="mt-8" onClick={() => setState("idle")}>Make another change</Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_21rem]">
          <div className="min-w-0 space-y-6">
            <div>
              <p className="mb-2 text-sm font-medium">Billing</p>
              <SegmentedControl aria-label="Billing interval" value={period} onValueChange={(v) => setPeriod(v as "monthly" | "yearly")}>
                <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
                <SegmentedControlItem value="yearly">Yearly · save 20%</SegmentedControlItem>
              </SegmentedControl>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Plan</legend>
              <div className="grid gap-3">
                {plans.map((p) => {
                  const on = planId === p.id
                  const price = period === "yearly" ? p.yearly : p.monthly
                  return (
                    <label key={p.id} className="relative cursor-pointer">
                      <input type="radio" name="billing-2-plan" value={p.id} checked={on} onChange={() => setPlanId(p.id)} className="peer sr-only" />
                      <span className="peer-focus-visible:ring-ring/50 peer-checked:border-foreground peer-checked:bg-accent/50 hover:bg-accent/30 bg-card flex flex-col gap-4 rounded-2xl border p-5 transition-colors peer-focus-visible:ring-[3px] sm:flex-row sm:items-center">
                        <span className="flex flex-1 items-start gap-3">
                          <span aria-hidden="true" className={cn("mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border", on && "bg-foreground text-background border-transparent")}>{on && <Check className="size-3" />}</span>
                          <span>
                            <span className="flex items-center gap-2 font-semibold">{p.name}{p.id === currentPlan && <Badge variant="outline">Current</Badge>}</span>
                            <span className="text-muted-foreground mt-0.5 block text-sm">{p.description}</span>
                            <span className="text-muted-foreground mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">{p.features.map((f) => <span key={f} className="flex items-center gap-1"><Check className="size-3" aria-hidden="true" />{f}</span>)}</span>
                          </span>
                        </span>
                        <span className="sm:text-end">
                          <span className="text-2xl font-semibold tracking-[-0.03em] tabular-nums">{whole.format(price)}</span>
                          <span className="text-muted-foreground block text-xs">per seat / month</span>
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div>
              <p id="billing-2-seats" className="mb-2 text-sm font-medium">Seats</p>
              <div role="group" aria-labelledby="billing-2-seats" className="inline-flex items-center rounded-xl border">
                <Button variant="ghost" size="icon" aria-label="Remove a seat" disabled={seats <= minSeats} onClick={() => setSeats((s) => Math.max(minSeats, s - 1))}><Minus /></Button>
                <span role="status" aria-label={`${seats} seats`} className="w-14 text-center text-sm font-semibold tabular-nums">{seats}</span>
                <Button variant="ghost" size="icon" aria-label="Add a seat" onClick={() => setSeats((s) => s + 1)}><Plus /></Button>
              </div>
              <p className="text-muted-foreground mt-2 text-xs">{minSeats} people are on the team now, so you can’t go below {minSeats}.</p>
            </div>
          </div>

          <aside aria-label="Order summary" className="bg-card h-fit rounded-2xl border p-5 lg:sticky lg:top-6">
            <p className="text-sm font-medium">Summary</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{next.name} × {seats} seats</dt><dd className="tabular-nums">{money.format(nextCost)} / {period === "yearly" ? "yr" : "mo"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">New cost for {daysLeft} remaining days</dt><dd className="tabular-nums">{money.format(charge)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Credit for your current plan</dt><dd className="tabular-nums">−{money.format(credit)}</dd></div>
              <div className="flex justify-between gap-3 border-t pt-3 text-base font-semibold"><dt>Due today</dt><dd className="tabular-nums">{money.format(dueToday)}</dd></div>
            </dl>
            <p className="text-muted-foreground mt-3 text-xs">From {date.format(new Date(utc(renewsOn)))} you’ll pay {money.format(nextCost)} per {period === "yearly" ? "year" : "month"}. Cancel any time.</p>
            {state === "error" && <p role="alert" className="text-destructive mt-3 text-sm">We couldn’t update your plan. Please try again.</p>}
            <Button size="lg" shape="pill" className="mt-5 w-full" disabled={unchanged} loading={state === "saving"} onClick={confirm}>{unchanged ? "Choose a change" : direction}</Button>
          </aside>
        </div>
      )}
    </section>
  )
}

/** The same shapes as the ready view, so nothing jumps when data arrives. */
function Billing2Skeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_21rem]" aria-hidden="true">
      <div className="min-w-0 space-y-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-card grid gap-3 rounded-2xl border p-5">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-4/5" />
            </div>
          ))}
        </div>
        <div className="bg-card grid gap-4 rounded-2xl border p-5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </div>
      <div className="bg-card grid content-start gap-4 rounded-2xl border p-5">
        <Skeleton className="h-4 w-28" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex justify-between">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3.5 w-14" />
          </div>
        ))}
        <Skeleton className="mt-2 h-10 w-full rounded-lg" />
      </div>
    </div>
  )
}

/**
 * With `state="loading"` this shows a skeleton of its layout under the real heading, with `state="error"` an error with retry, and with `state="empty"` a message that there is nothing to show yet.
 */
function Billing2({ state = "ready", onRetry, emptyState, errorState, title = "Change your plan", description = "Pick a plan and seats. You only pay the difference for the days left in this period.", className, ...props }: Billing2Props) {
  if (state === "ready") return <Billing2Inner title={title} description={description} className={className} {...props} />
  return (
    <section data-slot="billing-2" data-state={state} className={cn("mx-auto w-full max-w-5xl px-4 py-8 sm:px-6", className)} {...frameProps(props)}>
      <h2 className="text-2xl font-semibold tracking-[-0.03em]">{title}</h2>
      <p className="text-muted-foreground mt-1 text-sm">{description}</p>
      <StateView
        state={state}
        className="mt-8"
        loading={<Billing2Skeleton />}
        label="Loading plans"
        empty={{ title: 'No plans available', description: 'There are no plans to choose from right now.', ...emptyState }}
        error={{ title: 'Could not load the plans', description: 'The pricing service did not answer. Nothing has been changed.', ...errorState }}
        onRetry={onRetry}
      >
        {null}
      </StateView>
    </section>
  )
}

export { Billing2, type Billing2Props, type Billing2Plan }

export default Billing2
