"use client"

import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts"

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
  title: "Top countries",
  description: "Listeners by country in October",
} as const

const COUNTRIES = [
  { country: "United States", listeners: 4820 },
  { country: "Germany", listeners: 2940 },
  { country: "Japan", listeners: 2310 },
  { country: "Brazil", listeners: 1870 },
  { country: "India", listeners: 1540 },
]

const CHART_CONFIG = {
  listeners: { label: "Listeners", color: "var(--chart-3)" },
} satisfies ChartConfig

const TOTAL = COUNTRIES.reduce((sum, entry) => sum + entry.listeners, 0)

/** Fine chart marks and a ruled caption, following Activity Goal's treatment. */
export default function CompactRankingBarChart() {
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
              {TOTAL.toLocaleString("en-US")}
            </StatValue>
            <Eyebrow variant="mono">listeners</Eyebrow>
          </Stat>
        </StatGroup>
        <figure className="grid min-w-0 gap-3">
          <ChartContainer config={CHART_CONFIG} className="h-36 w-full min-w-0">
            <BarChart
              accessibilityLayer
              data={COUNTRIES}
              layout="vertical"
              margin={{ right: 48 }}
            >
              <YAxis
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                dataKey="country"
                type="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={104}
              />
              <XAxis dataKey="listeners" type="number" hide />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar
                dataKey="listeners"
                fill="var(--color-listeners)"
                radius={[0, 2, 2, 0]}
                maxBarSize={16}
              >
                <LabelList
                  dataKey="listeners"
                  position="right"
                  offset={8}
                  className="fill-foreground font-mono"
                  fontSize={11}
                  formatter={(value) => Number(value).toLocaleString("en-US")}
                />
              </Bar>
            </BarChart>
          </ChartContainer>
          <Separator />
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Eyebrow variant="mono" render={<span />}>
              October
            </Eyebrow>
            <span className="text-sm/7 tabular-nums">
              {COUNTRIES.length} countries
            </span>
          </figcaption>
        </figure>
      </CardContent>
    </Card>
  )
}
