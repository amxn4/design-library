"use client"

// Unread counts on an icon button and in a side nav. The bell's count sits on its corner and is hidden from
// screen readers because the button's label already says it ("Notifications, 3 unread"); the nav counts
// add the word "unread" for them. Counts over 99 show as 99+. Opening a folder clears its count.
import * as React from "react"
import { Bell, FileText, Inbox, Send } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const FOLDERS = [
  { id: "inbox", label: "Inbox", Icon: Inbox, unread: 128 },
  { id: "drafts", label: "Drafts", Icon: FileText, unread: 3 },
  { id: "sent", label: "Sent", Icon: Send, unread: 0 },
]

const cap = (n: number) => (n > 99 ? "99+" : String(n))

export default function BadgeCountsExample() {
  const [alerts, setAlerts] = React.useState(3)
  const [unread, setUnread] = React.useState<Record<string, number>>(Object.fromEntries(FOLDERS.map((f) => [f.id, f.unread])))
  const [open, setOpen] = React.useState("sent")

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border bg-card text-card-foreground">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <p className="font-medium">Mail</p>
        <Button variant="ghost" size="icon" className="relative" aria-label={alerts ? `Notifications, ${alerts} unread` : "Notifications"} onClick={() => setAlerts(0)}>
          <Bell />
          {alerts > 0 ? (
            <Badge aria-hidden className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[10px] tabular-nums">
              {cap(alerts)}
            </Badge>
          ) : null}
        </Button>
      </div>
      <nav aria-label="Folders" className="grid gap-0.5 p-2">
        {FOLDERS.map(({ id, label, Icon }) => {
          const n = unread[id]
          return (
            <Button
              key={id}
              variant="ghost"
              aria-current={open === id ? "page" : undefined}
              className={cn("justify-start", open === id && "bg-muted")}
              onClick={() => {
                setOpen(id)
                setUnread((u) => ({ ...u, [id]: 0 }))
              }}
            >
              <Icon data-icon="inline-start" />
              {label}
              {n > 0 ? (
                <Badge variant={id === "inbox" ? "default" : "outline"} className="ml-auto tabular-nums">
                  {cap(n)}
                  <span className="sr-only"> unread</span>
                </Badge>
              ) : null}
            </Button>
          )
        })}
      </nav>
      <p className="border-t px-4 py-3 text-sm text-muted-foreground">Open a folder or the bell to clear its count.</p>
    </div>
  )
}
