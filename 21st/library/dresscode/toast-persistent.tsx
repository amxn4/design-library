"use client"

// A toast that waits for an answer. duration: Infinity keeps "Update ready" on screen until it's used or
// closed, closeButton adds the ×, and a fixed id ("app-update") means checking twice never shows it twice.
// Reload swaps it for a short success toast; Later just closes it.
import * as React from "react"
import { RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"

const NEXT = "2.5.0"

export default function ToastPersistentExample() {
  const [version, setVersion] = React.useState("2.4.3")
  const [checking, setChecking] = React.useState(false)

  function check() {
    setChecking(true)
    window.setTimeout(() => {
      setChecking(false)
      if (version === NEXT) {
        toast.success("You're up to date", { description: `Version ${NEXT} is the latest.` })
        return
      }
      toast(`Version ${NEXT} is ready`, {
        id: "app-update",
        description: "Reload to get the new editor. Your drafts are saved.",
        duration: Infinity,
        closeButton: true,
        action: {
          label: "Reload",
          onClick: () => {
            setVersion(NEXT)
            toast.success(`Updated to ${NEXT}`, { description: "Comments now sit beside the text." })
          },
        },
        cancel: { label: "Later", onClick: () => {} },
      })
    }, 900)
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Northwind Docs</CardTitle>
        <CardDescription>Version {version}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <p className="text-sm text-muted-foreground">
          Updates install when you reload. We only ask when one is ready, and the notice stays until you choose.
        </p>
        <Button variant="outline" className="w-fit" onClick={check} disabled={checking}>
          {checking ? <Spinner data-icon="inline-start" /> : <RefreshCw data-icon="inline-start" />}
          {checking ? "Checking…" : "Check for updates"}
        </Button>
      </CardContent>
    </Card>
  )
}
