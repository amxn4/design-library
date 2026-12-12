"use client"

import { Line, LineChart, XAxis } from "recharts"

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
  title: "Exercise minutes",
  description: "Your exercise minutes are ahead of where you normally are.",
  range: "Last 7 days",
} as const

const EXERCISE_MINUTES = [
  { day: "Monday", today: 240, average: 400 },
  { day: "Tuesday", today: 139, average: 300 },
  { day: "Wednesday", today: 980, average: 200 },
  { day: "Thursday", today: 390, average: 278 },
  { day: "Friday", today: 480, average: 189 },
  { day: "Saturday", today: 380, average: 239 },
  { day: "Sunday", today: 430, average: 349 },
]

// The dashed gray line distinguishes the average from the orange observations.
const CHART_CONFIG = {
  today: { label: "Today", color: "var(--chart-3)" },
  average: { label: "Average", color: "var(--muted-foreground)" },
} satisfies ChartConfig

const LATEST = EXERCISE_MINUTES[EXERCISE_MINUTES.length - 1]

/** Fine exercise and average lines with Activity Goal's spacing and caption. */
export default function CompactExerciseMinutes() {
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
              {LATEST.today}
            </StatValue>
            <Eyebrow variant="mono">min</Eyebrow>
          </Stat>
        </StatGroup>
        <figure className="grid min-w-0 gap-3">
          <ChartContainer config={CHART_CONFIG} className="h-36 w-full min-w-0">
            <LineChart
              accessibilityLayer
              data={EXERCISE_MINUTES}
              margin={{ top: 8, right: 4, left: 4, bottom: 4 }}
            >
              <XAxis dataKey="day" hide />
              <Line
                type="linear"
                dataKey="today"
                strokeWidth={1.5}
                stroke="var(--color-today)"
                dot={false}
                activeDot={{ r: 3 }}
              />
              <Line
                type="linear"
                dataKey="average"
                strokeWidth={1.5}
                stroke="var(--color-average)"
                strokeDasharray="2 4"
                dot={false}
                activeDot={{ r: 3 }}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            </LineChart>
          </ChartContainer>
          <Separator />
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <Eyebrow variant="mono" render={<span />}>
              {COPY.range}
            </Eyebrow>
            <span className="flex flex-wrap gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-3 border-t border-chart-3"
                />
                Today
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-3 border-t border-dashed border-muted-foreground"
                />
                Average
              </span>
            </span>
          </figcaption>
        </figure>
      </CardContent>
    </Card>
  )
}
