"use client"

// Book a barber: the free half hours as a grid of options (a radio group; booked ones are struck
// through and skipped by the arrow keys), generated with getTimeOptions and labelled with formatTime.
// "Another time" falls back to a TimeField in 5-minute steps, checked against opening hours and the
// appointments already in the book.
import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { CircleCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { TimeField, formatTime, getTimeOptions, isTimeInRange, secondsToTime, timeToSeconds } from "@/components/ui/time-picker"

const OPENS = "09:00"
const LAST_START = "17:00"
const LENGTH = 30 * 60
const SLOTS = getTimeOptions({ step: 30, min: OPENS, max: LAST_START })
const BOOKED = ["09:00", "09:30", "11:00", "12:30", "13:00", "15:30"]

/** The appointment a 30-minute cut at `time` would run into. */
function clashWith(time: string) {
  const t = timeToSeconds(time) ?? 0
  return BOOKED.find((b) => {
    const s = timeToSeconds(b) ?? 0
    return t < s + LENGTH && t + LENGTH > s
  })
}

const slotClass =
  "flex h-9 cursor-default items-center justify-center rounded-lg border border-input text-sm tabular-nums outline-none select-none transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-disabled:pointer-events-none data-disabled:text-muted-foreground data-disabled:line-through data-disabled:opacity-60 dark:bg-input/30"

export default function TimePickerTimeSlotsExample() {
  const [choice, setChoice] = React.useState<string>("14:00")
  const [custom, setCustom] = React.useState<string | null>(null)
  const [booked, setBooked] = React.useState(false)

  const other = choice === "other"
  const time = other ? custom : choice
  const outside = other && !!custom && !isTimeInRange(custom, OPENS, LAST_START)
  const clash = other && custom && !outside ? clashWith(custom) : undefined
  const error = outside
    ? `We take the last booking at ${formatTime(LAST_START)}.`
    : clash
      ? `Marco is with another client from ${formatTime(clash)} to ${formatTime(secondsToTime((timeToSeconds(clash) ?? 0) + LENGTH))}.`
      : null
  const ready = !!time && !error

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Pick a time</CardTitle>
        <CardDescription>Cut and beard trim with Marco, 30 min · Thursday, December 10</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <RadioGroup
          aria-label="Start time"
          value={choice}
          onValueChange={(value) => {
            setChoice(value as string)
            setBooked(false)
          }}
          className="grid gap-2"
        >
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {SLOTS.map((slot) => {
              const taken = BOOKED.includes(slot)
              return (
                <Radio.Root key={slot} value={slot} disabled={taken} className={slotClass}>
                  {formatTime(slot)}
                  {taken ? <span className="sr-only">, booked</span> : null}
                </Radio.Root>
              )
            })}
          </div>
          <Radio.Root value="other" className={cn(slotClass, "w-full")}>
            Another time
          </Radio.Root>
        </RadioGroup>
        {other ? (
          <div className="grid gap-2">
            <Label id="slots-custom-label" htmlFor="slots-custom">
              Your time
            </Label>
            <TimeField
              id="slots-custom"
              aria-labelledby="slots-custom-label"
              aria-describedby="slots-custom-hint"
              aria-invalid={!!error}
              value={custom}
              onValueChange={(next) => {
                setCustom(next)
                setBooked(false)
              }}
              minuteStep={5}
              min={OPENS}
              max={LAST_START}
              className="max-w-40"
            />
            <p id="slots-custom-hint" className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}>
              {error ?? `Any minute from ${formatTime(OPENS)} to ${formatTime(LAST_START)}.`}
            </p>
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {booked && time ? (
            <>
              <CircleCheck aria-hidden="true" className="size-4 text-foreground" />
              Booked for {formatTime(time)}. See you Thursday.
            </>
          ) : time && !error ? (
            `Thursday at ${formatTime(time)}`
          ) : (
            ""
          )}
        </p>
        <Button disabled={!ready || booked} onClick={() => setBooked(true)}>
          Book {time && !error ? formatTime(time) : "time"}
        </Button>
      </CardFooter>
    </Card>
  )
}
