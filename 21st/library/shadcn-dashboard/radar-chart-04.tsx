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
  { skill: "JavaScript", desktop: 75, mobile: 90 },
  { skill: "TypeScript", desktop: 95, mobile: 80 },
  { skill: "React", desktop: 60, mobile: 75 },
  { skill: "Node.js", desktop: 80, mobile: 100 },
  { skill: "CSS", desktop: 70, mobile: 90 },
  { skill: "Python", desktop: 55, mobile: 70 },
];

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--color-blue-700)" },
  mobile: { label: "Mobile", color: "var(--color-blue-400)" },
} satisfies ChartConfig;

export default function RadarChart04() {
  const average = (key: "desktop" | "mobile") =>
    Math.round(chartData.reduce((sum, d) => sum + d[key], 0) / chartData.length);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Avg. skill score</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">
            {average("desktop")} <span className="text-base font-normal text-muted-foreground">desktop</span> · {average("mobile")}{" "}
            <span className="text-base font-normal text-muted-foreground">mobile</span>
          </p>
        </div>
        <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          Mobile leads in 5 of 6
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-72">
        <RadarChart data={chartData} outerRadius="72%">
          <PolarGrid gridType="circle" stroke="var(--border)" />
          <PolarAngleAxis dataKey="skill" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Radar dataKey="desktop" stroke="var(--color-desktop)" fill="var(--color-desktop)" fillOpacity={0.35} strokeWidth={1} activeDot={{ r: 5 }} />
          <Radar dataKey="mobile" stroke="var(--color-mobile)" fill="var(--color-mobile)" fillOpacity={0.3} strokeWidth={1} activeDot={{ r: 5 }} />
          <ChartLegend content={<ChartLegendContent />} />
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
