"use client"

// A sort menu over a product list. The button says the current order; inside, a radio group picks what to
// sort by and a second one picks the direction, each under its own label. Radio items stay open when
// clicked, so both can be set before the menu closes, and the list re-sorts at once.
import * as React from "react"
import { ArrowDownUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Product = { name: string; price: number; added: number; rating: number }
const PRODUCTS: Product[] = [
  { name: "Merino crew neck", price: 118, added: 3, rating: 4.8 },
  { name: "Lounge trousers", price: 76, added: 1, rating: 4.5 },
  { name: "Cotton tee", price: 32, added: 4, rating: 4.6 },
  { name: "Field jacket", price: 148, added: 2, rating: 4.9 },
]

const BY = { added: "Date added", price: "Price", rating: "Rating", name: "Name" } as const
type By = keyof typeof BY

export default function DropdownMenuSortExample() {
  const [by, setBy] = React.useState<By>("added")
  const [dir, setDir] = React.useState<"asc" | "desc">("desc")
  const sorted = [...PRODUCTS].sort((a, b) => {
    const x = by === "name" ? a.name.localeCompare(b.name) : a[by] - b[by]
    return dir === "asc" ? x : -x
  })
  const words =
    by === "name" ? (dir === "asc" ? "A to Z" : "Z to A") : by === "added" ? (dir === "desc" ? "newest first" : "oldest first") : dir === "desc" ? "high to low" : "low to high"

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium">{PRODUCTS.length} products</p>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
            <ArrowDownUp data-icon="inline-start" />
            {BY[by]}, {words}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={by} onValueChange={(v) => setBy(v as By)}>
                {(Object.keys(BY) as By[]).map((k) => (
                  <DropdownMenuRadioItem key={k} value={k}>
                    {BY[k]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Order</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={dir} onValueChange={(v) => setDir(v as "asc" | "desc")}>
                <DropdownMenuRadioItem value="asc">Ascending</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="desc">Descending</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ol className="divide-y rounded-lg border">
        {sorted.map((p) => (
          <li key={p.name} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
            <span>{p.name}</span>
            <span className="text-muted-foreground tabular-nums">
              ${p.price} <span aria-hidden>·</span> {p.rating}
              <span className="sr-only"> stars</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
