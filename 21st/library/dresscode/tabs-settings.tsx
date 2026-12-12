"use client"

// Account settings split into three tabs, each with its own form and Save. keepMounted on every TabsContent
// keeps the hidden panels in the page, so a name typed in Profile is still there after a look at
// Notifications. Each form says "Saved" in a live region, and the password form checks its two fields first.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type SaveState = "idle" | "saving" | "saved"

function useSave() {
  const [state, setState] = React.useState<SaveState>("idle")
  function save(event: React.FormEvent) {
    event.preventDefault()
    setState("saving")
    window.setTimeout(() => {
      setState("saved")
      window.setTimeout(() => setState("idle"), 2000)
    }, 900)
  }
  return { state, save }
}

function SaveFooter({ state, disabled }: { state: SaveState; disabled?: boolean }) {
  return (
    <CardFooter className="gap-3">
      <Button type="submit" disabled={disabled || state === "saving"}>
        {state === "saving" ? <Spinner data-icon="inline-start" /> : null}
        {state === "saving" ? "Saving…" : "Save"}
      </Button>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {state === "saved" ? "Saved." : ""}
      </p>
    </CardFooter>
  )
}

const ALERTS = [
  { id: "comments", label: "Comments", note: "When someone replies to you or mentions you.", on: true },
  { id: "invoices", label: "Paid invoices", note: "When a client pays an invoice you sent.", on: true },
  { id: "digest", label: "Weekly summary", note: "Hours, invoices and payments, every Monday.", on: false },
]

export default function TabsSettingsExample() {
  const profile = useSave()
  const password = useSave()
  const alerts = useSave()
  const [next, setNext] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const short = next.length > 0 && next.length < 12
  const mismatch = confirm.length > 0 && confirm !== next

  return (
    <Tabs defaultValue="profile" className="w-full max-w-md">
      <TabsList className="w-full">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="profile" keepMounted>
        <form onSubmit={profile.save}>
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Your name and email appear on invoices you send.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="tabs-settings-name">Name</Label>
                <Input id="tabs-settings-name" defaultValue="Maya Chen" autoComplete="name" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tabs-settings-email">Email</Label>
                <Input id="tabs-settings-email" type="email" defaultValue="maya@northwind.studio" autoComplete="email" />
              </div>
            </CardContent>
            <SaveFooter state={profile.state} />
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="password" keepMounted>
        <form onSubmit={password.save}>
          <Card>
            <CardHeader>
              <CardTitle>Password</CardTitle>
              <CardDescription>After you save, other devices are signed out.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="tabs-settings-current">Current password</Label>
                <Input id="tabs-settings-current" type="password" autoComplete="current-password" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tabs-settings-new">New password</Label>
                <Input
                  id="tabs-settings-new"
                  type="password"
                  autoComplete="new-password"
                  value={next}
                  onChange={(e) => setNext(e.target.value)}
                  aria-invalid={short || undefined}
                  aria-describedby="tabs-settings-new-hint"
                />
                <p id="tabs-settings-new-hint" className={short ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                  At least 12 characters.
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tabs-settings-confirm">Confirm new password</Label>
                <Input
                  id="tabs-settings-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  aria-invalid={mismatch || undefined}
                  aria-describedby={mismatch ? "tabs-settings-confirm-error" : undefined}
                />
                {mismatch ? (
                  <p id="tabs-settings-confirm-error" className="text-xs text-destructive">
                    The two passwords don&apos;t match.
                  </p>
                ) : null}
              </div>
            </CardContent>
            <SaveFooter state={password.state} disabled={next.length < 12 || confirm !== next} />
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="notifications" keepMounted>
        <form onSubmit={alerts.save}>
          <Card>
            <CardHeader>
              <CardTitle>Email notifications</CardTitle>
              <CardDescription>Sent to maya@northwind.studio.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {ALERTS.map((a) => (
                <div key={a.id} className="flex items-start justify-between gap-4">
                  <div className="grid gap-1">
                    <Label htmlFor={`tabs-settings-${a.id}`}>{a.label}</Label>
                    <p id={`tabs-settings-${a.id}-note`} className="text-xs text-muted-foreground">
                      {a.note}
                    </p>
                  </div>
                  <Switch id={`tabs-settings-${a.id}`} defaultChecked={a.on} aria-describedby={`tabs-settings-${a.id}-note`} />
                </div>
              ))}
            </CardContent>
            <SaveFooter state={alerts.state} />
          </Card>
        </form>
      </TabsContent>
    </Tabs>
  )
}
