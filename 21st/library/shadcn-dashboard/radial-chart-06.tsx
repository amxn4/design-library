"use client";

import { Target } from "lucide-react";
import { Label, PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";

const GOAL = 250000;
const raised = 184600;

const chartConfig = {
  raised: { label: "Raised", color: "var(--color-blue-600)" },
} satisfies ChartConfig;

const chartData = [{ name: "raised", value: (raised / GOAL) * 100, fill: "var(--color-raised)" }];

export default function RadialChartGoalProgress() {
  const percent = (raised / GOAL) * 100;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Quarterly sales target</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">${raised.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
          <Target className="size-3.5" />
          Goal ${GOAL.toLocaleString()}
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-60">
        <RadialBarChart data={chartData} startAngle={90} endAngle={-270} innerRadius="78%" outerRadius="100%">
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="value" background={{ fill: "var(--muted)" }} cornerRadius={12}>
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 8} className="fill-foreground text-3xl font-semibold">
                        {percent.toFixed(0)}%
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 18} className="fill-muted-foreground text-xs">
                        of target
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </RadialBar>
        </RadialBarChart>
      </ChartContainer>

      <div className="grid grid-cols-2 divide-x rounded-lg border text-center">
        <div className="py-2.5">
          <p className="text-xs text-muted-foreground">Remaining</p>
          <p className="text-sm font-semibold text-foreground tabular-nums">${(GOAL - raised).toLocaleString()}</p>
        </div>
        <div className="py-2.5">
          <p className="text-xs text-muted-foreground">Days left</p>
          <p className="text-sm font-semibold text-foreground tabular-nums">18</p>
        </div>
      </div>
    </div>
  );
}
