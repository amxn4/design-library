"use client"

// An inbox whose tabs carry an icon and an unread count. The icon is placed with data-icon, the count is a
// Badge inside the trigger with a screen-reader word after it ("12 unread"), and the counts are state:
// opening a message or "Mark all read" lowers them, and a live region says what changed.
import * as React from "react"
import { Archive, AtSign, Inbox } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

type Box = "inbox" | "mentions" | "archived"
type Message = { id: string; box: Box; from: string; subject: string; when: string; unread: boolean }

const START: Message[] = [
  { id: "m1", box: "inbox", from: "Leo Park", subject: "Invoice 2041 is paid", when: "9:41", unread: true },
  { id: "m2", box: "inbox", from: "Ines Duarte", subject: "Draft of the March report", when: "8:15", unread: true },
  { id: "m3", box: "inbox", from: "Billing", subject: "Your receipt for December", when: "Mon", unread: false },
  { id: "m4", box: "mentions", from: "Leo Park", subject: "@Maya can you check the totals?", when: "Tue", unread: true },
  { id: "m5", box: "archived", from: "Ines Duarte", subject: "Kickoff notes", when: "Nov 28", unread: false },
]

const BOXES: { id: Box; label: string; Icon: typeof Inbox }[] = [
  { id: "inbox", label: "Inbox", Icon: Inbox },
  { id: "mentions", label: "Mentions", Icon: AtSign },
  { id: "archived", label: "Archived", Icon: Archive },
]

export default function TabsInboxExample() {
  const [messages, setMessages] = React.useState(START)
  const [box, setBox] = React.useState<Box>("inbox")
  const [news, setNews] = React.useState("")
  const unread = (b: Box) => messages.filter((m) => m.box === b && m.unread).length

  function open(id: string) {
    setMessages((all) => all.map((m) => (m.id === id ? { ...m, unread: false } : m)))
  }

  function markAllRead() {
    const label = BOXES.find((b) => b.id === box)?.label
    setMessages((all) => all.map((m) => (m.box === box ? { ...m, unread: false } : m)))
    setNews(`Everything in ${label} is marked read.`)
  }

  return (
    <Tabs value={box} onValueChange={(v) => setBox(v as Box)} className="w-full max-w-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList>
          {BOXES.map(({ id, label, Icon }) => {
            const n = unread(id)
            return (
              <TabsTrigger key={id} value={id} className="px-2">
                <Icon data-icon="inline-start" className="max-sm:hidden" />
                {label}
                {n > 0 ? (
                  <Badge variant="secondary" className="h-4 min-w-4 px-1 tabular-nums">
                    {n}
                    <span className="sr-only"> unread</span>
                  </Badge>
                ) : null}
              </TabsTrigger>
            )
          })}
        </TabsList>
        <Button variant="ghost" size="sm" disabled={unread(box) === 0} onClick={markAllRead}>
          Mark all read
        </Button>
      </div>

      {BOXES.map(({ id, label }) => {
        const list = messages.filter((m) => m.box === id)
        return (
          <TabsContent key={id} value={id}>
            {list.length ? (
              <ul className="divide-y rounded-lg border">
                {list.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => open(m.id)}
                      className="flex w-full items-center gap-3 p-3 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <span className={cn("size-2 shrink-0 rounded-full", m.unread ? "bg-primary" : "bg-transparent")} aria-hidden />
                      <span className="grid min-w-0 flex-1 gap-0.5">
                        <span className={cn("truncate", m.unread && "font-medium")}>{m.from}</span>
                        <span className="truncate text-muted-foreground">{m.subject}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">{m.when}</span>
                      {m.unread ? <span className="sr-only">Unread</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">Nothing in {label}.</p>
            )}
          </TabsContent>
        )
      })}
      <p role="status" aria-live="polite" className="sr-only">
        {news}
      </p>
    </Tabs>
  )
}
