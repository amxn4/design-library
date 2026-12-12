"use client"

// Invite several teammates from one modal. Type or paste addresses: Enter, a comma or a space turns each
// valid one into a chip, and anything that isn't an email stays in the box with a message under it. One role
// applies to the whole batch, and the button says how many invites it will send. Sending closes the modal
// and the new people show up in the list as Invited.
import * as React from "react"
import { UserPlus, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const ROLES = [
  { value: "member", label: "Member" },
  { value: "admin", label: "Admin" },
  { value: "viewer", label: "Viewer" },
]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Person = { email: string; role: string; invited?: boolean }

export default function DialogInviteExample() {
  const [open, setOpen] = React.useState(false)
  const [team, setTeam] = React.useState<Person[]>([
    { email: "maya@northwind.studio", role: "Admin" },
    { email: "jonah@northwind.studio", role: "Member" },
  ])
  const [emails, setEmails] = React.useState<string[]>([])
  const [draft, setDraft] = React.useState("")
  const [error, setError] = React.useState("")
  const [role, setRole] = React.useState("member")

  // Turns what's typed into chips; returns what couldn't be added.
  function commit(text: string) {
    const parts = text.split(/[\s,;]+/).filter(Boolean)
    const bad = parts.filter((p) => !EMAIL.test(p))
    const good = parts.filter((p) => EMAIL.test(p)).map((p) => p.toLowerCase())
    setEmails((list) => [...new Set([...list, ...good])].filter((e) => !team.some((t) => t.email === e)))
    setDraft(bad.join(" "))
    setError(bad.length ? `${bad.join(", ")} ${bad.length > 1 ? "aren't email addresses" : "isn't an email address"}.` : "")
  }

  function send() {
    const label = ROLES.find((r) => r.value === role)?.label ?? "Member"
    setTeam((t) => [...t, ...emails.map((email) => ({ email, role: label, invited: true }))])
    setEmails([])
    setOpen(false)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Team</CardTitle>
        <CardDescription>People who can open Northwind&apos;s boards.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <ul className="grid gap-2">
          {team.map((p) => (
            <li key={p.email} className="flex items-center gap-2 text-sm">
              <span className="min-w-0 flex-1 truncate">{p.email}</span>
              {p.invited ? <Badge variant="outline">Invited</Badge> : null}
              <span className="text-muted-foreground">{p.role}</span>
            </li>
          ))}
        </ul>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (!o) {
              setDraft("")
              setError("")
            }
          }}
        >
          <DialogTrigger render={<Button variant="outline" className="w-fit" />}>
            <UserPlus data-icon="inline-start" />
            Invite teammates
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Invite teammates</DialogTitle>
              <DialogDescription>They get an email with a link that works for 7 days.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="dialog-invite-emails">Email addresses</Label>
              <div className="flex min-h-8 flex-wrap items-center gap-1.5 rounded-lg border border-input px-1.5 py-1 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
                {emails.map((e) => (
                  <Badge key={e} variant="secondary" className="h-6 gap-1 pr-0.5">
                    {e}
                    <button
                      type="button"
                      aria-label={`Remove ${e}`}
                      onClick={() => setEmails((list) => list.filter((x) => x !== e))}
                      className="grid size-4 place-items-center rounded-full hover:bg-foreground/10"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
                <input
                  id="dialog-invite-emails"
                  value={draft}
                  onChange={(e) => {
                    const v = e.target.value
                    if (/[\s,;]$/.test(v)) commit(v)
                    else setDraft(v)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      commit(draft)
                    } else if (e.key === "Backspace" && !draft && emails.length) {
                      setEmails((list) => list.slice(0, -1))
                    }
                  }}
                  onPaste={(e) => {
                    e.preventDefault()
                    commit(draft + " " + e.clipboardData.getData("text"))
                  }}
                  onBlur={() => draft && commit(draft)}
                  placeholder={emails.length ? "" : "ana@studio.com, leo@studio.com"}
                  aria-invalid={error ? true : undefined}
                  aria-describedby="dialog-invite-hint"
                  autoComplete="off"
                  className="h-6 min-w-32 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
                />
              </div>
              <p id="dialog-invite-hint" className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"} role={error ? "alert" : undefined}>
                {error || "Separate addresses with commas, spaces or Enter."}
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dialog-invite-role">Role</Label>
              <Select items={ROLES} value={role} onValueChange={(v) => v != null && setRole(String(v))}>
                <SelectTrigger id="dialog-invite-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <Button onClick={send} disabled={!emails.length}>
                {emails.length > 1 ? `Send ${emails.length} invites` : "Send invite"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
