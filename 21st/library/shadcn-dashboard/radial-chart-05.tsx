"use client";

import { TrendingUp } from "lucide-react";
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";

const score = 76;
const chartData = [{ name: "score", value: score, fill: "url(#rc5-gauge)" }];

const chartConfig = {
  score: { label: "Performance" },
} satisfies ChartConfig;

export default function RadialChart05() {
  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Site performance</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{score} / 100</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          +8 since last audit
        </span>
      </div>

      <div className="flex flex-col items-center gap-1">
        <div className="relative w-full">
          <div className="flex h-36 w-full justify-center overflow-hidden">
            <ChartContainer config={chartConfig} className="aspect-square h-64">
              <RadialBarChart data={chartData} startAngle={180} endAngle={0} innerRadius={84} outerRadius={110}>
                <defs>
                  <linearGradient id="rc5-gauge" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--color-blue-300)" />
                    <stop offset="100%" stopColor="var(--color-blue-700)" />
                  </linearGradient>
                </defs>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" background={{ fill: "var(--muted)" }} cornerRadius={0} />
              </RadialBarChart>
            </ChartContainer>
          </div>

          {/* Center value label */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-3">
            <span className="text-xs text-muted-foreground">Performance Score</span>
            <span className="text-xl font-semibold text-foreground">{score}%</span>
          </div>
        </div>

        {/* Min / Max labels */}
        <div className="flex w-full max-w-64 justify-between px-6">
          <span className="text-xs text-muted-foreground">0%</span>
          <span className="text-xs text-muted-foreground">100%</span>
        </div>
      </div>
    </div>
  );
}
