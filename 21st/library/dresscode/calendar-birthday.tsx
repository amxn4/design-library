"use client"

// A contact's birthday in a CRM. captionLayout="dropdown" swaps the caption for month and year menus
// (native selects under the hood), so 1962 is two clicks away instead of seven hundred. startMonth and
// endMonth bound the year menu, and locale keeps the month names in English whatever the browser's language.
// The card works out the next birthday and how far off it is.
import * as React from "react"
import { addYears, differenceInCalendarDays, differenceInYears, format, isBefore, setYear, startOfToday } from "date-fns"
import { Cake } from "lucide-react"
import { enUS } from "react-day-picker/locale"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"

const subscribe = () => () => {}
/** Today on the client; null while the server renders, so the dates never go stale. */
function useToday() {
  const time = React.useSyncExternalStore(subscribe, () => startOfToday().getTime(), () => 0)
  return React.useMemo(() => (time ? new Date(time) : null), [time])
}

function nextBirthday(birth: Date, today: Date) {
  const thisYear = setYear(birth, today.getFullYear())
  return isBefore(thisYear, today) ? addYears(thisYear, 1) : thisYear
}

export default function CalendarBirthdayExample() {
  const today = useToday()
  const [birth, setBirth] = React.useState<Date | undefined>(new Date(1988, 4, 17))
  const [remind, setRemind] = React.useState(true)
  const [month, setMonth] = React.useState<Date>(new Date(1988, 4, 1))

  const next = birth && today ? nextBirthday(birth, today) : null
  const inDays = next && today ? differenceInCalendarDays(next, today) : null

  return (
    <Card className="w-full max-w-2xl gap-0 py-0 sm:flex-row">
      <div className="grid content-start gap-4 border-b p-5 sm:w-64 sm:shrink-0 sm:border-r sm:border-b-0">
        <CardHeader className="flex items-center gap-3 px-0">
          <Avatar size="lg">
            <AvatarFallback>DO</AvatarFallback>
          </Avatar>
          <div className="grid gap-0.5">
            <CardTitle>Daniel Okafor</CardTitle>
            <CardDescription>Head of Ops, Fieldline</CardDescription>
          </div>
        </CardHeader>
        <div className="grid gap-1 text-sm" role="status" aria-live="polite">
          <p className="flex items-center gap-2 font-medium">
            <Cake className="size-4 text-muted-foreground" aria-hidden />
            {birth ? format(birth, "MMMM d, yyyy") : "No birthday yet"}
          </p>
          {birth && next && today && inDays !== null ? (
            <p className="text-muted-foreground">
              {inDays === 0
                ? `Turns ${differenceInYears(next, birth)} today.`
                : `Turns ${differenceInYears(next, birth)} on ${format(next, "EEEE, MMM d")}, in ${inDays} ${inDays === 1 ? "day" : "days"}.`}
            </p>
          ) : null}
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="calendar-birthday-remind" className="font-normal">
            Remind me a week before
          </Label>
          <Switch id="calendar-birthday-remind" checked={remind} onCheckedChange={setRemind} disabled={!birth} />
        </div>
      </div>
      <CardContent className="flex flex-1 justify-center p-3 sm:p-4">
        {today ? (
          <Calendar
            mode="single"
            captionLayout="dropdown"
            locale={enUS}
            selected={birth}
            onSelect={setBirth}
            month={month}
            onMonthChange={setMonth}
            startMonth={new Date(1930, 0)}
            endMonth={today}
            disabled={{ after: today }}
            className="[--cell-size:--spacing(9)]"
          />
        ) : (
          <Skeleton className="h-[316px] w-[270px] rounded-lg" />
        )}
      </CardContent>
    </Card>
  )
}
