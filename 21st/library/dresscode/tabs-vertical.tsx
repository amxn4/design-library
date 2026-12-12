"use client"

// A workspace's settings with the tabs down the left: orientation="vertical" stacks the list, switches the
// arrow keys to Up and Down and sets aria-orientation. On phones the root turns into a column, so the list
// sits above its panel at full width instead of squeezing it.
import { Blocks, CreditCard, Settings2, Users } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const MEMBERS = [
  { name: "Maya Chen", email: "maya@northwind.studio", role: "Owner" },
  { name: "Leo Park", email: "leo@northwind.studio", role: "Admin" },
  { name: "Ines Duarte", email: "ines@northwind.studio", role: "Member" },
]

const APPS = [
  { id: "calendar", name: "Calendar sync", note: "Adds due dates to your calendar.", on: true },
  { id: "accounting", name: "Accounting export", note: "Sends paid invoices every night.", on: false },
  { id: "chat", name: "Team chat alerts", note: "Posts new payments to a channel.", on: true },
]

export default function TabsVerticalExample() {
  return (
    <Tabs defaultValue="general" orientation="vertical" className="w-full max-w-2xl flex-col gap-4 sm:flex-row sm:gap-6">
      <TabsList className="w-full shrink-0 items-stretch sm:w-44">
        <TabsTrigger value="general">
          <Settings2 data-icon="inline-start" />
          General
        </TabsTrigger>
        <TabsTrigger value="members">
          <Users data-icon="inline-start" />
          Members
        </TabsTrigger>
        <TabsTrigger value="billing">
          <CreditCard data-icon="inline-start" />
          Billing
        </TabsTrigger>
        <TabsTrigger value="integrations">
          <Blocks data-icon="inline-start" />
          Integrations
        </TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="grid content-start gap-4">
        <div className="grid gap-1">
          <p className="font-heading text-base font-medium">General</p>
          <p className="text-muted-foreground">How the workspace shows up for your team and clients.</p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="tabs-vertical-name">Workspace name</Label>
          <Input id="tabs-vertical-name" defaultValue="Northwind Studio" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="tabs-vertical-url">Workspace URL</Label>
          <Input id="tabs-vertical-url" defaultValue="northwind" />
        </div>
      </TabsContent>

      <TabsContent value="members" className="grid content-start gap-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-heading text-base font-medium">3 members</p>
          <Button size="sm" variant="outline">
            Invite
          </Button>
        </div>
        <ul className="grid gap-3">
          {MEMBERS.map((m) => (
            <li key={m.email} className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>
                  {m.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1">
                <p className="truncate font-medium">{m.name}</p>
                <p className="truncate text-xs text-muted-foreground">{m.email}</p>
              </div>
              <Badge variant="secondary">{m.role}</Badge>
            </li>
          ))}
        </ul>
      </TabsContent>

      <TabsContent value="billing" className="grid content-start gap-4">
        <div className="grid gap-1">
          <p className="font-heading text-base font-medium">Team plan</p>
          <p className="text-muted-foreground">$24 per seat a month, 3 seats. Renews on January 4.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm">Change plan</Button>
          <Button size="sm" variant="outline">
            Download invoices
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="integrations" className="grid content-start gap-4">
        <p className="font-heading text-base font-medium">Integrations</p>
        {APPS.map((a) => (
          <div key={a.id} className="flex items-start justify-between gap-4">
            <div className="grid gap-1">
              <Label htmlFor={`tabs-vertical-${a.id}`}>{a.name}</Label>
              <p className="text-xs text-muted-foreground">{a.note}</p>
            </div>
            <Switch id={`tabs-vertical-${a.id}`} defaultChecked={a.on} />
          </div>
        ))}
      </TabsContent>
    </Tabs>
  )
}
