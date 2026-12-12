import type { ReactNode } from "react"
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  Columns3,
  Mail,
  Search,
  Sparkles,
  Users,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export type LinkRef = { label: string; href: string }
export type TabKey = "pipeline" | "interviews" | "pool" | "reports"
export type Candidate = { name: string; role: string; score?: string; days: string }

export type TabsKandorProps = {
  title: string
  body: string
  /** One tab per product; each opens its own copy and product view. */
  tabs: { key: TabKey; label: string; title: string; body: string[]; link: LinkRef }[]
  pipeline: {
    job: string
    stages: { name: string; count: number; people: Candidate[] }[]
    scorecard: { name: string; scores: { label: string; value: number }[]; verdict: string }
  }
  interviews: {
    week: string
    days: string[]
    slots: { day: number; start: number; length: number; who: string; what: string; panel: string }[]
    confirm: { who: string; when: string }
  }
  pool: {
    rows: { name: string; role: string; tags: string[]; source: string; last: string }[]
    sequence: { name: string; sent: number; total: number }
  }
  reports: {
    kpis: { value: string; label: string; note: string }[]
    funnel: { stage: string; count: number }[]
    sources: { name: string; hires: number; share: number }[]
  }
}

export const tabsKandorDefaults: TabsKandorProps = {
  title: "Your whole hiring team on one screen",
  body: "Kandor is the recruiting system for scale-ups of 50 to 500 people, covering jobs, interviews, the talent pool and reports.",
  tabs: [
    {
      key: "pipeline",
      label: "Pipeline",
      title: "Every candidate, every stage, one board",
      body: [
        "Drag a candidate to the next stage and Kandor sends the right email, books the next step and tells the hiring manager.",
        "Scorecards land on the card itself, so a debrief takes ten minutes instead of a meeting.",
      ],
      link: { label: "See how pipelines work", href: "#pipeline" },
    },
    {
      key: "interviews",
      label: "Interviews",
      title: "Interviews that book themselves",
      body: [
        "Kandor reads your team's calendars and offers candidates only the slots where the whole panel is free.",
        "Reschedules, room bookings and video links are handled for you. Recruiters get their Fridays back.",
      ],
      link: { label: "See interview scheduling", href: "#interviews" },
    },
    {
      key: "pool",
      label: "Talent pool",
      title: "The silver medallists stay warm",
      body: [
        "Everyone who ever applied or was sourced stays searchable, tagged and in touch through short email sequences.",
        "When a role opens, your first shortlist is already there.",
      ],
      link: { label: "See the talent pool", href: "#pool" },
    },
    {
      key: "reports",
      label: "Reports",
      title: "Know where hiring slows down",
      body: [
        "Time to hire, drop-off per stage and the sources that actually lead to hires, per team and per recruiter.",
        "A weekly summary goes to every hiring manager without anyone building a spreadsheet.",
      ],
      link: { label: "See hiring reports", href: "#reports" },
    },
  ],
  pipeline: {
    job: "Senior Backend Engineer · Rotterdam",
    stages: [
      {
        name: "Applied",
        count: 48,
        people: [
          { name: "Noor Haddad", role: "Backend dev at Picnic", days: "2d" },
          { name: "Tim Vermeulen", role: "Go engineer at Mollie", days: "3d" },
          { name: "Ana Ribeiro", role: "Freelance, Lisbon", days: "5d" },
          { name: "Milan Peeters", role: "Python dev at Exact", days: "6d" },
        ],
      },
      {
        name: "Screen",
        count: 12,
        people: [
          { name: "Lars de Wit", role: "Platform eng. at Bol", score: "3.8", days: "1d" },
          { name: "Priya Nair", role: "SRE at Adyen", score: "4.2", days: "2d" },
          { name: "Jesse Bakker", role: "Backend at Bunq", score: "3.4", days: "4d" },
        ],
      },
      {
        name: "Interview",
        count: 6,
        people: [
          { name: "Sofie Jansen", role: "Staff eng. at Booking", score: "4.6", days: "today" },
          { name: "Daan Mulder", role: "Lead dev at Coolblue", score: "4.1", days: "2d" },
          { name: "Iris Hoekstra", role: "Backend at Ohpen", score: "3.9", days: "3d" },
        ],
      },
      {
        name: "Offer",
        count: 2,
        people: [
          { name: "Emre Yilmaz", role: "Backend at Catawiki", score: "4.7", days: "1d" },
          { name: "Julia Smit", role: "Senior dev at Rabobank", score: "4.5", days: "4d" },
        ],
      },
    ],
    scorecard: {
      name: "Sofie Jansen",
      scores: [
        { label: "System design", value: 92 },
        { label: "Code quality", value: 88 },
        { label: "Team fit", value: 95 },
      ],
      verdict: "3 of 3 interviewers say hire",
    },
  },
  interviews: {
    week: "Week 48 · 24–28 Nov",
    days: ["Mon 24", "Tue 25", "Wed 26", "Thu 27", "Fri 28"],
    slots: [
      { day: 0, start: 1, length: 2, who: "Priya Nair", what: "Tech screen", panel: "Ruben, Ilse" },
      { day: 1, start: 0, length: 1, who: "Lars de Wit", what: "Intro call", panel: "Mila" },
      { day: 1, start: 3, length: 2, who: "Daan Mulder", what: "System design", panel: "Ruben, Kees" },
      { day: 2, start: 2, length: 3, who: "Sofie Jansen", what: "Final round", panel: "Ilse, Kees, CTO" },
      { day: 3, start: 3, length: 1, who: "Jesse Bakker", what: "Tech screen", panel: "Ruben" },
      { day: 4, start: 1, length: 1, who: "Emre Yilmaz", what: "Offer call", panel: "Mila" },
    ],
    confirm: { who: "Jesse Bakker", when: "Thu 27 Nov, 13:00–14:00" },
  },
  pool: {
    rows: [
      { name: "Marloes Kok", role: "Product designer", tags: ["Silver medal", "Figma"], source: "Referral", last: "2 weeks ago" },
      { name: "Youssef Amrani", role: "Data engineer", tags: ["dbt", "Open to move"], source: "Sourced", last: "1 month ago" },
      { name: "Hanna Schmidt", role: "Engineering manager", tags: ["Silver medal"], source: "Applied", last: "3 days ago" },
      { name: "Bram Visser", role: "Frontend engineer", tags: ["React", "Part-time"], source: "Event", last: "6 weeks ago" },
      { name: "Fleur de Graaf", role: "Recruiter", tags: ["Agency"], source: "Sourced", last: "2 months ago" },
      { name: "Okan Demir", role: "iOS engineer", tags: ["Swift", "Silver medal"], source: "Applied", last: "5 days ago" },
    ],
    sequence: { name: "Engineering, quarterly check-in", sent: 3, total: 4 },
  },
  reports: {
    kpis: [
      { value: "23 days", label: "Time to hire", note: "−9 days since March" },
      { value: "86%", label: "Offers accepted", note: "19 of 22 this quarter" },
      { value: "4.4", label: "Candidate rating", note: "from 312 surveys" },
    ],
    funnel: [
      { stage: "Applied", count: 1240 },
      { stage: "Screen", count: 386 },
      { stage: "Interview", count: 142 },
      { stage: "Final", count: 51 },
      { stage: "Hired", count: 19 },
    ],
    sources: [
      { name: "Referrals", hires: 8, share: 42 },
      { name: "Careers page", hires: 6, share: 32 },
      { name: "Sourced", hires: 3, share: 16 },
      { name: "Job boards", hires: 2, share: 10 },
    ],
  },
}

