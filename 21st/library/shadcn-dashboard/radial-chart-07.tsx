"use client";

import { TrendingUp } from "lucide-react";
import { Label, PolarRadiusAxis, RadialBar, RadialBarChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  subscriptions: { label: "Subscriptions", color: "var(--color-violet-600)" },
  oneTime: { label: "One-time", color: "var(--color-violet-300)" },
} satisfies ChartConfig;

const chartData = [{ month: "October", subscriptions: 48600, oneTime: 21900 }];

export default function RadialChartStackedRevenue() {
  const total = chartData[0].subscriptions + chartData[0].oneTime;

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Revenue mix, October</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">${total.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          12.6% recurring growth
        </span>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-64 w-full max-w-80">
        <RadialBarChart data={chartData} startAngle={180} endAngle={0} innerRadius="72%" outerRadius="118%" cy="72%">
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel indicator="dot" />} />
          <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 18} className="fill-foreground text-2xl font-semibold">
                        {((chartData[0].subscriptions / total) * 100).toFixed(0)}%
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 2} className="fill-muted-foreground text-xs">
                        recurring
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </PolarRadiusAxis>
          <RadialBar dataKey="subscriptions" stackId="a" cornerRadius={6} fill="var(--color-subscriptions)" className="stroke-transparent stroke-2" />
          <RadialBar dataKey="oneTime" stackId="a" cornerRadius={6} fill="var(--color-oneTime)" className="stroke-transparent stroke-2" />
          <ChartLegend content={<ChartLegendContent />} verticalAlign="bottom" />
        </RadialBarChart>
      </ChartContainer>
    </div>
  );
}
