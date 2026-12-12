"use client"

// Save that shows its work: a spinner and "Saving…" while it runs, then "Saved" for a moment, or an error
// with a retry. Both labels sit in one grid cell, so the button keeps the width of the longest; a polite live
// region tells screen readers what happened. The second save here fails on purpose, to show the retry.
import * as React from "react"
import { Check, RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"

type State = "idle" | "saving" | "saved" | "error"
const LABEL: Record<State, string> = { idle: "Save changes", saving: "Saving…", saved: "Saved", error: "Try again" }

export default function ButtonLoadingExample() {
  const [state, setState] = React.useState<State>("idle")
  const tries = React.useRef(0)

  function save() {
    setState("saving")
    tries.current += 1
    const fails = tries.current === 2
    window.setTimeout(() => {
      setState(fails ? "error" : "saved")
      if (!fails) window.setTimeout(() => setState("idle"), 1600)
    }, 1200)
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Workspace name</CardTitle>
        <CardDescription>Shown on invoices and in emails to your clients.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <Label htmlFor="btn-loading-name">Name</Label>
        <Input id="btn-loading-name" defaultValue="Northwind Studio" />
      </CardContent>
      <CardFooter className="flex items-center gap-3">
        <Button onClick={save} disabled={state === "saving"} variant={state === "error" ? "destructive" : "default"} className="grid">
          {/* Every label in the same cell: the widest sets the width, only the current one shows. */}
          {(Object.keys(LABEL) as State[]).map((s) => (
            <span key={s} aria-hidden={s !== state} className={s === state ? "col-start-1 row-start-1 flex items-center gap-1.5" : "invisible col-start-1 row-start-1 flex items-center gap-1.5"}>
              {s === "saving" ? <Spinner /> : s === "saved" ? <Check /> : s === "error" ? <RotateCw /> : null}
              {LABEL[s]}
            </span>
          ))}
        </Button>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {state === "saved" ? "All changes saved." : state === "error" ? "Couldn't save. Check your connection." : ""}
        </p>
      </CardFooter>
    </Card>
  )
}
