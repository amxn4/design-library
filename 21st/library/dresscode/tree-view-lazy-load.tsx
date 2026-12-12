"use client"

// A storage bucket whose folders fetch their contents the first time they open. Folders are items with
// hasChildren; loadChildren returns a promise (a fake request of about a second here). While it runs the
// chevron turns into a spinner, the item is aria-busy and a live region says "Loading products…". The
// archive folder fails the first time: it closes again, its row shows a warning, and Retry (or opening it
// again) asks once more.
import * as React from "react"
import { BracesIcon, FileImageIcon, FileTextIcon, FolderIcon, FolderOpenIcon, RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { TreeView, TreeViewItemIcon, TreeViewItemLabel, TreeViewItemMeta, type TreeViewItem } from "@/components/ui/tree-view"

type MediaItem = TreeViewItem<{ size?: string }>

const folder = (id: string, label: string): MediaItem => ({ id, label, hasChildren: true })
const file = (id: string, label: string, size: string): MediaItem => ({ id, label, size })

const ROOT: MediaItem[] = [folder("campaigns", "campaigns"), folder("products", "products"), folder("archive-2025", "archive-2025"), folder("brand", "brand")]

// What the server answers for each folder.
const SERVER: Record<string, MediaItem[]> = {
  campaigns: [
    folder("campaigns/spring-sale", "spring-sale"),
    folder("campaigns/holiday", "holiday"),
    file("campaigns/newsletter-header.webp", "newsletter-header.webp", "212 KB"),
  ],
  "campaigns/spring-sale": [
    file("campaigns/spring-sale/banner-1200x628.webp", "banner-1200x628.webp", "148 KB"),
    file("campaigns/spring-sale/story-1080x1920.webp", "story-1080x1920.webp", "236 KB"),
    file("campaigns/spring-sale/copy.md", "copy.md", "3 KB"),
  ],
  "campaigns/holiday": [
    file("campaigns/holiday/gift-guide.webp", "gift-guide.webp", "301 KB"),
    file("campaigns/holiday/copy.md", "copy.md", "4 KB"),
  ],
  products: [
    file("products/sweater-moss.webp", "sweater-moss.webp", "186 KB"),
    file("products/sweater-oat.webp", "sweater-oat.webp", "179 KB"),
    file("products/kettle-black.webp", "kettle-black.webp", "92 KB"),
    file("products/skillet-clay.webp", "skillet-clay.webp", "104 KB"),
    file("products/candle.webp", "candle.webp", "71 KB"),
    file("products/plates-sage.webp", "plates-sage.webp", "118 KB"),
  ],
  "archive-2025": [
    folder("archive-2025/lookbook", "lookbook"),
    file("archive-2025/price-list.json", "price-list.json", "18 KB"),
  ],
  "archive-2025/lookbook": [
    file("archive-2025/lookbook/model-front.webp", "model-front.webp", "264 KB"),
    file("archive-2025/lookbook/model-back.webp", "model-back.webp", "251 KB"),
  ],
  brand: [
    file("brand/logo.svg", "logo.svg", "2 KB"),
    file("brand/logo-dark.svg", "logo-dark.svg", "2 KB"),
    file("brand/colors.json", "colors.json", "1 KB"),
  ],
}

function iconFor(item: MediaItem, open: boolean) {
  if (item.hasChildren) return open ? <FolderOpenIcon /> : <FolderIcon />
  if (item.label.endsWith(".json")) return <BracesIcon />
  if (item.label.endsWith(".md")) return <FileTextIcon />
  return <FileImageIcon />
}

export default function TreeViewLazyLoadExample() {
  const [expanded, setExpanded] = React.useState<string[]>([])
  const [status, setStatus] = React.useState("4 folders")
  const [failed, setFailed] = React.useState<MediaItem | null>(null)
  const attempts = React.useRef<Record<string, number>>({})

  async function loadChildren(item: MediaItem) {
    setStatus(`Loading ${item.label}…`)
    setFailed(null)
    attempts.current[item.id] = (attempts.current[item.id] ?? 0) + 1
    await new Promise((resolve) => window.setTimeout(resolve, 1100))
    // The archive answers on the second try, to show the error and the retry.
    if (item.id === "archive-2025" && attempts.current[item.id] === 1) throw new Error("The request timed out.")
    const children = SERVER[item.id] ?? []
    setStatus(`${item.label}: ${children.length} ${children.length === 1 ? "item" : "items"}`)
    return children
  }

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border bg-card text-card-foreground">
      <div className="border-b px-4 py-3">
        <h3 id="lazy-load-title" className="text-sm font-medium">
          Media library
        </h3>
        <p className="text-xs text-muted-foreground">northwind-assets · eu-west</p>
      </div>
      <div className="h-72 overflow-y-auto p-1.5">
        <TreeView
          aria-labelledby="lazy-load-title"
          items={ROOT}
          expanded={expanded}
          onExpandedChange={setExpanded}
          loadChildren={loadChildren}
          onLoadError={(item, error) => {
            setFailed(item)
            setStatus(`Couldn't load ${item.label}. ${error instanceof Error ? error.message : ""}`)
          }}
          renderItem={(item, state) => (
            <>
              <TreeViewItemIcon className={item.hasChildren ? "text-primary" : undefined}>{iconFor(item, state.expanded)}</TreeViewItemIcon>
              <TreeViewItemLabel className={state.failed ? "text-destructive" : undefined}>{item.label}</TreeViewItemLabel>
              {item.size ? <TreeViewItemMeta>{item.size}</TreeViewItemMeta> : null}
            </>
          )}
        />
      </div>
      {/* The tree announces loading and errors itself; this line shows them. */}
      <div className="flex min-h-12 items-center gap-2 border-t bg-muted/50 px-4 py-2 text-sm">
        <p className={failed ? "me-auto text-destructive" : "me-auto text-muted-foreground"}>{status}</p>
        {failed ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const id = failed.id
              setFailed(null)
              setExpanded((open) => [...open, id])
            }}
          >
            <RotateCwIcon data-icon="inline-start" />
            Retry
          </Button>
        ) : null}
      </div>
    </div>
  )
}
