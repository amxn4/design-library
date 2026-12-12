"use client"

import { useEffect, useRef, useState, type ComponentProps } from "react"
import { CalendarDays, CircleAlert, Clock, Hourglass } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Calendar, CalendarDayButton } from "@/components/ui/calendar"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

export type DatePickerDeadlineProps = {
  /** id of the date button; the label, hint and panel hang off it */
  id: string
  /** form name of the due date (yyyy-mm-dd) */
  name: string
  label: string
  description?: string
  /** today's date; defaults to the real today. The hint counts from it. */
  today?: Date
  /** the due date at the start (yyyy-mm-dd) */
  defaultValue?: string
  /** count Monday to Friday only ("3 working days left") */
  workingDays: boolean
  /** this many days or fewer left marks the date as due soon */
  soonDays: number
  placeholder: string
  /** the hint before a date is chosen */
  emptyHint: string
  /** BCP 47 locale for the date */
  locale: string
  onValueChange?: (value: string) => void
  required?: boolean
  disabled?: boolean
  /** an error message marks the field invalid */
  error?: string
  className?: string
}

export const datePickerDeadlineDefaults: DatePickerDeadlineProps = {
  id: "due",
  name: "due",
  label: "Due date",
  workingDays: false,
  soonDays: 3,
  placeholder: "Pick a date",
  emptyHint: "Pick a date to see how long is left.",
  locale: "en-GB",
}

