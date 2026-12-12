"use client"

// A required time in a settings form: when to send the daily summary, between 8:00 AM and 8:00 PM.
// The picker posts "HH:mm" under its name, so the submit handler reads it from FormData like any
// input. Field, FieldLabel, FieldDescription and FieldError wrap it; errors show on submit and then
// update as you fix them.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { TimePicker, formatTime, isTimeInRange } from "@/components/ui/time-picker"

const EARLIEST = "08:00"
const LATEST = "20:00"

function check(value: string | null) {
  if (!value) return "Pick a time for your summary."
  if (!isTimeInRange(value, EARLIEST, LATEST)) return `Pick a time between ${formatTime(EARLIEST)} and ${formatTime(LATEST)}.`
  return null
}

export default function TimePickerFormFieldExample() {
  const [time, setTime] = React.useState<string | null>(null)
  const [tried, setTried] = React.useState(false)
  const [submitted, setSubmitted] = React.useState<string | null>(null)
  const error = tried ? check(time) : null

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Daily summary</CardTitle>
        <CardDescription>One email with yesterday&apos;s orders, refunds and low stock.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            setTried(true)
            if (check(time)) {
              setSubmitted(null)
              return
            }
            const data = new FormData(event.currentTarget)
            setSubmitted([...data.entries()].map(([key, value]) => `${key}=${value}`).join("\n"))
          }}
        >
          <FieldGroup>
            <Field data-invalid={!!error}>
              <FieldLabel id="summary-time-label" htmlFor="summary-time">
                Send it at
              </FieldLabel>
              <TimePicker
                id="summary-time"
                name="summary_time"
                required
                aria-labelledby="summary-time-label"
                aria-describedby={error ? "summary-time-hint summary-time-error" : "summary-time-hint"}
                aria-invalid={!!error}
                value={time}
                onValueChange={(next) => {
                  setTime(next)
                  setSubmitted(null)
                }}
                min={EARLIEST}
                max={LATEST}
                step={30}
                minuteStep={15}
              />
              <FieldDescription id="summary-time-hint">
                Any time from {formatTime(EARLIEST)} to {formatTime(LATEST)}, Lisbon time.
              </FieldDescription>
              <FieldError id="summary-time-error">{error}</FieldError>
            </Field>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="summary-weekends">Skip weekends</FieldLabel>
                <FieldDescription>No summary on Saturday and Sunday.</FieldDescription>
              </FieldContent>
              <Switch id="summary-weekends" name="skip_weekends" defaultChecked />
            </Field>
            <Button type="submit" className="w-full">
              Save schedule
            </Button>
          </FieldGroup>
        </form>
        <div role="status">
          {submitted ? (
            <div className="mt-4 grid gap-1.5 rounded-lg bg-muted p-3">
              <p className="text-sm font-medium">Saved. The form sent:</p>
              <pre className="font-mono text-xs whitespace-pre-wrap text-muted-foreground">{submitted}</pre>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
