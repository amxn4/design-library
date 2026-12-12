"use client"

import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts"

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
  title: "Listening profile",
  description: "How October's listening splits by mood, out of 100",
} as const

const MOODS = [
  { mood: "Calm", score: 82 },
  { mood: "Focus", score: 74 },
  { mood: "Warm", score: 63 },
  { mood: "Bright", score: 38 },
  { mood: "Energy", score: 46 },
  { mood: "Dark", score: 55 },
]

const CHART_CONFIG = {
  score: { label: "Score", color: "var(--chart-3)" },
} satisfies ChartConfig

// Each axis prints its score, so the shape is never the only record of it.
const SCORES = new Map(MOODS.map((entry) => [entry.mood, entry.score]))

export default function CompactScoreRadarChart() {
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
              {Math.round(
                MOODS.reduce((sum, entry) => sum + entry.score, 0) /
                  MOODS.length
              )}
            </StatValue>
            <Eyebrow variant="mono">avg / 100</Eyebrow>
          </Stat>
        </StatGroup>
        <figure className="grid min-w-0 gap-3">
          <ChartContainer
            config={CHART_CONFIG}
            className="mx-auto aspect-square w-full max-w-64"
          >
            <RadarChart
              accessibilityLayer
              data={MOODS}
              outerRadius="58%"
              margin={{ left: 24, right: 24 }}
            >
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <PolarGrid strokeDasharray="2 4" radialLines={false} />
              {/* Stock ChartContainer's label color misses recharts 3's label layer. */}
              <PolarAngleAxis
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                dataKey="mood"
                tickFormatter={(mood: string) => `${mood} ${SCORES.get(mood)}`}
              />
              <Radar
                dataKey="score"
                fill="var(--color-score)"
                fillOpacity={0.04}
                stroke="var(--color-score)"
                strokeWidth={1.5}
                dot={{ r: 2, fillOpacity: 1 }}
              />
            </RadarChart>
          </ChartContainer>
          <Separator />
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Eyebrow variant="mono" render={<span />}>
              October
            </Eyebrow>
            <span className="text-sm/7 tabular-nums">{MOODS.length} moods</span>
          </figcaption>
        </figure>
      </CardContent>
    </Card>
  )
}
