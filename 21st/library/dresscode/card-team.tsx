"use client"

// A team card from workspace settings. CardAction shows the seats left; CardContent lists the members with
// an avatar, their email and a role Select each (the owner's role is fixed); CardFooter invites a new
// member by email. The list and the seat count update together, and the card says when the seats run out.
import * as React from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const ROLES = ["Admin", "Member", "Viewer"]
const SEATS = 5
type Member = { email: string; name: string; role: string }

const START: Member[] = [
  { name: "Maya Chen", email: "maya@northwind.studio", role: "Owner" },
  { name: "Leo Park", email: "leo@northwind.studio", role: "Admin" },
  { name: "Ines Duarte", email: "ines@northwind.studio", role: "Viewer" },
]

const initials = (name: string) =>
  name
    .split(/[\s.@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")

export default function CardTeamExample() {
  const [members, setMembers] = React.useState(START)
  const [email, setEmail] = React.useState("")
  const [news, setNews] = React.useState("")
  const left = SEATS - members.length
  const valid = /^\S+@\S+\.\S+$/.test(email) && !members.some((m) => m.email === email)

  function invite(event: React.FormEvent) {
    event.preventDefault()
    if (!valid || left === 0) return
    setMembers((v) => [...v, { email, name: email.split("@")[0], role: "Member" }])
    setNews(`Invite sent to ${email}.`)
    setEmail("")
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Team</CardTitle>
        <CardDescription>People who can see invoices and clients.</CardDescription>
        <CardAction>
          <Badge variant={left ? "secondary" : "outline"} className="tabular-nums">
            {left} of {SEATS} seats left
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3">
          {members.map((m) => (
            <li key={m.email} className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>{initials(m.name)}</AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1">
                <p className="truncate font-medium">{m.name}</p>
                <p className="truncate text-xs text-muted-foreground">{m.email}</p>
              </div>
              {m.role === "Owner" ? (
                <span className="w-24 px-2.5 text-sm text-muted-foreground">Owner</span>
              ) : (
                <Select value={m.role} onValueChange={(role) => setMembers((v) => v.map((x) => (x.email === m.email ? { ...x, role: role as string } : x)))}>
                  <SelectTrigger size="sm" className="w-24" aria-label={`Role for ${m.name}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <form onSubmit={invite} className="flex w-full gap-2">
          <Input
            type="email"
            aria-label="Email to invite"
            placeholder={left ? "name@company.com" : "No seats left"}
            disabled={left === 0}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" disabled={!valid || left === 0}>
            Invite
          </Button>
        </form>
      </CardFooter>
      <p role="status" aria-live="polite" className="sr-only">
        {news}
      </p>
    </Card>
  )
}
