"use client"

// Results from a server. shouldFilter={false} turns off cmdk's own filtering, because the server already
// decides what matches; the query is debounced, a spinner shows while a request is out, and stale answers
// are dropped if a newer query has been typed. Here the "server" is a list searched after a short wait.
import * as React from "react"
import { UserRound } from "lucide-react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Spinner } from "@/components/ui/spinner"

type Customer = { id: string; name: string; email: string }

const DB: Customer[] = [
  { id: "cus_01", name: "Olivia Martin", email: "olivia@harborpine.example" },
  { id: "cus_02", name: "Jackson Lee", email: "jackson@fennel.example" },
  { id: "cus_03", name: "Isabella Nguyen", email: "isabella@atlas.example" },
  { id: "cus_04", name: "William Kim", email: "will@oakstreet.example" },
  { id: "cus_05", name: "Sofia Davis", email: "sofia@northwind.example" },
  { id: "cus_06", name: "Liam Johnson", email: "liam@harborpine.example" },
  { id: "cus_07", name: "Emma Brown", email: "emma@fennel.example" },
]

function searchCustomers(q: string): Promise<Customer[]> {
  const t = q.toLowerCase()
  return new Promise((resolve) => setTimeout(() => resolve(DB.filter((c) => c.name.toLowerCase().includes(t) || c.email.includes(t)).slice(0, 5)), 600))
}

export default function CommandServerSearchExample() {
  const [query, setQuery] = React.useState("")
  // The last answer and the query it belongs to; while they differ, a search is pending.
  const [answer, setAnswer] = React.useState<{ q: string; results: Customer[] }>({ q: "", results: [] })
  const [picked, setPicked] = React.useState<Customer | null>(null)
  const latest = React.useRef(0)
  const q = query.trim()
  const loading = q !== "" && answer.q !== q
  const results = q && !loading ? answer.results : []

  React.useEffect(() => {
    const id = ++latest.current
    if (!q) return
    const t = setTimeout(async () => {
      const found = await searchCustomers(q)
      if (id === latest.current) setAnswer({ q, results: found }) // drop answers to older queries
    }, 250)
    return () => clearTimeout(t)
  }, [q])

  return (
    <div className="grid w-full max-w-sm gap-3">
      <Command label="Find a customer" shouldFilter={false} className="rounded-xl! border shadow-sm">
        <CommandInput placeholder="Find a customer by name or email" value={query} onValueChange={setQuery} />
        <CommandList>
          {!q ? <p className="py-6 text-center text-sm text-muted-foreground">Start typing to search {DB.length} customers.</p> : null}
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Spinner />
              Searching
            </div>
          ) : null}
          {q && !loading ? <CommandEmpty>No customer matches &ldquo;{q}&rdquo;.</CommandEmpty> : null}
          {results.length ? (
            <CommandGroup heading="Customers">
              {results.map((c) => (
                <CommandItem key={c.id} value={c.id} onSelect={() => setPicked(c)}>
                  <UserRound />
                  <span className="grid min-w-0">
                    <span className="truncate">{c.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{c.email}</span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}
        </CommandList>
      </Command>
      <p role="status" className="text-sm text-muted-foreground">
        {picked ? `Opened ${picked.name}` : q && !loading ? `${results.length} ${results.length === 1 ? "customer" : "customers"} found` : ""}
      </p>
    </div>
  )
}
