import {
  Activity,
  Bell,
  BookOpen,
  Boxes,
  CalendarClock,
  ChevronsUpDown,
  KeyRound,
  Layers,
  LayoutDashboard,
  ScrollText,
  Search,
  Settings,
  Spool,
  TriangleAlert,
  Webhook,
  Workflow,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"

const icons = {
  activity: Activity,
  bell: Bell,
  book: BookOpen,
  boxes: Boxes,
  calendar: CalendarClock,
  key: KeyRound,
  layers: Layers,
  dashboard: LayoutDashboard,
  logs: ScrollText,
  settings: Settings,
  alert: TriangleAlert,
  webhook: Webhook,
  workflow: Workflow,
}

export type IconName = keyof typeof icons
export type SidebarLink = {
  label: string
  href: string
  icon: IconName
  /** A count shown at the end of the row: "37". */
  count?: string
  current?: boolean
}
export type SidebarGroup = { label: string; links: SidebarLink[] }

export type IconSidebarProps = {
  brand: { name: string; href: string }
  workspace: { name: string; environment: string; href: string }
  search: { label: string; href: string; shortcut: string }
  groups: SidebarGroup[]
  usage: { label: string; used: number; limit: number; note: string }
  footer: SidebarLink[]
  user: { name: string; role: string; initials: string; href: string }
}

export const iconSidebarDefaults: IconSidebarProps = {
  brand: { name: "Spindle", href: "/" },
  workspace: { name: "Kade Logistics", environment: "Production", href: "/workspaces" },
  search: { label: "Search jobs and runs", href: "/search", shortcut: "/" },
  groups: [
    {
      label: "Build",
      links: [
        { label: "Overview", href: "/overview", icon: "dashboard" },
        { label: "Jobs", href: "/jobs", icon: "workflow", count: "48", current: true },
        { label: "Schedules", href: "/schedules", icon: "calendar", count: "19" },
        { label: "Queues", href: "/queues", icon: "layers" },
      ],
    },
    {
      label: "Observe",
      links: [
        { label: "Runs", href: "/runs", icon: "activity" },
        { label: "Failures", href: "/failures", icon: "alert", count: "37" },
        { label: "Logs", href: "/logs", icon: "logs" },
        { label: "Alerts", href: "/alerts", icon: "bell" },
      ],
    },
    {
      label: "Configure",
      links: [
        { label: "Environments", href: "/environments", icon: "boxes" },
        { label: "Secrets", href: "/secrets", icon: "key" },
        { label: "Webhooks", href: "/webhooks", icon: "webhook" },
      ],
    },
  ],
  usage: { label: "Runs this month", used: 412800, limit: 500000, note: "Resets 1 Dec" },
  footer: [
    { label: "Documentation", href: "/docs", icon: "book" },
    { label: "Settings", href: "/settings", icon: "settings" },
  ],
  user: { name: "Ines Maertens", role: "Owner", initials: "IM", href: "/account" },
}

const fmt = (n: number) => n.toLocaleString("en-GB")

function Row({ link }: { link: SidebarLink }) {
  const Icon = icons[link.icon]
  return (
    <li>
      <a
        href={link.href}
        aria-current={link.current ? "page" : undefined}
        className={cn(
          "group flex h-9 items-center gap-3 rounded-lg px-3 text-[15px] text-muted-foreground transition-colors outline-none hover:bg-muted/70 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
          link.current && "bg-muted font-medium text-foreground hover:bg-muted"
        )}
      >
        <Icon className={cn("size-[18px] shrink-0", link.current ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")} aria-hidden />
        <span className="truncate">{link.label}</span>
        {link.count && (
          <span
            className={cn(
              "ml-auto rounded-md px-1.5 text-[12px] leading-5 font-medium tabular-nums",
              link.current ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground"
            )}
          >
            {link.count}
          </span>
        )}
      </a>
    </li>
  )
}

export function IconSidebar(props: Partial<IconSidebarProps>) {
  const c = { ...iconSidebarDefaults, ...props }
  const pct = Math.round((c.usage.used / c.usage.limit) * 100)

  return (
    <aside className="flex w-full shrink-0 flex-col border-border bg-background text-foreground lg:h-full lg:w-[272px] lg:border-r">
      <div className="flex flex-col gap-2.5 px-4 pt-4 pb-3">
        <a href={c.brand.href} className="flex h-9 items-center gap-2.5 rounded-lg px-2 text-[19px] font-semibold tracking-[-0.01em] outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Spool className="size-[18px]" aria-hidden />
          </span>
          {c.brand.name}
        </a>
        <a
          href={c.workspace.href}
          className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-[13px] font-semibold">{c.workspace.name.slice(0, 1)}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] leading-[1.25] font-medium">{c.workspace.name}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-foreground" aria-hidden />
              {c.workspace.environment}
            </span>
          </span>
          <ChevronsUpDown className="size-4 text-muted-foreground" aria-hidden />
          <span className="sr-only">Switch workspace</span>
        </a>
        <a
          href={c.search.href}
          className="flex h-10 items-center gap-2.5 rounded-lg bg-muted/60 px-3 text-[14px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Search className="size-4" aria-hidden />
          {c.search.label}
          <kbd className="ml-auto grid h-5 min-w-5 place-items-center rounded border border-border bg-background px-1 font-sans text-[12px]">{c.search.shortcut}</kbd>
        </a>
      </div>

      <nav aria-label={`${c.brand.name} workspace`} className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-3">
        {c.groups.map((g) => (
          <div key={g.label}>
            <p id={`icon-sidebar-${g.label.toLowerCase()}`} className="px-3 pb-1.5 text-[12px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              {g.label}
            </p>
            <ul aria-labelledby={`icon-sidebar-${g.label.toLowerCase()}`} className="flex flex-col gap-0.5">
              {g.links.map((l) => (
                <Row key={l.href} link={l} />
              ))}
            </ul>
          </div>
        ))}

        </div>
        <div className="flex shrink-0 flex-col gap-2 px-4 pt-2 pb-3">
          <div className="rounded-xl border border-border px-4 py-3">
            <div className="flex items-baseline justify-between gap-2 text-[13px]">
              <span className="font-medium">{c.usage.label}</span>
              <span className="text-muted-foreground tabular-nums">{pct}%</span>
            </div>
            <Progress value={pct} aria-label={`${c.usage.label}: ${fmt(c.usage.used)} of ${fmt(c.usage.limit)}`} className="mt-2.5" />
            <p className="mt-2 text-[13px] leading-[1.35] text-muted-foreground">
              <span className="text-foreground tabular-nums">{fmt(c.usage.used)}</span> of {fmt(c.usage.limit)}. {c.usage.note}
            </p>
          </div>
          <ul className="flex flex-col gap-0.5">
            {c.footer.map((l) => (
              <Row key={l.href} link={l} />
            ))}
          </ul>
        </div>
      </nav>

      <a
        href={c.user.href}
        className="mx-4 mb-3 flex shrink-0 items-center gap-3 rounded-lg border-t border-border px-2 pt-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar className="size-9">
          <AvatarFallback className="text-[13px] font-medium text-foreground">{c.user.initials}</AvatarFallback>
        </Avatar>
        <span className="min-w-0">
          <span className="block truncate text-[14px] leading-[1.25] font-medium">{c.user.name}</span>
          <span className="block text-[13px] text-muted-foreground">{c.user.role}</span>
        </span>
      </a>
    </aside>
  )
}
