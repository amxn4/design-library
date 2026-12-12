"use client"

// Icons placed with data-icon (the padding on that side shrinks to fit), a keyboard shortcut after a label,
// and a menu button whose chevron turns while its menu is open (aria-expanded on the button).
import { ChevronDown, Download, FileText, Search, Sheet } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

export default function ButtonIconsExample() {
  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline">
          <Download data-icon="inline-start" />
          Download invoice
        </Button>
        <Button variant="outline" className="w-56 justify-start text-muted-foreground">
          <Search data-icon="inline-start" />
          Search docs
          <KbdGroup className="ml-auto">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button className="group" />}>
            Export
            <ChevronDown data-icon="inline-end" className="transition-transform group-aria-expanded:rotate-180" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem>
              <FileText />
              PDF
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Sheet />
              CSV
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="secondary" size="sm">
          <FileText data-icon="inline-start" />
          Attach file
        </Button>
      </div>
    </div>
  )
}
