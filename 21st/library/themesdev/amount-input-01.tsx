"use client"

import * as React from "react"
import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"

export type AmountCurrencyProps = {
  id: string
  /** form field name; a hidden input carries the plain number under it */
  name: string
  label: string
  description?: string
  /** ISO code: EUR, GBP, USD, CHF, SEK or JPY */
  currency: string
  locale: string
  min?: number
  max?: number
  defaultValue?: number
  placeholder?: string
  required?: boolean
  disabled?: boolean
  /** an error from outside (the server); replaces the field's own check until the value changes */
  error?: string
  /** the parsed amount, or null when the field is empty or unreadable; called when the field is left */
  onValueChange?: (value: number | null) => void
  className?: string
}

export const amountCurrencyDefaults: AmountCurrencyProps = {
  id: "transfer-amount",
  name: "amount",
  label: "Amount",
  description: "How much to move to your savings pot.",
  currency: "EUR",
  locale: "en-IE",
  min: 10,
  max: 5000,
  required: true,
}

/** A money field with the symbol joined to it; it tidies the number when you leave it and checks the min and max. */
export function AmountCurrency(props: Partial<AmountCurrencyProps>) {
  const c = { ...amountCurrencyDefaults, ...props }
  const m = money(c.locale, c.currency)
  const check = (n: number | null, raw: string) => {
    if (raw.trim() === "") return c.required ? "Enter an amount" : undefined
    if (n == null) return `Enter a number, like ${m.plain(1250)}`
    if (c.min != null && n < c.min) return `Enter at least ${m.format(c.min)}`
    if (c.max != null && n > c.max) return `Enter no more than ${m.format(c.max)}`
    return undefined
  }
  const start = c.defaultValue != null ? m.round(c.defaultValue) : null
  const [text, setText] = React.useState(start != null ? m.plain(start) : "")
  const [value, setValue] = React.useState<number | null>(start)
  const [error, setError] = React.useState<string | undefined>(
    c.error ?? (start != null ? check(start, String(start)) : undefined)
  )
  const touched = React.useRef(c.error != null || start != null)

  const descId = `${c.id}-description`
  const boundsId = `${c.id}-bounds`
  const errId = `${c.id}-error`
  const hasBounds = c.min != null || c.max != null
  const describedBy = [c.description ? descId : null, hasBounds ? boundsId : null, error ? errId : null]
    .filter(Boolean)
    .join(" ")

  const commit = (raw: string) => {
    const parsed = parseAmount(raw)
    const n = parsed == null ? null : m.round(parsed)
    setValue(n)
    if (n != null) setText(m.plain(n))
    setError(check(n, raw))
    c.onValueChange?.(n)
  }

  const symbol = (
    <InputGroupAddon align={m.before ? "inline-start" : "inline-end"}>
      <InputGroupText className="font-medium text-foreground">{m.symbol}</InputGroupText>
    </InputGroupAddon>
  )

  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel htmlFor={c.id}>
        {c.label}
        {c.required ? <span aria-hidden="true" className="text-muted-foreground">*</span> : null}
      </FieldLabel>
      {c.description ? <FieldDescription id={descId}>{c.description}</FieldDescription> : null}
      <InputGroup className="h-9 border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground">
        {symbol}
        <InputGroupInput
          id={c.id}
          inputMode={m.digits ? "decimal" : "numeric"}
          autoComplete="off"
          placeholder={c.placeholder ?? m.plain(0)}
          value={text}
          required={c.required}
          disabled={c.disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(e) => {
            setText(e.currentTarget.value)
            // After the first check the error follows the value; the number itself is only tidied on blur.
            if (touched.current) setError(check(parseAmount(e.currentTarget.value), e.currentTarget.value))
          }}
          onBlur={(e) => {
            touched.current = true
            commit(e.currentTarget.value)
          }}
          className="tabular-nums"
        />
      </InputGroup>
      <input type="hidden" name={c.name} value={value ?? ""} />
      {hasBounds ? (
        <p id={boundsId} className="flex justify-between gap-4 text-sm text-muted-foreground tabular-nums">
          {c.min != null ? <span>Min {m.format(c.min)}</span> : <span />}
          {c.max != null ? <span>Max {m.format(c.max)}</span> : null}
        </p>
      ) : null}
      {error ? (
        <FieldError id={errId} className="flex items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </FieldError>
      ) : null}
    </Field>
  )
}

// Amount helpers, the same in every amount-input component (each file stands alone, no cross-imports).
// "1.234,56", "1,234.56", "1234,5" and "1234.5" all parse: the last "," or "." followed by one or two digits is the
// decimal mark, and every other mark is a thousands separator.
function parseAmount(raw: string): number | null {
  const s = raw.replace(/[^\d.,-]/g, "")
  if (!/\d/.test(s)) return null
  const negative = s.startsWith("-")
  const body = s.replace(/-/g, "")
  const dec = body.match(/[.,](\d{1,2})$/)
  const whole = (dec ? body.slice(0, -dec[0].length) : body).replace(/[.,]/g, "")
  const n = Number(`${whole || "0"}${dec ? `.${dec[1]}` : ""}`)
  return Number.isFinite(n) ? (negative ? -n : n) : null
}

// Formatting for one locale and currency: the symbol and its side come from formatToParts, the decimals from the
// currency itself (JPY has none).
function money(locale: string, currency: string) {
  const f = new Intl.NumberFormat(locale, { style: "currency", currency })
  const parts = f.formatToParts(1)
  const at = parts.findIndex((p) => p.type === "currency")
  const digits = f.resolvedOptions().maximumFractionDigits ?? 2
  const plain = new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  const whole = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 0 })
  return {
    symbol: parts[at]?.value ?? currency,
    before: at < parts.findIndex((p) => p.type === "integer"),
    digits,
    format: (n: number) => f.format(n),
    /** whole amounts without decimals (€25), others in full (€25.50) */
    short: (n: number) => (Number.isInteger(n) ? whole.format(n) : f.format(n)),
    plain: (n: number) => plain.format(n),
    round: (n: number) => Math.round(n * 10 ** digits) / 10 ** digits,
  }
}
