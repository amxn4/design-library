"use client"

import { useState } from "react"
import {
  DesktopIcon,
  DeviceMobileIcon,
  LaptopIcon,
} from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const COPY = {
  title: "Active sessions",
  description: "Devices currently signed in to your Northwind account.",
  revokeAll: "Sign out all other devices",
  empty: "Only this device is signed in.",
}

const SESSIONS = [
  {
    id: "s1",
    device: "MacBook Pro",
    place: "Lisbon, Portugal",
    browser: "Safari 19",
    seen: "Active now",
    current: true,
    icon: LaptopIcon,
  },
  {
    id: "s2",
    device: "iPhone 16",
    place: "Lisbon, Portugal",
    browser: "Northwind app",
    seen: "12 minutes ago",
    current: false,
    icon: DeviceMobileIcon,
  },
  {
    id: "s3",
    device: "Windows desktop",
    place: "Porto, Portugal",
    browser: "Chrome 131",
    seen: "3 days ago",
    current: false,
    icon: DesktopIcon,
  },
  {
    id: "s4",
    device: "iPad Air",
    place: "Madrid, Spain",
    browser: "Safari 19",
    seen: "Oct 21",
    current: false,
    icon: DeviceMobileIcon,
  },
]

/** Signed-in devices with per-session sign out. */
export default function SettingsSessions01() {
  const [list, setList] = useState(SESSIONS)
  const others = list.filter((s) => !s.current)
  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y rounded-2xl border">
          {list.map((s) => (
            <li key={s.id} className="flex items-center gap-3 p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
                <s.icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{s.device}</p>
                  {s.current && <Badge>This device</Badge>}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {s.browser} · {s.place}
                </p>
                <p className="text-xs text-muted-foreground">{s.seen}</p>
              </div>
              {!s.current && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setList(list.filter((x) => x.id !== s.id))}
                >
                  Sign out
                </Button>
              )}
            </li>
          ))}
        </ul>
        {others.length === 0 && (
          <p className="mt-3 text-sm text-muted-foreground">{COPY.empty}</p>
        )}
      </CardContent>
      <CardFooter>
        <Button
          variant="destructive"
          disabled={others.length === 0}
          onClick={() => setList(list.filter((s) => s.current))}
        >
          {COPY.revokeAll}
        </Button>
      </CardFooter>
    </Card>
  )
}
