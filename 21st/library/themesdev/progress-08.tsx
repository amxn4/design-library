import { CircleAlert, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

export type ProgressUsageProps = {
  /** unique on the page; the label id hangs off it */
  id: string
  /** what is counted, e.g. "API calls" */
  label: string
  /** how much is used so far */
  used: number
  /** the plan's limit */
  limit: number
  /** share of the limit (0–1) from which the meter warns */
  warnAt: number
  /** ISO date the count starts again; leave out to hide the line */
  resetsAt?: string
  locale: string
  timeZone: string
  /** link to raise the limit; shown when the meter warns or is over */
  upgradeHref?: string
  upgradeLabel: string
  /** what happens past the limit, shown after the overage */
  overMessage: string
  className?: string
}

export const progressUsageDefaults: ProgressUsageProps = {
  id: "usage",
  label: "API calls",
  used: 7420,
  limit: 10000,
  warnAt: 0.8,
  resetsAt: "2026-12-01T00:00:00Z",
  locale: "en-GB",
  timeZone: "Europe/Amsterdam",
  upgradeHref: "#upgrade",
  upgradeLabel: "Raise limit",
  overMessage: "extra calls are slowed down",
}

/** A usage meter: how much of a plan limit is used, with the count, the percentage and a warning near or over the limit. */
export function ProgressUsage(props: Partial<ProgressUsageProps>) {
  const c = { ...progressUsageDefaults, ...props }
  const n = new Intl.NumberFormat(c.locale)
  const ratio = c.limit > 0 ? c.used / c.limit : 0
  const pct = Math.round(ratio * 100)
  const state = ratio > 1 ? "over" : ratio >= c.warnAt ? "near" : "normal"
  const text = `${n.format(c.used)} of ${n.format(c.limit)} ${c.label} · ${pct}%`
  const day = new Intl.DateTimeFormat(c.locale, { day: "numeric", month: "long", timeZone: c.timeZone })
  const Icon = state === "over" ? CircleAlert : TriangleAlert
  return (
    <div className={cn("flex flex-col gap-3 rounded-lg border border-border bg-background p-4 text-sm", c.className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span id={`${c.id}-label`} className="font-medium text-foreground">
          {c.label}
        </span>
        <span className="text-foreground/80 tabular-nums">
          <span className="font-medium text-foreground">{n.format(c.used)}</span> of {n.format(c.limit)} · {pct}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-labelledby={`${c.id}-label`}
        aria-valuemin={0}
        aria-valuemax={c.limit}
        aria-valuenow={Math.min(c.used, c.limit)}
        aria-valuetext={text}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full motion-safe:transition-[width]",
            state === "over" ? "bg-destructive" : state === "near" ? "bg-warning" : "bg-foreground",
          )}
          style={{ width: `${Math.min(100, Math.max(0, ratio * 100))}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-foreground/80">
        {state === "normal" ? (
          <span className="tabular-nums">{n.format(Math.max(0, c.limit - c.used))} left</span>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <Icon aria-hidden="true" className={cn("size-4 shrink-0", state === "over" ? "text-destructive" : "text-warning")} />
            <span className={cn("font-medium", state === "over" ? "text-destructive" : "text-warning")}>
              {state === "over" ? "Over limit" : "Near limit"}
            </span>
            <span className="tabular-nums">
              {state === "over"
                ? `${n.format(c.used - c.limit)} over; ${c.overMessage}`
                : `${n.format(c.limit - c.used)} left`}
            </span>
          </span>
        )}
        <span className="flex items-center gap-3">
          {c.resetsAt ? (
            <span>
              Resets <time dateTime={c.resetsAt}>{day.format(new Date(c.resetsAt))}</time>
            </span>
          ) : null}
          {c.upgradeHref ? (
            <a
              href={c.upgradeHref}
              className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {c.upgradeLabel}
            </a>
          ) : null}
        </span>
      </div>
    </div>
  )
}
