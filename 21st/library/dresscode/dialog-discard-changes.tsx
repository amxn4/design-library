"use client"

// Closing a modal with unsaved work asks first. onOpenChange gets every attempt to close (Esc, the ×, a click
// outside, Cancel); when the note has text, it opens a second, nested alert dialog instead of closing. The
// first modal dims behind it, and Esc in the alert only closes the alert.
import * as React from "react"
import { StickyNote } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export default function DialogDiscardChangesExample() {
  const [open, setOpen] = React.useState(false)
  const [confirm, setConfirm] = React.useState(false)
  const [subject, setSubject] = React.useState("")
  const [body, setBody] = React.useState("")
  const [notes, setNotes] = React.useState(["Prefers calls after 2pm.", "Invoice address changed in October."])
  const dirty = subject.trim() !== "" || body.trim() !== ""

  function reset() {
    setSubject("")
    setBody("")
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Fieldnote Coffee</CardTitle>
        <CardDescription>Client since 2024, 3 open projects.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <ul className="grid gap-1.5 text-sm">
          {notes.map((n, i) => (
            <li key={`${i}-${n}`} className="flex gap-2">
              <StickyNote className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              {n}
            </li>
          ))}
        </ul>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            if (!o && dirty) {
              setConfirm(true)
              return
            }
            setOpen(o)
          }}
        >
          <DialogTrigger render={<Button variant="outline" className="w-fit" />}>Add a note</DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>New note</DialogTitle>
              <DialogDescription>Only your team sees notes. Try typing something, then press Esc.</DialogDescription>
            </DialogHeader>
            <form
              id="dialog-discard-form"
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                setNotes((list) => [...list, subject.trim() ? `${subject.trim()}: ${body.trim()}` : body.trim()])
                reset()
                setOpen(false)
              }}
            >
              <div className="grid gap-2">
                <Label htmlFor="dialog-discard-subject">Subject</Label>
                <Input id="dialog-discard-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Optional" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="dialog-discard-body">Note</Label>
                <Textarea id="dialog-discard-body" required rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
              </div>
            </form>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <Button type="submit" form="dialog-discard-form" disabled={!body.trim()}>
                Save note
              </Button>
            </DialogFooter>

            <AlertDialog open={confirm} onOpenChange={setConfirm}>
              <AlertDialogContent size="sm">
                <AlertDialogHeader>
                  <AlertDialogTitle>Discard this note?</AlertDialogTitle>
                  <AlertDialogDescription>What you wrote will be lost.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep editing</AlertDialogCancel>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setConfirm(false)
                      setOpen(false)
                      reset()
                    }}
                  >
                    Discard
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
