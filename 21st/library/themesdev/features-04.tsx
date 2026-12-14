import {
  ArrowRight,
  Building2,
  DoorOpen,
  FileText,
  Fence,
  Layers,
  Play,
  Search,
  SquareStack,
  TreePine,
} from "lucide-react"

import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"

export type LinkRef = { label: string; href: string }
export type Tile = { title: string; body: string }

export type FeatureBestekProps = {
  kicker: string
  title: string
  body: string
  primary: LinkRef
  secondary: LinkRef
  /** Six captions, in the order of the six product screens: variants, costs, appraisal, scenario, library, documents. */
  tiles: Tile[]
  /** The project shown in every screen's breadcrumb. */
  project: string
}

export const featureBestekDefaults: FeatureBestekProps = {
  kicker: "Used on 140 Dutch housing schemes",
  title: "One model from first sketch to tender",
  body: "Bestek keeps massing, cost and procurement in one shared model, so a development team can test a site in a morning instead of a month, and nobody retypes a number between phases.",
  primary: { label: "Book a walkthrough", href: "#demo" },
  secondary: { label: "Watch the 4-minute tour", href: "#tour" },
  project: "Havenkwartier Blok C",
  tiles: [
    {
      title: "Score 2,400 layouts, not three",
      body: "Every variant is generated from your plot and checked against the zoning plan and your own unit-mix rules.",
    },
    {
      title: "See cost per m² while you draw",
      body: "Move a core or add a floor and the budget, the GFA and the yield update in the same second.",
    },
    {
      title: "Know the land value today",
      body: "A live residual appraisal, so the bid committee decides on this week's numbers, not last quarter's sheet.",
    },
    {
      title: "Run feasibility in house",
      body: "Unit count, mix and parking ratio in one dialog. No consultant, no three-week wait for a first answer.",
    },
    {
      title: "Make your best details the standard",
      body: "Approved plans, façades and cores sit in one library, so every scheme starts from what already worked.",
    },
    {
      title: "Keep what the last project learned",
      body: "Drawings, tenders and lessons stay filed where the next team will look, searchable by plot and phase.",
    },
  ],
}

function Window({ crumb, children, className }: { crumb: string; children: ReactNode; className?: string }) {
  return (
    <div
      inert
      className={cn(
        "relative flex h-[300px] flex-col overflow-hidden rounded-xl bg-background text-[12px] leading-[1.3] ring-1 ring-foreground/10",
        className
      )}
    >
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-border px-3">
        <span className="flex gap-1" aria-hidden>
          <span className="size-2 rounded-full bg-foreground/15" />
          <span className="size-2 rounded-full bg-foreground/15" />
          <span className="size-2 rounded-full bg-foreground/15" />
        </span>
        <span className="truncate text-[11px] text-muted-foreground">{crumb}</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-3.5">{children}</div>
    </div>
  )
}

const variants = [
  { score: 94, floors: [7, 5, 6, 4], pick: true },
  { score: 91, floors: [6, 6, 5, 3] },
  { score: 89, floors: [8, 4, 4, 5] },
  { score: 87, floors: [5, 7, 3, 6] },
  { score: 86, floors: [6, 3, 7, 5] },
  { score: 84, floors: [4, 6, 6, 4] },
  { score: 83, floors: [7, 7, 2, 3] },
  { score: 81, floors: [3, 5, 8, 4] },
]

function VariantsScreen({ project }: { project: string }) {
  return (
    <Window crumb={`Projects / ${project} / Variants`}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">2,418 variants</p>
        <Badge variant="secondary" className="h-5 rounded-full px-2 text-[11px]">
          Sorted by yield
        </Badge>
      </div>
      <div className="mt-3 grid flex-1 grid-cols-4 gap-2">
        {variants.map((v) => (
          <div
            key={v.score}
            className={cn(
              "flex flex-col rounded-lg border border-border bg-muted/40 p-1.5",
              v.pick && "border-foreground/60 bg-background ring-1 ring-foreground/60"
            )}
          >
            <div className="flex flex-1 items-end gap-[3px] px-1 pt-1">
              {v.floors.map((f, i) => (
                <span
                  key={i}
                  className={cn("flex-1 rounded-t-[2px]", v.pick ? "bg-foreground/70" : "bg-foreground/25")}
                  style={{ height: `${f * 11}%` }}
                />
              ))}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px]">
              <span className="text-muted-foreground">#{v.score * 13}</span>
              <span className="font-semibold tabular-nums">{v.score}</span>
            </div>
          </div>
        ))}
      </div>
    </Window>
  )
}

