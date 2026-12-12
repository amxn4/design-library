"use client"

// An export menu where one format needs a higher plan. The PDF item is disabled, but Base UI keeps it in
// the arrow-key order, so keyboard users find it and hear why: the reason is part of the item's text, and
// a link to upgrade sits right after it. Picking a format shows a spinner on the button until it is ready.
import * as React from "react"
import { ChevronDown, Download, FileSpreadsheet, FileText, Sheet, Sparkles } from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
import { Spinner } from "@/components/ui/spinner"

export default function DropdownMenuExportExample() {
  const [busy, setBusy] = React.useState<string | null>(null)
  const [done, setDone] = React.useState("")

  function exportAs(format: string) {
    setBusy(format)
    setDone("")
    setTimeout(() => {
      setBusy(null)
      setDone(`report-december.${format.toLowerCase()} is ready`)
    }, 1200)
  }

  return (
    <div className="grid w-full max-w-sm justify-items-start gap-3">
      <p className="font-medium">Sales report, December</p>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" disabled={busy !== null} />}>
          {busy ? <Spinner data-icon="inline-start" /> : <Download data-icon="inline-start" />}
          {busy ? `Exporting ${busy}` : "Export"}
          <ChevronDown data-icon="inline-end" className="opacity-60" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-60">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Download as</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => exportAs("CSV")}>
              <Sheet />
              CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => exportAs("XLSX")}>
              <FileSpreadsheet />
              Excel
            </DropdownMenuItem>
            <DropdownMenuItem disabled>
              <FileText />
              PDF
              <Badge variant="outline" className="ml-auto">
                Pro plan
              </Badge>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<a href="#upgrade" />}>
            <Sparkles />
            Upgrade to export PDF
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p role="status" className="text-sm text-muted-foreground">
        {done}
      </p>
    </div>
  )
}
