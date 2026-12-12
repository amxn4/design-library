"use client"

// Archive now, undo from the toast. The row leaves the list at once (no "Are you sure?"), and the toast's
// action puts it back in the same place. The archived ids live in a Set, so undo only has to remove one.
import * as React from "react"
import { Archive, Inbox } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const MAIL = [
  { id: "m1", from: "Lena Ortiz", subject: "Contract for the March shoot", time: "9:41" },
  { id: "m2", from: "Jonah Kim", subject: "Re: homepage copy, second pass", time: "8:15" },
  { id: "m3", from: "Payouts", subject: "$2,480.00 is on its way to your bank", time: "Tue" },
  { id: "m4", from: "Studio calendar", subject: "Walkthrough moved to Friday, 10:00", time: "Mon" },
]

export default function ToastUndoExample() {
  const [archived, setArchived] = React.useState<Set<string>>(() => new Set())
  const inbox = MAIL.filter((m) => !archived.has(m.id))

  function archive(id: string, subject: string) {
    setArchived((s) => new Set(s).add(id))
    toast("Conversation archived", {
      description: subject,
      action: {
        label: "Undo",
        onClick: () =>
          setArchived((s) => {
            const next = new Set(s)
            next.delete(id)
            return next
          }),
      },
    })
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Inbox</CardTitle>
        <CardDescription>{inbox.length ? `${inbox.length} conversations` : "Nothing left to read."}</CardDescription>
      </CardHeader>
      <CardContent>
        {inbox.length ? (
          <ul className="-mx-2 grid">
            {inbox.map((m) => (
              <li key={m.id} className="group flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/60">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                  {m.from[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <p className="truncate text-sm font-medium">{m.from}</p>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">{m.time}</span>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{m.subject}</p>
                </div>
                <Button variant="ghost" size="icon-sm" aria-label={`Archive: ${m.subject}`} onClick={() => archive(m.id, m.subject)}>
                  <Archive />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid justify-items-center gap-3 py-6 text-center">
            <Inbox className="size-6 text-muted-foreground" aria-hidden />
            <Button variant="outline" size="sm" onClick={() => setArchived(new Set())}>
              Move all back to Inbox
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
