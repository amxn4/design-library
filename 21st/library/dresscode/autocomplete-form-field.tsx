"use client"

// A city field in a registration form. It's uncontrolled: name="city" on the Autocomplete puts the text in the
// form's data like any input, and the submit handler reads it with FormData. Suggestions help people write the
// city the same way ("Lisbon, Portugal"), but any town can be typed: the field is required, not restricted, and
// a city that isn't in the list is accepted and said so. A failed submit marks the field aria-invalid, links the
// error to it and puts focus back in it.
import * as React from "react"
import { MapPinIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroupAddon } from "@/components/ui/input-group"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteHighlight,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@/components/ui/autocomplete"

const CITIES = [
  "Amsterdam, Netherlands",
  "Athens, Greece",
  "Austin, United States",
  "Barcelona, Spain",
  "Berlin, Germany",
  "Bogotá, Colombia",
  "Boston, United States",
  "Buenos Aires, Argentina",
  "Cape Town, South Africa",
  "Copenhagen, Denmark",
  "Dublin, Ireland",
  "Edinburgh, United Kingdom",
  "Kraków, Poland",
  "Lagos, Nigeria",
  "Lisbon, Portugal",
  "London, United Kingdom",
  "Lyon, France",
  "Madrid, Spain",
  "Melbourne, Australia",
  "Mexico City, Mexico",
  "Montréal, Canada",
  "Nairobi, Kenya",
  "Oslo, Norway",
  "Paris, France",
  "Porto, Portugal",
  "Prague, Czechia",
  "São Paulo, Brazil",
  "Seoul, South Korea",
  "Singapore, Singapore",
  "Stockholm, Sweden",
  "Tallinn, Estonia",
  "Tokyo, Japan",
  "Toronto, Canada",
  "Vienna, Austria",
  "Zürich, Switzerland",
]

type Sent = { name: string; city: string; listed: boolean }

export default function AutocompleteFormFieldExample() {
  const [error, setError] = React.useState<string | null>(null)
  const [sent, setSent] = React.useState<Sent | null>(null)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get("name") ?? "").trim()
    const city = String(data.get("city") ?? "").trim()
    if (city.length < 2) {
      setError(city ? "That's a bit short for a city. Type its full name." : "Tell us where you'll travel from.")
      setSent(null)
      document.getElementById("form-field-city")?.focus()
      return
    }
    setError(null)
    setSent({ name, city, listed: CITIES.some((c) => c.toLowerCase() === city.toLowerCase()) })
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Register for Frontend Fieldtrip</CardTitle>
        <CardDescription>A one-day meetup in Porto, 14 March. We use your city to plan travel grants.</CardDescription>
      </CardHeader>
      <form noValidate onSubmit={submit}>
        <CardContent>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="form-field-name">Name</FieldLabel>
              <Input id="form-field-name" name="name" placeholder="Ada Lin" autoComplete="name" />
            </Field>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="form-field-city">Travelling from</FieldLabel>
              <Autocomplete name="city" required items={CITIES} limit={8} onValueChange={() => {
                  if (error) setError(null)
                }}>
                <AutocompleteInput
                  id="form-field-city"
                  placeholder="City"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "form-field-city-error" : "form-field-city-hint"}
                  className="w-full"
                >
                  <InputGroupAddon>
                    <MapPinIcon aria-hidden="true" />
                  </InputGroupAddon>
                </AutocompleteInput>
                <AutocompleteContent>
                  <AutocompleteList>
                    {(city: string) => (
                      <AutocompleteItem key={city} value={city}>
                        <AutocompleteHighlight text={city} className="truncate" />
                      </AutocompleteItem>
                    )}
                  </AutocompleteList>
                </AutocompleteContent>
              </Autocomplete>
              {error ? (
                <FieldError id="form-field-city-error">{error}</FieldError>
              ) : (
                <FieldDescription id="form-field-city-hint">Pick a suggestion or type any town; both are fine.</FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-4 flex-col items-stretch gap-3">
          <Button type="submit" className="self-end">
            Register
          </Button>
          <div role="status" aria-live="polite" className={sent ? "space-y-1.5 text-sm" : "sr-only"}>
            {sent ? (
              <>
                <p className="text-muted-foreground">
                  {sent.listed ? "Registered. The form sent:" : `Registered. “${sent.city}” isn't in our list, so we kept it as you typed it. The form sent:`}
                </p>
                <code className="block rounded-md bg-muted px-2.5 py-2 text-xs break-words">{JSON.stringify({ name: sent.name, city: sent.city })}</code>
              </>
            ) : null}
          </div>
        </CardFooter>
      </form>
    </Card>
  )
}
