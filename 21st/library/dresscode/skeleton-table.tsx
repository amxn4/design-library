"use client"

// Table rows while the data loads. The header stays real, so the columns are known at once; each body row
// is a line of bones sized like the text that will fill it (short for the ID, longer for the name, right
// aligned for the amount). The table is aria-busy and its caption says what is loading.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

// bg-muted can match a card's own color in dark themes, so the bones use a tint of the text color, and
// they stop pulsing for people who ask the system for reduced motion.
function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("bg-foreground/10 motion-reduce:animate-none", className)} />
}

// Stands in for a fetch: each run "loads" for ms, and reload() starts a new run.
function useLoad(ms: number) {
  const [run, setRun] = React.useState(0)
  const [loaded, setLoaded] = React.useState(-1)
  React.useEffect(() => {
    const t = setTimeout(() => setLoaded(run), ms)
    return () => clearTimeout(t)
  }, [run, ms])
  return [loaded !== run, () => setRun((r) => r + 1)] as const
}

const INVOICES = [
  { id: "INV-2041", client: "Harbor & Pine Co.", status: "Paid", amount: "$1,020.00" },
  { id: "INV-2042", client: "Fennel Bakery", status: "Due", amount: "$340.00" },
  { id: "INV-2043", client: "Oak Street Dental", status: "Due", amount: "$880.00" },
  { id: "INV-2039", client: "Atlas Climbing Gym", status: "Overdue", amount: "$2,450.00" },
  { id: "INV-2038", client: "Northwind Studio", status: "Paid", amount: "$615.00" },
]

export default function SkeletonTableExample() {
  const [loading, reload] = useLoad(1500)

  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="rounded-lg border">
        <Table aria-busy={loading}>
          <TableCaption className="mb-3">{loading ? "Loading invoices" : "Invoices from the last 30 days"}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-3">Invoice</TableHead>
              <TableHead className="max-sm:hidden">Client</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-3 text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? INVOICES.map((i, n) => (
                  <TableRow key={i.id}>
                    <TableCell className="pl-3">
                      <Bone className="h-4 w-16" />
                    </TableCell>
                    <TableCell className="max-sm:hidden">
                      <Bone className={cn("h-4", n % 2 ? "w-28" : "w-36")} />
                    </TableCell>
                    <TableCell>
                      <Bone className="h-5 w-14 rounded-full" />
                    </TableCell>
                    <TableCell className="pr-3">
                      <Bone className="ml-auto h-4 w-16" />
                    </TableCell>
                  </TableRow>
                ))
              : INVOICES.map((i) => (
                  <TableRow key={i.id}>
                    <TableCell className="pl-3 font-medium">{i.id}</TableCell>
                    <TableCell className="max-sm:hidden">{i.client}</TableCell>
                    <TableCell>
                      <Badge variant={i.status === "Overdue" ? "destructive" : "outline"}>{i.status}</Badge>
                    </TableCell>
                    <TableCell className="pr-3 text-right tabular-nums">{i.amount}</TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>
      <Button variant="outline" size="sm" className="justify-self-start" onClick={reload} disabled={loading}>
        Refresh
      </Button>
    </div>
  )
}
