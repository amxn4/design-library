"use client"

// Filing an expense under a category, or a new one. While the typed text matches no category exactly, a
// "Create" item joins the end of the list; choosing it adds the category and selects it. The new
// categories stay in the list (in a real app, save them to the server too).
import * as React from "react"
import { Plus } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

type Category = { value: string; label: string; create?: true }

const START: Category[] = ["Equipment", "Meals", "Office supplies", "Software", "Travel", "Training"].map((label) => ({
  value: label.toLowerCase(),
  label,
}))

export default function ComboboxCreatableExample() {
  const [categories, setCategories] = React.useState(START)
  const [category, setCategory] = React.useState<Category | null>(null)
  const [query, setQuery] = React.useState("")
  const [added, setAdded] = React.useState<string | null>(null)

  const typed = query.trim()
  const exact = categories.some((c) => c.label.toLowerCase() === typed.toLowerCase())
  const items: Category[] = typed && !exact ? [...categories, { value: `create:${typed}`, label: typed, create: true }] : categories

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Fieldhouse Coworking, Kings Cross</CardTitle>
        <CardDescription>£420.00 · Card ending 4417 · Paid on the 1st</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="combobox-creatable-category">Category</FieldLabel>
          <Combobox
            items={items}
            autoHighlight
            value={category}
            onInputValueChange={setQuery}
            onValueChange={(v) => {
              if (v?.create) {
                const made = { value: v.label.toLowerCase(), label: v.label }
                setCategories((prev) => [...prev, made].sort((a, b) => a.label.localeCompare(b.label)))
                setCategory(made)
                setAdded(made.label)
              } else {
                setCategory(v)
                setAdded(null)
              }
            }}
            isItemEqualToValue={(a: Category, b: Category) => a.value === b.value}
          >
            <ComboboxInput id="combobox-creatable-category" aria-describedby="combobox-creatable-hint" placeholder="Find or create a category" className="w-full" />
            <ComboboxContent>
              <ComboboxList>
                {(c: Category) =>
                  c.create ? (
                    <ComboboxItem key={c.value} value={c}>
                      <Plus aria-hidden className="text-muted-foreground" />
                      Create “{c.label}”
                    </ComboboxItem>
                  ) : (
                    <ComboboxItem key={c.value} value={c}>
                      {c.label}
                    </ComboboxItem>
                  )
                }
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FieldDescription id="combobox-creatable-hint" role="status" aria-live="polite">
            {added ? `Created “${added}” and filed the expense under it.` : "Type a name that isn't in the list to create it."}
          </FieldDescription>
        </Field>
      </CardContent>
    </Card>
  )
}
