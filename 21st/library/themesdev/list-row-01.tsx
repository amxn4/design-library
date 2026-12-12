// Chevron link row: a row that leads one level deeper, as in a settings or account menu. An icon on a soft tint, the
// label (with an optional second line), and on the right the current value or a badge, then a chevron. The whole row
// is one link; put rows in a <ul> with dividers. Server-rendered, no state.
import { Bell, ChevronRight, CreditCard, FileText, Globe, Lock, Palette, Users, type LucideIcon, type LucideProps } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

/** Icons by name: icon props take a lucide name, not a component. Add a lucide icon here to use it. */
const ICONS = {
  bell: Bell,
  "credit-card": CreditCard,
  "file-text": FileText,
  globe: Globe,
  lock: Lock,
  palette: Palette,
  users: Users,
} satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

const TINTS = {
  1: "bg-chart-1/15",
  2: "bg-chart-2/15",
  3: "bg-chart-3/15",
  4: "bg-chart-4/15",
  5: "bg-chart-5/15",
} as const

export type ListRowChevronProps = {
  label: string
  href: string
  /** Lucide icon name from the ICONS map. */
  icon: IconName
  /** Which chart colour tints the icon tile (1 to 5). */
  tint: 1 | 2 | 3 | 4 | 5
  /** Second line under the label. Null or left out: none. */
  description?: string | null
  /** Current value on the right ("English"). Null or left out: none. */
  value?: string | null
  /** Badge on the right, before the chevron ("2 new"). Null or left out: none. */
  badge?: string | null
  className?: string
}

export const listRowChevronDefaults: ListRowChevronProps = {
  label: "Notifications",
  href: "/settings/notifications",
  icon: "bell",
  tint: 1,
  description: null,
  value: "Email and push",
  badge: null,
}

/** A link row with an icon tile, label, an optional value or badge, and a chevron that leads deeper. */
export function ListRowChevron(props: Partial<ListRowChevronProps>) {
  const c = { ...listRowChevronDefaults, ...props }
  return (
    <a
      href={c.href}
      className={cn(
        "group/row grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-2 py-2 text-sm text-foreground outline-none transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
        c.className,
      )}
    >
      <span className={cn("grid size-9 place-items-center rounded-md", TINTS[c.tint])}>
        <NamedIcon name={c.icon} aria-hidden="true" className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium">{c.label}</span>
        {c.description ? <span className="block truncate text-xs text-muted-foreground">{c.description}</span> : null}
      </span>
      <span className="flex min-w-0 items-center gap-2">
        {c.value ? <span className="truncate text-muted-foreground">{c.value}</span> : null}
        {c.badge ? <Badge className="shrink-0 tabular-nums">{c.badge}</Badge> : null}
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-foreground motion-reduce:transition-none"
        />
      </span>
    </a>
  )
}
