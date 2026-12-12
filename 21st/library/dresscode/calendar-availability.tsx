"use client"

// Choosing a delivery day. Sundays, fully booked days and anything outside the next six weeks are disabled;
// booked days are struck through and days with few slots get a dot, both through modifiers and
// modifiersClassNames, with a legend below. The day labels tell screen readers the same thing.
import * as React from "react"
import { addDays, differenceInCalendarDays, format, isSunday, startOfToday } from "date-fns"
import { Truck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const EPOCH = new Date(2020, 0, 1)
const FIRST_DAY = 2 // the warehouse needs two days to pack
const LAST_DAY = 42

/** Sample demand, the same every time for the same day: 0 is quiet, 1 is full. */
function demand(day: Date) {
  const n = differenceInCalendarDays(day, EPOCH)
  return Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1
}
const isBooked = (day: Date) => !isSunday(day) && demand(day) < 0.16
const isFew = (day: Date) => !isSunday(day) && !isBooked(day) && demand(day) < 0.42

const subscribe = () => () => {}
/** Today on the client; null while the server renders, so the dates never go stale. */
function useToday() {
  const time = React.useSyncExternalStore(subscribe, () => startOfToday().getTime(), () => 0)
  return React.useMemo(() => (time ? new Date(time) : null), [time])
}

export default function CalendarAvailabilityExample() {
  const today = useToday()
  const [day, setDay] = React.useState<Date>()
  const [confirmed, setConfirmed] = React.useState(false)

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Choose a delivery day</CardTitle>
        <CardDescription>Oak dining table and 4 chairs. Two people deliver and assemble, Monday to Saturday.</CardDescription>
      </CardHeader>
      <CardContent className="grid justify-items-center gap-4">
        {today ? (
          <Calendar
            mode="single"
            selected={day}
            onSelect={(d) => {
              setDay(d)
              setConfirmed(false)
            }}
            defaultMonth={addDays(today, FIRST_DAY)}
            startMonth={today}
            endMonth={addDays(today, LAST_DAY)}
            disabled={[{ before: addDays(today, FIRST_DAY) }, { after: addDays(today, LAST_DAY) }, { dayOfWeek: [0] }, isBooked]}
            modifiers={{ booked: isBooked, few: isFew }}
            modifiersClassNames={{
              booked: "[&>button]:line-through",
              few: "[&>button]:after:absolute [&>button]:after:bottom-1 [&>button]:after:size-1 [&>button]:after:rounded-full [&>button]:after:bg-primary [&>button[data-selected-single=true]]:after:bg-primary-foreground",
            }}
            labels={{
              labelDayButton: (date, m) =>
                `${format(date, "EEEE, MMMM d")}${m.booked ? ", fully booked" : m.few ? ", few slots left" : ""}${m.selected ? ", selected" : ""}`,
            }}
            className="rounded-lg border [--cell-size:--spacing(9)]"
          />
        ) : (
          <Skeleton className="h-[316px] w-[270px] rounded-lg" />
        )}
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-1.5 rounded-full bg-primary" />
            Few slots left
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="line-through">
              12
            </span>
            Fully booked
          </li>
          <li>No deliveries on Sundays</li>
        </ul>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        <p role="status" aria-live="polite" className="flex items-center gap-2 text-sm">
          <Truck className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          {confirmed && day
            ? `Booked for ${format(day, "EEEE, MMMM d")}. We'll text a two-hour window the evening before.`
            : day
              ? `${format(day, "EEEE, MMMM d")}, between 8 am and 6 pm`
              : "Pick a day to see the delivery window."}
        </p>
        <Button disabled={!day || confirmed} onClick={() => setConfirmed(true)}>
          {confirmed ? "Delivery booked" : "Book this day"}
        </Button>
      </CardFooter>
    </Card>
  )
}
