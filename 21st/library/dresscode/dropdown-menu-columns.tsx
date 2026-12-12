"use client"

// A "Columns" menu that shows and hides table columns. Checkbox items stay open when clicked (Base UI's
// default for them), so several columns can be switched in one go. Name can't be hidden: its item is
// checked and disabled, and Base UI keeps a disabled item reachable with the arrow keys.
import * as React from "react"
import { Columns3 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const COLUMNS = [
  { id: "email", label: "Email" },
  { id: "plan", label: "Plan" },
  { id: "seats", label: "Seats" },
  { id: "joined", label: "Joined" },
] as const
type Col = (typeof COLUMNS)[number]["id"]

const ROWS: Record<Col | "name", string>[] = [
  { name: "Harbor & Pine", email: "ops@harborpine.example", plan: "Team", seats: "12", joined: "Mar 2025" },
  { name: "Fennel Bakery", email: "hello@fennel.example", plan: "Pro", seats: "3", joined: "Jul 2025" },
  { name: "Atlas Gym", email: "desk@atlas.example", plan: "Pro", seats: "5", joined: "Sep 2025" },
]

export default function DropdownMenuColumnsExample() {
  const [shown, setShown] = React.useState<Col[]>(["plan", "seats"])
  const cols = COLUMNS.filter((c) => shown.includes(c.id))

  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium">Customers</p>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
            <Columns3 data-icon="inline-start" />
            Columns
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Show columns</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked disabled>
                Name
                <span className="ml-auto text-xs text-muted-foreground">Always</span>
              </DropdownMenuCheckboxItem>
              {COLUMNS.map((c) => (
                <DropdownMenuCheckboxItem
                  key={c.id}
                  checked={shown.includes(c.id)}
                  onCheckedChange={(on) => setShown((s) => (on ? COLUMNS.map((x) => x.id).filter((id) => id === c.id || s.includes(id)) : s.filter((id) => id !== c.id)))}
                >
                  {c.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-3">Name</TableHead>
              {cols.map((c) => (
                <TableHead key={c.id} className={c.id === "seats" ? "text-right" : undefined}>
                  {c.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((r) => (
              <TableRow key={r.name}>
                <TableCell className="pl-3 font-medium">{r.name}</TableCell>
                {cols.map((c) => (
                  <TableCell key={c.id} className={c.id === "seats" ? "text-right tabular-nums" : "text-muted-foreground"}>
                    {r[c.id]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
