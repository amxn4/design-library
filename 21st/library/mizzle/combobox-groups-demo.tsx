"use client"

import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/mizzle/forms/combobox"
import { Field, FieldLabel } from "@/components/mizzle/forms/field"

type Zone = { value: string; label: string; offset: string }
type Region = { value: string; items: Zone[] }

function zone(label: string, offset: string): Zone {
  return { value: label, label, offset }
}

const REGIONS: Region[] = [
  {
    value: "Africa",
    items: [
      zone("Africa/Cairo", "UTC+2"),
      zone("Africa/Johannesburg", "UTC+2"),
      zone("Africa/Kigali", "UTC+2"),
      zone("Africa/Lagos", "UTC+1"),
      zone("Africa/Nairobi", "UTC+3"),
    ],
  },
  {
    value: "America",
    items: [
      zone("America/Anchorage", "UTC−9"),
      zone("America/Chicago", "UTC−6"),
      zone("America/Denver", "UTC−7"),
      zone("America/Los_Angeles", "UTC−8"),
      zone("America/Mexico_City", "UTC−6"),
      zone("America/New_York", "UTC−5"),
      zone("America/Sao_Paulo", "UTC−3"),
      zone("America/Toronto", "UTC−5"),
    ],
  },
  {
    value: "Asia",
    items: [
      zone("Asia/Dubai", "UTC+4"),
      zone("Asia/Kolkata", "UTC+5:30"),
      zone("Asia/Shanghai", "UTC+8"),
      zone("Asia/Singapore", "UTC+8"),
      zone("Asia/Tokyo", "UTC+9"),
    ],
  },
  {
    value: "Europe",
    items: [
      zone("Europe/Amsterdam", "UTC+1"),
      zone("Europe/Berlin", "UTC+1"),
      zone("Europe/Lisbon", "UTC+0"),
      zone("Europe/London", "UTC+0"),
      zone("Europe/Madrid", "UTC+1"),
      zone("Europe/Paris", "UTC+1"),
    ],
  },
  {
    value: "Pacific",
    items: [
      zone("Pacific/Auckland", "UTC+13"),
      zone("Pacific/Honolulu", "UTC−10"),
    ],
  },
]

export default function ComboboxGroupsDemo() {
  return (
    <Field className="w-[320px]">
      <FieldLabel>Time zone</FieldLabel>
      <Combobox items={REGIONS}>
        <ComboboxInput
          placeholder="Search time zones"
          startAddon={
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle cx="7" cy="7" r="4.25" />
              <path d="M10.25 10.25l3.25 3.25" />
            </svg>
          }
        />
        <ComboboxContent>
          <ComboboxEmpty>No time zones found</ComboboxEmpty>
          <ComboboxList>
            {(region: Region) => (
              <ComboboxGroup key={region.value} items={region.items}>
                <ComboboxGroupLabel>{region.value}</ComboboxGroupLabel>
                <ComboboxCollection>
                  {(item: Zone) => (
                    <ComboboxItem key={item.value} value={item}>
                      {item.label}
                      <span className="ml-2 text-muted-foreground tabular-nums">
                        {item.offset}
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}
