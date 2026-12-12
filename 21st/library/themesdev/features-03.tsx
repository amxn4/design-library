import {
  CalendarClock,
  ClipboardCheck,
  FileDown,
  Filter,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Ship,
  Waves,
  Wind,
  type LucideIcon, type LucideProps,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { "calendar-clock": CalendarClock, "clipboard-check": ClipboardCheck, "file-down": FileDown, package: Package, "shield-check": ShieldCheck, ship: Ship, waves: Waves, wind: Wind } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type Point = { title: string; body: string; icon: IconName }
export type Row = { title: string; body: string; points: Point[] }

export type WorkOrder = { id: string; turbine: string; task: string; window: string; crew: string; status: "Planned" | "Parts ready" | "On hold" | "Done" }
export type Transfer = { vessel: string; departs: string; seats: number; booked: number; crew: string[]; turbines: string }
export type Finding = { id: string; turbine: string; finding: string; owner: string; due: string; progress: number; overdue?: boolean }

export type FeatureAnkerplanProps = {
  kicker: string
  title: string
  body: string
  /** Three rows, each a copy column and one product crop. Order: plan, crews, proof. */
  rows: Row[]
  plan: { site: string; count: string; orders: WorkOrder[] }
  crews: { date: string; swell: { hour: string; metres: number }[]; limit: number; transfers: Transfer[] }
  proof: { stats: { value: string; label: string; note: string }[]; findings: Finding[] }
}

export const featureAnkerplanDefaults: FeatureAnkerplanProps = {
  kicker: "Ankerplan for offshore wind",
  title: "Every turbine visit on record",
  body: "Ankerplan runs maintenance for 1,900 turbines in the North Sea, from the first work order to the signed-off repair.",
  rows: [
    {
      title: "Plan around the weather, not against it",
      body: "Work orders, spare parts and weather windows sit in one plan. When the forecast turns, Ankerplan moves the jobs that can't go and pulls forward the ones that can.",
      points: [
        { title: "Weather windows built in", body: "Jobs carry their own wave and wind limits.", icon: "wind" },
        { title: "Parts reserved with the job", body: "The gearbox seal is on the quay before the crew is.", icon: "package" },
        { title: "One plan for every park", body: "Up to 140 turbines per site, any OEM.", icon: "calendar-clock" },
      ],
    },
    {
      title: "Send the right crew out",
      body: "Technicians are matched to jobs by certificate, vessel seat and tide, so nobody sails out to a turbine they can't work on.",
      points: [
        { title: "Certificates checked", body: "GWO and OEM tickets, with expiry warnings.", icon: "shield-check" },
        { title: "Vessel seats", body: "Transfers fill up straight from the plan.", icon: "ship" },
        { title: "Swell and tide", body: "Departures follow the 1.5 m wave limit.", icon: "waves" },
      ],
    },
    {
      title: "Prove every repair",
      body: "Each finding is photographed, signed off on the platform and closed with a timestamp. When the insurer or the grid operator asks, the report is one export.",
      points: [
        { title: "Signed off on site", body: "Works offline, syncs on the vessel.", icon: "clipboard-check" },
        { title: "Audit-ready in one export", body: "PDF and CSV per turbine or per park.", icon: "file-down" },
      ],
    },
  ],
  plan: {
    site: "Borssele III",
    count: "38 open",
    orders: [
      { id: "WO-7812", turbine: "B3-14", task: "Gearbox oil sample", window: "Tue 06:30–14:00", crew: "Team Noord", status: "Parts ready" },
      { id: "WO-7809", turbine: "B3-22", task: "Blade leading-edge repair", window: "Tue 07:00–16:00", crew: "Rope access 2", status: "Planned" },
      { id: "WO-7805", turbine: "B3-07", task: "Yaw brake pads", window: "Wed 06:30–12:00", crew: "Team Zuid", status: "Planned" },
      { id: "WO-7801", turbine: "B3-31", task: "Converter fan swap", window: "Wed 08:00–13:30", crew: "Team Noord", status: "On hold" },
      { id: "WO-7798", turbine: "B3-11", task: "Annual safety inspection", window: "Thu 06:30–15:00", crew: "Team Zuid", status: "Parts ready" },
      { id: "WO-7794", turbine: "B3-26", task: "Pitch bearing grease", window: "Mon 07:00–11:00", crew: "Team Noord", status: "Done" },
    ],
  },
  crews: {
    date: "Tuesday 24 November",
    limit: 1.5,
    swell: [
      { hour: "05", metres: 1.7 },
      { hour: "06", metres: 1.4 },
      { hour: "07", metres: 1.2 },
      { hour: "08", metres: 1.1 },
      { hour: "09", metres: 1.0 },
      { hour: "10", metres: 0.9 },
      { hour: "11", metres: 1.0 },
      { hour: "12", metres: 1.1 },
      { hour: "13", metres: 1.3 },
      { hour: "14", metres: 1.4 },
      { hour: "15", metres: 1.6 },
      { hour: "16", metres: 1.8 },
    ],
    transfers: [
      { vessel: "CTV Zeehond", departs: "06:15 Vlissingen", seats: 12, booked: 11, crew: ["JB", "MK", "SV", "RH", "AD"], turbines: "B3-14, B3-22" },
      { vessel: "CTV Strandloper", departs: "06:45 Vlissingen", seats: 12, booked: 7, crew: ["LP", "TO", "EW"], turbines: "B3-07, B3-11" },
    ],
  },
  proof: {
    stats: [
      { value: "12", label: "Open findings", note: "3 high" },
      { value: "86", label: "Closed in November", note: "+14%" },
      { value: "3", label: "Overdue", note: "oldest 9 days" },
      { value: "99.2%", label: "Signed off on site", note: "last 90 days" },
    ],
    findings: [
      { id: "F-2291", turbine: "B3-22", finding: "Leading-edge erosion, blade B", owner: "RH", due: "28 Nov", progress: 60 },
      { id: "F-2287", turbine: "B3-31", finding: "Converter fan noise above limit", owner: "MK", due: "19 Nov", progress: 30, overdue: true },
      { id: "F-2276", turbine: "B3-14", finding: "Oil sample: iron 41 ppm", owner: "JB", due: "2 Dec", progress: 15 },
    ],
  },
}

const statusStyle: Record<WorkOrder["status"], string> = {
  Planned: "border-border bg-background text-foreground",
  "Parts ready": "border-transparent bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
  "On hold": "border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-300",
  Done: "border-transparent bg-muted text-foreground/60",
}

function Frame({ title, meta, children, className }: { title: string; meta: string; children: React.ReactNode; className?: string }) {
  return (
    <Card aria-hidden className={cn("gap-0 overflow-hidden rounded-2xl p-0 shadow-xl shadow-foreground/5", className)}>
      <div className="flex items-center gap-3 border-b border-border px-5 py-3.5">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </span>
        <span className="text-[13px] font-semibold">{title}</span>
        <span className="ml-auto text-[12px] text-muted-foreground">{meta}</span>
      </div>
      {children}
    </Card>
  )
}

function PlanCrop({ p }: { p: FeatureAnkerplanProps["plan"] }) {
  return (
    <Frame title={`Work orders · ${p.site}`} meta={p.count}>
      <div className="flex flex-wrap items-center gap-2 px-5 py-4">
        <div className="relative min-w-0 basis-full sm:flex-1 sm:basis-auto">
          <Label htmlFor="ankerplan-search" className="sr-only">
            Search work orders
          </Label>
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="ankerplan-search" tabIndex={-1} readOnly placeholder="Turbine, task or crew" className="h-9 pl-8 text-[14px]" />
        </div>
        <Button variant="outline" tabIndex={-1} className="h-9 text-[13px]">
          <Filter /> This week
        </Button>
        <Button tabIndex={-1} className="h-9 text-[13px]">
          <Plus /> New order
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] whitespace-nowrap text-[13px]">
          <thead>
            <tr className="border-y border-border bg-muted/50 text-left text-[12px] text-foreground/60">
              <th className="px-5 py-2.5 font-medium">Order</th>
              <th className="py-2.5 pr-4 font-medium">Turbine</th>
              <th className="py-2.5 font-medium">Task</th>
              <th className="py-2.5 font-medium">Weather window</th>
              <th className="py-2.5 font-medium">Crew</th>
              <th className="px-5 py-2.5 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {p.orders.map((o) => (
              <tr key={o.id} className="border-b border-border/70 last:border-0">
                <td className="px-5 py-3 text-muted-foreground tabular-nums">{o.id}</td>
                <td className="py-3 pr-4 font-medium tabular-nums">{o.turbine}</td>
                <td className="py-3 pr-4">{o.task}</td>
                <td className="py-3 pr-4 text-muted-foreground tabular-nums">{o.window}</td>
                <td className="py-3">{o.crew}</td>
                <td className="px-5 py-3 text-right">
                  <Badge variant="outline" className={cn("rounded-md text-[12px]", statusStyle[o.status])}>
                    {o.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  )
}

function CrewCrop({ cr }: { cr: FeatureAnkerplanProps["crews"] }) {
  const max = 2
  return (
    <Frame title="Crew transfers" meta={cr.date}>
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-baseline justify-between text-[12px] text-muted-foreground">
          <span className="font-medium text-foreground">Significant wave height (m)</span>
          <span>Limit {cr.limit.toFixed(1)} m</span>
        </div>
        <div className="relative mt-3 flex h-20 items-end gap-1.5 border-b border-border">
          <span
            className="absolute inset-x-0 border-t border-dashed border-destructive/60"
            style={{ bottom: `${(cr.limit / max) * 100}%` }}
          />
          {cr.swell.map((s) => (
            <span
              key={s.hour}
              className={cn(
                "flex-1 rounded-t-sm",
                s.metres <= cr.limit ? "bg-emerald-500/70 dark:bg-emerald-400/70" : "bg-muted-foreground/25",
              )}
              style={{ height: `${(s.metres / max) * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-1.5 flex gap-1.5 text-[11px] text-muted-foreground tabular-nums">
          {cr.swell.map((s) => (
            <span key={s.hour} className="flex-1 text-center">
              {s.hour}
            </span>
          ))}
        </div>
      </div>
      <Separator />
      <div className="grid gap-3 p-5 sm:grid-cols-2">
        {cr.transfers.map((t) => (
          <div key={t.vessel} className="rounded-xl border border-border p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-muted">
                <Ship className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] leading-[1.25] font-semibold">{t.vessel}</p>
                <p className="text-[12px] text-muted-foreground">{t.departs}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-[12px]">
              <span className="text-muted-foreground">Seats</span>
              <span className="font-medium tabular-nums">
                {t.booked} / {t.seats}
              </span>
            </div>
            <Progress value={(t.booked / t.seats) * 100} className="mt-1.5 h-1.5" />
            <div className="mt-4 flex items-center justify-between">
              <div className="flex -space-x-2">
                {t.crew.map((p) => (
                  <Avatar key={p} className="size-7 ring-2 ring-card">
                    <AvatarFallback className="text-foreground/60 text-[10px] font-medium">{p}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <span className="text-[12px] text-muted-foreground tabular-nums">{t.turbines}</span>
            </div>
          </div>
        ))}
      </div>
    </Frame>
  )
}

function ProofCrop({ pr }: { pr: FeatureAnkerplanProps["proof"] }) {
  return (
    <Frame title="Findings · Borssele III" meta="Export ready">
      <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
        {pr.stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-muted/60 p-3.5">
            <p className="text-[12px] leading-[1.25] text-muted-foreground">{s.label}</p>
            <p className="mt-2 text-[28px] leading-[0.9] font-semibold tracking-[-0.035em] tabular-nums">{s.value}</p>
            <p className="mt-1.5 text-[11px] text-muted-foreground">{s.note}</p>
          </div>
        ))}
      </div>
      <ul className="border-t border-border">
        {pr.findings.map((f) => (
          <li key={f.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-b border-border/70 px-5 py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_120px_auto]">
            <div className="col-start-1 row-start-1 min-w-0">
              <p className="truncate text-[13px] font-medium">{f.finding}</p>
              <p className="text-[12px] text-muted-foreground tabular-nums">
                {f.id} · {f.turbine} · due {f.due}
              </p>
            </div>
            <Progress value={f.progress} className="col-span-2 row-start-2 h-1.5 sm:col-span-1 sm:col-start-2 sm:row-start-1" />
            <div className="col-start-2 row-start-1 flex items-center justify-end gap-2 sm:col-start-3">
              {f.overdue ? (
                <Badge variant="destructive" className="rounded-md text-[11px] text-[color:color-mix(in_oklab,var(--destructive)_80%,var(--foreground))]">
                  Overdue
                </Badge>
              ) : null}
              <Avatar className="size-7">
                <AvatarFallback className="text-foreground/60 text-[10px] font-medium">{f.owner}</AvatarFallback>
              </Avatar>
            </div>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

export function FeatureAnkerplan(props: FeatureAnkerplanProps | Partial<Record<keyof FeatureAnkerplanProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as FeatureAnkerplanProps) : featureAnkerplanDefaults)
  const crops = [<PlanCrop key="plan" p={c.plan} />, <CrewCrop key="crew" cr={c.crews} />, <ProofCrop key="proof" pr={c.proof} />]

  return (
    <section aria-labelledby="ankerplan-title" className="bg-muted/40 py-24 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
          <div>
          <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
          <h2
            id="ankerplan-title"
            className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[52px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          </div>
          <p className="max-w-[56ch] text-lg leading-[1.5] text-muted-foreground lg:pb-1.5">{c.body}</p>
        </div>

        <div className="mt-12 lg:mt-14">
          {c.rows.map((r, i) => (
            <div
              key={r.title}
              className="grid gap-10 border-t border-border py-12 last:pb-0 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 lg:py-10"
            >
              <div>
                <h3 className="text-[28px] leading-[1.08] font-semibold tracking-[-0.018em] text-balance">{r.title}</h3>
                <p className="mt-4 max-w-[52ch] text-base leading-[1.5] text-muted-foreground">{r.body}</p>
                <ul className={cn("mt-7 grid gap-x-6 gap-y-5", r.points.length === 4 && "sm:grid-cols-2")}>
                  {r.points.map((p) => (
                    <li key={p.title} className="flex gap-3.5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-background">
                        <NamedIcon name={p.icon} className="size-5" aria-hidden />
                      </span>
                      <div>
                        <p className="text-base leading-[1.25] font-semibold">{p.title}</p>
                        <p className="mt-1 text-[15px] leading-[1.4] text-muted-foreground">{p.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="min-w-0 self-center">{crops[i]}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
