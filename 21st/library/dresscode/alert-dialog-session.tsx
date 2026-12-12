"use client"

// A session timeout warning, so people get time to stay signed in instead of losing their work. The minute
// counts down on screen; screen readers hear it once on open and again at 30 and 10 seconds, not every tick.
// Esc counts as activity and keeps the session. At zero the dialog closes and focus moves to "Sign in again".
import * as React from "react"
import { Clock } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

const SECONDS = 60

export default function AlertDialogSessionExample() {
  const [deadline, setDeadline] = React.useState<number | null>(null)
  const [now, setNow] = React.useState(0)
  const [state, setState] = React.useState<"active" | "extended" | "signed-out">("active")
  const stayRef = React.useRef<HTMLButtonElement>(null)
  const signInRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (deadline === null) return
    const id = setInterval(() => {
      const t = Date.now()
      if (t < deadline) return setNow(t)
      setDeadline(null)
      setState("signed-out")
    }, 250)
    return () => clearInterval(id)
  }, [deadline])

  function warn() {
    const t = Date.now()
    setNow(t)
    setDeadline(t + SECONDS * 1000)
    setState("active")
  }

  function stay() {
    setDeadline(null)
    setState("extended")
  }

  const left = deadline === null ? SECONDS : Math.max(0, Math.ceil((deadline - now) / 1000))
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`

  return (
    <div className="grid w-full max-w-sm gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="grid gap-1">
        <p className="font-medium">{state === "signed-out" ? "Signed out" : "Signed in as Maya Chen"}</p>
        <p className="text-sm text-muted-foreground">Billing admin, Northwind Studio</p>
        <p role="status" className="text-sm">
          {state === "signed-out" ? "You were signed out after a minute without activity. Your draft was saved." : state === "extended" ? "You're still signed in." : ""}
        </p>
      </div>
      {state === "signed-out" ? (
        <Button ref={signInRef} className="justify-self-start" onClick={() => setState("active")}>
          Sign in again
        </Button>
      ) : (
        <Button variant="outline" className="justify-self-start" onClick={warn}>
          Simulate 15 minutes idle
        </Button>
      )}
      <AlertDialog open={deadline !== null} onOpenChange={(o) => !o && stay()}>
        <AlertDialogContent initialFocus={stayRef} finalFocus={() => signInRef.current ?? true}>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Clock />
            </AlertDialogMedia>
            <AlertDialogTitle>Are you still there?</AlertDialogTitle>
            <AlertDialogDescription>For your security, you&apos;ll be signed out in one minute. Your draft is saved either way.</AlertDialogDescription>
          </AlertDialogHeader>
          <p aria-hidden="true" className="text-center font-heading text-3xl font-medium tabular-nums">
            {clock}
          </p>
          <p role="status" className="sr-only">
            {left <= 10 ? "10 seconds left" : left <= 30 ? "30 seconds left" : ""}
          </p>
          <AlertDialogFooter>
            <AlertDialogAction
              variant="outline"
              onClick={() => {
                setDeadline(null)
                setState("signed-out")
              }}
            >
              Sign out
            </AlertDialogAction>
            <AlertDialogAction ref={stayRef} onClick={stay}>
              Stay signed in
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
