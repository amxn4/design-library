"use client"

import * as React from "react"

import {
  StatusDot,
  StatusPill,
  type Status,
} from "@/components/mizzle/chat/status-dot"

const STATUSES: Status[] = ["online", "away", "busy", "offline"]

export default function StatusDotDemo() {
  const [index, setIndex] = React.useState(0)
  React.useEffect(() => {
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % STATUSES.length),
      1800
    )
    return () => window.clearInterval(timer)
  }, [])
  const status = STATUSES[index]

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-3">
        <span className="relative grid size-11 place-items-center rounded-full bg-[oklch(0.7_0.12_300)] text-[14px] font-medium text-white">
          KU
          <StatusDot
            status={status}
            size={12}
            className="absolute -right-0.5 -bottom-0.5 rounded-full shadow-[0_0_0_2.5px_var(--background)]"
          />
        </span>
        <div className="flex flex-col">
          <span className="text-[14px] font-medium text-foreground">
            Keza Uwase
          </span>
          <StatusPill status={status} className="-ml-2.5 bg-transparent!" />
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {STATUSES.map((entry) => (
          <StatusPill key={entry} status={entry} />
        ))}
      </div>
    </div>
  )
}
