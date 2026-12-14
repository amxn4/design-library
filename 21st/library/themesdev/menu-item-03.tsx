// Menu item with an icon and a description: a mega-menu link whose icon sits in a small outlined tile, the title on
// one line (with an optional tag) and one line of what you find there. The arrow slides in on hover and focus.
import { ArrowRight, Boxes, ChartNoAxesColumn, CreditCard, FileText, LifeBuoy, PlugZap, Receipt, ShieldCheck, Users, Workflow, type LucideIcon, type LucideProps } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

/** Icons by name: icon props take a lucide name, not a component, so the item also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = {
  "chart-no-axes-column": ChartNoAxesColumn,
  boxes: Boxes,
  "credit-card": CreditCard,
  "file-text": FileText,
  "life-buoy": LifeBuoy,
  "plug-zap": PlugZap,
  receipt: Receipt,
  "shield-check": ShieldCheck,
  users: Users,
  workflow: Workflow,
} satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type MenuItemIconProps = {
  /** Where the item goes. */
  href: string
  /** Lucide icon name, drawn in the outlined tile. */
  icon: IconName
  title: string
  /** One line about what is there; two at most, then cut off. Null or left out: the title alone. */
  description?: string | null
  /** A short tag after the title ("New", "Beta"). Null or left out: no tag. */
  badge?: string | null
  /** The page you are on: the tile fills and the link gets aria-current="page". */
  current?: boolean
  className?: string
}

export const menuItemIconDefaults: MenuItemIconProps = {
  href: "/product/invoicing",
  icon: "receipt",
  title: "Invoicing",
  description: "Send branded invoices and get paid by card or bank transfer.",
  badge: null,
}

/** One mega-menu link: icon tile, title with an optional tag, one line of description. */
export function MenuItemIcon(props: Partial<MenuItemIconProps>) {
  const c = { ...menuItemIconDefaults, ...props }
  return (
    <a
      href={c.href}
      aria-current={c.current ? "page" : undefined}
      className={cn(
        "group/item flex items-start gap-3 rounded-lg p-3 text-sm text-foreground outline-none transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
        c.className,
      )}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-md border bg-card transition-colors motion-reduce:transition-none",
          c.current ? "border-primary bg-primary text-primary-foreground" : "border-border group-hover/item:border-foreground/30",
        )}
      >
        <NamedIcon name={c.icon} aria-hidden="true" className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 leading-5 font-medium">
          <span className="group-hover/item:underline group-hover/item:underline-offset-4">{c.title}</span>
          {c.badge ? <Badge variant="secondary">{c.badge}</Badge> : null}
        </span>
        {c.description ? <span className="mt-0.5 line-clamp-2 block leading-5 text-muted-foreground">{c.description}</span> : null}
      </span>
      <ArrowRight
        aria-hidden="true"
        className="mt-2.5 size-4 shrink-0 -translate-x-1 text-muted-foreground opacity-0 transition group-hover/item:translate-x-0 group-hover/item:opacity-100 group-focus-visible/item:translate-x-0 group-focus-visible/item:opacity-100 motion-reduce:transition-none"
      />
    </a>
  )
}
