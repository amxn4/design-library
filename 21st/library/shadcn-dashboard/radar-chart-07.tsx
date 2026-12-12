"use client";

import { TrendingUp } from "lucide-react";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  current: { label: "Q3 2026", color: "var(--color-blue-600)" },
  previous: { label: "Q2 2026", color: "var(--color-slate-400)" },
} satisfies ChartConfig;

const chartData = [
  { metric: "Velocity", current: 86, previous: 72 },
  { metric: "Quality", current: 78, previous: 74 },
  { metric: "Delivery", current: 91, previous: 80 },
  { metric: "Collaboration", current: 74, previous: 77 },
  { metric: "Innovation", current: 68, previous: 55 },
  { metric: "Ownership", current: 83, previous: 70 },
];

export default function RadarChartTeamPerformance() {
  const average = (key: "current" | "previous") =>
    chartData.reduce((sum, d) => sum + d[key], 0) / chartData.length;
  const current = average("current");
  const change = current - average("previous");

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Team health score</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{current.toFixed(1)} / 100</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          +{change.toFixed(1)} pts vs Q2
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-80">
        <RadarChart data={chartData} outerRadius="72%">
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="metric" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <Radar
            dataKey="previous"
            stroke="var(--color-previous)"
            fill="var(--color-previous)"
            fillOpacity={0.15}
            strokeDasharray="4 4"
            strokeWidth={1.5}
          />
          <Radar
            dataKey="current"
            stroke="var(--color-current)"
            fill="var(--color-current)"
            fillOpacity={0.3}
            strokeWidth={2}
            dot={{ r: 3, fillOpacity: 1 }}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
