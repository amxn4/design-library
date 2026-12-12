"use client"

// A full-width banner when the connection drops. It listens to the browser's online and offline events
// (and has a switch to try it here), and it is drawn as an Alert with the corners and side borders taken
// off. Going offline is urgent, so it keeps the stock role="alert"; coming back is announced politely.
import * as React from "react"
import { CloudOff } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange)
  window.addEventListener("offline", onChange)
  return () => {
    window.removeEventListener("online", onChange)
    window.removeEventListener("offline", onChange)
  }
}

export default function AlertOfflineExample() {
  const browserOffline = React.useSyncExternalStore(
    subscribe,
    () => !navigator.onLine,
    () => false,
  )
  const [tryOffline, setTryOffline] = React.useState(false)
  const offline = browserOffline || tryOffline
  // "Back online" is set when offline turns false, during render (React's pattern for reacting to a change).
  const [wasOffline, setWasOffline] = React.useState(offline)
  const [back, setBack] = React.useState("")
  if (offline !== wasOffline) {
    setWasOffline(offline)
    setBack(offline ? "" : "Back online. Your changes are saved.")
  }

  return (
    <div className="grid w-full max-w-lg gap-4">
      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground">
        {offline ? (
          <Alert className="rounded-none border-x-0 border-t-0 bg-muted/50">
            <CloudOff />
            <AlertTitle>You&apos;re offline</AlertTitle>
            <AlertDescription>Edits are kept on this device and saved when you reconnect.</AlertDescription>
          </Alert>
        ) : null}
        <div className="grid gap-3 p-4">
          <p className="font-medium">Q4 planning notes</p>
          <p className="text-sm text-muted-foreground">Hiring plan, the pricing test and the January launch list. Last edited by Maya, 10 minutes ago.</p>
          <div className="flex gap-2">
            <Button size="sm">Share</Button>
            <Button size="sm" variant="outline">
              History
            </Button>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="alert-offline-try" checked={tryOffline} onCheckedChange={setTryOffline} />
        <Label htmlFor="alert-offline-try">Pretend to be offline</Label>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {back}
      </p>
    </div>
  )
}
