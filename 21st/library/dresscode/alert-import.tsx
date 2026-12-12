"use client"

// An alert that follows a job. It is on the page from the start ("Ready to import"), so its live region
// exists before anything changes; Import turns it into progress and then into the result, with a link to
// the rows that were skipped. role="status" lets screen readers finish what they are saying first, and the
// row counter is hidden from them so they hear the start and the end, not every step.
import * as React from "react"
import { CircleCheck, FileUp, Info } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"

const TOTAL = 240
const SKIPPED = 2

export default function AlertImportExample() {
  const [done, setDone] = React.useState<number | null>(null)
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const running = done !== null && done < TOTAL

  function start() {
    setDone(0)
    timer.current = setInterval(() => {
      setDone((d) => {
        const next = Math.min(TOTAL, (d ?? 0) + 30)
        if (next === TOTAL && timer.current) clearInterval(timer.current)
        return next
      })
    }, 250)
  }

  React.useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current)
    },
    [],
  )

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
        <div className="grid text-sm">
          <span className="font-medium">contacts-december.csv</span>
          <span className="text-muted-foreground">{TOTAL} rows, 18 KB</span>
        </div>
        <Button size="sm" onClick={start} disabled={running}>
          <FileUp data-icon="inline-start" />
          {done === TOTAL ? "Import again" : "Import"}
        </Button>
      </div>

      <Alert role="status">
        {done === null ? <Info /> : running ? <Spinner role="presentation" aria-label={undefined} /> : <CircleCheck />}
        <AlertTitle>{done === null ? "Ready to import" : running ? "Importing contacts" : `Imported ${TOTAL - SKIPPED} contacts, ${SKIPPED} skipped`}</AlertTitle>
        <AlertDescription className="grid gap-2">
          {done === null ? (
            "Rows without an email address are skipped and listed for you to fix."
          ) : running ? (
            <>
              <span aria-hidden>
                {done} of {TOTAL} rows
              </span>
              <Progress value={(done / TOTAL) * 100} aria-label="Import progress" />
            </>
          ) : (
            <span>
              Two rows had no email address. <a href="#skipped-rows">Download the skipped rows</a> to fix them and import them again.
            </span>
          )}
        </AlertDescription>
      </Alert>
    </div>
  )
}
