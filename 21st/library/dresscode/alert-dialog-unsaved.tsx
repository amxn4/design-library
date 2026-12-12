"use client"

// Leaving a settings section with unsaved changes. The section links check first; when the form has changes,
// they open a controlled alert dialog that has no trigger of its own and gives three ways out: keep editing,
// discard, or save and go. Focus goes back to the link that was clicked, which is still on the page.
import * as React from "react"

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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "notifications", label: "Notifications" },
  { id: "billing", label: "Billing" },
]

export default function AlertDialogUnsavedExample() {
  const [section, setSection] = React.useState("profile")
  const [pending, setPending] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState("Maya Chen")
  const [name, setName] = React.useState("Maya Chen")
  const dirty = name.trim() !== saved

  function go(id: string) {
    if (id === section) return
    if (section === "profile" && dirty) setPending(id)
    else setSection(id)
  }

  function leave(save: boolean) {
    if (save) setSaved(name.trim())
    else setName(saved)
    setSection(pending ?? section)
    setPending(null)
  }

  return (
    <div className="grid w-full max-w-md gap-4 rounded-xl border bg-card p-4 text-card-foreground sm:grid-cols-[8rem_1fr]">
      <nav aria-label="Settings">
        <ul className="flex gap-1 sm:flex-col">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={section === s.id ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  go(s.id)
                }}
                className={cn(
                  "block rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                  section === s.id ? "bg-muted font-medium" : "text-muted-foreground",
                )}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {section === "profile" ? (
        <form
          className="grid content-start gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            setSaved(name.trim())
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="unsaved-name">Display name</Label>
            <Input id="unsaved-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" size="sm" disabled={!dirty}>
              Save
            </Button>
            <p className="text-sm text-muted-foreground">{dirty ? "Unsaved changes" : "All changes saved"}</p>
          </div>
        </form>
      ) : (
        <div className="grid content-start gap-1">
          <p className="font-medium">{SECTIONS.find((s) => s.id === section)?.label}</p>
          <p className="text-sm text-muted-foreground">Signed in as {saved}. Go back to Profile, change the name and try to leave again.</p>
        </div>
      )}

      <AlertDialog open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
            <AlertDialogDescription>
              {name.trim() ? <>You changed your display name to &ldquo;{name.trim()}&rdquo;.</> : "You cleared your display name."} Save it before you go, or discard the change.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction variant="outline" onClick={() => leave(false)}>
              Discard
            </AlertDialogAction>
            <AlertDialogAction onClick={() => leave(true)} disabled={!name.trim()}>
              Save and leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
