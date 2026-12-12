"use client"

// Narrow a service's logs to an incident window: From and To on a 24-hour clock with seconds, the way
// log timestamps read. The fields are controlled, so a click on a line's timestamp starts the window
// there; pasting "14:03:12" into a field fills it too. A window that runs backwards offers a swap.
import * as React from "react"
import { ArrowLeftRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { TimeField, timeToSeconds } from "@/components/ui/time-picker"

type Level = "info" | "warn" | "error"

const LOGS: { at: string; level: Level; message: string }[] = [
  { at: "14:01:48", level: "info", message: "GET /v1/invoices 200 in 84 ms" },
  { at: "14:02:03", level: "info", message: "POST /v1/payments 201 in 212 ms" },
  { at: "14:02:31", level: "warn", message: "card-processor webhook retry 1 of 3" },
  { at: "14:03:12", level: "error", message: "POST /v1/payments 502: upstream timeout after 10 s" },
  { at: "14:03:14", level: "error", message: "POST /v1/payments 502: upstream timeout after 10 s" },
  { at: "14:03:40", level: "warn", message: "Circuit breaker open for card-processor" },
  { at: "14:04:55", level: "info", message: "Circuit breaker half-open, probing card-processor" },
  { at: "14:05:21", level: "info", message: "POST /v1/payments 201 in 340 ms" },
  { at: "14:06:10", level: "info", message: "GET /v1/customers/cus_8812 200 in 41 ms" },
]

const LEVEL_CLASS: Record<Level, string> = {
  info: "text-muted-foreground",
  warn: "text-foreground",
  error: "text-destructive",
}

export default function TimePickerTwentyFourHourExample() {
  const [from, setFrom] = React.useState<string | null>("14:02:30")
  const [to, setTo] = React.useState<string | null>("14:05:00")

  const lo = timeToSeconds(from)
  const hi = timeToSeconds(to)
  const backwards = lo !== null && hi !== null && lo > hi
  const inWindow = (at: string) => {
    const t = timeToSeconds(at) ?? 0
    return !backwards && (lo === null || t >= lo) && (hi === null || t <= hi)
  }
  const matches = LOGS.filter((line) => inWindow(line.at))
  const errors = matches.filter((line) => line.level === "error").length

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>payments-api logs</CardTitle>
        <CardDescription>Wednesday, December 2, 2026 · times in UTC</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2">
            <Label id="logs-from-label" htmlFor="logs-from">
              From
            </Label>
            <TimeField
              id="logs-from"
              aria-labelledby="logs-from-label"
              aria-describedby={backwards ? "logs-backwards" : undefined}
              aria-invalid={backwards}
              hourCycle={24}
              seconds
              secondStep={5}
              value={from}
              onValueChange={setFrom}
            />
          </div>
          <div className="grid gap-2">
            <Label id="logs-to-label" htmlFor="logs-to">
              To
            </Label>
            <TimeField
              id="logs-to"
              aria-labelledby="logs-to-label"
              aria-describedby={backwards ? "logs-backwards" : undefined}
              aria-invalid={backwards}
              hourCycle={24}
              seconds
              secondStep={5}
              value={to}
              onValueChange={setTo}
            />
          </div>
        </div>
        <div className="flex min-h-7 flex-wrap items-center justify-between gap-2 text-sm">
          {backwards ? (
            <>
              <p id="logs-backwards" className="text-destructive">
                From is after To.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFrom(to)
                  setTo(from)
                }}
              >
                <ArrowLeftRight data-icon="inline-start" />
                Swap
              </Button>
            </>
          ) : (
            <p role="status" className="text-muted-foreground">
              {matches.length} of {LOGS.length} lines
              {errors ? `, ${errors} ${errors === 1 ? "error" : "errors"}` : ""}
            </p>
          )}
        </div>
        <ol aria-label="Log lines" className="grid overflow-hidden rounded-lg border font-mono text-xs">
          {LOGS.map((line) => {
            const shown = inWindow(line.at)
            return (
              <li key={line.at} className={cn("flex items-center gap-2 border-b px-2 py-1.5 last:border-b-0", !shown && "opacity-45")}>
                <button
                  type="button"
                  aria-label={`Start the window at ${line.at}`}
                  onClick={() => setFrom(line.at)}
                  className="shrink-0 rounded-sm tabular-nums underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {line.at}
                </button>
                <span className={cn("w-9 shrink-0",LEVEL_CLASS[line.level])}>{line.level}</span>
                <span className="min-w-0 truncate">{line.message}</span>
                {shown ? null : <span className="sr-only">(outside the window)</span>}
              </li>
            )
          })}
        </ol>
      </CardContent>
    </Card>
  )
}
