"use client"

// The "From" and "To" fields of a flight search, with airports grouped by country. The items are groups
// ({ country, items }), rendered with AutocompleteGroup, a label and AutocompleteCollection; empty groups
// disappear as you type. A custom filter, built from useAutocompleteFilter, matches the city, the airport's
// name or its three-letter code, so "lis", "heathrow" and "nrt" all work, accents or not ("sao" finds São Paulo).
// A place that isn't an airport here can still be typed: the search takes the text as it is.
import * as React from "react"
import { ArrowLeftRightIcon, PlaneLandingIcon, PlaneTakeoffIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { InputGroupAddon } from "@/components/ui/input-group"
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteHighlight,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  useAutocompleteFilter,
} from "@/components/ui/autocomplete"

type Airport = { code: string; city: string; name: string }
type Country = { country: string; items: Airport[] }

const AIRPORTS: Country[] = [
  {
    country: "Portugal",
    items: [
      { code: "LIS", city: "Lisbon", name: "Humberto Delgado Airport" },
      { code: "OPO", city: "Porto", name: "Francisco Sá Carneiro Airport" },
      { code: "FAO", city: "Faro", name: "Faro Airport" },
    ],
  },
  {
    country: "Spain",
    items: [
      { code: "MAD", city: "Madrid", name: "Adolfo Suárez Madrid–Barajas" },
      { code: "BCN", city: "Barcelona", name: "Josep Tarradellas Barcelona–El Prat" },
      { code: "AGP", city: "Málaga", name: "Málaga–Costa del Sol" },
    ],
  },
  {
    country: "United Kingdom",
    items: [
      { code: "LHR", city: "London", name: "Heathrow" },
      { code: "LGW", city: "London", name: "Gatwick" },
      { code: "MAN", city: "Manchester", name: "Manchester Airport" },
      { code: "EDI", city: "Edinburgh", name: "Edinburgh Airport" },
    ],
  },
  {
    country: "United States",
    items: [
      { code: "JFK", city: "New York", name: "John F. Kennedy International" },
      { code: "EWR", city: "Newark", name: "Newark Liberty International" },
      { code: "SFO", city: "San Francisco", name: "San Francisco International" },
      { code: "BOS", city: "Boston", name: "Logan International" },
      { code: "MIA", city: "Miami", name: "Miami International" },
    ],
  },
  {
    country: "Brazil",
    items: [
      { code: "GRU", city: "São Paulo", name: "Guarulhos International" },
      { code: "GIG", city: "Rio de Janeiro", name: "Galeão International" },
    ],
  },
  {
    country: "Japan",
    items: [
      { code: "NRT", city: "Tokyo", name: "Narita International" },
      { code: "HND", city: "Tokyo", name: "Haneda" },
      { code: "KIX", city: "Osaka", name: "Kansai International" },
    ],
  },
]

const label = (a: Airport) => `${a.city} (${a.code})`

function AirportField({ id, label: fieldLabel, icon, value, onValueChange }: {
  id: string
  label: string
  icon: React.ReactNode
  value: string
  onValueChange: (value: string) => void
}) {
  const { contains, startsWith } = useAutocompleteFilter()
  const query = value.trim()
  return (
    <Field className="min-w-0">
      <FieldLabel htmlFor={id}>{fieldLabel}</FieldLabel>
      <Autocomplete
        items={AIRPORTS}
        value={value}
        onValueChange={onValueChange}
        itemToStringValue={label}
        filter={(a: Airport, q: string) => contains(a.city, q) || contains(a.name, q) || startsWith(a.code, q) || contains(label(a), q)}
      >
        <AutocompleteInput id={id} placeholder="City, airport or code" showClear className="w-full">
          <InputGroupAddon>{icon}</InputGroupAddon>
        </AutocompleteInput>
        <AutocompleteContent>
          <AutocompleteEmpty>{query ? `No airport matches “${query}”. You can still search for it.` : null}</AutocompleteEmpty>
          <AutocompleteList>
            {(group: Country) => (
              <AutocompleteGroup key={group.country} items={group.items} className="not-first:mt-1">
                <AutocompleteGroupLabel>{group.country}</AutocompleteGroupLabel>
                <AutocompleteCollection>
                  {(a: Airport) => (
                    <AutocompleteItem key={a.code} value={a}>
                      <span className="grid min-w-0 flex-1">
                        <AutocompleteHighlight text={a.city} query={query} className="truncate" />
                        <AutocompleteHighlight text={a.name} query={query} className="truncate text-xs text-muted-foreground" />
                      </span>
                      <span className="shrink-0 rounded-sm bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">{a.code}</span>
                    </AutocompleteItem>
                  )}
                </AutocompleteCollection>
              </AutocompleteGroup>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  )
}

export default function AutocompleteGroupedExample() {
  const [from, setFrom] = React.useState("Lisbon (LIS)")
  const [to, setTo] = React.useState("")
  const [searched, setSearched] = React.useState<string | null>(null)

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>Search flights</CardTitle>
        <CardDescription>One way, 1 adult, economy.</CardDescription>
      </CardHeader>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSearched(from.trim() && to.trim() ? `Flights from ${from.trim()} to ${to.trim()}` : "Fill in both places to search.")
        }}
      >
        <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <AirportField id="grouped-from" label="From" icon={<PlaneTakeoffIcon aria-hidden="true" />} value={from} onValueChange={setFrom} />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Swap from and to"
              className="self-end sm:self-auto"
              onClick={() => {
                setFrom(to)
                setTo(from)
              }}
            >
              <ArrowLeftRightIcon />
            </Button>
            <AirportField id="grouped-to" label="To" icon={<PlaneLandingIcon aria-hidden="true" />} value={to} onValueChange={setTo} />
          </div>
        </CardContent>
        <CardFooter className="mt-4 flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
            {searched ?? "Try “lon”, “nrt” or “sao”."}
          </p>
          <Button type="submit" className="shrink-0">
            Search flights
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
