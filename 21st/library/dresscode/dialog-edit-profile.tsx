"use client"

// Edit a profile in a modal. The dialog is controlled (its open state lives in React) so Save can keep it open
// while the request runs, then close it and update the card behind it. The fields sit in a real <form>:
// Enter submits and required stops an empty name. Cancel is a DialogClose, so it needs no handler, and focus
// goes back to "Edit profile" when the modal closes.
import * as React from "react"
import { Pencil } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"

type Profile = { name: string; username: string; bio: string }

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

export default function DialogEditProfileExample() {
  const [open, setOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [status, setStatus] = React.useState("")
  const [bio, setBio] = React.useState("")
  const [profile, setProfile] = React.useState<Profile>({
    name: "Maya Chen",
    username: "mayachen",
    bio: "Product designer at Northwind. Type, grids and too much coffee.",
  })

  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setSaving(true)
    window.setTimeout(() => {
      setProfile({ name: String(data.get("name")).trim(), username: String(data.get("username")).trim(), bio: String(data.get("bio")).trim() })
      setSaving(false)
      setOpen(false)
      setStatus("Profile updated.")
    }, 900)
  }

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="grid gap-4">
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            <AvatarFallback>{initials(profile.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">{profile.name}</p>
            <p className="truncate text-sm text-muted-foreground">@{profile.username}</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{profile.bio}</p>
        <div className="flex items-center gap-3">
          <Dialog
            open={open}
            onOpenChange={(o) => {
              if (saving) return
              if (o) {
                setBio(profile.bio)
                setStatus("")
              }
              setOpen(o)
            }}
          >
            <DialogTrigger render={<Button variant="outline" />}>
              <Pencil data-icon="inline-start" />
              Edit profile
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>This is how people see you in comments and on shared boards.</DialogDescription>
              </DialogHeader>
              <form onSubmit={save} className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="dialog-profile-name">Name</Label>
                  <Input id="dialog-profile-name" name="name" required defaultValue={profile.name} autoComplete="name" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dialog-profile-username">Username</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <InputGroupText>@</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="dialog-profile-username"
                      name="username"
                      required
                      pattern="[a-z0-9_]{3,20}"
                      title="3 to 20 lowercase letters, numbers or underscores"
                      defaultValue={profile.username}
                      autoComplete="username"
                    />
                  </InputGroup>
                </div>
                <div className="grid gap-2">
                  <div className="flex items-baseline justify-between">
                    <Label htmlFor="dialog-profile-bio">Bio</Label>
                    <span className="text-xs text-muted-foreground tabular-nums">{bio.length}/120</span>
                  </div>
                  <Textarea id="dialog-profile-bio" name="bio" maxLength={120} rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
                </div>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" disabled={saving} />}>Cancel</DialogClose>
                  <Button type="submit" disabled={saving}>
                    {saving ? <Spinner data-icon="inline-start" /> : null}
                    {saving ? "Saving…" : "Save changes"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
            {status}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
