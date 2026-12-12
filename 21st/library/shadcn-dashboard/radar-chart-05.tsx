"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import { ChartConfig, ChartContainer, ChartLegend, ChartLegendContent } from "@/components/ui/chart";

const chartData = [
  { skill: "Problem Solving", desktop: 80, mobile: 90 },
  { skill: "Creativity", desktop: 88, mobile: 72 },
  { skill: "Leadership", desktop: 68, mobile: 84 },
  { skill: "Communication", desktop: 74, mobile: 80 },
  { skill: "Technical", desktop: 84, mobile: 68 },
];

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--color-blue-700)" },
  mobile: { label: "Mobile", color: "var(--color-blue-300)" },
} satisfies ChartConfig;

const makeSolidDot = (color: string) => (props: { cx?: number; cy?: number }) => {
  const { cx, cy } = props;
  if (cx === undefined || cy === undefined) return null;
  return <circle cx={cx} cy={cy} r={4} fill={color} />;
};

export default function RadarChart05() {
  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Soft skills assessment</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">78.8 / 100</p>
        </div>
        <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          5 competencies
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-72">
        <RadarChart data={chartData} outerRadius="72%">
          <PolarGrid gridType="polygon" stroke="var(--border)" />
          <PolarAngleAxis dataKey="skill" />
          <Radar
            dataKey="mobile"
            stroke="var(--color-mobile)"
            fill="var(--color-mobile)"
            fillOpacity={0.6}
            strokeWidth={1.5}
            dot={makeSolidDot("var(--color-mobile)")}
          />
          <Radar
            dataKey="desktop"
            stroke="var(--color-desktop)"
            fill="var(--color-desktop)"
            fillOpacity={0.2}
            strokeWidth={1.5}
            dot={makeSolidDot("var(--color-desktop)")}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
