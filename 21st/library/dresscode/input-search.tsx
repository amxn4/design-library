"use client"

// A help center search. The input group holds a search icon, the field, and at the end either the
// Ctrl K hint or, once there's text, a clear button. Ctrl+K (or Cmd+K) focuses the field from anywhere on
// the page, Escape clears it, and the number of matching articles is announced as you type.
import * as React from "react"
import { FileText, Search, X } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

const ARTICLES = [
  { title: "Send your first invoice", section: "Getting started" },
  { title: "Add your logo and brand colors", section: "Getting started" },
  { title: "Set up payment reminders", section: "Invoices" },
  { title: "Accept card and bank payments", section: "Payments" },
  { title: "Refund a payment", section: "Payments" },
  { title: "Export invoices to CSV", section: "Reports" },
  { title: "Invite your accountant", section: "Team" },
  { title: "Change your billing currency", section: "Account" },
]

export default function InputSearchExample() {
  const [query, setQuery] = React.useState("")
  const ref = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        ref.current?.focus()
        ref.current?.select()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const q = query.trim().toLowerCase()
  const results = ARTICLES.filter((a) => !q || a.title.toLowerCase().includes(q) || a.section.toLowerCase().includes(q))

  return (
    <div className="mx-auto grid w-full max-w-md gap-3">
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            ref={ref}
            type="search"
            aria-label="Search help articles"
            aria-describedby="input-search-count"
            placeholder="Search help articles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault()
                setQuery("")
              }
            }}
            className="[&::-webkit-search-cancel-button]:appearance-none"
          />
          <InputGroupAddon align="inline-end">
            {query ? (
              <InputGroupButton
                size="icon-xs"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("")
                  ref.current?.focus()
                }}
              >
                <X />
              </InputGroupButton>
            ) : (
              <KbdGroup aria-hidden>
                <Kbd>Ctrl</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            )}
          </InputGroupAddon>
        </InputGroup>
      </form>
      <p id="input-search-count" role="status" aria-live="polite" className="px-1 text-xs text-muted-foreground">
        {q ? `${results.length} ${results.length === 1 ? "article" : "articles"} for “${query.trim()}”` : `${ARTICLES.length} articles`}
      </p>
      <ul className="grid gap-1">
        {results.map((a) => (
          <li key={a.title}>
            <a href="#help" className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
              <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0 flex-1 truncate">{a.title}</span>
              <span className="hidden text-xs text-muted-foreground sm:inline">{a.section}</span>
            </a>
          </li>
        ))}
        {results.length === 0 ? <li className="px-2 py-6 text-center text-sm text-muted-foreground">No articles match. Try “invoice” or “payment”.</li> : null}
      </ul>
    </div>
  )
}
