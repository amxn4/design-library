"use client"

// A shop's search box. The suggestions are products whose names contain what's typed, each with its photo and
// the matching letters in bold (AutocompleteHighlight). It is a real search form: Enter with no suggestion
// highlighted searches the words as typed, so "linen" or "gift for dad" work even when nothing is suggested,
// and picking a suggestion fills it in and searches at once (submitOnItemClick). The form reads the text by name.
import * as React from "react"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { InputGroupAddon } from "@/components/ui/input-group"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteHighlight,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  useAutocompleteFilter,
} from "@/components/ui/autocomplete"

type Product = { id: string; name: string; category: string; price: number; image: string }

const photo = (name: string) => `https://dresscodeui.com/ecommerce/${name}.webp`

const PRODUCTS: Product[] = [
  { id: "p01", name: "Moss merino crew sweater", category: "Knitwear", price: 128, image: photo("sweater-moss") },
  { id: "p02", name: "Oat cable-knit sweater", category: "Knitwear", price: 142, image: photo("sweater-oat") },
  { id: "p03", name: "Wool wide-leg trousers", category: "Trousers", price: 118, image: photo("pant-grey") },
  { id: "p04", name: "Organic cotton tee", category: "Tops", price: 38, image: photo("tee-white") },
  { id: "p05", name: "Cast iron kettle", category: "Kitchen", price: 86, image: photo("kettle-black") },
  { id: "p06", name: "Clay enamel skillet", category: "Kitchen", price: 74, image: photo("skillet-clay") },
  { id: "p07", name: "Sage stoneware dinner plates", category: "Tableware", price: 64, image: photo("plates-sage") },
  { id: "p08", name: "Oat stoneware bowls", category: "Tableware", price: 52, image: photo("bowls-oat") },
  { id: "p09", name: "Sage linen napkins", category: "Table linen", price: 32, image: photo("napkins-sage") },
  { id: "p10", name: "Oak serving board", category: "Kitchen", price: 58, image: photo("board-oak") },
  { id: "p11", name: "Beeswax pillar candle", category: "Home", price: 24, image: photo("candle") },
  { id: "p12", name: "Olive oil hand soap", category: "Bath", price: 16, image: photo("soap") },
]

const price = (n: number) => `$${n}`

export default function AutocompleteSearchSuggestionsExample() {
  const { contains } = useAutocompleteFilter()
  const [value, setValue] = React.useState("")
  const [searched, setSearched] = React.useState<string | null>(null)

  const results = searched ? PRODUCTS.filter((p) => contains(p.name, searched) || contains(p.category, searched)) : []

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim()
    setSearched(q || null)
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <form role="search" onSubmit={search} className="flex gap-2">
        <Autocomplete
          name="q"
          items={PRODUCTS}
          value={value}
          onValueChange={setValue}
          itemToStringValue={(p: Product) => p.name}
          limit={6}
          submitOnItemClick
        >
          <AutocompleteInput id="search-suggestions-q" aria-label="Search the shop" placeholder="Search sweaters, kettles, plates…" showClear className="min-w-0 flex-1">
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
          </AutocompleteInput>
          <AutocompleteContent>
            <AutocompleteEmpty>{value.trim() ? `No suggestions. Press Enter to search for “${value.trim()}”.` : null}</AutocompleteEmpty>
            <AutocompleteList>
              {(p: Product) => (
                <AutocompleteItem key={p.id} value={p} className="gap-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element -- any image tag works here */}
                  <img src={p.image} alt="" width={32} height={32} className="size-8 shrink-0 rounded-md bg-muted object-cover" />
                  <span className="grid min-w-0 flex-1">
                    <AutocompleteHighlight text={p.name} className="truncate" />
                    <span className="truncate text-xs text-muted-foreground">{p.category}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{price(p.price)}</span>
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
        <Button type="submit">Search</Button>
      </form>

      <section aria-label="Search results" className="rounded-lg border p-3 sm:p-4">
        <p role="status" aria-live="polite" className="text-sm font-medium">
          {searched === null
            ? "Try “sage”, “stoneware” or “wool”"
            : `${results.length} ${results.length === 1 ? "result" : "results"} for “${searched}”`}
        </p>
        {searched !== null && results.length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">Nothing in the shop matches yet. Check the spelling or try a broader word.</p>
        ) : null}
        {results.length ? (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {results.slice(0, 4).map((p) => (
              <li key={p.id} className="min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element -- any image tag works here */}
                <img src={p.image} alt="" width={160} height={160} className="aspect-square w-full rounded-md bg-muted object-cover" />
                <p className="mt-1.5 truncate text-sm">{p.name}</p>
                <p className="text-xs text-muted-foreground tabular-nums">{price(p.price)}</p>
              </li>
            ))}
          </ul>
        ) : null}
        {results.length > 4 ? <p className="mt-2 text-xs text-muted-foreground">and {results.length - 4} more</p> : null}
      </section>
    </div>
  )
}
