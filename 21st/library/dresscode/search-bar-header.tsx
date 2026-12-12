"use client"

// A shop's header with the search bar between the links and the cart. SearchBarShortcut shows ⌘K on a Mac and Ctrl K
// elsewhere, and those keys focus the bar from anywhere on the page. Enter runs onSearch, which lists the matching
// products under the header and says how many there are. On phones the bar takes its own full-width row under the
// name and the cart, and the shortcut hint goes away.
import * as React from "react"
import { ShoppingBag, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  SearchBar,
  SearchBarClear,
  SearchBarField,
  SearchBarIcon,
  SearchBarInput,
  SearchBarShortcut,
} from "@/components/ui/search-bar"

const PRODUCTS = [
  { name: "Stovetop kettle", detail: "Black enamel, 1.6 L", price: 64, photo: "kettle-black", tags: "kitchen tea water black" },
  { name: "Cast iron skillet", detail: "Clay enamel, 26 cm", price: 48, photo: "skillet-clay", tags: "kitchen pan cook iron" },
  { name: "Stoneware plates", detail: "Sage, set of 4", price: 56, photo: "plates-sage", tags: "table dinner green ceramic" },
  { name: "Stoneware bowls", detail: "Oat, set of 4", price: 52, photo: "bowls-oat", tags: "table dinner ceramic" },
  { name: "Linen napkins", detail: "Sage, set of 4", price: 28, photo: "napkins-sage", tags: "table linen green" },
  { name: "Serving board", detail: "Oiled oak, 45 cm", price: 42, photo: "board-oak", tags: "kitchen table wood cheese" },
  { name: "Beeswax candle", detail: "Burns for 40 hours", price: 24, photo: "candle", tags: "home gift" },
  { name: "Olive oil soap", detail: "Unscented, 120 g", price: 9, photo: "soap", tags: "home bath gift" },
]
const BESTSELLERS = PRODUCTS.filter((p) => ["Stovetop kettle", "Stoneware plates", "Linen napkins", "Serving board"].includes(p.name))
const POPULAR = ["Stoneware", "Sage", "Kitchen", "Gift"]
const LINKS = ["Kitchen", "Table", "Home", "Gifts"]

function find(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return PRODUCTS.filter((p) => {
    const text = `${p.name} ${p.detail} ${p.tags}`.toLowerCase()
    return words.every((w) => text.includes(w))
  })
}

export default function SearchBarHeaderExample() {
  const [query, setQuery] = React.useState("")
  const [searched, setSearched] = React.useState<string | null>(null)
  const results = searched === null ? BESTSELLERS : find(searched)
  const shown = results.slice(0, 4)

  const search = (q: string) => setSearched(q)

  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-xl border bg-background">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-3 sm:flex-nowrap sm:px-6 lg:gap-x-6">
        <a href="#header-home" className="rounded-md font-heading text-lg font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          Hollis
        </a>
        <nav aria-label="Shop" className="hidden shrink-0 md:block">
          <ul className="flex items-center">
            {LINKS.map((link) => (
              <li key={link}>
                <a
                  href={`#header-${link.toLowerCase()}`}
                  className="rounded-md px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <SearchBar
          label="Search the shop"
          value={query}
          onValueChange={setQuery}
          onSearch={search}
          className="order-last sm:order-none sm:ml-auto sm:max-w-xs lg:max-w-sm"
        >
          <SearchBarField className="bg-background">
            <SearchBarIcon />
            <SearchBarInput id="header-search-input" placeholder="Search kettles, linen, oak…" />
            <SearchBarClear />
            <SearchBarShortcut className="hidden sm:flex" />
          </SearchBarField>
        </SearchBar>
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:ml-0">
          <Button variant="ghost" size="icon" aria-label="Your account">
            <UserRound />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Cart, 2 items" className="relative">
            <ShoppingBag />
            <span aria-hidden="true" className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[0.625rem] font-semibold text-primary-foreground">
              2
            </span>
          </Button>
        </div>
      </header>

      <section aria-labelledby="header-results-title" className="px-4 py-5 sm:px-6">
        <p role="status" className="sr-only">
          {searched === null ? "" : `${results.length} ${results.length === 1 ? "product" : "products"} for “${searched}”`}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id="header-results-title" className="text-sm font-medium">
            {searched === null ? "Bestsellers" : searched ? `${results.length} ${results.length === 1 ? "result" : "results"} for “${searched}”` : "All products"}
          </h2>
          {searched === null ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Popular:</span>
              {POPULAR.map((term) => (
                <Button
                  key={term}
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    setQuery(term)
                    search(term)
                  }}
                >
                  {term}
                </Button>
              ))}
            </div>
          ) : results.length > shown.length ? (
            <p className="text-xs text-muted-foreground">
              Showing {shown.length} of {results.length}
            </p>
          ) : null}
        </div>
        {shown.length ? (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {shown.map((p) => (
              <li key={p.name}>
                <a href={`#header-${p.photo}`} className="group block rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  {/* eslint-disable-next-line @next/next/no-img-element -- any image tag works here */}
                  <img
                    src={`https://dresscodeui.com/ecommerce/${p.photo}.webp`}
                    alt=""
                    width={320}
                    height={320}
                    className="aspect-square w-full rounded-lg bg-muted object-cover transition-opacity group-hover:opacity-90"
                  />
                  <span className="mt-2 block truncate text-sm font-medium">{p.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {p.detail} · ${p.price}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">Nothing matches. Try “stoneware”, “oak” or “gift”.</p>
        )}
      </section>
    </div>
  )
}
