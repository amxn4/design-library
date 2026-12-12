"use client"

// Recent items first. Opening a document puts it at the top of "Recent" (five at most), so the list learns
// what you use; while you type, every document is searched and Recent hides. "Clear recent" empties it, and
// a status line confirms what happened.
import * as React from "react"
import { Clock, FileText, Trash2 } from "lucide-react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command"

const DOCS = [
  "Q4 planning notes",
  "Hiring plan 2027",
  "Pricing test results",
  "Launch checklist",
  "Support handbook",
  "Brand guidelines",
  "Board update, November",
  "Security review",
]
const MAX = 5

export default function CommandRecentExample() {
  const [recent, setRecent] = React.useState(["Launch checklist", "Pricing test results"])
  const [search, setSearch] = React.useState("")
  const [news, setNews] = React.useState("")

  function open(doc: string) {
    setRecent((r) => [doc, ...r.filter((d) => d !== doc)].slice(0, MAX))
    setNews(`Opened ${doc}`)
    setSearch("")
  }

  const typing = search.trim() !== ""

  return (
    <div className="grid w-full max-w-sm gap-3">
      <Command label="Open a document" className="rounded-xl! border shadow-sm">
        <CommandInput placeholder="Open a document" value={search} onValueChange={setSearch} />
        <CommandList className="max-h-80">
          <CommandEmpty>No document with that name.</CommandEmpty>
          {!typing && recent.length ? (
            <>
              <CommandGroup heading="Recent">
                {recent.map((d) => (
                  <CommandItem key={`recent-${d}`} value={`recent ${d}`} onSelect={() => open(d)}>
                    <Clock />
                    {d}
                  </CommandItem>
                ))}
                <CommandItem
                  value="clear recent"
                  onSelect={() => {
                    setRecent([])
                    setNews("Recent documents cleared")
                  }}
                  className="text-muted-foreground"
                >
                  <Trash2 />
                  Clear recent
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
            </>
          ) : null}
          <CommandGroup heading="All documents">
            {DOCS.map((d) => (
              <CommandItem key={d} value={d} onSelect={() => open(d)}>
                <FileText />
                {d}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
      <p role="status" className="text-sm text-muted-foreground">
        {news}
      </p>
    </div>
  )
}
