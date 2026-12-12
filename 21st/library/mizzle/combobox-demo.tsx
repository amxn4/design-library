"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/mizzle/forms/combobox"
import { Field, FieldLabel } from "@/components/mizzle/forms/field"

const CITIES = [
  "Amsterdam",
  "Berlin",
  "Cairo",
  "Dublin",
  "Kigali",
  "Lagos",
  "Lisbon",
  "London",
  "Madrid",
  "Mexico City",
  "Nairobi",
  "New York",
  "Paris",
  "São Paulo",
  "Tokyo",
  "Toronto",
]

export default function ComboboxDemo() {
  return (
    <Field className="w-[260px]">
      <FieldLabel>City</FieldLabel>
      <Combobox items={CITIES}>
        <ComboboxInput placeholder="Search cities" />
        <ComboboxContent>
          <ComboboxEmpty>No results</ComboboxEmpty>
          <ComboboxList>
            {(city: string) => (
              <ComboboxItem key={city} value={city}>
                {city}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}
