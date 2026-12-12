"use client"

// A shared folder's toolbar where search stays a magnifier button until you need it. The button expands into the
// search bar and moves focus into it; Escape on an empty bar folds it back and returns focus to the button, and
// leaving it empty folds it too, while a bar with text stays open so the filter stays visible. On phones the folder's
// name steps aside while the bar is open. The files filter as you type.
import * as React from "react"
import { ArrowDownUp, FileArchive, FileImage, FileJson, FileText, FileVideo, Search, Upload, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SearchBar, SearchBarClear, SearchBarField, SearchBarIcon, SearchBarInput } from "@/components/ui/search-bar"

type Kind = "image" | "doc" | "video" | "archive" | "data"
const ICONS: Record<Kind, LucideIcon> = { image: FileImage, doc: FileText, video: FileVideo, archive: FileArchive, data: FileJson }

const FILES: { name: string; kind: Kind; size: string; updated: string }[] = [
  { name: "Wordmark, primary.svg", kind: "image", size: "24 KB", updated: "Nov 28" },
  { name: "Wordmark, one color.svg", kind: "image", size: "19 KB", updated: "Nov 28" },
  { name: "Brand guidelines 2026.pdf", kind: "doc", size: "8.4 MB", updated: "Nov 21" },
  { name: "Launch film, 15 second cut.mp4", kind: "video", size: "42 MB", updated: "Nov 19" },
  { name: "Product photos, autumn.zip", kind: "archive", size: "310 MB", updated: "Nov 12" },
  { name: "Color tokens.json", kind: "data", size: "6 KB", updated: "Nov 10" },
  { name: "Press kit.pdf", kind: "doc", size: "3.1 MB", updated: "Oct 30" },
]

export default function SearchBarExpandableExample() {
  const [expanded, setExpanded] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  // Where focus goes once the toolbar has switched between the button and the bar.
  const focusNext = React.useRef<"input" | "button" | null>(null)

  React.useEffect(() => {
    if (focusNext.current === "input") inputRef.current?.focus()
    else if (focusNext.current === "button") buttonRef.current?.focus()
    focusNext.current = null
  }, [expanded])

  const expand = () => {
    focusNext.current = "input"
    setExpanded(true)
  }
  const collapse = (returnFocus: boolean) => {
    focusNext.current = returnFocus ? "button" : null
    setExpanded(false)
    setQuery("")
  }

  const q = query.trim().toLowerCase()
  const files = FILES.filter((f) => f.name.toLowerCase().includes(q))

  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-xl border bg-background">
      <div className="flex h-14 items-center gap-1 border-b px-3 sm:px-4">
        <div className={cn("min-w-0 flex-1 pr-2", expanded && "max-sm:hidden")}>
          <h2 className="truncate text-sm font-semibold">Brand assets</h2>
          <p className="truncate text-xs text-muted-foreground">Shared with Marketing · 7 files</p>
        </div>
        {expanded ? (
          <SearchBar
            label="Search brand assets"
            value={query}
            onValueChange={setQuery}
            className="flex-1 origin-right animate-in duration-200 fade-in-0 slide-in-from-right-4 motion-reduce:animate-none sm:max-w-64"
            onBlur={(event) => {
              if (!query && !event.currentTarget.contains(event.relatedTarget as Node | null)) collapse(false)
            }}
          >
            <SearchBarField className="bg-background">
              <SearchBarIcon />
              <SearchBarInput
                ref={inputRef}
                id="expandable-search-input"
                placeholder="Search files"
                aria-controls="expandable-files"
                onKeyDown={(event) => {
                  // With text, Escape clears it (SearchBarInput does that); on an empty bar it folds the bar away.
                  if (event.key === "Escape" && !query) {
                    event.preventDefault()
                    collapse(true)
                  }
                }}
              />
              <SearchBarClear />
            </SearchBarField>
          </SearchBar>
        ) : (
          <Button ref={buttonRef} variant="ghost" size="icon" aria-label="Search brand assets" onClick={expand}>
            <Search />
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label="Sort by name">
          <ArrowDownUp />
        </Button>
        <Button size="sm" className="ml-1 max-sm:w-7 max-sm:px-0">
          <Upload data-icon="inline-start" />
          <span className="sr-only sm:not-sr-only">Upload</span>
        </Button>
      </div>

      <p role="status" className="px-4 pt-3 text-xs text-muted-foreground">
        {q ? `${files.length} of ${FILES.length} files match “${query.trim()}”` : `${FILES.length} files, newest first`}
      </p>
      <ul id="expandable-files" aria-label="Files" className="px-2 pt-1 pb-2">
        {files.map((file) => {
          const Icon = ICONS[file.kind]
          return (
            <li key={file.name} className="flex items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-muted/50">
              <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="hidden w-16 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:block">{file.size}</span>
              <span className="w-12 shrink-0 text-right text-xs text-muted-foreground">{file.updated}</span>
            </li>
          )
        })}
        {files.length === 0 ? <li className="px-2 py-8 text-center text-sm text-muted-foreground">No files match. Check the spelling or try “pdf”.</li> : null}
      </ul>
    </div>
  )
}
