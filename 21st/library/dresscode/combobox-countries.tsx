"use client"

// The country on a billing form, with its flag beside the text and its calling code feeding the phone field.
// A custom filter matches the name, the two-letter code and the calling code, so "de", "germ" and "+49" all
// find Germany; autoHighlight puts the first match under Enter.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, useComboboxAnchor } from "@/components/ui/combobox"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"

type Country = { code: string; name: string; dial: string }

const COUNTRIES: Country[] = [
  ["AR", "Argentina", "+54"],
  ["AU", "Australia", "+61"],
  ["AT", "Austria", "+43"],
  ["BE", "Belgium", "+32"],
  ["BR", "Brazil", "+55"],
  ["CA", "Canada", "+1"],
  ["CL", "Chile", "+56"],
  ["DK", "Denmark", "+45"],
  ["FI", "Finland", "+358"],
  ["FR", "France", "+33"],
  ["DE", "Germany", "+49"],
  ["IN", "India", "+91"],
  ["IE", "Ireland", "+353"],
  ["IT", "Italy", "+39"],
  ["JP", "Japan", "+81"],
  ["KE", "Kenya", "+254"],
  ["MX", "Mexico", "+52"],
  ["NL", "Netherlands", "+31"],
  ["NZ", "New Zealand", "+64"],
  ["NG", "Nigeria", "+234"],
  ["NO", "Norway", "+47"],
  ["PL", "Poland", "+48"],
  ["PT", "Portugal", "+351"],
  ["SG", "Singapore", "+65"],
  ["ZA", "South Africa", "+27"],
  ["KR", "South Korea", "+82"],
  ["ES", "Spain", "+34"],
  ["SE", "Sweden", "+46"],
  ["CH", "Switzerland", "+41"],
  ["GB", "United Kingdom", "+44"],
  ["US", "United States", "+1"],
].map(([code, name, dial]) => ({ code, name, dial }))

/** "DE" -> the German flag, built from regional indicator letters. */
function flag(code: string) {
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
}

function matches(c: Country, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  if (q.startsWith("+")) return c.dial.startsWith(q)
  return c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q
}

export default function ComboboxCountriesExample() {
  const anchor = useComboboxAnchor()
  const [country, setCountry] = React.useState<Country | null>(COUNTRIES.find((c) => c.code === "DE") ?? null)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Billing details</CardTitle>
        <CardDescription>Used on your invoices and for tax.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="combobox-countries-country">Country or region</FieldLabel>
            <Combobox
              items={COUNTRIES}
              value={country}
              onValueChange={setCountry}
              itemToStringLabel={(c: Country) => c.name}
              itemToStringValue={(c: Country) => c.code}
              filter={matches}
              autoHighlight
              name="country"
            >
              <div ref={anchor}>
                <ComboboxInput id="combobox-countries-country" placeholder="Name, code or +49" autoComplete="off" className="w-full">
                  <InputGroupAddon>
                    <span aria-hidden className="w-5 text-base leading-none">
                      {country ? flag(country.code) : ""}
                    </span>
                  </InputGroupAddon>
                </ComboboxInput>
              </div>
              <ComboboxContent anchor={anchor}>
                <ComboboxEmpty>No country matches.</ComboboxEmpty>
                <ComboboxList>
                  {(c: Country) => (
                    <ComboboxItem key={c.code} value={c}>
                      <span aria-hidden className="text-base leading-none">
                        {flag(c.code)}
                      </span>
                      <span className="truncate">{c.name}</span>
                      <span className="ml-auto text-xs text-muted-foreground tabular-nums">{c.dial}</span>
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </Field>
          <Field>
            <FieldLabel htmlFor="combobox-countries-phone">Phone</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText className="tabular-nums">{country?.dial ?? "+"}</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput id="combobox-countries-phone" type="tel" autoComplete="tel-national" placeholder="30 901820" />
            </InputGroup>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
