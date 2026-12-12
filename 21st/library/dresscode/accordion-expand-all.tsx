"use client"

// A project brief with Expand all and Collapse all. The accordion is controlled (value + onValueChange) and
// `multiple`, so the buttons just set the value to every id or to none. Each button is disabled when it
// would do nothing, and a count tells you how many sections are open.
import * as React from "react"
import { ChevronsDownUp, ChevronsUpDown } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"

const SECTIONS = [
  { id: "goal", title: "Goal", body: "Cut the time from proposal to signed contract from 9 days to 4, without adding a new tool for clients." },
  { id: "scope", title: "Scope", body: "A shorter proposal template, e-signature inside the proposal page and an automatic reminder after 3 days. Contracts over $20,000 stay manual." },
  { id: "timeline", title: "Timeline", body: "Template by January 15, signing by February 5, reminders by February 19. A review with sales one week after each step." },
  { id: "risks", title: "Risks", body: "Larger clients may need their legal team to sign on paper. We keep a PDF download for them and track how often it is used." },
  { id: "budget", title: "Budget", body: "Two designers for three weeks and one engineer for five. No new subscriptions." },
]
const ALL = SECTIONS.map((s) => s.id)

export default function AccordionExpandAllExample() {
  const [open, setOpen] = React.useState<string[]>(["goal"])

  return (
    <div className="w-full max-w-xl">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-heading text-lg font-medium">Faster contracts, project brief</h2>
        <Button variant="outline" size="sm" disabled={open.length === ALL.length} onClick={() => setOpen(ALL)}>
          <ChevronsUpDown data-icon="inline-start" />
          Expand all
        </Button>
        <Button variant="outline" size="sm" disabled={open.length === 0} onClick={() => setOpen([])}>
          <ChevronsDownUp data-icon="inline-start" />
          Collapse all
        </Button>
      </div>
      <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
        {open.length} of {ALL.length} sections open
      </p>
      <Accordion multiple value={open} onValueChange={setOpen} className="mt-2">
        {SECTIONS.map((s) => (
          <AccordionItem key={s.id} value={s.id}>
            <AccordionTrigger>{s.title}</AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground">{s.body}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
