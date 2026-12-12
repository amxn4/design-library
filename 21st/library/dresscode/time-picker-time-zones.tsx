"use client"

// Find a time for a call across New York, Lisbon and Bengaluru: pick it in one city's time and see
// it everywhere else, worked out with Intl.DateTimeFormat for the call's date. The list marks the
// times when everyone is within their hours (optionHint), and switching the city you plan in keeps the
// same moment and rewrites the time in that city's clock.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TimePicker, formatTime, isTimeInRange, secondsToTime, timeToSeconds } from "@/components/ui/time-picker"

const DATE = { year: 2026, month: 11, day: 15 } // Tuesday, December 15, 2026
const CALL_MINUTES = 30

const CITIES = [
  { id: "nyc", city: "New York", zone: "America/New_York", people: "Ana, Marcus", from: "08:00", to: "18:00" },
  { id: "lis", city: "Lisbon", zone: "Europe/Lisbon", people: "You, Inês", from: "09:00", to: "18:00" },
  { id: "blr", city: "Bengaluru", zone: "Asia/Kolkata", people: "Rohan, Meera", from: "10:00", to: "20:00" },
] as const

type City = (typeof CITIES)[number]
const ZONE_ITEMS = CITIES.map((c) => ({ value: c.id, label: c.city }))

const formatters = new Map<string, Intl.DateTimeFormat>()

/** The wall-clock date and time in a time zone at a moment, read with Intl (one formatter per zone). */
function wallClock(utc: number, timeZone: string) {
  let formatter = formatters.get(timeZone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
    formatters.set(timeZone, formatter)
  }
  const parts = formatter.formatToParts(new Date(utc))
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  return { year: get("year"), month: get("month") - 1, day: get("day"), hour: get("hour"), minute: get("minute") }
}

/** The moment it is `time` on DATE in a time zone. */
function toUtc(time: string, timeZone: string) {
  const seconds = timeToSeconds(time) ?? 0
  const guess = Date.UTC(DATE.year, DATE.month, DATE.day) + seconds * 1000
  const offset = (at: number) => {
    const w = wallClock(at, timeZone)
    return Date.UTC(w.year, w.month, w.day, w.hour, w.minute) - at
  }
  const first = guess - offset(guess)
  return guess - offset(first)
}

function inCity(utc: number, city: City) {
  const w = wallClock(utc, city.zone)
  const time = secondsToTime(w.hour * 3600 + w.minute * 60)
  const dayShift = Math.round((Date.UTC(w.year, w.month, w.day) - Date.UTC(DATE.year, DATE.month, DATE.day)) / 86_400_000)
  // The whole call has to fit: it starts at or after `from` and ends by `to`.
  const free = isTimeInRange(time, city.from, secondsToTime((timeToSeconds(city.to) ?? 0) - CALL_MINUTES * 60))
  return { time, dayShift, free }
}

export default function TimePickerTimeZonesExample() {
  const [planIn, setPlanIn] = React.useState<City["id"]>("lis")
  const [time, setTime] = React.useState<string | null>("14:00")
  const host = CITIES.find((c) => c.id === planIn) ?? CITIES[1]

  const utc = time ? toUtc(time, host.zone) : null
  const rows = CITIES.map((city) => ({ city, at: utc === null ? null : inCity(utc, city) }))
  const freeCount = rows.filter((r) => r.at?.free).length
  const everyoneFree = (t: string) => CITIES.every((city) => inCity(toUtc(t, host.zone), city).free)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Design review</CardTitle>
        <CardDescription>Tuesday, December 15 · {CALL_MINUTES} min · six people in three cities</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2">
            <Label htmlFor="zones-plan-in">Plan in</Label>
            <Select
              items={ZONE_ITEMS}
              value={planIn}
              onValueChange={(next) => {
                const city = CITIES.find((c) => c.id === next)
                if (!city) return
                // Same moment, the new city's clock.
                if (utc !== null) setTime(inCity(utc, city).time)
                setPlanIn(city.id)
              }}
            >
              <SelectTrigger id="zones-plan-in" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ZONE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label id="zones-time-label" htmlFor="zones-time">
              Starts
            </Label>
            <TimePicker id="zones-time" aria-labelledby="zones-time-label" value={time} onValueChange={setTime} step={30} minuteStep={15} optionHint={(t) => (everyoneFree(t) ? "everyone free" : null)} />
          </div>
        </div>
        <ul aria-label="The call in each city" className="grid gap-2">
          {rows.map(({ city, at }) => (
            <li key={city.id} className="flex items-center gap-3 rounded-lg border px-3 py-2.5">
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate text-sm font-medium">
                  {city.city}
                  {city.id === planIn ? <span className="font-normal text-muted-foreground"> (planning)</span> : null}
                </span>
                <span className="truncate text-xs text-muted-foreground">{city.people}</span>
              </div>
              <div className="grid justify-items-end gap-1">
                <span className="text-sm font-medium tabular-nums">
                  {at ? formatTime(at.time) : "–"}
                  {at && at.dayShift ? <span className="ml-1 text-xs font-normal text-muted-foreground">{at.dayShift > 0 ? "next day" : "day before"}</span> : null}
                </span>
                {at ? <Badge variant={at.free ? "secondary" : "outline"}>{at.free ? "In hours" : `Hours ${formatTime(city.from)}–${formatTime(city.to)}`}</Badge> : null}
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <p role="status" className="text-sm text-muted-foreground">
          {utc === null
            ? "Pick a start time."
            : freeCount === CITIES.length
              ? "Inside everyone's working hours."
              : `${CITIES.length - freeCount} of ${CITIES.length} ${CITIES.length - freeCount === 1 ? "city is" : "cities are"} outside their hours. Times marked “everyone free” in the list fit all three.`}
        </p>
      </CardFooter>
    </Card>
  )
}
