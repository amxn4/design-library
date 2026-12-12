"use client"

// Picking several labels from one list. Each item toggles instead of closing anything, and the stock
// CommandItem draws its check mark when the item has data-checked="true". The picked labels show as
// badges above the list, and the item's text says "selected" to screen readers, since a check alone isn't read.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

const LABELS = [
  { name: "Bug", color: "var(--chart-1)" },
  { name: "Feature", color: "var(--chart-2)" },
  { name: "Docs", color: "var(--chart-3)" },
  { name: "Design", color: "var(--chart-4)" },
  { name: "Performance", color: "var(--chart-5)" },
  { name: "Good first issue", color: "var(--muted-foreground)" },
]

export default function CommandLabelsExample() {
  const [picked, setPicked] = React.useState<string[]>(["Bug", "Performance"])

  function toggle(name: string) {
    setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]))
  }

  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="flex min-h-6 flex-wrap gap-1.5" aria-label="Labels on this issue" role="list">
        {picked.length ? (
          LABELS.filter((l) => picked.includes(l.name)).map((l) => (
            <Badge key={l.name} variant="outline" role="listitem">
              <span className="size-2 rounded-full" style={{ background: l.color }} />
              {l.name}
            </Badge>
          ))
        ) : (
          <span className="text-sm text-muted-foreground">No labels</span>
        )}
      </div>
      <Command label="Labels" className="rounded-xl! border shadow-sm">
        <CommandInput placeholder="Filter labels" />
        <CommandList>
          <CommandEmpty>No label with that name.</CommandEmpty>
          <CommandGroup heading={`${picked.length} selected`}>
            {LABELS.map((l) => {
              const on = picked.includes(l.name)
              return (
                <CommandItem key={l.name} value={l.name} data-checked={on} onSelect={() => toggle(l.name)}>
                  <span className="size-2.5 rounded-full" style={{ background: l.color }} />
                  {l.name}
                  {on ? <span className="sr-only">, selected</span> : null}
                </CommandItem>
              )
            })}
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  )
}
