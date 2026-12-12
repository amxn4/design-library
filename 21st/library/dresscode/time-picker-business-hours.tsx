"use client"

// A bakery's opening hours for its listing: a switch per day and an opening and closing time on a
// 30-minute list. A day whose closing time isn't after its opening time says so under the row and
// blocks Save; Copy Monday fills the other weekdays. Each field is named by aria-label ("Monday opens").
import * as React from "react"
import { Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { TimePicker, timeToSeconds } from "@/components/ui/time-picker"

const DAYS = [
  { id: "mon", name: "Monday", short: "Mon" },
  { id: "tue", name: "Tuesday", short: "Tue" },
  { id: "wed", name: "Wednesday", short: "Wed" },
  { id: "thu", name: "Thursday", short: "Thu" },
  { id: "fri", name: "Friday", short: "Fri" },
  { id: "sat", name: "Saturday", short: "Sat" },
  { id: "sun", name: "Sunday", short: "Sun" },
] as const

type DayId = (typeof DAYS)[number]["id"]
type Hours = { open: boolean; from: string | null; to: string | null }

const SAVED: Record<DayId, Hours> = {
  mon: { open: true, from: "07:00", to: "15:00" },
  tue: { open: true, from: "07:00", to: "15:00" },
  wed: { open: true, from: "07:00", to: "15:00" },
  thu: { open: true, from: "07:00", to: "15:00" },
  fri: { open: true, from: "07:00", to: "17:00" },
  sat: { open: true, from: "08:00", to: "14:00" },
  sun: { open: false, from: "08:00", to: "13:00" },
}

function problem(hours: Hours) {
  if (!hours.open) return null
  if (!hours.from || !hours.to) return "Set an opening and a closing time."
  if ((timeToSeconds(hours.to) ?? 0) <= (timeToSeconds(hours.from) ?? 0)) return "Closes before it opens. Pick a later closing time."
  return null
}

export default function TimePickerBusinessHoursExample() {
  const [week, setWeek] = React.useState(SAVED)
  const [saved, setSaved] = React.useState(SAVED)
  const [justSaved, setJustSaved] = React.useState(false)

  const update = (day: DayId, patch: Partial<Hours>) => {
    setWeek((w) => ({ ...w, [day]: { ...w[day], ...patch } }))
    setJustSaved(false)
  }
  const problems = DAYS.filter((d) => problem(week[d.id])).length
  const dirty = JSON.stringify(week) !== JSON.stringify(saved)

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Opening hours</CardTitle>
        <CardDescription>Juniper Street Bakery, shown on your listing and receipts.</CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setWeek((w) => ({ ...w, tue: { ...w.mon }, wed: { ...w.mon }, thu: { ...w.mon }, fri: { ...w.mon } }))
              setJustSaved(false)
            }}
          >
            <Copy data-icon="inline-start" />
            Copy Monday
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {DAYS.map((day) => {
            const hours = week[day.id]
            const error = problem(hours)
            return (
              <li key={day.id} className="grid grid-cols-[2.5rem_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-2.5">
                <span className="text-sm font-medium">{day.short}</span>
                <Switch aria-label={`Open on ${day.name}`} checked={hours.open} onCheckedChange={(open) => update(day.id, { open })} />
                {hours.open ? (
                  <div className="col-span-3 flex items-center gap-2 sm:col-span-1">
                    <TimePicker
                      aria-label={`${day.name} opens`}
                      value={hours.from}
                      onValueChange={(from) => update(day.id, { from })}
                      step={30}
                      minuteStep={15}
                      min="05:00"
                      max="23:00"
                    />
                    <span aria-hidden="true" className="text-muted-foreground">
                      –
                    </span>
                    <TimePicker
                      aria-label={`${day.name} closes`}
                      aria-describedby={error ? `hours-${day.id}-error` : undefined}
                      aria-invalid={!!error}
                      value={hours.to}
                      onValueChange={(to) => update(day.id, { to })}
                      step={30}
                      minuteStep={15}
                      min="05:00"
                      max="23:00"
                    />
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Closed</span>
                )}
                {error ? (
                  <p id={`hours-${day.id}-error`} className="col-span-3 text-xs text-destructive sm:col-span-1 sm:col-start-3">
                    {error}
                  </p>
                ) : null}
              </li>
            )
          })}
        </ul>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {problems ? `Fix ${problems === 1 ? "1 day" : `${problems} days`} to save.` : justSaved ? "Saved. Your listing shows the new hours." : dirty ? "Unsaved changes" : "Up to date"}
        </p>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            disabled={!dirty}
            onClick={() => {
              setWeek(saved)
              setJustSaved(false)
            }}
          >
            Discard
          </Button>
          <Button
            disabled={!dirty || problems > 0}
            onClick={() => {
              setSaved(week)
              setJustSaved(true)
            }}
          >
            Save hours
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
