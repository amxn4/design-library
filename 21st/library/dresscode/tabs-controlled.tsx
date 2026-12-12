"use client"

// A new-invoice form in three tabs with Back and Next. The tabs are controlled (value + onValueChange) and the
// value lives in the address as ?tab=, so a reload or a shared link opens the same step. useSyncExternalStore
// reads it (the server render gets the first step) and history.replaceState writes it without a reload.
// In Next.js, use useSearchParams() and router.replace() the same way.
import * as React from "react"
import { ChevronLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const STEPS = [
  { id: "client", label: "Client" },
  { id: "items", label: "Items" },
  { id: "review", label: "Review" },
] as const
type Step = (typeof STEPS)[number]["id"]
const isStep = (v: string | null): v is Step => STEPS.some((s) => s.id === v)

// The ?tab= value as a tiny store: read from the address, told about changes by popstate and by setTab below.
const EVENT = "tabs-controlled-change"
function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange)
  window.addEventListener(EVENT, onChange)
  return () => {
    window.removeEventListener("popstate", onChange)
    window.removeEventListener(EVENT, onChange)
  }
}
function readTab(): Step {
  const v = new URLSearchParams(window.location.search).get("tab")
  return isStep(v) ? v : "client"
}
function setTab(step: Step) {
  const url = new URL(window.location.href)
  url.searchParams.set("tab", step)
  window.history.replaceState(window.history.state, "", url)
  window.dispatchEvent(new Event(EVENT))
}

export default function TabsControlledExample() {
  const tab = React.useSyncExternalStore(subscribe, readTab, () => "client" as Step)
  const [client, setClient] = React.useState("Harbor & Pine Co.")
  const [hours, setHours] = React.useState(12)
  const rate = 85
  const index = STEPS.findIndex((s) => s.id === tab)

  return (
    <div className="grid w-full max-w-md gap-3">
      <Tabs value={tab} onValueChange={(v) => isStep(v) && setTab(v)}>
        <TabsList className="w-full">
          {STEPS.map((s, i) => (
            <TabsTrigger key={s.id} value={s.id}>
              <span className="text-muted-foreground tabular-nums">{i + 1}.</span>
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="rounded-xl border p-4">
          <TabsContent value="client" className="grid gap-2">
            <Label htmlFor="tabs-controlled-client">Bill to</Label>
            <Input id="tabs-controlled-client" value={client} onChange={(e) => setClient(e.target.value)} />
            <p className="text-xs text-muted-foreground">The client&apos;s name as it should appear on the invoice.</p>
          </TabsContent>
          <TabsContent value="items" className="grid gap-2">
            <Label htmlFor="tabs-controlled-hours">Design work, hours</Label>
            <Input
              id="tabs-controlled-hours"
              type="number"
              min={1}
              value={hours}
              onChange={(e) => setHours(Math.max(1, Number(e.target.value) || 1))}
            />
            <p className="text-xs text-muted-foreground">${rate} an hour.</p>
          </TabsContent>
          <TabsContent value="review" className="grid gap-1">
            <p className="text-muted-foreground">Invoice for</p>
            <p className="font-medium">{client || "No client yet"}</p>
            <p className="mt-2 font-heading text-2xl font-medium tabular-nums">${(hours * rate).toLocaleString("en-US")}.00</p>
            <p className="text-xs text-muted-foreground">
              {hours} hours at ${rate}. Due in 14 days.
            </p>
          </TabsContent>
        </div>
      </Tabs>

      <div className="flex items-center gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setTab(STEPS[index - 1].id)}>
          <ChevronLeft data-icon="inline-start" />
          Back
        </Button>
        {index < STEPS.length - 1 ? (
          <Button className="ml-auto" onClick={() => setTab(STEPS[index + 1].id)}>
            Next: {STEPS[index + 1].label}
          </Button>
        ) : (
          <Button className="ml-auto">Send invoice</Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Address now ends in <code className="rounded bg-muted px-1 py-0.5">?tab={tab}</code>
      </p>
    </div>
  )
}
