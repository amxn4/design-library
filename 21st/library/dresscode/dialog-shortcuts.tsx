"use client"

// A keyboard shortcuts modal that opens with "?", the way many apps do. A keydown listener on the document
// sets the controlled open state, but not while you're typing in a field. A search box filters the list as
// you type. The button opens the same modal for people who don't know the key yet.
import * as React from "react"
import { Keyboard, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

const GROUPS = [
  {
    name: "Navigation",
    items: [
      { label: "Search everything", keys: ["Ctrl", "K"] },
      { label: "Go to inbox", keys: ["G", "I"] },
      { label: "Go to projects", keys: ["G", "P"] },
      { label: "Next item", keys: ["J"] },
      { label: "Previous item", keys: ["K"] },
    ],
  },
  {
    name: "Tasks",
    items: [
      { label: "New task", keys: ["C"] },
      { label: "Assign to me", keys: ["I"] },
      { label: "Set due date", keys: ["D"] },
      { label: "Mark as done", keys: ["Ctrl", "Enter"] },
    ],
  },
  {
    name: "View",
    items: [
      { label: "Toggle sidebar", keys: ["Ctrl", "B"] },
      { label: "Show shortcuts", keys: ["?"] },
    ],
  },
]

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
}

export default function DialogShortcutsExample() {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target)) {
        e.preventDefault()
        setOpen(true)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  const q = query.trim().toLowerCase()
  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q)) })).filter((g) => g.items.length)

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Work faster with the keyboard</CardTitle>
        <CardDescription>Click this frame, then press ? to see every shortcut.</CardDescription>
      </CardHeader>
      <CardContent>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (!o) setQuery("")
          }}
        >
          <DialogTrigger render={<Button variant="outline" />}>
            <Keyboard data-icon="inline-start" />
            Keyboard shortcuts
            <Kbd className="ml-1">?</Kbd>
          </DialogTrigger>
          <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_auto_minmax(0,1fr)] sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Keyboard shortcuts</DialogTitle>
              <DialogDescription>Press ? anywhere outside a text field to open this list.</DialogDescription>
            </DialogHeader>
            <InputGroup>
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Filter shortcuts"
                placeholder="Filter shortcuts"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </InputGroup>
            <div className="-mx-4 -mb-4 overflow-y-auto px-4 pb-4">
              {groups.length ? (
                groups.map((g) => (
                  <section key={g.name} className="grid gap-1 pt-2 first:pt-0">
                    <h3 className="text-xs font-medium text-muted-foreground">{g.name}</h3>
                    <dl className="grid">
                      {g.items.map((i) => (
                        <div key={i.label} className="flex items-center justify-between gap-4 border-b py-2 last:border-b-0">
                          <dt>{i.label}</dt>
                          <dd>
                            <KbdGroup>
                              {i.keys.map((k) => (
                                <Kbd key={k}>{k}</Kbd>
                              ))}
                            </KbdGroup>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ))
              ) : (
                <p role="status" className="py-6 text-center text-muted-foreground">
                  No shortcut matches &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