function CostScreen({ project }: { project: string }) {
  const kpis = [
    { label: "GFA", value: "18,420 m²", delta: "+2.1%" },
    { label: "Cost / m²", value: "€2,140", delta: "−€38" },
    { label: "Yield", value: "5.8%", delta: "+0.2" },
  ]
  const lines = [
    { label: "Structure", value: 41, amount: "€16.2M" },
    { label: "Façade", value: 18, amount: "€7.1M" },
    { label: "MEP", value: 22, amount: "€8.7M" },
    { label: "Fit-out", value: 19, amount: "€7.4M" },
  ]
  return (
    <Window crumb={`Projects / ${project} / Cost dashboard`}>
      <div className="grid grid-cols-3 gap-2">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-lg border border-border p-2">
            <p className="text-[10px] text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-[14px] font-semibold tracking-[-0.01em] tabular-nums">{k.value}</p>
            <p className="mt-0.5 text-[10px] font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
              {k.delta}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-[12px] font-semibold">Build cost €39.4M</p>
        <span className="text-[10px] text-muted-foreground">Updated just now</span>
      </div>
      <ul className="mt-2 grid gap-2">
        {lines.map((l) => (
          <li key={l.label} className="grid grid-cols-[64px_1fr_44px] items-center gap-2">
            <span className="text-muted-foreground">{l.label}</span>
            <Progress value={l.value} aria-hidden />
            <span className="text-right tabular-nums">{l.amount}</span>
          </li>
        ))}
      </ul>
    </Window>
  )
}

function AppraisalScreen({ project }: { project: string }) {
  const rows = [
    { label: "Sales revenue, 186 homes", value: "€62.4M" },
    { label: "Build cost", value: "−€39.4M" },
    { label: "Fees and permits", value: "−€5.1M" },
    { label: "Finance, 30 months", value: "−€3.0M" },
  ]
  return (
    <Window crumb={`Projects / ${project} / Appraisal`}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Residual appraisal</p>
        <Badge className="h-5 gap-1 rounded-full bg-emerald-600/10 px-2 text-[11px] text-emerald-700 dark:text-emerald-400">
          <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
          Live
        </Badge>
      </div>
      <dl className="mt-3 grid gap-2">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between">
            <dt className="text-muted-foreground">{r.label}</dt>
            <dd className="tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
      <Separator className="my-3" />
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[11px] text-muted-foreground">Residual land value</p>
          <p className="mt-1 text-[24px] leading-[0.9] font-semibold tracking-[-0.035em] tabular-nums">€14.9M</p>
        </div>
        <p className="text-[11px] text-muted-foreground tabular-nums">€1,960 / m² plot</p>
      </div>
      <div className="mt-auto flex items-center justify-between rounded-lg bg-muted/60 px-2.5 py-2">
        <span>30% social rent</span>
        <Switch defaultChecked aria-label="30% social rent" />
      </div>
    </Window>
  )
}

function ScenarioScreen({ project }: { project: string }) {
  const fields = [
    { id: "bestek-units", label: "Homes", value: "186" },
    { id: "bestek-size", label: "Avg. size", value: "74 m²" },
    { id: "bestek-parking", label: "Parking ratio", value: "0.6" },
  ]
  return (
    <Window crumb={`Projects / ${project} / Feasibility`} className="bg-muted/60">
      <div className="mx-auto mt-1 w-full max-w-[270px] rounded-xl bg-background p-3.5 shadow-lg ring-1 ring-foreground/10">
        <div className="flex items-center gap-2">
          <Layers className="size-3.5" aria-hidden />
          <p className="text-[13px] font-semibold">New scenario</p>
        </div>
        <div className="mt-3 grid gap-2">
          {fields.map((f) => (
            <div key={f.id} className="grid grid-cols-[84px_1fr] items-center gap-2">
              <Label htmlFor={f.id} className="text-[11px] font-normal text-muted-foreground">
                {f.label}
              </Label>
              <Input id={f.id} defaultValue={f.value} readOnly className="h-7 px-2 text-[12px] md:text-[12px]" />
            </div>
          ))}
          <div className="flex items-center justify-between pt-0.5">
            <span className="text-[11px] text-muted-foreground">40% mid-rent</span>
            <Switch defaultChecked aria-label="40% mid-rent" />
          </div>
        </div>
        <Button size="sm" className="mt-3 h-7 w-full text-[12px]">
          Run scenario
        </Button>
      </div>
    </Window>
  )
}

