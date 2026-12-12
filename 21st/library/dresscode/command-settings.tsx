"use client"

// A settings search that sits in the page. Groups keep the results sorted by area, and keywords give each
// setting the other words people type: "password" finds Two-step sign-in, "card" finds Payment method,
// "dark" finds Appearance. The list is always open here, so Command is used without a dialog or popover.
import * as React from "react"
import { Bell, CreditCard, KeyRound, Mail, Palette, Receipt, ShieldCheck, UserRound } from "lucide-react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command"

const GROUPS = [
  {
    heading: "Account",
    items: [
      { label: "Profile", Icon: UserRound, keywords: ["name", "photo", "avatar"] },
      { label: "Two-step sign-in", Icon: ShieldCheck, keywords: ["password", "security", "2fa", "authenticator"] },
      { label: "API keys", Icon: KeyRound, keywords: ["token", "developer"] },
    ],
  },
  {
    heading: "Billing",
    items: [
      { label: "Payment method", Icon: CreditCard, keywords: ["card", "visa", "bank"] },
      { label: "Invoices", Icon: Receipt, keywords: ["receipt", "tax", "vat"] },
    ],
  },
  {
    heading: "Preferences",
    items: [
      { label: "Appearance", Icon: Palette, keywords: ["theme", "dark", "light", "color"] },
      { label: "Notifications", Icon: Bell, keywords: ["alerts", "push"] },
      { label: "Email digest", Icon: Mail, keywords: ["newsletter", "weekly", "summary"] },
    ],
  },
]

export default function CommandSettingsExample() {
  const [opened, setOpened] = React.useState("")

  return (
    <div className="grid w-full max-w-sm gap-3">
      <Command label="Search settings" className="rounded-xl! border shadow-sm">
        <CommandInput placeholder="Search settings, try “password”" />
        <CommandList className="max-h-80">
          <CommandEmpty>No setting matches that.</CommandEmpty>
          {GROUPS.map((g, i) => (
            <React.Fragment key={g.heading}>
              {i > 0 ? <CommandSeparator /> : null}
              <CommandGroup heading={g.heading}>
                {g.items.map(({ label, Icon, keywords }) => (
                  <CommandItem key={label} keywords={keywords} onSelect={() => setOpened(`${g.heading}, ${label}`)}>
                    <Icon />
                    {label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </React.Fragment>
          ))}
        </CommandList>
      </Command>
      <p role="status" className="text-sm text-muted-foreground">
        {opened ? `Opened ${opened}` : "Pick a setting to open it."}
      </p>
    </div>
  )
}
