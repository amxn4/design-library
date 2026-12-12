"use client"

// Booking a stay: mode="range" with two months side by side (one on phones), the nights counted as the
// guest picks, and the price worked out from them. Past days are disabled and a range can't run across a
// night that is already taken (excludeDisabled starts a new range instead).
import * as React from "react"
import { addDays, differenceInCalendarDays, format, startOfToday } from "date-fns"
import type { DateRange } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

const NIGHTLY = 148
const CLEANING = 60

const subscribe = () => () => {}
/** Today on the client; null while the server renders, so the dates never go stale. */
function useToday() {
  const time = React.useSyncExternalStore(subscribe, () => startOfToday().getTime(), () => 0)
  return React.useMemo(() => (time ? new Date(time) : null), [time])
}

function subscribeToWidth(onChange: () => void) {
  const list = window.matchMedia("(min-width: 640px)")
  list.addEventListener("change", onChange)
  return () => list.removeEventListener("change", onChange)
}
/** Two months when there's room for them side by side. */
function useWide() {
  return React.useSyncExternalStore(subscribeToWidth, () => window.matchMedia("(min-width: 640px)").matches, () => true)
}

const money = (n: number) => `$${n.toLocaleString("en-US")}`

export default function CalendarStayExample() {
  const today = useToday()
  const wide = useWide()
  const [range, setRange] = React.useState<DateRange | undefined>()

  // Nights another guest already has: a long weekend about three weeks out.
  const taken = today ? [{ from: addDays(today, 19), to: addDays(today, 21) }] : []
  const nights = range?.from && range.to ? differenceInCalendarDays(range.to, range.from) : 0

  return (
    <Card className="w-full max-w-2xl gap-0 py-0">
      <CardContent className="flex justify-center p-3 sm:p-4">
        {today ? (
          <Calendar
            mode="range"
            numberOfMonths={wide ? 2 : 1}
            selected={range}
            onSelect={setRange}
            defaultMonth={today}
            startMonth={today}
            disabled={[{ before: today }, ...taken]}
            excludeDisabled
            className="[--cell-size:--spacing(9)]"
          />
        ) : (
          <Skeleton className="h-[316px] w-full max-w-[540px] rounded-lg" />
        )}
      </CardContent>
      <CardFooter className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="grid gap-1 text-sm">
          <p className="font-medium" role="status" aria-live="polite">
            {range?.from && range.to && nights > 0
              ? `${format(range.from, "EEE, MMM d")} to ${format(range.to, "EEE, MMM d")} · ${nights} ${nights === 1 ? "night" : "nights"}`
              : range?.from
                ? `Check-in ${format(range.from, "EEE, MMM d")}. Now pick the check-out day.`
                : "Pick your check-in day."}
          </p>
          {nights > 0 ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
              <span>
                {money(NIGHTLY)} × {nights}
              </span>
              <Separator orientation="vertical" className="h-3.5" />
              <span>Cleaning {money(CLEANING)}</span>
              <Separator orientation="vertical" className="h-3.5" />
              <span className="text-foreground">Total {money(NIGHTLY * nights + CLEANING)}</span>
            </div>
          ) : (
            <p className="text-muted-foreground">Harbour Loft, Lisbon · {money(NIGHTLY)} a night</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" disabled={!range} onClick={() => setRange(undefined)}>
            Clear
          </Button>
          <Button disabled={nights < 1}>Reserve</Button>
        </div>
      </CardFooter>
    </Card>
  )
}
