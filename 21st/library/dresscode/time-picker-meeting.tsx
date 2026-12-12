"use client"

// Book a call from a CRM: a start and an end time in 15-minute steps on a 12-hour clock. Times that
// clash with the rep's own calendar are dimmed in both lists (isTimeDisabled), the end list says how
// long the call would run (optionHint), and moving the start keeps the call's length.
import * as React from "react"
import { CalendarDays, CircleCheck, Video } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { TimePicker, formatTime, secondsToTime, timeToSeconds } from "@/components/ui/time-picker"

const BUSY = [
  { from: "12:00", to: "13:00", title: "Lunch with Priya" },
  { from: "14:00", to: "14:30", title: "Team standup" },
  { from: "16:00", to: "17:00", title: "Pipeline review" },
]
const DAY_START = "08:00"
const DAY_END = "18:00"

const toMinutes = (time: string) => (timeToSeconds(time) ?? 0) / 60
const addMinutes = (time: string, minutes: number) => secondsToTime((timeToSeconds(time) ?? 0) + minutes * 60)
/** The first busy block a call from start to end would overlap. */
const clashWith = (start: string, end: string) => BUSY.find((b) => toMinutes(start) < toMinutes(b.to) && toMinutes(end) > toMinutes(b.from))
const busyAt = (time: string) => BUSY.find((b) => toMinutes(time) >= toMinutes(b.from) && toMinutes(time) < toMinutes(b.to))

function duration(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? (m ? `${h} hr ${m} min` : `${h} hr`) : `${m} min`
}

export default function TimePickerMeetingExample() {
  const [start, setStart] = React.useState<string | null>("10:30")
  const [end, setEnd] = React.useState<string | null>("11:15")
  const [sent, setSent] = React.useState(false)

  const length = start && end ? toMinutes(end) - toMinutes(start) : 0
  const startClash = start ? busyAt(start) : undefined
  const clash = start && end && length > 0 ? clashWith(start, end) : undefined
  const error = !start || !end ? null : length <= 0 ? "The call has to end after it starts." : clash ? `Overlaps ${clash.title} (${formatTime(clash.from)} – ${formatTime(clash.to)}).` : null
  const ready = !!start && !!end && !error

  const changeStart = (next: string | null) => {
    setStart(next)
    setSent(false)
    // Keep the call's length when the start moves, as long as it still ends within the day.
    if (next && length > 0 && toMinutes(next) + length <= toMinutes(DAY_END)) setEnd(addMinutes(next, length))
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Discovery call</CardTitle>
        <CardDescription>Harbor &amp; Pine Interiors, with Dana Whitfield</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-4" />
            Wednesday, December 9
          </span>
          <span className="flex items-center gap-1.5">
            <Video aria-hidden="true" className="size-4" />
            Video call
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2">
            <Label id="meeting-start-label" htmlFor="meeting-start">
              Starts
            </Label>
            <TimePicker
              id="meeting-start"
              aria-labelledby="meeting-start-label"
              aria-describedby={startClash ? "meeting-error" : undefined}
              value={start}
              onValueChange={changeStart}
              step={15}
              minuteStep={15}
              min={DAY_START}
              max={addMinutes(DAY_END, -15)}
              isTimeDisabled={(time) => !!busyAt(time)}
            />
          </div>
          <div className="grid gap-2">
            <Label id="meeting-end-label" htmlFor="meeting-end">
              Ends
            </Label>
            <TimePicker
              id="meeting-end"
              aria-labelledby="meeting-end-label"
              aria-describedby={error ? "meeting-error" : undefined}
              aria-invalid={!!error}
              value={end}
              onValueChange={(next) => {
                setEnd(next)
                setSent(false)
              }}
              step={15}
              minuteStep={15}
              min={start ? addMinutes(start, 15) : DAY_START}
              max={DAY_END}
              isTimeDisabled={(time) => !!start && !!clashWith(start, time)}
              optionHint={(time) => (start ? duration(toMinutes(time) - toMinutes(start)) : null)}
            />
          </div>
        </div>
        {error || startClash ? (
          <p id="meeting-error" className="text-sm text-destructive">
            {error ?? `You're in ${startClash?.title} then.`}
          </p>
        ) : null}
        <div className="grid gap-2 rounded-lg bg-muted p-3">
          <p className="text-xs font-medium text-muted-foreground">Already on your calendar</p>
          <ul className="grid gap-1.5 text-sm">
            {BUSY.map((b) => (
              <li key={b.from} className="flex items-center justify-between gap-3">
                <span className="truncate">{b.title}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {formatTime(b.from)} – {formatTime(b.to)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
          {sent ? <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-foreground" /> : null}
          {sent && start && end
            ? `Invite sent for ${formatTime(start)} – ${formatTime(end)}.`
            : ready && start && end
              ? `${formatTime(start)} – ${formatTime(end)} · ${duration(length)}`
              : "Pick a free start and end."}
        </p>
        <Button disabled={!ready || sent} onClick={() => setSent(true)}>
          Send invite
        </Button>
      </CardFooter>
    </Card>
  )
}
