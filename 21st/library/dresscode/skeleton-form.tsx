"use client"

// A settings form while the saved values load. The labels and hints are known, so they stay as text and
// only the inputs are bones of the same height; the form is aria-busy and Save stays disabled until there
// is something to save. When the values arrive, they fill real inputs.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

// bg-muted can match the card's own color in dark themes, so the bones use a tint of the text color, and
// they stop pulsing for people who ask the system for reduced motion.
function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("bg-foreground/10 motion-reduce:animate-none", className)} />
}

// Stands in for a fetch: each run "loads" for ms, and reload() starts a new run.
function useLoad(ms: number) {
  const [run, setRun] = React.useState(0)
  const [loaded, setLoaded] = React.useState(-1)
  React.useEffect(() => {
    const t = setTimeout(() => setLoaded(run), ms)
    return () => clearTimeout(t)
  }, [run, ms])
  return [loaded !== run, () => setRun((r) => r + 1)] as const
}

const SAVED = { store: "Fennel Bakery", email: "orders@fennel.example", digest: true }

export default function SkeletonFormExample() {
  const [loading, reload] = useLoad(1500)
  const [store, setStore] = React.useState(SAVED.store)
  const [email, setEmail] = React.useState(SAVED.email)
  const [digest, setDigest] = React.useState(SAVED.digest)
  const dirty = store !== SAVED.store || email !== SAVED.email || digest !== SAVED.digest

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Store settings</CardTitle>
        <CardDescription>Shown on receipts and order emails.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="skeleton-form" aria-busy={loading} className="grid gap-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid gap-1.5">
            <Label htmlFor="skeleton-form-store">Store name</Label>
            {loading ? <Bone className="h-8 w-full" /> : <Input id="skeleton-form-store" value={store} onChange={(e) => setStore(e.target.value)} />}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="skeleton-form-email">Reply-to email</Label>
            {loading ? <Bone className="h-8 w-full" /> : <Input id="skeleton-form-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="grid gap-0.5">
              <Label htmlFor="skeleton-form-digest">Daily sales email</Label>
              <p className="text-xs text-muted-foreground">A summary at 8:00 each morning</p>
            </div>
            {loading ? <Bone className="h-[18px] w-8 rounded-full" /> : <Switch id="skeleton-form-digest" checked={digest} onCheckedChange={setDigest} />}
          </div>
          <p role="status" className="sr-only">
            {loading ? "Loading your settings" : ""}
          </p>
        </form>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={reload} disabled={loading}>
          Reload
        </Button>
        <Button type="submit" form="skeleton-form" disabled={loading || !dirty}>
          Save changes
        </Button>
      </CardFooter>
    </Card>
  )
}
