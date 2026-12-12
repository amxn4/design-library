"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { subject: "Attack", magic: 30, attack: 85, defense: 65 },
  { subject: "Defense", magic: 25, attack: 60, defense: 90 },
  { subject: "Magic", magic: 90, attack: 25, defense: 45 },
];

const chartConfig = {
  magic: { label: "Magic", color: "var(--color-blue-700)" },
  attack: { label: "Attack", color: "var(--color-blue-500)" },
  defense: { label: "Defense", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

export default function RadarChart02() {
  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Class balance</p>
          <p className="text-2xl font-semibold text-foreground">3 builds compared</p>
        </div>
        <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          Peak stat 90
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-72">
        <RadarChart data={chartData} outerRadius="72%">
          <PolarGrid gridType="polygon" stroke="var(--border)" />
          <PolarAngleAxis dataKey="subject" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Radar dataKey="defense" stroke="var(--color-defense)" fill="var(--color-defense)" fillOpacity={0.2} />
          <Radar dataKey="attack" stroke="var(--color-attack)" fill="var(--color-attack)" fillOpacity={0.25} />
          <Radar dataKey="magic" stroke="var(--color-magic)" fill="var(--color-magic)" fillOpacity={0.4} />
          <ChartLegend content={<ChartLegendContent />} />
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
