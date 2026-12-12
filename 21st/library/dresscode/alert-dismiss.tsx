"use client"

// A notice that can be dismissed. It is information, not an emergency, so it overrides the stock
// role="alert" with role="status". The close button is an icon button with a label; once the notice is
// gone, focus moves to the button that brings it back instead of falling to the top of the page.
import * as React from "react"
import { Wrench, X } from "lucide-react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function AlertDismissExample() {
  const [shown, setShown] = React.useState(true)
  const showRef = React.useRef<HTMLButtonElement>(null)
  const closeRef = React.useRef<HTMLButtonElement>(null)

  return (
    <div className="grid w-full max-w-md gap-4">
      {shown ? (
        <Alert role="status">
          <Wrench />
          <AlertTitle>Scheduled maintenance on Sunday</AlertTitle>
          <AlertDescription>
            The dashboard is read-only from 02:00 to 03:00 UTC. Payments and the API keep working. <a href="#status">Status page</a>
          </AlertDescription>
          <AlertAction>
            <Button
              ref={closeRef}
              variant="ghost"
              size="icon-xs"
              aria-label="Dismiss notice"
              onClick={() => {
                setShown(false)
                requestAnimationFrame(() => showRef.current?.focus())
              }}
            >
              <X />
            </Button>
          </AlertAction>
        </Alert>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed px-3 py-2 text-sm text-muted-foreground">
          Notice dismissed.
          <Button
            ref={showRef}
            variant="outline"
            size="sm"
            onClick={() => {
              setShown(true)
              requestAnimationFrame(() => closeRef.current?.focus())
            }}
          >
            Show it again
          </Button>
        </div>
      )}
      <div className="grid gap-2 rounded-lg border p-4">
        <p className="font-medium">Revenue this month</p>
        <p className="text-2xl font-semibold tabular-nums">$12,480.00</p>
        <p className="text-sm text-muted-foreground">From 214 payments</p>
      </div>
    </div>
  )
}
