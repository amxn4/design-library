"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

// The copy: change text here, not in the markup.
const COPY = {
  placeholder: "Select a palette",
  label: "Palette",
  empty: "No palettes found.",
} as const

const PALETTES = [
  "Warmth",
  "Vesper",
  "Graphite",
  "Olive",
  "Taupe",
  "Mist",
  "Mauve",
] as const

/** A searchable palette picker: type to filter, choose to keep the value. */
export default function ComboboxBasic() {
  return (
    <Combobox items={PALETTES}>
      <ComboboxInput placeholder={COPY.placeholder} aria-label={COPY.label} />
      <ComboboxContent>
        <ComboboxEmpty>{COPY.empty}</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
