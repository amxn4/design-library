"use client"

// Archiving several projects at once. The dialog gives the count and lists the projects by name, taken when
// it opens so the text doesn't change while it closes. Archiving can be undone, so the action isn't red and
// the result comes with an Undo button, which is where focus lands because the trigger is now disabled.
import * as React from "react"
import { flushSync } from "react-dom"
import { Archive } from "lucide-react"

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
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

const PROJECTS = ["Spring catalog", "Website refresh", "Q3 board deck", "Onboarding emails", "Store signage"]

const count = (n: number) => `${n} ${n === 1 ? "project" : "projects"}`

export default function AlertDialogBulkExample() {
  const [projects, setProjects] = React.useState(PROJECTS)
  const [selected, setSelected] = React.useState(["Spring catalog", "Q3 board deck", "Store signage"])
  const [archived, setArchived] = React.useState<string[]>([])
  const [open, setOpen] = React.useState(false)
  const [toArchive, setToArchive] = React.useState<string[]>([])
  const undoRef = React.useRef<HTMLButtonElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  function archive() {
    setArchived(toArchive)
    setProjects((p) => p.filter((x) => !toArchive.includes(x)))
    setSelected([])
    setOpen(false)
  }

  function undo() {
    flushSync(() => {
      setProjects(PROJECTS.filter((x) => projects.includes(x) || archived.includes(x)))
      setSelected(archived)
      setArchived([])
    })
    triggerRef.current?.focus()
  }

  return (
    <div className="grid w-full max-w-sm gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium">Projects</p>
        <AlertDialog
          open={open}
          onOpenChange={(o) => {
            if (o) setToArchive(selected)
            setOpen(o)
          }}
        >
          <AlertDialogTrigger ref={triggerRef} render={<Button variant="outline" size="sm" />} disabled={selected.length === 0}>
            <Archive data-icon="inline-start" />
            {selected.length ? `Archive ${count(selected.length)}` : "Archive"}
          </AlertDialogTrigger>
          <AlertDialogContent finalFocus={() => undoRef.current ?? true}>
            <AlertDialogHeader>
              <AlertDialogTitle>Archive {count(toArchive.length)}?</AlertDialogTitle>
              <AlertDialogDescription>They leave the sidebar and stop sending notifications. You can restore them from Settings, under Archive.</AlertDialogDescription>
            </AlertDialogHeader>
            <ul className="grid gap-1 rounded-lg border p-3 text-sm">
              {toArchive.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={archive}>Archive {count(toArchive.length)}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <ul className="grid gap-2.5">
        {projects.map((p, i) => (
          <li key={p} className="flex items-center gap-2">
            <Checkbox id={`bulk-${i}`} checked={selected.includes(p)} onCheckedChange={(on) => setSelected((s) => (on ? [...s, p] : s.filter((x) => x !== p)))} />
            <Label htmlFor={`bulk-${i}`} className="font-normal">
              {p}
            </Label>
          </li>
        ))}
      </ul>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {archived.length ? `Archived ${count(archived.length)}.` : ""}
        </p>
        {archived.length ? (
          <Button ref={undoRef} variant="ghost" size="sm" onClick={undo}>
            Undo
          </Button>
        ) : null}
      </div>
    </div>
  )
}
