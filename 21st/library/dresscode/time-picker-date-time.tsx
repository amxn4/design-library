"use client"

// Schedule a newsletter: one button opens a calendar and a time field in the same popover and reads
// back "Fri, Dec 11, 2026 at 3:30 PM". Sends go out on weekdays, so weekends are disabled in the
// calendar; the time is typed or stepped 5 minutes at a time, and the quick picks fill it in one click.
import * as React from "react"
import { format } from "date-fns"
import { CalendarClock, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { TimeField, formatTime } from "@/components/ui/time-picker"

const QUICK = ["09:00", "12:00", "17:00"]

export default function TimePickerDateTimeExample() {
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 11))
  const [time, setTime] = React.useState<string | null>("15:30")
  const [scheduled, setScheduled] = React.useState(false)

  const label = date && time ? `${format(date, "EEE, MMM d, yyyy")} at ${formatTime(time)}` : date ? `${format(date, "EEE, MMM d, yyyy")}, no time yet` : "Pick a date and time"
  const ready = !!date && !!time

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Schedule the December issue</CardTitle>
        <CardDescription>The Larder goes to 4,812 subscribers. Times are New York time.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <Label id="newsletter-when-label">Send on</Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            id="newsletter-when"
            aria-labelledby="newsletter-when-label newsletter-when"
            render={<Button variant="outline" className="w-full justify-start font-normal" />}
          >
            <CalendarClock data-icon="inline-start" className="text-muted-foreground" />
            <span className={ready ? "truncate" : "truncate text-muted-foreground"}>{label}</span>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto gap-0 p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(next) => {
                setDate(next)
                setScheduled(false)
              }}
              defaultMonth={date ?? new Date(2026, 11, 1)}
              disabled={{ dayOfWeek: [0, 6] }}
              className="p-3 [--cell-size:--spacing(8)]"
            />
            <div className="grid gap-2 border-t p-3">
              <Label id="newsletter-time-label" htmlFor="newsletter-time">
                Time
              </Label>
              <TimeField
                id="newsletter-time"
                aria-labelledby="newsletter-time-label"
                value={time}
                onValueChange={(next) => {
                  setTime(next)
                  setScheduled(false)
                }}
                minuteStep={5}
              />
              <div role="group" aria-label="Quick times" className="flex gap-1.5">
                {QUICK.map((t) => (
                  <Button
                    key={t}
                    variant={time === t ? "secondary" : "ghost"}
                    size="xs"
                    aria-pressed={time === t}
                    onClick={() => {
                      setTime(t)
                      setScheduled(false)
                    }}
                  >
                    {formatTime(t)}
                  </Button>
                ))}
              </div>
              <Button size="sm" className="mt-1" onClick={() => setOpen(false)}>
                Done
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        <p className="text-sm text-muted-foreground">Issues go out on weekdays only, so weekends are greyed out.</p>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {scheduled && date && time ? `Scheduled for ${format(date, "EEEE, MMMM d")} at ${formatTime(time)}.` : ""}
        </p>
        <Button disabled={!ready || scheduled} onClick={() => setScheduled(true)}>
          <Send data-icon="inline-start" />
          Schedule
        </Button>
      </CardFooter>
    </Card>
  )
}
