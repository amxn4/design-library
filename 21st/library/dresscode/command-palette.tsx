"use client"

// A Ctrl K (⌘K on a Mac) command palette. CommandDialog opens from the search button or the shortcut;
// typing filters pages, actions and themes, the arrow keys move the highlight and Enter runs it. Running
// an item closes the palette, returns focus to where it was, and the result shows under the button. The
// letters beside the actions are shortcuts that also work with the palette closed.
import * as React from "react"
import { CreditCard, FileText, LayoutDashboard, Monitor, Moon, Plus, Search, Settings, Sun, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

const PAGES = [
  { label: "Dashboard", Icon: LayoutDashboard },
  { label: "Invoices", Icon: FileText },
  { label: "Billing", Icon: CreditCard },
  { label: "Settings", Icon: Settings },
]
const ACTIONS = [
  { label: "New invoice", Icon: Plus, keys: "N" },
  { label: "Invite a teammate", Icon: UserPlus, keys: "I" },
]
const THEMES = [
  { label: "Light", Icon: Sun },
  { label: "Dark", Icon: Moon },
  { label: "System", Icon: Monitor },
]

// ⌘ on Apple keyboards, Ctrl elsewhere: the server render says Ctrl and a Mac swaps in ⌘ after hydration.
const subscribeNever = () => () => {}
const useIsMac = () =>
  React.useSyncExternalStore(
    subscribeNever,
    () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent),
    () => false,
  )

export default function CommandPaletteExample() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState("")
  const mac = useIsMac()

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
        return
      }
      // The single-key shortcuts listed in the palette work anywhere but in a text field.
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]")
      const action = ACTIONS.find((a) => a.keys === e.key.toUpperCase())
      if (action && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) setLast(action.label)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  function run(what: string) {
    setLast(what)
    setOpen(false)
  }

  return (
    <div className="grid w-full max-w-sm justify-items-center gap-3">
      <Button variant="outline" className="w-full justify-start text-muted-foreground" onClick={() => setOpen(true)}>
        <Search data-icon="inline-start" />
        Search or run a command
        <KbdGroup className="ml-auto">
          <Kbd>{mac ? "⌘" : "Ctrl"}</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {last ? `Ran: ${last}` : "Press the button or the shortcut."}
      </p>

      <CommandDialog open={open} onOpenChange={setOpen} title="Command palette" description="Search pages and run actions">
        <Command>
          <CommandInput placeholder="Type a command or search" />
          <CommandList>
            <CommandEmpty>Nothing matches. Try a page name.</CommandEmpty>
            <CommandGroup heading="Pages">
              {PAGES.map(({ label, Icon }) => (
                <CommandItem key={label} onSelect={() => run(`Go to ${label}`)}>
                  <Icon />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              {ACTIONS.map(({ label, Icon, keys }) => (
                <CommandItem key={label} onSelect={() => run(label)}>
                  <Icon />
                  {label}
                  <CommandShortcut>{keys}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Theme">
              {THEMES.map(({ label, Icon }) => (
                <CommandItem key={label} value={`Theme ${label}`} onSelect={() => run(`${label} theme`)}>
                  <Icon />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}
