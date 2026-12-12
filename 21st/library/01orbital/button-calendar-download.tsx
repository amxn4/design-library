"use client"

import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { SectionTitle } from "@/components/section/section"
import { Text } from "@/components/text/text"
import { Grain } from "@/components/texture/grain"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Andria Observatory",
  title: "An evening with Saturn.",
  when: "November 14 · 7:00–9:00 pm MST",
  place: "East dome, 42 Summit Road, Flagstaff",
  body: "Your reservation is confirmed for two. Bring a warm layer; the dome stays open to the night air.",
  cta: "Add to my calendar",
} as const

const CALENDAR = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Andria Observatory//Observing Nights//EN",
  "BEGIN:VEVENT",
  "UID:saturn-20261114@andria.example",
  "DTSTAMP:20261103T120000Z",
  "DTSTART:20261115T020000Z",
  "DTEND:20261115T040000Z",
  "SUMMARY:An evening with Saturn",
  "LOCATION:East dome\\, 42 Summit Road\\, Flagstaff",
  "END:VEVENT",
  "END:VCALENDAR",
  "",
].join("\r\n")

/** An outline Button that downloads a calendar event, on a single-grain dark card. */
export default function ButtonCalendarDownload() {
  return (
    <div className="flex w-full items-center justify-center rounded-xl border bg-background px-3 py-8 text-foreground sm:px-6">
      <Card className="relative isolate w-full max-w-md gap-0 rounded-none border p-7 shadow-none ring-0">
        <Grain variant="single" intensity="fine" />
        <div className="relative">
          <Eyebrow>{COPY.eyebrow}</Eyebrow>
          <SectionTitle size="md" render={<h3 />} className="mt-2">
            {COPY.title}
          </SectionTitle>
          <Text size="sm" className="mt-4">
            {COPY.when}
            <br />
            {COPY.place}
          </Text>
          <Text size="sm" variant="muted" className="mt-4">
            {COPY.body}
          </Text>
          <Button
            variant="outline"
            className="mt-7 h-11 border-primary px-5"
            onClick={() => {
              const url = URL.createObjectURL(
                new Blob([CALENDAR], { type: "text/calendar;charset=utf-8" })
              )
              const link = document.createElement("a")
              link.href = url
              link.download = "andria-saturn.ics"
              link.click()
              setTimeout(() => URL.revokeObjectURL(url), 1000)
            }}
          >
            {COPY.cta} <span aria-hidden="true">↗</span>
          </Button>
        </div>
      </Card>
    </div>
  )
}
