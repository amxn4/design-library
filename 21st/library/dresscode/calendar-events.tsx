"use client"

// A team calendar: days with events get a dot per event (up to three) from a custom DayButton, and the
// picked day's agenda sits beside the calendar. The DayButton wraps the stock CalendarDayButton and reads
// the events from context, so it keeps one identity between renders; day labels say how many events a day has.
import * as React from "react"
import { addDays, format, isSameDay, startOfToday } from "date-fns"
import { Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, CalendarDayButton } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

type CalendarEvent = { day: Date; time: string; title: string; kind: "Meeting" | "Deadline" | "Out of office" }

/** Sample events, placed relative to today so the calendar never looks stale. */
function sampleEvents(today: Date): CalendarEvent[] {
  const at = (offset: number, time: string, title: string, kind: CalendarEvent["kind"]) => ({ day: addDays(today, offset), time, title, kind })
  return [
    at(-3, "10:00", "Q3 retro", "Meeting"),
    at(0, "09:30", "Stand-up", "Meeting"),
    at(0, "14:00", "Design review: checkout", "Meeting"),
    at(0, "17:00", "Release notes due", "Deadline"),
    at(1, "11:00", "1:1 with Priya", "Meeting"),
    at(3, "All day", "Tomás out", "Out of office"),
    at(3, "15:30", "Customer call: Fieldline", "Meeting"),
    at(6, "12:00", "Invoices go out", "Deadline"),
    at(9, "10:00", "Sprint planning", "Meeting"),
    at(9, "13:00", "Lunch and learn: a11y", "Meeting"),
    at(13, "18:00", "App Store submission", "Deadline"),
  ]
}

const EventsContext = React.createContext<CalendarEvent[]>([])

function DayButtonWithDots(props: React.ComponentProps<typeof CalendarDayButton>) {
  const events = React.useContext(EventsContext)
  const count = events.filter((e) => isSameDay(e.day, props.day.date)).length
  return (
    <CalendarDayButton {...props}>
      {props.children}
      <span aria-hidden className="flex h-1 gap-0.5">
        {Array.from({ length: Math.min(count, 3) }, (_, i) => (
          <span key={i} className="size-1 rounded-full bg-primary in-data-[selected-single=true]:bg-primary-foreground" />
        ))}
      </span>
    </CalendarDayButton>
  )
}

const subscribe = () => () => {}
/** Today on the client; null while the server renders, so the dates never go stale. */
function useToday() {
  const time = React.useSyncExternalStore(subscribe, () => startOfToday().getTime(), () => 0)
  return React.useMemo(() => (time ? new Date(time) : null), [time])
}

export default function CalendarEventsExample() {
  const today = useToday()
  const events = React.useMemo(() => (today ? sampleEvents(today) : []), [today])
  const [picked, setPicked] = React.useState<Date>()
  const day = picked ?? today
  const agenda = day ? events.filter((e) => isSameDay(e.day, day)) : []

  return (
    <Card className="w-full max-w-2xl gap-0 py-0 sm:flex-row">
      <div className="flex justify-center border-b p-3 sm:border-r sm:border-b-0">
        {today ? (
          <EventsContext.Provider value={events}>
            <Calendar
              mode="single"
              required
              selected={day ?? undefined}
              onSelect={setPicked}
              components={{ DayButton: DayButtonWithDots }}
              labels={{
                labelDayButton: (date, m) => {
                  const n = events.filter((e) => isSameDay(e.day, date)).length
                  return `${m.today ? "Today, " : ""}${format(date, "EEEE, MMMM d")}${n ? `, ${n} ${n === 1 ? "event" : "events"}` : ""}`
                },
              }}
              className="bg-transparent [--cell-size:--spacing(10)]"
            />
          </EventsContext.Provider>
        ) : (
          <Skeleton className="h-[340px] w-[296px] rounded-lg" />
        )}
      </div>
      <section aria-labelledby="calendar-events-day" className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="grid gap-0.5">
            <h3 id="calendar-events-day" className="font-heading text-base font-medium">
              {day ? format(day, "EEEE, MMMM d") : "Today"}
            </h3>
            <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
              {agenda.length ? `${agenda.length} ${agenda.length === 1 ? "event" : "events"}` : "Nothing scheduled"}
            </p>
          </div>
          <Button variant="outline" size="icon-sm" aria-label="Add event">
            <Plus />
          </Button>
        </div>
        <ul className="grid gap-2">
          {agenda.map((e) => (
            <li key={e.title} className="grid grid-cols-[3.5rem_1fr] items-start gap-3 rounded-lg border p-3">
              <span className="text-sm text-muted-foreground tabular-nums">{e.time}</span>
              <div className="grid min-w-0 gap-1.5">
                <span className="truncate text-sm font-medium">{e.title}</span>
                <Badge variant={e.kind === "Deadline" ? "destructive" : e.kind === "Out of office" ? "outline" : "secondary"}>{e.kind}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  )
}
