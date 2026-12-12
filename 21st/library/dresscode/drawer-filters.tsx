"use client"

// Filters in a bottom sheet, the way shopping apps do it on a phone. showSwipeHandle draws the grab bar and
// the sheet closes with a swipe down, Esc or a tap outside. The choices are a draft until "Show N results",
// whose count updates as you pick; the list behind only changes when you apply them.
import * as React from "react"
import { SlidersHorizontal, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

const SHOES = [
  { name: "Ridge Runner", price: 128, sizes: ["8", "9", "10"], color: "Black", inStock: true },
  { name: "Fell Lite", price: 94, sizes: ["7", "8", "9"], color: "Grey", inStock: true },
  { name: "Scree GTX", price: 165, sizes: ["9", "10", "11"], color: "Green", inStock: false },
  { name: "Cairn Trail", price: 112, sizes: ["8", "10", "11"], color: "Blue", inStock: true },
  { name: "Moss Glide", price: 86, sizes: ["7", "9"], color: "Green", inStock: true },
  { name: "Summit Pro", price: 179, sizes: ["8", "9", "10", "11"], color: "Black", inStock: true },
  { name: "Tarn Daily", price: 99, sizes: ["7", "8"], color: "Blue", inStock: false },
  { name: "Ledge Mid", price: 141, sizes: ["9", "10"], color: "Grey", inStock: true },
]
const SIZES = ["7", "8", "9", "10", "11"]
const COLORS = ["Black", "Grey", "Green", "Blue"]
const PRICES = [
  { value: "any", label: "Any price", test: () => true },
  { value: "under-100", label: "Under $100", test: (p: number) => p < 100 },
  { value: "100-150", label: "$100 to $150", test: (p: number) => p >= 100 && p <= 150 },
  { value: "over-150", label: "Over $150", test: (p: number) => p > 150 },
]

type Filters = { sizes: string[]; price: string; colors: string[]; inStock: boolean }
const NONE: Filters = { sizes: [], price: "any", colors: [], inStock: false }

function apply(f: Filters) {
  const price = PRICES.find((p) => p.value === f.price) ?? PRICES[0]
  return SHOES.filter(
    (s) =>
      (!f.sizes.length || s.sizes.some((x) => f.sizes.includes(x))) &&
      price.test(s.price) &&
      (!f.colors.length || f.colors.includes(s.color)) &&
      (!f.inStock || s.inStock),
  )
}

const countActive = (f: Filters) => f.sizes.length + f.colors.length + (f.price !== "any" ? 1 : 0) + (f.inStock ? 1 : 0)

export default function DrawerFiltersExample() {
  const [open, setOpen] = React.useState(false)
  const [applied, setApplied] = React.useState<Filters>(NONE)
  const [draft, setDraft] = React.useState<Filters>(NONE)
  const results = apply(applied)
  const preview = apply(draft).length
  const active = countActive(applied)

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-medium">Trail shoes</h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {results.length} {results.length === 1 ? "result" : "results"}
          </p>
        </div>
        <Drawer
          showSwipeHandle
          open={open}
          onOpenChange={(o) => {
            if (o) setDraft(applied)
            setOpen(o)
          }}
        >
          <DrawerTrigger render={<Button variant="outline" />}>
            <SlidersHorizontal data-icon="inline-start" />
            Filters
            {active ? <Badge className="ml-0.5">{active}</Badge> : null}
          </DrawerTrigger>
          <DrawerContent className="sm:mx-auto sm:max-w-lg">
            <DrawerClose render={<Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Close filters" />}>
              <X />
            </DrawerClose>
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
              <DrawerDescription>Narrow 8 trail shoes down to the ones that fit.</DrawerDescription>
            </DrawerHeader>
            <div className="grid min-h-0 flex-1 content-start gap-6 overflow-y-auto p-4">
              <section className="grid gap-2">
                <h3 className="text-sm font-medium">Size (US)</h3>
                <ToggleGroup
                  multiple
                  variant="outline"
                  aria-label="Sizes"
                  value={draft.sizes}
                  onValueChange={(v) => setDraft((d) => ({ ...d, sizes: v.map(String) }))}
                  className="flex-wrap"
                >
                  {SIZES.map((s) => (
                    <ToggleGroupItem key={s} value={s} className="min-w-10">
                      {s}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </section>
              <section className="grid gap-2">
                <h3 id="drawer-filters-price" className="text-sm font-medium">
                  Price
                </h3>
                <RadioGroup aria-labelledby="drawer-filters-price" value={draft.price} onValueChange={(v) => setDraft((d) => ({ ...d, price: String(v) }))}>
                  {PRICES.map((p) => (
                    <Label key={p.value} className="font-normal">
                      <RadioGroupItem value={p.value} />
                      {p.label}
                    </Label>
                  ))}
                </RadioGroup>
              </section>
              <section className="grid gap-2">
                <h3 className="text-sm font-medium">Color</h3>
                <div className="grid grid-cols-2 gap-2">
                  {COLORS.map((c) => (
                    <Label key={c} className="font-normal">
                      <Checkbox
                        checked={draft.colors.includes(c)}
                        onCheckedChange={(on) => setDraft((d) => ({ ...d, colors: on ? [...d.colors, c] : d.colors.filter((x) => x !== c) }))}
                      />
                      {c}
                    </Label>
                  ))}
                </div>
              </section>
              <Label className="justify-between font-normal">
                In stock only
                <Switch checked={draft.inStock} onCheckedChange={(on) => setDraft((d) => ({ ...d, inStock: on }))} />
              </Label>
            </div>
            <DrawerFooter className="flex-row border-t pt-4">
              <Button variant="ghost" onClick={() => setDraft(NONE)} disabled={!countActive(draft)}>
                Clear all
              </Button>
              <Button
                className="flex-1"
                disabled={!preview}
                onClick={() => {
                  setApplied(draft)
                  setOpen(false)
                }}
              >
                {preview ? `Show ${preview} ${preview === 1 ? "result" : "results"}` : "No matches"}
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {results.map((s) => (
          <li key={s.name} className="rounded-lg border p-3">
            <p className="truncate text-sm font-medium">{s.name}</p>
            <p className="text-sm text-muted-foreground">
              ${s.price} · {s.color}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