/** A date field with a calendar panel and a hint that counts from today: "3 days left", "Due today", "2 days overdue". */
export function DatePickerDeadline(props: Partial<DatePickerDeadlineProps>) {
  const c = { ...datePickerDeadlineDefaults, ...props }
  const [today] = useState(() => startOfDay(c.today ?? new Date()))
  const [date, setDate] = useState<Date | undefined>(() => fromISO(c.defaultValue))
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  const labelId = `${c.id}-label`
  const valueId = `${c.id}-value`
  const panelId = `${c.id}-panel`

  // Opening from the trigger moves focus into the calendar (the focusable day), so arrow keys work at once.
  useEffect(() => {
    if (!open) return
    const raf = requestAnimationFrame(() => {
      const panel = document.getElementById(panelId)
      if (!panel || document.activeElement !== triggerRef.current) return
      const day =
        panel.querySelector<HTMLButtonElement>('button[data-day][tabindex="0"]:not([disabled])') ??
        panel.querySelector<HTMLButtonElement>("button:not([disabled])")
      day?.focus()
    })
    return () => cancelAnimationFrame(raf)
  }, [open, panelId])
  const hintId = `${c.id}-hint`
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`

  const days = date ? countDays(today, date, c.workingDays) : 0
  const unit = (n: number) => `${n} ${c.workingDays ? "working " : ""}day${n === 1 ? "" : "s"}`
  const tone: "none" | "ok" | "soon" | "over" = !date ? "none" : days < 0 ? "over" : days <= c.soonDays ? "soon" : "ok"
  const hint = !date
    ? c.emptyHint
    : days < 0
      ? `${unit(-days)} overdue`
      : days === 0
        ? "Due today"
        : days === 1 && !c.workingDays
          ? "Due tomorrow"
          : `${unit(days)} left`
  const HintIcon = tone === "over" ? CircleAlert : tone === "soon" ? Hourglass : Clock
  const invalid = Boolean(c.error) || tone === "over"
  const describedBy = [hintId, c.description ? descId : null, c.error ? errId : null].filter(Boolean).join(" ")

  function close() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel id={labelId} htmlFor={c.id}>
        {c.label}
        {c.required ? <span aria-hidden="true" className="text-muted-foreground">*</span> : null}
      </FieldLabel>
      <div
        ref={wrapRef}
        className="relative"
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.stopPropagation()
            close()
          }
        }}
      >
        <button
          ref={triggerRef}
          id={c.id}
          type="button"
          disabled={c.disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={panelId}
          aria-labelledby={`${labelId} ${valueId}`}
          aria-describedby={describedBy}
          aria-invalid={invalid ? true : undefined}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg border border-muted-foreground/80 bg-background px-3 text-left text-sm transition-colors hover:bg-muted/50 aria-expanded:border-foreground motion-reduce:transition-none dark:bg-input/30",
            "focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
            "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-background",
            invalid && "border-destructive focus-visible:border-destructive",
          )}
        >
          <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <span id={valueId} className={cn("truncate", !date && "text-muted-foreground")}>
            {date ? fmt(date, c.locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : c.placeholder}
          </span>
        </button>
        {open ? (
          <div
            id={panelId}
            role="dialog"
            aria-label={`${c.label}: choose a date`}
            className="absolute top-full left-0 z-20 mt-2 rounded-xl border border-muted-foreground/40 bg-popover p-2 text-popover-foreground shadow-lg"
          >
            <Calendar
              mode="single"
              autoFocus
              today={today}
              weekStartsOn={1}
              selected={date}
              defaultMonth={date ?? today}
              modifiers={c.workingDays ? { weekend: { dayOfWeek: [0, 6] } } : undefined}
              modifiersClassNames={c.workingDays ? { weekend: "text-muted-foreground" } : undefined}
              onSelect={(d) => {
                if (!d) return
                setDate(d)
                c.onValueChange?.(toISO(d))
                close()
              }}
              formatters={{ formatCaption: (d) => fmt(d, c.locale, { month: "long", year: "numeric" }) }}
              labels={{
                labelDayButton: (d, m) =>
                  `${fmt(d, c.locale, { weekday: "long", day: "numeric", month: "long" })}${m.today ? ", today" : ""}${m.selected ? ", selected" : ""}`,
              }}
              className="bg-transparent p-1 [--cell-size:--spacing(9)]"
              classNames={{ button_previous: navButton, button_next: navButton }}
              components={{ DayButton }}
            />
          </div>
        ) : null}
      </div>
      <input type="hidden" name={c.name} value={date ? toISO(date) : ""} />
      <p
        id={hintId}
        aria-live="polite"
        className={cn(
          "flex min-h-5 items-center gap-1.5 text-sm",
          tone === "none" && "text-muted-foreground",
          tone === "ok" && "text-muted-foreground",
          tone === "soon" && "font-medium text-foreground",
          tone === "over" && "font-medium text-destructive",
        )}
      >
        {tone !== "none" ? <HintIcon aria-hidden="true" className="size-4 shrink-0" /> : null}
        <span>{hint}</span>
        {tone === "soon" ? (
          <span className="ml-1 rounded-full border border-foreground/60 px-2 py-px text-xs font-medium">Due soon</span>
        ) : null}
      </p>
      {c.description ? <FieldDescription id={descId} className="-mt-1">{c.description}</FieldDescription> : null}
      {c.error ? (
        <FieldError id={errId} className="flex items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{c.error}</span>
        </FieldError>
      ) : null}
    </Field>
  )
}

const navButton = cn(
  buttonVariants({ variant: "ghost" }),
  "size-(--cell-size) p-0 select-none aria-disabled:opacity-40 focus-visible:ring-0 focus-visible:ring-3 focus-visible:ring-ring/50",
)

function DayButton(props: ComponentProps<typeof CalendarDayButton>) {
  return (
    <CalendarDayButton
      {...props}
      className={cn(
        props.className,
        "focus-visible:ring-0 focus-visible:ring-3 focus-visible:ring-ring/50",
      )}
    />
  )
}

/** days from today to the due date; negative when it has passed. Working days skip Saturday and Sunday. */
function countDays(today: Date, due: Date, working: boolean) {
  const diff = Math.round((startOfDay(due).getTime() - today.getTime()) / 86400000)
  if (!working || diff === 0) return diff
  const step = diff > 0 ? 1 : -1
  let n = 0
  for (let i = step; Math.abs(i) <= Math.abs(diff); i += step) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
    if (d.getDay() !== 0 && d.getDay() !== 6) n += step
  }
  return n
}

function fmt(d: Date, locale: string, o: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale, o)
    .formatToParts(d)
    .filter((p) => p.type !== "literal")
    .map((p) => p.value)
    .join(" ")
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function fromISO(s?: string) {
  const m = s ? /^(\d{4})-(\d{2})-(\d{2})/.exec(s) : null
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : undefined
}
