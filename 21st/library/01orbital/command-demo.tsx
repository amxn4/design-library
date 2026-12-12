"use client"

import { useState } from "react"
import {
  CubeIcon,
  DownloadSimpleIcon,
  GearIcon,
  PaletteIcon,
  PlusIcon,
  UsersIcon,
} from "@phosphor-icons/react/ssr"

import { Text } from "@/components/text/text"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

// The copy: change text here, not in the markup.
const COPY = {
  placeholder: "Type a command or search...",
  inputLabel: "Search commands",
  ran: (label: string) => `Ran: ${label}.`,
  empty: "No results found.",
  create: "Create",
  go: "Go to",
} as const

const CREATE = [
  { icon: PlusIcon, label: "New scene", shortcut: "⌘N" },
  { icon: CubeIcon, label: "New block", shortcut: "⌘B" },
  { icon: DownloadSimpleIcon, label: "Export as PNG", shortcut: "⌘E" },
] as const

const GO_TO = [
  { icon: PaletteIcon, label: "Palettes", disabled: false },
  { icon: UsersIcon, label: "Team", disabled: false },
  { icon: GearIcon, label: "Settings", disabled: true },
] as const

/** A command palette: type to filter grouped actions; disabled items are
 * skipped by the keyboard. */
export default function CommandDemo() {
  // The last command chosen, shown under the palette.
  const [ran, setRan] = useState("")

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Command className="rounded-lg border">
        <CommandInput
          placeholder={COPY.placeholder}
          aria-label={COPY.inputLabel}
        />
        <CommandList>
          <CommandEmpty>{COPY.empty}</CommandEmpty>
          <CommandGroup heading={COPY.create}>
            {CREATE.map((item) => (
              <CommandItem
                key={item.label}
                onSelect={() => setRan(COPY.ran(item.label))}
              >
                <item.icon />
                <span>{item.label}</span>
                <CommandShortcut>{item.shortcut}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading={COPY.go}>
            {GO_TO.map((item) => (
              <CommandItem
                key={item.label}
                disabled={item.disabled}
                onSelect={() => setRan(COPY.ran(item.label))}
              >
                <item.icon />
                <span>{item.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
      <Text size="sm" variant="muted" role="status">
        {ran}
      </Text>
    </div>
  )
}
