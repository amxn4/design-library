"use client";

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  ours: { label: "Our product", color: "var(--color-violet-600)" },
  competitor: { label: "Competitor avg.", color: "var(--color-amber-500)" },
} satisfies ChartConfig;

const chartData = [
  { feature: "Performance", ours: 9, competitor: 7 },
  { feature: "Ease of use", ours: 8, competitor: 6 },
  { feature: "Integrations", ours: 6, competitor: 8 },
  { feature: "Support", ours: 9, competitor: 5 },
  { feature: "Pricing", ours: 7, competitor: 7 },
  { feature: "Security", ours: 8, competitor: 6 },
];

export default function RadarChartCompetitorBenchmark() {
  const wins = chartData.filter((d) => d.ours > d.competitor).length;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Feature benchmark (0–10)</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">
            {wins} of {chartData.length} areas ahead
          </p>
        </div>
        <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-600 dark:text-violet-400">
          Based on 1,240 reviews
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-80">
        <RadarChart data={chartData} outerRadius="72%">
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
          <PolarGrid gridType="polygon" stroke="var(--border)" />
          <PolarAngleAxis dataKey="feature" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 10]}
            tickCount={6}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
          />
          <Radar dataKey="competitor" stroke="var(--color-competitor)" fill="var(--color-competitor)" fillOpacity={0.2} strokeWidth={2} />
          <Radar dataKey="ours" stroke="var(--color-ours)" fill="var(--color-ours)" fillOpacity={0.35} strokeWidth={2} />
          <ChartLegend content={<ChartLegendContent />} />
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
