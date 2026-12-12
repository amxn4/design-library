"use client"

// A file's menu with submenus. "Move to" lists folders and "Share" lists people, each in a submenu that
// opens to the side with the Right arrow (or on hover) and closes with Left. The shortcuts shown beside
// Rename and Duplicate work too, as long as focus isn't in a text field.
import * as React from "react"
import { Copy, FileText, Folder, FolderInput, MoreVertical, Pencil, Share2, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const FOLDERS = ["Contracts", "Invoices 2026", "Design", "Archive"]
const PEOPLE = ["Priya Shah", "Daniel Ortiz", "Elena Varga"]
const RENAMING = "Renaming Lease agreement.pdf"
const DUPLICATED = "Lease agreement copy.pdf created"

export default function DropdownMenuSubmenuExample() {
  const [folder, setFolder] = React.useState("Contracts")
  const [news, setNews] = React.useState("")

  const rename = () => setNews(RENAMING)
  const duplicate = () => setNews(DUPLICATED)

  // The shortcuts shown in the menu, anywhere but in a text field.
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]")) return
      if (e.key === "F2") {
        e.preventDefault()
        setNews(RENAMING)
      } else if (e.key.toLowerCase() === "d" && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault()
        setNews(DUPLICATED)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center gap-3 rounded-lg border p-3">
        <FileText className="size-5 text-muted-foreground" />
        <div className="grid min-w-0 flex-1 text-sm">
          <span className="truncate font-medium">Lease agreement.pdf</span>
          <span className="text-muted-foreground">{folder}, 240 KB</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Actions for Lease agreement.pdf" />}>
            <MoreVertical />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={rename}>
              <Pencil />
              Rename
              <DropdownMenuShortcut>F2</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={duplicate}>
              <Copy />
              Duplicate
              <DropdownMenuShortcut>Ctrl D</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <FolderInput />
                Move to
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-44">
                {FOLDERS.map((f) => (
                  <DropdownMenuItem
                    key={f}
                    disabled={f === folder}
                    onClick={() => {
                      setFolder(f)
                      setNews(`Moved to ${f}`)
                    }}
                  >
                    <Folder />
                    {f}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Share2 />
                Share
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-44">
                {PEOPLE.map((p) => (
                  <DropdownMenuItem key={p} onClick={() => setNews(`Shared with ${p}`)}>
                    <UserRound />
                    {p}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {news || "Open the menu, or press F2."}
      </p>
    </div>
  )
}
