"use client"

import { useState } from "react"
import { Area, AreaChart, XAxis } from "recharts"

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
  title: "Listeners",
  range: "Date range",
} as const

const RANGES = [
  {
    value: "90",
    label: "Last 3 months",
    description: "Daily listeners for the last 3 months",
  },
  {
    value: "30",
    label: "Last 30 days",
    description: "Daily listeners for the last 30 days",
  },
  {
    value: "7",
    label: "Last 7 days",
    description: "Daily listeners for the last 7 days",
  },
] as const

const START = Date.UTC(2026, 6, 19)
const DAY = 86_400_000

const LISTENERS = Array.from({ length: 90 }, (_, day) => {
  const wave = Math.sin(day / 3) * 70 + Math.sin(day / 9) * 45
  return {
    date: new Date(START + day * DAY).toISOString().slice(0, 10),
    desktop: Math.round(320 + day * 1.8 + wave),
    mobile: Math.round(210 + day * 1.4 - wave * 0.7),
  }
})

// A solid accent line and a dashed gray line identify the two series.
const CHART_CONFIG = {
  desktop: { label: "Desktop", color: "var(--chart-3)", icon: DesktopKey },
  mobile: {
    label: "Mobile",
    color: "var(--muted-foreground)",
    icon: MobileKey,
  },
} satisfies ChartConfig

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

const formatDate = (value: string) =>
  DATE_FORMAT.format(new Date(`${value}T00:00:00Z`))

export default function CompactRangeAreaChart() {
  const [rangeValue, setRangeValue] = useState<string>("90")
  const range =
    RANGES.find((option) => option.value === rangeValue) ?? RANGES[0]
  const data = LISTENERS.slice(-Number(range.value))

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
              {(latest.desktop + latest.mobile).toLocaleString("en-US")}
            </StatValue>
            <Eyebrow variant="mono">listeners</Eyebrow>
          </Stat>
        </StatGroup>
        <figure className="grid min-w-0 gap-3">
          <ChartContainer config={CHART_CONFIG} className="h-40 w-full min-w-0">
            <AreaChart accessibilityLayer data={data}>
              <XAxis dataKey="date" hide />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={(label) => formatDate(String(label))}
                  />
                }
              />
              <Area
                dataKey="desktop"
                type="natural"
                fill="var(--color-desktop)"
                fillOpacity={0.06}
                stroke="var(--color-desktop)"
                strokeWidth={1.5}
              />
              {/* The dash, not the color, tells mobile from desktop. */}
              <Area
                dataKey="mobile"
                type="natural"
                fill="var(--color-mobile)"
                fillOpacity={0.04}
                stroke="var(--color-mobile)"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <ChartLegend
                content={<ChartLegendContent className="flex-wrap" />}
              />
            </AreaChart>
          </ChartContainer>
          <Separator />
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Eyebrow variant="mono" render={<span />}>
              {range.label}
            </Eyebrow>
            <span className="text-sm/7 tabular-nums">
              {formatDate(latest.date)}
            </span>
          </figcaption>
        </figure>
      </CardContent>
    </Card>
  )
}

// The legend draws each line as it is drawn in the chart, dash and all.
function DesktopKey() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <line
        x1="0"
        y1="6"
        x2="12"
        y2="6"
        stroke="var(--color-desktop)"
        strokeWidth="2"
      />
    </svg>
  )
}

function MobileKey() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <line
        x1="0"
        y1="6"
        x2="12"
        y2="6"
        stroke="var(--color-mobile)"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
    </svg>
  )
}
