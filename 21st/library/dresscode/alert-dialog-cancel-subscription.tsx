"use client"

// Canceling a plan, where the request can fail. The first try fails on purpose: the error shows inside the
// dialog with role="alert", the dialog stays open and the button stays focused for a retry. The way out is
// labeled "Keep Pro", not "Cancel", because "Cancel" next to "Cancel plan" reads both ways. After it works,
// focus moves to Resume plan, which takes the trigger's place.
import * as React from "react"
import { flushSync } from "react-dom"
import { CircleAlert } from "lucide-react"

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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function AlertDialogCancelSubscriptionExample() {
  const [open, setOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const [tries, setTries] = React.useState(0)
  const [canceled, setCanceled] = React.useState(false)
  const resumeRef = React.useRef<HTMLButtonElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  function cancelPlan() {
    setPending(true)
    setError("")
    setTimeout(() => {
      setPending(false)
      setTries((t) => t + 1)
      if (tries === 0) {
        setError("We couldn't reach the billing service, so nothing changed. Try again.")
        return
      }
      setCanceled(true)
      setOpen(false)
    }, 1000)
  }

  return (
    <div className="grid w-full max-w-sm gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <p className="font-medium">Pro plan</p>
          <p className="text-sm text-muted-foreground">{canceled ? "Ends on January 8. You won't be charged again." : "$12 a month. Renews on January 8."}</p>
        </div>
        <Badge variant={canceled ? "outline" : "default"}>{canceled ? "Canceled" : "Active"}</Badge>
      </div>
      {canceled ? (
        <Button
          ref={resumeRef}
          variant="outline"
          className="justify-self-start"
          onClick={() => {
            flushSync(() => {
              setCanceled(false)
              setTries(0)
            })
            triggerRef.current?.focus()
          }}
        >
          Resume plan
        </Button>
      ) : null}
      <AlertDialog
        open={open}
        onOpenChange={(o) => {
          if (pending) return
          setOpen(o)
          setError("")
        }}
      >
        {canceled ? null : (
          <AlertDialogTrigger ref={triggerRef} render={<Button variant="outline" className="justify-self-start" />}>
            Cancel subscription
          </AlertDialogTrigger>
        )}
        <AlertDialogContent finalFocus={() => resumeRef.current ?? true}>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel your Pro plan?</AlertDialogTitle>
            <AlertDialogDescription>You keep Pro until January 8. After that the workspace moves to the Free plan and private projects become read-only.</AlertDialogDescription>
          </AlertDialogHeader>
          <div role="alert" className="empty:hidden">
            {error ? (
              <p className="flex gap-2 rounded-lg border border-destructive/40 p-3 text-sm text-destructive">
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            ) : null}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Keep Pro</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={cancelPlan} disabled={pending} focusableWhenDisabled>
              {pending ? <Spinner data-icon="inline-start" /> : null}
              {pending ? "Canceling" : error ? "Try again" : "Cancel plan"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
