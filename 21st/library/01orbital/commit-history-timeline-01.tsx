import { Eyebrow } from "@/components/eyebrow/eyebrow"
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineIndicator,
  TimelineItem,
  TimelineTitle,
} from "@/components/timeline/timeline"
import { Badge } from "@/components/ui/badge"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Commits",
  branch: "main",
  verified: "Verified",
} as const

const DAYS = [
  {
    date: "25 October 2026",
    commits: [
      {
        sha: "6821a5c",
        message:
          "Retire blocks/compositions: its three scenes move to components/scene",
        author: "Pamela Melroy",
        time: "21:40",
        verified: true,
      },
      {
        sha: "9075cbc",
        message: "Cut quiz and survey from Stepper",
        author: "Pamela Melroy",
        time: "21:12",
        verified: true,
      },
      {
        sha: "345c57b",
        message: "Timeline and Stepper families: 27 free blocks",
        author: "Pamela Melroy",
        time: "20:58",
        verified: true,
      },
      {
        sha: "5578512",
        message: "shadcn CLI 4.22.1 to match Lab",
        author: "Alexei Leonov",
        time: "13:35",
      },
    ],
  },
  {
    date: "24 October 2026",
    commits: [
      {
        sha: "e43ddee",
        message: "Registry meta, payloads, catalog and previews",
        author: "Pamela Melroy",
        time: "18:02",
        verified: true,
      },
      {
        sha: "6e51b19",
        message: "Temp: chart colors from the Warmth orange",
        author: "Megan McArthur",
        time: "16:48",
      },
    ],
  },
] as const

// Grouped by day, newest first; the sha is a mono tag on the right, the
// author and time one muted line. Verified is a quiet outline badge.
export default function CommitHistoryTimeline01() {
  return (
    <section className="mx-auto w-full max-w-2xl">
      <header className="mb-6 flex items-baseline gap-3">
        <h2 className="text-base font-semibold">{COPY.title}</h2>
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
          {COPY.branch}
        </code>
      </header>
      <div className="grid gap-6">
        {DAYS.map((d) => (
          <div key={d.date}>
            <Eyebrow className="mb-3" render={<h3 />}>
              {d.date}
            </Eyebrow>
            <Timeline className="[--timeline-dot:0.5rem] [--timeline-lh:1.25rem] [--timeline-nudge:0px]">
              {d.commits.map((c) => (
                <TimelineItem key={c.sha}>
                  <TimelineIndicator variant="solid" />
                  <TimelineContent className="grid grid-cols-[1fr_auto] gap-x-4 pb-4">
                    <div className="min-w-0">
                      <TimelineTitle className="truncate text-sm/5">
                        {c.message}
                      </TimelineTitle>
                      <TimelineDescription className="mt-0.5 flex gap-x-2 text-xs">
                        <span>{c.author}</span>
                        <span aria-hidden>·</span>
                        <span className="tabular-nums">{c.time}</span>
                        {"verified" in c && c.verified && (
                          <Badge
                            variant="outline"
                            className="h-4 px-1.5 text-[10px]"
                          >
                            {COPY.verified}
                          </Badge>
                        )}
                      </TimelineDescription>
                    </div>
                    <code className="self-start rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                      {c.sha}
                    </code>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </div>
        ))}
      </div>
    </section>
  )
}
