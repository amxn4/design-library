"use client"

// A payments page where Payouts is disabled until a bank account is verified. Base UI keeps a disabled tab
// focusable (aria-disabled, not the disabled attribute), so arrow keys still reach it, and aria-describedby
// points it at the visible reason under the list. Verifying turns the tab on and a live region says so.
import * as React from "react"
import { Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const PAYMENTS = [
  { id: "p1", who: "Harbor & Pine Co.", what: "Invoice 2041", amount: "$1,020.00" },
  { id: "p2", who: "Fennel Bakery", what: "Invoice 2039", amount: "$340.00" },
  { id: "p3", who: "Atlas Climbing Gym", what: "Invoice 2036", amount: "$2,450.00" },
]

export default function TabsDisabledExample() {
  const [verified, setVerified] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [tab, setTab] = React.useState("balance")

  function verify() {
    setBusy(true)
    window.setTimeout(() => {
      setBusy(false)
      setVerified(true)
    }, 1200)
  }

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as string)} className="w-full max-w-md">
      <TabsList className="w-full">
        <TabsTrigger value="balance">Balance</TabsTrigger>
        <TabsTrigger value="payouts" disabled={!verified} aria-describedby={verified ? undefined : "tabs-disabled-reason"}>
          {verified ? null : <Lock data-icon="inline-start" />}
          Payouts
        </TabsTrigger>
        <TabsTrigger value="payments">Payments</TabsTrigger>
      </TabsList>

      {verified ? null : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-dashed p-3">
          <p id="tabs-disabled-reason" className="min-w-0 flex-1 text-muted-foreground">
            Payouts open once your bank account is verified.
          </p>
          <Button size="sm" variant="outline" onClick={verify} disabled={busy}>
            {busy ? <Spinner data-icon="inline-start" /> : null}
            {busy ? "Verifying…" : "Verify bank account"}
          </Button>
        </div>
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {verified ? "Bank account verified. The Payouts tab is now available." : ""}
      </p>

      <TabsContent value="balance" className="grid gap-1 rounded-xl border p-4">
        <p className="text-muted-foreground">Available to pay out</p>
        <p className="font-heading text-3xl font-medium tabular-nums">$3,810.00</p>
        <p className="text-xs text-muted-foreground">$1,020.00 more arrives on Friday.</p>
      </TabsContent>
      <TabsContent value="payouts" className="grid gap-3 rounded-xl border p-4">
        <p className="text-muted-foreground">Payouts go to the account ending in 6789, every Monday.</p>
        <Button className="justify-self-start">Pay out $3,810.00 now</Button>
      </TabsContent>
      <TabsContent value="payments" className="rounded-xl border">
        <ul className="divide-y">
          {PAYMENTS.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <div className="grid min-w-0 flex-1">
                <p className="truncate font-medium">{p.who}</p>
                <p className="text-xs text-muted-foreground">{p.what}</p>
              </div>
              <p className="tabular-nums">{p.amount}</p>
            </li>
          ))}
        </ul>
      </TabsContent>
    </Tabs>
  )
}
