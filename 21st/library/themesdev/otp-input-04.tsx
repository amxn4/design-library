"use client"

import { useState } from "react"
import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

export type OtpSixBoxesProps = {
  /** id of the real input under the boxes; the label, description and error hang off it */
  id: string
  name: string
  label: string
  description?: string
  /** number of digits */
  length: number
  /** starting digits (non-digits are dropped) */
  defaultValue?: string
  /** an error message (e.g. a wrong code) marks every box and is read out with the field */
  error?: string
  disabled?: boolean
  autoFocus?: boolean
  /** fires once every box is filled */
  onComplete?: (code: string) => void
  className?: string
}

export const otpSixBoxesDefaults: OtpSixBoxesProps = {
  id: "verification-code",
  name: "code",
  label: "Verification code",
  description: "Enter the 6-digit code we just sent you.",
  length: 6,
}

const digitsOnly = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max)

/** Six separate boxes over one real input: autofill, paste, Backspace and screen readers all just work. */
export function OtpSixBoxes(props: Partial<OtpSixBoxesProps>) {
  const c = { ...otpSixBoxesDefaults, ...props }
  const [value, setValue] = useState(digitsOnly(c.defaultValue ?? "", c.length))
  const [focused, setFocused] = useState(false)
  const [edited, setEdited] = useState(false)
  const error = edited ? undefined : c.error
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`
  const describedBy = [c.description ? descId : null, error ? errId : null].filter(Boolean).join(" ") || undefined
  const active = Math.min(value.length, c.length - 1)

  function update(next: string) {
    const code = digitsOnly(next, c.length)
    setEdited(true)
    setValue(code)
    if (code.length === c.length && code !== value) c.onComplete?.(code)
  }

  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel htmlFor={c.id}>{c.label}</FieldLabel>
      <div className="relative w-fit">
        <div aria-hidden="true" className="flex gap-2">
          {Array.from({ length: c.length }, (_, i) => {
            const isActive = focused && i === active
            return (
              <div
                key={i}
                className={cn(
                  "relative flex h-12 w-11 items-center justify-center rounded-md border bg-background text-xl font-medium tabular-nums transition-[border-color,box-shadow]",
                  error ? "border-destructive" : "border-muted-foreground/80",
                  isActive && (error ? "ring-3 ring-destructive/30" : "border-foreground ring-3 ring-ring/50"),
                  c.disabled && "bg-muted opacity-50",
                )}
              >
                {value[i] ?? null}
                {isActive && value.length < c.length ? (
                  <span className="h-6 w-px bg-foreground motion-safe:animate-pulse" />
                ) : null}
              </div>
            )
          })}
        </div>
        <input
          id={c.id}
          name={c.name}
          value={value}
          onChange={(e) => update(e.target.value)}
          onPaste={(e) => {
            e.preventDefault()
            update(e.clipboardData.getData("text"))
          }}
          onSelect={(e) => {
            const el = e.currentTarget
            if (el.selectionStart !== el.value.length) el.setSelectionRange(el.value.length, el.value.length)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={c.length}
          pattern={`\\d{${c.length}}`}
          disabled={c.disabled}
          autoFocus={c.autoFocus}
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="absolute inset-0 size-full cursor-text bg-transparent text-base text-transparent caret-transparent opacity-0 outline-none selection:bg-transparent disabled:cursor-not-allowed"
        />
      </div>
      {c.description ? <FieldDescription id={descId}>{c.description}</FieldDescription> : null}
      {error ? (
        <FieldError id={errId} className="flex items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </FieldError>
      ) : null}
    </Field>
  )
}
