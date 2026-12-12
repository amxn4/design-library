"use client"

// A shop's categories with a search box. filterTree keeps the categories that match and the ones above
// them, and returns the parents to open; TreeViewHighlight marks the matched letters. Clearing the
// search brings back the folders you had open. ArrowDown in the search box moves into the tree, and a
// live region counts the matches or says there are none.
import * as React from "react"
import { SearchIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { TreeView, TreeViewHighlight, TreeViewItemMeta, filterTree, type TreeViewItem } from "@/components/ui/tree-view"

type Category = TreeViewItem<{ products?: number }>

const c = (id: string, label: string, products: number): Category => ({ id, label, products })

const CATEGORIES: Category[] = [
  {
    id: "kitchen",
    label: "Kitchen",
    children: [
      { id: "cookware", label: "Cookware", children: [c("skillets", "Skillets", 14), c("saucepans", "Saucepans", 9), c("dutch-ovens", "Dutch ovens", 6), c("kettles", "Kettles", 8)] },
      { id: "tableware", label: "Tableware", children: [c("plates", "Plates", 22), c("bowls", "Bowls", 17), c("mugs", "Mugs", 31), c("napkins", "Napkins", 12)] },
      { id: "storage", label: "Storage", children: [c("jars", "Jars and canisters", 19), c("bread-bins", "Bread bins", 4)] },
    ],
  },
  {
    id: "living",
    label: "Living room",
    children: [
      { id: "lighting", label: "Lighting", children: [c("candles", "Candles", 26), c("table-lamps", "Table lamps", 11), c("string-lights", "String lights", 5)] },
      { id: "textiles", label: "Textiles", children: [c("throws", "Throws", 13), c("cushions", "Cushions", 24), c("rugs", "Rugs", 10)] },
      { id: "decor", label: "Decor", children: [c("vases", "Vases", 15), c("frames", "Picture frames", 20)] },
    ],
  },
  {
    id: "bath",
    label: "Bath",
    children: [c("towels", "Towels", 18), c("soap", "Soap and dispensers", 12), c("bath-mats", "Bath mats", 7)],
  },
  {
    id: "clothing",
    label: "Clothing",
    children: [
      { id: "knitwear", label: "Knitwear", children: [c("sweaters", "Sweaters", 16), c("cardigans", "Cardigans", 9)] },
      { id: "basics", label: "Basics", children: [c("tees", "T-shirts", 21), c("trousers", "Trousers", 8)] },
    ],
  },
]

function count(item: Category): number {
  return item.children ? item.children.reduce((sum, child) => sum + count(child), 0) : (item.products ?? 0)
}

function countMatches(items: readonly Category[], q: string): number {
  return items.reduce((n, item) => n + (item.label.toLowerCase().includes(q) ? 1 : 0) + (item.children ? countMatches(item.children, q) : 0), 0)
}

const matcher = (q: string) => (item: Category) => item.label.toLowerCase().includes(q)

export default function TreeViewFilterExample() {
  const [query, setQuery] = React.useState("")
  const [expanded, setExpanded] = React.useState<string[]>(["kitchen"])
  // The folders that were open before the search started, to restore when it is cleared.
  const before = React.useRef<string[]>(expanded)
  const q = query.trim().toLowerCase()
  const shown = React.useMemo(() => (q ? filterTree(CATEGORIES, matcher(q)).items : CATEGORIES), [q])
  const matches = q ? countMatches(CATEGORIES, q) : 0

  function search(value: string) {
    const next = value.trim().toLowerCase()
    if (next && !q) before.current = expanded
    setExpanded(next ? filterTree(CATEGORIES, matcher(next)).expanded : before.current)
    setQuery(value)
  }

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border bg-card text-card-foreground">
      <div className="grid gap-2 border-b p-3">
        <h3 id="filter-title" className="text-sm font-medium">
          Categories
        </h3>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            id="filter-search"
            type="search"
            aria-label="Search categories"
            aria-describedby="filter-status"
            placeholder="Search categories"
            value={query}
            onChange={(event) => search(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowDown") return
              event.preventDefault()
              document.querySelector<HTMLElement>('#filter-tree [role="treeitem"][tabindex="0"]')?.focus()
            }}
            className="[&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => search("")}>
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      </div>

      <div className="h-72 overflow-y-auto p-1.5">
        {shown.length ? (
          <TreeView
            id="filter-tree"
            aria-labelledby="filter-title"
            items={shown}
            expanded={expanded}
            onExpandedChange={setExpanded}
            renderItem={(item) => (
              <>
                <TreeViewHighlight text={item.label} query={q} />
                <TreeViewItemMeta>{count(item)}</TreeViewItemMeta>
              </>
            )}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-sm text-muted-foreground">No categories match “{query.trim()}”.</p>
            <Button variant="outline" size="sm" onClick={() => search("")}>
              Clear search
            </Button>
          </div>
        )}
      </div>

      <p id="filter-status" role="status" className="border-t bg-muted/50 px-4 py-2.5 text-sm text-muted-foreground">
        {!q ? `${CATEGORIES.reduce((n, item) => n + count(item), 0)} products in ${CATEGORIES.length} departments` : matches ? `${matches} ${matches === 1 ? "match" : "matches"}` : "No matches"}
      </p>
    </div>
  )
}
