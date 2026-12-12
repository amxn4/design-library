"use client"

import { useState } from "react"
import { cn } from "cn"

import { StatLabel, StatValue } from "@/components/stats/stats"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const COPY = {
  title: "Daily activity",
  description: "Tasks completed over the last seven days",
  hint: "Select a bar to see the day",
}

const DAYS = [
  { day: "Mon", full: "Monday", done: 38 },
  { day: "Tue", full: "Tuesday", done: 52 },
  { day: "Wed", full: "Wednesday", done: 47 },
  { day: "Thu", full: "Thursday", done: 61 },
  { day: "Fri", full: "Friday", done: 44 },
  { day: "Sat", full: "Saturday", done: 12 },
  { day: "Sun", full: "Sunday", done: 9 },
] as const

const MAX = Math.max(...DAYS.map((d) => d.done))
const TOTAL = DAYS.reduce((s, d) => s + d.done, 0)

/** Seven-day bar chart; each bar is a button that updates the headline. */
export default function MetricsDailyActivity01() {
  const [selected, setSelected] = useState(3)
  const d = DAYS[selected]

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>
          {COPY.title}
        </CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div aria-live="polite">
          <StatValue className="text-3xl font-semibold tracking-normal tabular-nums">
            {d.done}
          </StatValue>
          <StatLabel className="text-sm text-muted-foreground">
            {d.full} · {Math.round((d.done / TOTAL) * 100)}% of the week
          </StatLabel>
        </div>
        <div className="flex h-36 items-end gap-3">
          {DAYS.map((x, i) => (
            <button
              key={x.day}
              type="button"
              aria-label={`${x.full}: ${x.done} tasks`}
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus-visible:outline-none"
            >
              <div
                className={cn(
                  "w-full rounded-md bg-primary/25 transition-colors group-hover:bg-primary/50 group-focus-visible:ring-3 group-focus-visible:ring-ring/50",
                  selected === i && "bg-primary"
                )}
                style={{ height: `${(x.done / MAX) * 100}%` }}
              />
              <span className="text-xs text-muted-foreground">{x.day}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{COPY.hint}</p>
      </CardContent>
    </Card>
  )
}
