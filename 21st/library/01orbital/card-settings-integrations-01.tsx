"use client"

import { useState } from "react"
import { CheckCircleIcon } from "@phosphor-icons/react"

import { Text } from "@/components/text/text"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const COPY = {
  title: "Integrations",
  description: "Connect Parcel to the tools your team already uses.",
}

const INTEGRATIONS = [
  {
    key: "slack",
    name: "Slack",
    note: "Post delivery alerts to a channel",
    initial: "S",
    tone: "bg-fuchsia-500",
    on: true,
  },
  {
    key: "github",
    name: "GitHub",
    note: "Link commits to delivery notes",
    initial: "G",
    tone: "bg-slate-700",
    on: true,
  },
  {
    key: "linear",
    name: "Linear",
    note: "Create issues from failed deliveries",
    initial: "L",
    tone: "bg-indigo-500",
    on: false,
  },
  {
    key: "zapier",
    name: "Zapier",
    note: "Trigger zaps on status changes",
    initial: "Z",
    tone: "bg-orange-500",
    on: false,
  },
  {
    key: "stripe",
    name: "Stripe",
    note: "Sync invoices and refunds",
    initial: "St",
    tone: "bg-violet-500",
    on: true,
  },
  {
    key: "sheets",
    name: "Google Sheets",
    note: "Export daily manifests",
    initial: "Sh",
    tone: "bg-emerald-600",
    on: false,
  },
]

/** Grid of integration cards with connect and disconnect. */
export default function SettingsIntegrations01() {
  const [on, setOn] = useState<Record<string, boolean>>(
    Object.fromEntries(INTEGRATIONS.map((i) => [i.key, i.on]))
  )
  const count = Object.values(on).filter(Boolean).length
  return (
    <Card className="mx-auto w-full max-w-3xl">
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>
          {COPY.description} {count} connected.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3 sm:grid-cols-2">
          {INTEGRATIONS.map((i) => (
            <li
              key={i.key}
              className="flex flex-col gap-4 rounded-2xl border p-4"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white ${i.tone}`}
                >
                  {i.initial}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{i.name}</p>
                  <Text size="sm" variant="muted">
                    {i.note}
                  </Text>
                </div>
              </div>
              <div className="flex items-center justify-between">
                {on[i.key] ? (
                  <Badge variant="secondary">
                    <CheckCircleIcon data-icon="inline-start" />
                    Connected
                  </Badge>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Not connected
                  </span>
                )}
                <Button
                  size="sm"
                  variant={on[i.key] ? "outline" : "default"}
                  onClick={() => setOn({ ...on, [i.key]: !on[i.key] })}
                >
                  {on[i.key] ? "Disconnect" : "Connect"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
