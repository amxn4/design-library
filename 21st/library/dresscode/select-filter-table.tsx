"use client"

// A toolbar of small selects over a subscriptions table: status and plan filter the rows, a third sorts
// them. Each is controlled, with an "All" option as the empty filter; the sort trigger prefixes its value
// ("Sort: Amount") through SelectValue's function child. The row count is announced as it changes.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Status = "active" | "trialing" | "past-due" | "canceled"
type Row = { customer: string; plan: "Starter" | "Team" | "Business"; status: Status; amount: number; renews: string }

const ROWS: Row[] = [
  { customer: "Fieldline", plan: "Business", status: "active", amount: 480, renews: "2026-01-04" },
  { customer: "Northwind Studio", plan: "Team", status: "active", amount: 96, renews: "2025-12-19" },
  { customer: "Halcyon Labs", plan: "Team", status: "past-due", amount: 144, renews: "2025-12-02" },
  { customer: "Brightside Dental", plan: "Starter", status: "trialing", amount: 0, renews: "2025-12-11" },
  { customer: "Okafor & Sons", plan: "Business", status: "active", amount: 720, renews: "2026-02-15" },
  { customer: "Juniper Health", plan: "Team", status: "canceled", amount: 48, renews: "2025-11-30" },
  { customer: "Mesa Coffee", plan: "Starter", status: "active", amount: 12, renews: "2025-12-24" },
  { customer: "Polar Freight", plan: "Business", status: "past-due", amount: 360, renews: "2025-12-06" },
]

const STATUS_ITEMS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "trialing", label: "Trialing" },
  { value: "past-due", label: "Past due" },
  { value: "canceled", label: "Canceled" },
]
const PLAN_ITEMS = [
  { value: "all", label: "All plans" },
  { value: "Starter", label: "Starter" },
  { value: "Team", label: "Team" },
  { value: "Business", label: "Business" },
]
const SORT_ITEMS = [
  { value: "amount", label: "Amount" },
  { value: "renews", label: "Renewal date" },
  { value: "customer", label: "Customer" },
]

const BADGE: Record<Status, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  trialing: "secondary",
  "past-due": "destructive",
  canceled: "outline",
}

export default function SelectFilterTableExample() {
  const [status, setStatus] = React.useState("all")
  const [plan, setPlan] = React.useState("all")
  const [sort, setSort] = React.useState("amount")

  const rows = ROWS.filter((r) => (status === "all" || r.status === status) && (plan === "all" || r.plan === plan)).sort((a, b) =>
    sort === "amount" ? b.amount - a.amount : sort === "renews" ? a.renews.localeCompare(b.renews) : a.customer.localeCompare(b.customer),
  )
  const filtered = status !== "all" || plan !== "all"

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Select items={STATUS_ITEMS} value={status} onValueChange={(v) => v && setStatus(v)}>
          <SelectTrigger size="sm" aria-label="Filter by status" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectSeparator />
            {STATUS_ITEMS.slice(1).map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select items={PLAN_ITEMS} value={plan} onValueChange={(v) => v && setPlan(v)}>
          <SelectTrigger size="sm" aria-label="Filter by plan" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All plans</SelectItem>
            <SelectSeparator />
            {PLAN_ITEMS.slice(1).map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filtered ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStatus("all")
              setPlan("all")
            }}
          >
            Reset
          </Button>
        ) : null}
        <Select items={SORT_ITEMS} value={sort} onValueChange={(v) => v && setSort(v)}>
          <SelectTrigger size="sm" aria-label="Sort by" className="w-44 sm:ml-auto">
            <SelectValue>{(v: string) => `Sort: ${SORT_ITEMS.find((s) => s.value === v)?.label}`}</SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            {SORT_ITEMS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden sm:table-cell">Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden sm:table-cell">Renews</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.customer}>
                <TableCell className="max-w-36 truncate font-medium">{r.customer}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{r.plan}</TableCell>
                <TableCell>
                  <Badge variant={BADGE[r.status]}>{STATUS_ITEMS.find((s) => s.value === r.status)?.label}</Badge>
                </TableCell>
                <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">
                  {new Date(`${r.renews}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </TableCell>
                <TableCell className="text-right tabular-nums">${r.amount}/mo</TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-16 text-center text-muted-foreground">
                  No subscriptions match these filters.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {rows.length} of {ROWS.length} subscriptions
      </p>
    </div>
  )
}
