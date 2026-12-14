"use client"

// A course outline that can work both ways. By default one week opens at a time; the switch sets `multiple`,
// so several weeks stay open to compare. The value is controlled, so turning multiple off keeps only the
// week opened last instead of leaving several open in a one-at-a-time accordion.
import * as React from "react"
import { CirclePlay, FileText } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

const WEEKS = [
  {
    id: "week-1",
    title: "Week 1: Pricing your work",
    lessons: [
      { name: "Day rate or project fee", kind: "video", length: "12 min" },
      { name: "Worksheet: your real hourly cost", kind: "reading", length: "8 min" },
    ],
  },
  {
    id: "week-2",
    title: "Week 2: Proposals that get signed",
    lessons: [
      { name: "The one-page proposal", kind: "video", length: "15 min" },
      { name: "Three options, not one", kind: "video", length: "9 min" },
    ],
  },
  {
    id: "week-3",
    title: "Week 3: Invoices and late payments",
    lessons: [
      { name: "Payment terms that hold", kind: "reading", length: "6 min" },
      { name: "The polite reminder schedule", kind: "video", length: "11 min" },
    ],
  },
  {
    id: "week-4",
    title: "Week 4: Taxes for freelancers",
    lessons: [
      { name: "Setting money aside each month", kind: "video", length: "14 min" },
      { name: "Checklist: what to keep", kind: "reading", length: "5 min" },
    ],
  },
]

export default function AccordionMultipleExample() {
  const [multiple, setMultiple] = React.useState(false)
  const [open, setOpen] = React.useState<string[]>(["week-1"])

  return (
    <div className="w-full max-w-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-medium">Freelance finances, 4 weeks</h2>
        <div className="flex items-center gap-2">
          <Switch
            id="accordion-multiple-switch"
            checked={multiple}
            onCheckedChange={(on) => {
              setMultiple(on)
              if (!on) setOpen((v) => v.slice(-1))
            }}
          />
          <Label htmlFor="accordion-multiple-switch">Open several weeks</Label>
        </div>
      </div>
      <Accordion multiple={multiple} value={open} onValueChange={setOpen} className="mt-3">
        {WEEKS.map((w) => (
          <AccordionItem key={w.id} value={w.id}>
            <AccordionTrigger>{w.title}</AccordionTrigger>
            <AccordionContent>
              <ul className="grid gap-2">
                {w.lessons.map((l) => (
                  <li key={l.name} className="flex items-center gap-2">
                    {l.kind === "video" ? (
                      <CirclePlay className="size-4 shrink-0 text-muted-foreground" role="img" aria-label="Video" />
                    ) : (
                      <FileText className="size-4 shrink-0 text-muted-foreground" role="img" aria-label="Reading" />
                    )}
                    <span className="min-w-0 flex-1">{l.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{l.length}</span>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
