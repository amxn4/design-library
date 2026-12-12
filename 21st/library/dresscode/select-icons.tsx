"use client"

// An issue's properties: status, priority and assignee, each a Select whose items carry an icon or an
// avatar. SelectValue takes a function as its child, so the trigger draws the same icon and label as the
// chosen item; icons are decorative (aria-hidden), the text says it all.
import * as React from "react"
import { Circle, CircleCheck, CircleDashed, CircleDot, CircleX, Minus, SignalHigh, SignalLow, SignalMedium, TriangleAlert, UserRound } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const STATUS = [
  { value: "backlog", label: "Backlog", Icon: CircleDashed },
  { value: "todo", label: "Todo", Icon: Circle },
  { value: "in-progress", label: "In progress", Icon: CircleDot },
  { value: "done", label: "Done", Icon: CircleCheck },
  { value: "canceled", label: "Canceled", Icon: CircleX },
]

const PRIORITY = [
  { value: "none", label: "No priority", Icon: Minus },
  { value: "urgent", label: "Urgent", Icon: TriangleAlert },
  { value: "high", label: "High", Icon: SignalHigh },
  { value: "medium", label: "Medium", Icon: SignalMedium },
  { value: "low", label: "Low", Icon: SignalLow },
]

const PEOPLE = [
  { value: "unassigned", label: "Unassigned", initials: "" },
  { value: "maya", label: "Maya Chen", initials: "MC" },
  { value: "tomas", label: "Tomás Ruiz", initials: "TR" },
  { value: "priya", label: "Priya Nair", initials: "PN" },
  { value: "jonah", label: "Jonah Weiss", initials: "JW" },
]

function Person({ value }: { value: string }) {
  const p = PEOPLE.find((x) => x.value === value) ?? PEOPLE[0]
  return (
    <>
      {p.initials ? (
        <Avatar size="sm" aria-hidden>
          <AvatarFallback>{p.initials}</AvatarFallback>
        </Avatar>
      ) : (
        <UserRound aria-hidden className="text-muted-foreground" />
      )}
      {p.label}
    </>
  )
}

function WithIcon({ list, value }: { list: typeof STATUS; value: string }) {
  const item = list.find((x) => x.value === value) ?? list[0]
  return (
    <>
      <item.Icon aria-hidden className="text-muted-foreground" />
      {item.label}
    </>
  )
}

export default function SelectIconsExample() {
  const [status, setStatus] = React.useState("in-progress")
  const [priority, setPriority] = React.useState("high")
  const [assignee, setAssignee] = React.useState("priya")

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="tabular-nums">
            ENG-482
          </Badge>
          <CardDescription>Payments</CardDescription>
        </div>
        <CardTitle>Pay button charges twice on slow connections</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 gap-y-2.5">
        <Label htmlFor="select-icons-status" className="font-normal text-muted-foreground">
          Status
        </Label>
        <Select value={status} onValueChange={(v) => v && setStatus(v)}>
          <SelectTrigger id="select-icons-status" className="w-full">
            <SelectValue>{(v: string) => <WithIcon list={STATUS} value={v} />}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {STATUS.map(({ value, label, Icon }) => (
              <SelectItem key={value} value={value}>
                <Icon aria-hidden className="text-muted-foreground" />
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Label htmlFor="select-icons-priority" className="font-normal text-muted-foreground">
          Priority
        </Label>
        <Select value={priority} onValueChange={(v) => v && setPriority(v)}>
          <SelectTrigger id="select-icons-priority" className="w-full">
            <SelectValue>{(v: string) => <WithIcon list={PRIORITY} value={v} />}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {PRIORITY.map(({ value, label, Icon }) => (
              <SelectItem key={value} value={value}>
                <Icon aria-hidden className={value === "urgent" ? "text-destructive" : "text-muted-foreground"} />
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Label htmlFor="select-icons-assignee" className="font-normal text-muted-foreground">
          Assignee
        </Label>
        <Select value={assignee} onValueChange={(v) => v && setAssignee(v)}>
          <SelectTrigger id="select-icons-assignee" className="w-full">
            <SelectValue>{(v: string) => <Person value={v} />}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {PEOPLE.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                <Person value={p.value} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  )
}
