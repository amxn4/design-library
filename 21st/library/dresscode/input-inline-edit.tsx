"use client"

// Renaming saved views in place. The pencil swaps a name for an Input with the text selected; Enter or
// leaving the field saves, Escape cancels, and either way focus goes back to that row's pencil. An empty
// name isn't saved: the field stays open with an error. Each rename is announced.
import * as React from "react"
import { LayoutList, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const START = [
  { id: "v1", name: "Overdue over $1,000", count: 12 },
  { id: "v2", name: "Paid this quarter", count: 148 },
  { id: "v3", name: "Drafts to send Friday", count: 5 },
]

function Row({ view, onRename, editing, setEditing }: {
  view: (typeof START)[number]
  onRename: (name: string) => void
  editing: boolean
  setEditing: (on: boolean) => void
}) {
  const [draft, setDraft] = React.useState(view.name)
  const [error, setError] = React.useState(false)
  const pencil = React.useRef<HTMLButtonElement>(null)
  const field = React.useRef<HTMLInputElement>(null)
  const restoreFocus = React.useRef(false)
  // Enter and Escape close the field; the blur that can follow must not save a second time.
  const closed = React.useRef(false)

  React.useEffect(() => {
    if (editing) {
      // Focus the field with its text selected, so typing replaces the old name.
      field.current?.focus()
      field.current?.select()
    } else if (restoreFocus.current) {
      restoreFocus.current = false
      pencil.current?.focus()
    }
  }, [editing])

  function finish(save: boolean) {
    if (closed.current) return
    if (save) {
      const name = draft.trim()
      if (!name) {
        setError(true)
        return
      }
      if (name !== view.name) onRename(name)
    } else {
      setDraft(view.name)
    }
    setError(false)
    closed.current = true
    restoreFocus.current = true
    setEditing(false)
  }

  const inputId = `input-inline-${view.id}`
  return (
    <li className="flex min-h-12 items-center gap-3 border-b py-2 last:border-b-0">
      <LayoutList className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      {editing ? (
        <div className="grid min-w-0 flex-1 gap-1">
          <Input
            ref={field}
            id={inputId}
            aria-label="View name"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              setError(false)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                finish(true)
              } else if (e.key === "Escape") {
                e.preventDefault()
                finish(false)
              }
            }}
            onBlur={() => finish(true)}
            aria-invalid={error || undefined}
            aria-describedby={error ? `${inputId}-error` : `${inputId}-keys`}
            className="h-7"
          />
          {error ? (
            <p id={`${inputId}-error`} role="alert" className="text-xs text-destructive">
              Give the view a name, or press Escape to keep the old one.
            </p>
          ) : (
            <p id={`${inputId}-keys`} className="text-xs text-muted-foreground">
              Enter to save, Escape to cancel
            </p>
          )}
        </div>
      ) : (
        <>
          <span className="min-w-0 flex-1 truncate text-sm">{view.name}</span>
          <span className="text-xs text-muted-foreground tabular-nums">{view.count}</span>
          <Button
            ref={pencil}
            variant="ghost"
            size="icon-sm"
            aria-label={`Rename ${view.name}`}
            onClick={() => {
              setDraft(view.name)
              closed.current = false
              setEditing(true)
            }}
          >
            <Pencil />
          </Button>
        </>
      )}
    </li>
  )
}

export default function InputInlineEditExample() {
  const [views, setViews] = React.useState(START)
  const [editing, setEditing] = React.useState<string | null>(null)
  const [said, setSaid] = React.useState("")

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Saved views</CardTitle>
        <CardDescription>Invoice filters you come back to. Rename them to suit your team.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul>
          {views.map((v) => (
            <Row
              key={v.id}
              view={v}
              editing={editing === v.id}
              setEditing={(on) => setEditing(on ? v.id : null)}
              onRename={(name) => {
                setViews((prev) => prev.map((x) => (x.id === v.id ? { ...x, name } : x)))
                setSaid(`Renamed to ${name}`)
              }}
            />
          ))}
        </ul>
        <p role="status" aria-live="polite" className="sr-only">
          {said}
        </p>
      </CardContent>
    </Card>
  )
}
