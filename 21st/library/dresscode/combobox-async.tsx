"use client"

// Finding a customer among thousands, searched on the server as you type (simulated here with a delay).
// filter={null} turns off the combobox's own filtering, so the list shows exactly what the search returned;
// a spinner sits in the input while it runs, and a live region says how many matched. The popup is anchored to
// the whole field (useComboboxAnchor), so it lines up with the icon too.
import * as React from "react"
import { Building2 } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, useComboboxAnchor } from "@/components/ui/combobox"
import { Field, FieldLabel } from "@/components/ui/field"
import { InputGroupAddon } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"

type Customer = { id: string; name: string; city: string; plan: string }

const DIRECTORY: Customer[] = [
  { id: "c_1042", name: "Fieldline Logistics", city: "Rotterdam", plan: "Business" },
  { id: "c_1188", name: "Halcyon Labs", city: "Boston", plan: "Team" },
  { id: "c_1203", name: "Harbour & Finch", city: "Bristol", plan: "Starter" },
  { id: "c_1290", name: "Mesa Coffee Roasters", city: "Tucson", plan: "Team" },
  { id: "c_1311", name: "Northwind Studio", city: "Lisbon", plan: "Team" },
  { id: "c_1376", name: "Okafor & Sons", city: "Lagos", plan: "Business" },
  { id: "c_1402", name: "Polar Freight", city: "Oslo", plan: "Business" },
  { id: "c_1455", name: "Brightside Dental", city: "Denver", plan: "Starter" },
  { id: "c_1519", name: "Juniper Health", city: "Toronto", plan: "Team" },
  { id: "c_1560", name: "Harvest Table Catering", city: "Austin", plan: "Starter" },
  { id: "c_1621", name: "Halden Architects", city: "Copenhagen", plan: "Team" },
  { id: "c_1688", name: "Field & Fern Florists", city: "Portland", plan: "Starter" },
]

/** Stands in for GET /api/customers?q=… */
function searchCustomers(q: string): Promise<Customer[]> {
  const query = q.trim().toLowerCase()
  return new Promise((resolve) =>
    window.setTimeout(() => resolve(DIRECTORY.filter((c) => c.name.toLowerCase().includes(query) || c.city.toLowerCase().includes(query)).slice(0, 6)), 700),
  )
}

export default function ComboboxAsyncExample() {
  const anchor = useComboboxAnchor()
  const [customer, setCustomer] = React.useState<Customer | null>(null)
  const [results, setResults] = React.useState<Customer[]>([])
  const [query, setQuery] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const latest = React.useRef(0)

  function search(q: string) {
    setQuery(q)
    const ticket = ++latest.current
    if (q.trim().length < 2) {
      setResults([])
      setLoading(false)
      return
    }
    setLoading(true)
    searchCustomers(q).then((found) => {
      // Only the newest search may update the list.
      if (ticket !== latest.current) return
      setResults(found)
      setLoading(false)
    })
  }

  const status = loading
    ? "Searching…"
    : query.trim().length < 2
      ? "Type two letters or more to search."
      : `${results.length} ${results.length === 1 ? "customer" : "customers"} found`

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>New invoice</CardTitle>
        <CardDescription>Bill to one of your 2,481 customers.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="combobox-async-customer">Customer</FieldLabel>
          <Combobox
            items={results}
            filter={null}
            value={customer}
            onValueChange={setCustomer}
            itemToStringLabel={(c: Customer) => c.name}
            onInputValueChange={(value, details) => {
              if (details.reason === "input-change" || details.reason === "input-clear") search(value)
            }}
          >
            <div ref={anchor}>
              <ComboboxInput id="combobox-async-customer" placeholder="Name or city" showTrigger={false} showClear={!loading && Boolean(customer)} className="w-full">
                <InputGroupAddon>
                  <Building2 aria-hidden />
                </InputGroupAddon>
                {loading ? (
                  <InputGroupAddon align="inline-end">
                    <Spinner aria-hidden />
                  </InputGroupAddon>
                ) : null}
              </ComboboxInput>
            </div>
            <ComboboxContent anchor={anchor}>
              <p role="status" aria-live="polite" className="px-2.5 pt-2 pb-1 text-xs text-muted-foreground">
                {status}
              </p>
              <ComboboxEmpty>{loading || query.trim().length < 2 ? "" : `No customer matches “${query.trim()}”.`}</ComboboxEmpty>
              <ComboboxList>
                {(c: Customer) => (
                  <ComboboxItem key={c.id} value={c}>
                    <span className="grid min-w-0">
                      <span className="truncate">{c.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {c.city} · {c.plan}
                      </span>
                    </span>
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
        <p className="mt-3 text-sm text-muted-foreground">
          {customer ? `Invoice goes to ${customer.name}, ${customer.city} (${customer.id}).` : "Try “hal”, “field” or a city like “oslo”."}
        </p>
      </CardContent>
    </Card>
  )
}
