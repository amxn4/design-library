"use client"

// A booking page's day picker as a free-scrolling strip: opts={{ dragFree: true }} lets a swipe glide and
// stop anywhere instead of snapping slide by slide, and basis-auto makes each slide as wide as its button.
// The days are toggle buttons (aria-pressed), full days are disabled, and the times for the picked day
// show underneath. The arrows move one page of days.
import * as React from "react"
import { addDays, format } from "date-fns"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

const START = new Date(2026, 11, 7)
const DAYS = Array.from({ length: 21 }, (_, i) => {
  const date = addDays(START, i)
  const sunday = date.getDay() === 0
  const full = sunday || i % 5 === 3
  const times = full ? [] : ["9:00", "10:30", "13:00", "14:30", "16:00"].filter((_, t) => (i + t) % 3 !== 0)
  return { key: format(date, "yyyy-MM-dd"), date, full, sunday, times }
})

export default function CarouselDateStripExample() {
  const [day, setDay] = React.useState(DAYS[1].key)
  const [time, setTime] = React.useState<string[]>([])
  const picked = DAYS.find((d) => d.key === day) ?? DAYS[1]

  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-4">
      <Carousel opts={{ dragFree: true, align: "start", slidesToScroll: "auto" }} aria-label="Pick a day">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-medium">Book a fitting</h2>
            <p className="text-sm text-muted-foreground">{format(START, "MMMM yyyy")}, 45 minutes in the studio</p>
          </div>
          <div className="flex gap-2">
            <CarouselPrevious className="static" aria-label="Earlier days" />
            <CarouselNext className="static" aria-label="Later days" />
          </div>
        </div>
        <CarouselContent className="-ml-2">
          {DAYS.map((d) => (
            <CarouselItem key={d.key} className="basis-auto pl-2">
              <button
                type="button"
                disabled={d.full}
                aria-pressed={day === d.key}
                aria-label={`${format(d.date, "EEEE, MMMM d")}${d.sunday ? ", closed" : d.full ? ", fully booked" : ""}`}
                onClick={() => {
                  setDay(d.key)
                  setTime([])
                }}
                className={cn(
                  "grid w-14 justify-items-center gap-0.5 rounded-lg border py-2 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
                  day === d.key ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted disabled:hover:bg-transparent"
                )}
              >
                <span className={cn("text-xs", day === d.key ? "text-primary-foreground/80" : "text-muted-foreground")}>{format(d.date, "EEE")}</span>
                <span className="font-medium tabular-nums">{format(d.date, "d")}</span>
                <span className={cn("text-[10px]", day === d.key ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {d.sunday ? "Closed" : d.full ? "Full" : `${d.times.length} left`}
                </span>
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="grid gap-2">
        <p className="text-sm font-medium" id="carousel-date-strip-times">
          {format(picked.date, "EEEE, MMMM d")}
        </p>
        <ToggleGroup
          value={time}
          onValueChange={(v) => setTime(v as string[])}
          variant="outline"
          size="sm"
          aria-labelledby="carousel-date-strip-times"
          className="flex-wrap"
        >
          {picked.times.map((t) => (
            <ToggleGroupItem key={t} value={t} className="tabular-nums">
              {t}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex items-center gap-3">
          <Button size="sm" disabled={!time.length}>
            {time.length ? `Book ${time[0]}` : "Pick a time"}
          </Button>
          <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
            {time.length ? `${format(picked.date, "EEE, MMM d")} at ${time[0]}` : ""}
          </p>
        </div>
      </div>
    </div>
  )
}
