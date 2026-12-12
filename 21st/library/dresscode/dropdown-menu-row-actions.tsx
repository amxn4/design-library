"use client"

// Row actions in a table. Each row has a "More actions" button named for its row; the menu edits,
// duplicates, copies the ID or deletes. Delete is the destructive variant and opens an alert dialog (the
// dialog's state lives outside the menu, as Base UI suggests). When the dialog closes, focus goes back to
// that row's button, or after a delete to the button of the row that took its place.
import * as React from "react"
import { Copy, CopyPlus, MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Key = { id: string; name: string; created: string }

const START: Key[] = [
  { id: "key_8f2a", name: "Production server", created: "Oct 2" },
  { id: "key_31c9", name: "Staging", created: "Nov 14" },
  { id: "key_77de", name: "Zapier", created: "Dec 1" },
]

export default function DropdownMenuRowActionsExample() {
  const [keys, setKeys] = React.useState(START)
  const [toDelete, setToDelete] = React.useState<Key | null>(null)
  const [news, setNews] = React.useState("")
  const triggers = React.useRef<Record<string, HTMLButtonElement | null>>({})
  const lastTrigger = React.useRef<HTMLButtonElement | null>(null)

  function duplicate(k: Key) {
    const copy = { ...k, id: `key_${Math.random().toString(16).slice(2, 6)}`, name: `${k.name} copy`, created: "Today" }
    setKeys((all) => [...all, copy])
    setNews(`${copy.name} added`)
  }

  return (
    <div className="w-full max-w-lg rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-3">API key</TableHead>
            <TableHead className="max-sm:hidden">Created</TableHead>
            <TableHead className="w-12 pr-3">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {keys.map((k) => (
            <TableRow key={k.id}>
              <TableCell className="pl-3">
                <div className="grid">
                  <span className="font-medium">{k.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">{k.id}</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground max-sm:hidden">{k.created}</TableCell>
              <TableCell className="pr-3 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        ref={(el) => {
                          triggers.current[k.id] = el
                        }}
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`More actions for ${k.name}`}
                      />
                    }
                  >
                    <MoreHorizontal />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => setNews(`Editing ${k.name}`)}>
                      <Pencil />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => duplicate(k)}>
                      <CopyPlus />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        navigator.clipboard?.writeText(k.id).catch(() => {})
                        setNews(`${k.id} copied`)
                      }}
                    >
                      <Copy />
                      Copy ID
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => {
                        lastTrigger.current = triggers.current[k.id]
                        setToDelete(k)
                      }}
                    >
                      <Trash2 />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p role="status" className="border-t px-3 py-2 text-sm text-muted-foreground">
        {news || `${keys.length} keys`}
      </p>

      <AlertDialog open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent finalFocus={lastTrigger}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>Apps using {toDelete?.id} stop working at once. This can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!toDelete) return
                const i = keys.findIndex((x) => x.id === toDelete.id)
                const rest = keys.filter((x) => x.id !== toDelete.id)
                setKeys(rest)
                setNews(`${toDelete.name} deleted`)
                // Its row is gone, so focus goes to the button of the row that took its place.
                const next = rest[i] ?? rest[i - 1]
                lastTrigger.current = next ? triggers.current[next.id] : null
                setToDelete(null)
              }}
            >
              Delete key
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
