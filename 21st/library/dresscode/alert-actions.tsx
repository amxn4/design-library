"use client"

// Alerts with an action. AlertAction pins a button to the alert's top-right corner, and the stock styles pad
// the text so it never runs under it (padded more here, for these labels). The trial notice offers an
// upgrade; the update notice reloads, shows a spinner while it works, and then says it is up to date. Both
// are notices, not emergencies, so they use role="status" instead of the stock role="alert".
import * as React from "react"
import { Clock, RefreshCw } from "lucide-react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function AlertActionsExample() {
  const [update, setUpdate] = React.useState<"ready" | "loading" | "done">("ready")

  function reload() {
    setUpdate("loading")
    setTimeout(() => setUpdate("done"), 1400)
  }

  return (
    <div className="grid w-full max-w-md gap-3">
      <Alert role="status" className="has-data-[slot=alert-action]:pr-24">
        <Clock />
        <AlertTitle>Your trial ends on December 18</AlertTitle>
        <AlertDescription>Upgrade to keep your projects, custom domains and team seats.</AlertDescription>
        <AlertAction>
          <Button size="xs" nativeButton={false} render={<a href="#pricing" />}>
            Upgrade
          </Button>
        </AlertAction>
      </Alert>

      <Alert role="status" className="has-data-[slot=alert-action]:pr-28">
        <RefreshCw />
        <AlertTitle>{update === "done" ? "You're on the latest version" : "A new version is available"}</AlertTitle>
        <AlertDescription>{update === "done" ? "Version 4.8 is running. Nothing else to do." : "Reload to get version 4.8. Your open drafts are kept."}</AlertDescription>
        {update !== "done" ? (
          <AlertAction>
            <Button size="xs" variant="outline" disabled={update === "loading"} onClick={reload}>
              {update === "loading" ? <Spinner data-icon="inline-start" /> : null}
              Reload
            </Button>
          </AlertAction>
        ) : null}
      </Alert>
    </div>
  )
}
