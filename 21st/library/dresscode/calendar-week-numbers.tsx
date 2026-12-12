"use client"

// A timesheet picked by week. ISOWeek starts weeks on Monday and numbers them the ISO way, showWeekNumber
// puts that number at the start of each row, and a click on any day selects its whole week as a range
// (the second argument of onSelect is the day that was clicked). The hours for that week fill the list.
import * as React from "react"
import { differenceInCalendarDays, eachDayOfInterval, endOfISOWeek, format, getISOWeek, isAfter, isWeekend, startOfISOWeek, startOfToday } from "date-fns"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const EPOCH = new Date(2020, 0, 6)

/** Sample logged hours, the same every time for the same day; nothing on weekends or in the future. */
function hoursOn(day: Date, today: Date) {
  if (isWeekend(day) || isAfter(day, today)) return 0
  const n = differenceInCalendarDays(day, EPOCH)
  return [7.5, 8, 6.5, 8, 8.5, 7, 6][((n % 7) + 7) % 7]
}

const subscribe = () => () => {}
/** Today on the client; null while the server renders, so the dates never go stale. */
function useToday() {
  const time = React.useSyncExternalStore(subscribe, () => startOfToday().getTime(), () => 0)
  return React.useMemo(() => (time ? new Date(time) : null), [time])
}

export default function CalendarWeekNumbersExample() {
  const today = useToday()
  const [picked, setPicked] = React.useState<Date>()
  const anchor = picked ?? today

  const week = anchor ? { from: startOfISOWeek(anchor), to: endOfISOWeek(anchor) } : undefined
  const days = week && today ? eachDayOfInterval({ start: week.from, end: week.to }).map((d) => ({ day: d, hours: hoursOn(d, today) })) : []
  const total = days.reduce((sum, d) => sum + d.hours, 0)

  return (
    <Card className="w-full max-w-2xl gap-0 py-0 sm:flex-row">
      <div className="flex justify-center border-b p-3 sm:border-r sm:border-b-0">
        {today && week ? (
          <Calendar
            mode="range"
            required
            ISOWeek
            showWeekNumber
            selected={week}
            onSelect={(_, clicked) => setPicked(clicked)}
            disabled={{ after: endOfISOWeek(today) }}
            className="bg-transparent [--cell-size:--spacing(9)]"
          />
        ) : (
          <Skeleton className="h-[316px] w-[306px] rounded-lg" />
        )}
      </div>
      <section aria-labelledby="calendar-week-title" className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="grid gap-0.5">
            <h3 id="calendar-week-title" className="font-heading text-base font-medium">
              {week ? `Week ${getISOWeek(week.from)}` : "This week"}
            </h3>
            <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
              {week ? `${format(week.from, "MMM d")} to ${format(week.to, "MMM d, yyyy")}` : ""}
            </p>
          </div>
          <Badge variant={total >= 40 ? "default" : "secondary"} className="tabular-nums">
            {total} h of 40
          </Badge>
        </div>
        <ul className="grid gap-1 text-sm">
          {days.map(({ day, hours }) => (
            <li key={day.getTime()} className="flex items-center justify-between gap-3 border-b py-1.5 last:border-b-0">
              <span className={isWeekend(day) ? "text-muted-foreground" : undefined}>{format(day, "EEEE d")}</span>
              <span className="text-muted-foreground tabular-nums">{hours ? `${hours} h` : "–"}</span>
            </li>
          ))}
        </ul>
        <Button className="mt-auto" disabled={!total}>
          Submit week {week ? getISOWeek(week.from) : ""}
        </Button>
      </section>
    </Card>
  )
}
