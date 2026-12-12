import { ArrowDownRight, ArrowUpRight } from "lucide-react"

// KPI tile: label, figure and the change against the previous period. Direction is said three ways: an arrow icon, the
// words "up" or "down", and the sign of the number. Colour is never the carrier (the delta stays in the foreground
// token, which keeps AA contrast in both modes).

export type StatTileKpiDeltaProps = {
  label: string
  value: string
  /** Percentage change against the previous period; negative reads as down. */
  change: number
  /** Name of the previous period, after "on". */
  comparison: string
  note: string
}

export const statTileKpiDeltaDefaults: StatTileKpiDeltaProps = {
  label: "Wholesale orders",
  value: "1,284",
  change: 12,
  comparison: "October",
  note: "Bakery and café accounts, November 2026",
}

export function StatTileKpiDelta(props: Partial<StatTileKpiDeltaProps>) {
  const c = { ...statTileKpiDeltaDefaults, ...props }
  const down = c.change < 0
  const Icon = down ? ArrowDownRight : ArrowUpRight
  const words = `${down ? "Down" : "Up"} ${Math.abs(c.change)}% on ${c.comparison}`
  return (
    <article className="@container flex flex-col rounded-2xl border border-border bg-card p-6 text-card-foreground @md:p-8">
      <h3 className="text-sm font-medium leading-[1.25] text-muted-foreground">{c.label}</h3>
      <p className="mt-3 text-5xl font-semibold leading-[0.9] tracking-[-0.035em] tabular-nums @md:text-6xl">{c.value}</p>
      <p className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full bg-muted py-1 pr-3 pl-2 text-sm font-medium leading-[1.25]">
        <Icon className="size-4 shrink-0" aria-hidden />
        {words}
      </p>
      <p className="mt-4 border-t border-border pt-3 text-xs leading-[1.4] text-muted-foreground">{c.note}</p>
    </article>
  )
}
