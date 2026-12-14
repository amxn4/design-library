"use client"

import {
  Activity,
  ArrowUpRight,
  Check,
  ChartNoAxesCombined,
  Filter,
  Grid3x3,
  LayoutDashboard,
  Lightbulb,
  Lock,
  type LucideIcon,
  MoreHorizontal,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react"
import * as React from "react"

/* ------------------------------------------------------------------ types */

/** Every page in the full app. Overview, Revenue and Accounts are full pages here. */
export type RisemarkPage = "overview" | "revenue" | "accounts" | "funnels" | "cohorts" | "activity" | "insights" | "settings"
/** The pages that are only described here, with a sketch and a link to the full app. */
export type RisemarkLockedPage = "funnels" | "cohorts" | "activity" | "insights" | "settings"
export type RisemarkPlanId = "multi" | "studio" | "pro" | "starter"
type ChartMode = "mrr" | "new" | "churned"

export interface RisemarkPlan {
  id: RisemarkPlanId
  name: string
  /** Shown after the name: "$79" or "from $690". */
  price: string
  studios: number
  /** This month's MRR from the plan. */
  mrr: number
  /** Change on last month, in percent. */
  change: number
}
export interface RisemarkAccount {
  id: string
  name: string
  city: string
  plan: RisemarkPlanId | "trial"
  mrr: number
  /** 0 to 100. Under the at-risk line it counts as at risk. */
  health: number
  /** Days since the studio last signed in. */
  lastActive: number
  owner: string
  classesPerWeek: number
}

export interface RisemarkDashboardProps {
  /** The product's name, on the sign-in screen and in the menu. */
  brand?: string
  /** The line under the brand. */
  desk?: string
  /** First name in the greeting. */
  userName?: string
  /** Prefilled on the sign-in form. */
  email?: string
  /** MRR for each of the 12 months, January first. */
  mrr?: number[]
  /** New MRR for each month. */
  newMrr?: number[]
  /** Churned MRR for each month, as positive numbers. */
  churned?: number[]
  /** The plans and this month's money from each. */
  plans?: RisemarkPlan[]
  /** The studios. Leave out to use the generated sample. */
  accounts?: RisemarkAccount[]
  /** Health under this counts as at risk. Default 45. */
  riskLine?: number
  /** Color for money coming in and the chart line. Default: the theme's chart-2 color. */
  colorSignal?: string
  /** Color for churn and losses. Default: the theme's destructive color. */
  colorChurn?: string
  /** Four colors for the plans, largest plan first. Default: the theme's chart-1 to chart-4. */
  planColors?: [string, string, string, string]
  /** Start signed in, so the dashboard shows at once. Lock still plays the opening backwards. */
  defaultUnlocked?: boolean
  /** Focus the Sign in button when the sign-in screen shows. Off by default. */
  autoFocus?: boolean
  /** Where "See the full app" links go. */
  fullAppUrl?: string
  /** Replaces the four points shown for a page that is only in the full app. */
  pageNotes?: Partial<Record<RisemarkLockedPage, string[]>>
  /** Called when the page changes. */
  onNavigate?: (page: RisemarkPage) => void
  /** Called with the email when someone signs in. */
  onSignIn?: (email: string) => void
  /** Extra classes on the root. */
  className?: string
}

/* ------------------------------------------------------------------ sample data */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const SERIES = {
  mrr: [31240, 32980, 34110, 35870, 37220, 38840, 40960, 43150, 45420, 47610, 50358, 52338],
  new: [2080, 2410, 1930, 2620, 2210, 2480, 3090, 2790, 3010, 2870, 2560, 2140],
  churned: [910, 1080, 820, 1190, 990, 1310, 880, 1120, 1020, 1380, 1210, 1180],
}
const CONTRACTION = [180, 210, 190, 240, 220, 260, 200, 230, 240, 280, 260, 290]
const DEFAULT_PLANS: RisemarkPlan[] = [
  { id: "multi", name: "Multi-site", price: "from $690", studios: 20, mrr: 21740, change: 5.2 },
  { id: "studio", name: "Studio", price: "$79", studios: 171, mrr: 13509, change: 2.9 },
  { id: "pro", name: "Pro", price: "$149", studios: 89, mrr: 13261, change: 4.6 },
  { id: "starter", name: "Starter", price: "$29", studios: 132, mrr: 3828, change: -0.8 },
]
const PLAN_NAMES: Record<RisemarkPlanId | "trial", string> = { multi: "Multi-site", studio: "Studio", pro: "Pro", starter: "Starter", trial: "Trial" }
const JAN_SHARE: Record<RisemarkPlanId, number> = { multi: 0.33, studio: 0.29, pro: 0.22, starter: 0.16 }

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function sampleAccounts(): RisemarkAccount[] {
  const r = rng(20261211)
  const pick = <T,>(list: T[]) => list[Math.floor(r() * list.length)]
  const first = ["Kestrel", "Ember", "Lantern", "Northside", "Oakum", "Bramble", "Linden", "Cobalt", "Paperbark", "Harbour", "Tidewater", "Quietroom", "Copperleaf", "Saltmarsh", "Larkspur", "Driftwood", "Juniper", "Marigold", "Wren", "Ashgrove", "Thistle", "Seabright", "Heron", "Orchard", "Foxglove", "Rookery", "Millpond", "Clearwater", "Highfield", "Ironbridge", "Sandpiper", "Goldcrest", "Redbrick", "Westgate", "Kingfisher", "Rowan"]
  const kinds = ["Yoga", "Pilates", "Climbing", "Dance", "Barre", "Boxing", "Movement", "Reformer", "Bouldering", "Spin"]
  const ends = ["", " Studio", " Co.", " Collective", " House", " Loft", " Club", " Lab"]
  const cities = ["Leeds", "Bristol", "Sheffield", "Brighton", "York", "Hull", "Manchester", "Glasgow", "Cardiff", "Norwich", "Bath", "Oxford", "Exeter", "Dundee"]
  const people = ["Amira", "Callum", "Freya", "Hamza", "Imogen", "Kofi", "Lena", "Marco", "Niamh", "Oskar", "Priya", "Rhys", "Tariq", "Zara"]
  const last = ["Hale", "Okoro", "Byrne", "Patel", "Moreno", "Walsh", "Adeyemi", "Fraser", "Novak", "Doyle"]
  const used = new Set(["Fernhill Climbing"])
  const name = () => {
    for (;;) {
      const n = pick(first) + " " + pick(kinds) + pick(ends)
      if (!used.has(n)) return used.add(n), n
    }
  }
  const multi = [2370, 2060, 1720, 1460, 1340, 1220, 1120, 1060, 990, 920, 880, 840, 810, 760, 730, 700, 690, 690, 690, 690]
  let i = 0
  const make = (plan: RisemarkAccount["plan"], mrr: number): RisemarkAccount => {
    const health = plan === "trial" ? Math.round(30 + r() * 60) : Math.round(Math.min(98, Math.max(18, 74 + (r() - 0.5) * 70 + (plan === "multi" ? 8 : 0))))
    return {
      id: "a" + i++,
      name: name(),
      city: pick(cities),
      plan,
      mrr,
      health,
      lastActive: health < 45 ? Math.floor(3 + r() * 18) : Math.floor(r() * 4),
      owner: pick(people) + " " + pick(last),
      classesPerWeek: Math.round(health / 4 + r() * 20),
    }
  }
  const list = [
    ...multi.map((m) => make("multi", m)),
    ...Array.from({ length: 89 }, () => make("pro", 149)),
    ...Array.from({ length: 171 }, () => make("studio", 79)),
    ...Array.from({ length: 132 }, () => make("starter", 29)),
    ...Array.from({ length: 64 }, () => make("trial", 0)),
  ]
  Object.assign(list[6], { name: "Fernhill Climbing", city: "Sheffield", health: 41, lastActive: 5, owner: "Callum Byrne" })
  return list
}

const defaultNotes: Record<RisemarkLockedPage, string[]> = {
  funnels: [
    "Four steps from a new trial to a paid plan, with the count and share at each step.",
    "Switch between All, Organic, Paid and Referral trials.",
    "A chart of how many days trials take to pay.",
    "Why trials left, from the exit survey, with each answer's share.",
  ],
  cohorts: [
    "A grid of each signup month and the revenue it kept, month by month.",
    "Switch between revenue kept and studios kept.",
    "Hover a cell to read its month and exact share.",
    "The average curve across every cohort.",
  ],
  activity: [
    "A live feed of payments, upgrades, trials, first bookings and cancellations.",
    "New events arrive by themselves while the page is open.",
    "Filter the feed by kind of event.",
    "Today and yesterday, each with its own totals.",
  ],
  insights: [
    "Four short findings from the data, each with a small bar chart.",
    "Aqua bars for money won, coral for money lost.",
    "Each finding links to the page that explains it.",
    "Dismiss a finding, with Undo.",
  ],
  settings: [
    "Your MRR target, which the Overview goal follows.",
    "The health line for at-risk studios, which every page follows.",
    "Team members and their roles, with add and remove.",
    "Connections to Stripe, HubSpot, Slack and a warehouse, each with a switch.",
  ],
}

const NAV: { id: RisemarkPage; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "revenue", label: "Revenue", icon: ChartNoAxesCombined },
  { id: "accounts", label: "Accounts", icon: Users },
  { id: "funnels", label: "Funnels", icon: Filter },
  { id: "cohorts", label: "Cohorts", icon: Grid3x3 },
  { id: "activity", label: "Activity", icon: Activity },
  { id: "insights", label: "Insights", icon: Lightbulb },
  { id: "settings", label: "Settings", icon: Settings },
]
const LOCKED = new Set<RisemarkPage>(["funnels", "cohorts", "activity", "insights", "settings"])

