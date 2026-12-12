"use client"

import { useEffect, useState } from "react"

import { Calendar } from "@/components/ui/calendar"

/** A single-date picker for choosing a launch day; past days are disabled. */
export default function CalendarDemo() {
  // Today is read in the browser after mount, never during the server
  // render, whose clock and timezone differ from the viewer's.
  const [today, setToday] = useState<Date | null>(null)
  const [date, setDate] = useState<Date | undefined>()
  const [month, setMonth] = useState<Date | undefined>()
  useEffect(() => {
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    const launch = new Date(now)
    launch.setDate(launch.getDate() + 14)
    setToday(now)
    setDate(launch)
    setMonth(launch)
  }, [])

  return (
    <div className="grid w-full place-items-center p-6">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        // Open on the month of the chosen day, which can be next month.
        month={month}
        onMonthChange={setMonth}
        disabled={today ? { before: today } : undefined}
        className="rounded-lg border"
      />
    </div>
  )
}
