"use client"

// API reference sections as eight tabs. On a phone they don't fit, so the list sits in a row that scrolls
// sideways (overflow-x-auto, the list w-max) instead of wrapping or squashing the labels. When a tab is
// picked, the active one is scrolled into view, so a half-hidden tab slides in after a tap or the arrow keys.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const SECTIONS = [
  { id: "overview", label: "Overview", method: "", path: "https://api.northwind.dev/v2", note: "Every request is JSON over HTTPS and every response has a request id." },
  { id: "auth", label: "Authentication", method: "", path: "Authorization: Bearer <key>", note: "Send your secret key in the Authorization header. Test keys never touch live data." },
  { id: "customers", label: "Customers", method: "GET", path: "/v2/customers", note: "Lists customers, newest first, 20 to a page. Filter by email or created date." },
  { id: "invoices", label: "Invoices", method: "POST", path: "/v2/invoices", note: "Creates a draft invoice for a customer. Add line items before you finalize it." },
  { id: "payments", label: "Payments", method: "GET", path: "/v2/payments/:id", note: "Retrieves one payment with its status, amount, fee and the invoice it paid." },
  { id: "refunds", label: "Refunds", method: "POST", path: "/v2/refunds", note: "Refunds a payment in full or in part. Refunds over 90 days old are refused." },
  { id: "webhooks", label: "Webhooks", method: "POST", path: "/v2/webhook_endpoints", note: "Registers a URL for events such as invoice.paid. Each event is signed." },
  { id: "errors", label: "Errors", method: "", path: "HTTP 400, 401, 404, 409, 429", note: "Errors come back with a type, a message and the parameter that caused them." },
]

export default function TabsScrollExample() {
  const list = React.useRef<HTMLDivElement>(null)

  function reveal() {
    // After React has drawn the new active tab, bring it fully into the scrolling row.
    window.requestAnimationFrame(() => {
      list.current?.querySelector<HTMLElement>("[data-active]")?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" })
    })
  }

  return (
    <Tabs defaultValue="overview" onValueChange={reveal} className="w-full max-w-2xl min-w-0">
      <div className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        <TabsList ref={list} variant="line" className="w-max">
          {SECTIONS.map((s) => (
            <TabsTrigger key={s.id} value={s.id} className="flex-none px-2">
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {SECTIONS.map((s) => (
        <TabsContent key={s.id} value={s.id} className="grid gap-3 rounded-xl border p-4">
          <p className="font-heading text-base font-medium">{s.label}</p>
          <p className="text-muted-foreground">{s.note}</p>
          <div className="flex min-w-0 items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
            {s.method ? <Badge variant={s.method === "GET" ? "secondary" : "outline"}>{s.method}</Badge> : null}
            <code className="truncate text-xs">{s.path}</code>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  )
}
