"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import FrostCutoutAreaChart from "@/components/blocks/charts/frost-cutout-area-chart"
import FrostedProjectionColumnChart from "@/components/blocks/charts/frosted-projection-column-chart"
import PaintedFieldColumnChart from "@/components/blocks/charts/painted-field-column-chart"
import PaintedGlowAreaChart from "@/components/blocks/charts/painted-glow-area-chart"
import { DemoLabel } from "@/components/text/demo-label"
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

// The copy: change text here, not in the markup.
const COPY = {
  title: "Activity",
  description: "Installs and exports per day in October",
  captions: {
    bar: "Bar chart with a metric toggle",
    frostCutoutAreaChart: "Block: Wash under the line",
    paintedGlowAreaChart: "Block: Painted line",
    frostedProjectionColumnChart: "Block: Frost column bars",
    paintedFieldColumnChart: "Block: Painted bars",
  },
} as const

const chartData = [
  { date: "2026-10-01", installs: 222, exports: 150 },
  { date: "2026-10-02", installs: 97, exports: 180 },
  { date: "2026-10-03", installs: 167, exports: 120 },
  { date: "2026-10-04", installs: 242, exports: 260 },
  { date: "2026-10-05", installs: 373, exports: 290 },
  { date: "2026-10-06", installs: 301, exports: 340 },
  { date: "2026-10-07", installs: 245, exports: 180 },
  { date: "2026-10-08", installs: 409, exports: 320 },
  { date: "2026-10-09", installs: 59, exports: 110 },
  { date: "2026-10-10", installs: 261, exports: 190 },
  { date: "2026-10-11", installs: 327, exports: 350 },
  { date: "2026-10-12", installs: 292, exports: 210 },
  { date: "2026-10-13", installs: 342, exports: 380 },
  { date: "2026-10-14", installs: 137, exports: 220 },
  { date: "2026-10-15", installs: 120, exports: 170 },
  { date: "2026-10-16", installs: 138, exports: 190 },
  { date: "2026-10-17", installs: 446, exports: 360 },
  { date: "2026-10-18", installs: 364, exports: 410 },
  { date: "2026-10-19", installs: 243, exports: 180 },
  { date: "2026-10-20", installs: 89, exports: 150 },
  { date: "2026-10-21", installs: 137, exports: 200 },
  { date: "2026-10-22", installs: 224, exports: 170 },
  { date: "2026-10-23", installs: 138, exports: 230 },
  { date: "2026-10-24", installs: 387, exports: 290 },
  { date: "2026-10-25", installs: 215, exports: 250 },
  { date: "2026-10-26", installs: 75, exports: 130 },
  { date: "2026-10-27", installs: 383, exports: 420 },
  { date: "2026-10-28", installs: 122, exports: 180 },
  { date: "2026-10-29", installs: 315, exports: 240 },
  { date: "2026-10-30", installs: 454, exports: 380 },
]

const chartConfig = {
  views: {
    label: "Count",
  },
  installs: {
    label: "Installs",
    color: "var(--chart-2)",
  },
  exports: {
    label: "Exports",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

/** A bar chart with a metric toggle, then the chart blocks built from Chart,
 * each captioned. */
export default function ChartDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-8 p-6">
      <div className="grid gap-4">
        <ActivityChart />
        <DemoLabel>{COPY.captions.bar}</DemoLabel>
      </div>
      <div className="grid gap-4">
        <FrostCutoutAreaChart />
        <DemoLabel>{COPY.captions.frostCutoutAreaChart}</DemoLabel>
      </div>
      <div className="grid gap-4">
        <PaintedGlowAreaChart />
        <DemoLabel>{COPY.captions.paintedGlowAreaChart}</DemoLabel>
      </div>
      <div className="grid gap-4">
        <FrostedProjectionColumnChart />
        <DemoLabel>{COPY.captions.frostedProjectionColumnChart}</DemoLabel>
      </div>
      <div className="grid gap-4">
        <PaintedFieldColumnChart />
        <DemoLabel>{COPY.captions.paintedFieldColumnChart}</DemoLabel>
      </div>
    </div>
  )
}

function ActivityChart() {
  const [activeChart, setActiveChart] =
    React.useState<keyof typeof chartConfig>("installs")

  const total = React.useMemo(
    () => ({
      installs: chartData.reduce((acc, curr) => acc + curr.installs, 0),
      exports: chartData.reduce((acc, curr) => acc + curr.exports, 0),
    }),
    []
  )

  return (
    <Card className="w-full max-w-3xl py-0 pb-4">
      <CardHeader className="flex flex-col items-stretch border-b p-0! sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0!">
          <CardTitle>{COPY.title}</CardTitle>
          <CardDescription>{COPY.description}</CardDescription>
        </div>
        <div className="flex">
          {(["installs", "exports"] as const).map((key) => {
            const chart = key
            return (
              <button
                type="button"
                key={chart}
                data-active={activeChart === chart}
                aria-pressed={activeChart === chart}
                className="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
                onClick={() => setActiveChart(chart)}
              >
                <span className="text-xs text-muted-foreground">
                  {chartConfig[chart].label}
                </span>
                <span className="text-lg leading-none font-bold sm:text-3xl">
                  {total[key].toLocaleString("en-US")}
                </span>
              </button>
            )
          })}
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-62.5 w-full"
        >
          <BarChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tick={{ fill: "var(--muted-foreground)" }}
              tickFormatter={(value) => {
                const date = new Date(value)
                // Date-only strings parse as UTC midnight: format in UTC so
                // viewers west of it don't see the day before.
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  timeZone: "UTC",
                })
              }}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-37.5"
                  nameKey="views"
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      timeZone: "UTC",
                    })
                  }}
                />
              }
            />
            <Bar dataKey={activeChart} fill={`var(--color-${activeChart})`} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
