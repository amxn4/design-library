"use client"

// A shipping address where the second select depends on the first. Picking a country swaps the region
// list and its label (state, province, Bundesland), clears a region that no longer fits, and renames the
// postal code field; the region select stays disabled until there is a country.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Country = { value: string; label: string; region: string; choose: string; postal: string; postalHint: string; regions: string[] }

const COUNTRIES: Country[] = [
  {
    value: "AU",
    label: "Australia",
    region: "State or territory",
    choose: "Choose a state or territory",
    postal: "Postcode",
    postalHint: "2000",
    regions: ["Australian Capital Territory", "New South Wales", "Northern Territory", "Queensland", "South Australia", "Tasmania", "Victoria", "Western Australia"],
  },
  {
    value: "CA",
    label: "Canada",
    region: "Province or territory",
    choose: "Choose a province or territory",
    postal: "Postal code",
    postalHint: "K1A 0B1",
    regions: ["Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Yukon"],
  },
  {
    value: "DE",
    label: "Germany",
    region: "Bundesland",
    choose: "Choose a Bundesland",
    postal: "PLZ",
    postalHint: "10115",
    regions: ["Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen", "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz", "Saarland", "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen"],
  },
  {
    value: "US",
    label: "United States",
    region: "State",
    choose: "Choose a state",
    postal: "ZIP code",
    postalHint: "94103",
    regions: [
      "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia",
      "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
      "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
      "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
      "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
    ],
  },
]

const COUNTRY_ITEMS = COUNTRIES.map((c) => ({ value: c.value, label: c.label }))

export default function SelectDependentExample() {
  const [countryCode, setCountryCode] = React.useState<string | null>(null)
  const [region, setRegion] = React.useState<string | null>(null)
  const country = COUNTRIES.find((c) => c.value === countryCode)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Shipping address</CardTitle>
        <CardDescription>We ship to these four countries for now.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="select-dep-country">Country</FieldLabel>
            <Select
              name="country"
              items={COUNTRY_ITEMS}
              value={countryCode}
              onValueChange={(v) => {
                setCountryCode(v)
                // The old region belongs to the old country.
                const next = COUNTRIES.find((c) => c.value === v)
                if (!next || !region || !next.regions.includes(region)) setRegion(null)
              }}
            >
              <SelectTrigger id="select-dep-country" className="w-full">
                <SelectValue placeholder="Choose a country" />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
            <Field data-disabled={!country || undefined}>
              <FieldLabel htmlFor="select-dep-region">{country?.region ?? "State or region"}</FieldLabel>
              <Select name="region" disabled={!country} value={region} onValueChange={setRegion}>
                <SelectTrigger id="select-dep-region" className="w-full">
                  <SelectValue placeholder={country?.choose ?? "Choose a country first"} />
                </SelectTrigger>
                <SelectContent>
                  {(country?.regions ?? []).map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="select-dep-postal">{country?.postal ?? "Postal code"}</FieldLabel>
              <Input id="select-dep-postal" name="postal" autoComplete="postal-code" placeholder={country?.postalHint ?? ""} />
            </Field>
          </div>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
