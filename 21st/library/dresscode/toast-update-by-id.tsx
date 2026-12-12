"use client"

// One toast that changes as the work goes on: toast.loading returns an id, and a later toast.success or
// toast.error with that id replaces it in place instead of adding another. The first try can't find the
// printer; its Retry calls preventDefault so the toast stays and turns back into "Connecting…". The card's
// own Cancel removes the toast from code with toast.dismiss(id). An update keeps the old toast's options
// unless you overwrite them, hence action: undefined.
import * as React from "react"
import { Printer } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type State = "off" | "connecting" | "on"

export default function ToastUpdateByIdExample() {
  const [state, setState] = React.useState<State>("off")
  const attempts = React.useRef(0)
  const timer = React.useRef<number | undefined>(undefined)
  const toastId = React.useRef<string | number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  function connect() {
    setState("connecting")
    attempts.current += 1
    const found = attempts.current > 1
    const id = toast.loading("Connecting to Counter printer…", {
      id: toastId.current,
      description: "Looking for it on the shop's Wi-Fi.",
      action: undefined,
    })
    toastId.current = id
    timer.current = window.setTimeout(() => {
      if (found) {
        setState("on")
        toast.success("Counter printer connected", { id, description: "A test receipt is printing now." })
      } else {
        setState("off")
        toast.error("Printer not found", {
          id,
          description: "Check that it's on and on the same Wi-Fi as this tablet.",
          action: {
            label: "Retry",
            onClick: (e) => {
              e.preventDefault()
              connect()
            },
          },
        })
      }
    }, 1600)
  }

  function cancel() {
    window.clearTimeout(timer.current)
    toast.dismiss(toastId.current)
    setState("off")
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Receipt printer</CardTitle>
        <CardDescription>Prints a receipt for every order paid at the counter.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <Printer className="size-5 text-muted-foreground" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Counter printer</p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span aria-hidden className={cn("size-1.5 rounded-full", state === "on" ? "bg-primary" : "bg-muted-foreground/50")} />
              {state === "on" ? "Connected" : state === "connecting" ? "Connecting…" : "Not connected"}
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        {state === "on" ? (
          <Button
            variant="outline"
            onClick={() => {
              setState("off")
              attempts.current = 0
              toast.dismiss(toastId.current)
              toast("Counter printer disconnected")
            }}
          >
            Disconnect
          </Button>
        ) : state === "connecting" ? (
          <Button variant="outline" onClick={cancel}>
            Cancel
          </Button>
        ) : (
          <Button onClick={connect}>Connect printer</Button>
        )}
      </CardFooter>
    </Card>
  )
}
