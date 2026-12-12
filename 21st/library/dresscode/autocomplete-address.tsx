"use client"

// A shipping address form whose street field looks addresses up as you type. The lookup waits until typing
// pauses (250 ms) and has three characters to go on, then asks the address API (simulated here, with a delay);
// answers to older lookups are dropped. filter={null} shows exactly what the API returned, AutocompleteStatus
// says "Searching…" (and the count, for screen readers), and picking an address fills city, state and ZIP.
// An address the API doesn't know can still be typed by hand: the field keeps whatever is in it.
import * as React from "react"
import { MapPinIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroupAddon } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteHighlight,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/ui/autocomplete"

type Address = { id: string; street: string; city: string; state: string; zip: string }

const ADDRESSES: Address[] = [
  { id: "a01", street: "1452 Larkin Street", city: "San Francisco", state: "CA", zip: "94109" },
  { id: "a02", street: "1600 Larkin Street", city: "San Francisco", state: "CA", zip: "94109" },
  { id: "a03", street: "214 Main Street", city: "Northampton", state: "MA", zip: "01060" },
  { id: "a04", street: "2140 Main Street", city: "Santa Monica", state: "CA", zip: "90405" },
  { id: "a05", street: "88 Main Street", city: "Brooklyn", state: "NY", zip: "11201" },
  { id: "a06", street: "3120 SE Division Street", city: "Portland", state: "OR", zip: "97202" },
  { id: "a07", street: "3128 SE Division Street", city: "Portland", state: "OR", zip: "97202" },
  { id: "a08", street: "415 Congress Avenue", city: "Austin", state: "TX", zip: "78701" },
  { id: "a09", street: "1001 S Congress Avenue", city: "Austin", state: "TX", zip: "78704" },
  { id: "a10", street: "2200 Larimer Street", city: "Denver", state: "CO", zip: "80205" },
  { id: "a11", street: "1550 Wynkoop Street", city: "Denver", state: "CO", zip: "80202" },
  { id: "a12", street: "900 N Michigan Avenue", city: "Chicago", state: "IL", zip: "60611" },
  { id: "a13", street: "2415 N Milwaukee Avenue", city: "Chicago", state: "IL", zip: "60647" },
  { id: "a14", street: "1201 Pike Street", city: "Seattle", state: "WA", zip: "98101" },
  { id: "a15", street: "4520 University Way NE", city: "Seattle", state: "WA", zip: "98105" },
  { id: "a16", street: "310 Peachtree Street NE", city: "Atlanta", state: "GA", zip: "30308" },
  { id: "a17", street: "1650 Washington Avenue", city: "Miami Beach", state: "FL", zip: "33139" },
  { id: "a18", street: "52 Elm Street", city: "Burlington", state: "VT", zip: "05401" },
  { id: "a19", street: "3401 Walnut Street", city: "Philadelphia", state: "PA", zip: "19104" },
  { id: "a20", street: "1820 Walnut Street", city: "Boulder", state: "CO", zip: "80302" },
]

const words = (text: string) => text.toLowerCase().split(/[\s,]+/).filter(Boolean)

/** Stands in for GET /api/addresses?q=… : every typed word must appear, streets that start with it first. */
function lookUpAddresses(q: string): Promise<Address[]> {
  const typed = words(q)
  const found = ADDRESSES.filter((a) => {
    const text = `${a.street} ${a.city} ${a.state} ${a.zip}`.toLowerCase()
    return typed.every((w) => text.includes(w))
  }).sort((a, b) => Number(!a.street.toLowerCase().startsWith(typed[0])) - Number(!b.street.toLowerCase().startsWith(typed[0])))
  return new Promise((resolve) => window.setTimeout(() => resolve(found.slice(0, 5)), 450 + ((q.length * 53) % 300)))
}

