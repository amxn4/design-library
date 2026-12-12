"use client"

import { useState } from "react"
import { ChevronDown, CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { InputGroup, InputGroupInput } from "@/components/ui/input-group"

export type AddressManualCountry = "NL" | "GB" | "DE" | "BE" | "FR" | "US"

/** one shape for every country; each country shows the keys it needs, in its own order */
export type AddressManualValues = {
  line1: string
  line2: string
  houseNumber: string
  addition: string
  postcode: string
  town: string
  state: string
}

export type AddressManualField = keyof AddressManualValues

export type AddressManualProps = {
  /** base id; fields are <id>-postcode, <id>-town … */
  id: string
  country: AddressManualCountry
  legend: string
  defaultValues?: Partial<AddressManualValues>
  /** per-field errors, e.g. from the server */
  errors?: Partial<Record<AddressManualField, string>>
  /** called when the country select changes */
  onCountryChange?: (country: AddressManualCountry) => void
  disabled?: boolean
  className?: string
}

type FieldDef = {
  key: AddressManualField
  label: string
  auto: string
  optional?: boolean
  numeric?: boolean
  upper?: boolean
  placeholder?: string
}

const COUNTRY_NAMES: Record<AddressManualCountry, string> = {
  NL: "Netherlands",
  BE: "Belgium",
  DE: "Germany",
  FR: "France",
  GB: "United Kingdom",
  US: "United States",
}

/** rows of fields per country, in the order people there write an address; a row's second number is its grid template */
const LAYOUT: Record<AddressManualCountry, { rows: { cols: string; fields: FieldDef[] }[] }> = {
  NL: {
    rows: [
      {
        // on a phone the three do not fit side by side: Addition wraps to the next row
        cols: "grid-cols-2 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.9fr)]",
        fields: [
          { key: "postcode", label: "Postcode", auto: "postal-code", upper: true, placeholder: "3581 KP" },
          { key: "houseNumber", label: "House number", auto: "off", numeric: true },
          { key: "addition", label: "Addition", auto: "address-line2", optional: true },
        ],
      },
      { cols: "grid-cols-1", fields: [{ key: "line1", label: "Street", auto: "address-line1" }] },
      { cols: "grid-cols-1", fields: [{ key: "town", label: "Town", auto: "address-level2" }] },
    ],
  },
  BE: {
    rows: [
      {
        cols: "grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        fields: [
          { key: "line1", label: "Street", auto: "address-line1" },
          { key: "houseNumber", label: "Number and box", auto: "off" },
        ],
      },
      {
        cols: "grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
        fields: [
          { key: "postcode", label: "Postcode", auto: "postal-code", numeric: true, placeholder: "9000" },
          { key: "town", label: "Town", auto: "address-level2" },
        ],
      },
    ],
  },
  DE: {
    rows: [
      {
        cols: "grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        fields: [
          { key: "line1", label: "Street", auto: "address-line1" },
          { key: "houseNumber", label: "House number", auto: "off" },
        ],
      },
      { cols: "grid-cols-1", fields: [{ key: "line2", label: "Address addition", auto: "address-line2", optional: true }] },
      {
        cols: "grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
        fields: [
          { key: "postcode", label: "Postcode (PLZ)", auto: "postal-code", numeric: true, placeholder: "10115" },
          { key: "town", label: "Town", auto: "address-level2" },
        ],
      },
    ],
  },
  FR: {
    rows: [
      { cols: "grid-cols-1", fields: [{ key: "line1", label: "Number and street", auto: "address-line1", placeholder: "12 rue des Tilleuls" }] },
      { cols: "grid-cols-1", fields: [{ key: "line2", label: "Building, floor, apartment", auto: "address-line2", optional: true }] },
      {
        cols: "grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
        fields: [
          { key: "postcode", label: "Postcode", auto: "postal-code", numeric: true, placeholder: "69002" },
          { key: "town", label: "Town", auto: "address-level2" },
        ],
      },
    ],
  },
  GB: {
    rows: [
      { cols: "grid-cols-1", fields: [{ key: "line1", label: "Address line 1", auto: "address-line1" }] },
      { cols: "grid-cols-1", fields: [{ key: "line2", label: "Address line 2", auto: "address-line2", optional: true }] },
      {
        cols: "grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        fields: [
          { key: "town", label: "Town or city", auto: "address-level2" },
          { key: "postcode", label: "Postcode", auto: "postal-code", upper: true, placeholder: "GU7 3QX" },
        ],
      },
    ],
  },
  US: {
    rows: [
      { cols: "grid-cols-1", fields: [{ key: "line1", label: "Street address", auto: "address-line1" }] },
      { cols: "grid-cols-1", fields: [{ key: "line2", label: "Apt, suite, unit", auto: "address-line2", optional: true }] },
      { cols: "grid-cols-1", fields: [{ key: "town", label: "City", auto: "address-level2" }] },
      {
        cols: "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]",
        fields: [
          { key: "state", label: "State", auto: "address-level1" },
          { key: "postcode", label: "ZIP code", auto: "postal-code", numeric: true, placeholder: "02134" },
        ],
      },
    ],
  },
}

