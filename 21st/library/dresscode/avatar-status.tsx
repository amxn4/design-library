"use client"

// A profile header with a presence dot. AvatarBadge sits on the avatar's corner with a ring in the page
// color; its color changes with the status, and the status is also written next to the name, because a
// dot alone says nothing to a screen reader or to people who can't tell the colors apart. The name is
// printed too, so the avatar itself is hidden from screen readers.
import * as React from "react"

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

const STATUS = {
  online: { label: "Online", dot: "bg-primary" },
  away: { label: "Away", dot: "bg-muted-foreground" },
  busy: { label: "Do not disturb", dot: "bg-destructive" },
} as const
type Status = keyof typeof STATUS

export default function AvatarStatusExample() {
  const [status, setStatus] = React.useState<Status>("online")

  return (
    <div className="grid w-full max-w-sm gap-5">
      <div className="flex items-center gap-4">
        <Avatar size="lg" className="size-16" aria-hidden>
          <AvatarImage src="https://dresscodeui.com/realestate/agent-daniel.webp" alt="" className="object-top" />
          <AvatarFallback className="text-lg">DO</AvatarFallback>
          <AvatarBadge className={cn("size-4!", STATUS[status].dot)} />
        </Avatar>
        <div className="grid gap-0.5">
          <p className="text-lg font-semibold">Daniel Ortiz</p>
          <p className="text-sm text-muted-foreground">
            Support lead <span aria-hidden>·</span> <span className="text-foreground">{STATUS[status].label}</span>
          </p>
        </div>
      </div>
      <div className="grid gap-2">
        <Label id="avatar-status-label">Set your status</Label>
        <ToggleGroup aria-labelledby="avatar-status-label" variant="outline" size="sm" spacing={0} value={[status]} onValueChange={(v) => v[0] && setStatus(v[0] as Status)}>
          {(Object.keys(STATUS) as Status[]).map((s) => (
            <ToggleGroupItem key={s} value={s}>
              <span className={cn("size-2 rounded-full", STATUS[s].dot)} />
              {STATUS[s].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  )
}
