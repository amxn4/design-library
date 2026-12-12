"use client"

// An assignee picker on a task. The trigger shows the assignee's avatar, or a dashed circle when nobody is
// assigned, and its accessible name says what it is for ("Assignee: Priya Shah"). The menu lists people
// with their avatars as radio items: arrow keys move through them and the check marks the current one.
import * as React from "react"
import { UserRound } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const PHOTO = "https://dresscodeui.com/realestate"
const PEOPLE = [
  { id: "priya", name: "Priya Shah", initials: "PS", src: `${PHOTO}/agent-priya.webp` },
  { id: "daniel", name: "Daniel Ortiz", initials: "DO", src: `${PHOTO}/agent-daniel.webp` },
  { id: "elena", name: "Elena Varga", initials: "EV", src: `${PHOTO}/agent-elena.webp` },
  { id: "jonas", name: "Jonas Weber", initials: "JW", src: "" },
]

function Face({ id, size = "sm" }: { id: string; size?: "sm" | "default" }) {
  const p = PEOPLE.find((x) => x.id === id)
  if (!p)
    return (
      <span className="flex size-6 items-center justify-center rounded-full border border-dashed text-muted-foreground">
        <UserRound className="size-3.5" />
      </span>
    )
  return (
    <Avatar size={size}>
      {p.src ? <AvatarImage src={p.src} alt="" className="object-top" /> : null}
      <AvatarFallback>{p.initials}</AvatarFallback>
    </Avatar>
  )
}

export default function AvatarAssigneeExample() {
  const [assignee, setAssignee] = React.useState("priya")
  const person = PEOPLE.find((p) => p.id === assignee)

  return (
    <div className="grid w-full max-w-sm gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <p className="font-medium">Update the refund policy page</p>
          <p className="text-sm text-muted-foreground">Due Friday</p>
        </div>
        <Badge variant="outline">In progress</Badge>
      </div>
      <div className="flex items-center justify-between gap-3 border-t pt-3">
        <span className="text-sm text-muted-foreground">Assignee</span>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="sm" className="gap-2 pl-1" aria-label={`Assignee: ${person?.name ?? "Unassigned"}`} />}>
            <Face id={assignee} />
            {person?.name ?? "Unassigned"}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Assign to</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={assignee} onValueChange={(v) => setAssignee(v as string)}>
                {PEOPLE.map((p) => (
                  <DropdownMenuRadioItem key={p.id} value={p.id}>
                    <Face id={p.id} />
                    {p.name}
                  </DropdownMenuRadioItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuRadioItem value="">
                  <Face id="" />
                  Unassigned
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