const POSTCODE: Record<AddressManualCountry, { re: RegExp; example: string }> = {
  NL: { re: /^[1-9]\d{3} ?[A-Za-z]{2}$/, example: "3581 KP" },
  GB: { re: /^[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}$/, example: "GU7 3QX" },
  DE: { re: /^\d{5}$/, example: "10115" },
  BE: { re: /^[1-9]\d{3}$/, example: "9000" },
  FR: { re: /^\d{5}$/, example: "69002" },
  US: { re: /^\d{5}(-\d{4})?$/, example: "02134 or 02134-1234" },
}

const US_STATES: [string, string][] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"], ["CO", "Colorado"],
  ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"],
  ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"],
  ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"], ["MA", "Massachusetts"],
  ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"],
  ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
  ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"],
  ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
  ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"],
  ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
]

const EMPTY: AddressManualValues = { line1: "", line2: "", houseNumber: "", addition: "", postcode: "", town: "", state: "" }

export const addressManualDefaults: AddressManualProps = {
  id: "address",
  country: "NL",
  legend: "Delivery address",
}

function validate(country: AddressManualCountry, f: FieldDef, v: string): string | undefined {
  const value = v.trim()
  if (!value) return f.optional ? undefined : `Enter ${f.key === "state" ? "a state" : `the ${f.label.toLowerCase()}`}.`
  if (f.key === "postcode" && !POSTCODE[country].re.test(value)) return `Use the format ${POSTCODE[country].example}.`
  return undefined
}

const selectCls =
  "h-9 w-full appearance-none rounded-lg border border-muted-foreground/80 bg-transparent pr-9 pl-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 [&>option]:bg-background [&>option]:text-foreground"

/** Plain, complete address fields in each country's own order and labels, with native autocomplete tokens and per-field errors. */
export function AddressManual(props: Partial<AddressManualProps>) {
  const c = { ...addressManualDefaults, ...props }
  const [country, setCountry] = useState<AddressManualCountry>(c.country)
  const [values, setValues] = useState<AddressManualValues>({ ...EMPTY, ...c.defaultValues })
  const [errors, setErrors] = useState<Partial<Record<AddressManualField, string>>>(c.errors ?? {})

  const set = (key: AddressManualField, v: string) => {
    setValues((s) => ({ ...s, [key]: v }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const errorLine = (id: string, msg?: string) =>
    msg ? (
      <FieldError id={id} className="flex items-start gap-1.5">
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>{msg}</span>
      </FieldError>
    ) : null

  const renderField = (f: FieldDef) => {
    const id = `${c.id}-${f.key}`
    const errId = `${id}-error`
    const err = errors[f.key]
    const label = (
      <FieldLabel htmlFor={id}>
        {f.label}
        {f.optional ? <span className="font-normal text-muted-foreground">(optional)</span> : null}
      </FieldLabel>
    )
    if (f.key === "state") {
      return (
        <Field key={f.key} data-disabled={c.disabled || undefined} className="gap-2">
          {label}
          <div className="relative">
            <select
              id={id}
              name="state"
              autoComplete={f.auto}
              required
              value={values.state}
              disabled={c.disabled}
              onChange={(e) => set("state", e.target.value)}
              onBlur={(e) => setErrors((s) => ({ ...s, state: validate(country, f, e.target.value) }))}
              aria-invalid={err ? true : undefined}
              aria-describedby={err ? errId : undefined}
              className={selectCls}
            >
              <option value="">Select</option>
              {US_STATES.map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
          </div>
          {errorLine(errId, err)}
        </Field>
      )
    }
    return (
      <Field key={f.key} data-disabled={c.disabled || undefined} className="min-w-0 gap-2">
        {label}
        <InputGroup className="h-9 border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground">
          <InputGroupInput
            id={id}
            name={f.key}
            autoComplete={f.auto}
            inputMode={f.numeric ? "numeric" : undefined}
            autoCapitalize={f.upper ? "characters" : undefined}
            required={!f.optional}
            placeholder={f.placeholder}
            value={values[f.key]}
            disabled={c.disabled}
            onChange={(e) => set(f.key, f.upper ? e.target.value.toUpperCase() : e.target.value)}
            onBlur={(e) => {
              if (e.target.value || errors[f.key]) setErrors((s) => ({ ...s, [f.key]: validate(country, f, e.target.value) }))
            }}
            aria-invalid={err ? true : undefined}
            aria-describedby={err ? errId : undefined}
            className="h-full px-3"
          />
        </InputGroup>
        {errorLine(errId, err)}
      </Field>
    )
  }

  const countryId = `${c.id}-country`

  return (
    <FieldSet data-slot="address-manual" className={cn("gap-4", c.className)}>
      <FieldLegend className="mb-2 text-base">{c.legend}</FieldLegend>
      <Field data-disabled={c.disabled || undefined} className="gap-2">
        <FieldLabel htmlFor={countryId}>Country or region</FieldLabel>
        <div className="relative">
          <select
            id={countryId}
            name="country"
            autoComplete="country"
            value={country}
            disabled={c.disabled}
            onChange={(e) => {
              const next = e.target.value as AddressManualCountry
              setCountry(next)
              setErrors({})
              c.onCountryChange?.(next)
            }}
            className={selectCls}
          >
            {(Object.keys(COUNTRY_NAMES) as AddressManualCountry[]).map((k) => (
              <option key={k} value={k}>{COUNTRY_NAMES[k]}</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
        </div>
      </Field>
      {LAYOUT[country].rows.map((row, i) => (
        <div key={`${country}-${i}`} className={cn("grid items-start gap-3", row.cols)}>
          {row.fields.map(renderField)}
        </div>
      ))}
    </FieldSet>
  )
}
