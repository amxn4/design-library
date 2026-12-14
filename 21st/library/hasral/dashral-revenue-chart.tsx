"use client"

import * as React from "react"
import { useState, type CSSProperties } from "react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { Label as LabelPrimitive, RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// ---- inlined from registry/dashral/lib/utils.ts ----
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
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

// ---- inlined from registry/dashral/segmented-control.tsx ----
type SegmentedControlOption =
  | string
  | { value: string; label?: React.ReactNode; icon?: React.ReactNode; disabled?: boolean; "aria-label"?: string }

type SegmentedControlProps = Omit<React.ComponentProps<typeof RadioGroupPrimitive.Root>, "children" | "orientation"> &
  FieldOwnProps & {
    /** The segments: strings, or { value, label, icon, disabled }. An icon-only segment needs an aria-label. */
    options: SegmentedControlOption[]
    classNames?: FieldClassNames & { group?: string; item?: string }
  }

/**
 * A row of mutually exclusive options, like a view switcher (Day / Week / Month). Behaves as a radio group: Tab moves
 * into it, the arrow keys move and select. The highlight slides to the picked option (it just appears with reduced
 * motion). For switching between panels of content, use Tabs.
 */
function SegmentedControl(props: SegmentedControlProps) {
  const [field, control] = splitFieldProps(props)
  return (
    <FieldWrapper {...field} group>
      <SegmentedControlGroup {...control} />
    </FieldWrapper>
  )
}

function SegmentedControlGroup({ options, className, classNames, ...rest }: Omit<SegmentedControlProps, keyof FieldOwnProps>) {
  const props = useFieldControl(rest)
  const ref = React.useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = React.useState<{ left: number; width: number } | null>(null)

  // Measure the checked item so the thumb can slide to it; again whenever the control resizes.
  React.useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const measure = () => {
      const item = root.querySelector<HTMLElement>("[data-slot=segmented-control-item][data-state=checked]")
      setThumb(item ? { left: item.offsetLeft, width: item.offsetWidth } : null)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    const mutations = new MutationObserver(measure)
    mutations.observe(root, { attributes: true, subtree: true, attributeFilter: ["data-state"] })
    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [])

  return (
    <RadioGroupPrimitive.Root
      ref={ref}
      data-slot="segmented-control"
      data-measured={thumb ? "" : undefined}
      orientation="horizontal"
      className={cn("relative inline-flex h-9 w-fit items-center rounded-lg bg-muted p-1 text-muted-foreground", className, classNames?.group)}
      {...props}
    >
      {thumb && (
        <span
          aria-hidden
          className="absolute inset-y-1 left-0 rounded-md bg-background shadow-sm transition-[translate,width] duration-(--duration-considered) ease-standard motion-reduce:transition-none dark:bg-input/60"
          style={{ translate: `${thumb.left}px 0`, width: thumb.width }}
        />
      )}
      {options.map((option) => {
        const { value, label, icon, disabled, "aria-label": ariaLabel } =
          typeof option === "string" ? { value: option, label: option } : option
        return (
          <SegmentedControlItem key={value} value={value} disabled={disabled} aria-label={ariaLabel} className={classNames?.item}>
            {icon}
            {label}
          </SegmentedControlItem>
        )
      })}
    </RadioGroupPrimitive.Root>
  )
}

function SegmentedControlItem({ className, children, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="segmented-control-item"
      className={cn(
        "relative z-10 inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none",
        "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=checked]:text-foreground",
        // Until the sliding thumb is measured (server render, no JavaScript yet), the checked item draws its own.
        "not-in-data-measured:data-[state=checked]:bg-background not-in-data-measured:data-[state=checked]:shadow-sm dark:not-in-data-measured:data-[state=checked]:bg-input/60",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitive.Item>
  )
}

export { SegmentedControl, type SegmentedControlProps, type SegmentedControlOption };

/** A bar: its label on the axis ("" for none), its full name when read, this period's value and the one before. */
export type Point = { label: string; long: string; value: number; previous: number }
/** A range on the switch: its label there, what the line compares with, and its bars. */
export type RevenueRange = { value: string; label: string; compare: string; points: Point[] }

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const year = [32, 35, 33, 41, 39, 44, 47, 45, 52, 56, 54, 61].map((value, i) => ({
  label: months[i]!,
  long: `${months[i]} 2026`,
  value: value * 1000,
  previous: [28, 30, 31, 33, 34, 36, 35, 38, 41, 43, 42, 47][i]! * 1000,
}))
const month = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1
  const wave = Math.sin(i / 2.2) * 260 + Math.cos(i / 5) * 180
  return {
    label: day % 5 === 0 || day === 1 ? String(day) : "",
    long: `Sep ${day}`,
    value: Math.round(1450 + i * 22 + wave),
    previous: Math.round(1380 + i * 12 + Math.sin(i / 3) * 200),
  }
})
const sampleRanges: RevenueRange[] = [
  { value: "year", label: "12 months", compare: "2025", points: year },
  { value: "month", label: "30 days", compare: "August", points: month },
]

