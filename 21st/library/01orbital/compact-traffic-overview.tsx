"use client"

import { useState } from "react"
import { Line, LineChart, ReferenceDot, XAxis, YAxis } from "recharts"

import { Eyebrow } from "@/components/eyebrow/eyebrow"
import {
  Stat,
  StatGroup,
  StatValue,
} from "@/components/stats/stats"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Traffic overview",
  range: "Date range",
  latest: "latest views",
} as const

const SAMPLES = [
  { date: "2025-09-01", views: 2100, unique: 1300 },
  { date: "2025-09-04", views: 3700, unique: 2400 },
  { date: "2025-09-08", views: 2900, unique: 2000 },
  { date: "2025-09-10", views: 5300, unique: 3700 },
  { date: "2025-09-13", views: 4400, unique: 3300 },
  { date: "2025-09-15", views: 6800, unique: 5300 },
  { date: "2025-09-17", views: 6100, unique: 4900 },
  { date: "2025-09-18", views: 7600, unique: 5800 },
  { date: "2025-09-22", views: 6300, unique: 5200 },
  { date: "2025-09-26", views: 7200, unique: 5700 },
  { date: "2025-09-29", views: 8000, unique: 6900 },
  { date: "2025-10-01", views: 2600, unique: 1600 },
  { date: "2025-10-04", views: 4500, unique: 3000 },
  { date: "2025-10-08", views: 3500, unique: 2500 },
  { date: "2025-10-10", views: 6400, unique: 4500 },
  { date: "2025-10-13", views: 5400, unique: 4000 },
  { date: "2025-10-15", views: 8300, unique: 6500 },
  { date: "2025-10-17", views: 7400, unique: 6000 },
  { date: "2025-10-18", views: 9240, unique: 7105 },
  { date: "2025-10-22", views: 7700, unique: 6400 },
  { date: "2025-10-26", views: 8800, unique: 7000 },
  { date: "2025-10-29", views: 9800, unique: 8400 },
]

const RANGES = [
  {
    value: "last-7-days",
    label: "Last 7 days",
    start: "2025-10-24",
    end: "2025-10-30",
    description: "Views and unique readers, October 24–30.",
  },
  {
    value: "last-30-days",
    label: "Last 30 days",
    start: "2025-10-01",
    end: "2025-10-30",
    description: "Views are up 12.4% on the previous 30 days.",
  },
  {
    value: "last-month",
    label: "Last month",
    start: "2025-09-01",
    end: "2025-09-30",
    description: "Views and unique readers through September.",
  },
] as const

const CHART_CONFIG = {
  views: {
    label: "Views",
    color: "var(--chart-3)",
  },
  unique: {
    label: "Unique readers",
    color: "var(--muted-foreground)",
  },
} satisfies ChartConfig

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})
const formatDate = (value: string) =>
  DATE_FORMAT.format(new Date(`${value}T00:00:00Z`))

export default function CompactTrafficOverview() {
  const [rangeValue, setRangeValue] = useState<string>("last-30-days")
  const range =
    RANGES.find((option) => option.value === rangeValue) ?? RANGES[1]
  const data = SAMPLES.filter(
    (sample) => sample.date >= range.start && sample.date <= range.end
  )
  // The busiest day in the range gets a dot.
  const peak = data.reduce(
    (best, sample) => (sample.views > best.views ? sample : best),
    data[0]
  )

  const latest = data[data.length - 1]

  return (
    <Card className="mx-auto w-full max-w-3xl gap-8 [--card-spacing:24px]">
      <CardHeader className="has-data-[slot=card-action]:grid-cols-1">
        <CardTitle>
          <h2>{COPY.title}</h2>
        </CardTitle>
        <CardDescription>{range.description}</CardDescription>
        <CardAction className="col-start-1 row-span-1 row-start-3 max-w-full min-w-0 justify-self-start pt-2">
          <Select
            items={RANGES}
            value={rangeValue}
            onValueChange={(next) => {
              if (next) setRangeValue(next)
            }}
          >
            <SelectTrigger
              size="sm"
              aria-label={COPY.range}
              className="max-w-full whitespace-normal data-[size=sm]:h-auto *:data-[slot=select-value]:line-clamp-none"
            >
              <SelectValue className="min-w-0" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectGroup>
                {RANGES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="grid min-w-0 gap-8">
        <StatGroup cols={1} gap="none">
          <Stat className="justify-items-center gap-1 text-center">
            <StatValue className="text-4xl/10 tabular-nums">
              {latest.views.toLocaleString("en-US")}
            </StatValue>
            <Eyebrow variant="mono">{COPY.latest}</Eyebrow>
          </Stat>
        </StatGroup>
        <figure className="grid min-w-0 gap-3">
          <ChartContainer config={CHART_CONFIG} className="h-40 w-full min-w-0">
            <LineChart accessibilityLayer data={data}>
              <XAxis dataKey="date" hide />
              <YAxis hide domain={[0, "auto"]} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(label) => formatDate(String(label))}
                  />
                }
              />
              <ChartLegend
                content={<ChartLegendContent className="flex-wrap" />}
              />
              <Line
                dataKey="views"
                type="linear"
                stroke="var(--color-views)"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                dataKey="unique"
                type="linear"
                stroke="var(--color-unique)"
                strokeWidth={1.5}
                strokeDasharray="4 6"
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
              {peak && (
                <ReferenceDot
                  x={peak.date}
                  y={peak.views}
                  r={3}
                  fill="var(--color-views)"
                  stroke="var(--color-views)"
                />
              )}
            </LineChart>
          </ChartContainer>
          <Separator />
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Eyebrow variant="mono" render={<span />}>
              {range.label}
            </Eyebrow>
            <span className="text-sm/7 tabular-nums">
              {formatDate(range.start)}–{formatDate(range.end)}
            </span>
          </figcaption>
        </figure>
      </CardContent>
    </Card>
  )
}
