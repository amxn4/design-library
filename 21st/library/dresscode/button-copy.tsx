"use client"

// Copy buttons for an API key and an install command. The icon swaps to a check for two seconds and a live
// region says "Copied", so the confirmation reaches screen readers too.
import * as React from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(t)
  }, [copied])
  return (
    <>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={label}
        onClick={() => {
          navigator.clipboard?.writeText(value).catch(() => {})
          setCopied(true)
        }}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  )
}

export default function ButtonCopyExample() {
  const key = "acme_test_4f9c••••••••••3fQa"
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>API access</CardTitle>
        <CardDescription>Use the test key while you build. Keep it out of your code repository.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-1.5">
          <p className="text-sm font-medium">Secret key</p>
          <div className="flex items-center gap-2 rounded-lg border bg-muted/40 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate text-sm">{key}</code>
            <CopyButton value={key} label="Copy secret key" />
          </div>
        </div>
        <div className="grid gap-1.5">
          <p className="text-sm font-medium">Install the SDK</p>
          <div className="flex items-center gap-2 rounded-lg border bg-muted/40 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate text-sm">npm install @acme/sdk</code>
            <CopyButton value="npm install @acme/sdk" label="Copy install command" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
