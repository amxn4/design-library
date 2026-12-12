import { CircleCheck, CircleX, OctagonAlert, TriangleAlert, ExternalLink, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

// Service status: one tinted panel for the state of a whole service. The word carries the meaning and each state has
// its own icon shape (check, triangle, cross in a circle, octagon), so it reads the same without colour. Tints are
// light in both modes and semantic only. The status page link and the "Updated" line are optional.

export type StatusServiceState = "operational" | "degraded" | "partial" | "major"

export type StatusServiceProps = {
  status: StatusServiceState
  /** the word for the state; leave out to use the standard wording */
  label?: string
  /** the service the status is about, shown above the label */
  name?: string
  /** relative time of the last check, e.g. "2 min ago"; empty hides the line */
  updated?: string
  /** link to the full status page; empty hides the link */
  href?: string
  linkLabel?: string
  className?: string
}

export const statusServiceDefaults: StatusServiceProps = {
  status: "operational",
  name: "Northwind API",
  updated: "2 min ago",
  href: "#status",
  linkLabel: "View status page",
}

const states: Record<StatusServiceState, { label: string; icon: LucideIcon; panel: string; icon_: string }> = {
  operational: {
    label: "All systems operational",
    icon: CircleCheck,
    panel: "border-success/30 bg-success/10 text-foreground",
    icon_: "text-success",
  },
  degraded: {
    label: "Degraded performance",
    icon: TriangleAlert,
    panel: "border-warning/30 bg-warning/10 text-foreground",
    icon_: "text-warning",
  },
  partial: {
    label: "Partial outage",
    icon: OctagonAlert,
    panel: "border-destructive/30 bg-destructive/10 text-foreground",
    icon_: "text-destructive",
  },
  major: {
    label: "Major outage",
    icon: CircleX,
    panel: "border-destructive/30 bg-destructive/10 text-foreground",
    icon_: "text-destructive",
  },
}

/** The state of a service in a light tinted panel: operational, degraded, partial outage or major outage. */
export function StatusService(props: Partial<StatusServiceProps>) {
  const c = { ...statusServiceDefaults, ...props }
  const s = states[c.status]
  const Icon = s.icon
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border px-4 py-3", s.panel, c.className)}>
      <Icon aria-hidden="true" className={cn("size-5 shrink-0", s.icon_)} strokeWidth={2} />
      <div className="min-w-0 flex-1">
        {c.name ? <p className="text-xs leading-none font-medium opacity-80">{c.name}</p> : null}
        <p className={cn("text-sm leading-snug font-semibold", c.name && "mt-1")}>
          <span className="sr-only">Status: </span>
          {c.label ?? s.label}
        </p>
        {c.updated ? <p className="mt-0.5 text-xs opacity-80">Updated {c.updated}</p> : null}
      </div>
      {c.href ? (
        <a
          href={c.href}
          className="-my-1 inline-flex min-h-6 items-center gap-1 rounded-md px-1 text-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring"
        >
          {c.linkLabel}
          <ExternalLink aria-hidden="true" className="size-3.5" />
        </a>
      ) : null}
    </div>
  )
}
