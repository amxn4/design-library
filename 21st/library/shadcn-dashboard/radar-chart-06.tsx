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

const chartData = [
  { skill: "JavaScript", desktop: 186, mobile: 80 },
  { skill: "TypeScript", desktop: 305, mobile: 200 },
  { skill: "React", desktop: 237, mobile: 120 },
  { skill: "Node.js", desktop: 173, mobile: 190 },
  { skill: "CSS", desktop: 209, mobile: 130 },
  { skill: "Python", desktop: 214, mobile: 140 },
];

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--color-blue-700)" },
  mobile: { label: "Mobile", color: "var(--color-blue-400)" },
} satisfies ChartConfig;

const makeBorderDot = (color: string) => (props: { cx?: number; cy?: number }) => {
  const { cx, cy } = props;
  if (cx === undefined || cy === undefined) return null;
  return <circle cx={cx} cy={cy} r={4} fill="var(--background)" stroke={color} strokeWidth={2} />;
};

export default function RadarChart06() {
  const total = chartData.reduce((sum, d) => sum + d.desktop + d.mobile, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Tutorial views by topic</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          11.3% this month
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-72">
        <RadarChart data={chartData} outerRadius="72%">
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="skill" />
          <ChartTooltip content={<ChartTooltipContent />} />

          {/* Glow layer for desktop */}
          <Radar
            dataKey="desktop"
            stroke="var(--color-desktop)"
            fill="none"
            strokeWidth={10}
            strokeOpacity={0.15}
            dot={false}
            legendType="none"
            tooltipType="none"
          />
          <Radar
            dataKey="desktop"
            stroke="var(--color-desktop)"
            fill="var(--color-desktop)"
            fillOpacity={0.2}
            strokeWidth={2}
            dot={makeBorderDot("var(--color-desktop)")}
            activeDot={{ r: 5 }}
          />
          <Radar
            dataKey="mobile"
            stroke="var(--color-mobile)"
            fill="var(--color-mobile)"
            fillOpacity={0.2}
            strokeWidth={2}
            dot={makeBorderDot("var(--color-mobile)")}
            activeDot={{ r: 5 }}
          />

          <ChartLegend content={<ChartLegendContent />} />
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
