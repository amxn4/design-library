"use client"

// A dashboard that fills in. The stat labels are known before the numbers, so they show at once and only
// the values are bones; the chart's bone has the chart's height, and its bars come in when the data does.
// Changing the range reloads just the numbers and the chart, not the page around them.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

// bg-muted can match a card's own color in dark themes, so the bones use a tint of the text color, and
// they stop pulsing for people who ask the system for reduced motion.
function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("bg-foreground/10 motion-reduce:animate-none", className)} />
}

type Range = "7d" | "30d"
const DATA: Record<Range, { stats: string[]; bars: number[] }> = {
  "7d": { stats: ["$3,240", "86", "2.4%"], bars: [40, 62, 48, 70, 55, 82, 64] },
  "30d": { stats: ["$12,480", "341", "2.1%"], bars: Array.from({ length: 30 }, (_, i) => 40 + ((i * 37) % 50)) },
}
const LABELS = ["Revenue", "Orders", "Conversion"]

export default function SkeletonDashboardExample() {
  const [range, setRange] = React.useState<Range>("7d")
  const [loadedRange, setLoadedRange] = React.useState<Range | null>(null)
  const loading = loadedRange !== range

  React.useEffect(() => {
    const t = setTimeout(() => setLoadedRange(range), 1300)
    return () => clearTimeout(t)
  }, [range])

  const data = DATA[range]

  return (
    <div className="grid w-full max-w-xl gap-4" aria-busy={loading}>
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium">Store overview</p>
        <ToggleGroup variant="outline" size="sm" spacing={0} value={[range]} onValueChange={(v) => v[0] && setRange(v[0] as Range)} aria-label="Date range">
          <ToggleGroupItem value="7d">7 days</ToggleGroupItem>
          <ToggleGroupItem value="30d">30 days</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {LABELS.map((label, i) => (
          <Card key={label} size="sm">
            <CardContent className="grid gap-1.5">
              <p className="text-xs text-muted-foreground">{label}</p>
              {loading ? <Bone className="h-6 w-16" /> : <p className="text-lg font-semibold tabular-nums">{data.stats[i]}</p>}
            </CardContent>
          </Card>
        ))}
      </div>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Revenue by day</CardTitle>
          <CardDescription>{range === "7d" ? "The last 7 days" : "The last 30 days"}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Bone className="h-36 w-full" />
          ) : (
            <div
              className={cn("flex h-36 items-end", range === "7d" ? "gap-1.5" : "gap-0.5")}
              role="img"
              aria-label={`Revenue bars for the ${range === "7d" ? "last 7 days" : "last 30 days"}`}
            >
              {data.bars.map((h, i) => (
                <div key={i} className="flex-1 rounded-t-sm bg-primary" style={{ height: `${h}%` }} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <p role="status" className="sr-only">
        {loading ? "Loading the store overview" : ""}
      </p>
    </div>
  )
}
