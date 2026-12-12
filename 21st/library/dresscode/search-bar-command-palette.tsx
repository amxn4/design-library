"use client"

// A time-tracking app's top bar where the search is a button drawn like the bar: SearchBarTrigger. A click, or ⌘K on a
// Mac and Ctrl K elsewhere, opens a CommandDialog (shadcn/ui's command menu) with the app's pages and actions. Arrow
// keys move, Enter runs one, Escape closes and focus goes back where it was. Picking a page changes the page below,
// with a check next to the current one; an action reports what it did in a live region.
import * as React from "react"
import { Clock, Download, FolderKanban, LayoutDashboard, Plus, Settings, Timer, UserPlus, Users, type LucideIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command"
import { SearchBarTrigger } from "@/components/ui/search-bar"

type Page = { id: string; label: string; icon: LucideIcon; blurb: string; keywords: string[] }
type Action = { id: string; label: string; icon: LucideIcon; done: string; page?: string; keywords: string[] }

const PAGES: Page[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, blurb: "31.5 hours logged this week, 2 budgets close to their limit.", keywords: ["home", "dashboard"] },
  { id: "projects", label: "Projects", icon: FolderKanban, blurb: "12 active projects, 3 of them due this month.", keywords: ["clients", "budgets"] },
  { id: "timesheets", label: "Timesheets", icon: Clock, blurb: "Log hours by project and send the week for approval.", keywords: ["hours", "time", "log"] },
  { id: "team", label: "Team", icon: Users, blurb: "8 people in the studio, 2 invites waiting for an answer.", keywords: ["people", "members"] },
  { id: "settings", label: "Settings", icon: Settings, blurb: "Studio name, billing rates and connected calendars.", keywords: ["preferences", "rates", "account"] },
]
const ACTIONS: Action[] = [
  { id: "new-project", label: "New project", icon: Plus, done: "Created “Untitled project”. It is at the top of Projects.", page: "projects", keywords: ["create", "add"] },
  { id: "timer", label: "Start a timer", icon: Timer, done: "Timer started for Riverside Clinic website.", keywords: ["track", "clock in"] },
  { id: "invite", label: "Invite a teammate", icon: UserPlus, done: "The invite form is open on Team.", page: "team", keywords: ["add person", "member"] },
  { id: "export", label: "Export this week’s timesheet", icon: Download, done: "Timesheet for Nov 30 – Dec 6 saved as a CSV file.", keywords: ["csv", "download", "report"] },
]

export default function SearchBarCommandPaletteExample() {
  const [open, setOpen] = React.useState(false)
  const [pageId, setPageId] = React.useState("overview")
  const [message, setMessage] = React.useState("")
  const page = PAGES.find((p) => p.id === pageId) ?? PAGES[0]

  const run = (next: { page?: string; done?: string }) => {
    setOpen(false)
    if (next.page) setPageId(next.page)
    setMessage(next.done ?? "")
  }

  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-xl border bg-background">
      <header className="flex items-center gap-3 border-b px-3 py-2.5 sm:gap-4 sm:px-4">
        <span className="shrink-0 text-sm font-semibold">Alder Studio</span>
        <SearchBarTrigger onClick={() => setOpen(true)} className="max-w-sm flex-1 sm:ml-auto max-sm:**:data-[slot=search-bar-keys]:hidden">
          Search or jump to…
        </SearchBarTrigger>
        <Avatar size="sm" className="ml-auto shrink-0 sm:ml-0">
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
      </header>

      <main className="px-4 py-6 sm:px-6">
        <p className="text-sm text-muted-foreground">Alder Studio</p>
        <h2 className="mt-1 font-heading text-2xl font-semibold tracking-tight">{page.label}</h2>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">{page.blurb}</p>
        <p className="mt-5 text-sm text-muted-foreground">Search finds pages and actions; its shortcut works from anywhere on this page.</p>
        <p role="status" className="mt-3 min-h-10 text-sm">
          {message ? <span className="inline-flex rounded-lg border bg-muted/50 px-3 py-2">{message}</span> : null}
        </p>
      </main>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search Alder Studio"
        description="Jump to a page or run an action."
        className="top-4 sm:top-12 sm:max-w-lg"
      >
        <Command loop>
          <CommandInput placeholder="Type a page or an action…" aria-label="Search pages and actions" />
          <CommandList className="max-h-[min(18rem,calc(100svh-7rem))]">
            <CommandEmpty>No pages or actions match.</CommandEmpty>
            <CommandGroup heading="Pages">
              {PAGES.map((p) => (
                <CommandItem key={p.id} value={p.label} keywords={p.keywords} data-checked={p.id === pageId} onSelect={() => run({ page: p.id })}>
                  <p.icon className="text-muted-foreground" aria-hidden="true" />
                  {p.label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              {ACTIONS.map((a) => (
                <CommandItem key={a.id} value={a.label} keywords={a.keywords} onSelect={() => run(a)}>
                  <a.icon className="text-muted-foreground" aria-hidden="true" />
                  {a.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}
