"use client"

import { useState } from "react"
import { ChevronDown, CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupInput } from "@/components/ui/input-group"

export type PhoneCountry = "NL" | "GB" | "DE" | "BE" | "FR" | "US"

type Rule = {
  dial: string
  /** shortest and longest national significant number (no trunk 0) */
  min: number
  max: number
  /** digit groups for a number, picked by its start */
  groups: (n: string) => number[]
  /** a made-up example in national significant form */
  example: string
}

// Each country's own grouping, written after the dial code (no leading trunk 0).
const RULES: Record<PhoneCountry, Rule> = {
  NL: { dial: "31", min: 9, max: 9, groups: (n) => (n.startsWith("6") ? [1, 4, 4] : [2, 3, 4]), example: "612345678" },
  GB: { dial: "44", min: 10, max: 10, groups: (n) => (n.startsWith("7") ? [4, 6] : n.startsWith("2") ? [2, 4, 4] : [4, 6]), example: "7700900123" },
  DE: { dial: "49", min: 8, max: 11, groups: (n) => (n.startsWith("1") ? [3, 4, 4] : [2, 4, 5]), example: "15123456789" },
  BE: { dial: "32", min: 8, max: 9, groups: (n) => (n.startsWith("4") ? [3, 2, 2, 2] : [1, 3, 2, 2]), example: "470123456" },
  FR: { dial: "33", min: 9, max: 9, groups: () => [1, 2, 2, 2, 2], example: "612345678" },
  US: { dial: "1", min: 10, max: 10, groups: () => [3, 3, 4], example: "2015550123" },
}

const COUNTRIES = Object.keys(RULES) as PhoneCountry[]

function toNational(country: PhoneCountry, raw: string) {
  let d = raw.replace(/\D/g, "")
  if (country !== "US") d = d.replace(/^0/, "")
  else d = d.replace(/^1/, "")
  return d.slice(0, RULES[country].max)
}

function format(country: PhoneCountry, digits: string) {
  if (country === "US") {
    if (digits.length <= 3) return digits
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  const out: string[] = []
  let i = 0
  for (const size of RULES[country].groups(digits)) {
    if (i >= digits.length) break
    out.push(digits.slice(i, i + size))
    i += size
  }
  if (i < digits.length) out[out.length - 1] += digits.slice(i)
  return out.join(" ")
}

export type PhoneCountrySelectProps = {
  /** id of the number input; the label, description and error hang off it */
  id: string
  /** form name of the hidden full number (+31612345678) */
  name: string
  label: string
  description?: string
  /** the country picked at the start */
  country: PhoneCountry
  /** starting number, national or without the trunk 0 */
  defaultValue?: string
  /** fires with the new country when the add-on changes */
  onCountryChange?: (country: PhoneCountry) => void
  /** fires with the full number (E.164) on every change */
  onValueChange?: (e164: string) => void
  required?: boolean
  disabled?: boolean
  /** an error message turns the field invalid; without one, a short number shows a hint on blur */
  error?: string
  className?: string
}

export const phoneCountrySelectDefaults: PhoneCountrySelectProps = {
  id: "phone",
  name: "phone",
  label: "Phone number",
  description: "We only call about your order.",
  country: "NL",
}

/** A phone field with a joined native country code select (NL +31) and the number grouped per country as you type. */
export function PhoneCountrySelect(props: Partial<PhoneCountrySelectProps>) {
  const c = { ...phoneCountrySelectDefaults, ...props }
  const [country, setCountry] = useState<PhoneCountry>(c.country)
  const [digits, setDigits] = useState(toNational(c.country, c.defaultValue ?? ""))
  const [short, setShort] = useState(false)
  const rule = RULES[country]
  const error = c.error ?? (short ? `Enter a full ${country} number, like ${format(country, rule.example)}.` : undefined)
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`
  const describedBy = [c.description ? descId : null, error ? errId : null].filter(Boolean).join(" ") || undefined
  const e164 = digits ? `+${rule.dial}${digits}` : ""

  function setNumber(next: string, inCountry = country) {
    const d = toNational(inCountry, next)
    setDigits(d)
    setShort(false)
    c.onValueChange?.(d ? `+${RULES[inCountry].dial}${d}` : "")
  }

  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel htmlFor={c.id}>
        {c.label}
        {c.required ? <span aria-hidden="true" className="text-muted-foreground">*</span> : null}
      </FieldLabel>
      <InputGroup className="h-9 overflow-hidden border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground has-[select:focus-visible]:border-foreground has-[select:focus-visible]:ring-3 has-[select:focus-visible]:ring-ring/50">
        <div className="relative order-first h-full shrink-0 border-r border-muted-foreground/30 bg-muted/60">
          <select
            aria-label="Country code"
            value={country}
            disabled={c.disabled}
            onChange={(e) => {
              const next = e.target.value as PhoneCountry
              setCountry(next)
              setNumber(digits, next)
              c.onCountryChange?.(next)
            }}
            className="h-full cursor-pointer appearance-none bg-transparent pr-8 pl-3 text-base md:text-sm font-medium tabular-nums outline-none focus-visible:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed"
          >
            {COUNTRIES.map((k) => (
              <option key={k} value={k}>
                {k} +{RULES[k].dial}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        <InputGroupInput
          id={c.id}
          type="tel"
          value={format(country, digits)}
          onChange={(e) => setNumber(e.target.value)}
          onBlur={() => setShort(digits.length > 0 && digits.length < rule.min)}
          placeholder={format(country, rule.example)}
          required={c.required}
          disabled={c.disabled}
          inputMode="tel"
          autoComplete="tel-national"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-full px-3 tabular-nums"
        />
      </InputGroup>
      <input type="hidden" name={c.name} value={e164} />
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
