// A horizontal roadmap: milestones left to right, scrolling sideways on narrow screens. Each one says its
// status in words, not only in color, and the scrolling list has tabIndex={0} and a label, so keyboard
// users can reach it and scroll it with the arrow keys.
import { Badge } from "@/components/ui/badge"
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline"

const MILESTONES = [
  { quarter: "Q1 2026", title: "Invoices", note: "Send, track and get paid by card.", status: "done" },
  { quarter: "Q2 2026", title: "Reminders", note: "Automatic follow-ups in your tone.", status: "done" },
  { quarter: "Q3 2026", title: "Recurring billing", note: "Retainers that bill themselves.", status: "done" },
  { quarter: "Q4 2026", title: "Multi-currency", note: "Bill in 30 currencies.", status: "current" },
  { quarter: "Q1 2027", title: "Accounting sync", note: "Two-way sync with your books.", status: "upcoming" },
] as const

const STATUS = { done: "Shipped", current: "In progress", upcoming: "Planned" }

export default function TimelineMilestones() {
  return (
    <section aria-labelledby="roadmap" className="w-full max-w-4xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id="roadmap" className="text-base font-semibold">
          Roadmap
        </h2>
        <Badge variant="secondary">Updated Nov 24</Badge>
      </div>
      <Timeline orientation="horizontal" tabIndex={0} aria-label="Roadmap milestones" className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        {MILESTONES.map((m, i) => (
          <TimelineItem key={m.title} status={m.status} aria-current={m.status === "current" ? "step" : undefined}>
            <TimelineSeparator />
            <TimelineIndicator>{i + 1}</TimelineIndicator>
            <TimelineContent className="pt-0">
              <p className="text-xs text-muted-foreground">
                <TimelineTime>{m.quarter}</TimelineTime> · {STATUS[m.status]}
              </p>
              <TimelineTitle className="mt-0.5">{m.title}</TimelineTitle>
              <TimelineDescription>{m.note}</TimelineDescription>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </section>
  )
}