function LibraryScreen({ project }: { project: string }) {
  const items = [
    { icon: Building2, label: "Floor plans", n: 42 },
    { icon: SquareStack, label: "Façade details", n: 118 },
    { icon: Layers, label: "Stairs and cores", n: 16 },
    { icon: DoorOpen, label: "Entrances", n: 27 },
    { icon: TreePine, label: "Courtyards", n: 19 },
    { icon: Fence, label: "Balconies", n: 31 },
  ]
  return (
    <Window crumb={`Standards / Used in ${project}`}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Standards library</p>
        <span className="text-[11px] text-muted-foreground">253 approved</span>
      </div>
      <div className="mt-3 grid flex-1 grid-cols-2 gap-2">
        {items.map((it) => (
          <div key={it.label} className="flex items-center gap-2 rounded-lg border border-border p-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-muted">
              <it.icon className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium">{it.label}</p>
              <p className="text-[10px] text-muted-foreground tabular-nums">{it.n} approved</p>
            </div>
          </div>
        ))}
      </div>
    </Window>
  )
}

function DocumentsScreen({ project }: { project: string }) {
  const docs = [
    { name: "Tender set rev. D.pdf", kind: "Tender", who: "MV", date: "12 Nov" },
    { name: "Lessons Blok A.docx", kind: "Lesson", who: "JK", date: "4 Nov" },
    { name: "Soil report plot 7.pdf", kind: "Survey", who: "SB", date: "28 Oct" },
    { name: "Zoning check v3.xlsx", kind: "Permit", who: "MV", date: "21 Oct" },
    { name: "Unit mix Blok B final.xlsx", kind: "Lesson", who: "RP", date: "9 Oct" },
  ]
  return (
    <Window crumb={`Projects / ${project} / Documents`}>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Label htmlFor="bestek-doc-search" className="sr-only">
          Search documents
        </Label>
        <Input
          id="bestek-doc-search"
          readOnly
          placeholder="Search by plot, phase or author"
          className="h-7 pl-6 text-[12px] md:text-[12px]"
        />
      </div>
      <ul className="mt-2.5 divide-y divide-border">
        {docs.map((d) => (
          <li key={d.name} className="flex items-center gap-2 py-2">
            <FileText className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{d.name}</span>
            <Badge variant="outline" className="h-5 rounded-full px-1.5 text-[10px]">
              {d.kind}
            </Badge>
            <Avatar className="size-5">
              <AvatarFallback className="text-[9px]">{d.who}</AvatarFallback>
            </Avatar>
            <span className="w-10 text-right text-[10px] text-muted-foreground tabular-nums">{d.date}</span>
          </li>
        ))}
      </ul>
    </Window>
  )
}

const screens = [VariantsScreen, CostScreen, AppraisalScreen, ScenarioScreen, LibraryScreen, DocumentsScreen]

export function FeatureBestek(props: FeatureBestekProps | Partial<Record<keyof FeatureBestekProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as FeatureBestekProps) : featureBestekDefaults)

  return (
    <section aria-labelledby="bestek-title" className="bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="mx-auto max-w-[760px] text-center">
          <Badge variant="outline" className="h-7 rounded-full px-3 text-[13px] font-medium">
            {c.kicker}
          </Badge>
          <h2
            id="bestek-title"
            className="mt-5 text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[54px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[58ch] text-lg leading-[1.5] text-pretty text-muted-foreground">{c.body}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
            <a href={c.primary.href} className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-[15px]")}>
              {c.primary.label}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </a>
            <a
              href={c.secondary.href}
              className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "h-11 px-4 text-[15px]")}
            >
              <Play data-icon="inline-start" aria-hidden />
              {c.secondary.label}
            </a>
          </div>
        </div>

        <ul className="mt-16 grid gap-5 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {c.tiles.slice(0, 6).map((t, i) => {
            const Screen = screens[i]
            return (
              <li key={t.title} className="flex flex-col rounded-2xl border border-border bg-muted/50 p-3">
                <Screen project={c.project} />
                <div className="px-4 pt-6 pb-5 text-center">
                  <h3 className="text-[20px] leading-[1.25] font-semibold">{t.title}</h3>
                  <p className="mx-auto mt-2 max-w-[38ch] text-[15px] leading-[1.5] text-muted-foreground">{t.body}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
