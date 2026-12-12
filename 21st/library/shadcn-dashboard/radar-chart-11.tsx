"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartConfig = {
  score: { label: "CSAT", color: "var(--color-sky-500)" },
} satisfies ChartConfig;

const chartData = [
  { touchpoint: "Onboarding", score: 4.6 },
  { touchpoint: "Billing", score: 3.8 },
  { touchpoint: "Support", score: 4.4 },
  { touchpoint: "Product", score: 4.2 },
  { touchpoint: "Docs", score: 3.5 },
  { touchpoint: "Mobile app", score: 4.0 },
];

type TickProps = {
  x?: number | string;
  y?: number | string;
  textAnchor?: "start" | "middle" | "end" | "inherit";
  index?: number;
  payload?: { value: string };
};

// Axis label with the score printed underneath it
function ValueTick({ x, y, textAnchor, index, payload }: TickProps) {
  const item = index !== undefined ? chartData[index] : undefined;
  if (!payload || !item) return null;
  const low = item.score < 4;
  return (
    <text x={x} y={y} textAnchor={textAnchor} fontSize={12}>
      <tspan x={x} dy={-4} className="fill-muted-foreground">
        {payload.value}
      </tspan>
      <tspan x={x} dy={16} className={low ? "fill-rose-500 font-semibold" : "fill-foreground font-semibold"}>
        {item.score.toFixed(1)}
      </tspan>
    </text>
  );
}

export default function RadarChartValueLabels() {
  const average = chartData.reduce((sum, d) => sum + d.score, 0) / chartData.length;
  const needsAttention = chartData.filter((d) => d.score < 4).length;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Customer satisfaction (out of 5)</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{average.toFixed(2)}</p>
        </div>
        <span className="rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          {needsAttention} touchpoints below 4.0
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-80">
        <RadarChart data={chartData} outerRadius="66%">
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
          <PolarGrid gridType="polygon" stroke="var(--border)" />
          <PolarAngleAxis dataKey="touchpoint" tick={<ValueTick />} />
          <Radar
            dataKey="score"
            stroke="var(--color-score)"
            fill="var(--color-score)"
            fillOpacity={0.25}
            strokeWidth={2}
            dot={{ r: 3.5, fillOpacity: 1 }}
          />
        </RadarChart>
      </ChartContainer>
    </div>
  );
}