const tabIcons = { pipeline: Columns3, interviews: CalendarDays, pool: Users, reports: BarChart3 } as const

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter((ch) => ch && ch === ch.toUpperCase())
    .slice(0, 2)
    .join("")
}

function Window({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
        </span>
        <span className="truncate text-[13px] font-medium">{title}</span>
        <span className="ml-auto hidden text-[12px] text-muted-foreground sm:block">{meta}</span>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}

function Floating({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("absolute z-10 hidden rounded-2xl border border-border bg-card p-4 shadow-lg md:block", className)}>
      {children}
    </div>
  )
}

function PipelineView({ p }: { p: TabsKandorProps["pipeline"] }) {
  return (
    <div className="relative h-full">
      <Window title={p.job} meta="68 candidates · 4 stages">
        <div className="grid h-full grid-cols-2 gap-3 overflow-hidden bg-muted/40 p-3 sm:grid-cols-4">
          {p.stages.map((s) => (
            <div key={s.name} className="flex min-w-0 flex-col gap-2">
              <div className="flex items-center justify-between px-1 pt-1 text-[12px]">
                <span className="font-medium">{s.name}</span>
                <span className="text-muted-foreground tabular-nums">{s.count}</span>
              </div>
              {s.people.map((c) => (
                <div key={c.name} className="rounded-xl border border-border bg-card p-3">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-7">
                      <AvatarFallback className="text-foreground/60 text-[11px]">{initials(c.name)}</AvatarFallback>
                    </Avatar>
                    <p className="truncate text-[13px] font-medium">{c.name}</p>
                  </div>
                  <p className="mt-1.5 truncate text-[12px] text-muted-foreground">{c.role}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    {c.score ? (
                      <Badge variant="secondary" className="h-5 rounded-full px-2 text-[11px]">
                        ★ {c.score}
                      </Badge>
                    ) : (
                      <span>New</span>
                    )}
                    <span>{c.days}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Window>
      <Floating className="-right-10 -bottom-14 w-[250px]">
        <div className="flex items-center gap-2 text-[12px] font-medium text-muted-foreground">
          <Sparkles className="size-3.5" aria-hidden />
          Debrief summary
        </div>
        <p className="mt-2 text-[15px] font-semibold">{p.scorecard.name}</p>
        <div className="mt-3 grid gap-2.5">
          {p.scorecard.scores.map((s) => (
            <div key={s.label} className="grid gap-1">
              <div className="flex justify-between text-[12px]">
                <span>{s.label}</span>
                <span className="tabular-nums text-muted-foreground">{s.value}</span>
              </div>
              <Progress value={s.value} aria-label={s.label} />
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[12px] font-medium">
          <Check className="size-3.5" aria-hidden />
          {p.scorecard.verdict}
        </p>
      </Floating>
    </div>
  )
}

function InterviewsView({ v }: { v: TabsKandorProps["interviews"] }) {
  const hours = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00"]
  return (
    <div className="relative h-full">
      <Window title="Interview calendar" meta={v.week}>
        <div className="grid h-full grid-cols-[48px_repeat(5,minmax(0,1fr))] grid-rows-[auto_repeat(6,minmax(0,1fr))] bg-muted/40">
          <span />
          {v.days.map((d) => (
            <span key={d} className="border-l border-border px-2 py-2 text-[12px] font-medium">
              {d}
            </span>
          ))}
          {hours.map((h, r) => (
            <div key={h} className="contents">
              <span className="border-t border-border px-2 pt-1 text-[11px] text-muted-foreground" style={{ gridRow: r + 2, gridColumn: 1 }}>
                {h}
              </span>
              {v.days.map((d, col) => (
                <span key={d} className="border-t border-l border-border" style={{ gridRow: r + 2, gridColumn: col + 2 }} />
              ))}
            </div>
          ))}
          {v.slots.map((s) => (
            <div
              key={s.who}
              className="z-[1] m-1 flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card p-2"
              style={{ gridColumn: s.day + 2, gridRow: `${s.start + 2} / span ${s.length}` }}
            >
              <span className="truncate text-[12px] font-semibold">{s.who}</span>
              <span className="truncate text-[11px] text-muted-foreground">{s.what}</span>
              {s.length > 1 ? <span className="mt-auto truncate text-[11px] text-muted-foreground">{s.panel}</span> : null}
            </div>
          ))}
        </div>
      </Window>
      <Floating className="-right-6 -bottom-8 w-[280px]">
        <div className="flex items-center gap-2 text-[12px] font-medium text-muted-foreground">
          <Mail className="size-3.5" aria-hidden />
          Candidate picked a slot
        </div>
        <p className="mt-2 text-[15px] font-semibold">{v.confirm.who}</p>
        <p className="text-[13px] text-muted-foreground">{v.confirm.when}</p>
        <Separator className="my-3" />
        <ul className="grid gap-1.5 text-[12px]">
          {["Calendar invite sent to 2 people", "Room Maas booked", "Video link added"].map((x) => (
            <li key={x} className="flex items-center gap-2">
              <Check className="size-3.5" aria-hidden />
              {x}
            </li>
          ))}
        </ul>
      </Floating>
    </div>
  )
}

function PoolView({ v }: { v: TabsKandorProps["pool"] }) {
  return (
    <div className="relative h-full">
      <Window title="Talent pool" meta="2 418 people">
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <Label htmlFor="kandor-pool-search" className="sr-only">
              Search the talent pool
            </Label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input id="kandor-pool-search" defaultValue="silver medal engineering" className="h-9 pl-9 text-[13px]" />
            </div>
            <Badge variant="outline" className="hidden h-7 rounded-full px-3 text-[12px] sm:inline-flex">
              Rotterdam + remote
            </Badge>
          </div>
          <ul className="flex-1 overflow-hidden">
            {v.rows.map((r, i) => (
              <li key={r.name} className={cn("flex items-center gap-3 px-4 py-3", i > 0 && "border-t border-border")}>
                <Avatar className="size-8">
                  <AvatarFallback className="text-[11px]">{initials(r.name)}</AvatarFallback>
                </Avatar>
                <div className="w-32 min-w-0 shrink-0 sm:w-40">
                  <p className="truncate text-[13px] font-medium">{r.name}</p>
                  <p className="truncate text-[12px] text-muted-foreground">{r.role}</p>
                </div>
                <div className="hidden min-w-0 flex-1 gap-1.5 lg:flex">
                  {r.tags.map((t) => (
                    <Badge key={t} variant="secondary" className="h-6 rounded-full px-2.5 text-[11px] font-normal">
                      {t}
                    </Badge>
                  ))}
                </div>
                <span className="ml-auto hidden w-20 shrink-0 text-[12px] text-muted-foreground sm:block">{r.source}</span>
                <span className="hidden w-24 shrink-0 text-right text-[12px] text-muted-foreground sm:block">{r.last}</span>
              </li>
            ))}
          </ul>
        </div>
      </Window>
      <Floating className="-top-8 -right-6 w-[260px]">
        <div className="flex items-center gap-2 text-[12px] font-medium text-muted-foreground">
          <Mail className="size-3.5" aria-hidden />
          Sequence running
        </div>
        <p className="mt-2 text-[14px] font-semibold leading-[1.25]">{v.sequence.name}</p>
        <Progress value={(v.sequence.sent / v.sequence.total) * 100} className="mt-3" aria-label="Emails sent" />
        <p className="mt-2 text-[12px] text-muted-foreground">
          {v.sequence.sent} of {v.sequence.total} emails sent · 38% replied
        </p>
      </Floating>
    </div>
  )
}

function ReportsView({ v }: { v: TabsKandorProps["reports"] }) {
  const max = Math.max(...v.funnel.map((f) => f.count))
  return (
    <div className="relative h-full">
      <Window title="Hiring report · Q4" meta="All teams · 1 Oct – 21 Nov">
        <div className="grid h-full gap-3 bg-muted/40 p-3 lg:grid-rows-[auto_1fr]">
          <div className="grid grid-cols-3 gap-3">
            {v.kpis.map((k) => (
              <div key={k.label} className="rounded-xl border border-border bg-card p-3.5">
                <p className="text-[12px] text-muted-foreground">{k.label}</p>
                <p className="mt-1.5 text-[26px] font-semibold leading-[0.9] tracking-[-0.035em]">{k.value}</p>
                <p className="mt-2 truncate text-[11px] text-muted-foreground">{k.note}</p>
              </div>
            ))}
          </div>
          <div className="grid min-h-0 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border border-border bg-card p-4 sm:col-span-3">
              <p className="text-[13px] font-medium">Candidates per stage</p>
              <ul className="mt-4 grid gap-3">
                {v.funnel.map((f) => (
                  <li key={f.stage} className="grid grid-cols-[72px_1fr_44px] items-center gap-3 text-[12px]">
                    <span className="text-muted-foreground">{f.stage}</span>
                    <span className="h-5 rounded-md bg-muted">
                      <span className="block h-full rounded-md bg-primary" style={{ width: `${Math.max(4, (f.count / max) * 100)}%` }} />
                    </span>
                    <span className="text-right tabular-nums">{f.count.toLocaleString("en")}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 sm:col-span-2">
              <p className="text-[13px] font-medium">Hires by source</p>
              <ul className="mt-4 grid gap-3">
                {v.sources.map((s) => (
                  <li key={s.name} className="grid gap-1">
                    <div className="flex justify-between text-[12px]">
                      <span>{s.name}</span>
                      <span className="tabular-nums text-muted-foreground">{s.hires}</span>
                    </div>
                    <Progress value={s.share} aria-label={`${s.name} share of hires`} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Window>
      <Floating className="-bottom-8 -left-10 w-[250px]">
        <div className="flex items-center gap-2 text-[12px] font-medium text-muted-foreground">
          <Mail className="size-3.5" aria-hidden />
          Monday 08:00
        </div>
        <p className="mt-2 text-[14px] font-semibold leading-[1.25]">Weekly summary sent to 14 hiring managers</p>
      </Floating>
    </div>
  )
}

export function TabsKandor(props: TabsKandorProps | Partial<Record<keyof TabsKandorProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as TabsKandorProps) : tabsKandorDefaults)
  return (
    <section aria-labelledby="kandor-title" className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
          <h2
            id="kandor-title"
            className="text-[40px] font-semibold leading-[1.04] tracking-[-0.024em] text-balance lg:col-span-7 lg:text-[52px]"
          >
            {c.title}
          </h2>
          <p className="max-w-[52ch] text-[17px] leading-[1.5] text-muted-foreground lg:col-span-5 lg:text-[18px]">{c.body}</p>
        </div>

        <Tabs defaultValue={c.tabs[0]?.key} className="mt-12 gap-0 rounded-[28px] border border-border bg-card p-3 shadow-sm lg:mt-14">
          <div className="overflow-x-auto px-1 pt-1 pb-3">
            <TabsList className="flex h-auto w-max gap-1.5 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
              {c.tabs.map((t) => {
                const Icon = tabIcons[t.key]
                return (
                  <TabsTrigger
                    key={t.key}
                    value={t.key}
                    className="h-11 flex-none gap-2.5 rounded-full border-border px-5 text-[15px] data-active:border-border data-active:bg-muted data-active:shadow-none dark:data-active:bg-muted"
                  >
                    <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    {t.label}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </div>
          {c.tabs.map((t) => (
            <TabsContent key={t.key} value={t.key}>
              <div className="grid gap-10 rounded-[20px] bg-muted/50 p-6 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-12">
                <div className="flex flex-col lg:col-span-4 lg:py-4">
                  <h3 className="text-[30px] font-semibold leading-[1.08] tracking-[-0.018em] lg:text-[34px]">{t.title}</h3>
                  {t.body.map((b) => (
                    <p key={b} className="mt-4 text-[16px] leading-[1.5] text-muted-foreground">
                      {b}
                    </p>
                  ))}
                  <a
                    href={t.link.href}
                    className={cn(buttonVariants({ variant: "link" }), "mt-5 h-11 w-fit gap-1.5 px-0 text-[15px] lg:mt-auto")}
                  >
                    {t.link.label}
                    <ArrowRight className="size-4" aria-hidden />
                  </a>
                </div>
                <div className="lg:col-span-8 lg:h-[500px]">
                  {t.key === "pipeline" ? <PipelineView p={c.pipeline} /> : null}
                  {t.key === "interviews" ? <InterviewsView v={c.interviews} /> : null}
                  {t.key === "pool" ? <PoolView v={c.pool} /> : null}
                  {t.key === "reports" ? <ReportsView v={c.reports} /> : null}
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}
