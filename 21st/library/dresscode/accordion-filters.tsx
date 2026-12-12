"use client"

// A shop's filter sidebar: each filter group is an accordion item, several can be open (multiple), and the
// first two start open. A trigger shows how many filters its group has on, Clear all resets them, and the
// result count is a polite live region, so a screen reader hears the new total after each change.
import * as React from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const CATEGORIES = [
  { id: "jackets", label: "Jackets", count: 24 },
  { id: "knitwear", label: "Knitwear", count: 31 },
  { id: "shirts", label: "Shirts", count: 42 },
  { id: "trousers", label: "Trousers", count: 18 },
]
const SIZES = ["XS", "S", "M", "L", "XL"]
const MAX = 300

export default function AccordionFiltersExample() {
  const [cats, setCats] = React.useState<string[]>(["knitwear"])
  const [price, setPrice] = React.useState<number[]>([40, 200])
  const [sizes, setSizes] = React.useState<string[]>([])

  const priceOn = price[0] > 0 || price[1] < MAX
  const active = cats.length + sizes.length + (priceOn ? 1 : 0)
  // A stand-in for the server's count of matching products.
  const base = cats.length ? CATEGORIES.filter((c) => cats.includes(c.id)).reduce((n, c) => n + c.count, 0) : 115
  const results = Math.max(0, Math.round(base * ((price[1] - price[0]) / MAX) * (sizes.length ? Math.min(1, 0.3 + sizes.length * 0.15) : 1)))

  return (
    <aside aria-label="Filters" className="w-full max-w-xs">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-base font-medium">Filters</h2>
        <Button
          variant="link"
          size="sm"
          className="h-auto px-0"
          disabled={active === 0}
          onClick={() => {
            setCats([])
            setPrice([0, MAX])
            setSizes([])
          }}
        >
          Clear all
        </Button>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {results} products
      </p>

      <Accordion multiple defaultValue={["category", "price"]} className="mt-2">
        <AccordionItem value="category">
          <AccordionTrigger className="items-center gap-2">
            <span className="flex-1">Category</span>
            {cats.length ? <Badge variant="secondary">{cats.length}</Badge> : null}
          </AccordionTrigger>
          <AccordionContent className="grid gap-2.5">
            {CATEGORIES.map((c) => (
              <div key={c.id} className="flex items-center gap-2">
                <Checkbox
                  id={`accordion-filters-${c.id}`}
                  checked={cats.includes(c.id)}
                  onCheckedChange={(on) => setCats((v) => (on ? [...v, c.id] : v.filter((x) => x !== c.id)))}
                />
                <Label htmlFor={`accordion-filters-${c.id}`} className="flex-1 font-normal">
                  {c.label}
                </Label>
                <span className="text-xs text-muted-foreground tabular-nums">{c.count}</span>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price">
          <AccordionTrigger className="items-center gap-2">
            <span className="flex-1">Price</span>
            {priceOn ? <Badge variant="secondary">1</Badge> : null}
          </AccordionTrigger>
          <AccordionContent className="grid gap-3 px-1 pt-2">
            <span id="accordion-filters-price-label" className="sr-only">
              Price range in dollars
            </span>
            <Slider
              value={price}
              onValueChange={(v) => setPrice(v as number[])}
              min={0}
              max={MAX}
              step={10}
              aria-labelledby="accordion-filters-price-label"
            />
            <p className="flex justify-between text-xs text-muted-foreground tabular-nums">
              <span>${price[0]}</span>
              <span>
                ${price[1]}
                {price[1] === MAX ? "+" : ""}
              </span>
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="size">
          <AccordionTrigger className="items-center gap-2">
            <span className="flex-1">Size</span>
            {sizes.length ? <Badge variant="secondary">{sizes.length}</Badge> : null}
          </AccordionTrigger>
          <AccordionContent>
            <ToggleGroup multiple value={sizes} onValueChange={(v) => setSizes(v as string[])} variant="outline" size="sm" aria-label="Sizes">
              {SIZES.map((s) => (
                <ToggleGroupItem key={s} value={s} className="min-w-9">
                  {s}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </aside>
  )
}
