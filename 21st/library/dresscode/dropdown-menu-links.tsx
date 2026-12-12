"use client"

// A help menu whose items are links. render={<a href="..." />} makes each item a real <a> that keeps the
// menu item's role, keyboard behavior and look; links that leave the site open in a new tab, say so with
// an icon and a hidden "opens in a new tab", and use rel="noreferrer".
import { BookOpen, CircleHelp, ExternalLink, Keyboard, LifeBuoy, Megaphone } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const INSIDE = [
  { label: "Keyboard shortcuts", href: "#shortcuts", Icon: Keyboard },
  { label: "What's new", href: "#changelog", Icon: Megaphone },
]
const OUTSIDE = [
  { label: "shadcn/ui docs", href: "https://ui.shadcn.com/docs", Icon: BookOpen },
  { label: "Base UI menu", href: "https://base-ui.com/react/components/menu", Icon: LifeBuoy },
]

export default function DropdownMenuLinksExample() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-card-foreground">
      <p className="font-medium">Dashboard</p>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
          <CircleHelp data-icon="inline-start" />
          Help
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>In this app</DropdownMenuLabel>
            {INSIDE.map(({ label, href, Icon }) => (
              <DropdownMenuItem key={label} render={<a href={href} />}>
                <Icon />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>On the web</DropdownMenuLabel>
            {OUTSIDE.map(({ label, href, Icon }) => (
              <DropdownMenuItem key={label} render={<a href={href} target="_blank" rel="noreferrer" />}>
                <Icon />
                {label}
                <ExternalLink className="ml-auto text-muted-foreground" />
                <span className="sr-only"> (opens in a new tab)</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