/** A round top for the axis, and its four steps: 61,000 → 80,000. */
function niceScale(max: number) {
  const step = 10 ** Math.floor(Math.log10(max / 4))
  const top = Math.ceil(max / 4 / step) * step * 4
  return { top, ticks: [0, 1, 2, 3, 4].map((i) => (top / 4) * i) }
}

function change(now: number, before: number) {
  return ((now - before) / before) * 100
}

function Change({ value, className }: { value: number; className?: string }) {
  const up = value >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-medium tabular-nums", up ? "text-success-text" : "text-destructive-text", className)}>
      <Icon className="size-3.5" aria-hidden />
      {Math.abs(value).toFixed(1)}%
    </span>
  )
}

/**
 * Revenue over a year or a month: bars for this period and a dashed line for the one before, on a round axis. Hover
 * a bar, or focus the chart and use the arrow keys, to read a point; the total and its change sit above it. Plain
 * SVG and divs, no chart library; with reduced motion the bars are simply there. Every part comes from props: your
 * ranges and their bars; with `range` and `onRangeChange` you load a range's bars as it's picked.
 */
export function RevenueChart({
  title = "Revenue",
  ranges = sampleRanges,
  range: rangeProp,
  onRangeChange,
  currency = "USD",
  locale = "en-US",
}: {
  title?: React.ReactNode
  ranges?: RevenueRange[]
  /** The range picked (the chart keeps it without it). */
  range?: string
  onRangeChange?: (range: string) => void
  currency?: string
  locale?: string
}) {
  const [ownRange, setOwnRange] = useState(ranges[0]?.value ?? "")
  const range = rangeProp ?? ownRange
  const [active, setActive] = useState<number | null>(null)
  const { points, compare } = ranges.find((r) => r.value === range) ?? ranges[0] ?? { points: [], compare: "" }
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 })
  const symbol = money.formatToParts(0).find((part) => part.type === "currency")?.value ?? ""
  // Axis labels by hand: Intl's compact notation differs between Node and browsers ("$0" vs "$0.0"), which breaks hydration.
  const axis = (value: number) => (value >= 1000 ? `${symbol}${+(value / 1000).toFixed(1)}k` : `${symbol}${value}`)

  const total = points.reduce((sum, p) => sum + p.value, 0)
  // A new period counts the total to its sum.
  const shownTotal = useCountTo(total)
  const previousTotal = points.reduce((sum, p) => sum + p.previous, 0)
  const { top, ticks } = niceScale(Math.max(1, ...points.flatMap((p) => [p.value, p.previous])))
  const shown = active === null ? null : points[active]!

  // The previous period as a line through the middle of each column, in a 0–100 box stretched to the plot.
  const line = points.map((p, i) => `${((i + 0.5) / points.length) * 100},${100 - (p.previous / top) * 100}`).join(" ")

  function onKeyDown(event: React.KeyboardEvent) {
    const last = points.length - 1
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }
    if (!(event.key in keys)) return
    event.preventDefault()
    // The plot runs right to left in Arabic; the arrows follow what you see.
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const step = keys[event.key]! * (rtl && Math.abs(keys[event.key]!) === 1 ? -1 : 1)
    setActive((i) => Math.min(last, Math.max(0, (i ?? (step > 0 ? -1 : last + 1)) + step)))
  }

  return (
    <section aria-labelledby="revenue-chart-title" className="bg-background p-4 sm:p-6">
      <div className="rounded-xl border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="revenue-chart-title" className="text-sm font-medium text-muted-foreground">
              {title}
            </h2>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-semibold tracking-[-0.02em] tabular-nums">{money.format(shownTotal)}</span>
              <span className="text-sm text-muted-foreground">
                <Change value={change(total, previousTotal)} /> vs {compare}
              </span>
            </p>
          </div>
          <SegmentedControl
            aria-label="Range"
            value={range}
            onValueChange={(value) => {
              setOwnRange(value)
              onRangeChange?.(value)
              setActive(null)
            }}
            options={ranges.map(({ value, label }) => ({ value, label }))}
          />
        </div>

        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-[3px] bg-primary" /> This period
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="w-3.5 border-t-2 border-dashed border-muted-foreground/60" /> {compare}
          </span>
        </div>

        <div className="mt-4 flex gap-3">
          {/* The axis: its labels sit on the grid lines. */}
          <div aria-hidden className="relative h-64 w-10 shrink-0 text-end text-[11px] text-muted-foreground tabular-nums">
            {ticks.map((tick) => (
              <span key={tick} className="absolute end-0 translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
                {axis(tick)}
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <div
              role="group"
              tabIndex={0}
              aria-label={`Revenue by ${range === "year" ? "month" : "day"}. Use the arrow keys to read each one.`}
              onKeyDown={onKeyDown}
              onBlur={() => setActive(null)}
              onPointerLeave={() => setActive(null)}
              className="relative h-64 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-card"
            >
              {ticks.map((tick) => (
                <div
                  key={tick}
                  aria-hidden
                  className={cn("absolute inset-x-0 border-t", tick === 0 ? "border-border" : "border-dashed border-divider")}
                  style={{ bottom: `${(tick / top) * 100}%` }}
                />
              ))}

              {/* Keyed by the range, so a new set of bars rises in. */}
              <div key={range} className={cn("absolute inset-0 flex", range === "year" ? "gap-2 sm:gap-3" : "gap-0.5 sm:gap-1")}>
                {points.map((p, i) => (
                  <div key={p.long} className="relative flex h-full flex-1 items-end" onPointerEnter={() => setActive(i)}>
                    <div aria-hidden className={cn("absolute inset-x-0 inset-y-0 -mx-1 rounded-md transition-colors", active === i && "bg-muted/70")} />
                    <div className="relative h-full w-full overflow-hidden" style={{ height: `${(p.value / top) * 100}%` }}>
                      <div
                        className={cn(
                          riseMotion,
                          "size-full rounded-t-[4px] transition-colors",
                          active === null || active === i ? "bg-primary" : "bg-primary/40"
                        )}
                        style={stagger(i, range === "year" ? 35 : 12, 30)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full overflow-visible rtl:-scale-x-100">
                <polyline points={line} fill="none" className="stroke-muted-foreground/60" strokeWidth={2} strokeDasharray="4 4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>

              {shown && active !== null && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute top-0 z-10 w-44 -translate-x-1/2 rounded-lg border bg-popover p-3 text-xs text-popover-foreground shadow-lg rtl:translate-x-1/2"
                  style={{ insetInlineStart: `clamp(5.5rem, ${((active + 0.5) / points.length) * 100}%, calc(100% - 5.5rem))` }}
                >
                  <p className="font-medium">{shown.long}</p>
                  <dl className="mt-2 space-y-1">
                    <div className="flex justify-between gap-3">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-2 rounded-[2px] bg-primary" /> Revenue
                      </dt>
                      <dd className="font-medium tabular-nums">{money.format(shown.value)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="w-2 border-t-2 border-dashed border-muted-foreground/60" /> {compare}
                      </dt>
                      <dd className="tabular-nums">{money.format(shown.previous)}</dd>
                    </div>
                  </dl>
                  <p className="mt-2 border-t pt-2 text-muted-foreground">
                    <Change value={change(shown.value, shown.previous)} /> change
                  </p>
                </div>
              )}
            </div>

            <div aria-hidden className={cn("mt-2 flex text-[11px] text-muted-foreground", range === "year" ? "gap-2 sm:gap-3" : "gap-0.5 sm:gap-1")}>
              {points.map((p, i) => (
                <span key={p.long} className={cn("flex-1 text-center tabular-nums", range === "year" && i % 2 === 1 && "max-sm:invisible")}>
                  {p.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* What the tooltip shows, read out as the arrow keys move. */}
        <p aria-live="polite" className="sr-only">
          {shown ? `${shown.long}: ${money.format(shown.value)}, ${compare} ${money.format(shown.previous)}` : ""}
        </p>
      </div>
    </section>
  )
}

export default RevenueChart
