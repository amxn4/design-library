"use client"

import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { ArcLayer } from "@/components/glow/arc"
import { ArcRing } from "@/components/glow/arc-ring"
import { SectionTitle } from "@/components/section/section"
import { Text } from "@/components/text/text"
import { Grain } from "@/components/texture/grain"
import { Button } from "@/components/ui/button"

// The copy: change text here, not in the markup.
const COPY = {
  label: "Low Water Festival featured set",
  eyebrow: "Low Water / Bellingham / May 21–23",
  stage: "Friday night at the Pier Stage",
  when: "May 21, 2027 · 8:15–9 pm PDT",
  cta: "Add set to calendar",
  title: "Harbor",
  aside: "Static",
} as const

const SET_CALENDAR = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Low Water//Festival Sets//EN",
  "BEGIN:VEVENT",
  "UID:harbor-static-20270521@lowwater.example",
  "DTSTAMP:20261103T120000Z",
  "DTSTART:20270522T031500Z",
  "DTEND:20270522T040000Z",
  "SUMMARY:Harbor Static at Low Water",
  "LOCATION:Pier Stage - Bellingham WA",
  "DESCRIPTION:Low Water Festival. Gates open at 5 pm.",
  "END:VEVENT",
  "END:VCALENDAR",
  "",
].join("\r\n")

/** A frosted button over a large Arc and grain on a festival card that downloads a calendar file for the set. */
export default function ButtonFrostedSetReminder() {
  return (
    <section
      aria-label={COPY.label}
      className="theme-clay relative isolate w-full max-w-lg overflow-hidden bg-background p-7 text-foreground [--font-display:var(--font-hanken-grotesk)]"
    >
      <ArcLayer>
        <ArcRing
          size={370}
          left="100%"
          top="90%"
          from={210}
          sweep={180}
          width={22}
          color="var(--chart-3)"
          track="var(--border)"
          trackWidth={1}
        />
      </ArcLayer>
      <Grain variant="single" opacity={0.22} />
      <div className="relative">
        <Eyebrow className="font-semibold tracking-widest text-current">
          {COPY.eyebrow}
        </Eyebrow>
        <p className="mt-10 text-sm text-foreground">{COPY.stage}</p>
        <SectionTitle size="lg" render={<h3 />} className="mt-3">
          {COPY.title}
          <br />
          {COPY.aside}
        </SectionTitle>
        <Text size="sm" className="mt-5">
          {COPY.when}
        </Text>
        <Button
          size="lg"
          className="relative mt-7 rounded-md border-current/25 bg-background/15 text-base text-foreground shadow-md inset-ring-2 inset-ring-current/20 backdrop-blur-md hover:bg-background/25"
          onClick={() => {
            const link = document.createElement("a")
            link.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(SET_CALENDAR)}`
            link.download = "harbor-static-low-water.ics"
            document.body.appendChild(link)
            link.click()
            link.remove()
          }}
        >
          {COPY.cta}
        </Button>
      </div>
    </section>
  )
}
