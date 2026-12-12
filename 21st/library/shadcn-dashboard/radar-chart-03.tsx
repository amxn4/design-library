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
  { skill: "JS", teamA: 88, teamB: 72, teamC: 60 },
  { skill: "TS", teamA: 65, teamB: 80, teamC: 90 },
  { skill: "Java", teamA: 78, teamB: 55, teamC: 82 },
  { skill: "CSS", teamA: 60, teamB: 90, teamC: 70 },
  { skill: "SQL", teamA: 82, teamB: 68, teamC: 75 },
  { skill: "NextJS", teamA: 82, teamB: 68, teamC: 75 },
];

const chartConfig = {
  teamA: { label: "Team A", color: "var(--color-blue-700)" },
  teamB: { label: "Team B", color: "var(--color-blue-500)" },
  teamC: { label: "Team C", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

export default function RadarChart03() {
  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Engineering skill coverage</p>
          <p className="text-2xl font-semibold text-foreground">3 teams</p>
        </div>
        <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          6 skills assessed
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-72">
        <RadarChart data={chartData} outerRadius="72%">
          <PolarGrid gridType="polygon" radialLines={false} stroke="var(--border)" />
          <PolarAngleAxis dataKey="skill" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Radar dataKey="teamA" stroke="var(--color-teamA)" fill="var(--color-teamA)" fillOpacity={0.45} strokeWidth={0} dot={false} />
          <Radar dataKey="teamB" stroke="var(--color-teamB)" fill="var(--color-teamB)" fillOpacity={0.35} strokeWidth={0} dot={false} />
          <Radar dataKey="teamC" stroke="var(--color-teamC)" fill="var(--color-teamC)" fillOpacity={0.35} strokeWidth={0} dot={false} />
          <ChartLegend content={<ChartLegendContent />} />
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
