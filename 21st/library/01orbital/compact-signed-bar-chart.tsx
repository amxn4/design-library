"use client"

import { Bar, BarChart, ReferenceLine, XAxis } from "recharts"

import { Eyebrow } from "@/components/eyebrow/eyebrow"
import {
  Stat,
  StatGroup,
  StatValue,
} from "@/components/stats/stats"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Separator } from "@/components/ui/separator"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Listening time",
  description: "Change on last week, by day",
  range: "Last 7 days",
  up: "days up",
} as const

const CHANGE = [
  { day: "Monday", change: 12 },
  { day: "Tuesday", change: -8 },
  { day: "Wednesday", change: 5 },
  { day: "Thursday", change: -14 },
  { day: "Friday", change: 9 },
  { day: "Saturday", change: 18 },
  { day: "Sunday", change: -3 },
]

const CHART_CONFIG = {
  change: { label: "Change", color: "var(--chart-3)" },
} satisfies ChartConfig

const formatChange = (value: unknown) => {
  const change = Number(value)
  return `${change > 0 ? "+" : ""}${change}%`
}

const LATEST = CHANGE[CHANGE.length - 1]
const DATA = CHANGE.map((entry) => ({
  ...entry,
  fill: entry.change >= 0 ? "var(--chart-3)" : "var(--muted-foreground)",
}))

/** Fine chart marks and a ruled caption, following Activity Goal's treatment. */
export default function CompactSignedBarChart() {
  return (
    <Card className="mx-auto w-full max-w-md gap-8 [--card-spacing:24px]">
      <CardHeader>
        <CardTitle>
          <h2>{COPY.title}</h2>
        </CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
      </CardHeader>
      <CardContent className="grid min-w-0 gap-8">
        <StatGroup cols={1} gap="none">
          <Stat className="justify-items-center gap-1 text-center">
            <StatValue className="text-4xl/10 tabular-nums">
              {formatChange(LATEST.change)}
            </StatValue>
            <Eyebrow variant="mono">{LATEST.day}</Eyebrow>
          </Stat>
        </StatGroup>
        <figure className="grid min-w-0 gap-3">
          <ChartContainer config={CHART_CONFIG} className="h-36 w-full min-w-0">
            <BarChart
              accessibilityLayer
              data={DATA}
              margin={{ top: 16, bottom: 16 }}
            >
              <XAxis dataKey="day" hide />
              <ReferenceLine
                y={0}
                stroke="var(--muted-foreground)"
                strokeDasharray="2 4"
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    formatter={(value) => formatChange(value)}
                  />
                }
              />
              <Bar dataKey="change" radius={2} maxBarSize={16} />
            </BarChart>
          </ChartContainer>
          <Separator />
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Eyebrow variant="mono" render={<span />}>
              {COPY.range}
            </Eyebrow>
            <span className="text-sm/7 tabular-nums">
              {CHANGE.filter((entry) => entry.change > 0).length} {COPY.up}
            </span>
          </figcaption>
        </figure>
      </CardContent>
    </Card>
  )
}
