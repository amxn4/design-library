"use client"

// Applied filters as removable badges above a product list. Each badge holds a small icon button named for
// what it removes ("Remove filter Size: M"); after a removal, focus moves to the next filter's button (or to
// Reset when none are left), and a live region reads the new number of results.
import * as React from "react"
import { X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

type Jacket = { name: string; sizes: string[]; color: string; price: number; inStock: boolean }

const JACKETS: Jacket[] = [
  { name: "Field jacket", sizes: ["S", "M", "L"], color: "Black", price: 148, inStock: true },
  { name: "Quilted liner", sizes: ["M", "L"], color: "Olive", price: 98, inStock: true },
  { name: "Rain shell", sizes: ["S", "M"], color: "Black", price: 129, inStock: false },
  { name: "Wool overshirt", sizes: ["M", "L", "XL"], color: "Black", price: 135, inStock: true },
  { name: "Down parka", sizes: ["L", "XL"], color: "Navy", price: 289, inStock: true },
  { name: "Chore coat", sizes: ["S", "M", "L"], color: "Black", price: 118, inStock: true },
  { name: "Fleece zip", sizes: ["M"], color: "Grey", price: 79, inStock: true },
]

type Filter = { id: string; label: string; test: (j: Jacket) => boolean }

const ALL: Filter[] = [
  { id: "size", label: "Size: M", test: (j) => j.sizes.includes("M") },
  { id: "color", label: "Color: Black", test: (j) => j.color === "Black" },
  { id: "price", label: "Under $150", test: (j) => j.price < 150 },
  { id: "stock", label: "In stock", test: (j) => j.inStock },
]

export default function BadgeFiltersExample() {
  const [filters, setFilters] = React.useState(ALL)
  const [news, setNews] = React.useState("")
  const removeRefs = React.useRef<Record<string, HTMLButtonElement | null>>({})
  const resetRef = React.useRef<HTMLButtonElement>(null)
  const results = JACKETS.filter((j) => filters.every((f) => f.test(j)))

  function remove(index: number) {
    const next = filters.filter((_, i) => i !== index)
    const count = JACKETS.filter((j) => next.every((f) => f.test(j))).length
    setFilters(next)
    setNews(`Removed ${filters[index].label}. ${count} jackets.`)
    const target = next[index] ?? next[index - 1]
    requestAnimationFrame(() => (target ? removeRefs.current[target.id] : resetRef.current)?.focus())
  }

  function clearAll() {
    setFilters([])
    setNews(`Filters cleared. ${JACKETS.length} jackets.`)
    requestAnimationFrame(() => resetRef.current?.focus())
  }

  function reset() {
    setFilters(ALL)
    setNews(`Filters back. ${JACKETS.filter((j) => ALL.every((f) => f.test(j))).length} jackets.`)
    requestAnimationFrame(() => removeRefs.current[ALL[0].id]?.focus())
  }

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-medium">
          {results.length} {results.length === 1 ? "jacket" : "jackets"}
        </p>
        {filters.length ? (
          <Button variant="link" size="sm" className="h-auto px-0" onClick={clearAll}>
            Clear all
          </Button>
        ) : (
          <Button ref={resetRef} variant="outline" size="sm" onClick={reset}>
            Reset filters
          </Button>
        )}
      </div>

      {filters.length ? (
        <ul aria-label="Applied filters" className="flex flex-wrap gap-2">
          {filters.map((f, i) => (
            <li key={f.id}>
              <Badge variant="secondary" className="h-6 gap-0.5 pr-0.5 pl-2.5 text-sm">
                {f.label}
                <Button
                  ref={(el) => {
                    removeRefs.current[f.id] = el
                  }}
                  variant="ghost"
                  size="icon-xs"
                  className="size-5 rounded-full"
                  aria-label={`Remove filter ${f.label}`}
                  onClick={() => remove(i)}
                >
                  <X />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No filters. Showing every jacket.</p>
      )}

      <ul className="divide-y rounded-lg border">
        {results.map((j) => (
          <li key={j.name} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
            <span>{j.name}</span>
            <span className="text-muted-foreground tabular-nums">${j.price}</span>
          </li>
        ))}
      </ul>
      <p role="status" aria-live="polite" className="sr-only">
        {news}
      </p>
    </div>
  )
}
