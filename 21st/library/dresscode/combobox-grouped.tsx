"use client"

// Sending a test webhook. The event list is grouped by resource: items is an array of groups, the list's
// function child draws a ComboboxGroup with a ComboboxLabel per group, and ComboboxCollection draws that
// group's items. Typing filters inside every group at once and drops the groups left empty.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
} from "@/components/ui/combobox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

type EventType = { value: string; label: string }
type Group = { value: string; items: EventType[] }

const events = (...names: string[]) => names.map((n) => ({ value: n, label: n }))

const GROUPS: Group[] = [
  { value: "Invoices", items: events("invoice.created", "invoice.finalized", "invoice.paid", "invoice.payment_failed", "invoice.voided") },
  { value: "Customers", items: events("customer.created", "customer.updated", "customer.deleted") },
  { value: "Subscriptions", items: events("subscription.created", "subscription.renewed", "subscription.past_due", "subscription.canceled") },
  { value: "Payouts", items: events("payout.created", "payout.paid", "payout.failed") },
]

export default function ComboboxGroupedExample() {
  const [event, setEvent] = React.useState<EventType | null>(null)
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle")

  function send() {
    setState("sending")
    window.setTimeout(() => setState("sent"), 900)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Send a test event</CardTitle>
        <CardDescription className="truncate">To https://api.mesacoffee.com/hooks/billing</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="combobox-grouped-event">Event</FieldLabel>
          <Combobox
            items={GROUPS}
            value={event}
            onValueChange={(v) => {
              setEvent(v)
              setState("idle")
            }}
          >
            <ComboboxInput id="combobox-grouped-event" placeholder="Search events, e.g. paid" className="w-full" />
            <ComboboxContent>
              <ComboboxEmpty>No event by that name.</ComboboxEmpty>
              <ComboboxList>
                {(group: Group, index: number) => (
                  <ComboboxGroup key={group.value} items={group.items}>
                    {index > 0 ? <ComboboxSeparator /> : null}
                    <ComboboxLabel>{group.value}</ComboboxLabel>
                    <ComboboxCollection>
                      {(e: EventType) => (
                        <ComboboxItem key={e.value} value={e} className="font-mono text-xs">
                          {e.label}
                        </ComboboxItem>
                      )}
                    </ComboboxCollection>
                  </ComboboxGroup>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <p role="status" aria-live="polite" className="min-w-0 truncate text-sm text-muted-foreground">
          {state === "sent" && event ? `Sent ${event.label}: 200 OK in 182 ms` : state === "sending" ? "Sending…" : ""}
        </p>
        <Button disabled={!event || state === "sending"} onClick={send} className="shrink-0">
          {state === "sending" ? <Spinner data-icon="inline-start" aria-hidden /> : null}
          Send test
        </Button>
      </CardFooter>
    </Card>
  )
}
