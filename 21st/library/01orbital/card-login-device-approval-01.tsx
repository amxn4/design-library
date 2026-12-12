"use client"

import { useEffect, useState } from "react"
import { DeviceMobileIcon, LaptopIcon, MapPinIcon } from "@phosphor-icons/react"

import { StatValue } from "@/components/stats/stats"
import { Text } from "@/components/text/text"
import { Title } from "@/components/title/title"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const COPY = {
  title: "Approve this sign-in",
  body: "We sent a request to your phone. Open Orbcore and tap the number below to approve.",
  numberLabel: "Number to tap",
  number: "47",
  deviceLabel: "Signing in from",
  device: "MacBook Pro, Chrome",
  place: "Portland, Oregon",
  time: "Just now",
  waiting: "Waiting for approval",
  approved: "Approved. Signing you in.",
  simulate: "I approved it on my phone",
  resend: "Send another request",
  resent: "Request sent again",
  denied: "Sign-in blocked. We’ll ask you to reset your password.",
  deny: "This wasn’t me",
} as const

export default function LoginDeviceApproval01() {
  const [approved, setApproved] = useState(false)
  const [denied, setDenied] = useState(false)
  const [cooling, setCooling] = useState(false)

  useEffect(() => {
    if (!cooling) return
    const t = setTimeout(() => setCooling(false), 5000)
    return () => clearTimeout(t)
  }, [cooling])

  const settled = approved || denied

  return (
    <div className="flex min-h-160 w-full items-center justify-center bg-muted/40 px-4 py-12">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center gap-6 px-6 text-center sm:px-8">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted">
            <DeviceMobileIcon className="size-6" weight="duotone" />
          </span>
          <div className="flex flex-col gap-1.5">
            <Title render={<h2 />}>{COPY.title}</Title>
            <Text size="sm" variant="muted">
              {COPY.body}
            </Text>
          </div>

          <div className="flex w-full flex-col items-center gap-1 rounded-2xl bg-muted py-5">
            <span className="text-xs text-muted-foreground">
              {COPY.numberLabel}
            </span>
            <StatValue className="text-5xl font-semibold tracking-tight tabular-nums">
              {COPY.number}
            </StatValue>
          </div>

          <dl className="flex w-full flex-col gap-3 text-left text-sm">
            <div className="flex items-center gap-3">
              <LaptopIcon className="size-5 text-muted-foreground" />
              <div className="flex flex-col">
                <dt className="sr-only">{COPY.deviceLabel}</dt>
                <dd className="font-medium">{COPY.device}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPinIcon className="size-5 text-muted-foreground" />
              <dd className="text-muted-foreground">
                {COPY.place} · {COPY.time}
              </dd>
            </div>
          </dl>

          <Text size="sm" variant="muted" role="status">
            {approved
              ? COPY.approved
              : denied
                ? COPY.denied
                : cooling
                  ? COPY.resent
                  : COPY.waiting}
          </Text>

          <div className="flex w-full flex-col gap-2">
            <Button
              type="button"
              size="lg"
              className="w-full text-base"
              disabled={settled}
              onClick={() => setApproved(true)}
            >
              {COPY.simulate}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={settled || cooling}
              onClick={() => setCooling(true)}
            >
              {COPY.resend}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              disabled={settled}
              onClick={() => setDenied(true)}
            >
              {COPY.deny}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
