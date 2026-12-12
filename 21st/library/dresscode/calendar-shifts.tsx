"use client"

// A nurse picks next month's shifts. mode="multiple" toggles each day on and off; once twelve are picked the
// other days are disabled (rather than react-day-picker's max, which would quietly start over), and a
// counter and a list of the picked days follow along.
import * as React from "react"
import { addMonths, compareAsc, endOfMonth, format, isSameDay, isWeekend, startOfMonth, startOfToday } from "date-fns"
import { X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"

const SHIFTS = 12

const subscribe = () => () => {}
/** Today on the client; null while the server renders, so the dates never go stale. */
function useToday() {
  const time = React.useSyncExternalStore(subscribe, () => startOfToday().getTime(), () => 0)
  return React.useMemo(() => (time ? new Date(time) : null), [time])
}

export default function CalendarShiftsExample() {
  const today = useToday()
  const [days, setDays] = React.useState<Date[]>([])

  const month = today ? startOfMonth(addMonths(today, 1)) : null
  const full = days.length >= SHIFTS
  const sorted = [...days].sort(compareAsc)
  const weekends = days.filter((d) => isWeekend(d)).length

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{month ? `Shifts for ${format(month, "MMMM")}` : "Shifts for next month"}</CardTitle>
        <CardDescription>Ward 4B, 12-hour day shifts. Pick {SHIFTS}, at least two on a weekend.</CardDescription>
        <CardAction>
          <Badge variant={full ? "default" : "secondary"} className="tabular-nums">
            {days.length} / {SHIFTS}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-5 sm:grid-cols-[auto_1fr]">
        {month ? (
          <Calendar
            mode="multiple"
            selected={days}
            onSelect={(next) => setDays(next ?? [])}
            month={month}
            hideNavigation
            disabled={[
              { before: month },
              { after: endOfMonth(month) },
              // When all twelve are picked, only the picked days stay clickable (to un-pick them).
              (d) => full && !days.some((p) => isSameDay(p, d)),
            ]}
            showOutsideDays={false}
            className="justify-self-center rounded-lg border [--cell-size:--spacing(9)]"
          />
        ) : (
          <Skeleton className="h-[300px] w-[270px] justify-self-center rounded-lg" />
        )}
        <div className="grid content-start gap-4">
          <div className="grid gap-2">
            <Progress value={(days.length / SHIFTS) * 100} aria-label="Shifts picked" />
            <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
              {full
                ? weekends >= 2
                  ? "All twelve picked. Send them to your charge nurse."
                  : "Twelve picked, but fewer than two on a weekend. Swap one."
                : `${SHIFTS - days.length} more to pick${weekends < 2 ? `, ${2 - weekends} of them on a weekend` : ""}.`}
            </p>
          </div>
          {sorted.length ? (
            <ul className="flex flex-wrap gap-1.5" aria-label="Picked shifts">
              {sorted.map((d) => (
                <li key={d.getTime()}>
                  <Badge variant="outline" className="gap-1 pr-0.5 tabular-nums">
                    {format(d, "EEE d")}
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="size-4 rounded-sm"
                      aria-label={`Remove ${format(d, "EEEE, MMMM d")}`}
                      onClick={() => setDays((prev) => prev.filter((p) => !isSameDay(p, d)))}
                    >
                      <X className="size-3" />
                    </Button>
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Click days in the calendar to pick them; click again to drop one.</p>
          )}
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost" disabled={!days.length} onClick={() => setDays([])}>
          Clear
        </Button>
        <Button disabled={!full || weekends < 2}>Submit shifts</Button>
      </CardFooter>
    </Card>
  )
}
