"use client"

// A dashboard card with an action in its header. CardAction puts a menu button in the header's top-right
// corner (the header becomes a two-column grid around it), and the menu's radio items filter the invoices
// below. The footer holds a link to the full list; the card's title says which filter is on.
import * as React from "react"
import { MoreHorizontal } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Status = "Paid" | "Due" | "Overdue"
const INVOICES: { id: string; client: string; amount: string; status: Status; date: string }[] = [
  { id: "2041", client: "Harbor & Pine Co.", amount: "$1,020.00", status: "Paid", date: "Dec 1" },
  { id: "2042", client: "Fennel Bakery", amount: "$340.00", status: "Due", date: "Dec 14" },
  { id: "2039", client: "Atlas Climbing Gym", amount: "$2,450.00", status: "Overdue", date: "Nov 28" },
  { id: "2043", client: "Oak Street Dental", amount: "$880.00", status: "Due", date: "Dec 18" },
]
const FILTERS = ["All", "Due", "Overdue", "Paid"] as const
type Filter = (typeof FILTERS)[number]

export default function CardHeaderActionExample() {
  const [filter, setFilter] = React.useState<Filter>("All")
  const shown = INVOICES.filter((i) => filter === "All" || i.status === filter)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{filter === "All" ? "Recent invoices" : `${filter} invoices`}</CardTitle>
        <CardDescription>
          {shown.length} of {INVOICES.length} from the last 30 days
        </CardDescription>
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Invoice options" />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Show</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={filter} onValueChange={(v) => setFilter(v as Filter)}>
                  {FILTERS.map((f) => (
                    <DropdownMenuRadioItem key={f} value={f}>
                      {f}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Export as CSV</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3">
          {shown.map((i) => (
            <li key={i.id} className="flex items-center gap-3">
              <div className="grid min-w-0 flex-1">
                <p className="truncate font-medium">{i.client}</p>
                <p className="text-xs text-muted-foreground">
                  #{i.id} · {i.status === "Paid" ? "Paid" : "Due"} {i.date}
                </p>
              </div>
              <p className="tabular-nums">{i.amount}</p>
              <Badge variant={i.status === "Overdue" ? "destructive" : i.status === "Paid" ? "secondary" : "outline"} className="w-16">
                {i.status}
              </Badge>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button variant="link" className="h-auto px-0" nativeButton={false} render={<a href="#invoices" />}>
          View all invoices
        </Button>
      </CardFooter>
    </Card>
  )
}
