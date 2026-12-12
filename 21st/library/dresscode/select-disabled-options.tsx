"use client"

// Choosing where a database runs. Some regions and sizes are disabled, and each says why next to its name,
// so nobody wonders whether the menu is broken. The arrow keys still reach them (as aria-disabled options),
// so screen reader users hear the reason too, but they can't be picked. The currency select is disabled as a
// whole, with the reason in its hint.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const REGIONS = [
  { value: "us-east", label: "US East (Virginia)" },
  { value: "us-west", label: "US West (Oregon)" },
  { value: "eu-central", label: "EU Central (Frankfurt)" },
  { value: "eu-north", label: "EU North (Stockholm)", reason: "At capacity" },
  { value: "ap-southeast", label: "Asia Pacific (Singapore)" },
  { value: "ap-northeast", label: "Asia Pacific (Tokyo)", reason: "Business plan" },
  { value: "sa-east", label: "South America (São Paulo)", reason: "Coming soon" },
]

const SIZES = [
  { value: "s", label: "Small · 2 GB RAM, $15/mo" },
  { value: "m", label: "Medium · 8 GB RAM, $60/mo" },
  { value: "l", label: "Large · 32 GB RAM, $240/mo", reason: "Business plan" },
]

export default function SelectDisabledOptionsExample() {
  const [region, setRegion] = React.useState<string | null>("eu-central")
  const [size, setSize] = React.useState<string | null>("s")

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>New database</CardTitle>
        <CardDescription>Postgres 17 for orders-prod. You&apos;re on the Team plan.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="select-disabled-region">Region</FieldLabel>
            <Select items={REGIONS} value={region} onValueChange={setRegion}>
              <SelectTrigger id="select-disabled-region" className="w-full">
                <SelectValue placeholder="Pick a region" />
              </SelectTrigger>
              <SelectContent>
                {REGIONS.map((r) => (
                  <SelectItem key={r.value} value={r.value} disabled={Boolean(r.reason)}>
                    {r.label}
                    {r.reason ? <span className="ml-auto pl-3 text-xs text-muted-foreground">{r.reason}</span> : null}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="select-disabled-size">Size</FieldLabel>
            <Select items={SIZES} value={size} onValueChange={setSize}>
              <SelectTrigger id="select-disabled-size" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SIZES.map((s) => (
                  <SelectItem key={s.value} value={s.value} disabled={Boolean(s.reason)}>
                    {s.label}
                    {s.reason ? <span className="ml-auto pl-3 text-xs text-muted-foreground">{s.reason}</span> : null}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field data-disabled>
            <FieldLabel htmlFor="select-disabled-currency">Billing currency</FieldLabel>
            <Select disabled defaultValue="eur" items={{ eur: "Euro (EUR)", usd: "US dollar (USD)" }}>
              <SelectTrigger id="select-disabled-currency" aria-describedby="select-disabled-currency-hint" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="eur">Euro (EUR)</SelectItem>
                <SelectItem value="usd">US dollar (USD)</SelectItem>
              </SelectContent>
            </Select>
            <FieldDescription id="select-disabled-currency-hint">Set by your workspace&apos;s first invoice. Ask an owner to change it.</FieldDescription>
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end">
        <Button disabled={!region || !size}>Create database</Button>
      </CardFooter>
    </Card>
  )
}
