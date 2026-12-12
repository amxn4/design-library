"use client"

// A split button for merging a pull request. The main button runs the chosen merge method; the arrow beside
// it opens a menu of methods as radio items with a line about each, and picking one changes the main
// button's label. Both halves sit in a ButtonGroup, and the arrow has its own label.
import * as React from "react"
import { ChevronDown, GitMerge } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const METHODS = {
  merge: { label: "Create a merge commit", hint: "Keeps every commit and adds a merge commit." },
  squash: { label: "Squash and merge", hint: "Combines the commits into one." },
  rebase: { label: "Rebase and merge", hint: "Replays the commits onto the base branch." },
} as const
type Method = keyof typeof METHODS

export default function DropdownMenuSplitButtonExample() {
  const [method, setMethod] = React.useState<Method>("squash")
  const [merged, setMerged] = React.useState<Method | null>(null)

  return (
    <div className="grid w-full max-w-md gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="grid gap-1">
        <p className="font-medium">Add CSV export to reports #482</p>
        <p className="text-sm text-muted-foreground">{merged ? `Merged with "${METHODS[merged].label}"` : "All checks have passed. This branch has no conflicts."}</p>
      </div>
      <ButtonGroup aria-label="Merge pull request">
        <Button disabled={merged !== null} onClick={() => setMerged(method)}>
          <GitMerge data-icon="inline-start" />
          {METHODS[method].label}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button size="icon" disabled={merged !== null} aria-label="Choose a merge method" />}>
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuRadioGroup value={method} onValueChange={(v) => setMethod(v as Method)}>
              {(Object.keys(METHODS) as Method[]).map((m) => (
                <DropdownMenuRadioItem key={m} value={m} closeOnClick className="items-start">
                  <span className="grid gap-0.5">
                    <span className="font-medium">{METHODS[m].label}</span>
                    <span className="text-xs text-muted-foreground">{METHODS[m].hint}</span>
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
      {merged ? (
        <Button variant="link" className="h-auto justify-self-start px-0" onClick={() => setMerged(null)}>
          Reset the example
        </Button>
      ) : null}
    </div>
  )
}
