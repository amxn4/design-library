"use client"

// Deleting something that can't come back. Focus starts on Cancel (initialFocus), so a quick Enter doesn't
// delete. The stock AlertDialogAction is a plain button that doesn't close the dialog, which is what a slow
// delete needs: it shows a spinner, both buttons wait, and the dialog closes only when the work is done.
// Afterward the trigger is disabled, so finalFocus sends focus to the Reset button instead.
import * as React from "react"
import { flushSync } from "react-dom"
import { Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function AlertDialogDeleteExample() {
  const [open, setOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const [deleted, setDeleted] = React.useState(false)
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  const resetRef = React.useRef<HTMLButtonElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  function remove() {
    setDeleting(true)
    setTimeout(() => {
      setDeleting(false)
      setDeleted(true)
      setOpen(false)
    }, 1400)
  }

  return (
    <div className="grid w-full max-w-sm gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="grid gap-1">
        <p className="font-medium">{deleted ? "Workspace deleted" : "Delete this workspace"}</p>
        <p className="text-sm text-muted-foreground">
          {deleted ? "Northwind Studio and its 38 documents are gone." : "Removes Northwind Studio, its 38 documents and every member's access."}
        </p>
      </div>
      {deleted ? (
        <Button
          ref={resetRef}
          variant="ghost"
          size="sm"
          className="justify-self-start"
          onClick={() => {
            flushSync(() => setDeleted(false))
            triggerRef.current?.focus()
          }}
        >
          Reset example
        </Button>
      ) : null}
      <AlertDialog open={open} onOpenChange={(o) => !deleting && setOpen(o)}>
        <AlertDialogTrigger ref={triggerRef} render={<Button variant="destructive" className="justify-self-start" />} disabled={deleted}>
          <Trash2 data-icon="inline-start" />
          Delete workspace
        </AlertDialogTrigger>
        <AlertDialogContent initialFocus={cancelRef} finalFocus={() => resetRef.current ?? true}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Northwind Studio?</AlertDialogTitle>
            <AlertDialogDescription>All 38 documents and their history are deleted for everyone. This can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel ref={cancelRef} disabled={deleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove} disabled={deleting} focusableWhenDisabled>
              {deleting ? <Spinner data-icon="inline-start" /> : null}
              {deleting ? "Deleting" : "Delete workspace"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
