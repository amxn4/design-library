"use client"

import { useState } from "react"
import { ChevronDown, CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export type DatePickerBirthDateParts = {
  day: string
  /** "1" to "12", or "" for none */
  month: string
  year: string
}

export type DatePickerBirthDateProps = {
  /** id prefix; the fields are `${id}-day`, `${id}-month` and `${id}-year` */
  id: string
  /** form name of the hidden ISO date (yyyy-mm-dd), set once the date is valid */
  name: string
  legend: string
  description?: string
  /** the fields at the start, as typed */
  defaultValue?: DatePickerBirthDateParts
  /** the youngest age allowed; 0 for no limit */
  minAge: number
  /** today's date; defaults to the real today */
  today?: Date
  /** BCP 47 locale for month names and the date read back */
  locale: string
  onValueChange?: (iso: string) => void
  required?: boolean
  disabled?: boolean
  /** an outside error message, e.g. from the server; it wins over the field's own checks */
  error?: string
  className?: string
}

export const datePickerBirthDateDefaults: DatePickerBirthDateProps = {
  id: "dob",
  name: "date-of-birth",
  legend: "Date of birth",
  description: "For example 27 March 1990.",
  minAge: 18,
  locale: "en-GB",
}

type Check = { message: string; fields: ("day" | "month" | "year")[] } | { date: Date; age: number }

/** Day, month and year fields for a date of birth, checked for real dates, future years and a minimum age, with one error line. */
export function DatePickerBirthDate(props: Partial<DatePickerBirthDateProps>) {
  const c = { ...datePickerBirthDateDefaults, ...props }
  const [today] = useState(() => c.today ?? new Date())
  const [parts, setParts] = useState<DatePickerBirthDateParts>(c.defaultValue ?? { day: "", month: "", year: "" })
  const [touched, setTouched] = useState(false)

  const months = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat(c.locale, { month: "long" }).format(new Date(2000, i, 1)),
  )
  const result = check(parts, today, c.minAge, months)
  const complete = parts.day !== "" && parts.month !== "" && parts.year.length === 4
  const partial = parts.day !== "" || parts.month !== "" || parts.year !== ""
  const own = "message" in result && (complete || (touched && partial)) ? result : null
  const message = c.error ?? own?.message
  const bad = (f: "day" | "month" | "year") => (c.error ? true : own?.fields.includes(f) ? true : undefined)
  const valid = "date" in result ? result : null

  const descId = `${c.id}-description`
  const errId = `${c.id}-error`
  const statusId = `${c.id}-status`
  const describedBy = (f: "day" | "month" | "year") =>
    [c.description ? descId : null, bad(f) && message ? errId : null].filter(Boolean).join(" ") || undefined

  function set(next: Partial<DatePickerBirthDateParts>) {
    const p = { ...parts, ...next }
    setParts(p)
    const r = check(p, today, c.minAge, months)
    c.onValueChange?.("date" in r ? toIso(r.date) : "")
  }

  const inputClass =
    "h-9 border-muted-foreground/80 px-3 text-center text-sm tabular-nums focus-visible:border-foreground focus-visible:ring-0 focus-visible:ring-3 focus-visible:ring-ring/50"

  return (
    <FieldSet
      disabled={c.disabled}
      aria-describedby={[c.description ? descId : null, message ? errId : null, valid ? statusId : null].filter(Boolean).join(" ") || undefined}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTouched(true)
      }}
      className={cn("w-full max-w-sm gap-2", c.className)}
    >
      <FieldLegend className="mb-0">
        {c.legend}
        {c.required ? <span aria-hidden="true" className="text-muted-foreground"> *</span> : null}
      </FieldLegend>
      {c.description ? <FieldDescription id={descId} className="-mt-1">{c.description}</FieldDescription> : null}
      <div className="flex items-end gap-2.5">
        <div className="flex w-16 flex-col gap-2">
          <label htmlFor={`${c.id}-day`} className="text-sm text-muted-foreground">Day</label>
          <Input
            id={`${c.id}-day`}
            inputMode="numeric"
            autoComplete="bday-day"
            maxLength={2}
            placeholder="DD"
            value={parts.day}
            required={c.required}
            onChange={(e) => set({ day: e.target.value.replace(/\D/g, "").slice(0, 2) })}
            aria-invalid={bad("day")}
            aria-describedby={describedBy("day")}
            className={inputClass}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <label htmlFor={`${c.id}-month`} className="text-sm text-muted-foreground">Month</label>
          <div className="relative">
            <select
              id={`${c.id}-month`}
              autoComplete="bday-month"
              value={parts.month}
              required={c.required}
              onChange={(e) => set({ month: e.target.value })}
              aria-invalid={bad("month")}
              aria-describedby={describedBy("month")}
              className={cn(
                "h-9 w-full cursor-pointer appearance-none rounded-lg border border-muted-foreground/80 bg-transparent pr-9 pl-3 text-sm transition-colors outline-none motion-reduce:transition-none dark:bg-input/30",
                "focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
                parts.month === "" && "text-muted-foreground",
              )}
            >
              <option value="">Month</option>
              {months.map((m, i) => (
                <option key={m} value={String(i + 1)} className="text-foreground">
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
        <div className="flex w-22 flex-col gap-2">
          <label htmlFor={`${c.id}-year`} className="text-sm text-muted-foreground">Year</label>
          <Input
            id={`${c.id}-year`}
            inputMode="numeric"
            autoComplete="bday-year"
            maxLength={4}
            placeholder="YYYY"
            value={parts.year}
            required={c.required}
            onChange={(e) => set({ year: e.target.value.replace(/\D/g, "").slice(0, 4) })}
            aria-invalid={bad("year")}
            aria-describedby={describedBy("year")}
            className={inputClass}
          />
        </div>
      </div>
      {message ? (
        <FieldError id={errId} className="flex items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{message}</span>
        </FieldError>
      ) : (
        <p id={statusId} role="status" className="min-h-5 text-sm text-muted-foreground">
          {valid && !c.error
            ? `${new Intl.DateTimeFormat(c.locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(valid.date)} · age ${valid.age}`
            : null}
        </p>
      )}
      {valid && !c.error ? <input type="hidden" name={c.name} value={toIso(valid.date)} /> : null}
    </FieldSet>
  )
}

function check(p: DatePickerBirthDateParts, today: Date, minAge: number, months: string[]): Check {
  if (p.day === "" || p.month === "" || p.year.length !== 4) {
    const missing = [p.day === "" ? "day" : null, p.month === "" ? "month" : null, p.year.length !== 4 ? "year" : null].filter(
      Boolean,
    ) as ("day" | "month" | "year")[]
    return { message: `Enter your full date of birth: ${missing.join(", ")} missing.`, fields: missing }
  }
  const d = Number(p.day)
  const m = Number(p.month)
  const y = Number(p.year)
  const days = new Date(y, m, 0).getDate()
  if (d < 1 || d > days) {
    return {
      message: d < 1 ? "Enter a day from 1." : `${months[m - 1]} ${y} has ${days} days. Check the day.`,
      fields: ["day"],
    }
  }
  if (y < today.getFullYear() - 130) return { message: "Check the year: enter it in full, like 1990.", fields: ["year"] }
  const date = new Date(y, m - 1, d)
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (date > t) return { message: "That date is in the future. Check the year.", fields: ["year"] }
  let age = t.getFullYear() - y
  if (t.getMonth() < m - 1 || (t.getMonth() === m - 1 && t.getDate() < d)) age--
  if (age < minAge) return { message: `You need to be ${minAge} or older to sign up.`, fields: ["day", "month", "year"] }
  return { date, age }
}

function toIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
