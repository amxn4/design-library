"use client"

import { Bar, BarChart, XAxis } from "recharts"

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
  title: "Sessions",
  description: "May to October 2026",
  trend: "Up 6.4% on September",
} as const

const SESSIONS = [
  { month: "May", sessions: 1860 },
  { month: "June", sessions: 2050 },
  { month: "July", sessions: 2370 },
  { month: "August", sessions: 1730 },
  { month: "September", sessions: 2090 },
  { month: "October", sessions: 2224 },
]

const CHART_CONFIG = {
  sessions: { label: "Sessions", color: "var(--chart-3)" },
} satisfies ChartConfig

const LATEST = SESSIONS[SESSIONS.length - 1]
const DATA = SESSIONS.map((entry) => ({
  ...entry,
  fill: entry === LATEST ? "var(--chart-3)" : "var(--muted-foreground)",
}))

/** Fine chart marks and a ruled caption, following Activity Goal's treatment. */
export default function CompactHighlightColumnChart() {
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
              {LATEST.sessions.toLocaleString("en-US")}
            </StatValue>
            <Eyebrow variant="mono">sessions</Eyebrow>
          </Stat>
        </StatGroup>
        <figure className="grid min-w-0 gap-3">
          <ChartContainer config={CHART_CONFIG} className="h-36 w-full min-w-0">
            <BarChart
              accessibilityLayer
              data={DATA}
              margin={{ top: 4, bottom: 0 }}
            >
              <XAxis dataKey="month" hide />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Bar dataKey="sessions" radius={[2, 2, 0, 0]} maxBarSize={16} />
            </BarChart>
          </ChartContainer>
          <Separator />
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Eyebrow variant="mono" render={<span />}>
              {LATEST.month}
            </Eyebrow>
            <span className="text-sm/7 tabular-nums">{COPY.trend}</span>
          </figcaption>
        </figure>
      </CardContent>
    </Card>
  )
}
