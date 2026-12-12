"use client";

import { TrendingUp } from "lucide-react";
import { Label, Pie, PieChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartData = [
  { source: "organic", visitors: 18420, fill: "var(--color-organic)" },
  { source: "direct", visitors: 11280, fill: "var(--color-direct)" },
  { source: "referral", visitors: 7340, fill: "var(--color-referral)" },
  { source: "social", visitors: 5160, fill: "var(--color-social)" },
  { source: "email", visitors: 2890, fill: "var(--color-email)" },
];

const chartConfig = {
  visitors: { label: "Visitors" },
  organic: { label: "Organic search", color: "var(--color-blue-600)" },
  direct: { label: "Direct", color: "var(--color-sky-500)" },
  referral: { label: "Referral", color: "var(--color-emerald-500)" },
  social: { label: "Social", color: "var(--color-amber-500)" },
  email: { label: "Email", color: "var(--color-pink-500)" },
} satisfies ChartConfig;

export default function PieChartTrafficSources() {
  const total = chartData.reduce((sum, d) => sum + d.visitors, 0);

  return (
    <div className="mx-auto flex w-full max-w-[80%] flex-col gap-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Traffic sources, last 30 days</p>
          <p className="text-2xl font-semibold text-foreground tabular-nums">{total.toLocaleString()}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="size-3.5" />
          9.2% vs last month
        </span>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <ChartContainer config={chartConfig} className="aspect-square h-56 shrink-0">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="source" />} />
            <Pie
              data={chartData}
              dataKey="visitors"
              nameKey="source"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              cornerRadius={4}
              stroke="none"
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 10} className="fill-muted-foreground text-xs">
                          Sources
                        </tspan>
                        <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 12} className="fill-foreground text-lg font-semibold">
                          {chartData.length}
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>

        <ul className="flex w-full flex-col gap-2.5">
          {chartData.map((d) => {
            const config = chartConfig[d.source as Exclude<keyof typeof chartConfig, "visitors">];
            const share = (d.visitors / total) * 100;
            return (
              <li key={d.source} className="flex items-center gap-2 text-sm">
                <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: config.color }} />
                <span className="text-muted-foreground">{config.label}</span>
                <span className="ml-auto font-medium text-foreground tabular-nums">{d.visitors.toLocaleString()}</span>
                <span className="w-12 text-right text-xs text-muted-foreground tabular-nums">{share.toFixed(1)}%</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
