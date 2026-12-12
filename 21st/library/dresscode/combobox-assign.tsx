"use client"

// Assigning a task. The combobox opens from a button that shows the assignee's avatar and name, with the
// search box inside the popup (ComboboxInput in ComboboxContent), the way issue trackers do it. Items are
// objects, so itemToStringLabel says which text to match on; email and role are searched too.
import * as React from "react"
import { Search } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox"
import { InputGroupAddon } from "@/components/ui/input-group"

type Person = { id: string; name: string; email: string; role: string; initials: string }

const TEAM: Person[] = [
  { id: "mc", name: "Maya Chen", email: "maya@northwind.studio", role: "Design lead", initials: "MC" },
  { id: "tr", name: "Tomás Ruiz", email: "tomas@northwind.studio", role: "Frontend", initials: "TR" },
  { id: "pn", name: "Priya Nair", email: "priya@northwind.studio", role: "Backend", initials: "PN" },
  { id: "jw", name: "Jonah Weiss", email: "jonah@northwind.studio", role: "QA", initials: "JW" },
  { id: "ao", name: "Ada Okafor", email: "ada@northwind.studio", role: "Product", initials: "AO" },
  { id: "lk", name: "Lena Kowalski", email: "lena@northwind.studio", role: "Frontend", initials: "LK" },
  { id: "sb", name: "Sam Becker", email: "sam@northwind.studio", role: "Support", initials: "SB" },
]

function matches(p: Person, query: string) {
  const q = query.trim().toLowerCase()
  return !q || [p.name, p.email, p.role].some((s) => s.toLowerCase().includes(q))
}

export default function ComboboxAssignExample() {
  const [assignee, setAssignee] = React.useState<Person | null>(TEAM[2])

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardDescription>PAY-219 · Payments</CardDescription>
        <CardTitle>Retry failed card payments after 24 hours</CardTitle>
      </CardHeader>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4">
        <span id="combobox-assign-label" className="text-sm text-muted-foreground">
          Assignee
        </span>
        <Combobox items={TEAM} value={assignee} onValueChange={setAssignee} itemToStringLabel={(p: Person) => p.name} filter={matches}>
          <ComboboxTrigger
            aria-labelledby="combobox-assign-label combobox-assign-value"
            render={<Button variant="outline" className="w-56 justify-between font-normal" />}
          >
            <span id="combobox-assign-value" className="flex min-w-0 items-center gap-2">
              <ComboboxValue>
                {(p: Person | null) =>
                  p ? (
                    <>
                      <Avatar size="sm" aria-hidden>
                        <AvatarFallback>{p.initials}</AvatarFallback>
                      </Avatar>
                      <span className="truncate">{p.name}</span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Unassigned</span>
                  )
                }
              </ComboboxValue>
            </span>
          </ComboboxTrigger>
          <ComboboxContent align="end" className="w-72">
            <ComboboxInput showTrigger={false} placeholder="Name, email or role" aria-label="Search people">
              <InputGroupAddon>
                <Search aria-hidden />
              </InputGroupAddon>
            </ComboboxInput>
            <ComboboxEmpty>No one on the team matches.</ComboboxEmpty>
            <ComboboxList>
              {(p: Person) => (
                <ComboboxItem key={p.id} value={p}>
                  <Avatar size="sm" aria-hidden>
                    <AvatarFallback>{p.initials}</AvatarFallback>
                  </Avatar>
                  <span className="grid min-w-0">
                    <span className="truncate">{p.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{p.role}</span>
                  </span>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 pt-4 text-sm">
        <p role="status" aria-live="polite" className="text-muted-foreground">
          {assignee ? `${assignee.name} gets an email about it.` : "Nobody is on this yet."}
        </p>
        {assignee ? (
          <Button variant="ghost" size="sm" onClick={() => setAssignee(null)}>
            Unassign
          </Button>
        ) : null}
      </div>
    </Card>
  )
}
