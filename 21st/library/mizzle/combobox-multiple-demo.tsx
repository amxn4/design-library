"use client"

import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
} from "@/components/mizzle/forms/combobox"
import { Field, FieldLabel } from "@/components/mizzle/forms/field"

const LABELS = [
  "Accessibility",
  "Bug",
  "Design",
  "Documentation",
  "Duplicate",
  "Enhancement",
  "Good first issue",
  "Help wanted",
  "Performance",
  "Question",
  "Regression",
  "Security",
]

export default function ComboboxMultipleDemo() {
  return (
    <Field className="w-[320px]">
      <FieldLabel>Labels</FieldLabel>
      <Combobox multiple items={LABELS} defaultValue={["Bug", "Accessibility"]}>
        <ComboboxChips placeholder="Add labels" />
        <ComboboxContent>
          <ComboboxEmpty>No results</ComboboxEmpty>
          <ComboboxList>
            {(label: string) => (
              <ComboboxItem key={label} value={label}>
                {label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}
