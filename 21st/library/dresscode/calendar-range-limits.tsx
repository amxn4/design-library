"use client"

// Renting camera gear for 3 to 14 days. min and max hold the range to that length; on top of that, once
// the pick-up day is chosen, the days too close or too far for a return are disabled, so the limit shows
// in the calendar instead of only in an error. The hint under it says what to do next.
import * as React from "react"
import { addDays, differenceInCalendarDays, format, startOfToday } from "date-fns"
import type { DateRange } from "react-day-picker"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const MIN_DAYS = 3
const MAX_DAYS = 14
const DAILY = 45

const subscribe = () => () => {}
/** Today on the client; null while the server renders, so the dates never go stale. */
function useToday() {
  const time = React.useSyncExternalStore(subscribe, () => startOfToday().getTime(), () => 0)
  return React.useMemo(() => (time ? new Date(time) : null), [time])
}

export default function CalendarRangeLimitsExample() {
  const today = useToday()
  const [range, setRange] = React.useState<DateRange | undefined>()

  const days = range?.from && range.to ? differenceInCalendarDays(range.to, range.from) : 0
  // While only the pick-up day is set, the return must fall 3 to 14 days after it.
  const waitingForReturn = range?.from && !range.to
  const returnWindow =
    range?.from && waitingForReturn
      ? [
          { before: range.from },
          { from: addDays(range.from, 1), to: addDays(range.from, MIN_DAYS - 1) },
          { after: addDays(range.from, MAX_DAYS) },
        ]
      : []

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Full-frame cinema camera kit</CardTitle>
        <CardDescription>Body, two lenses, four batteries and a case.</CardDescription>
        <CardAction>
          <Badge variant="secondary">${DAILY} / day</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="grid justify-items-center gap-3">
        {today ? (
          <Calendar
            mode="range"
            min={MIN_DAYS}
            max={MAX_DAYS}
            selected={range}
            onSelect={(next, triggerDate) => {
              // A click after a finished range starts a new one on that day.
              setRange(range?.from && range.to ? { from: triggerDate, to: undefined } : next)
            }}
            defaultMonth={today}
            startMonth={today}
            disabled={[{ before: addDays(today, 1) }, ...returnWindow]}
            className="rounded-lg border [--cell-size:--spacing(9)]"
          />
        ) : (
          <Skeleton className="h-[316px] w-[270px] rounded-lg" />
        )}
        <p role="status" aria-live="polite" className="text-center text-sm text-muted-foreground">
          {days > 0 && range?.from && range.to
            ? `Pick up ${format(range.from, "MMM d")}, return ${format(range.to, "MMM d")}: ${days} days.`
            : range?.from
              ? `Pick up ${format(range.from, "MMM d")}. Return between ${format(addDays(range.from, MIN_DAYS), "MMM d")} and ${format(addDays(range.from, MAX_DAYS), "MMM d")}.`
              : `Rentals run ${MIN_DAYS} to ${MAX_DAYS} days. Pick the pick-up day first.`}
        </p>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <p className="text-sm">
          <span className="text-muted-foreground">Total </span>
          <span className="font-medium tabular-nums">{days > 0 ? `$${days * DAILY}` : "–"}</span>
        </p>
        <Button disabled={days < MIN_DAYS}>Rent for {days > 0 ? `${days} days` : "…"}</Button>
      </CardFooter>
    </Card>
  )
}
