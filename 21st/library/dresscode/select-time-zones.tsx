"use client"

// The time zone setting on a profile page. Options sit in SelectGroups with a SelectLabel per region and a
// SelectSeparator between them; the items prop on Select maps each value to its label, so the trigger shows
// "Central European Time" and not "Europe/Berlin". The label and hint are tied to the trigger by id.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select"

const REGIONS = [
  {
    region: "Americas",
    zones: [
      { value: "America/Los_Angeles", label: "Pacific Time", city: "Los Angeles", offset: "UTC−08:00" },
      { value: "America/Denver", label: "Mountain Time", city: "Denver", offset: "UTC−07:00" },
      { value: "America/Chicago", label: "Central Time", city: "Chicago", offset: "UTC−06:00" },
      { value: "America/New_York", label: "Eastern Time", city: "New York", offset: "UTC−05:00" },
      { value: "America/Sao_Paulo", label: "Brasília Time", city: "São Paulo", offset: "UTC−03:00" },
    ],
  },
  {
    region: "Europe and Africa",
    zones: [
      { value: "Europe/London", label: "Greenwich Mean Time", city: "London", offset: "UTC+00:00" },
      { value: "Europe/Berlin", label: "Central European Time", city: "Berlin", offset: "UTC+01:00" },
      { value: "Africa/Johannesburg", label: "South Africa Time", city: "Johannesburg", offset: "UTC+02:00" },
      { value: "Africa/Nairobi", label: "East Africa Time", city: "Nairobi", offset: "UTC+03:00" },
    ],
  },
  {
    region: "Asia and Pacific",
    zones: [
      { value: "Asia/Kolkata", label: "India Time", city: "Mumbai", offset: "UTC+05:30" },
      { value: "Asia/Singapore", label: "Singapore Time", city: "Singapore", offset: "UTC+08:00" },
      { value: "Asia/Tokyo", label: "Japan Time", city: "Tokyo", offset: "UTC+09:00" },
      { value: "Australia/Sydney", label: "Australian Eastern Time", city: "Sydney", offset: "UTC+10:00" },
    ],
  },
]

/** value -> what the trigger shows */
const ITEMS = REGIONS.flatMap((r) => r.zones.map((z) => ({ value: z.value, label: `${z.label} (${z.city})` })))

export default function SelectTimeZonesExample() {
  const [zone, setZone] = React.useState<string | null>("Europe/Berlin")
  const [saved, setSaved] = React.useState("Europe/Berlin")

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Time and date</CardTitle>
        <CardDescription>How times look across your workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="select-tz-zone">Time zone</FieldLabel>
          <Select items={ITEMS} value={zone} onValueChange={setZone}>
            <SelectTrigger id="select-tz-zone" aria-describedby="select-tz-hint" className="w-full">
              <SelectValue placeholder="Pick a time zone" />
            </SelectTrigger>
            <SelectContent>
              {REGIONS.map((r, i) => (
                <React.Fragment key={r.region}>
                  {i > 0 ? <SelectSeparator /> : null}
                  <SelectGroup>
                    <SelectLabel>{r.region}</SelectLabel>
                    {r.zones.map((z) => (
                      <SelectItem key={z.value} value={z.value}>
                        {z.label} ({z.city})
                        <span className="ml-auto pl-3 text-xs text-muted-foreground tabular-nums">{z.offset}</span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </React.Fragment>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription id="select-tz-hint">Meeting times, reminders and due dates use this zone.</FieldDescription>
        </Field>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {zone === saved ? "Saved" : "Unsaved change"}
        </p>
        <Button disabled={!zone || zone === saved} onClick={() => zone && setSaved(zone)}>
          Save
        </Button>
      </CardFooter>
    </Card>
  )
}
