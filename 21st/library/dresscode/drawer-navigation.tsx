"use client"

// A phone app's menu: the icon button opens a navigation drawer from the left (swipeDirection="left"), and a
// swipe back to the left closes it. Choosing a page marks it with aria-current, closes the drawer and
// updates the header; focus returns to the menu button.
import * as React from "react"
import { CalendarDays, ChartColumn, FolderKanban, Inbox, LogOut, Menu, Settings } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

const PAGES = [
  { id: "inbox", label: "Inbox", Icon: Inbox, count: 4, summary: "4 unread messages, 2 of them from clients." },
  { id: "projects", label: "Projects", Icon: FolderKanban, summary: "6 active projects; Fieldnote rebrand is due Friday." },
  { id: "calendar", label: "Calendar", Icon: CalendarDays, summary: "3 meetings today, the first at 10:00." },
  { id: "reports", label: "Reports", Icon: ChartColumn, summary: "November's hours and invoices are ready to export." },
  { id: "settings", label: "Settings", Icon: Settings, summary: "Workspace name, members, billing and security." },
]

export default function DrawerNavigationExample() {
  const [open, setOpen] = React.useState(false)
  const [page, setPage] = React.useState("inbox")
  const current = PAGES.find((p) => p.id === page) ?? PAGES[0]

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border">
      <header className="flex items-center gap-2 border-b px-2 py-2">
        <Drawer swipeDirection="left" open={open} onOpenChange={setOpen}>
          <DrawerTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
            <Menu />
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader className="flex-row items-center gap-3 md:gap-3">
              <Avatar>
                <AvatarFallback>MC</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <DrawerTitle className="truncate">Northwind Studio</DrawerTitle>
                <DrawerDescription className="truncate">Maya Chen, Admin</DrawerDescription>
              </div>
            </DrawerHeader>
            <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto p-2 pt-4">
              <ul className="grid gap-0.5">
                {PAGES.map(({ id, label, Icon, count }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      aria-current={id === page ? "page" : undefined}
                      onClick={(e) => {
                        e.preventDefault()
                        setPage(id)
                        setOpen(false)
                      }}
                      className={cn(
                        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50",
                        id === page && "bg-muted font-medium",
                      )}
                    >
                      <Icon className="size-4 text-muted-foreground" aria-hidden />
                      <span className="flex-1">{label}</span>
                      {count ? <Badge variant="secondary">{count}</Badge> : null}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <DrawerFooter className="border-t pt-4">
              <Button variant="ghost" className="justify-start">
                <LogOut data-icon="inline-start" />
                Sign out
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <h2 className="font-heading font-medium">{current.label}</h2>
      </header>
      <div className="grid gap-1 p-4 text-sm">
        <p aria-live="polite">{current.summary}</p>
        <p className="text-muted-foreground">Open the menu to switch pages.</p>
      </div>
    </div>
  )
}
