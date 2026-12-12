"use client"

// A project's shared files with multiple selection. A click adds or removes an item, Shift-click or
// Shift+Arrow selects a range, Ctrl/Cmd+A everything in view. The toolbar counts the selection and moves
// it to another folder or deletes it (with Undo); a folder can't move into itself. Selected rows get a
// tint and a check, and the tree has aria-multiselectable.
import * as React from "react"
import { FileImageIcon, FileSpreadsheetIcon, FileTextIcon, FolderIcon, FolderInputIcon, FolderOpenIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import { TreeView, TreeViewItemIcon, TreeViewItemLabel, TreeViewItemMeta, getTreeAncestorIds, type TreeViewItem } from "@/components/ui/tree-view"

type DriveItem = TreeViewItem<{ size?: string }>

const file = (id: string, label: string, size: string): DriveItem => ({ id, label, size })

const START: DriveItem[] = [
  file("brief", "Creative brief.pdf", "1.2 MB"),
  {
    id: "research",
    label: "Research",
    children: [file("interviews", "Customer interviews.pdf", "3.4 MB"), file("survey", "Survey results.xlsx", "860 KB"), file("competitors", "Competitor notes.docx", "240 KB")],
  },
  { id: "moodboards", label: "Moodboards", children: [file("warm", "Warm palette.png", "4.1 MB"), file("type", "Type pairings.png", "2.7 MB")] },
  {
    id: "drafts",
    label: "Logo drafts",
    children: [file("logo-v1", "Logo v1.svg", "18 KB"), file("logo-v2", "Logo v2.svg", "21 KB"), file("logo-v3", "Logo v3.svg", "19 KB")],
  },
  { id: "final", label: "Final", children: [] },
  file("budget", "Budget.xlsx", "96 KB"),
  file("timeline", "Timeline.pdf", "410 KB"),
]

const isFolder = (item: DriveItem) => item.children !== undefined

function iconFor(item: DriveItem, open: boolean) {
  if (isFolder(item)) return open ? <FolderOpenIcon /> : <FolderIcon />
  if (/\.(png|svg)$/.test(item.label)) return <FileImageIcon />
  if (item.label.endsWith(".xlsx")) return <FileSpreadsheetIcon />
  return <FileTextIcon />
}

/** The selected items whose folder is not selected too: those are the ones to move or delete. */
function topSelected(items: readonly DriveItem[], selected: Set<string>): DriveItem[] {
  return items.flatMap((item) => (selected.has(item.id) ? [item] : item.children ? topSelected(item.children, selected) : []))
}

function without(items: readonly DriveItem[], ids: Set<string>): DriveItem[] {
  return items.filter((item) => !ids.has(item.id)).map((item) => (item.children ? { ...item, children: without(item.children, ids) } : item))
}

function folders(items: readonly DriveItem[]): DriveItem[] {
  return items.flatMap((item) => (item.children ? [item, ...folders(item.children)] : []))
}

function insertInto(items: readonly DriveItem[], folderId: string | null, moved: DriveItem[]): DriveItem[] {
  if (folderId === null) return [...items, ...moved]
  return items.map((item) =>
    item.id === folderId ? { ...item, children: [...(item.children ?? []), ...moved] } : item.children ? { ...item, children: insertInto(item.children, folderId, moved) } : item,
  )
}

const plural = (n: number) => `${n} ${n === 1 ? "item" : "items"}`

export default function TreeViewBulkActionsExample() {
  const [items, setItems] = React.useState(START)
  const [selected, setSelected] = React.useState(["logo-v1", "logo-v2"])
  const [expanded, setExpanded] = React.useState(["drafts"])
  const [message, setMessage] = React.useState("")
  const [undo, setUndo] = React.useState<DriveItem[] | null>(null)
  const chosen = topSelected(items, new Set(selected))

  function move(folderId: string | null, name: string) {
    const ids = new Set(chosen.map((item) => item.id))
    setUndo(null)
    setItems(insertInto(without(items, ids), folderId, chosen))
    if (folderId) setExpanded((open) => [...new Set([...open, folderId])])
    setSelected([])
    setMessage(`Moved ${plural(chosen.length)} to ${name}.`)
  }

  function remove() {
    setUndo(items)
    setItems(without(items, new Set(chosen.map((item) => item.id))))
    setSelected([])
    setMessage(`Deleted ${plural(chosen.length)}.`)
  }

  // A folder can't go into itself or into a folder inside it, nor where it already is.
  const targets = folders(items).map((folder) => ({
    folder,
    disabled: chosen.some((item) => item.id === folder.id || getTreeAncestorIds(items, folder.id).includes(item.id) || folder.children?.some((c) => c.id === item.id)),
  }))
  const allAtRoot = chosen.every((item) => items.some((top) => top.id === item.id))

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card text-card-foreground">
      <div className="flex min-h-12 flex-wrap items-center gap-2 border-b px-3 py-2">
        <h3 id="bulk-actions-title" className="sr-only">
          Brand refresh files
        </h3>
        <p role="status" className="me-auto text-sm">
          {selected.length ? (
            <span className="font-medium">{selected.length} selected</span>
          ) : (
            <span className="text-muted-foreground">{message || "Brand refresh"}</span>
          )}
        </p>
        {undo && !selected.length ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setItems(undo)
              setUndo(null)
              setMessage("Restored.")
            }}
          >
            Undo
          </Button>
        ) : null}
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" disabled={!chosen.length} />}>
            <FolderInputIcon data-icon="inline-start" />
            Move
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Move {plural(chosen.length)} to</DropdownMenuLabel>
              <DropdownMenuItem disabled={allAtRoot} onClick={() => move(null, "Brand refresh")}>
                <FolderIcon />
                Brand refresh
              </DropdownMenuItem>
              {targets.map(({ folder, disabled }) => (
                <DropdownMenuItem key={folder.id} disabled={disabled} onClick={() => move(folder.id, folder.label)} className="ps-6">
                  <FolderIcon />
                  {folder.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="destructive" size="sm" disabled={!chosen.length} onClick={remove}>
          <Trash2Icon data-icon="inline-start" />
          Delete
        </Button>
      </div>

      <div className="h-[21rem] overflow-y-auto p-1.5">
        <TreeView
          aria-labelledby="bulk-actions-title"
          items={items}
          selectionMode="multiple"
          selected={selected}
          onSelectedChange={(ids) => {
            setSelected(ids)
            setUndo(null)
            setMessage("")
          }}
          expanded={expanded}
          onExpandedChange={setExpanded}
          renderItem={(item, state) => (
            <>
              <TreeViewItemIcon className={isFolder(item) ? "text-primary" : undefined}>{iconFor(item, state.expanded)}</TreeViewItemIcon>
              <TreeViewItemLabel>{item.label}</TreeViewItemLabel>
              {item.size ? <TreeViewItemMeta>{item.size}</TreeViewItemMeta> : isFolder(item) && !item.children?.length ? <TreeViewItemMeta>Empty</TreeViewItemMeta> : null}
            </>
          )}
        />
      </div>

      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 border-t bg-muted/50 px-4 py-2.5 text-xs text-muted-foreground">
        <Kbd>Shift</Kbd> click for a range, <Kbd>Ctrl+A</Kbd> for all, <Kbd>Space</Kbd> to toggle.
      </p>
    </div>
  )
}
