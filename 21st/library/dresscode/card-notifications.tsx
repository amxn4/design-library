"use client"

// Notification settings in a card: one row per alert, each a Field with its label, a line of help and a
// Switch, split by separators. The footer's Save only wakes up when something changed, Reset puts the
// saved values back, and the result is read out from a live region.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"

const ROWS = [
  { id: "paid", label: "Invoice paid", note: "The moment a client pays, with the amount." },
  { id: "overdue", label: "Invoice overdue", note: "The morning after the due date passes." },
  { id: "comments", label: "Client comments", note: "When a client replies on an invoice or quote." },
  { id: "digest", label: "Weekly summary", note: "Every Monday: paid, unpaid and upcoming." },
] as const
type Prefs = Record<(typeof ROWS)[number]["id"], boolean>
const SAVED: Prefs = { paid: true, overdue: true, comments: false, digest: true }

export default function CardNotificationsExample() {
  const [saved, setSaved] = React.useState<Prefs>(SAVED)
  const [prefs, setPrefs] = React.useState<Prefs>(SAVED)
  const [news, setNews] = React.useState("")
  const dirty = ROWS.some((r) => prefs[r.id] !== saved[r.id])

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Email notifications</CardTitle>
        <CardDescription>Sent to maya@northwind.studio</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {ROWS.map((r, i) => (
          <React.Fragment key={r.id}>
            {i > 0 ? <Separator /> : null}
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor={`card-notifications-${r.id}`}>{r.label}</FieldLabel>
                <FieldDescription id={`card-notifications-${r.id}-note`}>{r.note}</FieldDescription>
              </FieldContent>
              <Switch
                id={`card-notifications-${r.id}`}
                checked={prefs[r.id]}
                aria-describedby={`card-notifications-${r.id}-note`}
                onCheckedChange={(on) => {
                  setPrefs((p) => ({ ...p, [r.id]: on }))
                  setNews("")
                }}
              />
            </Field>
          </React.Fragment>
        ))}
      </CardContent>
      <CardFooter className="gap-2">
        <Button
          disabled={!dirty}
          onClick={() => {
            setSaved(prefs)
            setNews("Notification settings saved.")
          }}
        >
          Save
        </Button>
        <Button variant="ghost" disabled={!dirty} onClick={() => setPrefs(saved)}>
          Reset
        </Button>
        <p role="status" aria-live="polite" className="ml-auto text-sm text-muted-foreground">
          {news ? "Saved" : dirty ? "Unsaved changes" : ""}
        </p>
      </CardFooter>
    </Card>
  )
}
