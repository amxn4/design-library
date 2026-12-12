"use client"

// Several toasts in a row: one reminder per overdue invoice, a beat apart. Sonner stacks them (three show,
// the rest wait), and the stack fans out while the pointer is over it or after Alt+T, which also pauses
// their timers so none closes while you read. Each row marks itself as it goes.
import * as React from "react"
import { Send } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

const OVERDUE = [
  { id: "INV-0142", client: "Fieldnote Coffee", amount: "$1,200.00", days: 12 },
  { id: "INV-0139", client: "Marlow & Pike", amount: "$860.00", days: 19 },
  { id: "INV-0137", client: "Atlas Bike Co.", amount: "$3,450.00", days: 24 },
  { id: "INV-0131", client: "Greywater Films", amount: "$540.00", days: 31 },
]

export default function ToastStackExample() {
  const [sent, setSent] = React.useState<string[]>([])
  const [sending, setSending] = React.useState(false)

  function sendAll() {
    setSending(true)
    OVERDUE.forEach((inv, i) => {
      window.setTimeout(() => {
        setSent((s) => [...s, inv.id])
        toast.success(`Reminder sent to ${inv.client}`, { description: `${inv.id}, ${inv.amount}, ${inv.days} days overdue` })
        if (i === OVERDUE.length - 1) setSending(false)
      }, 450 * (i + 1))
    })
  }

  const allSent = sent.length === OVERDUE.length

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Overdue invoices</CardTitle>
        <CardDescription>4 clients, $6,050.00 in total.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid divide-y">
          {OVERDUE.map((inv) => (
            <li key={inv.id} className="flex items-center gap-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{inv.client}</p>
                <p className="text-xs text-muted-foreground">
                  {inv.id} · {inv.days} days overdue
                </p>
              </div>
              {sent.includes(inv.id) ? <Badge variant="secondary">Reminded</Badge> : null}
              <span className="tabular-nums">{inv.amount}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button onClick={sendAll} disabled={sending || allSent}>
          <Send data-icon="inline-start" />
          {allSent ? "All reminded" : sending ? "Sending…" : "Send 4 reminders"}
        </Button>
        {allSent ? (
          <Button variant="ghost" onClick={() => setSent([])}>
            Reset
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  )
}