/* ------------------------------------------------------------------ helpers */

type Pt = { x: number; y: number }
const money = (n: number) => (n < 0 ? "-" : "") + "$" + Math.round(Math.abs(n)).toLocaleString("en-US")
const short = (n: number) => (n < 0 ? "-" : "") + (Math.abs(n) >= 1000 ? "$" + (Math.abs(n) / 1000).toFixed(Math.abs(n) % 1000 === 0 ? 0 : 1) + "k" : "$" + Math.abs(n))
const pct = (n: number, d = 1) => n.toFixed(d) + "%"
const signed = (n: number) => (n >= 0 ? "+" : "") + n.toFixed(1) + "%"
const signedMoney = (n: number) => (n >= 0 ? "+" : "-") + money(Math.abs(n))
const ago = (d: number) => (d === 0 ? "Today" : d === 1 ? "Yesterday" : d + " days ago")
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

function smooth(p: Pt[]): string {
  const n = p.length
  if (n < 2) return ""
  const s: number[] = []
  for (let i = 0; i < n - 1; i++) {
    const dx = p[i + 1].x - p[i].x
    s.push(dx === 0 ? 0 : (p[i + 1].y - p[i].y) / dx)
  }
  const t: number[] = new Array(n)
  t[0] = s[0]
  t[n - 1] = s[n - 2]
  for (let i = 1; i < n - 1; i++) t[i] = s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2
  for (let i = 0; i < n - 1; i++) {
    if (s[i] === 0) {
      t[i] = 0
      t[i + 1] = 0
      continue
    }
    const a = t[i] / s[i]
    const b = t[i + 1] / s[i]
    const h = a * a + b * b
    if (h > 9) {
      const k = 3 / Math.sqrt(h)
      t[i] = k * a * s[i]
      t[i + 1] = k * b * s[i]
    }
  }
  const f = (v: number) => v.toFixed(2)
  let d = `M${f(p[0].x)},${f(p[0].y)}`
  for (let i = 0; i < n - 1; i++) {
    const dx = (p[i + 1].x - p[i].x) / 3
    d += `C${f(p[i].x + dx)},${f(p[i].y + t[i] * dx)},${f(p[i + 1].x - dx)},${f(p[i + 1].y - t[i + 1] * dx)},${f(p[i + 1].x)},${f(p[i + 1].y)}`
  }
  return d
}

function useSize<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [size, setSize] = React.useState({ w: 0, h: 0 })
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

/* ------------------------------------------------------------------ styles */

const css = `
@layer components {
  .rsm { --rsm-fill: oklch(from var(--rsm-sig) l c h / 0.2); --rsm-churn-fill: oklch(from var(--rsm-churn) l c h / 0.18); container-type: inline-size; }
  .rsm-num { font-variant-numeric: tabular-nums; }
  .rsm-up { color: oklch(from var(--rsm-sig) clamp(0.38, l, 0.5) c h); }
  .dark .rsm-up, .rsm-dark .rsm-up { color: oklch(from var(--rsm-sig) clamp(0.72, l, 0.9) c h); }
  .rsm-down { color: oklch(from var(--rsm-churn) clamp(0.4, l, 0.52) c h); }
  .dark .rsm-down { color: oklch(from var(--rsm-churn) clamp(0.72, l, 0.86) c h); }
  .rsm-key { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: 10px; font-weight: 600;
    background: linear-gradient(oklch(from var(--rsm-sig) calc(l + 0.08) c h), var(--rsm-sig)); color: oklch(from var(--rsm-sig) 0.2 min(c, 0.05) h);
    box-shadow: inset 0 1px 0 oklch(1 0 0 / 0.45), 0 1px 1px oklch(0 0 0 / 0.3), 0 8px 16px -8px oklch(0 0 0 / 0.5); transition: transform 120ms ease-out, box-shadow 120ms ease-out; }
  .rsm-key:active, .rsm-key[data-down="true"] { transform: translateY(1px); box-shadow: inset 0 2px 3px oklch(0 0 0 / 0.25); }
  .rsm-ticks { position: relative; height: 22px; margin-top: 10px; }
  .rsm-ticks span { position: absolute; top: 0; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 10px; color: var(--color-muted-foreground); }
  .rsm-ticks i { width: 1px; height: 6px; background: var(--color-border); }
  .rsm-ticks::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 1px; background: var(--color-border); }
  .rsm-gate { transition: opacity 320ms ease-out, visibility 0s linear 0s; }
  .rsm-gate[data-hidden="true"] { opacity: 0; visibility: hidden; transition: opacity 320ms ease-out, visibility 0s linear 320ms; }
  .rsm-cell { opacity: 1; transform: none; transition: opacity 420ms ease-out, transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1); }
  .rsm[data-open="false"] .rsm-cell { opacity: 0; transform: translateY(8px); }
  .rsm-sheet { transition: transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1); }
  .rsm-sheet[data-open="false"] { transform: translateX(104%); }
  .rsm-sketch { background: oklch(from var(--color-muted-foreground) l c h / 0.16); border-radius: 6px; }
  @media (prefers-reduced-motion: reduce) {
    .rsm-gate, .rsm-cell, .rsm-sheet, .rsm-key { transition: none !important; }
    .rsm[data-open="false"] .rsm-cell { transform: none; }
  }
}
`

/* ------------------------------------------------------------------ component */

