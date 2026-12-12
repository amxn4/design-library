"use client"

// A customer list filtered as you type. debounce={300} on SearchBar waits for a pause before onQueryChange sends the
// (simulated) request, so a fast typist sends one request, not six; SearchBarSpinner shows while it runs. A polite
// live region reads out the count ("4 results"), accents don't matter ("chloe" finds Chloé), and when nothing
// matches, the empty row's Clear search button empties the bar and puts focus back in it.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  SearchBar,
  SearchBarClear,
  SearchBarField,
  SearchBarIcon,
  SearchBarInput,
  SearchBarSpinner,
} from "@/components/ui/search-bar"

type Status = "Active" | "Trial" | "Past due" | "Canceled"
type Customer = { name: string; email: string; company: string; plan: string; status: Status; mrr: number }

const CUSTOMERS: Customer[] = [
  { name: "Amara Okafor", email: "amara@brightpath.co", company: "Brightpath", plan: "Team", status: "Active", mrr: 480 },
  { name: "Lukas Weber", email: "lukas@nordhaus.de", company: "Nordhaus", plan: "Business", status: "Active", mrr: 1250 },
  { name: "Priya Raman", email: "priya@tidewater.io", company: "Tidewater", plan: "Starter", status: "Trial", mrr: 0 },
  { name: "Mateo Silva", email: "mateo@lumen.studio", company: "Lumen Studio", plan: "Team", status: "Past due", mrr: 480 },
  { name: "Hana Sato", email: "hana@kiteandkite.jp", company: "Kite & Kite", plan: "Business", status: "Active", mrr: 1250 },
  { name: "Chloé Martin", email: "chloe@atelier-m.fr", company: "Atelier M", plan: "Starter", status: "Active", mrr: 49 },
  { name: "Daniel Cohen", email: "dan@ridgeline.com", company: "Ridgeline", plan: "Team", status: "Canceled", mrr: 0 },
  { name: "Grace Liu", email: "grace@orchardlabs.com", company: "Orchard Labs", plan: "Team", status: "Trial", mrr: 0 },
]

const STATUS_VARIANT: Record<Status, "secondary" | "outline" | "destructive" | "ghost"> = {
  Active: "secondary",
  Trial: "outline",
  "Past due": "destructive",
  Canceled: "ghost",
}

const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

function filterCustomers(query: string) {
  const words = fold(query).split(/\s+/).filter(Boolean)
  return CUSTOMERS.filter((c) => {
    const text = fold(`${c.name} ${c.email} ${c.company} ${c.plan} ${c.status}`)
    return words.every((w) => text.includes(w))
  })
}

export default function SearchBarTableFilterExample() {
  const [text, setText] = React.useState("")
  const [result, setResult] = React.useState({ query: "", rows: CUSTOMERS })
  const [loading, setLoading] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => {
    const pending = timer
    return () => window.clearTimeout(pending.current)
  }, [])

  // Stands in for a request to your API; the newest query always wins.
  const runQuery = (query: string) => {
    window.clearTimeout(timer.current)
    const q = query.trim()
    if (!q) {
      setLoading(false)
      setResult({ query: "", rows: CUSTOMERS })
      return
    }
    setLoading(true)
    timer.current = window.setTimeout(() => {
      setResult({ query: q, rows: filterCustomers(q) })
      setLoading(false)
    }, 450)
  }

  const clearSearch = () => {
    setText("")
    runQuery("")
    inputRef.current?.focus()
  }

  const count = result.rows.length
  const status = result.query ? `${count} ${count === 1 ? "result" : "results"} for “${result.query}”` : `${CUSTOMERS.length} customers`

  return (
    <Card className="mx-auto w-full max-w-3xl">
      <CardHeader>
        <CardTitle>Customers</CardTitle>
        <CardDescription>Find a customer by name, email, company, plan or status.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <SearchBar
            label="Search customers"
            value={text}
            onValueChange={setText}
            debounce={300}
            onQueryChange={runQuery}
            className="sm:max-w-xs"
          >
            <SearchBarField>
              <SearchBarIcon />
              <SearchBarInput ref={inputRef} id="table-filter-search" placeholder="Search customers" aria-controls="table-filter-table" />
              <SearchBarSpinner loading={loading} />
              <SearchBarClear />
            </SearchBarField>
          </SearchBar>
          <p role="status" className="text-sm text-muted-foreground tabular-nums">
            {status}
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border">
          <Table id="table-filter-table" aria-busy={loading || undefined} className="transition-opacity aria-busy:opacity-60">
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="pl-3">Customer</TableHead>
                <TableHead className="hidden sm:table-cell">Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-3 text-right">MRR</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.rows.map((c) => (
                <TableRow key={c.email}>
                  <TableCell className="w-full max-w-0 pl-3 sm:w-1/2">
                    <span className="block truncate font-medium">{c.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{c.email}</span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{c.plan}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[c.status]}>{c.status}</Badge>
                  </TableCell>
                  <TableCell className="pr-3 text-right tabular-nums">{money.format(c.mrr)}</TableCell>
                </TableRow>
              ))}
              {count === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={4} className="py-10 text-center whitespace-normal">
                    <p className="font-medium">No customers match “{result.query}”</p>
                    <p className="mt-1 text-sm text-muted-foreground">Check the spelling, or search by email or company.</p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={clearSearch}>
                      Clear search
                    </Button>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