export default function AutocompleteAddressExample() {
  const [street, setStreet] = React.useState("")
  const [results, setResults] = React.useState<Address[]>([])
  const [searching, setSearching] = React.useState(false)
  const [searched, setSearched] = React.useState("")
  const [city, setCity] = React.useState("")
  const [state, setState] = React.useState("")
  const [zip, setZip] = React.useState("")
  const [filled, setFilled] = React.useState<Address | null>(null)
  const [saved, setSaved] = React.useState<string | null>(null)
  const timer = React.useRef<number | undefined>(undefined)
  const latest = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  function lookUp(q: string) {
    window.clearTimeout(timer.current)
    const ticket = ++latest.current
    if (q.trim().length < 3) {
      setResults([])
      setSearching(false)
      setSearched("")
      return
    }
    setSearching(true)
    // Wait for a pause in typing, then ask; only the newest lookup may change the list.
    timer.current = window.setTimeout(() => {
      lookUpAddresses(q).then((found) => {
        if (ticket !== latest.current) return
        setResults(found)
        setSearched(q.trim())
        setSearching(false)
      })
    }, 250)
  }

  function fill(a: Address) {
    setCity(a.city)
    setState(a.state)
    setZip(a.zip)
    setFilled(a)
    setSaved(null)
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const line2 = String(data.get("line2") ?? "").trim()
    setSaved([street.trim(), line2, `${city.trim()}, ${state.trim()} ${zip.trim()}`].filter(Boolean).join(", "))
  }

  const status = searching ? "Searching…" : searched ? `${results.length} ${results.length === 1 ? "address" : "addresses"} found` : ""

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Shipping address</CardTitle>
        <CardDescription>Start with the street; pick a match to fill in the rest.</CardDescription>
      </CardHeader>
      <form onSubmit={save}>
        <CardContent>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="address-street">Street address</FieldLabel>
              <Autocomplete
                name="street"
                items={results}
                filter={null}
                value={street}
                onValueChange={(next, details) => {
                  setStreet(next)
                  if (details.reason === "input-change") lookUp(next)
                  else if (details.reason !== "item-press") lookUp("")
                }}
                itemToStringValue={(a: Address) => a.street}
              >
                <AutocompleteInput id="address-street" placeholder="1452 Larkin Street" autoComplete="off" className="w-full">
                  <InputGroupAddon>
                    <MapPinIcon aria-hidden="true" />
                  </InputGroupAddon>
                  {searching ? (
                    <InputGroupAddon align="inline-end">
                      <Spinner aria-hidden="true" role="presentation" />
                    </InputGroupAddon>
                  ) : null}
                </AutocompleteInput>
                <AutocompleteContent aria-busy={searching || undefined}>
                  <AutocompleteStatus className={searching && !results.length ? undefined : "sr-only"}>{status}</AutocompleteStatus>
                  <AutocompleteEmpty>{!searching && searched ? "No address found. Keep typing, or fill in the fields yourself." : null}</AutocompleteEmpty>
                  <AutocompleteList>
                    {(a: Address) => (
                      <AutocompleteItem key={a.id} value={a} onClick={() => fill(a)}>
                        <span className="grid min-w-0">
                          <AutocompleteHighlight text={a.street} query={searched} className="truncate" />
                          <span className="truncate text-xs text-muted-foreground">
                            {a.city}, {a.state} {a.zip}
                          </span>
                        </span>
                      </AutocompleteItem>
                    )}
                  </AutocompleteList>
                </AutocompleteContent>
              </Autocomplete>
            </Field>
            <Field>
              <FieldLabel htmlFor="address-line2">
                Apartment, suite <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Input id="address-line2" name="line2" placeholder="Apt 4B" autoComplete="address-line2" />
            </Field>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
              <Field className="col-span-2 sm:col-span-3">
                <FieldLabel htmlFor="address-city">City</FieldLabel>
                <Input id="address-city" name="city" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" />
              </Field>
              <Field className="sm:col-span-1">
                <FieldLabel htmlFor="address-state">State</FieldLabel>
                <Input id="address-state" name="state" value={state} onChange={(e) => setState(e.target.value)} autoComplete="address-level1" />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="address-zip">ZIP code</FieldLabel>
                <Input id="address-zip" name="zip" value={zip} onChange={(e) => setZip(e.target.value)} inputMode="numeric" autoComplete="postal-code" />
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-4 flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" aria-live="polite" className="min-w-0 text-sm text-muted-foreground">
            {saved ? `Saved: ${saved}` : filled ? `Filled in from ${filled.street}. Check it before saving.` : "Try “larkin”, “1001 s” or “main brooklyn”."}
          </p>
          <Button type="submit" className="shrink-0">
            Save address
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