export function RisemarkDashboard({
  brand = "Loomwell",
  desk = "Revenue desk",
  userName = "Ines",
  email: startEmail = "ines@loomwell.app",
  mrr = SERIES.mrr,
  newMrr = SERIES.new,
  churned = SERIES.churned,
  plans = DEFAULT_PLANS,
  accounts: givenAccounts,
  riskLine = 45,
  colorSignal = "var(--color-chart-2)",
  colorChurn = "var(--color-destructive)",
  planColors = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)"],
  defaultUnlocked = false,
  autoFocus = false,
  fullAppUrl = "https://renderloop.store/templates/risemark",
  pageNotes,
  onNavigate,
  onSignIn,
  className = "",
}: RisemarkDashboardProps) {
  const accounts = React.useMemo(() => givenAccounts ?? sampleAccounts(), [givenAccounts])
  const paying = React.useMemo(() => accounts.filter((a) => a.plan !== "trial"), [accounts])
  const atRisk = React.useMemo(() => paying.filter((a) => a.health < riskLine).sort((a, b) => b.mrr - a.mrr), [paying, riskLine])

  const [phase, setPhase] = React.useState<"locked" | "opening" | "open" | "closing">(defaultUnlocked ? "open" : "locked")
  const [page, setPageState] = React.useState<RisemarkPage>("overview")
  const [mode, setMode] = React.useState<ChartMode>("mrr")
  const [contacted, setContacted] = React.useState<Set<string>>(() => new Set())
  const [selected, setSelected] = React.useState<string | null>(null)
  const [toast, setToast] = React.useState<{ text: string; undo?: () => void } | null>(null)

  const root = React.useRef<HTMLDivElement>(null)
  const trace = React.useRef<SVGPathElement>(null)
  const ticks = React.useRef<HTMLDivElement>(null)
  const plot = React.useRef<HTMLDivElement>(null)

  const go = (p: RisemarkPage) => {
    setPageState(p)
    setSelected(null)
    onNavigate?.(p)
  }
  const toggleContacted = (id: string) => {
    const was = contacted.has(id)
    const next = new Set(contacted)
    if (was) next.delete(id)
    else next.add(id)
    setContacted(next)
    const name = accounts.find((a) => a.id === id)?.name ?? "Studio"
    setToast({ text: was ? `${name} is back on the list` : `${name} marked as contacted`, undo: () => setContacted(new Set(contacted)) })
  }
  React.useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(id)
  }, [toast])

  // The opening: one line runs along the twelve month ticks under Sign in, then each point lifts to its month on the chart.
  const keyLine = (): Pt[] => {
    const box = root.current!.getBoundingClientRect()
    const k = ticks.current!.getBoundingClientRect()
    return MONTHS.map((_, i) => ({ x: k.left - box.left + ((k.width * i) / 11), y: k.top - box.top + 0.5 }))
  }
  const chartLine = (): Pt[] => {
    const box = root.current!.getBoundingClientRect()
    const p = plot.current!.getBoundingClientRect()
    const max = Math.max(...mrr) * 1.15
    return mrr.map((v, i) => ({ x: p.left - box.left + (p.width * i) / 11, y: p.top - box.top + p.height - (v / max) * p.height }))
  }
  const paint = (pts: Pt[], visible: number) => {
    const path = trace.current!
    path.setAttribute("d", smooth(pts))
    path.style.strokeDashoffset = String(1 - visible)
    path.style.opacity = visible > 0 ? "1" : "0"
  }

  const signIn = (email: string) => {
    onSignIn?.(email)
    setPageState("overview")
    if (reduced() || !ticks.current) return setPhase("open")
    setPhase("opening")
  }
  React.useLayoutEffect(() => {
    if (phase !== "opening") return
    const from = keyLine()
    let to: Pt[] | null = null
    const t0 = performance.now()
    let raf = 0
    const draw = 650, press = 140, stagger = 22, travel = 720
    const end = press + draw + 11 * stagger + travel
    const tick = (now: number) => {
      const t = now - t0
      if (t < press + draw) paint(from, ease(clamp01((t - press) / draw)))
      else {
        if (!to) to = chartLine()
        paint(from.map((a, i) => { const e = ease(clamp01((t - press - draw - (11 - i) * stagger) / travel)); return { x: lerp(a.x, to![i].x, e), y: lerp(a.y, to![i].y, e) } }), 1)
      }
      if (t < end) raf = requestAnimationFrame(tick)
      else {
        trace.current!.style.opacity = "0"
        setPhase("open")
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const lock = () => {
    setSelected(null)
    setToast(null)
    if (reduced()) return setPhase("locked")
    setMode("mrr")
    setPageState("overview")
    setPhase("closing")
  }
  React.useLayoutEffect(() => {
    if (phase !== "closing") return
    let raf = 0
    const start = requestAnimationFrame(() => {
      if (!plot.current || !ticks.current) return setPhase("locked")
      const from = chartLine()
      const to = keyLine()
      const t0 = performance.now()
      const stagger = 22, travel = 680, retract = 340, at = 120 + 11 * stagger + travel
      const tick = (now: number) => {
        const t = now - t0
        if (t < at) paint(from.map((a, i) => { const e = ease(clamp01((t - 120 - i * stagger) / travel)); return { x: lerp(a.x, to[i].x, e), y: lerp(a.y, to[i].y, e) } }), 1)
        else paint(to, 1 - ease(clamp01((t - at) / retract)))
        if (t < at + retract) raf = requestAnimationFrame(tick)
        else {
          trace.current!.style.opacity = "0"
          setPhase("locked")
        }
      }
      raf = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(start)
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const open = phase === "open"
  const gateShown = phase === "locked"
  const notes = { ...defaultNotes, ...pageNotes }
  const ctx = { mrr, newMrr, churned, plans, paying, atRisk, accounts, riskLine, contacted, planColors, fullAppUrl }

  return (
    <div
      ref={root}
      data-open={open || phase === "closing"}
      className={"rsm relative isolate h-full w-full overflow-hidden bg-background text-foreground text-sm " + className}
      style={{ ["--rsm-sig" as string]: colorSignal, ["--rsm-churn" as string]: colorChurn } as React.CSSProperties}
    >
      <style>{css}</style>

      {/* The dashboard sits under the sign-in screen, so the opening line knows where the chart is. */}
      <div className="flex h-full" inert={phase !== "open" ? true : undefined} aria-hidden={gateShown}>
        <aside className="hidden w-52 shrink-0 flex-col border-r border-border bg-card @min-[820px]:flex">
          <Brand brand={brand} desk={desk} />
          <nav aria-label="Pages" className="flex flex-col gap-0.5 px-2">
            {NAV.map((n) => (
              <NavButton key={n.id} item={n} active={page === n.id} onClick={() => go(n.id)} />
            ))}
          </nav>
          <div className="mt-auto p-3 text-xs text-muted-foreground">
            Signed in as {userName}
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center gap-2 border-b border-border px-4 @min-[820px]:h-auto @min-[820px]:px-5 @min-[820px]:py-2">
            <h1 className="text-base font-semibold @min-[820px]:text-sm">{NAV.find((n) => n.id === page)!.label}</h1>
            <div className="ml-auto flex items-center gap-2">
              <a href={fullAppUrl} target="_blank" rel="noreferrer" className="hidden items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted @min-[520px]:inline-flex">
                Full app <ArrowUpRight className="size-3.5" />
              </a>
              <button type="button" onClick={lock} aria-label="Lock" className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card shadow-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring @min-[820px]:size-8 @min-[820px]:bg-transparent @min-[820px]:shadow-none">
                <Lock className="size-4" />
              </button>
            </div>
          </header>
          <main className="relative min-h-0 flex-1 overflow-y-auto pb-20 @min-[820px]:pb-0">
            {page === "overview" && <Overview {...ctx} userName={userName} mode={mode} setMode={setMode} lineVisible={open} plotRef={plot} openAccount={(id) => { go("accounts"); setSelected(id) }} goRevenue={() => go("revenue")} goAccounts={() => go("accounts")} />}
            {page === "revenue" && <Revenue {...ctx} />}
            {page === "accounts" && <Accounts {...ctx} selected={selected} setSelected={setSelected} toggleContacted={toggleContacted} />}
            {LOCKED.has(page) && <LockedPage page={page as RisemarkLockedPage} brand={brand} notes={notes[page as RisemarkLockedPage]} fullAppUrl={fullAppUrl} back={() => go("overview")} />}
          </main>
          <TabBar page={page} go={go} />
        </div>
      </div>

      {toast && (
        <div role="status" className="absolute bottom-24 left-1/2 z-30 flex @min-[820px]:bottom-4 -translate-x-1/2 items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 text-sm shadow-lg">
          <Check className="size-4 rsm-up" />
          <span>{toast.text}</span>
          {toast.undo && (
            <button type="button" className="font-semibold underline underline-offset-2" onClick={() => { toast.undo!(); setToast(null) }}>
              Undo
            </button>
          )}
        </div>
      )}

      <SignIn hidden={!gateShown} pressed={phase === "opening"} brand={brand} desk={desk} startEmail={startEmail} autoFocus={autoFocus} ticksRef={ticks} onSignIn={signIn} />

      <svg className="pointer-events-none absolute inset-0 z-40 h-full w-full overflow-visible" aria-hidden="true">
        <path ref={trace} pathLength={1} fill="none" stroke="var(--rsm-sig)" strokeWidth={2.25} strokeLinecap="round" strokeDasharray="1 1" style={{ opacity: 0 }} />
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------ shell parts */

function Brand({ brand, desk, compact = false }: { brand: string; desk: string; compact?: boolean }) {
  return (
    <div className={"flex items-center gap-2.5 " + (compact ? "" : "px-4 py-4")}>
      <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background">
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path d="M3 16c3 0 4-6 7-6s3 4 6 4 3-6 5-7" fill="none" stroke="var(--rsm-sig)" strokeWidth={2.2} strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block font-semibold">{brand}</span>
        {!compact && <span className="block text-xs text-muted-foreground">{desk}</span>}
      </span>
    </div>
  )
}

function NavButton({ item, active, onClick, small = false }: { item: (typeof NAV)[number]; active: boolean; onClick: () => void; small?: boolean }) {
  const Icon = item.icon
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={
        "flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-left focus-visible:outline-2 focus-visible:outline-ring " +
        (small ? "h-8 text-xs " : "h-9 ") +
        (active ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")
      }
    >
      <Icon className="size-4" />
      {item.label}
      {LOCKED.has(item.id) && <Lock className="ml-auto size-3 opacity-60" aria-label="In the full app" />}
    </button>
  )
}

/** The phone layout: four pages and More along the bottom, like the full app. */
const TABS: RisemarkPage[] = ["overview", "revenue", "accounts", "activity"]
const MORE: RisemarkPage[] = ["funnels", "cohorts", "insights", "settings"]

function TabBar({ page, go }: { page: RisemarkPage; go: (p: RisemarkPage) => void }) {
  const [more, setMore] = React.useState(false)
  const moreButton = React.useRef<HTMLButtonElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setMore(false), [page])
  React.useEffect(() => {
    if (!more) return
    list.current?.querySelector<HTMLElement>("button")?.focus()
  }, [more])
  const tabClass = (active: boolean) =>
    "flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] focus-visible:outline-2 focus-visible:outline-ring " +
    (active ? "bg-card font-medium text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground")
  return (
    <>
      {more && (
        <div className="absolute inset-0 z-20 @min-[820px]:hidden">
          <button type="button" aria-label="Close the menu" tabIndex={-1} className="absolute inset-0 bg-background/60" onClick={() => setMore(false)} />
          <div
            ref={list}
            id="rsm-more"
            role="menu"
            aria-label="More pages"
            className="absolute inset-x-3 bottom-20 rounded-2xl border border-border bg-card p-2 shadow-xl"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setMore(false)
                moreButton.current?.focus()
              }
            }}
          >
            {MORE.map((id) => {
              const n = NAV.find((x) => x.id === id)!
              return (
                <button key={id} type="button" role="menuitem" onClick={() => go(id)} aria-current={page === id ? "page" : undefined} className={"flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left focus-visible:outline-2 focus-visible:outline-ring " + (page === id ? "bg-muted font-medium" : "hover:bg-muted")}>
                  <n.icon className="size-4" />
                  {n.label}
                  <Lock className="ml-auto size-3.5 opacity-60" aria-label="In the full app" />
                </button>
              )
            })}
          </div>
        </div>
      )}
      <nav aria-label="Pages" className="absolute inset-x-0 bottom-0 z-20 grid grid-cols-5 gap-1 border-t border-border bg-background/95 px-2 pt-1.5 pb-2 backdrop-blur @min-[820px]:hidden">
        {TABS.map((id) => {
          const n = NAV.find((x) => x.id === id)!
          return (
            <button key={id} type="button" onClick={() => go(id)} aria-current={page === id ? "page" : undefined} className={tabClass(page === id)}>
              <n.icon className="size-5" />
              {n.label}
            </button>
          )
        })}
        <button ref={moreButton} type="button" aria-expanded={more} aria-controls="rsm-more" aria-current={MORE.includes(page) ? "page" : undefined} onClick={() => setMore((m) => !m)} className={tabClass(MORE.includes(page) || more)}>
          <MoreHorizontal className="size-5" />
          More
        </button>
      </nav>
    </>
  )
}

function SignIn({ hidden, pressed, brand, desk, startEmail, autoFocus, ticksRef, onSignIn }: { hidden: boolean; pressed: boolean; brand: string; desk: string; startEmail: string; autoFocus: boolean; ticksRef: React.RefObject<HTMLDivElement | null>; onSignIn: (email: string) => void }) {
  const [email, setEmail] = React.useState(startEmail)
  const [password, setPassword] = React.useState("demo-password")
  const [error, setError] = React.useState("")
  const key = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (!hidden && autoFocus) key.current?.focus()
  }, [hidden, autoFocus])
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (pressed) return
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError(`Enter the email you use for ${brand}.`)
    if (password.length < 6) return setError("Enter your password. It has at least 6 characters.")
    setError("")
    onSignIn(email)
  }
  return (
    <div className="rsm-gate absolute inset-0 z-20 flex items-center justify-center bg-background p-4" data-hidden={hidden} aria-hidden={hidden} inert={hidden ? true : undefined}>
      <form onSubmit={submit} noValidate className="w-full max-w-[360px]">
        <Brand brand={brand} desk={desk} compact={false} />
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Sign in to {brand}</h2>
        <p className="mt-1 text-muted-foreground">See how revenue moved while you were away.</p>
        <label className="mt-6 block">
          <span className="text-xs text-muted-foreground">Work email</span>
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-border bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <label className="mt-3 block">
          <span className="text-xs text-muted-foreground">Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-border bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        {error && (
          <p role="alert" className="mt-2 text-xs rsm-down">
            {error}
          </p>
        )}
        <button ref={key} type="submit" data-down={pressed} className="rsm-key mt-5 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          Sign in
        </button>
        <div ref={ticksRef} className="rsm-ticks" aria-hidden="true">
          {MONTHS.map((m, i) => (
            <span key={m} style={{ left: (i / 11) * 100 + "%" }}>
              <i />
              {m[0]}
            </span>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">Demo account. Press Sign in.</p>
      </form>
    </div>
  )
}

/* ------------------------------------------------------------------ shared parts */

type Ctx = {
  mrr: number[]
  newMrr: number[]
  churned: number[]
  plans: RisemarkPlan[]
  paying: RisemarkAccount[]
  atRisk: RisemarkAccount[]
  accounts: RisemarkAccount[]
  riskLine: number
  contacted: Set<string>
  planColors: [string, string, string, string]
  fullAppUrl: string
}

function Cell({ children, className = "", label, delay = 0 }: { children: React.ReactNode; className?: string; label: string; delay?: number }) {
  return (
    <section aria-label={label} className={"rsm-cell min-w-0 rounded-xl border border-border bg-card p-4 " + className} style={{ transitionDelay: delay * 45 + "ms" }}>
      {children}
    </section>
  )
}
function Head({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
      <div>
        <h3 className="font-semibold">{title}</h3>
        {sub && <p className="rsm-num text-xs text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </div>
  )
}
function Tabs<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-border p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={"h-7 rounded-md px-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-ring " + (value === o.id ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
function Meter({ value, min, max, target, label }: { value: number; min: number; max: number; target: number; label: string }) {
  const at = (v: number) => clamp01((v - min) / (max - min)) * 100
  return (
    <div className="relative mt-3 h-2 rounded-full bg-muted" role="img" aria-label={label}>
      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: at(value) + "%", background: "var(--rsm-sig)" }} />
      <div className="absolute -top-1 h-4 w-0.5 rounded bg-foreground" style={{ left: `calc(${at(target)}% - 1px)` }} title={"Target " + target} />
    </div>
  )
}
function HealthChip({ value, line }: { value: number; line: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="relative h-1.5 w-10 overflow-hidden rounded-full bg-muted">
        <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: value + "%", background: value < line ? "var(--rsm-churn)" : "var(--rsm-sig)" }} />
      </span>
      <span className={"rsm-num text-xs font-semibold " + (value < line ? "rsm-down" : "")}>{value}</span>
    </span>
  )
}
function Initials({ name }: { name: string }) {
  const letters = name.split(" ").filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("")
  return <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-[10px] font-semibold">{letters}</span>
}
function More({ text, fullAppUrl }: { text: string; fullAppUrl: string }) {
  return (
    <p className="rsm-cell mt-4 text-xs text-muted-foreground">
      {text}{" "}
      <a href={fullAppUrl} target="_blank" rel="noreferrer" className="font-medium text-foreground underline underline-offset-2">
        See the full app
      </a>
    </p>
  )
}

/* ------------------------------------------------------------------ Overview */

const MODES: Record<ChartMode, { label: string; title: string }> = {
  mrr: { label: "MRR", title: "Monthly recurring revenue" },
  new: { label: "New", title: "New MRR each month" },
  churned: { label: "Churned", title: "Churned MRR each month" },
}

function Overview(p: Ctx & { userName: string; mode: ChartMode; setMode: (m: ChartMode) => void; lineVisible: boolean; plotRef: React.RefObject<HTMLDivElement | null>; openAccount: (id: string) => void; goRevenue: () => void; goAccounts: () => void }) {
  const values = p.mode === "mrr" ? p.mrr : p.mode === "new" ? p.newMrr : p.churned
  const now = values[11]
  const change = ((now - values[10]) / values[10]) * 100
  const mrrChange = ((p.mrr[11] - p.mrr[10]) / p.mrr[10]) * 100
  const good = p.mode === "churned" ? change <= 0 : change >= 0
  const studios = p.paying.length
  const nrr = 108.4
  const trialToPaid = 19.2
  return (
    <div className="mx-auto max-w-[1280px] p-3 @min-[820px]:p-5">
      <div className="rsm-cell mb-4">
        <h2 className="text-xl font-semibold tracking-tight @min-[640px]:text-2xl">Good morning, {p.userName}</h2>
        <p className="rsm-num text-muted-foreground">
          MRR is <b className="text-foreground">up {pct(mrrChange)}</b> on November and <b className="text-foreground">{p.atRisk.length} studios</b> need a look.
        </p>
      </div>
      <div className="grid gap-3 @min-[1000px]:grid-cols-3">
        <Cell label={MODES[p.mode].title} className="@min-[1000px]:col-span-2" delay={1}>
          <Head title={MODES[p.mode].title} sub="January to December 2026">
            <Tabs<ChartMode> label="Chart" value={p.mode} onChange={p.setMode} options={(Object.keys(MODES) as ChartMode[]).map((id) => ({ id, label: MODES[id].label }))} />
          </Head>
          <div className="flex items-baseline gap-2">
            <span className="rsm-num text-3xl font-semibold tracking-tight @min-[640px]:text-4xl">{money(now)}</span>
            <span className={"rsm-num text-sm font-semibold " + (good ? "rsm-up" : "rsm-down")}>{signed(change)}</span>
            <span className="text-xs text-muted-foreground">on November</span>
          </div>
          <LineChart values={values} max={Math.max(...(p.mode === "mrr" ? p.mrr : [...p.newMrr, ...p.churned])) * 1.15} color={p.mode === "churned" ? "var(--rsm-churn)" : "var(--rsm-sig)"} fill={p.mode === "churned" ? "var(--rsm-churn-fill)" : "var(--rsm-fill)"} visible={p.lineVisible} plotRef={p.plotRef} label={MODES[p.mode].title} />
        </Cell>
        <Cell label="Readouts" className="flex flex-col gap-5" delay={2}>
          <Readout label="Paying studios" note={`Target 500`} value={String(studios)}>
            <Meter value={studios} min={0} max={600} target={500} label={`${studios} paying studios, target 500`} />
          </Readout>
          <Readout label="Net revenue retention" note="Expansion beats churn" value={pct(nrr)}>
            <Meter value={nrr} min={80} max={130} target={110} label={`${pct(nrr)}, target 110%`} />
          </Readout>
          <Readout label="Trial to paid" note="Target 25%" value={pct(trialToPaid)}>
            <Meter value={trialToPaid} min={0} max={40} target={25} label={`${pct(trialToPaid)}, target 25%`} />
          </Readout>
        </Cell>
        <Cell label="What moved this month" delay={3}>
          <Movement start={p.mrr[10]} newMrr={p.newMrr[11]} churn={p.churned[11]} end={p.mrr[11]} contraction={CONTRACTION[11]} />
        </Cell>
        <Cell label="Revenue by plan" className="@min-[1000px]:col-span-2" delay={4}>
          <PlanBreakdown plans={p.plans} colors={p.planColors}>
            <button type="button" onClick={p.goRevenue} className="inline-flex items-center gap-1 text-xs font-medium hover:underline">
              Revenue <ArrowUpRight className="size-3.5" />
            </button>
          </PlanBreakdown>
        </Cell>
        <Cell label="Studios at risk" className="@min-[1000px]:col-span-3" delay={5}>
          <Head title="Studios at risk" sub={`${p.atRisk.length} paying studios with health under ${p.riskLine} · ${money(p.atRisk.reduce((s, a) => s + a.mrr, 0))} of MRR`}>
            <button type="button" onClick={p.goAccounts} className="inline-flex items-center gap-1 text-xs font-medium hover:underline">
              All accounts <ArrowUpRight className="size-3.5" />
            </button>
          </Head>
          <StudioTable rows={p.atRisk.slice(0, 6)} line={p.riskLine} contacted={p.contacted} onOpen={p.openAccount} />
        </Cell>
      </div>
      <More text="The full app adds the trial funnel, the MRR goal and a live activity feed to this page." fullAppUrl={p.fullAppUrl} />
    </div>
  )
}

function Readout({ label, note, value, children }: { label: string; note: string; value: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-muted-foreground">{note}</span>
      </div>
      <div className="rsm-num mt-0.5 text-2xl font-semibold">{value}</div>
      {children}
    </div>
  )
}

function LineChart({ values, max, color, fill, visible, plotRef, label }: { values: number[]; max: number; color: string; fill: string; visible: boolean; plotRef: React.RefObject<HTMLDivElement | null>; label: string }) {
  const [box, size] = useSize<HTMLDivElement>()
  const [hover, setHover] = React.useState<number | null>(null)
  const [shown, setShown] = React.useState(values)
  const current = React.useRef(values)
  React.useEffect(() => {
    if (reduced()) return void ((current.current = values), setShown(values))
    const from = current.current
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = 1 - Math.pow(1 - Math.min(1, (now - t0) / 360), 3)
      const next = from.map((a, i) => a + (values[i] - a) * t)
      current.current = next
      setShown(next)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [values])
  const { w, h } = size
  const pts = w ? shown.map((v, i) => ({ x: (w * i) / 11, y: h - (Math.max(0, v) / max) * h })) : []
  const line = smooth(pts)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)
  const pick = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    setHover(Math.round(clamp01((clientX - r.left) / r.width) * 11))
  }
  const id = React.useId().replace(/:/g, "")
  return (
    <div className="mt-3">
      <div className="flex gap-2">
        <div
          ref={(el) => {
            box.current = el
            plotRef.current = el
          }}
          className="relative h-[200px] flex-1 @min-[640px]:h-[240px]"
          role="img"
          aria-label={`${label}: ${money(values[0])} in Jan, ${money(values[11])} in Dec.`}
          tabIndex={0}
          onPointerMove={(e) => pick(e.clientX)}
          onPointerLeave={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setHover((v) => Math.min(11, (v ?? -1) + 1))
            if (e.key === "ArrowLeft") setHover((v) => Math.max(0, (v ?? 12) - 1))
          }}
          onBlur={() => setHover(null)}
        >
          {w > 0 && (
            <svg width={w} height={h} className="overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor={fill} />
                  <stop offset="1" stopColor={fill} stopOpacity="0" />
                </linearGradient>
              </defs>
              {ticks.map((t) => (
                <line key={t} x1={0} x2={w} y1={Math.round(h - (t / max) * h) + 0.5} y2={Math.round(h - (t / max) * h) + 0.5} stroke="var(--color-border)" />
              ))}
              <path d={`${line}L${w},${h}L0,${h}Z`} fill={`url(#${id})`} style={{ opacity: visible ? 1 : 0, transition: "opacity 300ms" }} />
              <path d={line} fill="none" stroke={color} strokeWidth={2.25} strokeLinecap="round" style={{ opacity: visible ? 1 : 0 }} />
              {hover !== null && visible && (
                <g>
                  <line x1={pts[hover].x} x2={pts[hover].x} y1={0} y2={h} stroke="var(--color-muted-foreground)" strokeDasharray="2 3" />
                  <circle cx={pts[hover].x} cy={pts[hover].y} r={5} fill="var(--color-card)" stroke={color} strokeWidth={2.25} />
                </g>
              )}
            </svg>
          )}
          {hover !== null && visible && (
            <div className="rsm-num pointer-events-none absolute -top-2 -translate-x-1/2 rounded-md border border-border bg-popover px-2 py-1 text-xs shadow" style={{ left: Math.min(Math.max(pts[hover].x, 50), w - 50) }}>
              {MONTHS[hover]} <b>{money(values[hover])}</b>
            </div>
          )}
        </div>
        <div className="rsm-num relative w-10 text-right text-[10px] text-muted-foreground" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: h ? h - (t / max) * h : 0 }}>
              {short(Math.round(t / 1000) * 1000)}
            </span>
          ))}
        </div>
      </div>
      <div className="relative mr-12 mt-2 h-4 text-[10px] text-muted-foreground" aria-hidden="true">
        {MONTHS.map((m, i) => (
          <span key={m} className={"absolute -translate-x-1/2 " + (i % 2 ? "hidden @min-[560px]:inline" : "")} style={{ left: (i / 11) * 100 + "%" }}>
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}

function Movement({ start, newMrr, churn, contraction, end }: { start: number; newMrr: number; churn: number; contraction: number; end: number }) {
  const expansion = end - start - newMrr + churn + contraction
  const net = end - start
  const cols = [
    { name: "New", v: newMrr },
    { name: "Expansion", v: expansion },
    { name: "Contraction", v: -contraction },
    { name: "Churn", v: -churn },
    { name: "Net", v: net },
  ]
  const top = Math.max(...cols.map((c) => c.v), 1) * 1.2
  const bottom = Math.max(...cols.map((c) => -c.v), 1) * 1.2
  const H = 150
  const zero = (top / (top + bottom)) * H
  const px = (v: number) => (Math.abs(v) / (top + bottom)) * H
  return (
    <>
      <Head title="What moved in December" sub={`${short(start)} on 1 December, ${short(end)} now`} />
      <div className="relative mt-6 grid grid-cols-5 gap-2" style={{ height: H + 22 }}>
        <i className="absolute inset-x-0 h-px bg-border" style={{ top: zero }} />
        {cols.map((c, i) => (
          <div key={c.name} className="relative">
            <i
              className="absolute inset-x-1 rounded-sm"
              style={{ top: c.v >= 0 ? zero - px(c.v) : zero, height: Math.max(2, px(c.v)), background: i === 4 ? "transparent" : c.v >= 0 ? "var(--rsm-sig)" : "var(--rsm-churn)", border: i === 4 ? "1.5px solid var(--color-foreground)" : undefined }}
            />
            <span className={"rsm-num absolute inset-x-0 text-center text-[10px] font-semibold " + (i === 4 ? "" : c.v >= 0 ? "rsm-up" : "rsm-down")} style={{ top: c.v >= 0 ? zero - px(c.v) - 16 : zero + px(c.v) + 3 }}>
              {(c.v > 0 ? "+" : "") + short(Math.round(c.v))}
            </span>
            <span className="absolute inset-x-0 text-center text-[10px] text-muted-foreground" style={{ top: H + 6 }}>
              {c.name}
            </span>
          </div>
        ))}
      </div>
    </>
  )
}

function PlanBreakdown({ plans, colors, children }: { plans: RisemarkPlan[]; colors: string[]; children?: React.ReactNode }) {
  const total = plans.reduce((s, p) => s + p.mrr, 0)
  return (
    <>
      <Head title="Revenue by plan" sub={`December MRR, ${money(total)} from ${plans.reduce((s, p) => s + p.studios, 0)} studios`}>
        {children}
      </Head>
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {plans.map((p, i) => (
          <span key={p.id} style={{ flex: p.mrr, background: colors[i] }} />
        ))}
      </div>
      <div className="mt-3 divide-y divide-border">
        {plans.map((p, i) => (
          <div key={p.id} className="rsm-num grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 py-2 @min-[640px]:grid-cols-[auto_1fr_auto_auto_auto]">
            <i className="size-2.5 rounded-sm" style={{ background: colors[i] }} />
            <span>
              {p.name} <span className="text-muted-foreground">· {p.price}</span>
            </span>
            <span className="hidden text-muted-foreground @min-[640px]:inline">{p.studios} studios</span>
            <span className="text-right">
              <b className="font-semibold">{money(p.mrr)}</b> <span className="text-muted-foreground">{pct((p.mrr / total) * 100, 0)}</span>
            </span>
            <span className={"w-14 text-right text-xs font-semibold " + (p.change >= 0 ? "rsm-up" : "rsm-down")}>{signed(p.change)}</span>
          </div>
        ))}
      </div>
    </>
  )
}

function StudioTable({ rows, line, contacted, onOpen, selected }: { rows: RisemarkAccount[]; line: number; contacted: Set<string>; onOpen: (id: string) => void; selected?: string | null }) {
  return (
    <div className="-mx-4 overflow-x-auto">
      <table className="rsm-num w-full min-w-[420px] text-left">
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b border-border">
            <th className="px-4 py-2 font-medium">Studio</th>
            <th className="hidden px-2 py-2 font-medium @min-[640px]:table-cell">Plan</th>
            <th className="px-2 py-2 font-medium">Health</th>
            <th className="hidden px-2 py-2 font-medium @min-[640px]:table-cell">Last active</th>
            <th className="px-4 py-2 text-right font-medium">MRR</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id} className={"cursor-pointer border-b border-border last:border-0 hover:bg-muted " + (selected === s.id ? "bg-muted" : "")} onClick={() => onOpen(s.id)}>
              <td className="px-4 py-2">
                <button type="button" className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-ring" onClick={(e) => (e.stopPropagation(), onOpen(s.id))}>
                  <Initials name={s.name} />
                  <span className="leading-tight">
                    <span className="block font-medium">{s.name}</span>
                    <span className="block text-xs text-muted-foreground">{contacted.has(s.id) ? "Contacted" : s.city}</span>
                  </span>
                </button>
              </td>
              <td className="hidden px-2 py-2 text-muted-foreground @min-[640px]:table-cell">{PLAN_NAMES[s.plan]}</td>
              <td className="px-2 py-2">
                <HealthChip value={s.health} line={line} />
              </td>
              <td className="hidden px-2 py-2 text-muted-foreground @min-[640px]:table-cell">{ago(s.lastActive)}</td>
              <td className="px-4 py-2 text-right font-semibold">{money(s.mrr)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------------------------------------------ Revenue */

function Revenue(p: Ctx) {
  const now = p.mrr[11]
  const studios = p.paying.length
  const months = MONTHS.map((m, i) => {
    const start = i === 0 ? Math.round(p.mrr[0] - p.newMrr[0] + p.churned[0]) : p.mrr[i - 1]
    const net = p.mrr[i] - start
    return { month: m, start, newMrr: p.newMrr[i], expansion: net - p.newMrr[i] + p.churned[i] + CONTRACTION[i], contraction: CONTRACTION[i], churn: p.churned[i], end: p.mrr[i] }
  })
  const dec = months[11]
  const quick = (dec.newMrr + dec.expansion) / (dec.contraction + dec.churn)
  const churnRate = (dec.churn / dec.start) * 100
  const recent = months.slice(-6).reverse()
  const maxNet = Math.max(...recent.map((m) => Math.abs(m.end - m.start)))
  const layers = p.plans.map((pl) => {
    const decShare = pl.mrr / now
    return { id: pl.id, name: pl.name, values: p.mrr.map((m, i) => Math.round(m * (JAN_SHARE[pl.id] + ((decShare - JAN_SHARE[pl.id]) * i) / 11))) }
  })
  return (
    <div className="mx-auto max-w-[1280px] p-3 @min-[820px]:p-5">
      <div className="rsm-cell mb-4">
        <h2 className="text-xl font-semibold tracking-tight @min-[640px]:text-2xl">Revenue</h2>
        <p className="rsm-num text-muted-foreground">
          ARR {money(now * 12)} from {studios} paying studios
        </p>
      </div>
      <div className="grid gap-3 @min-[1000px]:grid-cols-3">
        <Cell label="MRR by plan" className="@min-[1000px]:col-span-2" delay={1}>
          <Head title="MRR by plan" sub={`${layers[0].name} went from ${pct(JAN_SHARE[layers[0].id] * 100, 0)} to ${pct((p.plans[0].mrr / now) * 100, 0)} of revenue this year`}>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              {layers.map((l, i) => (
                <span key={l.id} className="inline-flex items-center gap-1.5">
                  <i className="size-2.5 rounded-sm" style={{ background: p.planColors[i] }} />
                  {l.name}
                </span>
              ))}
            </div>
          </Head>
          <StackChart layers={layers} colors={p.planColors} />
        </Cell>
        <Cell label="Readouts" className="flex flex-col gap-5" delay={2}>
          <Readout label="Average per studio" note="ARPA, monthly" value={money(now / studios)}>
            <Meter value={now / studios} min={0} max={200} target={140} label={`${money(now / studios)} a month, target $140`} />
          </Readout>
          <Readout label="Quick ratio" note="Gained for each $1 lost" value={quick.toFixed(2)}>
            <Meter value={quick} min={0} max={5} target={4} label={`Quick ratio ${quick.toFixed(2)}, target 4`} />
          </Readout>
          <Readout label="Revenue churn" note="Of MRR, this month" value={pct(churnRate)}>
            <Meter value={churnRate} min={0} max={5} target={2} label={`${pct(churnRate)} of MRR lost, aim under 2%`} />
          </Readout>
        </Cell>
        <Cell label="Month by month" className="@min-[1000px]:col-span-3" delay={3}>
          <Head title="Month by month" sub="Where each month's change came from, newest first" />
          <div className="-mx-4 overflow-x-auto">
            <table className="rsm-num w-full min-w-[480px] text-right">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="px-4 py-2 text-left font-medium">Month</th>
                  <th className="hidden px-2 py-2 font-medium @min-[640px]:table-cell">Start</th>
                  <th className="px-2 py-2 font-medium">New</th>
                  <th className="hidden px-2 py-2 font-medium @min-[640px]:table-cell">Expansion</th>
                  <th className="hidden px-2 py-2 font-medium @min-[640px]:table-cell">Contraction</th>
                  <th className="px-2 py-2 font-medium">Churn</th>
                  <th className="px-2 py-2 text-left font-medium">Net</th>
                  <th className="px-4 py-2 font-medium">End</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((m) => {
                  const net = m.end - m.start
                  return (
                    <tr key={m.month} className="border-b border-border last:border-0">
                      <td className="px-4 py-2 text-left font-semibold">{m.month} 2026</td>
                      <td className="hidden px-2 py-2 text-muted-foreground @min-[640px]:table-cell">{money(m.start)}</td>
                      <td className="rsm-up px-2 py-2">{signedMoney(m.newMrr)}</td>
                      <td className="rsm-up hidden px-2 py-2 @min-[640px]:table-cell">{signedMoney(m.expansion)}</td>
                      <td className="rsm-down hidden px-2 py-2 @min-[640px]:table-cell">{signedMoney(-m.contraction)}</td>
                      <td className="rsm-down px-2 py-2">{signedMoney(-m.churn)}</td>
                      <td className="px-2 py-2 text-left">
                        <span className="inline-flex items-center gap-2">
                          <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-muted @min-[640px]:inline-block">
                            <span className="block h-full rounded-full" style={{ width: (Math.abs(net) / maxNet) * 100 + "%", background: net < 0 ? "var(--rsm-churn)" : "var(--rsm-sig)" }} />
                          </span>
                          <b className={net < 0 ? "rsm-down" : "rsm-up"}>{signedMoney(net)}</b>
                        </span>
                      </td>
                      <td className="px-4 py-2 font-semibold">{money(m.end)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Cell>
      </div>
      <More text="The full app adds this month's biggest upgrades and losses, and a plan editor." fullAppUrl={p.fullAppUrl} />
    </div>
  )
}

function StackChart({ layers, colors }: { layers: { id: string; name: string; values: number[] }[]; colors: string[] }) {
  const [box, size] = useSize<HTMLDivElement>()
  const [hover, setHover] = React.useState<number | null>(null)
  const { w, h } = size
  const totals = MONTHS.map((_, i) => layers.reduce((s, l) => s + l.values[i], 0))
  const max = Math.max(...totals) * 1.12
  const x = (i: number) => (w * i) / 11
  const y = (v: number) => h - (v / max) * h
  const bands = layers.map((_, k) => {
    const below = MONTHS.map((__, i) => layers.slice(k + 1).reduce((s, l) => s + l.values[i], 0))
    const above = MONTHS.map((__, i) => below[i] + layers[k].values[i])
    const topPts = above.map((v, i) => ({ x: x(i), y: y(v) }))
    const lowPts = below.map((v, i) => ({ x: x(i), y: y(v) })).reverse()
    return smooth(topPts) + "L" + smooth(lowPts).slice(1) + "Z"
  })
  return (
    <div className="mt-2">
      <div
        ref={box}
        className="relative h-[220px] @min-[640px]:h-[260px]"
        role="img"
        aria-label={`MRR by plan, January to December. December: ${layers.map((l) => `${l.name} ${money(l.values[11])}`).join(", ")}.`}
        onPointerMove={(e) => {
          const r = box.current!.getBoundingClientRect()
          setHover(Math.round(clamp01((e.clientX - r.left) / r.width) * 11))
        }}
        onPointerLeave={() => setHover(null)}
      >
        {w > 0 && (
          <svg width={w} height={h} aria-hidden="true">
            {bands.map((d, k) => (
              <path key={layers[k].id} d={d} fill={colors[k]} stroke="var(--color-card)" strokeWidth={1} />
            ))}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={0} y2={h} stroke="var(--color-foreground)" strokeDasharray="2 3" />}
          </svg>
        )}
        {hover !== null && (
          <div className="rsm-num pointer-events-none absolute top-2 rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs shadow" style={{ left: Math.min(Math.max(x(hover) + 12, 0), w - 150) }}>
            <b>{MONTHS[hover]}: {money(totals[hover])}</b>
            {layers.map((l, k) => (
              <div key={l.id} className="flex items-center gap-1.5 text-muted-foreground">
                <i className="size-2 rounded-sm" style={{ background: colors[k] }} />
                {l.name} {money(l.values[hover])}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="relative mt-2 h-4 text-[10px] text-muted-foreground" aria-hidden="true">
        {MONTHS.map((m, i) => (
          <span key={m} className={"absolute -translate-x-1/2 " + (i % 2 ? "hidden @min-[560px]:inline" : "")} style={{ left: (i / 11) * 100 + "%" }}>
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ Accounts */

type View = "risk" | "paying" | "trials"
type Sort = "mrr" | "health"

function Accounts(p: Ctx & { selected: string | null; setSelected: (id: string | null) => void; toggleContacted: (id: string) => void }) {
  const trials = React.useMemo(() => p.accounts.filter((a) => a.plan === "trial"), [p.accounts])
  const [view, setView] = React.useState<View>(p.selected ? "paying" : "risk")
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<Sort>("mrr")
  const [shown, setShown] = React.useState(20)
  const base = view === "risk" ? p.atRisk : view === "trials" ? trials : p.paying
  const rows = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = base.filter((a) => !q || a.name.toLowerCase().includes(q) || a.city.toLowerCase().includes(q) || a.owner.toLowerCase().includes(q))
    return [...list].sort((a, b) => (sort === "mrr" ? b.mrr - a.mrr || a.health - b.health : a.health - b.health))
  }, [base, query, sort])
  React.useEffect(() => setShown(20), [view, query, sort])
  const open = p.selected ? p.accounts.find((a) => a.id === p.selected) ?? null : null
  return (
    <div className="mx-auto max-w-[1280px] p-3 @min-[820px]:p-5">
      <div className="rsm-cell mb-4">
        <h2 className="text-xl font-semibold tracking-tight @min-[640px]:text-2xl">Accounts</h2>
        <p className="rsm-num text-muted-foreground">
          {p.paying.length} paying studios · {trials.length} on a trial · {p.atRisk.length} with health under {p.riskLine}
        </p>
      </div>
      <Cell label="Studios" delay={1}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Tabs<View>
            label="Which studios"
            value={view}
            onChange={setView}
            options={[
              { id: "risk", label: `At risk ${p.atRisk.length}` },
              { id: "paying", label: `Paying ${p.paying.length}` },
              { id: "trials", label: `Trials ${trials.length}` },
            ]}
          />
          <label className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-border px-2.5 @min-[640px]:max-w-[280px]">
            <Search className="size-4 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Studio, city or owner" aria-label="Search studios" className="min-w-0 flex-1 rounded-sm bg-transparent text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
                <X className="size-3.5" />
              </button>
            )}
          </label>
          <div className="ml-auto">
            <Tabs<Sort> label="Sort by" value={sort} onChange={setSort} options={[{ id: "mrr", label: "Top MRR" }, { id: "health", label: "Lowest health" }]} />
          </div>
        </div>
        {rows.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-medium">No studio matches "{query}"</p>
            <p className="mt-1 text-xs text-muted-foreground">Try a city, an owner's name, or another list.</p>
            <button type="button" onClick={() => setQuery("")} className="mt-3 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted">
              Clear search
            </button>
          </div>
        ) : (
          <>
            <StudioTable rows={rows.slice(0, shown)} line={p.riskLine} contacted={p.contacted} onOpen={(id) => p.setSelected(id)} selected={p.selected} />
            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
              <span className="rsm-num">
                Showing {Math.min(shown, rows.length)} of {rows.length}
              </span>
              {shown < rows.length && (
                <button type="button" onClick={() => setShown(shown + 20)} className="rounded-lg border border-border px-3 py-1.5 font-medium text-foreground hover:bg-muted">
                  Show 20 more
                </button>
              )}
            </div>
          </>
        )}
      </Cell>
      <More text="The full app also adds, edits and removes studios, and filters by plan." fullAppUrl={p.fullAppUrl} />
      <aside
        className="rsm-sheet absolute inset-y-0 right-0 z-10 flex w-full max-w-[380px] flex-col border-l border-border bg-card shadow-xl"
        data-open={!!open}
        aria-hidden={!open}
        inert={!open ? true : undefined}
        aria-label={open ? open.name : "Studio"}
      >
        {open && <StudioSheet a={open} line={p.riskLine} contacted={p.contacted.has(open.id)} onClose={() => p.setSelected(null)} onContact={() => p.toggleContacted(open.id)} />}
      </aside>
    </div>
  )
}

function StudioSheet({ a, line, contacted, onClose, onContact }: { a: RisemarkAccount; line: number; contacted: boolean; onClose: () => void; onContact: () => void }) {
  const close = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => close.current?.focus(), [a.id])
  return (
    <div className="flex h-full flex-col overflow-y-auto p-4" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="flex items-start gap-3">
        <Initials name={a.name} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{a.name}</h3>
          <p className="text-xs text-muted-foreground">
            {a.city} · {PLAN_NAMES[a.plan]}
          </p>
        </div>
        <button ref={close} type="button" aria-label="Close" onClick={onClose} className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
          <X className="size-4" />
        </button>
      </div>
      <dl className="rsm-num mt-4 grid grid-cols-3 gap-2">
        {[
          ["MRR", money(a.mrr)],
          ["Last seen", ago(a.lastActive)],
          ["Classes/wk", String(a.classesPerWeek)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-border p-2.5">
            <dt className="text-[10px] text-muted-foreground">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-muted-foreground">Health</span>
          {a.health < line && <span className="rsm-down font-semibold">Under {line}: at risk</span>}
        </div>
        <div className="rsm-num text-3xl font-semibold">{a.health}</div>
        <Meter value={a.health} min={0} max={100} target={line} label={`Health ${a.health} of 100, at-risk line ${line}`} />
      </div>
      <div className="mt-5 text-xs text-muted-foreground">Owner</div>
      <div className="font-medium">{a.owner}</div>
      <button
        type="button"
        onClick={onContact}
        aria-pressed={contacted}
        className={"mt-6 inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-3 font-medium focus-visible:outline-2 focus-visible:outline-ring " + (contacted ? "border-border bg-muted" : "rsm-key border-transparent")}
      >
        <Check className="size-4" />
        {contacted ? "Contacted. Press to undo" : "Mark as contacted"}
      </button>
      <p className="mt-2 text-xs text-muted-foreground">Marked studios show "Contacted" on the Overview too.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ pages in the full app */

const SKETCH: Record<RisemarkLockedPage, { icon: LucideIcon; rows: string[] }> = {
  funnels: { icon: Filter, rows: ["h-24 col-span-4", "h-20 col-span-2", "h-20 col-span-2"] },
  cohorts: { icon: Grid3x3, rows: ["h-8 col-span-4", "h-40 col-span-4"] },
  activity: { icon: Activity, rows: ["h-10 col-span-4", "h-10 col-span-4", "h-10 col-span-4", "h-10 col-span-4"] },
  insights: { icon: Lightbulb, rows: ["h-24 col-span-2", "h-24 col-span-2", "h-24 col-span-2", "h-24 col-span-2"] },
  settings: { icon: Settings, rows: ["h-16 col-span-4", "h-16 col-span-2", "h-16 col-span-2", "h-24 col-span-4"] },
}

function LockedPage({ page, brand, notes, fullAppUrl, back }: { page: RisemarkLockedPage; brand: string; notes: string[]; fullAppUrl: string; back: () => void }) {
  const label = NAV.find((n) => n.id === page)!.label
  const sketch = SKETCH[page]
  return (
    <div className="mx-auto max-w-[1080px] p-3 @min-[820px]:p-5">
      <div className="grid gap-4 @min-[900px]:grid-cols-[1fr_1fr]">
        <div className="rsm-cell rounded-xl border border-border bg-card p-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Lock className="size-3.5" /> Included in the full {brand} app
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">{label} is in the full app</h2>
          <p className="mt-1 text-muted-foreground">This page comes with the complete app. Here is what it does:</p>
          <ul className="mt-4 space-y-2.5">
            {notes.slice(0, 4).map((n) => (
              <li key={n} className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 rsm-up" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={fullAppUrl} target="_blank" rel="noreferrer" className="rsm-key no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              See the full app <ArrowUpRight className="size-4" />
            </a>
            <button type="button" onClick={back} className="h-9 rounded-lg border border-border px-3 font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
              Back to Overview
            </button>
          </div>
        </div>
        <div className="rsm-cell rounded-xl border border-dashed border-border p-4" aria-label={`A sketch of the ${label} page`} role="img">
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
            <sketch.icon className="size-4" /> A sketch of the {label} page
          </div>
          <div className="grid grid-cols-4 gap-2">
            {sketch.rows.map((r, i) => (
              <div key={i} className={"rsm-sketch " + r} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default RisemarkDashboard
